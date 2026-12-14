import { addDays } from "../src/availability.ts";
import { addOverride, bookingHidden, clockRanges, emptyWeek, lines, makeGroup } from "./swedish-timetable.mjs";

const hoursUrl = "https://www.hotelskansen.com/spa/oppettider-spa/";
const admissionUrl = "https://www.hotelskansen.com/spa/dagspa/";
const title = "Öppettider relaxavdelning Hotel Skansen Öland";
const holidayTitle = "Avvikande öppettider jul & nyår";
const editionDate = "2026-12-03";
const finalHoliday = "2027-01-10";
const clock = "\\d{1,2}[.]\\d{2}\\s*[-–]\\s*\\d{1,2}[.]\\d{2}";
function matchClock(text, label) {
  const match = text?.match(new RegExp(`^${label} (${clock})$`, "u"));
  const ranges = match && clockRanges(match[1]);
  if (ranges?.length !== 1) throw Error("Missing scoped Skansen Öland clock: " + label);
  return ranges;
}
const visible = ($, selector) => $(selector).filter((_, node) => !$(node).closest(bookingHidden).length);
const canonical = ($, url) => $ && $('link[rel="canonical"]').length === 1 && $('link[rel="canonical"]').attr("href") === url;

function faqAnswer($, question) {
  const button = visible($, ".faq-content .accordion-item > h2 > button.accordion-trigger").filter((_, node) =>
    lines($, $(node)).join(" ") === question);
  if (button.length !== 1) throw Error("Missing Skansen Öland FAQ question");
  const panel = button.parent().next('.accordion-panel[role="region"]');
  if (panel.length !== 1 || panel.attr("id") !== button.attr("aria-controls") ||
    panel.attr("aria-labelledby") !== button.attr("id")) throw Error("Missing Skansen Öland public FAQ answer");
  return panel.children('[itemprop="text"]');
}

export function parseSkansenOlandRelax($, venue, source, today, admission, previous) {
  if (venue.id !== "farjestaden-hotel-skansen-spa" || source.url !== hoursUrl || !canonical($, hoursUrl) || !canonical(admission, admissionUrl) ||
    lines($, visible($, "div.text > h2")).filter(text => text === title).length !== 1 ||
    !lines(admission, faqAnswer(admission, "Vad är dagspa?").children("p")).some(text =>
      text.includes("utan att behöva boka övernattning")) ||
    !lines(admission, faqAnswer(admission, "Behöver jag boka dagspa i förväg, eller kan jag komma spontant?").children("p")).some(text =>
      text.startsWith("Vi rekommenderar att du bokar ditt dagspabesök i förväg")) ||
    faqAnswer(admission, "Vilka tider är dagspaet öppet?").find(`a[href="${hoursUrl}"]`).length !== 1) {
    throw Error("Missing Hotel Skansen Öland public day-spa evidence");
  }
  const regular = visible($, "div.text > p:has(> strong)").filter((_, node) =>
    lines($, $(node)).at(0) === "Öppettider för relax");
  const regularRows = lines($, regular);
  if (regular.length !== 1 || regularRows.length !== 3) throw Error("Ambiguous Hotel Skansen Öland weekly timetable");
  const a = matchClock(regularRows[1], "Söndag [-–] tisdag:");
  const b = matchClock(regularRows[2], "Onsdag [-–] lördag:");
  const spa = makeGroup(venue.groups[0], [a, a, b, b, b, b, a], source);
  // A paid visit can be reserved but the operator does not promise public walk-in access.
  // Leave the entry gate unknown instead of calling prebooking mandatory or inventing a cutoff.
  const gate = makeGroup({ label: "Insläpp till relaxavdelningen", kind: "entry" }, emptyWeek(), { ...source, url: admissionUrl });
  const exceptions = [];
  const holiday = visible($, "div.text > p:has(> span > strong)").filter((_, node) => lines($, $(node)).at(0) === holidayTitle);
  const published = $('meta[property="article:modified_time"]').attr("content");
  const edition = published?.startsWith("2026-12-03T");
  if (holiday.length > 1 || (!edition && holiday.length)) throw Error("Unreviewed Skansen Öland holiday edition");
  if (today >= editionDate && today <= finalHoliday && (edition || previous?.exceptions.some(row => row.from >= today))) {
    if (holiday.length !== 1) throw Error("Withdrawn Skansen Öland holiday timetable");
    const scopes = [holiday, holiday.next("p"), holiday.next("p").next("p")];
    if (scopes.some(p => p.length !== 1 || p.closest(bookingHidden).length)) throw Error("Missing Skansen Öland holiday week");
    const weeks = scopes.map(p => lines($, p));
    weeks[0].shift();
    for (const [i, [label, from]] of [["V. 52", "2026-12-21"], ["V. 53", "2026-12-28"], ["V. 1", "2027-01-04"]].entries()) {
      const [header, relax, treatment, special, treatmentSpecial] = weeks[i];
      if (header !== label || weeks[i].length !== [4, 5, 3][i] || !treatment?.startsWith("Behandlingar alla dagar ") ||
        (i === 0 && special !== "Julafton STÄNGT") || (i === 1 && !treatmentSpecial?.startsWith("Nyårsafton behandlingar "))) {
        throw Error("Incomplete Skansen Öland holiday week " + label);
      }
      const general = matchClock(relax, "Relaxen öppen alla dagar");
      const newYearsEve = i === 1 && matchClock(special, "Nyårsafton relaxen öppen");
      for (let offset = 0; offset < 7; offset++) {
        const date = addDays(from, offset);
        if (date >= today) addOverride(exceptions, spa, date,
          date === "2026-12-24" ? [] : date === "2026-12-31" ? newYearsEve : general);
      }
    }
  }
  return { hours: [spa, gate], exceptions, reservationOnly: false, entryHoursMayBeUnknown: true };
}
