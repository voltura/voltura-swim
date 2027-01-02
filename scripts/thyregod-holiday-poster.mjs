import { createHash } from "node:crypto";
import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { ownsThyregodPrevious } from "./thyregod-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const pageUrl = "https://centerthyregod.dk/svommehal-badeland";
const facilityId = "dk-center-thyregod";
const facilityName = "Center Thyregod Svømmehal og Badeland";
const directoryUrl = "https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/";
function assertReviewedFacility(facility, section) {
  if (facility?.id !== facilityId || facility.name !== facilityName || facility.operator !== "Vejle Kommune" ||
      facility.municipality !== "Vejle" || facility.municipalityCode !== "630" || facility.directory !== directoryUrl ||
      facility.hotel || facility.upcoming || facility.sections.length !== 1 || facility.sections[0] !== section ||
      section.id !== facilityId || section.name !== facilityName || section.website !== pageUrl ||
      section.address !== "Søndergade 27E, 7323 Give" || section.environment !== "indoor" ||
      section.location?.length !== 2 || section.location[0] !== 55.9056877 || section.location[1] !== 9.2611736 ||
      section.reservationOnly || section.memberSwimming || section.statusRequired || section.outdoorStatusRequired ||
      section.closure || section.poolCount !== undefined ||
      !(same(section.pools,[])||same(section.pools,[{name:"25 m bassin",length:25,kind:"leisure"}])||
        same(section.pools,[{name:"25 m bassin",length:25,kind:"leisure"},
          {name:"Badelandets tropiske bassin",kind:"leisure",temperature:[33,33],
            temperatureSource:{url:"https://www.thyregodvester.dk/foreninger/fritidscenter-badeland/",checkedAt:"2027-01-01T02:11:11.796Z"}}])) ||
      section.hours.some(group => group.kind === "entry")) throw Error("Thyregod catalogue identity needs review");
}
const posterRoot = "https://centerthyregod.dk/templates/yootheme/cache/Juleaabningstider_2026-";
const editions = [
  ["49cee56e.png", "04af78a0ba7b8a2fbdd5f3e3e971d553b6651cb89d135016616cd9e4dcf596e5"],
  ["17b19489.png", "b8b12527cec563dd5f349fa7987600a8c7ba0542f2d2cd5c1367838289db9c2d"],
  ["c548d944.png", "408ce0df1cfaa5005b8c29d892b08546e98f6b367003e88f836c5ceaf3034030"],
];
export const thyregodPosterUrl = posterRoot + editions[0][0];

const comparedAttributes = ["src", "srcset", "data-src", "data-srcset", "data", "poster", "alt"];
// Current 2026-12-31 visible article and mounted responsive media were re-reviewed.
const reviewedBodies = new Set(["609fda0312c3d6b966eba25889f29e07565b02dae8f9b12d0962afd9c9506b9f","0d6b6b42eb418c6954e9e654f05d9a57e642da98b73524383c61c940b3fe3bf8"]);
function assertReviewedHolidayPage(html) {
  const page = load(html);
  const head = page("head");
  if (head.length !== 1 || head.children("title").length !== 1 ||
      head.children("title").text().trim() !== "Svømmehal & Badeland" ||
      head.children("base").length !== 1 || head.children("base").attr("href") !== pageUrl ||
      head.find('link[rel~="canonical" i],meta[property="og:url" i],meta[http-equiv="refresh" i]').length) {
    throw Error("Thyregod canonical page identity needs review");
  }
  const body = page("body");
  body.find("script,style,template,noscript").remove();
  // Review the visible content as a whole. A competing notice may be wrapped,
  // split across a heading and prose, or outside of the usual poster card.
  // Ignore markup and whitespace churn, but bind all embedded media slots.
  const text = body.text().replace(/\s+/gu, " ").trim();
  const media = body.find("img,picture source,iframe,object,embed,video").toArray().map(node =>
    [node.name, ...comparedAttributes.map(key => node.attribs[key] ?? "")]);
  if (!reviewedBodies.has(hash(JSON.stringify([text, media])))) throw Error("Thyregod Christmas page needs review");
}

export async function fetchThyregodHolidayPosters({ html, source, facility, section, fetchImpl }) {
  assertReviewedFacility(facility, section);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (date < "2026-12-10" || date > "2027-01-10") throw Error("Thyregod Christmas edition is outside its review window");
  assertReviewedHolidayPage(html);
  // All PNG sizes actually selected by the operator's responsive image are
  // reviewed. Neither an unlinked cache derivative nor a redirect can supply
  // the schedule.
  const digests = [];
  for (const [file, expectedDigest] of editions) {
    const url = posterRoot + file;
    const r = await fetchSourceResponse(url, { signal: AbortSignal.timeout(6000), headers: { accept: "image/png" } },
      (destination, options) => {
        if (destination.href !== url) throw Error("Thyregod Christmas poster redirected");
        return fetchImpl(destination.href, options);
      });
    if (r.status !== 200 || r.url !== url || !/^image\/png\b/iu.test(r.headers.get("content-type") ?? "")) {
      await r.body?.cancel();
      throw Error("Thyregod Christmas poster unavailable");
    }
    const digest = hash(await readSourceResponse(r, "bytes"));
    if (digest !== expectedDigest) throw Error("Thyregod Christmas poster changed");
    digests.push(digest);
  }
  if(!ownsThyregodPrevious(section,html,source,digests))throw Error("Thyregod independently reviewed timetable changed");
  return digests;
}

const holidaySpans = {
  "2026-12-21": [[600, 840]], "2026-12-22": [[960, 1200]],
  "2026-12-24": [], "2026-12-25": [], "2026-12-26": [],
  "2026-12-27": [[600, 840]], "2026-12-28": [[600, 840]], "2026-12-29": [[600, 840]],
  "2026-12-30": [[570, 720], [960, 1200]], "2026-12-31": [], "2027-01-01": [],
  "2027-01-02": [[600, 840]], "2027-01-03": [[600, 840]],
};

export function thyregodHolidayOverlay(exceptions, source, digests) {
  if (!Array.isArray(digests) || digests.length !== editions.length ||
      editions.some(([, digest], i) => digest !== digests[i])) throw Error("Thyregod Christmas posters were not verified");
  return {
    exceptions: exceptions.map(item => Object.hasOwn(holidaySpans, item.from)
      ? { from: item.from, to: item.to, kind: item.kind, ...(holidaySpans[item.from].length && { unconfirmed: true }),
        intervals: holidaySpans[item.from].map(([start, end]) => ({ start, end, restricted: true })) }
      : item),
    hoursSupplement: { ...source, url: thyregodPosterUrl },
    notes: [
      "Juleplanens badetider, uden bekræftet seneste indgang: 21. december kl. 10.00–14.00, 22. december kl. 16.00–20.00, 27.–29. december kl. 10.00–14.00, 30. december kl. 09.30–12.00 og 16.00–20.00, 2.–3. januar kl. 10.00–14.00.",
      "Juleplanen har særskilt morgensvømning 21., 23., 28. og 30. december uden klokkeslæt. Den 23. december er der kun morgensvømning.",
      "Den 30. december kl. 15.00–16.00 er kun for voksne og er ikke medregnet i tiderne for alle.",
    ],
  };
}
