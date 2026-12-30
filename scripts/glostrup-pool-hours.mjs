import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const id = "dk-glostrup-svoemmehal";
const name = "Glostrup Fritidscenter Svømmehal";
const operator = "Glostrup Kommune";
const base = "https://fritid-glostrup.glostrup.dk/aabningstider/";
const url = base + "normale-aabningstider-for-glostrup-fritidscenter-svoemmehal-and-motion";
const holidayUrl = base + "saerlige-aabningstider";
const from = "2026-12-11";
const to = "2026-12-31";
const lastReview = "2027-01-31";
const calendar = new Intl.DateTimeFormat("en-CA", {timeZone: "Europe/Copenhagen"});
const norm = value => value.replace(/\s+/gu, " ").trim();

const hoursTitle = "Normale åbningstider for Glostrup Fritidscenter - Svømmehal & Motion";
const holidayTitle = "Særlige lukkedage og åbningstider 2026";
const pages = {
  [url]: {title: hoursTitle, digest: "eec864add46a9b6d41c1a762511332979e4f9c74b65801652716e63fd756f440"},
  [holidayUrl]: {title: holidayTitle, digest: "7ad0c1a46a3f669d1c69a8a29e8349a8c838f5ff3cf55e4bc7ef46c9bd816c2f"},
};
const fields = ["src", "srcset", "data-src", "data-srcset", "data", "poster", "alt"];

function verifyPage(at, html) {
  const {title, digest} = pages[at], $ = load(html);
  const canonical = $("head link[rel~=canonical i]"), og = $('head meta[property="og:url" i]');
  const h1 = $("h1");
  if ($("head title").length !== 1 || norm($("head title").text()) !== title ||
      canonical.length !== 1 || canonical.attr("href") !== at || og.length !== 1 || og.attr("content") !== at ||
      $("head base, head meta[http-equiv=refresh i]").length ||
      (at === holidayUrl ? h1.length !== 1 || norm(h1.text()) !== title : h1.length !== 0)) {
    throw Error("Glostrup exact municipal page identity changed");
  }
  const specialLinks = $("a[href]").filter((_, a) => norm($(a).text()) === "Særlige åbningstider");
  if (specialLinks.length !== 1 || specialLinks.attr("href") !== holidayUrl) {
    throw Error("Glostrup linked special-hours publication changed");
  }
  // Pin normalized visible content and embedded notices. This intentionally
  // includes notices outside the swim and holiday table wrappers.
  $("script,style,template").remove();
  $("br").replaceWith(" ");
  const media = $("body img,body source,body object,body iframe,body video,body embed").toArray().map(node =>
    [node.name, ...fields.map(key => node.attribs[key] ?? "")]);
  if (createHash("sha256").update(JSON.stringify([norm($("body").text()), media])).digest("hex") !== digest) {
    throw Error("Glostrup municipal timetable or competing notice changed");
  }
}

const span = (start, end) => ({ start, end });
const age = (start, end, legacy) => ({ start, end, note: "Kun 16+", ...(!legacy && { restricted: true }) });
function programmes(source, legacy = false, through = to) {
  const bounded = { validFrom: from, validTo: through };
  const swim = [[span(390,1080), age(1080,1290,legacy)], ...Array.from({length:4}, () => [span(390,1080)]),
    [span(480,930)], [span(480,930)]];
  const ticket = [[span(390,1080), age(1080,1230,true)], ...Array.from({length:4}, () => [span(390,1020)]),
    [span(480,900)], [span(480,900)]];
  return legacy ? [
    { kind: "swim", label: "Svømning", week: swim, notes: [], source },
    { kind: "entry", label: "Billetsalg", week: ticket, notes: [], source },
  ] : [
    { kind: "swim", label: "Offentlig svømning", facilityOnly: true, week: swim, ...bounded, source, notes: [
      "Mandag fra kl. 18.00 er svømmehallen for gæster fra 16 år (VoksenStilleAften). Motion og det særskilte varmtvandsprogram følger ikke disse tider.",
      "Julens tider er for svømmehallen. Bad og omklædning kan ifølge den almindelige vejledning benyttes i op til 30 minutter efter opkald fra vandet.",
    ] },
    { kind: "entry", label: "Seneste indgang ikke bekræftet", week: Array(7).fill(null), ...bounded, source, notes: [
      "AquaShop-billetsalg: mandag kl. 06.30–20.30, tirsdag–fredag kl. 06.30–17.00, lørdag–søndag kl. 08.00–15.00. Hvis billetsalget er ubemandet, henviser centeret til en servicevært.",
      "Billetsalgets tider er ikke en bekræftet sidste indgang. Sidste indgang på jule- og nytårsdatoerne er heller ikke oplyst.",
    ] },
  ];
}

const exceptions = [
  ...["2026-12-25","2027-01-01"].map(day => ({ from: day, to: day, intervals: [] })),
  ...[["2026-12-24",420,780],["2026-12-26",480,930],["2026-12-31",420,780]].flatMap(([day,start,end]) => [
    { from: day, to: day, kind: "swim", intervals: [span(start,end)] },
    { from: day, to: day, kind: "entry", unconfirmed: true },
  ]),
];
const normalizedRules = rules => [...rules].sort((a,b) =>
  a.from.localeCompare(b.from) || a.to.localeCompare(b.to) || (a.kind ?? "").localeCompare(b.kind ?? ""));

const expectedPools = [["Svømmebassin","lap",25],["BørneLegeBassin",undefined,undefined],
  ["BabyBassin",undefined,undefined],["Varmtvandsbassin",undefined,undefined]];

function verifyRecord({ facility, section, source }) {
  const localDay = calendar.format(new Date(source.checkedAt));
  const old = section?.sources?.hours, oldHoliday = section?.sources?.specialHours, supplement = section?.sources?.hoursSupplement;
  if (localDay < from || localDay > lastReview || source.url !== url ||
      facility?.id !== id || facility.name !== name || facility.municipality !== "Glostrup" ||
      facility.municipalityCode !== "161" || facility.operator !== operator || facility.directory !== url ||
      facility.hotel || facility.upcoming || facility.sections?.length !== 1 || facility.sections[0] !== section ||
      section.id !== id || section.name !== name || section.website !== url || section.environment !== "indoor" ||
      section.address !== "Christiansvej 2, 2600 Glostrup" || !isDeepStrictEqual(section.location,[55.6646849,12.3866236]) ||
      section.memberSwimming || section.reservationOnly || section.statusRequired || section.outdoorStatusRequired || section.closure ||
      section.holidays.length || !isDeepStrictEqual(section.pools?.map(p => [p.name,p.kind,p.length]),expectedPools) ||
      section.pools.some(p=>p.restricted || p.swimLength !== undefined || (p.quantity !== undefined && p.quantity !== 1)) ||
      !old || old.url !== url || !Number.isFinite(Date.parse(old.checkedAt)) || Date.parse(old.checkedAt) > Date.parse(source.checkedAt) ||
      !oldHoliday || oldHoliday.url !== holidayUrl || !Number.isFinite(Date.parse(oldHoliday.checkedAt)) ||
      Date.parse(oldHoliday.checkedAt) > Date.parse(old.checkedAt) ||
      !isDeepStrictEqual(normalizedRules(section.exceptions), normalizedRules(exceptions)) ||
      ![[false, to], [false, lastReview], [true, to]].some(([legacy, through]) => isDeepStrictEqual(section.hours, programmes(old, legacy, through)) &&
        (legacy ? !supplement && oldHoliday.checkedAt === old.checkedAt :
          isDeepStrictEqual(supplement, {...old,url:holidayUrl})))) {
    throw Error("Glostrup catalogue identity, programme, or prior exceptions need review");
  }
}

async function extra({ html, source, section, facility, fetchImpl }) {
  verifyRecord({ source, section, facility });
  verifyPage(url, html);
  const r = await fetchSourceResponse(holidayUrl, {signal: AbortSignal.timeout(9000), headers: {accept: "text/html"}},
    (destination, options) => {
      if (destination.href !== holidayUrl) throw Error("Glostrup special-hours source redirected");
      return fetchImpl(destination.href, options);
    });
  if (r.url !== holidayUrl || r.status !== 200 || !/^text\/html\b/iu.test(r.headers.get("content-type") ?? "")) {
    await r.body?.cancel();
    throw Error("Glostrup exact special-hours source unavailable");
  }
  verifyPage(holidayUrl,await readSourceResponse(r,"text"));
  return true;
}

export function glostrupProgramme(source) {
  const day = calendar.format(new Date(source.checkedAt));
  if (source.url !== url || day < from || day > lastReview) throw Error("Glostrup timetable outside review window");
  // The municipality lists the weekly hours separately from the annual
  // closure chart. Its final exception is the closure on 1 January.
  return { hours: programmes(source, false, day >= "2026-12-30" ? lastReview : to),
    exceptions: structuredClone(exceptions), hoursSupplement: {...source,url:holidayUrl} };
}

function parse(html, source, requested, verified) {
  if (requested !== id || source.url !== url || verified !== true) throw Error("Glostrup combined evidence not verified");
  verifyPage(url,html);
  return glostrupProgramme(source);
}
export const glostrupPool = { id, url, extra, parse };
