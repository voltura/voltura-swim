import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, lines } from "./swedish-timetable.mjs";

const id = "vana-spa-borlange";
const url = "https://www.elite.se/vana-spa/borlange/vana-spa-borlange/";
const clock = "\\d{1,2}[.:]\\d{2}\\s*[-–]\\s*\\d{1,2}[.:]\\d{2}";
const list = new RegExp(`^${clock}(?:(?:,\\s*|\\s+och\\s+)${clock})+$`, "u");

export function borlangeDaySpa($, venue, source, group) {
  if (venue.id !== id) return undefined;
  const canonical = $('link[rel="canonical"]');
  const title = $("main h1");
  const booking = $("#button-78268-top-cta");
  const adultHeading = "Spatider med 18-årsgräns";
  const familyHeading = "Spatider för både barn & vuxna";
  const part = $("#spaSectionFour .accordion-block__text").filter((_, node) =>
    $(node).children("h5").toArray().some(el => normal($(el).text()) === adultHeading));
  if (source.url !== url || canonical.length !== 1 || canonical.attr("href") !== url ||
      title.length !== 1 || normal(title.text()) !== "Vana Spa i Borlänge" ||
      !venue.reservationOnly || booking.length !== 1 || booking.closest(bookingHidden).length ||
      normal(booking.text()) !== "Boka dagsspa" || part.length !== 1) {
    throw new Error("Missing verified Borlänge day-spa venue or day access");
  }
  const read = (label, slots, hasWeek) => {
    const heading = part.children("h5").filter((_, el) => normal($(el).text()) === label);
    const paragraph = heading.next("p");
    const rows = lines($, paragraph);
    const slotText = rows.at(-1)?.replace(/^Slottider:\s*/u, "");
    if (heading.length !== 1 || paragraph.length !== 1 || heading.closest(bookingHidden).length ||
        paragraph.closest(bookingHidden).length || rows.length !== (hasWeek ? 2 : 1) ||
        (hasWeek && !new RegExp(`^Måndag[–-]söndag:\\s*${clock}$`, "u").test(rows[0])) ||
        !rows.at(-1)?.startsWith("Slottider:") || !list.test(slotText ?? "")) {
      throw new Error("Missing Borlänge slot block: " + label);
    }
    const parsed = clockRanges(slotText);
    if (parsed?.length !== slots || parsed.some((interval, i) => i && parsed[i - 1].end > interval.start)) {
      throw new Error("Invalid Borlänge slot list: " + label);
    }
    const window = hasWeek && clockRanges(rows[0])[0];
    if (window && parsed.some(interval => interval.start < window.start || interval.end > window.end)) {
      throw new Error("Borlänge family slot outside published family window");
    }
    return parsed;
  };
  const slots = [...read(adultHeading, 2, false), ...read(familyHeading, 4, true)]
    .sort((a, b) => a.start - b.start);
  if (slots.some((interval, i) => i && slots[i - 1].end > interval.start) ||
      !group.week.every(day => day?.length && slots.every(slot =>
        day.some(window => window.start <= slot.start && window.end >= slot.end)))) {
    throw new Error("Borlänge slots overlap or fall outside the spa opening hours");
  }
  return {
    ...group, facilityOnly: true, weeklyBookingSlots: true,
    week: group.week.map(() => slots.map(interval => ({ ...interval, restricted: true, publicBookable: true }))),
  };
}
