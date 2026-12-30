import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { nordicPoolReviews, recordNordicPoolReview } from "./nordic-reviewed-pools.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const base = "https://idraet.gladsaxe.dk/idraetsanlaeg/";
const outdoor = "https://idraet.gladsaxe.dk/aktiviteter/friluftsbadet";
const oldDirectory = "https://svomning.dk/haller/";
const sourceUrl = slug => base + slug + "-svoemmehal/aabningstider-for-" + slug + "-svoemmehal";
const calendar = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const from = "2026-12-11";
const to = "2026-12-31";
const lastReview = "2027-01-31";
const winter = "2026-12-30";
const norm = text => text.replace(/\s+/gu, " ").trim();

export const gladsaxeOutdoorId = "dk-gladsaxe-friluftsbad";
export const gladsaxeOutdoorUrl = outdoor;

export async function collectGladsaxeOutdoorEvidence(checkedAt, fetchImpl) {
  const $ = load(await fetchNordicSource(outdoor, { fetchImpl }));
  const copy = norm($("main").text());
  const from = "2026-10-01", to = "2027-04-01";
  const today = calendar.format(new Date(checkedAt));
  if ($('link[rel="canonical"]').attr("href") !== outdoor || norm($("main h1").text()) !== "Friluftsbadet" ||
      !copy.includes("Friluftsbadet er åbent for vinterbadning.") ||
      !copy.includes("(for sæsonen 1. oktober 2026 til 1. april 2027)") ||
      !copy.includes("vinterbade i Gladsaxe Friluftsbad og benytte saunaen ved køb af sæsonabonnement") ||
      today < from || today > to) {
    throw new Error("Gladsaxe Friluftsbad winter access needs a current source edition");
  }
  // The listed weekday times apply to the sauna, not to the outdoor pool.
  return { status: { url: outdoor, checkedAt }, notice: { text: "Vinterbadning med sæsonabonnement.", url: outdoor, from, to } };
}

const commonHoliday = {
  "2026-12-24": [], "2026-12-25": [], "2026-12-31": [], "2027-01-01": [],
};
const venues = [
  {
    slug: "gladsaxe", name: "Gladsaxe Svømmehal", address: "Vandtårnsvej 55, 2860 Søborg",
    point: [55.735314, 12.4980748], directory: oldDirectory, outdoors: true,
    body: "aff3c4f1a5ba9f6e67f2ccdcc59d378eb161126cee3c09976a9bf9d615dd64c4",
    week: [[420,1260],[420,960],[420,1260],[420,960],[420,960],[480,900],[480,900]],
    dates: {
      ...commonHoliday, "2026-12-16": [420,720], "2026-12-17": [], "2026-12-18": [], "2026-12-19": [],
      "2026-12-20": [], "2026-12-23": [480,900], "2026-12-26": [480,900], "2026-12-27": [480,900],
      "2026-12-28": [420,1260], "2026-12-29": [420,960], "2026-12-30": [420,1260], "2027-01-04": [],
    },
    notes: [
      "Tiderne gælder den indendørs svømmehal, ikke friluftsbadet eller de særskilte tider i varmtvandsbassinerne.",
      "Om tirsdagen kl. 08.15–08.30 lægges det store bassin om fra langbane; svømmere i bassinet skal kortvarigt op af vandet.",
    ],
  },
  {
    slug: "bagsvaerd", name: "Bagsværd Svømmehal", address: "Værebrovej 158, 2880 Bagsværd",
    point: [55.7575065, 12.4323392], directory: sourceUrl("bagsvaerd"), outdoors: false,
    body: "c1628a9f82ab28faa8b7d1da624d770adc0e652b822e5f18d770197b7e29df97",
    week: [[420,1200],[780,1200],[420,1200],[780,1200],[420,1200],[480,1020],[480,1020]],
    dates: {
      ...commonHoliday, "2026-12-23": [480,1020], "2026-12-26": [480,1020], "2026-12-27": [480,1020],
      // The exact published line says “kl. 7-.20.00”. Do not repair it.
      "2026-12-28": null, "2026-12-29": [420,1200], "2026-12-30": [420,1200],
    },
    notes: ["Varmtvandsbassinet har særskilte åbningstider. Åbningstiden den 28. december er ikke bekræftet."],
  },
];

const swimLabel = "Offentlig svømning";
const entryLabel = "Sidste indgang (døre og billetsalg)";
const physicalFields = ["src", "srcset", "data-src", "data-srcset", "data", "poster", "alt"];
function verifyPage(venue, url, html) {
  const page = load(html);
  const title = "Åbningstider for " + venue.name;
  const canonical = page('head link[rel~="canonical" i]');
  if (canonical.length !== 1 || canonical.attr("href") !== url || page("head title").length !== 1 ||
      norm(page("head title").text()) !== title ||
      page("head base").length !== 1 || page("head base").attr("href") !== "https://idraet.gladsaxe.dk/" ||
      page('head meta[http-equiv="refresh" i]').length ||
      page("main").length !== 1 || page("main h1").length !== 1 || norm(page("main h1").text()) !== title) {
    throw Error("Gladsaxe swimming-hours page identity changed");
  }
  // Body text + embeds catches competing notices, including sibling alerts
  // outside main, without pinning CMS-generated metadata or raw markup.
  page("script,style,template").remove();
  page("br").replaceWith(" ");
  const media = page("body img,body source,body object,body iframe,body video,body embed").toArray().map(node =>
    [node.name, ...physicalFields.map(field => node.attribs[field] ?? "")]);
  if (createHash("sha256").update(JSON.stringify([norm(page("body").text()), media])).digest("hex") !== venue.body) {
    throw Error("Gladsaxe swimming-hours or municipal notice needs review");
  }
}

function knownLayout(section, source) {
  if (!section.pools?.length) return section.pools?.length === 0;
  // Validate exactly the independently measured layout against the original
  // review. Never replace or redate basin measurements from a timetable.
  const proof = section.sources?.poolMeasurements;
  const review = nordicPoolReviews.get(section.id)?.find(row => row.url === proof?.url && row.inventory?.length === 0);
  return Boolean(review && Date.parse(proof.checkedAt) <= Date.parse(source.checkedAt) &&
    recordNordicPoolReview(structuredClone(section), review, proof, true));
}

function verifyCatalogue(venue, id, url, facility, section, source) {
  const d = calendar.format(new Date(source.checkedAt));
  const other = facility?.sections?.[1];
  if (source.url !== url || d < from || d > lastReview || facility?.id !== id ||
      facility.name !== venue.name || facility.directory !== venue.directory || facility.operator !== "Gladsaxe Idrætsanlæg" ||
      facility.municipality !== "Gladsaxe" || facility.municipalityCode !== "159" || facility.hotel || facility.upcoming ||
      facility.sections.length !== (venue.outdoors ? 2 : 1) || facility.sections[0] !== section ||
      (venue.outdoors && (other.id !== "dk-gladsaxe-friluftsbad" || other.website !== outdoor || other.environment !== "outdoor")) ||
      section.id !== id || section.name !== venue.name || section.address !== venue.address || section.website !== url ||
      section.environment !== "indoor" || !knownLayout(section, source) || section.location?.length !== 2 ||
      venue.point.some((coordinate, i) => section.location[i] !== coordinate) ||
      section.reservationOnly || section.memberSwimming || section.statusRequired || section.outdoorStatusRequired || section.closure ||
      section.holidays.length || !hasCompatibleProgramme(venue, section, source)) {
    throw Error("Gladsaxe indoor venue identity or existing source needs review");
  }
}

const intervals = ([start, close], kind) => [{ start, end: close - (kind === "entry" ? 60 : 30) }];
function programmes(venue, source, legacy = false, january = false) {
  return [["swim", swimLabel], ["entry", legacy ? "Sidste indgang" : entryLabel]].map(([kind, label]) => ({
    kind, label, week: venue.week.map((item, index) => {
      if (january && venue.outdoors) {
        // The renovation notice explicitly limits the Friday closing rule
        // to the works scheduled through December. No new close is stated.
        if (index === 4) return null;
        if (index === 1 && kind === "swim") return [{start:item[0],end:495},{start:510,end:item[1]-30}];
      }
      return intervals(item, kind);
    }),
    validFrom: legacy ? "2026-12-07" : january && venue.outdoors ? "2026-12-21" : from,
    validTo: january ? lastReview : legacy && !venue.outdoors ? "2027-01-03" : to,
    source,
    ...(january && kind === "swim" && { facilityOnly: true }),
    notes: legacy ? [] : kind === "swim" ? [
      ...venue.notes,
      ...(january && venue.outdoors ? [
        "Fredagenes lukketid efter nytår er ikke bekræftet. Den tidligere lukketid kl. 16 gælder under renoveringen i Mørkhøj Park.",
        "Fredag 22. januar er der begrænset plads kl. 10.30–15.30.",
      ] : []),
    ] : ["Indgang og billetsalg lukker en time før svømmehallens lukketid."],
  }));
}

const intervalOrder = (a,b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to) || a.kind.localeCompare(b.kind);
function reviewedExceptions(venue, legacy = false) {
  const values = Object.entries(venue.dates);
  if (legacy && venue.outdoors) {
    // The original seed grouped the same championship closure into one range.
    for (let i = values.length - 1; i >= 0; i--) {
      if (values[i][0] >= "2026-12-17" && values[i][0] <= "2026-12-20") values.splice(i, 1);
    }
    values.push(["2026-12-17", [], "2026-12-20"]);
  }
  return values.flatMap(([day, value, end = day]) => ["swim", "entry"].map(kind => ({
    from: day, to: end, kind,
    ...(value === null ? { unconfirmed: true } : { intervals: value.length ? intervals(value, kind) : [] }),
  }))).sort(intervalOrder);
}

function hasCompatibleProgramme(venue, section, source) {
  const prior = section.sources?.hours;
  if (!prior || prior.url !== source.url || !Number.isFinite(Date.parse(prior.checkedAt)) ||
      Date.parse(prior.checkedAt) > Date.parse(source.checkedAt) ||
      !section.exceptions.every(item => typeof item.kind === "string")) return false;
  const actual = [...section.exceptions].sort(intervalOrder);
  // A new override, an independently updated programme, or a differently
  // scoped schedule is evidence this adapter did not review. Decline the
  // entire replacement rather than losing that evidence or fresh-stamping it.
  return [[false, true], [false, false], [true, false]].some(([legacy, january]) =>
    isDeepStrictEqual(section.hours, programmes(venue, prior, legacy, january)) &&
    isDeepStrictEqual(actual, reviewedExceptions(venue, legacy)));
}


export function gladsaxeIndoorProgramme(source) {
  const venue = venues.find(v => source.url === sourceUrl(v.slug));
  const day = calendar.format(new Date(source.checkedAt));
  if (!venue || day < from || day > lastReview) throw Error("Gladsaxe programme outside review window");
  return { hours: programmes(venue, source, false, day >= winter), exceptions: reviewedExceptions(venue) };
}

export const gladsaxeIndoorPools = venues.map(venue => {
  const id = "dk-" + venue.slug + "-svoemmehal", url = sourceUrl(venue.slug);
  return {
    id, url,
    extra: ({ html, source, facility, section }) => {
      verifyCatalogue(venue, id, url, facility, section, source);
      verifyPage(venue, url, html);
      return true;
    },
    parse(html, source, requested, verified) {
      if (requested !== id || source.url !== url || verified !== true) throw Error("Gladsaxe indoor venue not verified");
      verifyPage(venue, url, html);
      return gladsaxeIndoorProgramme(source);
    },
  };
});
