import { load } from "cheerio";

const facilities = [
  ["dk-bavnehoej", "bavnehoej", "Bavnehøj Friluftsbad"],
  ["dk-bellahoej", "bellahoej", "Bellahøj Friluftsbad"],
];
const from = "2026-09-01";
const to = "2027-05-31";
const normalize = value => value.replace(/\s+/gu, " ").trim();

export function parseCopenhagenOutdoorSeason(html, source, id) {
  const descriptor = facilities.find(([key]) => key === id);
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  const $ = load(html);
  if (!descriptor || localDay < from || localDay > to ||
      $("main h1").filter((_, node) => normalize($(node).text()) === descriptor[2]).length !== 1 ||
      $("main h2").filter((_, node) => normalize($(node).text()) === "Lukket for i år - på gensyn sommeren 2027").length !== 1 ||
      !$("main p, main a").toArray().some(node => /Sæson: 1\. juni til 31\. august/u.test(normalize($(node).text())))) {
    throw new Error("Copenhagen outdoor season or facility identity needs review");
  }
  return {
    hours: [{ label: "Offentlig svømning", kind: "swim", week: Array.from({ length: 7 }, () => []),
      validFrom: from, validTo: to, notes: [], source }],
    exceptions: [],
    closure: { from, to, url: source.url, text: "Closed for the winter season. The normal summer season begins 1 June; verify the new timetable before visiting." },
  };
}

export const copenhagenOutdoorPools = facilities.map(([id, slug]) => ({
  id,
  url: "https://svoemkbh.kk.dk/swimming-facilities/open-air-pools/" + slug,
  parse: parseCopenhagenOutdoorSeason,
}));
