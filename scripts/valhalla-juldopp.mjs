import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const url = "https://gotevent.se/arenor/valhallabadet/tavlingskalender/";
const clubUrl = "https://boka.goteborgsim.se/sektioner/simning/simning/ungsim/2265-valhalla-ungsim-fortsattare-torson-ht26/";
const date = "2026-12-20";
const text = "Söndag 20 december är 25M-hallen (25M-bassäng, barnbassäng och plaskpool) stängd för genomförandet av Göteborg-Sim juldopp.";
const title = "25-metershallen stängd";
const exact = ($, selector, evidence) => $(selector).toArray().filter(node => normal($(node).text()) === evidence &&
  !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length).length === 1;

export async function collectValhallaCompetition(section, prior, fetchOfficial, trySource, checkedAt, today) {
  if (section.id !== "valhallabadet" || today < "2026-12-12" || today > date) return;
  const [operator, club] = await Promise.all([url, clubUrl].map(page => trySource(page, () => fetchOfficial(page))));
  let proved = false;
  if (operator && club) {
    const $ = load(operator), secondary = load(club);
    const dated = normal(secondary("main").text() || secondary("body").text());
    proved = $("link[rel=canonical]").attr("href") === url && exact($, "main h1", "Tävlingskalender") &&
      exact($, "main .rich-text p, main li", text) && /\b20\/12-2026 \(Juldopp\)/u.test(dated);
  }
  const oldNotice = prior?.notices?.find(n => n.url === url && n.from === date && n.to === date &&
    n.text === text && n.unavailableAmenities?.length === 1 && n.unavailableAmenities[0] === "divingTower");
  const oldSchedule = prior?.schedules?.find(s => s.url === url && s.from === date && s.to === date &&
    s.title === title && s.length === 25 && s.checkedAt && s.windows?.length === 1 &&
    s.windows[0].publicLanes === 0 && s.windows[0].start === 0 && s.windows[0].end === 1440);
  if (!proved && (!oldNotice || !oldSchedule || (operator && club))) return;
  section.notices.push(proved ? { from: date, to: date, text, url, unavailableAmenities: ["divingTower"] } : oldNotice);
  section.schedules.push(proved ? { title, url, length: 25, from: date, to: date, checkedAt,
    windows: [{ date, start: 0, end: 1440, publicLanes: 0, activities: [] }] } : oldSchedule);
}
