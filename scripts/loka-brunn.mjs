import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, lines } from "./swedish-timetable.mjs";

const sourceUrl = "https://lokabrunn.se/allman-gastinformation/";
const rowsByDay = [
  [/^måndag\s/iu, [0]],
  [/^tisdag\s*[-–]\s*torsdag\s/iu, [1, 2, 3]],
  [/^fredagar?\s*[-–]\s*lördagar?\s/iu, [4, 5]],
  [/^söndagar?\s/iu, [6]],
];
const close = /^\(poolområdet stängs 30 minuter innan spareceptionen\)[.]?$/iu;
const clocks = /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u;

// The lounge and the spa reception publish different clocks. Use only the
// reception block, then subtract the published pool cutoff once. Visitor
// admission still depends on the package or session they have booked.
export function parseLokaBrunn($, venue, source, today) {
  const canonicals = $("link[rel=canonical]");
  if (source.url !== sourceUrl || canonicals.length !== 1 || canonicals.attr("href") !== sourceUrl) {
    throw new Error("Wrong Loka Brunn spa reception source");
  }
  const header = $("article p").filter((_, node) => /^Spareceptionens öppettider:$/iu.test(normal($(node).text())));
  const block = header.next("p");
  if (header.length !== 1 || block.length !== 1 ||
      !/^Vattensalongen$/iu.test(normal(header.prevAll("h2").first().text()))) {
    throw new Error("Missing Loka Brunn spa reception block");
  }
  const copy = block.clone();
  copy.find("br").replaceWith("\n");
  const rows = copy.text().split("\n").map(normal).filter(Boolean);
  if (rows.filter(row => close.test(row)).length !== 1) throw new Error("Missing Loka Brunn pool closing note");
  if (rows.length !== 5) throw new Error("Missing Loka Brunn pool hours");
  const week = Array.from({length: 7}, () => []);
  for (const [prefix, days] of rowsByDay) {
    const matches = rows.filter(row => prefix.test(row));
    const clock = matches.length === 1 && matches[0].replace(prefix, "");
    const range = clock && clocks.test(clock) && clockRanges(clock);
    if (!range || range.length !== 1 || range[0].start >= range[0].end - 30) {
      throw new Error("Missing or conflicting Loka Brunn spa reception hours");
    }
    const {start, end} = range[0];
    for (const day of days) week[day] = [{start, end:end - 30}];
  }
  const spec = venue.groups[0];
  const group = { label: spec.label, kind: spec.kind, week, source, notes: [] };
  const holiday = $("article h5").filter((_, node) => !$(node).closest(bookingHidden).length &&
    normal($(node).text()) === "Spa – Vattensalongen");
  if (today < "2026-12-01" || today > "2027-01-07" || !holiday.length) return { hours: [group] };
  const listed = holiday.next("ul").clone().find(bookingHidden).remove().end();
  if (holiday.length !== 1 || $('meta[property="article:modified_time"]').attr("content")?.slice(0, 10) !== "2026-12-18" ||
      !lines($, holiday.parent()).some(line => line.endsWith("Från och med den 8 januari återgår vi till våra ordinarie öppettider.")) ||
      lines($, listed).join("|") !== "22 december & 6 januari: Stängt.|27 december & 3 januari: Stänger kl. 16.00.|28 december & 4 januari: Öppnar kl. 12.00.") {
    throw Error("Unverified Loka Brunn holiday hours");
  }
  const limits = [
    ["2026-12-22", "2027-01-06", { intervals: [] }],
    ["2026-12-27", "2027-01-03", { cap: 960 }],
    ["2026-12-28", "2027-01-04", { floor: 720 }],
  ];
  // The holiday times already describe the spa, not reception. In
  // particular do not subtract the reception lead a second time.
  const exceptions = limits.flatMap(([a, b, rule]) => [a, b].map(date => ({
    from: date, to: date, label: spec.label, kind: spec.kind, ...rule,
  })));
  return { hours: [group], exceptions };
}
