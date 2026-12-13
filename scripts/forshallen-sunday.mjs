import { extractText } from "unpdf";
import { normal } from "./stockholm.mjs";
import { combineSwimWindows } from "./swedish-timetable.mjs";

const ordinance = "https://documentweb.tidaholm.se/api/download/554e6c55-8c30-4cd0-8401-c98f2f5a7f42/5ce7988d-03d9-4ffe-aee5-c38555a82dee";
const title = "Kommunens beslut om Forshallens ordinarie öppettider";
const website = "https://www.tidaholm.se/upplevaochgora/badhusetforshallen/oppettiderochpriser.1165.html";
const ordinary = [[], [[450, 510], [660, 1170]], [[660, 1020]], [[660, 1200]], [[420, 1170]], [[600, 840]]];
const permanentDate = "2026-01-01";

export function reviewedForshallenDecision(text) {
  const match = normal(text);
  return /§\s*103\s+Beslut om justering av öppettider för badhuset Forshallen/iu.test(match) &&
    /Nämnden beslutar att justera öppettider för badhuset Forshallen enligt upprättat förslag från och med 2026-01-01[.]/iu.test(match) &&
    /Förslag till nya öppettider för badhuset Forshallen: Måndag stängt Tisdag kl[.] 7[.]30-8[.]30, 11-19[.]30 Onsdag kl[.] 11-17 Torsdag kl[.] 11-20 Fredag kl[.] 7-19[.]30 Lördag kl[.] 10-14 Söndag stängt/iu.test(match);
}

export async function collectForshallenSunday(section, prior, today, getOfficial, trySource) {
  const swim = section.hours.find(group => group.kind === "swim" && group.label === "Simhallen");
  const entry = section.hours.find(group => group.kind === "entry" && group.label === "Insläpp");
  if (today < permanentDate || section.sources.hours.url !== website || !swim || !entry ||
    swim.week[6] !== null || entry.week[6] !== null) return;
  const published = swim.week.slice(0, 6).map(day => day === null ? null :
    combineSwimWindows(day.map(({ start, end }) => ({ start, end }))).map(({ start, end }) => [start, end]));
  // Do not guess under a different or incomplete regular schedule. Any
  // explicit replacement Sunday hours or dated exceptions take precedence.
  if (JSON.stringify(published) !== JSON.stringify(ordinary)) return;
  const source = ordinance + "#page=13";
  const valid = await trySource(ordinance, async () => {
    const bytes = await getOfficial(ordinance, "bytes");
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw Error("Wrong Forshallen decision document");
    const { text } = await extractText(bytes.slice(), { mergePages: false });
    if (!reviewedForshallenDecision(text[12] ?? "")) throw Error("Unrecognized Forshallen Sunday decision");
    return true;
  });
  const retained = !valid && prior?.visit?.links.some(link => link.url === source && link.title === title) &&
    ["swim", "entry"].every(kind => prior.hours.some(group => group.kind === kind && group.week[6]?.length === 0));
  if (!valid && !retained) return;
  swim.week[6] = [];
  entry.week[6] = [];
  section.visit ??= { notes: [], links: [] };
  if (!section.visit.links.some(link => link.url === source)) section.visit.links.push({ title, url: source });
  if (retained) section.sources.hours = prior.sources.hours;
}
