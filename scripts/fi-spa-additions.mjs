import { load } from "cheerio";
import { asDate, assertEdition, dateIn, finHolidayDays, hoursEntry, normalized, parseInterval, parseClock, weekdayOf } from "./finnish-pool-hours-shared.mjs";

const waterPark = "fi-flamingo-spa-vesipuisto";
const christmas = "https://xocenter.fi/%f0%9f%8e%84-poikkeavat-aukioloajat-asiakaspalvelu-spa-%f0%9f%8e%84/";
const text = el => normalized(el.text()).replace(/\s*[-–−]\s*/gu, "-");

export function spaPage(html, url, title, { canonicalOptional = false } = {}) {
  const $ = load(html);
  const canonical = $('link[rel="canonical"]');
  const canonicalOk = canonical.length === 1 &&
    encodeURI(decodeURI(canonical.attr("href"))) === encodeURI(decodeURI(url));
  if ((!canonicalOk && !(canonicalOptional && canonical.length === 0)) ||
      normalized($("head title").text()) !== title || $("meta[http-equiv=refresh i]").length) throw new Error("Unexpected Finnish spa page");
  // Haikko Next.js streaming SSR wraps the page in body > div[hidden]
  // (verified live 2026-12-12, worker-d r130).
  if (url === "https://www.haikko.fi/fi/hotelli-ja-spa/kylpyla") {
    $("body > div[hidden]").removeAttr("hidden");
  }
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
      ...["2027-01-01", "2027-01-05", "2027-01-06"]
        .map(from => ({ from, to: from, kind: "swim", unconfirmed: true }))] };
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
  const unc = from => ({ from, to: from, kind: "swim", unconfirmed: true });
  const exceptions = range => [exception("2026-12-24", day(range, 30)),
    unc("2027-01-01"), unc("2027-01-06")];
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

// Sunborn (Naantali/Ruissalo) publish one Mon-Sun week at a time:
// emitted validity is exactly that printed week, never the adapter
// edition cap ("through" 2027-01-31 is only a ceiling checked in
// adapter()). Ruissalo seed cap 2026-12-13 vs adapter cap
// 2027-01-31 is therefore not an extension path (worker-c-1117-r1
// flag, checked worker-d-1117-r2): a refresh can only re-emit the
// week containing today, a stale or future week throws, and the
// 7-day pin below stops a multi-week header (e.g. 7.12.2026-
// 31.1.2027) from emitting validity past the printed week.
function sunbornWeek(body, source) {
  const matches = [...body.matchAll(/(?:(\d{1,2})\.(\d{1,2})\.(\d{4})|(\d{1,2})\.) ?- ?(\d{1,2})\.(\d{1,2})\.(\d{4}) \(vko \d{1,2}\)/gu)];
  if (matches.length !== 1) throw new Error("Sunborn week header changed");
  const [, d1, mo1, y1, d1b, d2, mo2, y2] = matches[0];
  const validFrom = asDate(d1 ?? d1b, mo1 ?? mo2, y1 ?? y2), validTo = asDate(d2, mo2, y2);
  const today = dateIn(source);
  const spanDays = (Date.parse(validTo) - Date.parse(validFrom)) / 86400000;
  if (weekdayOf(validFrom) !== 0 || weekdayOf(validTo) !== 6 || spanDays !== 6 ||
      today < validFrom || today > validTo)
    throw new Error("Stale Sunborn week " + validFrom + ".." + validTo);
  return { validFrom, validTo };
}
const holidaysIn = ({ validFrom, validTo }) => finHolidayDays
  .filter(d => d >= validFrom && d <= validTo)
  .map(from => ({ from, to: from, kind: "swim", unconfirmed: true }));

function naantali({ body }, extraHtml, source) {
  const valid = sunbornWeek(body, source);
  const [mt, fl, su] = requireOne(body, /Saunat ja altaat Pe-la klo 20-22 ikäraja 18 vuotta Ma-To ([\d.-]+) Pe-La ([\d.-]+) Su ([\d.-]+)/u);
  // Last entry (kassa) Ma-To 8-19.45, Pe-La 8-20.45, Su 8-19.45: anchored as a
  // guard, not emitted (spa adapter is swim-only). K18 Fri-Sat 20-22 noted;
  // pools still close 21.45, never extend to 22.
  requireOne(body, /Kassa ja info: Spa & Wellness Center Ma-To 8-19\.45 Pe-La 8-20\.45 Su 8-19\.45/u);
  const extra = spaPage(extraHtml, "https://www.naantalispa.fi/kylpylan-altaat/",
    "Kylpylän altaat - saunat ja altaat | Naantalin Kylpylä - Naantali Spa & Hotel").body;
  for (const [, notice] of extra.matchAll(/(huoltotöitä \d{1,2}\.-\d{1,2}\.\d{1,2}\.\d{4}\.)/gu))
    if (notice !== "huoltotöitä 7.-21.12.2026.") throw new Error("Naantali maintenance notice changed");
  return { label: "Saunat ja altaat", ...valid,
    week: [...repeat(4, mt), ...repeat(2, fl), day(su)], exceptions: holidaysIn(valid) };
}
function ruissalo({ body }, _extra, source) {
  const valid = sunbornWeek(body, source);
  const [ms, su] = requireOne(body, /Kylpylän altaat ja saunat Ma-La ([\d.-]+) Su ([\d.-]+)/u);
  return { label: "Kylpylän altaat ja saunat", ...valid,
    week: [...repeat(6, ms), day(su)], exceptions: holidaysIn(valid) };
}

function kasnas({ body }) {
  const [ms, su] = requireOne(body, /JOULUTAUKO 7\.12-27\.12 Maanantai-Lauantai ([\d.-]+) Sunnuntai ([\d.-]+) Uimisaika päättyy 30 min\. ennen sulkemisaikaa\./u);
  requireOne(body, /Joulutauko 7\.12-27\.12\.2026 Hotelli, kylpylä ja caravan-alue suljetaan maanantaina 7\.12 ja avataan jälleen maanantaina 28\.12\./u);
  requireOne(body, /Suljemme sunnuntaina 6\.12\. klo 12\.00 ja avaamme jälleen maanantaina 28\.12\. klo 9\.00\./u);
  requireOne(body, /info@kasnas\.com/u);
  // January extension (verified 2026-12-12): standing week rolls only
  // while no new closure/exception wording appears. The restaurant
  // closure line is exempt (not spa hours), stripped if present.
  const known = [
    "Joulutauko 7.12-27.12.2026 Hotelli, kylpylä ja caravan-alue suljetaan maanantaina 7.12 ja avataan jälleen maanantaina 28.12.",
    "Suljemme sunnuntaina 6.12. klo 12.00 ja avaamme jälleen maanantaina 28.12. klo 9.00.",
    "Ravintola Suljemme sunnuntaina 6.12. klo 11.00.",
  ];
  const rest = known.reduce((text, sentence) => text.replace(sentence, ""), body);
  if (/suljettu|suljettuna|suljemme|suljetaan|sulkeutuu|kiinni|poikkeu|huolto|remont|peruttu/iu.test(rest))
    throw new Error("Check Kasnäs closure/exception notice");
  return { label: "Kylpylän uintiaika", validFrom: "2026-12-07", validTo: "2027-01-31",
    week: [...repeat(6, ms, 30), day(su, 30)],
    exceptions: [exception("2026-12-07", [], "2026-12-27"), exception("2026-12-28", day("9-21", 30)),
      ...["2026-12-31", "2027-01-01", "2027-01-06"].map(from => ({ from, to: from, kind: "swim", unconfirmed: true }))] };
}

function aulanko({ body }) {
  const maintenance = "30.3.-16.4.2027 kylpylässä on vuosihuolto, jolloin kylpyläosasto, kuntohuone, keilahalli ja kahvila ovat suljettu. Suljemme 30.3. klo 11 ja avaamme jälleen 16.4. klo 14.";
  requireOne(body, /30\.3\.-16\.4\.2027 kylpylässä on vuosihuolto, jolloin kylpyläosasto, kuntohuone, keilahalli ja kahvila ovat suljettu\. Suljemme 30\.3\. klo 11 ja avaamme jälleen 16\.4\. klo 14\./u);
  // Any other pool closure notice inside the edition needs a review; the
  // 2027 maintenance above is beyond through and encoded next edition.
  if (/(?:kylpyläosasto|allasosasto|kylpylä)[^.]{0,40}suljettu/iu.test(body.replace(maintenance, "")))
    throw new Error("Check Aulanko closure notice");
  // Guest column is pinned so a column swap throws instead of seeding
  // guest-only hours; only day-visitor (Päiväkävijät) ranges are read.
  if (!(body.indexOf("Hotellivieraat") < body.indexOf("Päiväkävijät") &&
        body.indexOf("Päiväkävijät") < body.indexOf("maanantai-torstai")))
    throw new Error("Aulanko hours table changed");
  const [mt] = requireOne(body, /maanantai-torstai 8-20 ([\d.-]+)/u);
  const [fl] = requireOne(body, /perjantai-lauantai 8-21 ([\d.-]+)/u);
  const [su] = requireOne(body, /sunnuntai 8-19 ([\d.-]+)/u);
  requireOne(body, /Allasosastolta ja saunatiloista tulee poistua aukioloajan päätyttyä\./u);
  return { label: "Päiväkävijät", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt), ...repeat(2, fl), day(su)],
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}

function kunnonlahde({ body }) {
  const [mt, fs] = requireOne(body,
    /Allasosasto on avoinna yleisölle seuraavasti: ma-to ([\d.-]+) pe-su ([\d.-]+) Poikkeukset aukioloissa ilmoitetaan ajankohtaisissa uutisissa\./u);
  if (/suljettu/iu.test(body)) throw new Error("Check Kunnonlähde closure notice");
  return { label: "Allasosasto", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt), ...repeat(3, fs)],
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function kehraamo({ body }) {
  // Day-visit sentence anchors the timetable as public, not guest-only.
  // No entry/pool cutoff and no Christmas exception on the page
  // (verified live 2026-12-12); swim = printed range, holidays
  // unconfirmed — never borrow other Holiday Club cutoffs.
  const [mt, pe, la, su] = requireOne(body,
    /Olet myös tervetullut kylpylään päiväkäynnille vaikket majoittuisikaan hotellissa\. Aukioloajat Ma-to klo ([\d.-]+) Pe klo ([\d.-]+) La klo ([\d.-]+) Su klo ([\d.-]+) Katso virtuaalikierros/u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Kehräämö closure/exception notice");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt), day(pe), day(la), day(su)],
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function vierumaki({ body }) {
  // Public swim daily 10-20:30 (pools -30 min); Sat/Sun 9-10 is
  // guest/owner-only and must stay excluded. Christmas sentence
  // confirms 24/25/26/31.12 normal (25.12 public from 10:00);
  // 23.12, 1.1, 6.1 unconfirmed. Sentence removal fails closed.
  const [range, guest] = requireOne(body,
    /Olet myös tervetullut kylpylään päiväkäynnille vaikket majoittuisikaan hotellissa\. Aukioloajat Kylpylä on avoinna joka päivä klo ([\d.–-]+)\. Lauantaisin ja sunnuntaisin kylpylä on majoittuville vieraille sekä omistajille auki myös klo ([\d.–-]+)\. Lauantaisin kylpylässä on yleensä vilkkainta klo [\d.–-]+\. Allasosasto suljetaan 30 minuuttia ennen kylpylän sulkeutumisaikaa\. Jouluna ja välipäivinä kylpylä on auki normaalien aukioloaikojen mukaan, paitsi 25\.12\.2026 majoittujille klo 9-21 ja muille vierailijoille klo 10-21\./u);
  if (!/^9[-–]10$/u.test(guest)) throw new Error("Check Vierumäki guest-only hour");
  return { label: "Kylpylä", validFrom: "2026-12-12", validTo: "2027-01-31",
    week: repeat(7, range, 30),
    exceptions: ["2026-12-23", "2027-01-01", "2027-01-06"]
      .map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function rauhalahti({ body }) {
  // Public price list on the same page proves day-visitor access.
  // No cutoff/Christmas exception published; gym "+pyhäpäivinä" is
  // gym-only and must not be borrowed for the spa.
  const [mt, fl, su] = requireOne(body,
    /Kylpylä avoinna ma-to klo ([\d-]+), pe-la klo ([\d-]+), su ([\d-]+)\. Kylpylän avaimet/u);
  requireOne(body, /Kaikille kylpylän asiakkaille avoin vesijumppa/u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Rauhalahti closure notice");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt), ...repeat(2, fl), day(su)],
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function keurusselka({ body }) {
  // Dated weekly tables (last column = Kylpylä) roll forward; when the
  // pinned December rows disappear this throws fail-closed and needs a
  // re-pin. Edition ends 17.1.2027, the last published dated table;
  // 4.-14.1. is reduced/closed, 16.1. Saturday is 14-20.
  // No exit rule published; swim = printed range.
  const [ma, tito, pe, la] = requireOne(body,
    /Ma 14\.12\. 7\.30-21-16-21 16-20 ([\d.-]+) Ti-to 15\.-17\.12\. 7\.30-21 6\.30-10 14-21 16-20 ([\d.-]+) Pe 18\.12\. 7\.30-01 6\.30-10 14-01 14-20\.30 ([\d.-]+) La 19\.12\. 7\.30-01 8-11 12-01 12-20\.30 ([\d.-]+) Su 20\.12\. 7\.30-13 8-11 Suljettu Suljettu Suljettu/u);
  if (ma !== tito || ma !== pe) throw new Error("Keurusselkä weekday hours diverged");
  const [eve, xmasEve, xmas, boxing] = requireOne(body,
    /Ke 23\.12\. 7\.30-22\.30 6\.30-10 12-22\.30 Buffet 17-20 ([\d.-]+) To 24\.12\. 7\.30-22\.30 8-11 12-22\.30 14-21 ([\d.-]+) Pe 25\.12\. 7\.30-01 8-12 Brunssi 12-01 14-21 ([\d.-]+) La 26\.12\. 7\.30-20 8-12 Brunssi 12-20 14-19 ([\d.-]+) Su 27\.12\. 7\.30-13 8-11 Suljettu Suljettu Suljettu/u);
  const [newYear] = requireOne(body,
    /To 31\.12\. 7\.30-01 6\.30-10 12-01 12-20\.30 14-20 Pe 1\.1\. 7\.30-21 8-11 12-21 12-20 ([\d.-]+) La 2\.1\. 7\.30-13 8-11 Suljettu Suljettu Suljettu Su 3\.1\. Suljettu Suljettu Suljettu Suljettu Suljettu/u);
  const [reduced, reduced2] = requireOne(body,
    /Ma-ti 4\.-5\.1\. 8-18 Suljettu Suljettu ([\d.-]+) Ke 6\.1\. Suljettu Suljettu Suljettu Suljettu To-pe 7\.-8\.1\. 8-18 Suljettu Suljettu ([\d.-]+) La-su 9\.-10\.1\. Suljettu Suljettu Suljettu Suljettu Suljettu/u);
  const [reduced3, fri, sat] = requireOne(body,
    /Ma-to 11\.-14\.1\. 8-18 Suljettu Suljettu ([\d.-]+) Pe 15\.1\. 8-01 14-01 14-20\.30 ([\d.-]+) La 16\.1\. 7\.30-01 8-11 12-01 12-20\.30 ([\d.-]+) Su 17\.1\. 7\.30-13 8-11 Suljettu Suljettu Suljettu/u);
  if (reduced !== reduced2 || reduced !== reduced3 || fri !== ma)
    throw new Error("Keurusselkä January hours diverged");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-17",
    week: [...repeat(5, ma), day(la), []],
    exceptions: [exception("2026-12-23", day(eve)), exception("2026-12-24", day(xmasEve)),
      exception("2026-12-25", day(xmas)), exception("2026-12-26", day(boxing)),
      exception("2027-01-01", day(newYear)), exception("2027-01-02", []),
      ...["2027-01-04","2027-01-05","2027-01-07","2027-01-08",
          "2027-01-11","2027-01-12","2027-01-13","2027-01-14"]
        .map(date => exception(date, day(reduced))),
      exception("2027-01-06", []), exception("2027-01-09", []),
      exception("2027-01-16", day(sat))] };
}
function kruunupuisto({ body }) {
  // Pääsyliput price list on the same page proves public day access.
  // No pool-exit rule and no Christmas programme published; holidays
  // before the maintenance closure stay unconfirmed.
  const [mf, sa, su, priv] = requireOne(body,
    /Aukioloajat Ma-pe: ([\d.-]+) La: ([\d.-]+) Su: ([\d.-]+) Huomioithan poikkeuksen: Kylpylä on pe 18\.12\. klo ([\d.-]+) yksityiskäytössä eikä ole tänä aikana muiden asiakkaiden käytettävissä\. HUOM\. Kylpylässä on huoltotauko 4\.-10\.1\.2027\. Kylpylä on tällöin kokonaan suljettu! Pääsyliput Aikuinen 19 €/u);
  const weekDay = swim(mf), closed = parseInterval(priv);
  if (closed.start <= weekDay.start || closed.end >= weekDay.end)
    throw new Error("Kruunupuisto private-use window changed");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(5, mf), day(sa), day(su)],
    exceptions: [
      exception("2026-12-18", [{ start: weekDay.start, end: closed.start },
        { start: closed.end, end: weekDay.end }]),
      ...finHolidayDays.filter(d => d < "2027-01-04")
        .map(from => ({ from, to: from, kind: "swim", unconfirmed: true })),
      exception("2027-01-04", [], "2027-01-10")] };
}
function runni({ body }) {
  // Public programme is the savusauna sessions: the päivälippu sentence
  // sits in that block. Spa saunas Tue-Wed/Sun and the pools are worded
  // for hotel guests, so they are not claimed as public swim hours.
  const [th, fs] = requireOne(body,
    /Kylpylä savusauna Nauti aidon suomalaisen savusaunan pehmeistä ja tunnelmallisista löylyistä\. Torstai klo ([\d.-]+) Perjantai-lauantai klo ([\d.-]+) Huomioithan, että yksityistilaisuudet voivat vaikuttaa aukioloaikoihin\. Päivälippu 20 € \/ henkilö, sisältää pääsyn spa-osastolle\./u);
  requireOne(body, /Altaat ovat hotellivieraiden käytettävissä päivittäin vastaanoton aukioloaikojen mukaisesti\./u);
  return { label: "Savusauna ja spa-osasto (päivälippu)",
    validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [[], [], [], day(th), day(fs), day(fs), []],
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function tahko({ body }) {
  // Three regimes on one page; pool cleared 30 min before closing
  // (hinnasto: "Uinti päättyy puoli tuntia ennen sulkemista").
  const [ms, su, eve, season, janMs, janSu] = requireOne(body,
    /Aukioloajat \(23\.12\. asti\) Vastaanotto, keilaus, kuntosali, kahvio, Shop, hohtominigolf\. Allasosastolla erilliset aukioloajat\. Ma-La Klo [\d-]+ Su Klo [\d-]+ Allasosasto Ma-La ([\d-]+) Su ([\d-]+) Huom! Allasosasto tyhjennetään puoli tuntia ennen sulkemista\. Saunat pysyvät auki\. Tulevat aukioloajat: 24\.12\.-3\.1\. 24\.12\. Tahko Spa Hotel Klo [\d-]+ Allasosasto Klo ([\d-]+) 25\.12\.-3\.1\. Tahko Spa Hotel Klo [\d-]+ Allasosasto Klo ([\d-]+) 4\.1\. eteenpäin Tahko Spa Hotel Ma-La [\d-]+ Su [\d-]+ Allasosaston aukioloajat Ma-La ([\d-]+) Su ([\d-]+) Pidätämme oikeuden muutoksiin/u);
  if (ms !== janMs) throw new Error("Tahko Mon-Sat hours diverged between regimes");
  return { label: "Allasosasto", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(6, ms, 30), day(su, 30)],
    exceptions: [exception("2026-12-24", day(eve, 30)),
      exception("2026-12-25", day(season, 30), "2027-01-03"),
      ...["2027-01-10", "2027-01-17", "2027-01-24", "2027-01-31"]
        .map(d => exception(d, day(janSu, 30)))] };
}

function imatra({ body }, extraHtml) {
  const faq = spaPage(extraHtml, "https://www.imatrankylpyla.fi/ukk-faq",
    "Usein kysytyt kysymykset - Imatran Kylpylä", { canonicalOptional: true }).body;
  requireOne(faq, /Voiko kylpylään tulla päiväkävijänä ilman majoitusta\? Voi\. Kylpylä Taikametsään pääsee myös ilman majoitusta ostamalla päivälipun kylpylän kassalta tai verkkokaupasta\./u);
  const maintenance = "HUOM! Allasosastolla suoritetaan altaiden laatoitustöitä, joiden vuoksi osa altaista joudutaan sulkemaan 30.11.-3.12.2026. Työn ajaksi suljettavat alueet: Koko Taikajoen alue (myös liukumäki). Terapia-allas: Kuntouintialtaan yhteydessä oleva pienempi allas. Huoltotöiden ajan 30.11.-3.12. kylpyläliput päiväkävijöille-50 % Pahoittelemme huoltotöistä aiheutuvaa haittaa ja kiitämme ymmärryksestä.";
  requireOne(body, /osa altaista joudutaan sulkemaan 30\.11\.-3\.12\.2026\./u);
  const [range, entry, poolClose] = requireOne(body,
    /Kylpyläosasto on avoinna klo ([\d-]+) päivittäin\. Sisäänpääsy päättyy tuntia ennen sulkemisaikaa eli klo ([\d.]+) Altaat, liukumäet ja höyrysaunat sulkeutuvat klo ([\d.]+) Saunat ja pesutilat sulkeutuvat [\d:]+ Pukuhuoneet sulkeutuvat klo [\d]+/u);
  const { start, end } = parseInterval(range);
  if (parseClock(entry) !== end - 60 || parseClock(poolClose) >= end || parseClock(poolClose) <= start)
    throw new Error("Check Imatra entry/pool-exit times");
  const residual = body.replace(maintenance, "")
    .replace(/Altaat, liukumäet ja höyrysaunat sulkeutuvat klo [\d.]+ Saunat ja pesutilat sulkeutuvat [\d:]+ Pukuhuoneet sulkeutuvat klo [\d]+/u, "");
  if (/suljettu|suljetaan|poikkeus/iu.test(residual)) throw new Error("Check Imatra closure notice");
  return { label: "Taikametsä-kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: Array.from({ length: 7 }, () => [{ start, end: parseClock(poolClose) }]),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}

function lahde({ body }) {
  requireOne(body, /suorittaa maksun kylpylän kassalle saapuessasi\./u);
  requireOne(body, /allasosasto suljetaan puoli tuntia ennen sulkemisaikaa\./u);
  const [mt, fl, su, xmas, nyEve, ny] = requireOne(body,
    /Kylpylä on avoinna ma-to klo ([\d-]+), pe-la ([\d-]+), su ([\d-]+)\. Joulun poikkeusaukioloajat: to 24\.12\. suljettu, pe-la 25\.-26\.12\. ([\d-]+)\. Uudenvuoden aatto to 31\.12\. ([\d-]+), pe 1\.1\. ([\d-]+)/u);
  if (nyEve !== "10-01") throw new Error("Check Lähde New Year overnight hours");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt, 30), ...repeat(2, fl, 30), day(su, 30)],
    exceptions: [{ from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
      exception("2026-12-24", []), exception("2026-12-25", day(xmas, 30), "2026-12-26"),
      exception("2026-12-31", [{ start: 600, end: 1440 }]),
      exception("2027-01-01", day(ny, 30)),
      { from: "2027-01-06", to: "2027-01-06", kind: "swim", unconfirmed: true }] };
}

function aisti({ body }) {
  // Plain day/evening ticket proves public access; booking required.
  // 30.-31.12. open but times unpublished -> unconfirmed, never guessed.
  const [fri, sat] = requireOne(body,
    /Aukioloajat 30\.10\.2026-30\.4\.2027 Perjantaisin klo ([\d-]+) Lauantaisin klo ([\d-]+) Varaathan spa-aikasi ennakkoon Poikkeukset aukioloissa: Spa on suljettuna pe 25\.12\. pe 1\.1\., pe 8\.1\., pe 15\.1\. ja la 16\.1\. Spa on auki ke 30\.12\. ja to 31\.12\./u);
  requireOne(body, /Hinnasto Spa-lippu päivä 39 € Spa-lippu ilta 49 €/u);
  const unc = d => ({ from: d, to: d, kind: "swim", unconfirmed: true });
  return { label: "AISTI Sauna & Spa (varaus)", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [[], [], [], [], day(fri), day(sat), []],
    exceptions: [unc("2026-12-23"), unc("2026-12-24"), exception("2026-12-25", []),
      unc("2026-12-30"), unc("2026-12-31"), exception("2027-01-01", []), unc("2027-01-06"),
      exception("2027-01-08", []), exception("2027-01-15", [], "2027-01-16")] };
}
function simpukka({ body }) {
  // FI page is current; EN twin is stale (2025 dates, Christmas Fri/Sat)
  // and must not be encoded. Christmas programme unpublished.
  const [sun] = requireOne(body,
    /Yleiset saunavuorot talvikaudella joka sunnuntai 20\.12 lähtien! Sauna lämpimänä klo ([\d:-]+), vastaanotto auki klo 20:00 saakka\./u);
  requireOne(body, /Saunavuoro on 2 tuntia ja sen hinta on 9 euroa, alle 3-vuotiaat maksutta\./u);
  requireOne(body, /Avantokausi päättyy 07\.03\.2027\./u);
  return { label: "Yleinen saunavuoro", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [[], [], [], [], [], [], day(sun)],
    exceptions: [exception("2026-12-13", []), ...finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })),
      { from: "2026-12-27", to: "2026-12-27", kind: "swim", unconfirmed: true }] };
}
function saaga({ body }) {
  // Season-stated daily hours; pool exit 20.30 is the swim end, building
  // closes 21. No entry cutoff / Christmas programme published.
  const [range, exit] = requireOne(body,
    /Kylpylän aukioloajat-25\.11\.2026-30\.4\.2027 Avoinna päivittäin ([\d-]+)-Altaasta poistuminen viimeistään ([\d.]+)/u);
  if (range.replace("–", "-") !== "13-21" || exit !== "20.30") throw new Error("Changed Saaga hours");
  requireOne(body, /Kertaliput \(sis\. pääsyn kuntosalille ajanvarauksella\)-18 €\/aikuinen/u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Saaga closure/exception notice");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: repeat(7, "13-20.30"),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function ametisti({ body }) {
  const [range] = requireOne(body, /Kylpylän aukioloajat ja hinnasto Kylpylä avoinna päivittäin klo ([\d-]+)\./u);
  requireOne(body, /Ametistikylpyläkäynnin hinnat klo 15-21:-Aikuiset 18 €/u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Ametisti closure/exception notice");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: repeat(7, range),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function pohjanranta({ body }) {
  const [range] = requireOne(body,
    /Kylpylämme on avoinna kaikille\. Polskimaan pääset kertamaksulla, sinun ei siis tarvitse majoittua hotellissamme\. Kylpylä on avoinna klo ([\d.-]+) joka päivä\./u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Pohjanranta closure/exception notice");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: repeat(7, range),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function harma({ body }) {
  // FI page supersedes stale EN page (Sun 8-20 not 8-18, adult 17 €).
  // Day visitors explicit; no entry cutoff, changing rooms close
  // 30 min after the spa -> swim = printed range. Arkipyhät follow
  // normal hours (stated twice); 23/24/31.12 are not arkipyhät and
  // no Christmas programme is published -> unconfirmed.
  // Maintenance is pool-specific (other pools in use): pinned as a
  // guard, never encoded as a closure. Page typo "höyrysayna" literal.
  requireOne(body, /Härmän Kylpylän allasosasto palvelee kaikkia, niin hotellin asukkaita kuin päiväkävijöitäkin!/u);
  const [mt, pe, la, su] = requireOne(body,
    /Kylpylän aukioloajat Maanantai-torstai ([\d.-]+) Perjantai ([\d.-]+) Lauantai ([\d.-]+) Sunnuntai ([\d.-]+) Arkipyhät arki-aukioloaikojen mukaan\. Pukuhuoneet suljetaan 30 min kylpylän sulkeutumisen jälkeen/u);
  requireOne(body, /Arkipyhät kylpylässä normaalien aukioloaikojen mukaisesti\./u);
  requireOne(body, /Kylpylän vuosihuolto:-14\.-20\.12\.2026 huollamme 25m altaan ja lastenaltaan\. Muut altaat käytössä\.-16\.12\.2026 kylpylän höyrysayna \(poissa käytöstä yhden päivän\)-4\.-10\.1\.2027 huollamme keidasaltaan ja sen lastenaltaan\. Muut altaat käytössä\.-18\.-24\.1\.2027 huollamme 16m altaan\. Muut altaat käytössä\./u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Härmä closure/exception notice");
  const normal = { "2026-12-25": pe, "2026-12-26": la, "2027-01-01": pe, "2027-01-06": mt };
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt), day(pe), day(la), day(su)],
    exceptions: finHolidayDays.map(from => normal[from]
      ? exception(from, day(normal[from]))
      : { from, to: from, kind: "swim", unconfirmed: true }) };
}
function regatta({ body }) {
  // Public hours; Sat 14-20 and summer season are hotel/shareholder only.
  const [mt, fri, sat, sun] = requireOne(body,
    /Maanantai klo ([\d-]+) Tiistai klo [\d-]+ Keskiviikko [\d-]+ Torstai klo [\d-]+ Perjantai klo ([\d-]+) Lauantai klo ([\d-]+)\*\(Klo [\d-]+ auki hotellivieraille ja osakkeen omistajille\.\) Su klo ([\d-]+)/u);
  requireOne(body, /Kylpylä on lauantaisin auki yleisölle klo 10-14/u);
  requireOne(body, /Kesäkautena kylpylä on vain osakkaiden ja hotellivieraiden käytössä\./u);
  const [xmas] = requireOne(body, /Joulupyhinä 24\.12\.-26\.12\. SPA on auki klo ([\d-]+)\./u);
  return { label: "Regatta Spa", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt), day(fri), day(sat), day(sun)],
    exceptions: [{ from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
      exception("2026-12-24", day(xmas), "2026-12-26"),
      ...finHolidayDays.filter(d => d > "2026-12-26").map(from => ({ from, to: from, kind: "swim", unconfirmed: true }))] };
}

function kumpeli({ body }) {
  requireOne(body, /Spa Opening hours Open daily 12:00 PM-9:00 PM Morning sauna for hotel guests Tue-Sun 8:00 AM-10:00 AM/u);
  requireOne(body, /SAT-SUN \/ PUBLIC HOLIDAYS 12:00 PM-9:00 PM/u);
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: repeat(7, "12-21"),
    // Public holidays confirmed 12-21 by price row; 23/24/31.12 unpublished.
    exceptions: ["2026-12-23", "2026-12-24", "2026-12-31"]
      .map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}

function adapter(id, url, title, through, read, options = {}) {
  const owns = section => section?.sources?.hours?.url === url &&
    section.hours.every(h => h.kind === "swim" && (!h.source || h.source.url === url) && (!h.validTo || h.validTo <= through));
  return { id, url, title, through, ...options,
    matches: (facility, section) => facility.id === id && section.id === id && owns(section) &&
      (!options.additionalHours || facility.sections.some(s => s.id === waterPark && owns(s) &&
        (s.exceptions ?? []).every(e => (!e.kind || e.kind === "swim") && e.to === e.from &&
          ["2026-12-24", "2027-01-01", "2027-01-06"].includes(e.from)))),
    // A competing notice outside the verified edition needs a review. Never
    // discard it just because the regular hours were parsed successfully.
    ownsPrevious(section, result, now) {
      const today = now ? dateIn({ checkedAt: now }) : "";
      return (section.exceptions ?? []).every(e => e.to < today ||
        ((!e.kind || e.kind === "swim") &&
         result.exceptions.some(next => next.from <= e.from && next.to >= e.to && (!next.unconfirmed || e.unconfirmed))));
    },
    parse(html, source, facilityId, extraHtml) {
      assertEdition(source, through);
      if (dateIn(source) < "2026-12-11" || source.url !== url || facilityId !== id) throw new Error("Unexpected spa source or date");
      const schedule = read(spaPage(html, url, title, options.pageOptions), extraHtml, source);
      const result = ({ label, week, exceptions, validFrom = "2026-12-11", validTo = through }) => {
        if (validFrom > dateIn(source) || dateIn(source) > validTo || validTo > through)
          throw new Error("Spa schedule outside its stated validity");
        return { hours: [hoursEntry(label, "swim", week, validFrom, validTo, source)], exceptions };
      };
      return { ...result(schedule), ...(schedule.water && { water: result(schedule.water) }),
        ...(schedule.hoursSupplement && { hoursSupplement: schedule.hoursSupplement }) };
    } };
}

export const spaAdditions = [
  adapter("fi-xo-center-spa", "https://xocenter.fi/palvelut/spa/", "Spa - XO Center", "2027-01-31", xo, { extraUrl: christmas }),
  adapter("fi-flamingo-spa", "https://www.flamingospa.fi/info/aukiolo/", "Aukiolo - Flamingo - Suomen suosituin Vesipuisto & Spa.", "2027-01-31", flamingo, {
    additionalHours: [waterPark],
    applyDetails(facility, section, parsed) {
      const park = facility.sections.find(s => s.id === waterPark);
      Object.assign(park, parsed.water, { sources: { ...park.sources, hours: section.sources.hours } });
    }
  }),
  adapter("fi-holiday-club-caribian-kylpyla", "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/turun-caribia/kylpyla-ja-hoidot/", "Kylpylä ja hoidot | Turun Caribia | Holiday Club", "2027-01-31", caribia),
  adapter("fi-hotelli-korpilampi", "https://www.korpilampi.fi/palvelut/", "Palvelut | Hotel Korpilampi", "2027-01-20", korpilampi),
  adapter("fi-majvik-pools-sauna", "https://majvik.fi/en/open-hours/", "Open hours - Majvik", "2027-01-10", majvik),
  adapter("fi-rokuan-kylpyla", "https://www.rokua.com/aukioloajat/", "Aukioloajat - Rokua", "2027-01-31", rokua),
  adapter("fi-naantalin-kylpyla", "https://www.naantalispa.fi/info/aukioloajat/",
    "Aukioloajat - Naantalin Kylpylä - Naantali Spa & Hotel", "2027-01-31", naantali,
    { extraUrl: "https://www.naantalispa.fi/kylpylan-altaat/" }),
  adapter("fi-ruissalon-kylpyla", "https://ruissalospa.fi/info/aukioloajat/",
    "Aukioloajat - Ruissalon Kylpylä - Ruissalo Spa Hotel", "2027-01-31", ruissalo),
  adapter("fi-saaristokylpyla-kasnas", "https://kasnas.com/fi/spa/aukioloajat-ja-ajankohtaista-kylpyla",
    "Kasnäs", "2027-01-31", kasnas, { pageOptions: { canonicalOptional: true } }),
adapter("fi-scandic-aulangon-kylpyla", "https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla",
  "Kylpylä Scandic Aulanko | Scandic Hotels", "2027-01-31", aulanko),
adapter("fi-kunnonlahde-uimahalli", "https://www.kunnonlahde.fi/liikunta-ja-hyvinvointi/",
  "Liikunta ja hyvinvointi - Kunnonlähde", "2027-01-31", kunnonlahde),
  adapter("fi-tampereen-kehraamon-kylpyla",
    "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/tampereen-kehraamo/kylpyla-ja-hoidot/",
    "Kylpylä Tampere | Tampereen Kehräämö | Holiday Club", "2027-01-31", kehraamo),
adapter("fi-holiday-club-vierumaen-kylpyla",
    "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/vierumaki/kylpyla-ja-hoidot/",
    "Vierumäki kylpylä ja hoidot | Vierumäki | Holiday Club | Holiday Club", "2027-01-31", vierumaki),
adapter("fi-kylpylahotelli-rauhalahti",
  "https://www.rauhalahti.fi/kylpyla/aukioloajat-hinnat-ja-allasinfo/",
  "Kylpylän aukiolot ja hinnat Kuopiossa | Rauhalahti", "2027-01-31", rauhalahti),
  adapter("fi-keurusselan-kylpyla", "https://www.keurusselkaresort.fi/yhteys/",
    "Yhteys - Keurusselkä Resort", "2027-01-17", keurusselka),
  adapter("fi-kruunupuiston-kylpyla", "https://www.kruunupuisto.fi/kruunupuisto-spa/",
    "Kruunupuisto Spa - Kruunupuisto", "2027-01-31", kruunupuisto),
  adapter("fi-runnin-kylpyla", "https://spahotelrunni.fi/etusivu/aukioloajat/",
    "Aukioloajat – Spa Hotel Runni", "2027-01-31", runni),
  adapter("fi-tahko-spa", "https://tahkospa.fi/aukioloajat/",
    "Aukioloajat - Tahko Spa Hotel", "2027-01-31", tahko),
  adapter("fi-imatran-kylpyla", "https://www.imatrankylpyla.fi/kylpyla-taikametsa",
    "Kylpylä Taikametsä Imatralla - Imatran Kylpylä", "2027-01-31", imatra,
    { extraUrl: "https://www.imatrankylpyla.fi/ukk-faq", pageOptions: { canonicalOptional: true } }),
  adapter("fi-hotelli-lahteen-kylpyla", "https://hotellilahde.fi/kylpyla/",
    "Kylpylä | Hotelli Lähde | Lappeenranta", "2027-01-31", lahde),
  adapter("fi-aisti-sauna-spa", "https://lehmonkarkiresort.fi/aisti-sauna-spa/",
    "AISTI Sauna & Spa Päijänteellä - Lehmonkärki Resort - Sauna, Spa ja hyvinvointi", "2027-01-31", aisti),
  adapter("fi-simpukka-sauna-tuuri", "https://www.tuuriresorts.fi/about-1",
    "Avantosauna | Tuuri Resorts", "2027-01-31", simpukka),
  adapter("fi-lapland-hotels-saagan-kylpyla",
  "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla",
  "Kylpylä Ylläksellä - Lapland Hotels Saaga", "2027-01-31", saaga),
  adapter("fi-ametistikylpyla",
  "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla",
  "Kylpylä - Lapland Hotels Luostotunturi", "2027-01-31", ametisti),
  adapter("fi-pohjanrannan-kylpyla", "https://pohjanranta.fi/palvelut/kylpyla/",
  "Kylpylä - Pohjanranta", "2027-01-31", pohjanranta),
  adapter("fi-harman-kylpyla", "https://harmankylpyla.fi/kylpyla/",
  "Kylpylä | Härmän Kylpylä", "2027-01-31", harma),
  adapter("fi-regatta-spa", "https://regattaspahotel.fi/spa-kylpyla/regatta-span-aukioloajat/",
    "Aukioloajat ja hinnasto - Kylpylähotelli Regatta Spa Hotel", "2027-01-31", regatta),
  adapter("fi-kumpeli-spa", "https://hulluporospa.fi/en-1/spa-1/",
    "Spa | Hullu Poro -Kumpeli Spa", "2027-01-31", kumpeli)
];
