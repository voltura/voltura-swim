import { load } from "cheerio";
import { facilityPageText } from "./visitor-amenities.mjs";
import { bookingHidden } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const date = "2027-01-06";
const url = "https://arenaalvhogsborg.se/event/jullov-i-badet/";

export function alvhogsborgFamilyRelaxNotice(html) {
  const $ = load(html);
  $("nav,aside,footer,header,[role='navigation'],[inert]," + bookingHidden).remove();
  $("[style]").filter((_, node) =>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style") ?? "")).remove();
  const title = $("main h1");
  const edition = $("main .event-meta .event-date .value");
  if ($('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== url ||
      title.length !== 1 || normal(title.text()) !== "Jullov i badet" || edition.length !== 1 || !normal(edition.text())) {
    throw new Error("Unrecognized Arena Älvhögsborg event page");
  }
  if (normal(edition.text()) !== "23 december, 2026 - 10 januari, 2027") return null;
  const heading = "Jullovslyx – 6/1";
  if ($("main h2").filter((_, node) => normal($(node).text()) === heading).length !== 1) return null;
  const proof = facilityPageText($, heading);
  if (!proof.some(line => /(?:^|\s)Onsdagen den 6 januari öppnar vi upp Relaxen för barnfamiljer mellan kl[.] 10[.]00 och 16[.]00[.]$/u.test(line)) ||
      !proof.some(line => line === "Barn ska vistas i Relaxen i vuxet sällskap.") ||
      proof.some(line => /\binställ[dt]\b/iu.test(line))) return null;
  return { from: date, to: date, text: "Den 6 januari är Relaxen öppen för barnfamiljer kl. 10.00–16.00. Barn ska vara i vuxet sällskap.", url };
}

export async function collectAlvhogsborgFamilyRelax(section, previous, today, fetchOfficial, trySource) {
  const matches = notice => notice.url === url && notice.from === date && notice.to === date;
  const notices = section.notices.filter(notice => !matches(notice));
  if (today <= date) {
    const checked = await trySource(url, async () => alvhogsborgFamilyRelaxNotice(await fetchOfficial(url)));
    const notice = checked === undefined ? previous?.notices.find(matches) : checked;
    if (notice) notices.push(notice);
  }
  return { ...section, notices };
}
