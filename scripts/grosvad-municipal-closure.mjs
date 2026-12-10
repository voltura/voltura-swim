import { normal } from "./stockholm.mjs";

export const grosvadId = "arena-grosvad";
export const grosvadClosureFrom = "2026-12-04";
export const grosvadClosureUrl = "https://finspang.se/nyheter/nyheter/2026-12-04-actic-grosvad-finspangs-simhall-gym-och-bowlinghall-stangs-tills-vidare";
const heading = "Actic Grosvad Finspångs simhall, gym och bowlinghall stängs tills vidare";
const proof = "Efter platsbesök av byggnadskonstruktör på Actic Grosvad Finspång har beslut fattats om att stänga simhallen, gymmet och bowlinghallen i väntan på vidare utredning.";

export function parseGrosvadMunicipalClosure($, venue, checkedAt) {
  const title = $?.("main h1");
  const paragraphs = $?.("main p").map((_, node) => normal($(node).text())).get();
  const renewed = /(?<!\p{L})(?:återöppn\p{L}*|öppnar (?:åter|igen)|åter (?:är öppet|öppet)|(?:badet|simhallen|gymmet) är (?:nu )?öppet)(?!\p{L})/iu;
  if (venue.id !== grosvadId || venue.hoursCalendarUrl !== grosvadClosureUrl ||
      $?.("link[rel=canonical]").attr("href") !== grosvadClosureUrl ||
      title?.length !== 1 || normal(title.text()) !== heading ||
      !paragraphs.some(row => row.startsWith("Publicerad: 4 december 2026,")) ||
      !paragraphs.some(row => row.startsWith(proof)) ||
      renewed.test(normal($("main").text()))) {
    throw new Error("Unconfirmed municipal closure status for Arena Grosvad");
  }
  return {
    closure: { from: grosvadClosureFrom, text: "Badet och gymmet är stängda tills vidare.", url: grosvadClosureUrl },
    hoursSource: { url: grosvadClosureUrl, checkedAt },
  };
}
