import { load } from "cheerio";
import { addDays, noticeApplies, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { poolHoursWithin } from "./swedish-timetable.mjs";

export const vilanWarmLink = "https://www.skara.se/vilansfritidsomrade/vilanbadet/allmanhetenstidivarmbassangen.1403.html";
export const vilanWarmExport = "https://exportservice.actorsmartbook.se/ExportGridStyle.aspx?com=2aace880-3ada-4894-9a54-a77c6e6f2258&con=f5fb74e3-9e35-487e-a902-2dd153762c5b";
const label = "Varmbassäng", primary = "Inomhusbadet";
const days = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const slots = new Map([
  ["Allmänheten 80 cm", { note: "Allmänhetens bad, bassängen inställd på 80 cm" }],
  ["Allmänheten 130 cm", { note: "Allmänhetens bad, bassängen inställd på 130 cm" }],
  ["Rehabbad 130 cm", { note: "Rehabbad, bassängen inställd på 130 cm", restricted: true }],
  ["FUNKISTID med ledsagare", { note: "Funkistid med ledsagare", restricted: true }],
  ["Allmänheten 130 cm - vuxenkväll 16 årsgräns från 18.00", { note: "Vuxenkväll från 16 år, bassängen inställd på 130 cm", restricted: true }],
]);

function datetime(value) {
  const match = /^(20\d{2}-\d\d-\d\d) ([01]\d|2[0-3]):([0-5]\d)$/u.exec(value);
  if (!match || !Number.isFinite(Date.parse(match[1])) || new Date(match[1]).toISOString().slice(0, 10) !== match[1]) return;
  return { date: match[1], minute: Number(match[2]) * 60 + Number(match[3]) };
}

export function parseVilanWarmExport(html) {
  const $ = load(html), grid = $("#RadGrid1_ctl00");
  const headers = grid.find("thead th").toArray().map(node => normal($(node).text()));
  const wanted = ["Lokal/Resurs", "Info", "Veckodag", "Starttid", "Sluttid"];
  if (grid.length !== 1 || !wanted.every((name, i) => headers[i] === name)) throw new Error("Unrecognized Vilanbadet warm-water grid");
  const rows = new Map(), found = grid.find("tr.rgRow,tr.rgAltRow").toArray();
  if (!found.length || found.length > 300) throw new Error("Missing or excessive Vilanbadet warm-water rows");
  for (const row of found) {
    const cells = $(row).children("td").toArray().map(node => normal($(node).text()));
    const [resource, programme, day, begin, end] = cells;
    const slot = slots.get(programme), first = datetime(begin), last = datetime(end);
    if (cells.length !== 5 || resource !== "Vilanbadet Varmbassäng" || !slot ||
        !first || !last || first.date !== last.date || first.minute >= last.minute ||
        day.toLowerCase() !== days[weekday(first.date)] || slot.note.startsWith("Vuxenkväll") && first.minute < 1080) {
      throw new Error("Wrong resource, date or access in Vilanbadet warm-water grid");
    }
    const group = rows.get(first.date) ?? [];
    const overlaps = group.some(item => item.start < last.minute && item.end > first.minute);
    if (overlaps) throw new Error("Overlapping Vilanbadet warm-water programmes");
    group.push({ start: first.minute, end: last.minute, ...slot });
    rows.set(first.date, group);
  }
  return rows;
}

export async function collectVilanWarmHours(section, previous, today, stamp, fetchOfficial, trySource) {
  if (!section.hours.some(g => g.label === primary && g.kind === "swim") || !section.pools.some(p => p.name === label)) return;
  const current = await trySource(vilanWarmLink, async () => {
    const $ = load(await fetchOfficial(vilanWarmLink));
    const canonical = $("link[rel=canonical]").attr("href");
    if (!canonical || new URL(canonical, vilanWarmLink).href !== vilanWarmLink ||
      normal($("main h1").text()) !== "Allmänhetens tid i varmbassängen") throw new Error("Unrecognized Vilanbadet warm-water source page");
    return $("main a[href]").toArray().some(node => !$(node).closest("[hidden],[aria-hidden=true i],[inert],template,script,style").length &&
      $(node).attr("href") === vilanWarmExport);
  });
  const found = current === true ? await trySource(vilanWarmExport, async () => parseVilanWarmExport(await fetchOfficial(vilanWarmExport))) : undefined;
  const old = previous?.schedules.find(schedule => schedule.url === vilanWarmExport && schedule.checkedAt);
  section.schedules = section.schedules.filter(schedule => schedule.url !== vilanWarmExport);
  if (current === false || !found && !old) return;
  const candidates = found ?? new Map();
  if (!found) for (const window of old.windows ?? []) {
    const { date, start, end, activities } = window;
    candidates.set(date, [...candidates.get(date) ?? [], { start, end, note: activities[0] }]);
  }
  const checkedAt = found ? stamp : old.checkedAt;
  const through = addDays(today, 30), windows = [];
  for (const [date, intervals] of [...candidates].sort(([a], [b]) => a.localeCompare(b))) {
    if (date < today || date > through || section.closure && noticeApplies(section.closure, date)) continue;
    const base = section.exceptions.filter(e => e.label === primary && e.kind === "swim" && e.from === date && e.to === date);
    if (base.length !== 1 || !base[0].intervals?.length || base[0].unconfirmed) continue;
    const bounded = poolHoursWithin(intervals, base[0].intervals).sort((a, b) => a.start - b.start);
    windows.push(...bounded.map(({ start, end, note }) => ({ date, start, end, publicLanes: null, activities: note ? [note] : [] })));
  }
  if (!windows.length) return;
  // This supplementary programme can help visitors plan a session, but cannot open the venue or certify a walk-up gate.
  section.schedules.push({ title: "Varmbassängens tider", url: vilanWarmExport, checkedAt,
    from: windows[0].date, to: windows.at(-1).date, windows });
}
