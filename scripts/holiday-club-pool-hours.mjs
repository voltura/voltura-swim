import { load } from "cheerio";

const base = "https://www.holidayclubresorts.com/fi/";
const from = "2026-12-10";
const to = "2027-01-31";
const conflictDays = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];
const sharedCutoffs = "Lipunmyynti sulkeutuu tuntia aiemmin ja altaat suljetaan 30 minuuttia ennen kylpylän ilmoitettua sulkeutumisaikaa.";
const configs = [
  { id: "fi-holiday-club-salla", path: "loma-asunnot/salla/kylpyla/", title: "Sallan kylpylä",
    rows: ["ma - su klo 14-20", sharedCutoffs], start: 840, ends: Array(7).fill(1200), },
  { id: "fi-katinkullan-kylpyla", path: "kylpylahotellit-resortit/katinkulta/kylpyla-ja-hoidot/", title: "Katinkullan kylpylä ja hoidot",
    extraUrl: "https://www.holidayclubresorts.com/joulu",
    rows: ["Kylpylä avoinna su–to klo 11–20 ja pe–la klo 11–21.", "Huom! 20.12.-9.1.avoinna päivittäin klo 11-21", sharedCutoffs],
    start: 660, ends: [1200, 1200, 1200, 1200, 1260, 1260, 1200], },
  { id: "fi-kuusamon-tropiikin-kylpyla", path: "kylpylahotellit-resortit/kuusamon-tropiikki/kylpyla-ja-hoidot/", title: "Kuusamon Tropiikin kylpylä ja hoidot",
    rows: ["Ma-Su kello 12-20", "24.12.2026 kello 10-15",
      "Sisäänpääsy sulkeutuu tuntia ennen sulkemisaikaa. Allasosasto sulkeutuu 30 min ennen sulkemisaikaa. Saunat sulkeutuvat 15 minuuttia ennen sulkemista. Pukutiloista tulee olla poistunut kylpylän sulkeutuessa."],
    start: 720, ends: Array(7).fill(1200), },
];
const normalize = value => value.replace(/[\u200b-\u200d\ufeff]/gu, "").replace(/\s+/gu, " ").trim();

export function parseHolidayClubPool(html, source, id, extraHtml) {
  const descriptor = configs.find(row => row.id === id);
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
  const $ = load(html);
  const text = $("p, li").toArray().map(node => normalize($(node).text()));
  if (!descriptor || localDay < from || localDay > to ||
      $("h1").filter((_, node) => normalize($(node).text()) === descriptor.title).length !== 1 ||
      descriptor.rows.some(row => text.filter(value => value === row).length !== 1)) {
    throw new Error("Holiday Club timetable or cutoff needs review");
  }
  // January extension guard (verified 2026-12-12): a new closure
  // notice outside the pinned rows fails closed. Katinkulta outdoor
  // renovation sentences are exempt (not spa hours), stripped if
  // present, never required. Recheck late January 2027.
  const exemptions = ["ulkoaluetta uudistetaan 17.8.–18.12.2026",
    "poissa käytöstä toistaiseksi", "Savusauna ja paljut avataan"];
  const remainder = text.filter(value => !descriptor.rows.includes(value) &&
    !exemptions.some(marker => value.includes(marker)));
  if (remainder.some(value =>
      /suljettu|suljettuna|suljemme|suljetaan|kiinni|poikkeu|huolto|remont|poissa käytöstä/iu.test(value))) {
    throw new Error("Holiday Club closure notice needs review");
  }
  const dated = new Map(conflictDays.map(day => [day, null]));
  if (id === "fi-katinkullan-kylpyla") {
    // The Christmas programme (extraUrl) governs 24.12: spa 10-18, not the
    // general daily 11-21 block. Pin its row fail-closed.
    const $programme = load(extraHtml ?? "");
    const programme = $programme("p, li").toArray()
      .map(node => normalize($programme(node).text()));
    const christmasEve = "10.00–17.00 Savusauna lämpimänä kylpylälipun ostaneille (kylpylä auki klo 10–18)";
    if (programme.filter(value => value.includes(christmasEve)).length !== 1) {
      throw new Error("Holiday Club Katinkulta Christmas programme needs review");
    }
    for (let day = Date.parse("2026-12-20"); day <= Date.parse("2027-01-09"); day += 86400000) {
      const date = new Date(day).toISOString().slice(0, 10);
      dated.set(date, date === "2026-12-24" ? { start: 600, end: 1080 } : { start: 660, end: 1260 });
    }
  } else if (id === "fi-kuusamon-tropiikin-kylpyla") {
    dated.set("2026-12-24", { start: 600, end: 900 });
  }
  const labels = [["Kassan aukiolo", "entry", 60], ["Kylpylän altaat", "swim", 30]];
  const hours = labels.map(([label, kind, offset]) => ({
    label, kind, source, validFrom: from, validTo: to, notes: [],
    ...(id === "fi-katinkullan-kylpyla" && kind === "swim" ? { poolKind: "leisure" } : {}),
    week: descriptor.ends.map(end => [{ start: descriptor.start, end: end - offset }]),
  }));
  const exceptions = labels.flatMap(([, kind, offset]) => [...dated].sort(([a], [b]) => a.localeCompare(b))
    .map(([day, slot]) => ({ from: day, to: day, kind,
      ...(slot ? { intervals: [{ start: slot.start, end: slot.end - offset }] } : { unconfirmed: true }) })));
  return { hours, exceptions };
}

export const holidayClubPools = configs.map(({ id, path, extraUrl }) =>
  ({ id, url: base + path, ...(extraUrl ? { extraUrl } : {}), parse: parseHolidayClubPool }));
