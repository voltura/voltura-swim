import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const number = text => Number(text.replace(",", "."));
const swedishCounts = new Map([["en", 1], ["två", 2], ["tre", 3], ["fyra", 4], ["fem", 5], ["sex", 6], ["sju", 7], ["åtta", 8], ["nio", 9], ["tio", 10]]);

function measurements(text) {
  const size = text.match(/(\d+(?:[.,]\d+)?)\s*(?:[-– ]meters(?:bassäng|banor)|[x×]\s*\d+(?:[.,]\d+)?\s*meter\b)/iu);
  const laneCount = text.match(/(?<![\p{L}\d])(\d+|en|två|tre|fyra|fem|sex|sju|åtta|nio|tio)\s+(?:sim)?banor\b/iu);
  const degrees = text.match(/(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?\s*grader\b/iu);
  const length = size && number(size[1]);
  const lanes = laneCount && (swedishCounts.get(laneCount[1].toLowerCase()) ?? Number(laneCount[1]));
  const min = degrees && number(degrees[1]), max = degrees && number(degrees[2] ?? degrees[1]);
  return { ...(length > 0 && { length }), ...(lanes > 0 && { lanes }), ...(min > 0 && max >= min && max <= 45 && { temperature: [min, max] }) };
}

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
    for (const node of headings.toArray()) {
      const name = normal($(node).text()), kind = headingKinds.get(name);
      if (!kind) continue;
      const text = normal($(node).nextUntil("h2").filter("p").text());
      if (!text) continue;
      pools.push({ name, kind, ...measurements(text) });
      if (name === "Varmpool") notes.push(...(text.match(/(?:Varmpoolen i relaxavdelningen är öppen|Lördagar och söndagar är relaxavdelningen öppen)[^.]*\./giu) ?? []));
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
      pools.push({ name: "Simbassäng", kind: "lap", ...measurements(description) });
      if (/hopplagun/iu.test(description)) pools.push({ name: "Hopplagun", kind: "diving" });
    }
  } else {
    const rows = content("Bassängerna").find("li").toArray().map(n => normal($(n).text()));
    const main = rows.find(text => /metersbassäng med/iu.test(text));
    if (main) pools.push({ name: "Huvudbassäng", kind: "lap", ...measurements(main), ...measurements(rows.find(text => /^Badtemperatur/iu.test(text)) ?? "") });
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
