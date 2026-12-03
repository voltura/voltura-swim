import { normal } from "./stockholm.mjs";

const number = value => Number(value.replace(",", "."));

function temperatures(text) {
  const match = text.match(/(\d{1,2}(?:[.,]\d+)?)(?:\s*[-–]\s*(\d{1,2}(?:[.,]\d+)?))?\s*(?:°\s*C|[- ]?grad(?:er|igt)\b)/iu);
  if (!match) return {};
  const min = number(match[1]), max = number(match[2] ?? match[1]);
  return min > 0 && min <= max && max <= 45 ? { temperature: [min, max] } : {};
}

function scheduleLinks($, anchors, source, titleFor) {
  const links = new Map();
  for (const anchor of anchors.toArray()) {
    const title = titleFor(normal($(anchor).text()));
    if (!title) continue;
    const href = $(anchor).attr("href")?.trim();
    if (!href || href.startsWith("#")) continue;
    const url = URL.parse(href, source);
    if (url?.origin !== new URL(source).origin || url.protocol !== "https:" || url.username || url.password) continue;
    links.set(url.href, { title, url: url.href });
  }
  return [...links.values()];
}

const namedBasins = new Map([
  ["simbassäng", "lap"], ["barnbassäng", "leisure"], ["bubbelpool", "leisure"],
  ["multibassängen", "teaching"], ["motions-/simbassängen", "lap"], ["hopp- och lekbassängen", "diving"],
  ["barnbassängen", "leisure"], ["bubbelpoolen", "leisure"], ["varmvattenbassängen", "teaching"],
]);

export function skellefteaPoolDetails($, source) {
  const panel = $("h2 button").filter((_, node) => normal($(node).text()) === "Våra bassänger")
    .closest(".sol-collapsible").children(".sv-decoration-content");
  const pools = [], notes = [];
  for (const node of panel.find("p").toArray()) {
    const paragraph = $(node), text = normal(paragraph.text());
    const name = normal(paragraph.children("strong").first().text()).replace(/[:,]$/u, "");
    const kind = namedBasins.get(name.toLocaleLowerCase("sv"));
    if (kind) {
      const restricted = /allmänna tiderna är bara för dig med speciella behov/iu.test(text);
      pools.push({ name: restricted ? name + " (för personer med särskilda behov)" : name, kind, ...temperatures(text) });
      if (restricted || /(?:djup|avsats)/iu.test(text)) notes.push(text);
      continue;
    }
    const length = text.match(/^Vi har en (\d+(?:[.,]\d+)?) meters (?:sim)?bassäng\b/iu);
    if (length) pools.push({ name: "Simbassäng", kind: "lap", length: number(length[1]) });
    else if (/badbassäng med höj- och sänkbart golv/iu.test(text)) pools.push({ name: "Badbassäng med höj- och sänkbart golv", kind: "lap" });
    if (length || /badbassäng med höj- och sänkbart golv/iu.test(text)) {
      if (/barn(?:pool|bassäng)/iu.test(text)) pools.push({ name: "Barnbassäng", kind: "leisure" });
      if (/bubbelpool/iu.test(text)) pools.push({ name: "Bubbelpool", kind: "leisure" });
    }
  }
  const schedules = scheduleLinks($, panel.find("a[href]"), source, text => {
    if (/bokningsschemat för multibassängen/iu.test(text)) return "Bokningsschema för multibassängen";
    if (/schemat för varmvattenbassängen/iu.test(text)) return "Schema för varmvattenbassängen";
  });
  return { pools, schedules, notes };
}

export function vallentunaPoolDetails($, source) {
  const kinds = new Map([["Stora bassängen", "lap"], ["Lilla bassängen", "teaching"], ["Bubbelpoolen", "leisure"], ["Plaskpoolen", "leisure"]]);
  const pools = new Map();
  for (const node of $("p").toArray()) {
    const paragraph = $(node).clone();
    paragraph.find("br").replaceWith("\n");
    for (const line of paragraph.text().split("\n")) {
      const match = normal(line).match(/^([^:]+):\s*(.*)$/u);
      if (!match || !kinds.has(match[1])) continue;
      const [, name, details] = match;
      const dimensions = details.match(/\b(\d+(?:[.,]\d+)?)\s*[×x]\s*\d+(?:[.,]\d+)?\s*meter\b/iu);
      const lanes = details.match(/\b(\d+) banor\b/iu);
      pools.set(name, { name, kind: kinds.get(name), ...(dimensions && { length: number(dimensions[1]) }),
        ...(lanes && { lanes: Number(lanes[1]) }), ...temperatures(details) });
    }
  }
  return { pools: [...pools.values()], notes: [], schedules: scheduleLinks($, $("a[href]"), source,
    text => /^schema simhall$/iu.test(text) ? "Schema simhall" : undefined) };
}
