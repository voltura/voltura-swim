import { normal } from "./stockholm.mjs";

// Åkersberg, Andrum (akersberg.se/andrum/).
// The spa hours are published as two parallel Elementor columns: one with the
// weekday names (Måndag..Söndag) and one with the matching bare hour ranges
// (12-19, 09-19, ...). The pairing is positional, so the columns are zipped.
function columnLines($, selector) {
  const node = $(selector);
  if (!node.length) return [];
  const copy = node.clone();
  copy.find("br").replaceWith("\n");
  return copy.text().split("\n").map(normal).filter(Boolean);
}

const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const bareRange = /^(\d{1,2})(?::(\d{2}))?\s*[-–]\s*(\d{1,2})(?::(\d{2}))?$/u;

export function parseAkersbergSpa($, venue, source) {
  const days = columnLines($, '[data-id="dc5bcbe"] p');
  const times = columnLines($, '[data-id="972ba86"] p');
  if (days.length !== 7 || times.length !== 7
    || days.some((day, index) => day.toLowerCase() !== weekdays[index])) {
    throw new Error("Missing Åkersberg Andrum spa timetable");
  }
  const week = times.map(text => {
    const match = bareRange.exec(text);
    if (!match) throw new Error("Invalid Åkersberg Andrum spa hours: " + text);
    const start = Number(match[1]) * 60 + Number(match[2] ?? 0);
    const end = Number(match[3]) * 60 + Number(match[4] ?? 0);
    if (!(start < end && end <= 1440)) throw new Error("Invalid Åkersberg Andrum spa hours: " + text);
    return [{ start, end }];
  });
  const spec = venue.groups[0];
  return { hours: [{ label: spec.label, kind: spec.kind, week, source, notes: [] }] };
}
