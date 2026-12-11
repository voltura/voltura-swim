import { load } from "cheerio";
import { assertEdition, dateIn, finHolidayDays, hoursEntry, normalized, parseInterval, parseClock } from "./finnish-pool-hours-shared.mjs";

const waterPark = "fi-flamingo-spa-vesipuisto";
const christmas = "https://xocenter.fi/%f0%9f%8e%84-poikkeavat-aukioloajat-asiakaspalvelu-spa-%f0%9f%8e%84/";
const text = el => normalized(el.text()).replace(/\s*[-–−]\s*/gu, "-");

export function spaPage(html, url, title) {
  const $ = load(html);
  const canonical = $('link[rel="canonical"]');
  if (canonical.length !== 1 || encodeURI(decodeURI(canonical.attr("href"))) !== encodeURI(decodeURI(url)) ||
      normalized($("head title").text()) !== title || $("meta[http-equiv=refresh i]").length) throw new Error("Unexpected Finnish spa page");
  $("script,style,noscript,svg,template,[hidden],[inert]").remove();
  $("[style]").filter((_, el) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(el.attribs.style)).remove();
  // Flamingo's actual timetables are in collapsible panels. Only expose the linked panels.
  if (url === "https://www.flamingospa.fi/info/aukiolo/") {
    $("h3.js-accordion-toggle[role=button]").next(".js-accordion-content").removeAttr("aria-hidden");
  }
  $("[aria-hidden=true i]").remove();
  $("br,p,h1,h2,h3,h4,h5,li,div,tr,td,a,span").each((_, e) => { $(e).before(" ").after(" "); });
  return { $, body: text($("body")) };
}

function requireOne(body, pattern) {
  const matches = [...body.matchAll(new RegExp(pattern, "gu"))];
  if (matches.length !== 1) throw new Error("Changed Finnish spa timetable or notice");
  return matches[0].slice(1);
}

function swim(range, exit = 0) {
  const { start, end } = parseInterval(range);
  if (start >= end - exit) throw new Error("Invalid spa exit time");
  return { start, end: end - exit };
}

const day = (range, exit) => [swim(range, exit)];
const repeat = (count, range, exit) => Array.from({ length: count }, () => day(range, exit));
const exception = (from, intervals, to = from) => ({ from, to, kind: "swim", intervals });

function xo({ body }, extraHtml, source) {
  requireOne(body, /Spa on avoinna asiakaspalvelun ollessa auki\..{0,55}Spa osasto K-18/u);
  const [work, sat, sun] = requireOne(body, /Asiakaspalvelu sekä spa palvelee: ma-pe: ([\d:-]+) la: ([\d:-]+) su: ([\d:-]+) Kulkuoikeus/u);
  const article = spaPage(extraHtml, christmas, "POIKKEAVAT AUKIOLOAJAT joulukuussa | ASIAKASPALVELU & SPA - XO Center");
  requireOne(article.body, /02\/12\/2026 POIKKEAVAT AUKIOLOAJAT joulukuussa/u);
  const [eve, sunday, last] = requireOne(article.body, /Joulun aikaan: 23\.12\. klo ([\d.-]+) 24\.-26\.12\. Suljettu 27\.12\. klo ([\d.-]+) 28\.-30\.12\. normaalisti 31\.12\. klo ([\d.-]+) Hyvät uutiset/u);
  return { label: "Spa", week: [...repeat(5, work), day(sat), day(sun)],
    hoursSupplement: { url: christmas, checkedAt: source.checkedAt },
    exceptions: [exception("2026-12-23", day(eve)), exception("2026-12-24", [], "2026-12-26"),
      exception("2026-12-27", day(sunday)), exception("2026-12-31", day(last)),
      { from: "2027-01-01", to: "2027-01-01", kind: "swim", unconfirmed: true }] };
}

function flamingo({ body, $ }) {
  requireOne(body, /uinti-ja saunomisaika päättyy 30 min ennen sulkemista\./u);
  requireOne(body, /Spa & saunamaailma: 24\.12\.2026-6\.1\.2027/u);
  function panel(name) {
    const node = $("h3.js-accordion-toggle[role=button]").filter((_, el) => text($(el)) === name).next(".js-accordion-content");
    if (node.length !== 1) throw new Error("Missing or repeated Flamingo schedule");
    return text(node);
  }
  const [ordinary, late, eve] = requireOne(panel("Spa & saunamaailma"), /^ma-to, su klo ([\d.-]+) pe-la klo ([\d.-]+) Poikkeukset: 24\.12\. klo ([\d.-]+) Katso hinnat ja osta lippu Varaa aika hoitoon$/u);
  const park = panel("Vesipuisto");
  const [daily, waterEve] = requireOne(park, /^ma-su klo ([\d.-]+) Poikkeukset: 24\.12\. klo ([\d.-]+) 🤫 Arkiaamuisin/u);
  requireOne(park, /Kaikki altaat ovat normaalisti avoinna/u);
  if (/\d{1,2}\.(?:1[0-2]|[1-9])\.(?!\d)/u.test(park.replace("24.12.", ""))) throw new Error("New water park exception");
  const label = "Uinti- ja saunomisaika";
  const exceptions = range => [exception("2026-12-24", day(range, 30))];
  return { label, week: [...repeat(4, ordinary, 30), ...repeat(2, late, 30), day(ordinary, 30)], exceptions: exceptions(eve),
    water: { label, week: repeat(7, daily, 30), exceptions: exceptions(waterEve) } };
}

function caribia({ body }) {
  const [range, close] = requireOne(body, /Kylpylän aukioloajat Aukioloajat Kylpylä on avoinna joka päivä klo ([\d.-]+)\. Allasosasto suljetaan klo (\d+\.\d\d) Kylpylän vastaanotto:/u);
  requireOne(body, /Kylpylän vastaanoton ollessa suljettuna kylpylän liput ja kulku hotellin vastaanotosta\./u);
  const { start, end } = parseInterval(range);
  const poolExit = parseClock(close);
  if (poolExit > end || poolExit <= start || /(?:Kylpylä|Allasosasto) (?:on )?suljettu\b/iu.test(body)) throw new Error("Check Caribia pool access");
  return { label: "Yleisöuinti", week: Array.from({ length: 7 }, () => [{ start, end: poolExit }]),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}

function korpilampi({ body }) {
  requireOne(body, /Sauna-ja allasosastoamme remontoidaan 15\.12\.2026-20\.1\.2027\. Tänä aikana saunat, uima-allas sekä ulkouimapaikka ovat suljettuna\./u);
  requireOne(body, /Et yövy meillä\? Ei ongelmaa, voit tulla saunomaan ja uimaan hotellille!/u);
  const [work, morning, evening] = requireOne(body, /Aukioloajat Ma-Pe-([\d:-]+) La-Su-([\d:-]+) & ([\d:-]+) Sauna /u);
  if (swim(morning).end >= swim(evening).start) throw new Error("Overlapping spa hours");
  return { label: "Uinti ja sauna", week: [...repeat(5, work), ...Array.from({ length: 2 }, () => [swim(morning), swim(evening)])],
    exceptions: [exception("2026-12-15", [], "2027-01-20")] };
}

function majvik({ body }) {
  requireOne(body, /Majvik Pools & Sauna: \* Monday 30\.11\. open 16-21 December: \* Monday-Friday open 4-9 pm \* Saturday 5\.12\. Family Spa Day 13-17; Spa for adults continues 17-21 \* Saturday 12\.12\. open 3-9 pm \* Sundays closed Spa wristband/u);
  requireOne(body, /13\.12\.-10\.1\. Spa and hotel are closed\. Welcome again 11\.1\.2027!/u);
  return { label: "Uinti ja sauna", week: [...repeat(5, "16-21"), [], []],
    exceptions: [exception("2026-12-12", day("15-21")), exception("2026-12-13", [], "2027-01-10")] };
}

function rokua({ body }) {
  const [work, fri, sat, sun] = requireOne(body, /Kylpylä MA-TO ([\d.-]+) PE ([\d.-]+) LA ([\d.-]+) SU ([\d.-]+) Huomioithan, että uintiaika päättyy 30 minuuttia ennen sulkemisaikaa\./u);
  const [first, before, eve, christmasDay, boxingDay, last] = requireOne(body, /Kylpylän poikkeusaukioloajat 18\.12\.2026-17\.1\.2027: 18\.12\. avoinna klo ([\d.-]+) 19\.-22\.12\. suljettu 23\.12\. avoinna klo ([\d.-]+) 24\.12\. avoinna klo ([\d.-]+) 25\.12\. avoinna klo ([\d.-]+) 26\.12\. avoinna klo ([\d.-]+) 27\.-30\.12\. suljettu 31\.12\. avoinna klo ([\d.-]+) 1\.-17\.1\.2027 suljettu huoltotauon vuoksi Kuntosali/u);
  const open = (date, range) => exception("2026-12-" + date, day(range, 30));
  return { label: "Kylpylän uintiaika", week: [...repeat(4, work, 30), day(fri, 30), day(sat, 30), day(sun, 30)],
    exceptions: [open(18, first), exception("2026-12-19", [], "2026-12-22"), open(23, before), open(24, eve),
      open(25, christmasDay), open(26, boxingDay), exception("2026-12-27", [], "2026-12-30"),
      open(31, last), exception("2027-01-01", [], "2027-01-17")] };
}

function adapter(id, url, title, through, read, options = {}) {
  const owns = section => section?.sources?.hours?.url === url &&
    section.hours.every(h => h.kind === "swim" && (!h.source || h.source.url === url) && (!h.validTo || h.validTo <= through));
  return { id, url, title, through, ...options,
    matches: (facility, section) => facility.id === id && section.id === id && owns(section) &&
      (!options.additionalHours || facility.sections.some(s => s.id === waterPark && owns(s) &&
        (s.exceptions ?? []).every(e => (!e.kind || e.kind === "swim") && e.from === "2026-12-24" && e.to === e.from))),
    // A competing notice outside the verified edition needs a review. Never
    // discard it just because the regular hours were parsed successfully.
    ownsPrevious(section, result) {
      return (section.exceptions ?? []).every(e => (!e.kind || e.kind === "swim") &&
        result.exceptions.some(next => next.from <= e.from && next.to >= e.to && (!next.unconfirmed || e.unconfirmed)));
    },
    parse(html, source, facilityId, extraHtml) {
      assertEdition(source, through);
      if (dateIn(source) < "2026-12-11" || source.url !== url || facilityId !== id) throw new Error("Unexpected spa source or date");
      const schedule = read(spaPage(html, url, title), extraHtml, source);
      const result = ({ label, week, exceptions }) => ({ hours: [hoursEntry(label, "swim", week, "2026-12-11", through, source)], exceptions });
      return { ...result(schedule), ...(schedule.water && { water: result(schedule.water) }),
        ...(schedule.hoursSupplement && { hoursSupplement: schedule.hoursSupplement }) };
    } };
}

export const spaAdditions = [
  adapter("fi-xo-center-spa", "https://xocenter.fi/palvelut/spa/", "Spa - XO Center", "2027-01-01", xo, { extraUrl: christmas }),
  adapter("fi-flamingo-spa", "https://www.flamingospa.fi/info/aukiolo/", "Aukiolo - Flamingo - Suomen suosituin Vesipuisto & Spa.", "2026-12-31", flamingo, {
    additionalHours: [waterPark],
    applyDetails(facility, section, parsed) {
      const park = facility.sections.find(s => s.id === waterPark);
      Object.assign(park, parsed.water, { sources: { ...park.sources, hours: section.sources.hours } });
    }
  }),
  adapter("fi-holiday-club-caribian-kylpyla", "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/turun-caribia/kylpyla-ja-hoidot/", "Kylpylä ja hoidot | Turun Caribia | Holiday Club", "2027-01-06", caribia),
  adapter("fi-hotelli-korpilampi", "https://www.korpilampi.fi/palvelut/", "Palvelut | Hotel Korpilampi", "2027-01-20", korpilampi),
  adapter("fi-majvik-pools-sauna", "https://majvik.fi/en/open-hours/", "Open hours - Majvik", "2027-01-10", majvik),
  adapter("fi-rokuan-kylpyla", "https://www.rokua.com/aukioloajat/", "Aukioloajat - Rokua", "2027-01-17", rokua)
];
