import { normal } from "./stockholm.mjs";

// Ellery Beach House, Coco Beach Club (ellerybeachhouse.com/beach-club/).
// The Indoor Pool is the year-round swim programme. Its precise hours are in
// the beach-club FAQ: Sunday–Thursday 08.00–23.00 and Friday–Saturday
// 08.00–00.00 (to midnight). clockRanges cannot express a 00:00 end, so this
// parser maps a 00:00 end to 24:00 explicitly. The other pools (Pink Roof,
// Courtyard, outdoor pool, havsbastu) have their own hours on the same page
// and are not wired as separate programmes.
function textLines($, selector) {
  return $(selector).toArray().flatMap(element => {
    const copy = $(element).clone();
    copy.find("br").replaceWith("\n");
    copy.find("p,li,h2,h3").each((_, child) => { $(child).prepend("\n"); $(child).append("\n"); });
    return copy.text().split("\n").map(normal).filter(Boolean);
  });
}

const dayRange = /^(Söndag–torsdag|Fredag–lördag):\s*(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/u;

export function parseElleryBeachHouse($, venue, source) {
  const rows = textLines($, $("body"));
  // "Indoor Pool" appears twice: once in the pool list (with a single
  // "Alla dagar" line) and once in the FAQ (with the precise Sunday–Thursday /
  // Friday–Saturday split). Use the FAQ occurrence.
  const ranges = rows.flatMap((row, index) => row === "Indoor Pool"
    ? rows.slice(index + 1, index + 4).map(next => next.match(dayRange)).filter(Boolean) : []);
  if (ranges.length !== 2) throw new Error("Missing Ellery Beach House Indoor Pool hours");
  const week = Array.from({ length: 7 }, () => []);
  for (const [, days, startHour, startMinute, endHour, endMinute] of ranges) {
    const start = Number(startHour) * 60 + Number(startMinute);
    let end = Number(endHour) * 60 + Number(endMinute);
    if (end === 0) end = 1440;
    if (!(start < end && end <= 1440)) throw new Error("Invalid Ellery Beach House pool hours");
    const covered = days === "Söndag–torsdag" ? [6, 0, 1, 2, 3] : [4, 5];
    for (const day of covered) week[day] = [{ start, end }];
  }
  if (week.some(day => !day.length)) throw new Error("Incomplete Ellery Beach House pool hours");
  const spec = venue.groups[0];
  return { hours: [{ label: spec.label, kind: spec.kind, week, source, notes: [] }] };
}
