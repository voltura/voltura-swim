import { saunaDocument, saunaTimetableKey } from "./fi-sauna-hours.mjs";
import { createHash } from "node:crypto";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { asDate, assertEdition, dateIn, finHolidayDays, hoursEntry, normalized, parseInterval, parseClock, weekdayOf } from "./finnish-pool-hours-shared.mjs";

const renewal = "2026-12-30";
const current = source => dateIn(source) >= renewal;
const kruunuNotice = "https://www.kruunupuisto.fi/poikkeavat-aukioloaikamme-4/";
const pending = (...days) => days.map(from => ({from,to:from,kind:"swim",unconfirmed:true}));
const newYearHolidays = () => pending("2026-12-31","2027-01-01","2027-01-06");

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

function flamingo({ body, $ }, _extra, source) {
  requireOne(body, /uinti-ja saunomisaika päättyy 30 min ennen sulkemista\./u);
  requireOne(body, /Spa & saunamaailma: 24\.12\.2026-6\.1\.2027/u);
  function panel(name) {
    const node = $("h3.js-accordion-toggle[role=button]").filter((_, el) => text($(el)) === name).next(".js-accordion-content");
    if (node.length !== 1) throw new Error("Missing or repeated Flamingo schedule");
    return text(node);
  }
  if (current(source)) {
    const [ordinary, late, short] = requireOne(panel("Spa & saunamaailma"),
      /^ma-to, su klo ([\d.-]+) pe-la klo ([\d.-]+) Poikkeukset: 28\.1\. klo ([\d.-]+) Katso hinnat ja osta lippu Varaa aika hoitoon$/u);
    const park = panel("Vesipuisto");
    const [daily] = requireOne(park, /^ma-su klo ([\d.-]+) 🤫 Arkiaamuisin \(ma-to klo 9-10\.00\)/u);
    requireOne(park, /hyppytasanteet, vastavirta-allas, vesiputous sekä rengasliukumäki ovat poissa käytöstä\. Kaikki altaat ovat normaalisti avoinna/u);
    requireOne(park, /joka tiistai \(pl\. koulujen loma-ajat\), jonka johdosta hyppytasanteet aukeavat klo 11\.00\./u);
    if (/poikkeus|\d{1,2}\.(?:1[0-2]|[1-9])\.(?!\d)/iu.test(park)) throw Error("New water park exception");
    const label = "Uinti- ja saunomisaika";
    return { label, validFrom:renewal, week:[...repeat(4,ordinary,30),...repeat(2,late,30),day(ordinary,30)],
      exceptions:[...pending("2027-01-01","2027-01-06"),exception("2027-01-28",day(short,30))],
      water:{label,validFrom:renewal,week:repeat(7,daily,30),exceptions:pending("2027-01-01","2027-01-06"),
        notes:["Ma–to klo 9–10 hyppytasanteet, vastavirta-allas, vesiputous ja rengasliukumäki eivät ole käytössä.",
          "Tiistaisin koulujen loma-aikojen ulkopuolella hyppytasanteet avataan klo 11."]} };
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

function caribia({ body }, _extra, source) {
  const notes = [];
  if (current(source)) {
    requireOne(body, /Kylpylän huolto Musta-aukko vesiliukumäki suljettu huollon vuoksi\./u);
    requireOne(body, /Kylpylän vastaanotto 28\.12\.2026-10\.1\.2027: ma-su 11-20 8\.-10\.1\. pe-su 12-20 Kylpylän vastaanotto 11\.1\.2027 alkaen: ma-to suljettu pe 14-20 la 10-20 su 12-20/u);
    notes.push("Musta-aukko-liukumäki on suljettu huollon vuoksi.",
      "Kun kylpylän vastaanotto on kiinni, liput ja kulku hotellin vastaanotosta.");
    body = body.replace("Kylpylän vastaanotto 28.12.2026-", "Kylpylän vastaanotto: 28.12.2026-");
  }
  const [range, close] = requireOne(body, /Kylpylän aukioloajat Aukioloajat Kylpylä on avoinna joka päivä klo ([\d.-]+)\.(?: Kylpylässä uidaan ilman aikarajaa\.)? Allasosasto suljetaan klo (\d+\.\d\d) Kylpylän vastaanotto:/u);
  requireOne(body, /Kylpylän vastaanoton ollessa suljettuna kylpylän liput ja kulku hotellin vastaanotosta\./u);
  const { start, end } = parseInterval(range);
  const poolExit = parseClock(close);
  if (poolExit > end || poolExit <= start || /(?:Kylpylä|Allasosasto) (?:on )?suljettu\b/iu.test(body)) throw new Error("Check Caribia pool access");
  const dates = finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true }));
  // The dated year-end programme explicitly runs every day, including New
  // Year and Epiphany, in the pool area. The adjacent published daily pool
  // hours establish the complete water window, not the reception schedule.
  if (dateIn(source) >= "2026-12-31" && dateIn(source) <= "2027-01-06") {
    requireOne(body, /AJALLA 28\.12\.2026-6\.1\.2027 Joka päivä Kadonneiden tonttujen metsästys allasosastolla Tonttuovien etsintää hotellissa ja lasten rastirata klo 12-17 Omatoimista vesipeuhua allasosastolla to 31\.12\. klo 17-19 Savu-ja puusauna lämpiminä kylpylän piha-alueella Pidätämme oikeudet muutoksiin/u);
    if (start > 720 || poolExit < 1020) throw Error("Caribia holiday activities outside published pool hours");
    for (const row of dates.filter(e=>e.from >= "2026-12-31")) {
      delete row.unconfirmed; row.intervals = [{start, end:poolExit}];
    }
    notes.push("Allasosaston omatoimista vesipeuhua klo 12–17 päivittäin 28.12.2026–6.1.2027.");
  }
  return { label: "Yleisöuinti", notes, week: Array.from({ length: 7 }, () => [{ start, end: poolExit }]),
    exceptions: dates };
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

function rokua({ body }, _extra, source) {
  const [work, fri, sat, sun] = requireOne(body, /Kylpylä MA-TO ([\d.-]+) PE ([\d.-]+) LA ([\d.-]+) SU ([\d.-]+) Huomioithan, että uintiaika päättyy 30 minuuttia ennen sulkemisaikaa\./u);
  const weekly=[...repeat(4,work,30),day(fri,30),day(sat,30),day(sun,30)];
  // The operator removed only elapsed Christmas rows. Require the exact
  // remaining spa (not hotel) exceptions and the current holiday rule.
  if(dateIn(source)>="2026-12-31"&&body.includes("Kylpylän poikkeusaukioloajat 31.12.2026-17.1.2027:")){
    requireOne(body,/Uintiaika on 2 tuntia\/hlö\/vierailu\. Pidätämme oikeuden äkillisiin aikataulumuutoksiin\. Huomioithan, että arkipyhinä on sunnuntaiaukioloajat, lukuun ottamatta erikseen ilmoitettuja poikkeusaukioloaikoja\./u);
    const [last]=requireOne(body,/Kylpylän poikkeusaukioloajat 31\.12\.2026-17\.1\.2027: 31\.12\. avoinna klo ([\d.-]+) 1\.-17\.1\.2027 suljettu huoltotauon vuoksi Kuntosali/u);
    return {label:"Kylpylän uintiaika",validFrom:"2026-12-31",week:weekly,
      exceptions:[exception("2026-12-31",day(last,30)),exception("2027-01-01",[],"2027-01-17")],
      notes:["Uintiaika 2 tuntia. Arkipyhinä sunnuntaiaukioloajat, ellei erikseen ilmoiteta muuta."]};
  }
  const [first, before, eve, christmasDay, boxingDay, last] = requireOne(body, /Kylpylän poikkeusaukioloajat 18\.12\.2026-17\.1\.2027: 18\.12\. avoinna klo ([\d.-]+) 19\.-22\.12\. suljettu 23\.12\. avoinna klo ([\d.-]+) 24\.12\. avoinna klo ([\d.-]+) 25\.12\. avoinna klo ([\d.-]+) 26\.12\. avoinna klo ([\d.-]+) 27\.-30\.12\. suljettu 31\.12\. avoinna klo ([\d.-]+) 1\.-17\.1\.2027 suljettu huoltotauon vuoksi Kuntosali/u);
  const open = (date, range) => exception("2026-12-" + date, day(range, 30));
  return { label: "Kylpylän uintiaika", week: weekly,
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
const sunbornSelectedWeekFrom = "2027-01-02";
export function sunbornWeekPage(url, source) {
  // The unqualified owner URL jumped a full year on 2 Jan 2027. Its
  // public week selector accepts the ISO week-year, not the calendar year.
  const day = new Date(dateIn(source) + "T00:00:00Z");
  day.setUTCDate(day.getUTCDate() + 3 - weekdayOf(dateIn(source)));
  const year = day.getUTCFullYear();
  const week = Math.ceil(((day - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  const target = new URL(url);
  target.searchParams.set("week", year + "-" + String(week).padStart(2, "0"));
  return target.href;
}
function sunbornReadOptions(url, extraUrl) {
  return {...(extraUrl && {extraUrl}), async readPages({source,fetchImpl,priorPage,canStartSource}) {
    const read = async address => {
      const cached = await priorPage?.(address);
      if (typeof cached === "string") return cached;
      if (!canStartSource()) throw Error("Sunborn current week check deferred");
      return fetchNordicSource(address,{fetchImpl});
    };
    const address = dateIn(source) >= sunbornSelectedWeekFrom ? sunbornWeekPage(url,source) : url;
    return [await read(address), extraUrl ? await read(extraUrl) : undefined];
  }};
}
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
  // The K18 limit is a restriction on entry and bathing, not an
  // extension of pool hours to the sauna's closing time.
  requireOne(body, /Kassa ja info: Spa & Wellness Center Ma-To 8-19\.45 Pe-La 8-20\.45 Su 8-19\.45/u);
  const extra = spaPage(extraHtml, "https://www.naantalispa.fi/kylpylan-altaat/",
    "Kylpylän altaat - saunat ja altaat | Naantalin Kylpylä - Naantali Spa & Hotel").body;
  for (const [, notice] of extra.matchAll(/(huoltotöitä \d{1,2}\.-\d{1,2}\.\d{1,2}\.\d{4}\.)/gu))
    if (notice !== "huoltotöitä 7.-21.12.2026.") throw new Error("Naantali maintenance notice changed");
  if (current(source) && (!extra.includes("huoltotöitä 7.-21.12.2026.") || extra.includes("Kassa ja info:"))) {
    const pool = /Saunat ja altaat Pe-la klo 20-22 ikäraja 18 vuotta Ma-To 8-20\.45 Pe-La 8-21\.45 Su 8-20\.45/u;
    requireOne(body,pool);
    requireOne(extra,pool);
    requireOne(extra,/Kassa ja info: Spa & Wellness Center Ma-To 8-19\.45 Pe-La 8-20\.45 Su 8-19\.45/u);
    const limited = end => [{start:480,end:1200},{start:1200,end,restricted:true,note:"Vain 18 vuotta täyttäneille."}];
    return { label:"Saunat ja altaat", ...valid, exceptions:holidaysIn(valid),
      week:[...repeat(4,mt),limited(1305),limited(1305),day(su)],
      entry:[...repeat(4,"8-19.45"),limited(1245),limited(1245),day("8-19.45")],
      notes:["Perjantaisin ja lauantaisin klo 20 alkaen vain 18 vuotta täyttäneille."] };
  }
  return { label: "Saunat ja altaat", ...valid,
    week: [...repeat(4, mt), ...repeat(2, fl), day(su)], exceptions: holidaysIn(valid) };
}
function ruissalo({ body }, _extra, source) {
  const valid = sunbornWeek(body, source);
  const [ms, su] = requireOne(body, /Kylpylän altaat ja saunat Ma-La ([\d.-]+) Su ([\d.-]+)/u);
  return { label: "Kylpylän altaat ja saunat", ...valid,
    week: [...repeat(6, ms), day(su)], exceptions: holidaysIn(valid) };
}

function kasnas({ body }, _extra, source) {
  if (current(source)) {
    const [ordinary,sunday] = requireOne(body,
      /SPA Maanantai-Lauantai ([\d.-]+) Sunnuntai ([\d.-]+) Uimisaika päättyy 30 min\. ennen sulkemisaikaa\./u);
    requireOne(body, /info@kasnas\.com/u);
    if (/sulje(?:ttu|mme|taan)|kiinni|poikkeu|huolto|remont|peruttu/iu.test(body)) throw Error("Kasnäs operating notice");
    return {label:"Kylpylän uintiaika",validFrom:renewal,week:[...repeat(6,ordinary,30),day(sunday,30)],exceptions:newYearHolidays()};
  }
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
function kehraamo({ body }, _extra, source) {
  if (current(source)) {
    const [mt,pe,la,su,xmas,sunday,holiday] = requireOne(body,
      /Olet myös tervetullut kylpylään päiväkäynnille vaikket majoittuisikaan hotellissa\. Aukioloajat Ma-to klo ([\d.-]+) Pe klo ([\d.-]+) La klo ([\d.-]+) Su klo ([\d.-]+) Poikkeukset 24\.-26\.12\. kylpylä avoinna klo ([\d.-]+) 27\.12\. kylpylä avoinna ([\d.-]+) 28\.12\.-9\.1\. kylpylä avoinna klo ([\d.-]+) Katso virtuaalikierros/u);
    if (/suljettu|poikkeus/iu.test(body.replace("Poikkeukset 24.-26.12.", ""))) throw Error("Check Kehräämö exceptions");
    return {label:"Kylpylä",validFrom:"2026-12-24",week:[...repeat(4,mt),day(pe),day(la),day(su)],
      exceptions:[exception("2026-12-24",day(xmas),"2026-12-26"),exception("2026-12-27",day(sunday)),
        exception("2026-12-28",day(holiday),"2027-01-09")]};
  }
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
function vierumaki({ body }, _extra, source) {
  const notes = [];
  if (current(source)) {
    requireOne(body,/Kylpylän allasnostin on tilapäisesti poissa käytöstä teknisen vian vuoksi\. Savusaunaa huolletaan maanantaina 11\.1\.2027, jolloin sauna ei lämpene\. Muilta osin kylpylä palvelee normaalisti/u);
    requireOne(body,/Osta kylpylälippu Aukioloajat Kylpylä on avoinna/u);
    body = body.replace("Osta kylpylälippu Aukioloajat Kylpylä", "Aukioloajat Kylpylä");
    notes.push("Allasnostin on tilapäisesti poissa käytöstä teknisen vian vuoksi.",
      "Savusauna ei lämpene 11.1.2027 huollon vuoksi. Muut tilat ovat käytössä.",
      "Lauantaisin ja sunnuntaisin klo 9–10 vain majoittuville vieraille ja omistajille.");
  }
  // Public swim daily 10-20:30 (pools -30 min); Sat/Sun 9-10 is
  // guest/owner-only and must stay excluded. Christmas sentence
  // confirms 24/25/26/31.12 normal (25.12 public from 10:00);
  // 23.12, 1.1, 6.1 unconfirmed. Sentence removal fails closed.
  const [range, guest] = requireOne(body,
    /Olet myös tervetullut kylpylään päiväkäynnille vaikket majoittuisikaan hotellissa\. Aukioloajat Kylpylä on avoinna joka päivä klo ([\d.–-]+)\. Lauantaisin ja sunnuntaisin kylpylä on majoittuville vieraille sekä omistajille auki myös klo ([\d.–-]+)\. Lauantaisin kylpylässä on yleensä vilkkainta klo [\d.–-]+\. Allasosasto suljetaan 30 minuuttia ennen kylpylän sulkeutumisaikaa\. Jouluna ja välipäivinä kylpylä on auki normaalien aukioloaikojen mukaan, paitsi 25\.12\.2026 majoittujille klo 9-21 ja muille vierailijoille klo 10-21\./u);
  if (!/^9[-–]10$/u.test(guest)) throw new Error("Check Vierumäki guest-only hour");
  return { label: "Kylpylä", notes, validFrom: "2026-12-12", validTo: "2027-01-31",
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
function kruunupuisto({ body, $ }, extraHtml, source) {
  if (current(source)) {
    // The operator now separates pre-maintenance opening from the
    // programme starting on 11 January. New Year and the entire closure
    // period below override the weekly hours in either edition.
    // January 2 owner revision omits years in these two labels, while the
    // dated maintenance announcement and linked holiday programme still pin 2027.
    const reopens = /Aukioloajat 3\.1\.(?:2027)? saakka/u.test(body);
    const [mf,sa,su] = requireOne(body, reopens
      ? /Aukioloajat 3\.1\.(?:2027)? saakka Ma-pe: 15\.00-20\.00 La: 12\.00-20\.00 Su: 12\.00-19\.00 👉 Klikkaa tästä ja katso poikkeavat aukioloajat 20\.12\.-10\.1\. HUOM\. Kylpylässä on huoltotauko 4\.-10\.1\.2027\. Kylpylä on tällöin kokonaan suljettu! 11\.1\.(?:2027)? alkaen Ma-to: ([\d.-]+) Pe,la: ([\d.-]+) Su: ([\d.-]+) Pääsyliput Aikuinen 19 €/u
      : /Aukioloajat Ma-pe: ([\d.-]+) La: ([\d.-]+) Su: ([\d.-]+) 👉 Klikkaa tästä ja katso poikkeavat aukioloajat 20\.12\.-10\.1\. HUOM\. Kylpylässä on huoltotauko 4\.-10\.1\.2027\. Kylpylä on tällöin kokonaan suljettu! Pääsyliput Aikuinen 19 €/u);
    if (!$('a[href]').toArray().some(el => $(el).attr("href") === kruunuNotice)) throw Error("Kruunupuisto holiday link changed");
    const notice = spaPage(extraHtml, kruunuNotice, "Poikkeavat aukioloaikamme - Kruunupuisto");
    const [range] = requireOne(notice.body,
      /KYLPYLÄ 21\.-22\.12\. klo 15\.00-20\.00 23\.12\. klo 12\.00-20\.00 24\.12\. klo 7\.00-12\.00 25\.-26\.12\. klo 10\.00-18\.00 27\.12\.2026-3\.1\.2027 päivittäin klo ([\d.-]+) HUOM! KYLPYLÄN HUOLTOTAUKO 4\.-10\.1\.2027 Kylpylämme on suljettu huoltotöiden vuoksi\./u);
    const week = reopens ? [...repeat(4,mf),...repeat(2,sa),day(su)] : [...repeat(5,mf),day(sa),day(su)];
    return {label:"Kylpylä",validFrom:"2026-12-27",week,
      exceptions:[exception("2026-12-27",day(range),"2027-01-03"),exception("2027-01-04",[],"2027-01-10")],
      hoursSupplement:{url:kruunuNotice,checkedAt:source.checkedAt}};
  }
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
function runni({ body }, _extra, source) {
  // Public programme is the savusauna sessions: the päivälippu sentence
  // sits in that block. Spa saunas Tue-Wed/Sun and the pools are worded
  // for hotel guests, so they are not claimed as public swim hours.
  const [th, fs] = requireOne(body,
    /Kylpylä savusauna Nauti aidon suomalaisen savusaunan pehmeistä ja tunnelmallisista löylyistä\. Torstai klo ([\d.-]+) Perjantai-lauantai klo ([\d.-]+) Huomioithan, että yksityistilaisuudet voivat vaikuttaa aukioloaikoihin\. Päivälippu 20 € \/ henkilö, sisältää pääsyn spa-osastolle\./u);
  requireOne(body, /Altaat ovat hotellivieraiden käytettävissä päivittäin vastaanoton aukioloaikojen mukaisesti\./u);
  if (current(source)) {
    requireOne(body,/Spa Hotel Runni hiljentyy vuodenvaihteen ajaksi ja avaa ovensa jälleen torstaina 14\.1\.2027\./u);
    // No published start to the break. Do not invent a closure date.
    return {label:"Savusauna ja spa-osasto (päivälippu)",validFrom:renewal,
      week:[null,null,null,day(th),day(fs),day(fs),null],
      notes:["Hotelli avaa ovensa jälleen 14.1.2027. Päivälipulla pääsee savusaunaan ja spa-osastolle. Yksityistilaisuudet voivat vaikuttaa aukioloon."],
      exceptions:[{from:renewal,to:"2027-01-13",kind:"swim",unconfirmed:true}]};
  }
  return { label: "Savusauna ja spa-osasto (päivälippu)",
    validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [[], [], [], day(th), day(fs), day(fs), []],
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function tahko({ body }, _extra, source) {
  if (current(source)) {
    const [regular, sunday, january, januarySunday] = requireOne(body,
      /Aukioloajat \(3\.1\. asti\) \(24\.12\. olemme auki 10-16, allasosasto 10-15\) Vastaanotto, keilaus, kuntosali, kahvio, Shop, hohtominigolf\. Allasosastolla erilliset aukioloajat\. Ma-La Klo [\d-]+ Su Klo [\d-]+ Allasosasto Ma-La ([\d-]+) Su ([\d-]+) Huom! Allasosasto tyhjennetään puoli tuntia ennen sulkemista\. Saunat pysyvät auki\. Tulevat aukioloajat: 4\.1\. eteenpäin Tahko Spa Hotel Ma-La [\d-]+ Su [\d-]+ Allasosaston aukioloajat Ma-La ([\d-]+) Su ([\d-]+) Pidätämme oikeuden muutoksiin/u);
    if (regular !== sunday) throw new Error("Tahko Christmas days differ");
    return {label:"Allasosasto",validFrom:renewal,
      week:[...repeat(6,january,30),day(januarySunday,30)],
      exceptions:[exception(renewal,day(regular,30),"2027-01-03")]};
  }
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

function imatra({ body }, extraHtml, source) {
  const faq = spaPage(extraHtml, "https://www.imatrankylpyla.fi/ukk-faq",
    "Usein kysytyt kysymykset - Imatran Kylpylä", { canonicalOptional: true }).body;
  requireOne(faq, /Voiko kylpylään tulla päiväkävijänä ilman majoitusta\? Voi\. Kylpylä Taikametsään pääsee myös ilman majoitusta ostamalla päivälipun kylpylän kassalta tai verkkokaupasta\./u);
  const maintenance = "HUOM! Allasosastolla suoritetaan altaiden laatoitustöitä, joiden vuoksi osa altaista joudutaan sulkemaan 30.11.-3.12.2026. Työn ajaksi suljettavat alueet: Koko Taikajoen alue (myös liukumäki). Terapia-allas: Kuntouintialtaan yhteydessä oleva pienempi allas. Huoltotöiden ajan 30.11.-3.12. kylpyläliput päiväkävijöille-50 % Pahoittelemme huoltotöistä aiheutuvaa haittaa ja kiitämme ymmärryksestä.";
  if (!current(source)) requireOne(body, /osa altaista joudutaan sulkemaan 30\.11\.-3\.12\.2026\./u);
  else if (/osa altaista|töiden vuoksi|sulkemaan/iu.test(body)) throw Error("Check Imatra maintenance notice");
  const [range, entry, poolClose] = requireOne(body,
    /Kylpyläosasto on avoinna klo ([\d-]+) päivittäin\. Sisäänpääsy päättyy tuntia ennen sulkemisaikaa eli klo ([\d.]+) Altaat, liukumäet ja höyrysaunat sulkeutuvat klo ([\d.]+) Saunat ja pesutilat sulkeutuvat [\d:]+ Pukuhuoneet sulkeutuvat klo [\d]+/u);
  const { start, end } = parseInterval(range);
  if (parseClock(entry) !== end - 60 || parseClock(poolClose) >= end || parseClock(poolClose) <= start)
    throw new Error("Check Imatra entry/pool-exit times");
  const residual = body.replace(maintenance, "")
    .replace(/Altaat, liukumäet ja höyrysaunat sulkeutuvat klo [\d.]+ Saunat ja pesutilat sulkeutuvat [\d:]+ Pukuhuoneet sulkeutuvat klo [\d]+/u, "");
  if (/suljettu|suljetaan|poikkeus/iu.test(residual)) throw new Error("Check Imatra closure notice");
  return { label: "Taikametsä-kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    ...(current(source) && {entry:Array.from({length:7}, () => [{start,end:parseClock(entry)}])}),
    week: Array.from({ length: 7 }, () => [{ start, end: parseClock(poolClose) }]),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}

function lahde({ body }, _extra, source) {
  // The operator replaced its generic payment sentence on Dec 31 with a
  // point-of-sale Epassi instruction. Preserve the separate proof of public
  // day tickets and optional advance booking, not guest-only spa access.
  const oldPayment = /suorittaa maksun kylpylän kassalle saapuessasi\./u;
  if (dateIn(source) >= "2026-12-31" && !oldPayment.test(body)) {
    requireOne(body, /Kylpylään otetaan rajattu määrä asiakkaita yhdellä kertaa, voit varata haluamasi kellonajan etukäteen\. Varaa tästä Aikuisten kylpylälippu 29 €\/ hlö \(sis\. juoman tai kosmetiikkasetin\) Alle 12-vuotiaiden lasten kylpylälippu 22 €\/ hlö \(sis\. vain sisäänpääsyn\)/u);
    requireOne(body, /Voit maksaa kylpylälipun myös Epassilla\. Suorita maksu paikan päällä saapuessasi valitsemalla sovellusmaksu paikan päällä ja näytä maksuvahvistus kassalla\./u);
    const notices = body.replace("allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.", "");
    if (/suljettu|suljetaan|poikkeus|yksityiskäytössä|vain hotelliviera/i.test(notices)) throw Error("Check Lähde public opening or closure notice");
  } else requireOne(body, oldPayment);
  requireOne(body, /allasosasto suljetaan puoli tuntia ennen sulkemisaikaa\./u);
  if (current(source)) {
    const [mt,fl,su,ny] = requireOne(body,
      /Kylpylä on avoinna ma-to klo ([\d-]+), pe-la ([\d-]+), su ([\d-]+)\. Uudenvuoden aatto to 31\.12\. 10-01, pe 1\.1\. ([\d-]+)/u);
    requireOne(body,/Kylpylän ikäraja päivittäin klo 18 jälkeen on 18-vuotta\./u);
    requireOne(body,/Kylpylävuoro kestää max\. 2 tuntia kerrallaan/u);
    const restricted = (start,end) => ({start,end,restricted:true,note:"Vain 18 vuotta täyttäneille."});
    const split = range => {
      const {start,end} = swim(range,30);
      if (start >= 1080 || end <= 1080) throw Error("Lähde adult session changed");
      return [{start,end:1080},restricted(1080,end)];
    };
    return {label:"Kylpylä",validFrom:renewal,week:[mt,mt,mt,mt,fl,fl,su].map(split),
      notes:["Kylpylävuoro kestää enintään kaksi tuntia. Klo 18 jälkeen ikäraja on 18 vuotta."],
      exceptions:[exception("2026-12-31",[{start:600,end:1080},restricted(1080,1440)]),
        exception("2027-01-01",[restricted(0,30),...split(ny)]),...pending("2027-01-06")]};
  }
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

function aisti({ body }, _extra, source) {
  if (current(source)) {
    const [wed,thu,fri,sat] = requireOne(body,
      /Aukioloajat 30\.-31\.12\.2026 Uudenvuodenaaton aatto klo ([\d-]+) Uudenvuodenaatto klo ([\d-]+) 30\.10\.2026-30\.4\.2027 Perjantaisin klo ([\d-]+) Lauantaisin klo ([\d-]+) Varaathan spa-aikasi ennakkoon Poikkeukset aukioloissa: Spa on suljettuna pe 25\.12\. pe 1\.1\., pe 8\.1\., pe 15\.1\. ja la 16\.1\. Varaa oma spa-aikasi/u);
    requireOne(body, /Hinnasto Spa-lippu päivä 39 € Spa-lippu ilta 49 €/u);
    return {label:"AISTI Sauna & Spa (varaus)",validFrom:renewal,week:[[],[],[],[],day(fri),day(sat),[]],
      exceptions:[exception("2026-12-30",day(wed)),exception("2026-12-31",day(thu)),exception("2027-01-01",[]),
        ...pending("2027-01-06"),exception("2027-01-08",[]),exception("2027-01-15",[],"2027-01-16")]};
  }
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
  return { label: "Yleinen saunavuoro", validFrom: "2026-12-11", validTo: "2027-03-07",
    week: [[], [], [], [], [], [], day(sun)],
    exceptions: [exception("2026-12-13", []), ...finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })),
      { from: "2026-12-27", to: "2026-12-27", kind: "swim", unconfirmed: true }] };
}

// The published blank timetable still points to an old English-language
// edition. The checked-in catalogue instead carries the Finnish entry-only
// period. Retire only those exact two states and our own subsequent checks.
function simpukkaPool() {
  const id = "fi-simpukka-sauna-tuuri";
  const url = "https://www.tuuriresorts.fi/about-1";
  const earlier = "https://en.tuuriresorts.fi/about-1";
  const base = adapter(id, url, "Avantosauna | Tuuri Resorts", "2027-03-07", simpukka);
  return {
    ...base,
    matches(facility, section) {
      return facility.id === id && facility.municipalityCode === "010" && facility.sections.length === 1 &&
        section.id === id && section.name === "Simpukka-sauna" && section.environment === "mixed" &&
        !section.closure && !section.nonPublicAccess && !section.reservationOnly && !section.memberSwimming &&
        !section.sources.hoursSupplement && [url, earlier].includes(section.website) &&
        (section.sources.hours?.url === url || section.sources.hours?.url === earlier &&
          section.website === earlier && !section.sources.hours.checkedAt && !section.hours.length && !section.exceptions.length);
    },
    ownsPrevious(section, replacement, now) {
      if (!now || !current({ checkedAt: now })) return base.ownsPrevious(section, replacement, now);
      const previous = section.sources.hours;
      if (!previous.checkedAt && !section.hours.length && !section.exceptions.length) return true;
      if (previous.url !== url || [previous, ...section.hours.map(h => h.source)]
        .some(s => s?.checkedAt && !(Date.parse(s.checkedAt) <= +new Date(now)))) return false;
      const key = saunaTimetableKey(section);
      return key === saunaTimetableKey(replacement) || key === "a93c90f861fab49f28a9c23c87dcbcd82feebabf28176ab6ab961c26bbaa5ac3" || !previous.checkedAt &&
        key === "3ec3effc9cd951b8740d7898f253d479cb3e13958cbd8850d5afd28e5e8084ef";
    },
    parse(html, source, key) {
      const result = base.parse(html, source, key);
      if (!current(source)) return result;
      if (saunaDocument(html).digest !== "2c8991d3551a6d43f0b070b66b3ca37ad607860d14b74bfcaf131ac55ce3dabc")
        throw Error("Simpukka Sunday programme or visitor conditions changed");
      const [session] = result.hours;
      session.validFrom = renewal;
      result.exceptions = result.exceptions.filter(rule => rule.to >= renewal);
      delete session.facilityOnly;
      session.notes = ["Saunavuoro ja avanto talvikaudella 7.3.2027 asti. Saunavuoro kestää kaksi tuntia. Vastaanotto on auki klo 20 asti."];
      result.hours.push({ kind: "entry", label: "Viimeistä sisäänpääsyä ei ole vahvistettu",
        validFrom: session.validFrom, validTo: session.validTo, week: Array(7).fill(null), notes: [], source });
      return result;
    },
  };
}


function saaga({ body }) {
  // Season-stated daily hours; pool exit 20.30 is the swim end, building
  // closes 21. No entry cutoff / Christmas programme published.
  const [range, exit] = requireOne(body,
    /Kylpylän aukioloajat(?:-| )25\.11\.2026-30\.4\.2027 Avoinna päivittäin ([\d-]+)(?:-| )Altaasta poistuminen viimeistään ([\d.]+)/u);
  if (range.replace("–", "-") !== "13-21" || exit !== "20.30") throw new Error("Changed Saaga hours");
  requireOne(body, /Kertaliput \(sis\. pääsyn kuntosalille ajanvarauksella\)(?:-| )18 €\/aikuinen/u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Saaga closure/exception notice");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: repeat(7, "13-20.30"),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function ametisti({ body }, _extra, source) {
  const [range] = requireOne(body, /Kylpylän aukioloajat ja hinnasto Kylpylä avoinna päivittäin klo ([\d-]+)\./u);
  requireOne(body, /Ametistikylpyläkäynnin hinnat klo 15-21:(?:-| )Aikuiset 18 €/u);
  const revised = dateIn(source) >= "2026-12-31";
  if (revised) {
    // The operator publishes daytime and afternoon day tickets as distinct
    // bands. Together they corroborate the entire public spa day; hotel
    // inclusion alone is not public-entry evidence.
    requireOne(body, /Happy hour-hinta klo 10-15: Aikuiset 15 € Lapset 4-12 v\. 9 € Perhelippu 41 €/u);
    if(range!=="10-21")throw Error("Changed Ametisti daily access");
  }
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Ametisti closure/exception notice");
  return { label: "Kylpylä", validFrom: revised ? "2026-12-31" : "2026-12-11", validTo: "2027-01-31",
    week: repeat(7, range),
    ...(revised && {notes:["Kylpylään on päiväkävijöiden lippuja klo 10–15 ja klo 15–21. Viimeistä sisäänpääsyaikaa ei ole julkaistu."]}),
    exceptions: (revised ? ["2026-12-31","2027-01-01","2027-01-06"] : finHolidayDays).map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function pohjanranta({ body }) {
  const [range] = requireOne(body,
    /Kylpylämme on avoinna kaikille\. Polskimaan pääset kertamaksulla, sinun ei siis tarvitse majoittua hotellissamme\. Kylpylä on avoinna klo ([\d.-]+) joka päivä\./u);
  if (/suljettu|poikkeus/iu.test(body)) throw new Error("Check Pohjanranta closure/exception notice");
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: repeat(7, range),
    exceptions: finHolidayDays.map(from => ({ from, to: from, kind: "swim", unconfirmed: true })) };
}
function harma({ body }, _extra, source) {
  // FI page supersedes stale EN page (Sun 8-20 not 8-18, adult 17 €).
  // Day visitors explicit; no entry cutoff, changing rooms close
  // 30 min after the spa -> swim = printed range. Arkipyhät follow
  // normal hours (stated twice); 23/24/31.12 are not arkipyhät and
  // no Christmas programme is published -> unconfirmed.
  // Partial maintenance does not close the whole spa. The operator
  // corrected the spelling of höyrysauna in the renewed notice.
  requireOne(body, /Härmän Kylpylän allasosasto palvelee kaikkia, niin hotellin asukkaita kuin päiväkävijöitäkin!/u);
  const [mt, pe, la, su] = requireOne(body,
    /Kylpylän aukioloajat Maanantai-torstai ([\d.-]+) Perjantai ([\d.-]+) Lauantai ([\d.-]+) Sunnuntai ([\d.-]+) Arkipyhät arki-aukioloaikojen mukaan\. Pukuhuoneet suljetaan 30 min kylpylän sulkeutumisen jälkeen/u);
  requireOne(body, /Arkipyhät kylpylässä normaalien aukioloaikojen mukaisesti\./u);
  requireOne(body, /Kylpylän vuosihuolto:-14\.-20\.12\.2026 huollamme 25m altaan ja lastenaltaan\. Muut altaat käytössä\.-16\.12\.2026 kylpylän höyrysa[yu]na \(poissa käytöstä yhden päivän\)-4\.-10\.1\.2027 huollamme keidasaltaan ja sen lastenaltaan\. Muut altaat käytössä\.-18\.-24\.1\.2027 huollamme 16m altaan\. Muut altaat käytössä\./u);
  const notice = "Poikkeusaukioloajat: Lauantaina 16.1.2027 kylpylä avoinna klo 16.00 saakka. Klo 18.00 alkaen ysäribileet K18.";
  if (current(source) && (!body.includes(notice) || la !== "8.00-22.00") ||
      /suljettu|poikkeus/iu.test(current(source) ? body.replace(notice,"") : body)) throw new Error("Check Härmä closure/exception notice");
  const normal = { "2026-12-25": pe, "2026-12-26": la, "2027-01-01": pe, "2027-01-06": mt };
  return { label: "Kylpylä", validFrom: "2026-12-11", validTo: "2027-01-31",
    week: [...repeat(4, mt), day(pe), day(la), day(su)],
    ...(current(source) && {notes:["Keidasallas ja sen lastenallas ovat huollossa 4.–10.1.2027.",
      "16 metrin allas on huollossa 18.–24.1.2027. Muut altaat ovat käytössä."]}),
    exceptions: [...finHolidayDays.map(from => normal[from]
      ? exception(from, day(normal[from]))
      : { from, to: from, kind: "swim", unconfirmed: true }),
      ...(current(source) ? [exception("2027-01-16",day("8-16"))] : [])] };
}
function regatta({ body }, _extra, source) {
  // Public hours; Sat 14-20 and summer season are hotel/shareholder only.
  const [mt, fri, sat, sun] = requireOne(body,
    /Maanantai klo ([\d-]+) Tiistai klo [\d-]+ Keskiviikko [\d-]+ Torstai klo [\d-]+ Perjantai klo ([\d-]+) Lauantai klo ([\d-]+)\*\(Klo [\d-]+ auki hotellivieraille ja osakkeen omistajille\.\) Su klo ([\d-]+)/u);
  requireOne(body, /Kylpylä on lauantaisin auki yleisölle klo 10-14/u);
  requireOne(body, /Kesäkautena kylpylä on vain osakkaiden ja hotellivieraiden käytössä\./u);
  if (current(source)) {
    requireOne(body,/Maanantai klo 11-19 Tiistai klo 11-19 Keskiviikko 11-19 Torstai klo 11-19/u);
    // The operator explicitly added public New Year opening times on the
    // public tariff page. Do not silently drop any competing holiday notice.
    const notice="Regatta SPA on auki uutena vuotena 31.12.2026 ja 1.1.2027 klo. 11:00-20:00";
    const hasNotice=dateIn(source)>="2026-12-31" && body.split(notice).length===2;
    const remaining=hasNotice?body.replace(notice,""):body;
    if (sat !== "10-14" || /joulupyhinä|poikkeu|suljettu|huolto|31\.12\.|1\.1\./iu.test(remaining)) throw Error("New Regatta exception");
    return {label:"Regatta Spa",validFrom:renewal,week:[...repeat(4,mt),day(fri),day(sat),day(sun)],
      exceptions:hasNotice?[exception("2026-12-31",day("11-20")),exception("2027-01-01",day("11-20")),...pending("2027-01-06")]:newYearHolidays()};
  }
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
  const ametistiIdentity = section => id === "fi-ametistikylpyla" && section.name === "Ametistikylpylä" &&
    section.website === url && section.environment === "indoor" && section.address === "Luostontie 1, 99555 Luosto" &&
    section.sources?.facts?.url === "https://api.lipas.fi/v1/sports-places/508109" && section.sources?.hours?.url === url &&
    section.location?.length === 2 &&
    section.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[67.1573276638508,26.9148106027163][i])<0.0001) &&
    !section.closure && !section.holidays?.length && !section.sources.hoursSupplement && !section.sources.specialHours &&
    !section.reservationOnly && !section.memberSwimming && !section.nonPublicAccess;
  const ametistiOld = section => ametistiIdentity(section) &&
    section.sources.hours.checkedAt === "2026-12-07T17:43:22.149Z" &&
    (finnishPreviousProgramme(section)==="3521db6372713a989c4de49f9cb83e25e247cb33f31da42ce51bcac997492afe" ||
      finnishPreviousProgramme(section)==="f564c6d990cf51253fcb82c65342e61d4b649f35368f98f56c287d5706b98b22");
  const owns = section => {
    const old = section?.sources?.hours;
    if (ametistiOld(section)) return true;
    if (id === "fi-runnin-kylpyla" && old?.url === "https://spahotelrunni.fi/" && !old.checkedAt &&
        section.website === old.url && section.name === "Runnin kylpylä" && !section.closure &&
        !section.hours.length && !section.exceptions.length) return true;
    // The December Tahko seed included two unrelated 06:00 public pools
    // and their sales desks. Only migrate those exact six groups and dated
    // rows. A later manual timetable, even at this URL, needs review.
    if (id === "fi-tahko-spa" && old?.url === url && old.checkedAt === "2026-12-11T23:44:00.000Z" &&
        section.website === "https://tahkospa.fi/allasosasto/" && section.name === "Tahko Spa" &&
        !section.closure && createHash("sha256").update(JSON.stringify([section.hours,section.exceptions])).digest("hex") ===
          "54d0bac3a69a195560475ec696e99cf8bdd9ac75246cd57666a5706573fc5fb4") return true;
    return old?.url === url && section.hours.every(h => (h.kind === "swim" ||
      h.kind === "entry" && (id === "fi-naantalin-kylpyla" && ["Kassa ja info","Sisäänpääsy"].includes(h.label) ||
        id === "fi-imatran-kylpyla" && h.label === "Sisäänpääsy" ||
        id === "fi-pohjanrannan-kylpyla" && h.validTo === "2026-12-22" && h.label === "Kylpylän aukiolo")) &&
      (!h.source || h.source.url === url) && (!h.validTo || h.validTo <= through));
  };
  return { id, url, title, through, ...options,
    matches: (facility, section) => facility.id === id && section.id === id && owns(section) &&
      (id !== "fi-ametistikylpyla" || facility.name === "Ametistikylpylä" && facility.operator === "" && facility.municipalityCode === "758" &&
        facility.sections.length === 1 && !facility.upcoming) &&
      (!options.additionalHours || facility.sections.some(s => s.id === waterPark && owns(s) &&
        (s.exceptions ?? []).every(e => (!e.kind || e.kind === "swim") && e.to === e.from &&
          ["2026-12-24", "2027-01-01", "2027-01-06"].includes(e.from)))),
    // A competing notice outside the verified edition needs a review. Never
    // discard it just because the regular hours were parsed successfully.
    ownsPrevious(section, result, now) {
      const today = now ? dateIn({ checkedAt: now }) : "";
      if (now && Date.parse(section.sources?.hours?.checkedAt) > +new Date(now)) return false;
      if (today >= "2026-12-31" && ametistiOld(section)) return true;
      // The old seed's unsourced holiday rows were restored by the generic
      // December overlay after this operator's verified renewal. Remove only
      // that exact merged shape; current page does not confirm holiday hours.
      if(today >= "2026-12-31" && ametistiIdentity(section) &&
        Date.parse(section.sources.hours.checkedAt)>Date.parse("2026-12-07T17:43:22.149Z") &&
        section.hours.every(h=>h.source?.url===url&&h.source.checkedAt===section.sources.hours.checkedAt) &&
        finnishPreviousProgramme(section)==="5a1e55fbcf069f81f717983d6a635380527991440c1874fcbf1186c79d7354ba" &&
        finnishPreviousProgramme(result)==="0602eea29cb0dd8ce8e71005be1fb75502634e46347e78a7c65c39465eeb764d")return true;
      if (id === "fi-tahko-spa" && section.hours?.some(h => h.kind === "entry"))
        return today >= renewal && owns(section);
      if (id === "fi-naantalin-kylpyla" && section.hours?.some(h => h.kind === "entry") &&
          !result.hours.some(h => h.kind === "entry")) return false;
      if (today >= renewal && section.sources?.hours?.url === url &&
          (id === "fi-ruissalon-kylpyla" || id === "fi-naantalin-kylpyla")) {
        // The weekly page only confirms this week's ordinary opening.
        // Keep reviewed holiday hours and the pending Epiphany question.
        for (const prior of section.exceptions ?? []) {
          if (prior.from !== prior.to || (prior.to < today && prior.to < result.hours[0].validFrom) ||
              !["entry","swim"].includes(prior.kind)) continue;
          if (prior.from === "2027-01-06" && prior.unconfirmed && prior.from > result.hours[0].validTo)
            result.exceptions.push({...prior});
          const end = {"2026-12-31":1260,"2027-01-01":1320}[prior.from];
          if (id !== "fi-naantalin-kylpyla" || !end || prior.kind !== "swim" ||
              JSON.stringify(prior.intervals) !== JSON.stringify([{start:480,end}])) continue;
          const i = result.exceptions.findIndex(e => e.from === prior.from && e.kind === prior.kind && e.unconfirmed);
          const proof = prior.source ?? section.hours.find(h => h.kind === prior.kind)?.source;
          if (i !== -1 && proof?.url === url && proof.checkedAt)
            result.exceptions[i] = {...prior,source:proof};
        }
        const note = "Käynti enintään 3 tuntia. Alle 14-vuotiaat vain aikuisen seurassa.";
        if (id === "fi-ruissalon-kylpyla" && section.hours.some(h => h.notes?.includes(note)))
          result.hours[0].notes.push(note);
      }
      if (id === "fi-regatta-spa" && today >= "2026-12-31" &&
          result.exceptions.some(e=>e.from==="2026-12-31" && !e.unconfirmed)) {
        const source=section.sources?.hours;
        if (section.holidays?.length || section.closure || section.sources?.hoursSupplement || section.sources?.specialHours ||
            source?.url!==url || section.hours.some(h=>h.source?.url!==url || Date.parse(h.source?.checkedAt)>+new Date(now))) return false;
        const prior=finnishPreviousProgramme(section);
        return prior==="7a7b657413fd4ee8d1d2447f3b1613187c3cca46c01256d9ef83745f4f1693c6" ||
          prior===finnishPreviousProgramme(result);
      }
      if (today >= renewal && id === "fi-holiday-club-vierumaen-kylpyla") {
        // Keep only already verified January visits with their original
        // proof. The weekly page alone does not establish a holiday visit.
        for (const prior of section.exceptions ?? []) {
          if (prior.kind !== "swim" || prior.unconfirmed || prior.from !== prior.to ||
              !["2027-01-01","2027-01-06"].includes(prior.from) ||
              JSON.stringify(prior.intervals) !== JSON.stringify(result.hours[0].week[weekdayOf(prior.from)])) continue;
          const i = result.exceptions.findIndex(e => e.from === prior.from && e.unconfirmed);
          if (i !== -1) result.exceptions[i] = {...prior,source:prior.source ?? section.sources.hours};
        }
      }
      return (section.exceptions ?? []).every(e => e.to < today ||
        result.exceptions.some(next => (!e.kind || e.kind === next.kind) && next.from <= e.from && next.to >= e.to &&
          (!next.unconfirmed || e.unconfirmed) && (e.intervals?.length !== 0 || next.intervals?.length === 0)));
    },
    parse(html, source, facilityId, extraHtml) {
      assertEdition(source, through);
      if (dateIn(source) < "2026-12-11" || source.url !== url || facilityId !== id) throw new Error("Unexpected spa source or date");
      const schedule = read(spaPage(html, url, title, options.pageOptions), extraHtml, source);
      // Keep canonical source ownership for the venue, with the exact
      // selected dated page as additional provenance beside it.
      if ((id==="fi-ruissalon-kylpyla"||id==="fi-naantalin-kylpyla") &&
          dateIn(source)>=sunbornSelectedWeekFrom)
        schedule.hoursSupplement={url:sunbornWeekPage(url,source),checkedAt:source.checkedAt};
      if (id==="fi-regatta-spa" && dateIn(source)>="2026-12-31" &&
          schedule.exceptions.some(e=>e.from==="2026-12-31" && !e.unconfirmed) &&
          reviewedArticleFingerprint(html,url).digest!=="add173c5e80410c6ed9aeb7f3a9d1ab7fed4b14949110062badbcedf85cd8ed5")
        throw Error("Changed Finnish Regatta public tariff or notice");
      const result = ({ label, week, exceptions, notes = [], entry, validFrom = "2026-12-11", validTo = through }) => {
        if (validFrom > dateIn(source) || dateIn(source) > validTo || validTo > through)
          throw new Error("Spa schedule outside its stated validity");
        const groups = [{...hoursEntry(label,"swim",week,validFrom,validTo,source),notes}];
        if (entry) {
          groups.push(hoursEntry("Sisäänpääsy","entry",entry,validFrom,validTo,source));
          exceptions = [...exceptions, ...exceptions.map(e => ({...e,kind:"entry"}))];
        }
        return {hours:groups,exceptions};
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
    sunbornReadOptions("https://www.naantalispa.fi/info/aukioloajat/","https://www.naantalispa.fi/kylpylan-altaat/")),
  adapter("fi-ruissalon-kylpyla", "https://ruissalospa.fi/info/aukioloajat/",
    "Aukioloajat - Ruissalon Kylpylä - Ruissalo Spa Hotel", "2027-01-31", ruissalo,
    sunbornReadOptions("https://ruissalospa.fi/info/aukioloajat/")),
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
    "Kruunupuisto Spa - Kruunupuisto", "2027-01-31", kruunupuisto, {extraUrl:kruunuNotice}),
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
  simpukkaPool(),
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
