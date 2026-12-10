import { normal, parseWeek } from "./stockholm.mjs";

// Loka Brunn, Vattensalongen (lokabrunn.se/vart-spa/).
// The published reception hours are not the swim hours: the page states that
// the pool area closes 30 minutes before the spa reception, so every swim
// window ends 30 minutes before the published reception closing time.
function textLines($, selector) {
  return $(selector).toArray().flatMap(element => {
    const copy = $(element).clone();
    copy.find("br").replaceWith("\n");
    copy.find("p,li,h2,h3").each((_, child) => { $(child).prepend("\n"); $(child).append("\n"); });
    return copy.text().split("\n").map(normal).filter(Boolean);
  });
}

const receptionRow = /^(?:måndag|tisdag\s*[–-]\s*torsdag|fredag\s*[–-]\s*lördag|söndag)\s+\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2}$/iu;

export function parseLokaBrunn($, venue, source) {
  const rows = textLines($, $("body"));
  if (!rows.some(row => /poolområdet stängs 30 minuter innan spareceptionen/iu.test(row))) {
    throw new Error("Missing Loka Brunn pool closing note");
  }
  const published = rows.filter(row => receptionRow.test(row));
  if (published.length !== 4) throw new Error("Missing Loka Brunn public swimming hours");
  const week = parseWeek(published);
  if (week.some(day => day === null) || !week.some(day => day.length)) {
    throw new Error("Missing Loka Brunn public swimming hours");
  }
  const spec = venue.groups[0];
  return { hours: [{ label: spec.label, kind: spec.kind,
    week: week.map(day => (day ?? []).map(window => ({ ...window, end: window.end - 30 }))), source, notes: [] }] };
}
