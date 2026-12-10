import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { CHRISTMAS_DATES, EDITION_END, checkEdition, interval, normalized, regularHours } from "./iceland-pool-hours-shared.mjs";

export const stykkisholmurPoolUrl = "https://www.stykkisholmur.is/is/thjonusta/ithrottir-og-tomstundir/sundlaug";
export const stykkisholmurNoticeUrl = "https://www.stykkisholmur.is/is/frettir/styttri-opnun-i-ithrottamidstod-stykkisholms-12-desember";
const slug = "stykkisholmur";
const noticeDay = "2026-12-12";
const season = "Vetraropnunartími 1. september til 31. maí.";
const cutoff = "Athugið að hætt er að hleypa ofan í laugina 30 mínútum fyrir lokun";
const ordinaryRows = [
  ["Mánudaga-fimmtudaga", "07.05 - 22.00"],
  ["Föstudaga", "07.05 - 22.00"],
  ["Laugardaga", "10.00 - 17.00"],
  ["Sunnudaga", "12.00 - 17.00"],
];
const textOf = node => normalized(node.text());
const entry = ({ start, end }) => ({ start, end: end - 30 });

function parseNotice(html, source) {
  const $ = load(html);
  const title = $("#main .boxTitle h1");
  const article = $("#main .news__wrapper");
  const body = article.find(".news__view > .news__content > div");
  if (title.length !== 1 || textOf(title) !== "Styttri opnun í Íþróttamiðstöð Stykkishólms 12. desember" ||
      article.length !== 1 || textOf(article.find(".news__header > .news__date")) !== "07.12.2026" ||
      body.length !== 1 || body.children().length !== 2 ||
      textOf(body.children("p")) !== "Laugardaginn 12. desember verður opnunartími Íþróttamiðstöðvar og Sundlaugar Stykkishólms styttur." ||
      textOf(body.children("div")) !== "Lokað verður tveimur tímum fyrr en vant er þennan dag. Opið verður frá kl. 10:00 til 15:00 í stað kl. 10:00 til 17:00.") {
    throw new Error("Stykkishólmur dated 12 December pool notice changed; re-review");
  }
  const swim = interval("10:00 - 15:00");
  return {
    exceptions: [
      { from: noticeDay, to: noticeDay, kind: "swim", intervals: [swim] },
      { from: noticeDay, to: noticeDay, kind: "entry", intervals: [entry(swim)] },
    ],
    specialHours: { ...source, url: stykkisholmurNoticeUrl },
  };
}

export function parseStykkisholmurPool(html, source, requested, notice) {
  if (requested !== slug || source?.url !== stykkisholmurPoolUrl || !Number.isFinite(Date.parse(source.checkedAt))) {
    throw new Error("Unexpected Stykkishólmur pool source");
  }
  const today = checkEdition(source);
  const $ = load(html);
  const title = $("#main .boxTitle h1");
  const content = $("#main .entry > .entryContent");
  const block = content.children("section.accordion").filter((_, node) => textOf($(node).children("p").first()) === "Opnunartími");
  const rows = block.children("p").toArray();
  const seasonStart = rows.findIndex(row => textOf($(row)) === season);
  const labels = rows.slice(seasonStart + 1).map(row =>
    ($(row).html() ?? "").split(/<br\s*\/?>/giu).map(line => textOf(load(line).root())));
  if (title.length !== 1 || textOf(title) !== "Sundlaug & Íþróttamiðstöð Stykkishólms" ||
      content.length !== 1 || !content.children("p").toArray().some(row => textOf($(row)) === "Borgarbraut 4") ||
      block.length !== 1 || seasonStart < 1 ||
      rows.filter(row => textOf($(row)) === season).length !== 1 ||
      !rows.some(row => textOf(load(($(row).html() ?? "").split(/<br\s*\/?>/iu)[0]).root()) === cutoff) ||
      JSON.stringify(labels) !== JSON.stringify(ordinaryRows.map(([name, time]) => [name, "kl. " + time]))) {
    throw new Error("Stykkishólmur public pool schedule or 30-minute admission rule changed; re-review");
  }
  const pool = ordinaryRows.map(([, time]) => interval(time));
  const week = [0, 0, 0, 0, 1, 2, 3].map(index => [pool[index]]);
  // The November consultation contemplated summer cuts; don't certify summer
  // 2027 against today's generic web copy. Only the current winter is scoped.
  const dated = today <= noticeDay ? parseNotice(notice, source) : { exceptions: [] };
  return {
    hours: [
      { ...regularHours("Vetraropnun", "swim", week, today, EDITION_END, source), facilityOnly: true },
      regularHours("Síðasti aðgangur að laug", "entry", week.map(day => day.map(entry)), today, EDITION_END, source),
    ],
    exceptions: [...dated.exceptions, ...CHRISTMAS_DATES.map(day => ({ from: day, to: day, unconfirmed: true }))],
    ...(dated.specialHours && { specialHours: dated.specialHours }),
  };
}

export async function collectStykkisholmurPool(source, requested, { fetchImpl = globalThis.fetch } = {}) {
  const today = checkEdition(source);
  const urls = today <= noticeDay ? [stykkisholmurPoolUrl, stykkisholmurNoticeUrl] : [stykkisholmurPoolUrl];
  const [html, notice] = await Promise.all(urls.map(url => fetchNordicSource(url, { fetchImpl })));
  return parseStykkisholmurPool(html, source, requested, notice);
}

export function stykkisholmurVenuesForRefresh() {
  return [{ slug, url: stykkisholmurPoolUrl, parse: parseStykkisholmurPool, collect: collectStykkisholmurPool }];
}
