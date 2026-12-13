import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const hogdalenDivingUrl = "https://motionera.stockholm/aktuellt/kalendarium/2026/12/hopptornet-ar-oppet/";
const dateEnd = "2027-01-03";
const firstDates = ["2026-12-19", "2026-12-20"];
const moreDates = new Map([
  ["26 december", "2026-12-26"], ["27 december", "2026-12-27"],
  ["2 januari", "2027-01-02"], ["3 januari", "2027-01-03"],
]);
const note = "Hopptornet är öppet 12.00–15.00, drop-in med ordinarie badentré. För att hoppa ska du ha fyllt 12 år och vara simkunnig.";

export function parseHogdalenDiving(html, today) {
  const $ = load(html);
  const title = $("main h1.event-heading");
  const article = title.parent(".article-body");
  if (title.length !== 1 || normal(title.text()) !== "Hopptornet är öppet" ||
      $('link[rel="canonical"]').attr("href") !== hogdalenDivingUrl) throw new Error("Unverified Högdalen event identity");
  const rows = article.find("p").toArray();
  const text = node => normal($(node).text());
  const byPrefix = prefix => rows.find(node => text(node).startsWith(prefix));
  const readTimes = prefix => $(byPrefix(prefix)).find("time").map((_, el) => $(el).attr("datetime")).get();
  const dates = readTimes("Datum:");
  const clocks = readTimes("Tid:");
  if (dates.join() !== firstDates.join() || clocks.join() !== "12.00,15.00" ||
      text(byPrefix("Plats:")) !== "Plats: Högdalens sim- och idrottshall, Rangstaplan 2" ||
      !rows.some(node => text(node) === "För att få använda hopptornet ska du ha fyllt 12 år och vara simkunnig.") ||
      !rows.some(node => text(node) === "Drop in.") ||
      !rows.some(node => text(node).includes("Badentré betalas från 4 år."))) throw new Error("Unverified Högdalen dates, times or admission");
  const extraHeading = rows.find(node => /^Hopptornet är öppet lördagar och söndagar, klockan 12[.]00[–-]15[.]00 även dessa datum:$/u.test(text(node)));
  const extra = $(extraHeading).next("ul").children("li").map((_, el) => moreDates.get(text(el).replace(/[.]$/u, "")) ?? "").get();
  if (extra.length !== moreDates.size || !extra.every(Boolean) || new Set(extra).size !== extra.length) {
    throw new Error("Unverified additional Högdalen event dates");
  }
  return [...dates,...extra].filter(date => date >= today).map(date => ({from:date,to:date,url:hogdalenDivingUrl,text:note}));
}

export async function refreshHogdalenDiving(section, previous, fetchOfficial, trySource, today) {
  if (section.id !== "hogdalens-simhall") return;
  const prior = previous?.notices?.filter(n=>n.url===hogdalenDivingUrl && n.from === n.to && n.to>=today && n.to<=dateEnd) ?? [];
  const current = today <= dateEnd ? await trySource(hogdalenDivingUrl, async () =>
    parseHogdalenDiving(await fetchOfficial(hogdalenDivingUrl), today)) : [];
  section.notices = [...section.notices.filter(n=>n.url!==hogdalenDivingUrl),...(current??prior)];
}
