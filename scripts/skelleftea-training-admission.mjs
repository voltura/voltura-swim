import { load } from "cheerio";

const base = "https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/";
const names = new Map([
  ["bolidens-badhus", "Bolidens badhus"], ["burtrask-badhus", "Burträsk badhus"],
  ["burea-badhus", "Bureå badhus"], ["byske-badhus", "Byske badhus"],
]);
const normalize = text => text.replace(/\s+/gu, " ").trim();

export function parseSkellefteaTrainingAdmission(html, rule) {
  const name = names.get(rule.skellefteaVenue);
  if (!name || rule.url !== base + rule.skellefteaVenue || !["water", "all"].includes(rule.skellefteaTraining)) {
    throw Error("Unknown Skellefteå local training offer");
  }
  const $ = load(html);
  const links = $("link[rel=canonical]");
  if (links.length !== 1 || !links.attr("href") || new URL(links.attr("href"), rule.url).href !== rule.url) {
    throw Error("Wrong Skellefteå pool page");
  }
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  if ($("main h1").length !== 1 || normalize($("main h1").text()) !== "Välkommen till " + name) {
    throw Error("Wrong Skellefteå pool");
  }
  const all = rule.skellefteaTraining === "all";
  const caption = all ? "Priser allkort" : "Priser vattengympa";
  const labels = all ? ["Halvår", "Helår"] : ["Engångsträning", "12-kort", "3 månader", "6 månader", "Årskort"];
  const tables = $("main table").filter((_, node) => normalize($(node).find("caption").text()) === caption);
  const matrices = tables.toArray().map(node => $(node).find("tr").toArray().map(row =>
    $(row).children("th,td").toArray().map(cell => normalize($(cell).text()))));
  // Local pages repeat the same centrally authored allkort table in separate
  // tabs. Accept the repetition only when every complete cell agrees.
  if (!matrices.length || matrices.some(matrix => JSON.stringify(matrix) !== JSON.stringify(matrices[0]))) {
    throw Error("Missing or conflicting local Skellefteå tariff");
  }
  const [header, ...rows] = matrices[0];
  const audience = ["Ungdom och studerande", "Vuxen"];
  if (header.length !== 3 || header[0] !== (all ? "Allkort" : "Vattenträning") ||
      header[1] !== audience[0] || header[2] !== audience[1] || rows.length !== labels.length ||
      rows.some((row, i) => row.length !== 3 || row[0] !== labels[i] || row.slice(1).some(value => !/^\d{2,5}\s*kr$/u.test(value)))) {
    throw Error("Incomplete local Skellefteå tariff rows");
  }
  const included = "I Allkortet ingår all verksamhet som badhuset erbjuder, bad, gym, vattengymnastik och gruppträning.";
  if (all && !$("main p").toArray().some(node => normalize($(node).text()) === included)) {
    throw Error("Missing local Skellefteå allkort terms");
  }
  return { prices: rows.flatMap(([label, ...values]) => values.map((value, i) =>
    label + " (" + audience[i] + ") – " + value.replace(/\s*kr$/u, " kr"))),
    terms: [all ? "Allkortet omfattar bad, gym och den grupp- och vattenträning som anläggningen erbjuder."
      : "Vattenträningsavgift, inte vanlig badentré. Kontrollera om badentré ingår i vald aktivitet."] };
}
