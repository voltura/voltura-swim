import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

import { poolMeasurements as measurements } from "./registered-pool-details.mjs";

const headingKinds = new Map([
  ["Stora bassängen", "lap"], ["Hopplagunen", "diving"], ["Rekreationsbassäng", "leisure"],
  ["Lillpoolen", "leisure"], ["Bubbelpool", "leisure"], ["Varmpool", "leisure"], ["Undervisningsbassäng", "teaching"],
]);

export function norrtaljePoolDetails(section, html, landingHtml) {
  const $ = load(html);
  if (!normal($("main h1").first().text()).toLocaleLowerCase("sv").includes(section.name.toLocaleLowerCase("sv"))) {
    throw new Error("Missing pool facility heading");
  }
  const headings = $("main h2");
  const content = label => headings.filter((_, n) => normal($(n).text()) === label).first().nextUntil("h2");
  const pools = [], notes = [];
  if (section.id === "norrtalje-badhus") {
    if ($("main p").toArray().some(node =>
      /^På badet finns ett bokningsbart enskilt omklädningsrum med plats för cirka 3 personer[.] I omklädningsrummet finns tillgång till egen dusch och toalett[.]/iu.test(normal($(node).text())))) {
      notes.push("Ett enskilt omklädningsrum för cirka tre personer med egen dusch och toalett kan bokas hos badhuset.");
    }
    for (const node of headings.toArray()) {
      const name = normal($(node).text()), kind = headingKinds.get(name);
      if (!kind) continue;
      const text = normal($(node).nextUntil("h2").filter("p").text());
      if (!text) continue;
      const current = measurements(text);
      if (name === "Undervisningsbassäng" || name === "Stora bassängen") {
        const size = text.match(/^(?:Vår undervisningsbassäng|Bassängen) är(?: för motionssim och bad och är)? (\d{1,2})\s*[x×]\s*(\d{1,2}(?:[.,]\d+)?) meter\b/iu);
        const width = size && Number(size[2].replace(",", "."));
        if (width > 0 && width <= current.length && Number(size[1]) === current.length) current.width = width;
      }
      const reviewed = section.pools?.find(pool => pool.name === name && pool.kind === kind);
      if (!current.temperature && reviewed?.temperature) {
        current.temperature = reviewed.temperature;
        current.temperatureSource = reviewed.temperatureSource;
      }
      pools.push({ name, kind, ...current });
      if (name === "Undervisningsbassäng" && /Kontakta badhuset för mer information om när bassängen är ledig/iu.test(text)) {
        notes.push("Kontakta badhuset för besked om när undervisningsbassängen är ledig.");
      }
    }
  } else if (section.id === "rimbo-badhus") {
    const paragraphs = content("Bassänger").filter("p").toArray().map(n => normal($(n).text()));
    const main = paragraphs.find(text => /stor bassäng med/iu.test(text));
    if (main) {
      const landing = load(landingHtml ?? "");
      const intro = normal(landing("main p.ingress").first().text());
      const lapFacts = intro.match(/\d+[-–]metersbassäng med [\p{L}\d]+ banor/iu)?.[0] ?? "";
      const lapTemperature = intro.match(/\. Vattnet håller (?:cirka )?\d+(?:[.,]\d+)? grader\b/iu)?.[0] ?? "";
      pools.push({ name: "Stora bassängen", kind: "lap", ...measurements(main), ...measurements(lapFacts), ...measurements(lapTemperature) });
      if (/småbarnsbassäng/iu.test(main)) pools.push({ name: "Småbarnsbassäng", kind: "leisure" });
    }
    const teaching = paragraphs.find(text => /liten undervisningsbassäng/iu.test(text));
    if (teaching) {
      pools.push({ name: "Undervisningsbassäng", kind: "teaching", ...measurements(teaching) });
      const advice = teaching.match(/Kontakta badhuset[^.]*\./iu)?.[0];
      if (advice) notes.push(advice);
    }
  } else if (section.environment === "outdoor") {
    const description = normal($("main p").filter((_, n) => /Utomhusbadet i Hallstavik/iu.test($(n).text()) && /metersbassäng/iu.test($(n).text())).first().text());
    if (description) {
      const current = measurements(description);
      if (section.id === "hallstavik-utomhusbad") {
        const approximate = /Vattentemperaturen håller cirka (\d{1,2}(?:[.,]\d+)?) grader[.]/iu.exec(description);
        const degrees = approximate && Number(approximate[1].replace(",", "."));
        if (degrees > 0 && degrees <= 45) {
          delete current.temperature;
          current.temperatureApproximate = degrees;
        }
        if (/\ben småbarnsdel\b/iu.test(description)) notes.push("Utomhusbadet har en småbarnsdel.");
        if (/\blekdel med bubblor\b/iu.test(description)) notes.push("Utomhusbadet har en lekdel med bubblor.");
        if (/\bvattenrutschbana och hopplagun med klättervägg\b/iu.test(description)) {
          notes.push("Utomhusbadet har vattenrutschbana och en klättervägg vid hopplagunen.");
        }
      }
      pools.push({ name: "Simbassäng", kind: "lap", ...current });
      if (/hopplagun/iu.test(description)) pools.push({ name: "Hopplagun", kind: "diving" });
    }
  } else {
    const rows = content("Bassängerna").find("li").toArray().map(n => normal($(n).text()));
    const main = rows.find(text => /metersbassäng med/iu.test(text));
    if (main) {
      const spec = section.id === "hallstavik-badhus" && /^(\d{1,2})-metersbassäng med \d+ banor, (\d{1,2}(?:[,.]\d+)?) meter bred[.]?$/iu.exec(main);
      const width = spec && Number(spec[2].replace(",", "."));
      pools.push({ name: "Huvudbassäng", kind: "lap", ...measurements(main), ...measurements(rows.find(text => /^Badtemperatur/iu.test(text)) ?? ""),
        ...(width > 0 && width < Number(spec[1]) && { width }) });
    }
    if (rows.some(text => /mindre barnpool/iu.test(text))) pools.push({ name: "Barnpool", kind: "leisure" });
    notes.push(...rows.filter(text => /sitter ihop med huvudbassängen/iu.test(text)));
  }
  if (!pools.length) throw new Error("Missing municipal basin descriptions");
  const descriptions = $("main p, main li").toArray().map(node => normal($(node).text()));
  const amenities = [];
  if (descriptions.some(text => /i vårt café kan du köpa|finns (?:en|ett) caf(?:é|eteria) med|vi har en kiosk\/cafeteria/iu.test(text))) amenities.push("cafe");
  if (content("Torrbastu").filter("p").length || descriptions.some(text => /(?:duschar|dusch) och bastu\b/iu.test(text))) amenities.push("sauna");
  if (pools.some(pool => pool.name === "Bubbelpool")) amenities.push("hotTub");
  return { pools, notes, amenities };
}
