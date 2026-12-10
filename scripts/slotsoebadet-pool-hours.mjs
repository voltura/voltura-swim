import { load } from "cheerio";

export const slotsoebadetId = "dk-slotsoebadet";
export const slotsoebadetUrl = "https://akturum.dk/slotssobadet/aabningstider/";
const from = "2026-12-10";
const to = "2027-01-04";
const timezone = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const normalize = value => value.replace(/\s+/gu, " ").trim();
const ordinary = [
  ["Mandag", "05.30 – 21.00"], ["Tirsdag", "05.30 – 22.00"],
  ["Motionsaften* halv pris på voksenentré – undtaget skolefridage del et klip på et voksenklippekort ingen badedyr/vipper til rådighed", "20.00 – 22.00"],
  ["Onsdag", "05.30 – 21.00"], ["Torsdag", "05.30 – 22.00"],
  ["Stilleaften* kun for voksne 15+ – undtaget skolefridage", "19.00 – 22.00"],
  ["Fredag", "05.30 – 16.00"], ["Skolefri fredage Stillemorgen* kun for voksne 15+", "05.30 – 18.00 05.30-08.00"],
  ["Weekend og helligdage", "09.00 – 18.00"],
];
const weekday = "05.30-21.00", long = "05.30-22.00", short = "09.00-15.00", weekend = "09.00-18.00";
const holidayRows = [
  ["2026-12-21", weekday], ["2026-12-22", long], ["2026-12-23", weekday], ["2026-12-24", short], ["2026-12-25", "LUKKET"],
  ["2026-12-26", weekend], ["2026-12-27", weekend], ["2026-12-28", weekday], ["2026-12-29", long], ["2026-12-30", weekday],
  ["2026-12-31", short], ["2027-01-01", "LUKKET"], ["2027-01-02", weekend], ["2027-01-03", weekend], ["2027-01-04", weekday],
];
const waterOut = "Opkald af vandet 30 minutter før luk alle dage.";
const currentEvents = [
  ["Julesaunagus", "24. december 2026", "https://akturum.dk/event/julesaunagus/"],
  ["Julesaunagus", "26. december 2026", "https://akturum.dk/event/julesaunagus-2/"],
  ["Nytårsgus", "31. december 2026", "https://akturum.dk/event/nytaarsgus/"],
];
const expectedHoliday = (date, time) => `${date.slice(8)}. ${date.slice(5, 7) === "12" ? "december" : "januar"}: ${time}`;
const minutes = clock => { const [h, m] = clock.split(".").map(Number); return h * 60 + m; };
const swim = (start, end) => ({ start, end: end - 30 });
const restricted = (interval, note) => ({ ...interval, restricted: true, note });

export function parseSlotsoebadet(html, source, id) {
  const instant = new Date(source?.checkedAt);
  const today = Number.isFinite(instant.getTime()) ? timezone.format(instant) : "";
  if (id !== slotsoebadetId || source?.url !== slotsoebadetUrl || today < from || today > to) {
    throw new Error("Slotssøbadet timetable edition requires review");
  }
  const $ = load(html);
  const named = (query, text) => $(query).filter((_, node) => normalize($(node).text()) === text);
  const title = named(".subpage_hero_main > h1", "Åbningstider");
  const heading = named(".subpage_hero_maincontent > h1", "Julens åbningstider");
  const block = heading.parent();
  const table = block.children("table");
  const text = block.children("p").map((_, node) => normalize($(node).text())).get().filter(Boolean);
  const rows = table.find("tr").toArray().map(row => $(row).children().toArray().map(cell => normalize($(cell).text())));
  if (title.length !== 1 || table.length !== 1 || block.length !== 1 ||
      !title.parent().children().toArray().some(node => normalize($(node).text()) === "Slotssøbadets åbningstider") ||
      JSON.stringify(rows) !== JSON.stringify(ordinary) ||
      JSON.stringify(text) !== JSON.stringify([...holidayRows.map(([date, time]) => expectedHoliday(date, time)), waterOut])) {
    throw new Error("Slotssøbadet public timetable, restricted sessions or pool exit needs review");
  }
  // The visible list omits the year. Pin the matching current operator events
  // as edition anchors only, never as swim times, admission or lane evidence.
  const events = $(".event_slide_item_wrapper").toArray().map(node => [
    normalize($(node).children("h3").text()), normalize($(node).children(".event_slide_date").text()), $(node).children("a").attr("href"),
  ]);
  if (currentEvents.some(event => events.filter(actual => JSON.stringify(actual) === JSON.stringify(event)).length !== 1)) {
    throw new Error("Slotssøbadet Christmas/New Year edition cannot be anchored");
  }
  const regularLong = swim(330, 1320);
  const regularWeekday = swim(330, 1260);
  const regularWeekend = swim(540, 1080);
  const week = [
    [regularWeekday], [regularLong], [regularWeekday],
    [{ ...regularLong, end: 1140 }, restricted({ ...regularLong, start: 1140 }, "Stilleaften, 15+")],
    [restricted({ start: 330, end: 480 }, "Stillemorgen, 15+"), swim(480, 960)],
    [regularWeekend], [regularWeekend],
  ];
  const exceptions = holidayRows.map(([date, time]) => ({ from: date, to: date, kind: "swim",
    intervals: time === "LUKKET" ? [] : [swim(...time.split("-").map(minutes))],
  }));
  return { hours: [{ kind: "swim", label: "Offentlig svømning", week, source, notes: [], validFrom: from, validTo: to }], exceptions };
}

export const slotsoebadetPool = { id: slotsoebadetId, url: slotsoebadetUrl, parse: parseSlotsoebadet };
