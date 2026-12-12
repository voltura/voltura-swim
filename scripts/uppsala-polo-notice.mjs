import { hoursFor } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { bookingHidden } from "./swedish-timetable.mjs";

const date = "2026-12-20";
const title = "Simning utan banlinor i 50-metersbassängen söndag 20 december";
const url = "https://www.uppsala.se/kultur-idrott-fritid/plats/simhallar-och-badhus/uppsala-simarena/arkiv-till-aktuellt/aktuelltposter/simning-utan-banlinor-i-50-metersbassangen-sondag-20-december/";
const label = "25-metersbanor i 50-metersbassängen";
const notice = { from: date, to: date, text: "Allmänheten kan simma i halva 50-metersbassängen utan banlinor kl. 13.00–16.00.", url };
const lead = /^Upsala simsällskap arrangerar en tävlingsmatch i vattenpolo i Uppsala simarena söndag 20 december\. Det innebär att allmänheten kan simma i halva 50-metersbassängen, men utan banlinor, klockan 13[.]00[–-]16[.]00[.]$/u;

export function uppsalaPoloNotice(timetable, article, prior, today) {
  if (today < "2026-12-08" || today > date) return;
  const groups = timetable.hours.filter(group => group.kind === "swim" && group.label === label);
  if (groups.length !== 1 || !Array.isArray(groups[0].week[6])) {
    throw new Error("Missing unique Sunday 25 m lane programme in Uppsala's 50 m pool");
  }
  const override = { from: date, to: date, label, kind: "swim" };
  const exact = article &&
    article("meta[property='og:url']").length === 1 && article("meta[property='og:url']").attr("content") === url &&
    article("main h1").length === 1 && normal(article("main h1").text()) === title &&
    article("main time[datetime^='2026-12-08']").length >= 1 &&
    article("main p").filter((_, node) =>
      !article(node).closest(bookingHidden).length && lead.test(normal(article(node).text()))).length === 1;
  const lastGood = prior?.notices?.some(previous => previous.from === date && previous.to === date &&
    previous.text === notice.text && previous.url === url);
  // An ordinary weekly timetable do not prove the configured lane layout on this particular Sunday.
  // Don't mask other pools if the notice is temporarily unavailable.
  const ordinary = hoursFor({ ...timetable, exceptions: timetable.exceptions ?? [], holidays: timetable.holidays ?? [] }, groups[0], date);
  const intervals = ordinary?.flatMap(window =>
    [{ ...window, end: Math.min(window.end, 780) }, { ...window, start: Math.max(window.start, 960) }]
      .filter(part => part.start < part.end));
  timetable.exceptions = [...(timetable.exceptions ?? []), (exact || lastGood) && intervals !== undefined
    ? { ...override, intervals } : { ...override, unconfirmed: true }];
  if (exact || lastGood) timetable.notices = [...(timetable.notices ?? []), notice];
}
