import { normal } from "./stockholm.mjs";
import { clockRanges, makeGroup } from "./swedish-timetable.mjs";

export const grasgardsBastuUrl = "https://sites.google.com/site/graesgaardsbastu";
export const grasgardsGuestUrl = grasgardsBastuUrl + "/medlem-badavgift-staed";
const id = "grasgards-bastu";
const guestAccess = "Icke-medlemmar får besöka bastun en gång per år. Fler besök kräver medlemskap.";
const guestLink = { title: "Gästbesök och badavgift", url: grasgardsGuestUrl };
const texts = ($, selector) => $(selector).toArray().map(node => normal($(node).text()));
const isExact = ($, url) => $("head meta[property='og:url']").attr("content") === url;
const audiences = ["Damer", "Herrar"];

export function grasgardsBastuHours($, venue, source, _today, guest, previous) {
  if (venue.id !== id || source.url !== grasgardsBastuUrl || venue.hoursCalendarUrl !== grasgardsGuestUrl ||
      !isExact($, source.url) || !texts($, "section h1").includes("Välkommen till Ölands äldsta badhus.")) {
    throw new Error("Unrecognized Gräsgårds bastu page");
  }
  const options = $("section").filter((_, node) =>
    $(node).find("h3").toArray().some(heading => normal($(heading).text()) === "Öppettider"));
  const blank = { hoursSource: { url: source.url, checkedAt: "" }, hours: [], visit: { notes: [], links: [guestLink] } };
  if (options.length !== 1) return blank;
  const parsed = audiences.map(audience => options.find("p").toArray().map(node => normal($(node).text()))
    .filter(text => text.startsWith(audience + ":")));
  if (parsed.some(lines => lines.length !== 1 ||
      !/^(?:Damer|Herrar): lördagar \d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2}$/u.test(lines[0]))) return blank;
  const spans = parsed.map(([line]) => clockRanges(line));
  if (spans.some(span => span?.length !== 1) || spans[0][0].end > spans[1][0].start) return blank;
  if (!guest) {
    // A temporary read error may retain only previously verified, unchanged public slots.
    const priorHours = previous?.hours.filter(group => group.source.url === source.url && group.kind === "entry" && group.facilityOnly);
    if (previous?.id === id && priorHours?.length === 2 && previous.visit?.notes.includes(guestAccess) &&
        priorHours.every((group, i) => group.label === "Bastu – " + audiences[i].toLocaleLowerCase("sv") &&
          JSON.stringify(group.week[5]) === JSON.stringify(spans[i]))) {
      return { hoursSource: previous.sources.hours, hours: priorHours, visit: previous.visit };
    }
    return blank;
  }
  if (!isExact(guest, grasgardsGuestUrl) ||
      !texts(guest, "section h1").includes("Medlemskap, badavgifter & städning") ||
      !texts(guest, "section p").some(text =>
        /Tillfälliga gäster betalar \d+ kr för ett bastubad och behöver inte betala medlemsavgift om besöket begränsas till ett bastubad per år [(]fler besök kräver medlemskap[)][.]/iu.test(text))) return blank;

  // The exact session doors are verified sauna admission, not swimming or a pooled window.
  const groups = audiences.map((audience, i) => {
    const week = Array.from({ length: 7 }, (_, day) => day === 5 ? spans[i] : []);
    return { ...makeGroup({ label: "Bastu – " + audience.toLocaleLowerCase("sv"), kind: "entry" }, week, source),
      facilityOnly: true };
  });
  return { hours: groups, visit: { notes: [guestAccess], links: [guestLink] } };
}
