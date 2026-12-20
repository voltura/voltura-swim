import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { bookingHidden, clockRanges, dateOf, emptyWeek, lines, makeGroup, weekdays } from "./swedish-timetable.mjs";

export const aquaFamilyPolicy = "https://aquabarn.se/oppetbad/";
export const aquaFamilyBooking = "https://boka.aquabarn.se/bokning/aktivitetstyper/1";
const names = ["Vattenkompaniet VA - Aquabassängen, varmbassäng", "Vattenkompaniet VK - Kupolbassängen, varmbassäng"];
const address = "Banehagsgatan 10, 414 51, Göteborg";
const bookingHost = "https://boka.aquabarn.se";

function guard(b) {
  if (!b) throw new Error("Unverified Vattenkompaniet public family booking page or row");
}
function one($, selection, text) {
  const block = $(selection);
  return block.length === 1 && normal(block.text()) === text;
}

export function parseAquaFamily($, venue, source, today, calendar) {
  const admission = lines($, $(".et_pb_text_inner"));
  guard(source.url === aquaFamilyPolicy && venue.id === "vattenkompaniet-goteborg" && venue.hoursCalendarUrl === aquaFamilyBooking &&
    venue.reservationOnly === true && !venue.memberSwimming && $("link[rel=canonical]").length === 1 &&
    $("link[rel=canonical]").attr("href") === aquaFamilyPolicy && calendar &&
    admission.some(s => s.startsWith("Välkommen till Öppet Bad på Vattenkompaniet – med härlig badtid utanför simlektionerna")) &&
    admission.includes("Minst en vuxen per barn i vattnet krävs.") &&
    $("a[href]").toArray().some(x => !$(x).closest(bookingHidden).length && $(x).attr("href") === aquaFamilyBooking) &&
    one(calendar, ".container.text-center h1", "Välj bassäng") &&
    one(calendar, ".container.text-center h1 + p", "Öppet Bad"));

  const canonical = calendar("link[rel=canonical]");
  guard(!canonical.length || canonical.length === 1 && canonical.attr("href") === aquaFamilyBooking);
  const witnessed = new Set(), dates = new Map(), latest = addDays(today, 60);
  for (const cardNode of calendar(".card:has(> .card-header > h3)").toArray()) {
    const card = calendar(cardNode);
    const heading = card.children(".card-header").children("h3");
    const text = normal(heading.text());
    if (!names.includes(text)) continue;
    guard(!witnessed.has(text) && !card.closest(bookingHidden).length && heading.length === 1 &&
      one(calendar, card.children(".card-header").children("p"), address));
    witnessed.add(text);
    const list = card.children("ul[id=activities]");
    const rows = list.children("li");
    // The operator can list a full term for one pool. Validate the complete
    // edition but publish only the supported near-term window.
    guard(list.length === 1 && rows.length > 0 && rows.length <= 512);
    const seen = new Set();
    for (const row of rows.toArray()) {
      const rowNode = calendar(row);
      const head = rowNode.children('div[data-toggle=collapse][data-target^="#activity-id-"]');
      const target = head.attr("data-target");
      guard(head.length === 1 && !rowNode.closest(bookingHidden).length && /^#activity-id-\d{1,8}$/u.test(target ?? "") && !seen.has(target));
      seen.add(target);
      const datetime = head.children("div").first();
      const dateText = normal(datetime.children(".font-weight-bold").text());
      const clockText = normal(datetime.children(".font-size-sm").text());
      const date = /^\d{1,2} \p{L}+ 20\d{2}$/u.test(dateText) && dateOf(dateText, today);
      const time = clockText.match(/^(\p{L}+) (\d{2}:\d{2} *[-–] *\d{2}:\d{2})$/u);
      const interval = time && clockRanges(time[2])?.[0];
      guard(date && time && weekdays[weekday(date)] === time[1].toLocaleLowerCase("sv") &&
        interval && [30,45,60].includes(interval.end - interval.start));

      const detail = rowNode.children("div.collapse" + target).children(".js-collapse-outside");
      const data = detail.children("dl").children("dt,dd").map((_,x)=>normal(calendar(x).text())).get();
      const capacity = normal(head.find("span.badge").text());
      const alert = detail.children(".alert.alert-info");
      guard(detail.length === 1 && alert.length === 1 &&
        normal(alert.text()).startsWith("För att boka en aktivitet behöver du registrera dig som kund.") &&
        alert.find('a[href="' + bookingHost + '/bli-kund"]').length === 1 &&
        alert.find('a[href="' + bookingHost + '/logga-in"]').length === 1 &&
        /^\d{1,3} kvar$/u.test(capacity) && data.length === 6 && data[0] === "Platser kvar" && data[1] === capacity &&
        data[2] === "Pris (vuxen)" && data[4] === "Pris (barn)" &&
        /^\d{2,4} kr$/u.test(data[3]) && /^\d{2,4} kr$/u.test(data[5]) &&
        one(calendar, head.find('span[title=Pris]'), data[3].split(" ")[0] + "/" + data[5]));
      if (date < today || date > latest || capacity.startsWith("0 ")) continue;
      const byTime = dates.get(date) ?? new Map();
      byTime.set(interval.start + ":" + interval.end, { ...interval, restricted: true, publicBookable: true });
      dates.set(date, byTime);
    }
  }
  guard(witnessed.size === names.length);
  const hoursSource = { url: aquaFamilyBooking, checkedAt: source.checkedAt };
  return { datedOnly: true, hoursSource, hours: [...dates].sort(([a],[b])=>a.localeCompare(b)).map(([date, options]) => {
    const week = emptyWeek();
    week[weekday(date)] = [...options.values()].sort((a,b)=>a.start-b.start||a.end-b.end);
    return { ...makeGroup({ label:"Familjebad", kind:"swim" }, week, hoursSource),
      facilityOnly:true, bookingSlots:true, validFrom:date, validTo:date };
  }) };
}
