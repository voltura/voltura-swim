import { load } from "cheerio";
import { scopedUrheiluhallitPools } from "./urheiluhallit-scoped-pool-hours.mjs";

const base = "https://www.urheiluhallit.fi/aukioloajat/";
const from = "2026-12-10";
const to = "2027-01-31";
const dayInFinland = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = value => value.replace(/\s+/gu, " ").trim();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const commonCutoff = "Uintiaika päättyy 30 min ennen sulkemista.";
const kallioSchool = "Uimahalli on koululaisten käytössä ke-pe klo 8.30-14.00. Joululomalla 21.12.2026 – 6.1.2027 ei ole koululaisuinteja.";
const kontulaSchool = "Koululaisuinnit Uimahalli on koululaisten käytössä keskiviikkoisin klo 8.45-13.45. Joululomalla 21.12.-6.1.2027 ei ole koululaisuinteja.";
const kallioTeaching = "Lastenallas on varattu 11.1.2027 alkaen esikoululaisten uinninopetukseen ma ja ti klo 9.00-10.30. Muut altaat avoinna normaalisti.";
const kontulaLanes = "Koululaisuintien aikana muiden asiakkaiden käytössä on isossa altaassa yksi uintirata ja yksi vesijuoksurata.";
const kontulaTeaching = "HUOM! Lastenallas on varattu kokonaan esikoululaisten uinninopetukseen koululaisuintien aikana.";
const malmiSteam = "Höyrysaunojen pesu päivittäin klo 13.30-14.00.";
const makelaSteam = "Höyrysaunat ma-pe klo 6.15-20.00 la-su klo 8.00-19.00. Höyrysaunojen pesu päivittäin klo 12.25-12.45.";
const safeVenue = (id, slug, heading, schedule, weekdayClose, saturdayOpen, sundayOpen, cutoff = commonCutoff) =>
  [id, { url: base + slug + "/", title: heading + " AUKIOLOAJAT", schedule,
    weekdayClose, saturdayOpen, sundayOpen, cutoff }];
const venues = new Map([
  safeVenue("fi-urheiluhallit-kallio", "kallio", "KALLION", "ma–ti 6.15–21.00 ke–pe 6.15–9.00 ja 14.00–21.00 la–su 8.00–21.00",
    1260, 480, 480, "Uintiaika päättyy 30 min ennen uimahallin sulkemista. Pesu- ja saunatilat suljetaan 15 min ennen uimahallin sulkemista"),
  safeVenue("fi-kontulan-uimahalli", "kontula", "KONTULAN", "ma–pe 6.15–21.00 la–su 7.00–21.00", 1260, 420, 420),
  safeVenue("fi-malmin-uimahalli", "malmi", "MALMIN", "ma–pe 6.15–22.00 la–su 7.00–21.00", 1320, 420, 420),
  safeVenue("fi-makelanrinteen-uintikeskus", "makelanrinne", "MÄKELÄNRINTEEN", "ma–pe 6.15–22.00 la–su 8.00–21.00", 1320, 480, 480),
  safeVenue("fi-toolon-uimahalli", "toolo", "TÖÖLÖN", "ma–pe 6.15–22.00 la 7.00–21.00 su 8.00–21.00", 1320, 420, 480),
]);
const expectedHolidayRows = [
  "24.12. jouluaatto Hallit suljettu",
  "25.12. joulupäivä Hallit suljettu",
  "26.12. tapaninpäivä Pasila suljettu. Muilla halleilla sunnuntain aukioloaika.",
  "31.12. uudenvuodenaatto Hallit suljetaan klo 17",
  "2027",
  "1.1.2027 uudenvuodenpäivä Hallit suljettu",
  "6.1. ke loppiainen Pasila avoinna klo 14.00-22.00 Muilla halleilla su aukioloaika",
  "26.3. pe pitkäperjantai Hallit suljettu",
  "27.3. la pääsiäislauantai Halleilla la aukioloaika",
  "28.3. su pääsiäispäivä Mäkelänrinne, Töölö ja Vuosaari avoinna su aukioloajoin. Muut hallit suljettu.",
  "29.3. ma 2. pääsiäispäivä Halleilla su aukioloaika Pasila avoinna klo 14.00-22.00",
];
const holidayRule = /^Juhlapyhät ja poikkeuspäivät: asiakaspalvelu sulkeutuu puoli tuntia ennen hallin sulkemista\. (?:Uintiaika(?: ja harjoitteluaika salilla)?|Uinti- ja harjoitteluaika salilla) päättyy 30 min\.? ennen hallin sulkeutumista\.(?: harjoitteluaika salilla päättyy 15 min\.? ennen hallin sulkeutumista\.)?$/iu;
const afterWaterOut = (start, close) => ({ start, end: close - 30 });

export function parseUrheiluhallitPool(html, source, id, reviewedUntil = to) {
  const descriptor = venues.get(id);
  const instant = new Date(source?.checkedAt);
  const date = Number.isFinite(instant.getTime()) ? dayInFinland.format(instant) : "";
  if (!descriptor || source.url !== descriptor.url || date < from || date > reviewedUntil) {
    throw new Error("Urheiluhallit winter edition needs review");
  }
  const $ = load(html);
  $("br").replaceWith(" ");
  const exact = (selector, value) => $(selector).filter((_, node) => normalize($(node).text()) === value);
  const swimWidget = exact(".elementor-widget-heading", "Uimahalli").next(".elementor-widget-text-editor");
  const water = swimWidget.find(".elementor-widget-container").first().children().toArray()
    .map(node => normalize($(node).text()));
  const holidayLabel = exact(".elementor-tab-content > p > strong", "Juhlapyhät ja poikkeuspäivät:");
  const holidayPanel = holidayLabel.parent().parent();
  const holidayText = holidayPanel.children().toArray().map(node => normalize($(node).text()));
  // The operator pruned the Christmas 24–26 block after Boxing Day. Keep
  // requiring every remaining dated row, including New Year and Epiphany.
  const currentHolidays = holidayText.slice(1);
  const knownEdition = same(currentHolidays, expectedHolidayRows) ||
    date > "2026-12-26" && same(currentHolidays, expectedHolidayRows.slice(3));
  const { schedule, cutoff } = descriptor;
  const kallio = id === "fi-urheiluhallit-kallio";
  const kontula = id === "fi-kontulan-uimahalli";
  const fullBreak = kallio && date >= "2026-12-30" &&
    same(water, ["ma–pe 6.15–21.00 la–su 8.00–21.00", "7.1.2027 alkaen " + schedule, kallioSchool, kallioTeaching, cutoff]);
  const schoolAccess = kontula && same(water, [schedule, cutoff, kontulaSchool, kontulaLanes,
    "Virtuaalivesi ei ole käytössä koululaisuintien aikana.", kontulaTeaching]);
  const steam = id === "fi-malmin-uimahalli" ? malmiSteam : id === "fi-makelanrinteen-uintikeskus" ? makelaSteam : null;
  const steamHours = steam && same(water, [schedule, steam, cutoff]);
  const prior = kallio ? [schedule, kallioSchool, cutoff] :
    kontula ? [schedule, kontulaSchool, kontulaLanes, cutoff] : [schedule, cutoff];
  if (normalize($("h1").text()) !== descriptor.title || swimWidget.length !== 1 ||
      !(fullBreak || schoolAccess || steamHours || same(water, prior)) ||
      holidayLabel.length !== 1 || !holidayRule.test(holidayText[0] ?? "") || !knownEdition) {
    throw new Error("Urheiluhallit public swim, water-out or dated holiday scope changed");
  }

  const ordinaryWeekday = [afterWaterOut(375, descriptor.weekdayClose)];
  const saturday = [afterWaterOut(descriptor.saturdayOpen, 1260)];
  const sunday = [afterWaterOut(descriptor.sundayOpen, 1260)];
  // Kallio's timetable row says 09:00 but school use explicitly starts 08:30.
  // Keep the earlier end for public planning; do not assume any basin survives.
  const schoolDay = kallio ? [{ start: 375, end: 510 }, afterWaterOut(840, descriptor.weekdayClose)] : ordinaryWeekday;
  const week = [ordinaryWeekday, ordinaryWeekday, schoolDay, schoolDay, schoolDay, saturday, sunday];
  // The operator holiday list starts 24.12 and states no
  // unlisted=normal rule, so 23.12 (day before Christmas Eve) is
  // unconfirmed at every hall, never weekly-normal. This also keeps
  // the Kontula seed's 23.12 unconfirmed row alive across refresh.
  const variations = new Map([
    ["2026-12-23", "unconfirmed"],
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", sunday],
    // Kallio explicitly publishes a continuous weekday until 7.1.
    // The remaining Wednesday (6.1.) has its own Sunday-hours rule.
    ...(fullBreak ? [["2026-12-30", ordinaryWeekday]] : []),
    ["2026-12-31", kallio && !fullBreak ? [{ start: 375, end: 510 }, afterWaterOut(840, 1020)] : [afterWaterOut(375, 1020)]], ["2027-01-01", []], ["2027-01-06", sunday],
  ]);
  return {
    hours: [{ label: "Yleisuinti", kind: "swim", facilityOnly: true, validFrom: from, validTo: to, week, source,
      notes: ["Uintiaika päättyy 30 minuuttia ennen hallin sulkemista. Viimeistä sisäänpääsyaikaa ei ole vahvistettu.",
        ...(fullBreak ? [
          "Yhtenäinen arkiuinti jatkuu 6.1.2027 asti poikkeuspäivät huomioiden. Koululaisuinnit rajoittavat yleisuintia ke–pe klo 8.30–14 alkaen 7.1.",
          "Lastenallas on 11.1.2027 alkaen varattu esiopetukselle ma ja ti klo 9–10.30. Muut altaat ovat avoinna normaalisti.",
        ] : kallio ? ["Koululaisuinnit rajoittavat tavallisesti yleisuintia keskiviikosta perjantaihin. Joululomalla 21.12.2026–6.1.2027 ei ole koululaisuinteja. Tämä ei vahvista yleisuintia tavallisten uintijaksojen välissä, esimerkiksi 23. ja 30.12."] : []),
        ...(steamHours ? [steam] : []),
        ...(schoolAccess ? [
          "Keskiviikon koululaisuintien aikana klo 8.45–13.45 yleisöllä on käytössä yksi uintirata ja yksi vesijuoksurata. Koululaisuinteja ei ole 21.12.2026–6.1.2027.",
          "Lastenallas on varattu kokonaan esiopetukselle koululaisuintien aikana. Virtuaalivesi ei ole silloin käytössä.",
        ] : kontula ? ["Keskiviikon koululaisuintien aikana yleisö voi käyttää vain osaa altaista."] : [])] }],
    exceptions: [...variations].sort(([a],[b]) => a.localeCompare(b))
      .map(([day, intervals]) => intervals === "unconfirmed"
        ? { from: day, to: day, kind: "swim", unconfirmed: true }
        : { from: day, to: day, kind: "swim", intervals }),
  };
}

export const urheiluhallitPools = [...venues].map(([id, { url }]) => ({ id, url, parse: parseUrheiluhallitPool })).concat(scopedUrheiluhallitPools);
