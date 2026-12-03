import { load } from "cheerio";
import { normal, parseContact } from "./stockholm.mjs";

function cityPage(html, venueName) {
  const $ = load(html);
  if (!normal($("title").text()).split(" - ").includes(venueName)) throw new Error("Unexpected Göteborg facility page");
  return $;
}

export function goteborgContact(html, name, url) {
  const $ = cityPage(html, name);
  return parseContact($, $("main"), url);
}

const numeric = value => Number(value.replace(",", "."));

export function goteborgPoolDetails(section, html) {
  const $ = cityPage(html, section.name);
  const pools = [], amenities = new Set();
  let heading = "";
  for (const node of $("main h2, main h3, main h4, main p")) {
    const text = normal($(node).text());
    if (node.name !== "p") {
      heading = text;
      continue;
    }
    if (heading === "Relaxavdelningen") {
      for (const match of text.matchAll(/\b(bubbelpool|kallvattenpool) som är (\d{1,2}) grader/giu)) {
        const temperature = Number(match[2]);
        if (temperature < 1 || temperature > 45) continue;
        const name = match[1][0].toUpperCase() + match[1].slice(1);
        pools.push({ name, kind: "leisure", temperature: [temperature, temperature] });
        amenities.add("relaxArea");
        if (name === "Bubbelpool") amenities.add("hotTub");
      }
      continue;
    }
    if (/en hoppbassäng med hopptorn/iu.test(text)) amenities.add("divingTower");
    if (/^Plaskbassäng för de minsta$/iu.test(heading) && /^Det finns en plaskbassäng/iu.test(text)) {
      pools.push({ name: heading, kind: "leisure" });
      continue;
    }
    if (!/bassäng|aktivitetsbad/iu.test(heading) || !/^Temperatur:/iu.test(text)) continue;
    const value = text.match(/^Temperatur:\s*(?:cirka\s+)?(\d{1,2}(?:[.,]\d+)?)(?:\s*[-–]\s*(\d{1,2}(?:[.,]\d+)?))?\s*grader/iu);
    const length = text.match(/Längd:\s*(\d{1,2}(?:[.,]\d+)?)\s*meter/iu);
    const lanes = text.match(/Antal banor:\s*(\d{1,2})(?!\d)/iu);
    const name = heading.replace(/^Om Hammarbadets bassäng$/u, "Bassäng");
    const kind = /^\d+[- ]metersbassäng/iu.test(name) ? "lap" : /undervisning|rehab/iu.test(name) ? "teaching"
      : /hoppbassäng/iu.test(name) ? "diving" : /plask|barn|aktivitetsbad/iu.test(name) ? "leisure"
      : length ? section.pools.find(pool => pool.length === numeric(length[1]))?.kind : undefined;
    const min = value && numeric(value[1]), max = value && numeric(value[2] ?? value[1]);
    pools.push({ name, ...(kind && { kind }), ...(length && { length: numeric(length[1]) }),
      ...(lanes && Number(lanes[1]) > 0 && { lanes: Number(lanes[1]) }), ...(min > 0 && max >= min && max <= 45 && { temperature: [min, max] }) });
  }
  if (!pools.length) throw new Error("No Göteborg pool descriptions found");
  return { pools, amenities: [...amenities], notes: [] };
}
