import { createHash } from "node:crypto";
import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { emptyWeek, makeGroup } from "./swedish-timetable.mjs";

const page = "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html";
const image = "https://www.markaryd.se/images/200.473ad08f1a22b6cf1446485d/1796718449105/Badtider%20jul26.jpeg";
const hash = "563fcfe33836c0deb330feb94c811f7a5844c84ea3f3590c0951a3133aeaa0c0";
const from = "2026-12-21", to = "2027-01-06";
const title = "Jul- och nyårstider";
const notice = "Jultiderna visar bassängens öppettider. Tisdag efter kl. 18 gäller vuxenbad; ordinarie tid för vattengympa och simskola visas inte som allmän badtid.";
const label = "Bassäng", kind = "swim";
const days = {
  "2026-12-22": [[360,510],[720,1080],[1080,1110,"Endast vuxna"]],
  "2026-12-23": [[660,960]],
  "2026-12-27": [[660,960]],
  "2026-12-29": [[360,510],[720,1080],[1080,1110,"Endast vuxna"]],
  "2026-12-30": [[720,960],[1080,1170]],
  "2027-01-02": [[750,960]],
  "2027-01-03": [[660,960]],
};

function referencedPoster($) {
  const title = normal($("main h1").text());
  const canonical = $("link[rel=canonical]").attr("href");
  if (title !== "Hannabadet" || !canonical || new URL(canonical, page).href !== page ||
      $("meta[http-equiv=refresh i]").length ||
      $("main img[src]").filter((_, x) => URL.canParse($(x).attr("src"), page) && new URL($(x).attr("src"), page).href === image).length !== 1) {
    throw Error("Missing exact Hannabadet holiday poster");
  }
  return image;
}

// On 21 December Markaryd removed the regular timetable and the
// three ordinary restrictions, leaving only the dated poster. Verify
// that edition independently and never carry regular hours beyond it.
function posterOnly($, today) {
  return today >= from && today <= to &&
    $("span:has(> strong)").toArray().some(node =>
      normal($(node).text()) === "Senast uppdaterad: 21 december 2026 08:03") &&
    !$("main p").toArray().some(node =>
      /^(?:Tisdag|Torsdag|Morgonsim|Simskola|Vattengympa|Söndag|Lördag)/iu.test(normal($(node).text())));
}

export async function verifyHannabadetPoster(html, today, fetchOfficial, trySource) {
  const $ = load(html);
  if (!posterOnly($, today)) return;
  return trySource(image, async () => {
    const bytes = await fetchOfficial(referencedPoster($), "bytes");
    if (createHash("sha256").update(bytes).digest("hex") !== hash) throw Error("Edited Hannabadet holiday poster");
    return true;
  });
}

export function hannabadetPosterOnly($, source, today, verified, visit) {
  if (!posterOnly($, today) || verified !== true || referencedPoster($) !== image) return;
  const hoursSource = { url: image, checkedAt: source.checkedAt };
  const group = { ...makeGroup({ label, kind }, emptyWeek(), hoursSource), validFrom: from, validTo: to };
  const exceptions = hannabadetHolidayExceptions();
  // The replacement poster is the only remaining publication. It shows
  // longer windows than the prior public programme on Tue/Wed. Retain the
  // previously reserved parts as qualified, not ordinary public sessions.
  for (const row of exceptions) {
    if (row.from === "2026-12-22" || row.from === "2026-12-29") {
      row.intervals.at(-1).note = "Kontrollera åldersgränsen för kvällsbad.";
      row.intervals.push({ start: 1110, end: 1170, restricted: true, note: "Kontrollera om bassängerna är reserverade för vattengympa." });
    } else if (row.from === "2026-12-30") {
      row.intervals.splice(1, 0, { start: 960, end: 1080, restricted: true, note: "Kontrollera om bassängerna är reserverade för simskola." });
    }
  }
  return { hours: [group], hoursSource, exceptions, visit: { ...visit, links: [{ url: image, title }] } };
}

export function hannabadetHolidayEvidence(html) {
  const $ = load(html);
  referencedPoster($);
  const lines = $("main p").toArray().map(x => normal($(x).text()));
  for (const required of [/^Tisdagar och torsdagar endast vuxna efter 18[.:]00$/iu,
    /^Vattengympa tisdagar 18[.:]30[-–]19[.:]30 i båda bassängerna$/iu,
    /^Simskola onsdagar 16[-–]18 i båda bassängerna$/iu]) {
    if (!lines.some(line => required.test(line))) throw Error("Changed Hannabadet public-access restriction");
  }
  return image;
}

export function hannabadetHolidayExceptions() {
  const exceptions = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    exceptions.push({ from:day, to:day, label, kind, intervals:(days[day] ?? []).map(([start,end,note]) =>
      ({ start, end, ...(note && { note, restricted:true }) })) });
  }
  return exceptions;
}

export async function collectHannabadetHoliday(section, previous, html, today, fetchOfficial, trySource) {
  if (section.sources?.hours?.url === image && section.hours.some(g => g.validFrom === from && g.validTo === to)) return;
  if (today > to || today < "2026-12-08" || !section.hours.some(g=>g.kind===kind && g.label===label)) return;
  const officialHtml = html ?? await trySource(page, () => fetchOfficial(page));
  const reference = officialHtml && await trySource(page, () => referencedPoster(load(officialHtml)));
  const recognised = reference && await trySource(image, async () => {
    const bytes = await fetchOfficial(hannabadetHolidayEvidence(officialHtml), "bytes");
    if (createHash("sha256").update(bytes).digest("hex") !== hash) throw Error("Edited Hannabadet holiday poster");
    return true;
  });
  const retained = previous?.visit?.links?.some(link=>link.url===image && link.title===title);
  const exact = hannabadetHolidayExceptions();
  const prior = retained ? (previous.exceptions ?? []).filter(x=>x.kind===kind && x.label===label && x.from>=from && x.to<=to) : [];
  if (!recognised && !prior.length && !reference) return;
  const published = recognised ? exact : prior.length ? prior : [{from,to,label,kind,unconfirmed:true}];
  const overrides = published.filter(x=>x.to>=today);
  section.exceptions = [...section.exceptions.filter(x=>{
    if (x.kind!==kind || x.label!==label) return true;
    if ((recognised || prior.length) && x.unconfirmed && x.from===from && x.to===to) return false;
    return !overrides.some(y=>x.from===y.from && x.to===y.to);
  }), ...overrides];
  if (!recognised && !prior.length) return;
  if (!recognised) {
    const previousSource = previous?.sources?.hours;
    if (previousSource) section.sources.hours = previousSource;
    const previousGroup = previous?.hours?.find(g=>g.kind===kind && g.label===label);
    for (const group of section.hours.filter(g=>g.kind===kind && g.label===label)) {
      if (previousGroup?.source) group.source = previousGroup.source;
      else if (previousSource) group.source = previousSource;
    }
  }
  const { notes=[], links=[] } = section.visit ?? {};
  section.visit = { notes:[...new Set([...notes,notice])], links:[...links.filter(l=>l.url!==image),{url:image,title}] };
}
