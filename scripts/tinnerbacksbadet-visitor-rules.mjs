import { load } from "cheerio";

const base = "https://www.medley.se/tinnerbacksbadet/";
const text = value => value.replace(/\s+/gu, " ").trim();
const photoRule = "Foto och skärmar är förbjudna i omklädningsrum, duschrum, bassängområden och relax. Undantag gäller vid köp i serveringen och av medicinska skäl.";
const familyRule = "Söndagar kl. 10.00–15.00 är det familjetid i relaxen för blöjfria barn från 3 år. Övrig relaxtid har 18-årsgräns.";
const familyFare = "Familjerelax på söndagar kostar 80 kr för vuxna och 60 kr för 3–17 år, utöver simhallsentrén.";
const quote = /^\s*Från och med måndag 30 november 2026 gäller Foto- och skärmförbud i omklädningsrum, duschrum, alla bassängområden och relaxavdelningen\..*Undantag gäller vid köp i serveringen och av medicinska skäl\./iu;
const sunday = /^I relaxen tillämpar vi 18 årsgräns, bortsett från familjedag söndagar kl 10[.:]00[-–]15[.:]00[.]$/iu;
const children = /^Under familjetiden i relaxen får endast blöjfria barn från 3 år vistas[.]$/iu;
const rates = [
  [/^Familjedag sön 10[-–]15 fr 18 år$/iu, "80 kr"],
  [/^Familjedag sön 10[-–]15 ungdom [(]12[-–]17 år[)]$/iu, "60 kr"],
  [/^Familjedag sön 10[-–]15 barn [(]3[-–]11 år[)]$/iu, "60 kr"],
];
const visible = ($, node) => !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length;

function notesFromRules($, today) {
  const rows = $("main p, main li").toArray().filter(node => visible($, node)).map(node => text($(node).text()));
  return [
    ...(today >= "2026-11-30" && rows.some(line => quote.test(line)) ? [photoRule] : []),
    ...(rows.some(line => sunday.test(line)) && rows.some(line => children.test(line)) ? [familyRule] : []),
  ];
}

function notesFromFares($) {
  const blocks = $("main .toggle-wrapper").filter((_, node) => visible($, node) &&
    $(node).find("h2,h3,h4,p").toArray().some(child => visible($, child) &&
      text($(child).text()) === "Tilläggsavgift utöver entréavgift simhall") &&
    $(node).find("li.price-item").toArray().some(row => /^Familjedag sön /iu.test(text($(row).find(".price-label").text()))));
  if (blocks.length !== 1) return [];
  const rows = blocks.find("li.price-item").toArray().filter(node => visible($, node))
    .map(node => [text($(node).find(".price-label").text()), text($(node).find(".price-value").text())]);
  return rates.every(([criterion, amount]) => {
    const matches = rows.filter(([label]) => criterion.test(label));
    return matches.length === 1 && matches[0][1] === amount;
  }) ? [familyFare] : [];
}

export async function collectTinnerbacksbadetVisitorRules(section, prior, today, fetchOfficial, trySource) {
  if (section.id !== "medley-tinnerbacksbadet") return;
  const rules = [
    { path: "infor-besoket/", title: "Besöksregler på Tinnerbäcksbadet",
      heading: /^Inför besöket på Tinnerbäcksbadet$/iu, collect: notesFromRules, own: [photoRule, familyRule] },
    { path: "priser/", title: "Tinnerbäcksbadets tilläggsavgift för familjerelax",
      heading: /^Priser Tinnerbäcksbadet$/iu, collect: notesFromFares, own: [familyFare] },
  ];
  for (const { path, title, heading, collect, own } of rules) {
    const url = base + path;
    const verified = await trySource(url, async () => {
      const $ = load(await fetchOfficial(url));
      if ($("link[rel=canonical]").attr("href") !== url || !heading.test(text($("main h1").text()))) {
        throw new Error("Unrecognized Tinnerbäcksbadet visitor source");
      }
      return collect($, today);
    });
    const previous = prior?.visit?.links.some(link => link.url === url);
    const notes = verified ?? (previous ? prior.visit.notes.filter(note => own.includes(note)) : []);
    if (!section.visit && !notes.length) continue;
    const visit = section.visit ?? { notes: [], links: [] };
    section.visit = {
      notes: [...visit.notes.filter(note => !own.includes(note)), ...notes],
      links: visit.links.filter(link => link.title !== title || link.url !== url),
    };
    if (notes.length && !section.visit.links.some(link => link.url === url)) section.visit.links.push({ title, url });
  }
}
