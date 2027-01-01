import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { bookVisitProductRows, canonical } from "./swedish-day-pass-hours.mjs";

const maryhillHost = "https://booking.maryhillestate.com";
const maryhillPasses = new Map([
  ["morning", ["5d842aee-4d82-44a5-accf-aeae148d7204", "Pool Club Morning Pass",
    "Morning Pass är bokningsbart i mån av plats, alla dagar kl 08:15-11:15",
    "Vi har 16-års åldersgräns i Pool Club i målsmans sällskap. Barn är dock välkomna under höstlov (v 42 + 44), jullov, sportlov (v 6-9) samt påsklov på morgonpasset.",
    "Morgonpasset bokas i mån av plats alla dagar kl. 08.15–11.15. Åldersgräns 16 år i målsmans sällskap; barn är välkomna på morgonpasset under höstlov (vecka 42 och 44), jullov, sportlov (vecka 6–9) och påsklov."]],
  ["day", ["0c8b4412-406c-4435-b395-e1e835188c41", "Pool Club Day Pass",
    "Day Pass är bokningsbart i mån av plats, alla dagar kl 11:30-14:30",
    "Vi har 16-års åldersgräns i Pool Club i målsmans sällskap. Yngre barn är dock välkomna i den stora Resort poolen då den är öppen, mellan maj-september.",
    "Dagspasset bokas i mån av plats alla dagar kl. 11.30–14.30. Åldersgräns 16 år i målsmans sällskap; yngre barn är välkomna i stora Resort Pool när den är öppen maj–september."]],
  ["evening", ["5c3a2799-3299-4d73-b349-a3cd07fa3a97", "Pool Club Evening Pass",
    "Evening Day Pass är bokningsbart i mån av plats, alla dagar kl 19:00-22:00",
    "Vi har 16-års åldersgräns i Pool Club i målsmans sällskap. Barn är dock välkomna i stora Resort poolen då den är öppen, maj-september.",
    "Kvällspasset bokas i mån av plats alla dagar kl. 19.00–22.00. Åldersgräns 16 år i målsmans sällskap; barn är välkomna i stora Resort Pool när den är öppen maj–september."]],
]);
const starbyUrl = "https://starbyhotell.se/spa/";
const starbyTitle = "Extra spa på avresedagen (tillval)";
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i],[style*='visibility:hidden' i],[style*='visibility: hidden' i],[style*='line-through' i]";

export function isMaryhillPassRule(facilityId, sectionId, rule) {
  const product = maryhillPasses.get(rule.pass);
  if (!product || facilityId !== "maryhill-estate-pool-club" || sectionId !== facilityId ||
      rule.format !== "maryhillPassTerms" || rule.title !== product[1]) return false;
  const url = maryhillHost + "/se/extras/" + product[0];
  return rule.url === url + (rule.pass === "day" ? "?currency=SEK" : "");
}

export function parseMaryhillPassTerms(html, rule) {
  if (!isMaryhillPassRule("maryhill-estate-pool-club", "maryhill-estate-pool-club", rule)) {
    throw Error("Unexpected Maryhill day-pass rule");
  }
  const [id, title, time, age, summary] = maryhillPasses.get(rule.pass);
  const $ = load(html);
  if ($("base,meta[http-equiv=refresh i]").length) throw Error("Unexpected Maryhill day-pass page");
  // The shared BookVisit parser verifies the canonical public named product and
  // its React reveal if necessary. Only its explicit terms are used, not a calendar
  // zero total, a stale promotional gift pass or live inventory for a chosen date.
  $("s,strike,del,[style*='line-through' i],[style*='visibility:hidden' i],[style*='visibility: hidden' i]").remove();
  const rows = bookVisitProductRows($, maryhillHost + "/sv/extras/" + id, title);
  const exact = [
    time, age,
    "Priser i kalendern är per person. Lån av badlakan, badrock och tofflor ingår.",
    "Avbokning måste ske senast 24h innan ankomst.",
  ];
  if (!exact.every(line => rows.filter(row => row === line).length === 1)) {
    throw Error("Missing current Maryhill named day-pass conditions");
  }
  return { prices: [], terms: [summary, "Förbokad entré utan övernattning; kalenderpriset är per person. Lån av badlakan, badrock och tofflor ingår.", "Avbokning senast 24 timmar före ankomst."] };
}

export function isStarbyDepartureRule(facilityId, sectionId, rule) {
  return facilityId === "starby-spa" && sectionId === facilityId &&
    rule.format === "starbyDepartureAddon" && rule.url === starbyUrl && rule.title === starbyTitle;
}

export function parseStarbyDepartureAddon(html, rule) {
  if (!isStarbyDepartureRule("starby-spa", "starby-spa", rule)) throw Error("Unexpected Starby departure add-on rule");
  const $ = load(html);
  if (!canonical($, starbyUrl) || $("base,meta[http-equiv=refresh i]").length) {
    throw Error("Unexpected Starby Spa public FAQ");
  }
  const title = $("main .starby-faq__item > button.starby-faq__question")
    .filter((_, node) => normal($(node).text()) === "Kan vi utnyttja spat dagen vi åker hem?" && !$(node).closest(hidden).length);
  const target = title.attr("aria-controls"), controlId = title.attr("id");
  const answer = title.next(".starby-faq__answer[role=region]");
  // The answer is intentionally collapsed until its matching visible FAQ button is pressed.
  // Never read a detached hidden block or an unrelated spa service price.
  if (title.length !== 1 || !target || !controlId || !/^[a-z\d-]+$/u.test(target) ||
      !/^[a-z\d-]+$/u.test(controlId) || $(`[id="${target}"]`).length !== 1 ||
      $(`[id="${controlId}"]`).length !== 1 || answer.length !== 1 || answer.attr("id") !== target ||
      answer.attr("aria-labelledby") !== controlId || answer.parent().closest(hidden).length ||
      (answer.is("[hidden],[aria-hidden=true i]") && title.attr("aria-expanded") !== "false") ||
      answer.is("[inert],[style*='display:none' i],[style*='display: none' i]")) {
    throw Error("Missing linked Starby departure FAQ");
  }
  const p = answer.find(".starby-faq__answer-inner > p").clone();
  p.find(hidden).remove();
  p.find("br").replaceWith("\n");
  const lines = p.text().split("\n").map(normal);
  if (p.length !== 1 || lines.join("|") !== [
    "Extra spa går absolut att lägga till dagen man åker!",
    "Det finns tillgängligt att boka till de dagarna som spa har öppet på morgonen.",
    "Det går endast att lägga till om man redan har haft en bokad spa tid hos oss, då tillkommer en extra kostnad på 95:-/person för spa mellan 9.00-11.00.",
    "Detta kan man lägga till direkt vid bokningstillfället för att ha garanterade platser på morgonen. Men det går även att boka till i receptionen.",
  ].join("|")) throw Error("Missing complete Starby departure add-on terms");
  return { prices: ["Tillval extra spa kl. 09–11 på avresedagen – 95 kr/person"],
    terms: ["Endast efter en redan bokad spatid och de avresedagar då spat är öppet på morgonen. Tillvalet kan bokas samtidigt som vistelsen eller i receptionen; ordinarie dagspaentré ingår inte i priset."] };
}
