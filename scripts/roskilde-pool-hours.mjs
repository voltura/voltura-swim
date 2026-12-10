import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

export const roskildeId = "dk-roskildebadet";
export const roskildeUrl = "https://www.roskildebadene.dk/da-dk/abningstider/";
export const roskildeDecemberUrl = "https://www.roskildebadene.dk/da-dk/aktiviteter/december-i-roskilde-badet/";
const from = "2026-12-07";
const to = "2027-01-03";
const normalRows = [["Ugedag", "Tid"], ["Mandag - torsdag", "6-21"], ["Fredag", "6-18.30"], ["Lørdag - søndag", "8-18"]];
const christmasHeading = "Juleferie 2026 (19. december til og med den 3. januar 2027)";
const christmasRows = [
  ["Mandag den 21.december 8.00 - 18.00", "2026-12-21", 1050],
  ["Tirsdag 22. december 8.00 - 18.00", "2026-12-22", 1050],
  ["Onsdag den 23. december 8.00 - 16.00", "2026-12-23", 930],
  ["Torsdag den 24. december Lukket", "2026-12-24"],
  ["Fredag den 25. december Lukket", "2026-12-25"],
  ["Lørdag den 26. december Lukket", "2026-12-26"],
  ["Søndag den 27. december 8.00 - 16.00", "2026-12-27", 930],
  ["Mandag den 28. december 8.00 - 18.00", "2026-12-28", 1050],
  ["Tirsdag den 29. december 8.00 - 18.00", "2026-12-29", 1050],
  ["Onsdag den 30. december 8.00 - 18.00", "2026-12-30", 1050],
  ["Torsdag den 31. december Lukket", "2026-12-31"],
  ["Fredag den 1. januar 2027 Lukket", "2027-01-01"],
  ["Lørdag den 2. januar 8.00-18.00", "2027-01-02", 1050],
  ["Søndag den 3. januar 8.00-18.00", "2027-01-03", 1050],
];

const text = node => node.text().replace(/[–—]/gu, "-").replace(/\s+/gu, " ").trim();

const removeHidden = $ => {
  $("main [hidden], main [aria-hidden=true], main template, main [style*='display:none']:not(.c-accordion-panel[role=region]), main [style*='display: none']:not(.c-accordion-panel[role=region])").remove();
};

function verifiesDecemberWeekend(html) {
  const $ = load(html);
  removeHidden($);
  const title = $("main h1").filter((_, node) => text($(node)) === "December i Roskilde Badet");
  const week = $("main h3").filter((_, node) => text($(node)) === "(Uge 51) Mandag den 14. dec. - Søndag den 20. dec.");
  const newYear = $("main h3").filter((_, node) => text($(node)) === "(Uge 53+1) Mandag den 28. december 2026 - søndag den 3. januar 2027");
  const group = week.closest(".c-accordion-group");
  const control = week.closest("button[aria-controls]");
  const panel = group.find(".c-accordion-panel[role=region]").filter((_, node) => $(node).attr("id") === control.attr("aria-controls"));
  if ($("main").length !== 1 || title.length !== 1 || newYear.length !== 1 || week.length !== 1 || control.length !== 1 ||
      panel.length !== 1 || !panel.attr("id") || panel.attr("id") !== control.attr("aria-controls") ||
      newYear.closest(".c-block-list-accordion").get(0) !== week.closest(".c-block-list-accordion").get(0) ||
      !week.closest(".c-block-list-accordion").length) return false;
  const rows = ["Lørdag den 19. december", "Søndag den 20. december"].map(label =>
    panel.find("p").filter((_, node) => text($(node)).startsWith(label)));
  const ordered = panel.find("p").toArray();
  return rows.every((row, i) => row.length === 1 && text(row) ===
    `${["Lørdag den 19. december", "Søndag den 20. december"][i]} (Åbningstid 8.00 - 18.00)`) &&
    ordered.indexOf(rows[0].get(0)) < ordered.indexOf(rows[1].get(0));
}

// A failed corroboration must not renew or erase a previously verified weekend.
export async function fetchRoskildeDecember({ fetchImpl, source, section }) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (today < from || today > to) return false;
  try {
    const html = await fetchNordicSource(roskildeDecemberUrl, { fetchImpl, retries: 0 });
    if (!verifiesDecemberWeekend(html)) throw new Error("Roskilde December calendar changed; re-review");
    return true;
  } catch (error) {
    if (section?.sources?.hoursSupplement?.url === roskildeDecemberUrl) throw error;
    return false;
  }
}

export function parseRoskildePublicHours(html, source, id, verifiedDecemberWeekend = false) {
  if (id !== roskildeId || source?.url !== roskildeUrl || !Number.isFinite(Date.parse(source.checkedAt))) {
    throw new Error("Wrong Roskilde public schedule source");
  }
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (today < from || today > to) throw new Error("Roskilde schedule edition expired; re-review");
  const $ = load(html);
  removeHidden($);
  const heading = label => $("main h1, main h2").filter((_, node) => text($(node)) === label);
  const ordinary = heading("Åbningstider for alle gæster - ikke ferier");
  const water = heading("Op af vandet en halv time før lukketid");
  const waterPolicy = $("main p").filter((_, node) => text($(node)) ===
    "Bassinerne lukker en halv time før lukketid, så alle kan nå at bade og klæde om, inden vi lukker.");
  const holiday = heading("Åbningstider i ferie- og helligdage");
  const christmas = $("main p").filter((_, node) => text($(node)) === christmasHeading);
  const timetable = $("main table").filter((_, node) => JSON.stringify($(node).find("tr").toArray().map(row =>
    $(row).children("th, td").toArray().map(cell => text($(cell))))) === JSON.stringify(normalRows));
  const panel = christmas.closest(".c-accordion-panel[role=region]");
  const control = holiday.closest("button[aria-controls]");
  const evidenceOrder = $("main h2, main table, main p").toArray();
  const index = node => evidenceOrder.indexOf(node.get(0));
  const rowText = christmas.next("ul").children("li").toArray().map(node => text($(node)));
  if ($("main").length !== 1 || heading("Åbningstider").length !== 1 ||
      ordinary.length !== 1 || timetable.length !== 1 || water.length !== 1 || waterPolicy.length !== 1 || holiday.length !== 1 ||
      christmas.length !== 1 || panel.length !== 1 || control.length !== 1 || !panel.attr("id") ||
      control.attr("aria-controls") !== panel.attr("id") || !(index(ordinary) < index(timetable) && index(timetable) < index(water) &&
        index(water) < index(waterPolicy) && index(waterPolicy) < index(holiday) && index(holiday) < index(christmas)) ||
      JSON.stringify(rowText) !== JSON.stringify(christmasRows.map(row => row[0]))) {
    throw new Error("Roskilde public hours, water-out policy, or Christmas edition changed; re-review");
  }
  const week = [1230, 1230, 1230, 1230, 1080, 1050, 1050].map((end, day) => [{ start: day < 5 ? 360 : 480, end }]);
  return {
    hours: [{ label: "Offentlig svømning", kind: "swim", facilityOnly: true, source, week, validFrom: from, validTo: to,
      notes: ["Bassinerne lukker 30 minutter før hallen. Se særskilte tider og ledige baner for hvert bassin."] }],
    ...(verifiedDecemberWeekend && { hoursSupplement: { ...source, url: roskildeDecemberUrl } }),
    exceptions: [
      verifiedDecemberWeekend
        ? { from: "2026-12-19", to: "2026-12-20", kind: "swim", intervals: [{ start: 480, end: 1050 }] }
        : { from: "2026-12-19", to: "2026-12-20", unconfirmed: true },
      ...christmasRows.map(([, day, end]) => ({ from: day, to: day, kind: "swim", intervals: end ? [{ start: 480, end }] : [] })),
    ],
  };
}
