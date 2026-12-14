import { bookingHidden, clockRanges, lines } from "./swedish-timetable.mjs";

const url = "https://www.elite.se/vana-spa/kiruna/vana-spa-i-kiruna/";
const range = /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u;
const dayNames = [/^Måndag\s*[-–]\s*fredag$/iu, /^Lördag\s*[-–]\s*söndag$/iu];
const time = minute => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

export function kirunaDaySpa($, venue, source, group) {
  if (venue.id !== "vana-spa-kiruna") return;
  const visible = ($, selector) => $(selector).filter((_, node) => !$(node).closest(bookingHidden).length);
  const titles = visible($, '#spaSectionFour .editorial-card > .inner > h4').filter((_, node) =>
    /^Slottider 2\s*[-–]\s*2,5 h$/iu.test(lines($, $(node)).join(" ")));
  const booking = visible($, "main button").filter((_, node) => lines($, $(node)).join(" ") === "Boka spaentré");
  if (source.url !== url || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url ||
    !venue.reservationOnly || titles.length !== 1 || booking.length !== 1) throw Error("Missing Vana Spa Kiruna booking timetable");
  const weekdays = titles.next("p"), weekend = weekdays.next("p"), age = weekend.next("p");
  if (lines($, age).join(" ") !== "Åldersgräns från 16 år i sällskap av vuxen." ||
    [weekdays, weekend, age].some(section => section.length !== 1 || section.closest(bookingHidden).length)) {
    throw Error("Missing Vana Spa Kiruna regular admission scope");
  }
  const choices = [weekdays, weekend].map((section, index) => {
    const [label, clocks, unexpected] = lines($, section);
    const slots = clocks?.split(/\s*\|\s*/u) ?? [];
    if (!dayNames[index].test(label ?? "") || unexpected || slots.length !== (index === 0 ? 3 : 5) ||
      !slots.every(slot => range.test(slot))) throw Error("Invalid Vana Spa Kiruna advertised slot rows");
    const limits = group.week[index === 0 ? 0 : 5];
    const intervals = slots.map(slot => clockRanges(slot)?.[0]);
    if (!intervals.every((slot, i) => slot && [120, 150].includes(slot.end - slot.start) &&
      (i === 0 || slot.start >= intervals[i - 1].end) && limits?.some(window => slot.start >= window.start && slot.end <= window.end))) {
      throw Error("Vana Spa Kiruna slot does not match the published spa day");
    }
    return intervals.map(slot => ({ ...slot, restricted: true, publicBookable: true }));
  });
  const familyTitle = age.next("h4");
  const family = lines($, familyTitle.next("p")).join(" ").match(/^Lördag\s*[-–]\s*söndag:\s*(.+)$/iu)?.[1];
  if (lines($, familyTitle).join(" ") !== "Barnspa" || !range.test(family ?? "") || familyTitle.closest(bookingHidden).length ||
    familyTitle.next("p").closest(bookingHidden).length) throw Error("Missing separate Vana Spa Kiruna family conditions");
  const [{ start, end }] = clockRanges(family);
  return { ...group, week: [choices[0], choices[0], choices[0], choices[0], choices[0], choices[1], choices[1]],
    weeklyBookingSlots: true, notes: [`Barnspa bokas separat lördag och söndag ${time(start)}–${time(end)}.`] };
}
