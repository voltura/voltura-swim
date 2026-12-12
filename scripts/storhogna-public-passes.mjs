import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, lines, makeGroup, weekdays } from "./swedish-timetable.mjs";

const url = "https://storhogna.se/att-gora/spa-och-pool/";
const booking = "https://book.storhogna.se/se/standalone-extras";
const pool = { label: "Bad & bastu", kind: "swim", poolKind: "leisure" };
const hour = "\\d{2}[.]\\d{2}";
const pass = new RegExp("^(" + hour + "[-–]" + hour + ") \\d+ kr (?:\\d+ kr|–)$", "u");

export function parseStorhognaSwim($, venue, source) {
  const canon = $("link[rel=canonical]");
  if (source.url !== url || canon.length !== 1 || canon.attr("href") !== url ||
      normal($("main h1").text()) !== "Spa & Pool" || venue.reservationOnly !== true) {
    throw new Error("Unrecognized Storhogna public pool page");
  }
  const link = 'a[href="' + booking + '"]';
  const region = $('main .media-and-text__content-container:has(> .media-and-text__text > h2:contains("Ordinarie öppettider"))')
    .filter((_, node) => !$(node).closest(bookingHidden).length &&
      $(node).find("> .media-and-text__buttons " + link).toArray().some(element =>
        normal($(element).text()) === "Boka bad & bastu (ej boende gäster)"));
  const admission = $("main .post-slider__first " + link).toArray().filter(node =>
    !$(node).closest(bookingHidden).length && normal($(node).text()) === "Förbokning för externa gäster");
  if (region.length !== 1 || admission.length !== 1) throw new Error("Missing Storhogna public booking policy");
  const area = region.children(".media-and-text__text").clone();
  area.find(bookingHidden).remove();
  const rows = lines($, area);
  const external = /^Alla dagar (\d{2}[.]\d{2}[-–]\d{2}[.]\d{2}) \(externa gäster\)$/u;
  const envelope = rows.map(row => row.match(external)).filter(Boolean);
  const titles = rows.map((row, i) => row === "Priser & badtider (ej boende gäster)" ? i : -1).filter(i => i >= 0);
  if (envelope.length !== 1 || titles.length !== 1 || rows[titles[0] + 1] !== "Tid Pris vuxen Pris barn 4-12 år") {
    throw new Error("Missing distinct Storhogna non-hotel timetable");
  }
  const offset = titles[0] + 2;
  const blocks = rows.slice(offset, offset + 5).map(row => row.match(pass));
  if (blocks.length !== 5 || blocks.some(match => !match) || pass.test(rows[offset + 5] ?? "")) {
    throw new Error("Incomplete Storhogna published pool passes");
  }
  const clocks = blocks.map(match => clockRanges(match[1])[0]);
  const [whole] = clockRanges(envelope[0][1]);
  if (clocks[0].start !== whole.start || clocks.at(-1).end !== whole.end ||
      clocks.some((item, index) => item.end - item.start !== 120 || index > 0 && item.start !== clocks[index - 1].end) ||
      !blocks.at(-1)[0].endsWith(" –") ||
      !rows.some(row => row === "Tyst & Lugnt vatten mellan 07.00-09.00 och 18.00-21.00") ||
      clocks.at(-1).start !== 1080) {
    throw new Error("Conflicting Storhogna pool passes or evening age boundary");
  }
  const intervals = clocks.map((item, i) => ({ ...item, restricted: true, publicBookable: true,
    ...(i === clocks.length - 1 && { note: "Kvällsbad med åldersgräns, se bokningen." }) }));
  return { hours: [makeGroup(pool, weekdays.map(() => intervals), source)] };
}
