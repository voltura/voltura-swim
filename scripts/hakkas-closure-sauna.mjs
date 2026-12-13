import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { lines } from "./swedish-timetable.mjs";

export const hakkasClosureSource = "https://gallivare.se/uppleva-och-gora/arkiv/nyheter/2026/2026-11-04-hakkas-badhus-stangt";
const directory = "https://gallivare.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus";
const decision = "2026-11-04";
const title = "Bastu under bassängens stängning";
const note = "Bassängen är stängd tills vidare. Kommunen anger att bastu och omklädning är öppna som vanligt; separata tider anges inte i beskedet.";

export async function collectHakkasSauna(section, previous, today, stamp, fetchOfficial, trySource) {
  const closure = section.closure;
  if (!closure || closure.url !== directory || !/^Stängt tills\s*vidare[.]?$/iu.test(closure.text) ||
    today < decision || today > addDays(decision, 70)) return;
  const found = await trySource(hakkasClosureSource, async () => {
    const $ = load(await fetchOfficial(hakkasClosureSource));
    const canonical = $("link[rel=canonical]").attr("href");
    if (!canonical || new URL(canonical, hakkasClosureSource).href !== hakkasClosureSource ||
        normal($("main h1").text()) !== "Hakkas badhus stängt") throw new Error("Unrecognized Hakkas municipal notice");
    const rows = lines($, $("main p"));
    return rows.some(row => /^Hakkas badhus håller stängt från och med tisdag 3 november på grund av tekniska problem[.]/u.test(row)) &&
      rows.some(row => /^Bastu och omklädning är öppet som vanligt[.]$/u.test(row)) &&
      !rows.some(row => /(?:bastun|bastu och omklädning).{0,50}(?:stängd|stänger|stängt)/iu.test(row));
  });
  const retained = found === undefined && previous?.amenities.sauna?.available === true &&
    previous.amenities.sauna.source?.url === hakkasClosureSource && previous.amenities.sauna.source.checkedAt;
  if (!found && !retained) return;
  section.closure = { ...closure, unavailableAmenities: (closure.unavailableAmenities ?? []).filter(key => key !== "sauna") };
  section.amenities.sauna = { available: true, source: { url: hakkasClosureSource, checkedAt: found ? stamp : retained } };
  section.visit ??= { notes: [], links: [] };
  if (!section.visit.notes.includes(note)) section.visit.notes.push(note);
  if (!section.visit.links.some(link => link.url === hakkasClosureSource)) section.visit.links.push({ title, url: hakkasClosureSource });
}

