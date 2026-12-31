import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";

const id = "dk-boerkop-svoemmehal";
const directory = "https://www.vejle.dk/da/fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/";
const url = directory + "boerkop-svoemmehal/";
const from = "2026-12-11";
const to = "2027-01-01";
const calendar = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const span = (start, end) => ({ start, end });
const quiet = (start, end) => ({ start, end, note: "Kun for voksne", restricted: true });
// The Tuesday 20:00 audience change is not a hall closure. Keep the
// announced public block, but keep the differently scoped adult gate in notes.
const windows = (legacy = false) => [
  [[span(420, 465), span(720, 930)], [span(840, 1200), quiet(1200, 1290)], [span(420, 465)], [],
    [quiet(420, 570), span(840, 1170)], [span(540, 750)], [span(540, 750)]],
  [[span(420, 450), span(720, 900)], legacy ? [span(840, 1200), quiet(1200, 1260)] : null, [span(420, 450)], [],
    [quiet(420, 540), span(840, 1140)], [span(540, 720)], [span(540, 720)]],
];
const exceptions = ["entry", "swim"].map(kind => ({ from: "2026-12-21", to, intervals: [], kind }));
const labels = ["Offentlig svømning", "Sidste indgang"];
const notes = [
  ["Tirsdag kl. 14.00–20.00 er hallens annoncerede almindelige tid. Sidste indgang og tidspunktet, hvor man skal op af vandet før voksentiden, er ikke særskilt oplyst."],
  ["Tirsdagens almindelige indgangstid er ikke bekræftet. Kl. 21.00 gælder kun voksentiden fra kl. 20.00."],
];

function edition(html) {
  const $ = load(html);
  if ($("head link[rel~=canonical]").length !== 1 || $("head link[rel~=canonical]").attr("href") !== url ||
      $('head meta[property="og:url"]').length !== 1 || $('head meta[property="og:url"]').attr("content") !== url ||
      $("head base,head meta[http-equiv=refresh i]").length || $("main").length !== 1 ||
      $("main h1").length !== 1 || $("main h1").text().trim() !== "Børkop Svømmehal") {
    throw Error("Børkop canonical venue identity changed");
  }
  // The November 6 edition covers 2026 only. Pin the visible text and media,
  // including sibling notices outside the ordinary/holiday accordion.
  $("script,style,template").remove();
  $("br").replaceWith(" ");
  const visible = $("body").text().replace(/\s+/gu, " ").trim();
  const media = $("body img,body source,body object,body iframe,body video,body embed").toArray().map(node =>
    [node.name, ...["src", "srcset", "data-src", "data-srcset", "data", "poster", "alt"].map(key => node.attribs[key] ?? "")]);
  if (createHash("sha256").update(JSON.stringify([visible, media])).digest("hex") !==
      "69fde6c03607369946b65b63edebd244ff376c4d5dcf184b25958915fdd00660") throw Error("Børkop municipal timetable or notice changed");
}

function validateSection({ source, facility, section }) {
  const day = calendar.format(new Date(source.checkedAt));
  if (day < from || day > to) throw Error("Børkop reviewed edition has expired or not begun");
  const oldHours = (hoursValidFrom, hoursValidTo, weeks, approvedNotes) => section.hours.length === 2 &&
    section.hours.every((group, i) => isDeepStrictEqual(group, {
      label: labels[i], kind: i === 0 ? "swim" : "entry", week: weeks[i], validFrom: hoursValidFrom, validTo: hoursValidTo,
      notes: approvedNotes[i], source: section.sources.hours,
    }));
  const proof = section.sources?.hours;
  const lap=section?.pools?.[0], warm=section?.pools?.[1];
  // The separate official VisitVejle destination review may add the exact
  // warm basin, without changing the venue-level ordinary public timetable.
  const knownWarm=warm && warm.name==="Varmtvandsbassin" && warm.kind==="leisure" &&
    isDeepStrictEqual(warm.temperature,[32,32]) &&
    warm.temperatureSource?.url==="https://www.visitdenmark.dk/danmark/explore/boerkop-svoemmehal-gdk1077835" &&
    Date.parse(warm.temperatureSource.checkedAt)<=Date.parse(source.checkedAt) &&
    Object.keys(warm).every(key=>["name","kind","temperature","temperatureSource"].includes(key));
  const compatiblePools = Array.isArray(section?.pools) && (section.pools.length === 0 ||
    (section.pools.length === 1 || section.pools.length === 2 && knownWarm) &&
    lap?.kind === "lap" && lap.length === 25 &&
    (lap.swimLength === undefined || lap.swimLength === 25) && !lap.restricted &&
    (lap.quantity === undefined || lap.quantity === 1));
  if (source.url !== url || facility?.id !== id || facility.name !== "Børkop Svømmehal" ||
      facility.municipality !== "Vejle" || facility.municipalityCode !== "630" || facility.operator !== "Vejle Kommune" ||
      facility.directory !== directory || facility.hotel || facility.upcoming || facility.sections?.length !== 1 ||
      facility.sections[0] !== section || !compatiblePools || section.id !== id || section.name !== "Børkop Svømmehal" || section.website !== url ||
      section.address !== "Skolebakken 1, 7080 Børkop" || section.environment !== "indoor" ||
      !isDeepStrictEqual(section.location, [55.6414895, 9.6436778]) || section.reservationOnly ||
      section.memberSwimming || section.statusRequired || section.outdoorStatusRequired || section.closure ||
      section.holidays.length || proof && (proof.url !== url || !Number.isFinite(Date.parse(proof.checkedAt)) ||
        Date.parse(proof.checkedAt) > Date.parse(source.checkedAt)) ||
      !(section.hours.length === 0 && !proof && !section.exceptions.length ||
        proof && isDeepStrictEqual(section.exceptions, exceptions) &&
          (oldHours("2026-12-07", "2026-12-31", windows(true), [[], []]) || oldHours(from, to, windows(), notes)))) {
    throw Error("Børkop catalogue identity or successor timetable needs review");
  }
  return true;
}

function parse(html, source, facilityId, ready) {
  if (facilityId !== id || ready !== true) throw Error("Børkop exact catalogue record not verified");
  edition(html);
  const hours = windows().map((week, i) => ({
    label: labels[i], kind: i === 0 ? "swim" : "entry", validFrom: from, validTo: to, week, notes: [...notes[i]], source,
  }));
  return { hours, exceptions: structuredClone(exceptions) };
}

export const boerkopPool = { id, url, parse, extra: validateSection };
