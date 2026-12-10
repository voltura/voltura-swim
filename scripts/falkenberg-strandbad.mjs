import { normal } from "./stockholm.mjs";

// Falkenberg Strandbad, Retreat Club (strandbaden.se/pool-club-spa/).
// The club is open 09:00–00:00 daily, i.e. to midnight. clockRanges cannot
// express a 00:00 end (it reads as 0 minutes), so this parser maps a 00:00
// end to 24:00 explicitly. Access varies by booked package and the club is
// only open to day guests through a booked day spa; the seed keeps
// reservationOnly for that.
function textLines($, selector) {
  return $(selector).toArray().flatMap(element => {
    const copy = $(element).clone();
    copy.find("br").replaceWith("\n");
    copy.find("p,li,h2,h3").each((_, child) => { $(child).prepend("\n"); $(child).append("\n"); });
    return copy.text().split("\n").map(normal).filter(Boolean);
  });
}

const opening = /^Öppettider:\s*(?:kl\.\s*)?(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/iu;

export function parseFalkenbergStrandbad($, venue, source) {
  const line = textLines($, $("body")).find(row => opening.test(row));
  if (!line) throw new Error("Missing Falkenberg Strandbad Retreat Club opening hours");
  const [, startHour, startMinute, endHour, endMinute] = line.match(opening);
  const start = Number(startHour) * 60 + Number(startMinute);
  let end = Number(endHour) * 60 + Number(endMinute);
  if (end === 0) end = 1440;
  if (!(start < end && end <= 1440)) throw new Error("Invalid Falkenberg Strandbad opening hours: " + line);
  const spec = venue.groups[0];
  const week = Array.from({ length: 7 }, () => [{ start, end }]);
  return { hours: [{ label: spec.label, kind: spec.kind, week, source, notes: [] }] };
}
