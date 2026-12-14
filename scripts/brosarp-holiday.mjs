import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, emptyWeek, lines, makeGroup } from "./swedish-timetable.mjs";

const url = "https://www.gastis.se/kontakt-oppettider";
const prefix = "Spaet har avvikande tider efter jul.";
const closure = { from:"2026-12-22", to:"2026-12-25", text:"Spaet är julstängt.", url };
const notice = { from:"2026-12-26", to:"2026-12-31", url,
  text:`${prefix} Se bokningen för entrétider. Spaets öppethållande är inte en bokningsbar tid.` };
const exceptions = [{ from:notice.from, to:notice.to, label:"Spa", kind:"swim", unconfirmed:true }];

export function brosarpHoliday($, today, prior) {
  if (today > notice.to) return {};
  const root = $?.("#comp-lcl2pojc");
  const rows = root?.length === 1 ? lines($,root.find("p")) : [];
  const heading = rows.indexOf("Avvikande öppettider (SPA)");
  const verified = $?.('link[rel="canonical"]').attr("href") === url && heading >= 0 &&
    rows.slice(heading + 1, heading + 5).some(row=>/^3-6 april, 1 maj, 14-15 maj samt 26-30 december 2026 - 09:00-19:00$/u.test(normal(row))) &&
    rows.slice(heading + 1, heading + 5).includes("22-25 december - Julstängt");
  const retained = prior?.notices?.some(note=>note.url===url && note.from===notice.from && note.to===notice.to && note.text?.startsWith(prefix));
  if (!verified && !retained) return {};
  return {
    ...(today <= closure.to && (verified || prior?.closure?.url===url) && {closure}),
    notices:[notice], exceptions,
  };
}

export function brosarpFamilySpa($, source, today) {
  const end = "2027-01-05";
  if (today > end || $('link[rel="canonical"]').attr("href") !== source.url ||
      source.url !== "https://www.gastis.se/spa") return {};
  const root = $("#comp-lcjp0zns");
  if (root.length !== 1) return {};
  const rows = lines($, root.find("p")).map(row => normal(row.replace(/\u200b/gu, ""))).filter(Boolean);
  const title = rows.indexOf("JULLOVSPA"), when = rows.indexOf("jullovet; 4 & 5 januari 2027");
  const entry = rows.indexOf("ENTRÉ TILL SPA"), start = rows.indexOf("Fyra tider att välja mellan:");
  if (!(title >= 0 && title < when && when < entry && entry < start)) return {};
  const slot = /^\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2}$/u;
  const raw = rows.slice(start + 1, start + 5);
  if (raw.length !== 4 || raw.some(row => !slot.test(row)) ||
      !/^Barn 4-11 år - \d+\s?kr$/u.test(rows[start + 5] ?? "") ||
      !/^Barn över 11 år och vuxna - \d+\s?kr$/u.test(rows[start + 6] ?? "")) return {};
  const windows = raw.map(row => clockRanges(row)?.[0]);
  if (windows.some((value, i) => !value || i > 0 && windows[i - 1].start >= value.start)) return {};
  const intervals = windows.map(value => ({ ...value, restricted: true, publicBookable: true }));
  const exceptions = [];
  // The catalogue represents overlapping booking choices as exact-date groups.
  // Give both dates the same programme identity so the detail view groups them.
  const groups = ["2027-01-04", end].filter(date => date >= today).map(date => {
    const group = { ...makeGroup({ label: "Jullovsspa", kind: "swim" }, emptyWeek(), source),
      validFrom: date, validTo: date, bookingSlots: true };
    group.notes.push("Bokningsalternativ från 4 år. Se bokningen för lediga platser.");
    addOverride(exceptions, group, date, intervals);
    return group;
  });
  return { groups, exceptions };
}
