import { normal } from "./stockholm.mjs";
import { clockRanges, emptyWeek, lines } from "./swedish-timetable.mjs";
import { weekday } from "../src/availability.ts";

const id = "vana-spa-skelleftea";
const url = "https://www.elite.se/vana-spa/skelleftea/vana-spa-skelleftea/";
const midnightLabel = "Midnight Spa";
const midnightDates = ["2026-12-25","2026-12-26","2027-01-01","2027-01-02"];
const holidayAdmissionDates = ["2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
const asBooking = interval => ({ ...interval, restricted: true, publicBookable: true });
const selectVisible = ($, list) => list.filter((_,el)=>!$(el).closest("[hidden],[aria-hidden='true'],[inert]").length);
const heading = ($, list, title) => selectVisible($,list).filter((_,el)=>normal($(el).text())===title);

export function skellefteaDaySpa($, venue, source, today, previous, group, exceptions) {
  if (venue.id !== id) return undefined;
  if (source.url !== url || $("link[rel=canonical]").attr("href") !== url ||
      normal($("main h1").text()) !== "Vana Spa i Skellefteå") {
    throw new Error("Unrecognized Skellefteå day-spa venue page");
  }
  const part = $("#spaSectionFour .accordion-block__text");
  const scope = heading($, part.children("h4"), "Bokningsbara slottider (2,5 timmar)");
  const product = $(".spa-service-block[id='123976']");
  const accessible = lines($, part).includes("Du behöver inte vara gäst på hotellet för att besöka oss.");
  const clockList = scope.length === 1 && lines($, scope.next("p"));
  const slots = clockList?.length && clockList.map(clock => {
    const parsed = clockRanges(clock);
    return parsed?.length === 1 ? parsed[0] : undefined;
  });
  if (!venue.reservationOnly || !accessible || product.length !== 1 ||
      !lines($,product).includes("Spa-entré") || slots?.length !== 5 ||
      !slots.every((slot,i)=>slot && slot.end-slot.start===150 && (!i||slots[i-1].end<=slot.start))) {
    // Don't silently replace confirmed session evidence with building hours.
    if (previous?.hours?.some(h=>h.facilityOnly && h.week.flat().some(i=>i?.publicBookable))) {
      throw new Error("Missing previously verified Skellefteå day-spa slot programme");
    }
    throw new Error("Missing Skellefteå visitor booking proof");
  }
  const offer = { ...group, facilityOnly: true, week: group.week.map(day => {
    if (!day?.length) return day;
    const published = slots.filter(slot => day.some(h => h.start <= slot.start && h.end >= slot.end)).map(asBooking);
    return published.length ? published : null;
  }) };
  const festival = heading($, part.children("h3"), "Midnight Spa – extra öppet i mellandagarna");
  const midnight = festival.length === 1 ? lines($, festival.nextUntil("h3")) : [];
  const exact = midnight?.includes("Njut av vinterkvällar under stjärnornas sken hos oss. Vi har extra öppet 21.30-00.00 på utvalda datum.") &&
    midnight.includes("Fredagar 25 december, 1 januari") && midnight.includes("Lördagar 26 december, 2 januari") &&
    midnight.includes("Begränsat antal platser – boka i tid.");
  const valid = date => date >= today && today >= "2026-12-01" && today <= midnightDates.at(-1);
  const old = previous?.hours?.filter(h=>h.label===midnightLabel&&valid(h.validFrom))??[];
  const hours = [offer];
  if (exact) {
    for(const date of midnightDates.filter(valid)) {
      const week = emptyWeek();
      week[weekday(date)] = [asBooking({ start:1290, end:1440 })];
      hours.push({ label:midnightLabel,kind:"swim",facilityOnly:true,bookingSlots:true,
        validFrom:date,validTo:date,week,notes:[],source });
    }
  } else if (old.length) throw new Error("Missing previously verified Skellefteå Midnight Spa dates");
  const normalHours = heading($, part.children("h3"), "Öppettider");
  const holidayLine = "25-26 /12 samt 31/12-1/1 är entrépriset 550kr";
  const ordinary = normalHours.length === 1 ? normalHours.next("p") : $();
  const strong = ordinary.find("strong em");
  const notes = selectVisible($, strong).toArray().map(el => normal($(el).text()));
  // The offer is in the ordinary hours paragraph, not the separate Midnight
  // Spa sessions or the January promotional package.
  const verifiedTariff = exact && notes.includes("Under julen har vi avvikande öppettider och priser.") &&
    notes.includes("Julafton 24 dec -stängt") && notes.includes(holidayLine);
  const notices = verifiedTariff ? holidayAdmissionDates.filter(valid).map(date => ({
    from: date, to: date, url, text: "Ordinarie spaentré kostar 550 kr per person denna dag.",
  })) : [];
  return { hours, exceptions, notices, datedOnly: true };
}
