import { normal } from "./stockholm.mjs";

// Hotel Tylösand, The Spa (tylosand.se/spa-traning/spa/om-the-spa).
// The spa's published opening hours ("ÖPPET ALLA DAGAR / ÖPPETTIDER") are
// Monday–Thursday and Sunday 6–21 and Friday–Saturday 6–23, with last
// admission ("entré till klockan") one hour before closing. Last admission is
// kept as a separate entry group, following parseForshallen. The day-spa
// package windows on the dagspa page (and the evening-spa packages) are
// products inside these hours, not the spa's opening hours; day spa cannot be
// booked during school holidays or the summer season, which the seed records
// in the visit notes.
function textLines($, selector) {
  return $(selector).toArray().flatMap(element => {
    const copy = $(element).clone();
    copy.find("br").replaceWith("\n");
    copy.find("p,li,h2,h3").each((_, child) => { $(child).prepend("\n"); $(child).append("\n"); });
    return copy.text().split("\n").map(normal).filter(Boolean);
  });
}

const hoursLine = /^Måndag-torsdag och söndag klockan (\d{1,2})-(\d{1,2}) \(entré till klockan (\d{1,2})\)\.?$/iu;
const weekendLine = /^Fredag-lördag klockan (\d{1,2})-(\d{1,2}) \(entré till klockan (\d{1,2})\)\.?$/iu;

export function parseTylosandSpa($, venue, source) {
  const rows = textLines($, $("body"));
  const ordinary = rows.find(row => hoursLine.test(row))?.match(hoursLine);
  const weekend = rows.find(row => weekendLine.test(row))?.match(weekendLine);
  if (!ordinary || !weekend) throw new Error("Missing Hotel Tylösand spa opening hours");
  const swim = Array.from({ length: 7 }, () => []);
  const entry = Array.from({ length: 7 }, () => []);
  const apply = (days, [open, close, lastEntry]) => {
    for (const day of days) {
      swim[day] = [{ start: Number(open) * 60, end: Number(close) * 60 }];
      entry[day] = [{ start: Number(open) * 60, end: Number(lastEntry) * 60 }];
    }
  };
  apply([0, 1, 2, 3, 6], ordinary.slice(1));
  apply([4, 5], weekend.slice(1));
  const spec = venue.groups[0];
  return { hours: [
    { label: "Insläpp", kind: "entry", week: entry, source, notes: [] },
    { label: spec.label, kind: spec.kind, week: swim, source, notes: [] },
  ] };
}
