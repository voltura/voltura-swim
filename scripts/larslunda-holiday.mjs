import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { minutes, weekdays } from "./swedish-timetable.mjs";

const venue = "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall";
const guide = venue + "/infor-ditt-besok-i-larslunda-simhall";
const prefix = "Simtävling: simhallen stänger kl. ";
const norm = value => value.replace(/\s+/gu, " ").trim();

function isPage($, url, title) {
  const canonical = URL.parse($('link[rel="canonical"]').attr("href") ?? "", url);
  return canonical?.href === url && $("h1").length === 1 && norm($("h1").text()) === title;
}

function readNotice(html, today) {
  const $ = load(html);
  if (!isPage($, venue, "Larslunda simhall")) return;
  const paragraphs = $("#svid12_5da9242d1a22b72765b21797 .sv-text-portlet-content > p.font-normal").toArray();
  const pattern = /^(måndagen|tisdagen|onsdagen|torsdagen|fredagen|lördagen|söndagen) den (\d{1,2})\/(\d{1,2}) stänger simhallen klockan (\d{1,2})[.:](\d{2}) på grund av simtävling[.]$/iu;
  const matches = paragraphs.map(p => norm($(p).text()).match(pattern)).filter(Boolean);
  if (matches.length !== 1) return;
  const [, label, d, m, h, min] = matches[0];
  const published = $('meta[name="Last-Modified"]').attr("content")?.match(/^(20\d{2}-\d{2}-\d{2})T/u)?.[1];
  if (!published || Number(h) > 23 || Number(min) > 59) return;
  const year = published.slice(0, 4);
  const date = year + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");
  if (date < published || date > addDays(published, 42) || date < today || date > addDays(today, 42) ||
    !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date ||
    label.toLowerCase() !== weekdays[weekday(date)] + "en") return;
  return { date, end: minutes(h, min), clock: h.padStart(2, "0") + ":" + min };
}

function readPolicy(html) {
  const $ = load(html);
  if (!isPage($, guide, "Inför ditt besök i Larslunda simhall")) return false;
  const list = $(".sv-decoration-content .sv-text-portlet-content > ul.sol-bullet-list").toArray();
  return list.some(node => {
    const rows = $(node).children("li").toArray().map(li => norm($(li).text()));
    return rows.includes("Alla ska gå upp ur bassängerna 30 minuter innan badet stänger.") &&
      rows.includes("Entrén och kassan stänger 1 timme innan badet stänger.") &&
      rows.includes("Hela simhallen ska vara tom när den stänger för dagen.");
  });
}

export async function collectLarslundaCompetition(section, prior, home, today, fetchOfficial, trySource) {
  if (section.id !== "larslunda-simhall") return;
  const groups = section.hours.filter(group =>
    group.kind === "swim" && ["Allmänbad", "Motionssim"].includes(group.label) || group.kind === "entry" && group.label === "Entré");
  if (groups.length !== 3 || new Set(groups.map(group => group.label)).size !== 3) return;
  const seen = home && readNotice(home, today);
  const priorNotice = prior?.notices?.find(item =>
    item.url === venue && item.from === item.to && item.from >= today && item.text.startsWith(prefix));
  const policy = seen && await trySource(guide, async () => readPolicy(await fetchOfficial(guide)));
  if ((!seen || !policy) && priorNotice) {
    const exact = prior.exceptions.filter(item => item.from === priorNotice.from && item.to === priorNotice.to &&
      groups.some(group => group.kind === item.kind && group.label === item.label) && (item.cap || item.unconfirmed));
    if (exact.length === 3 && (!seen || seen.date === priorNotice.from && priorNotice.text.startsWith(prefix + seen.clock + "."))) {
      section.exceptions.push(...exact);
      section.notices.push(priorNotice);
      if (exact.every(item => item.cap)) section.sources.hours = prior.sources.hours;
      return;
    }
  }
  if (!seen) return;
  const { date, end, clock } = seen;
  section.notices.push({ from: date, to: date, url: venue, text: prefix + clock + "." });
  for (const group of groups) {
    section.exceptions.push({ from: date, to: date, label: group.label, kind: group.kind,
      ...(policy && end >= 60 ? { cap: end - (group.kind === "entry" ? 60 : 30) } : { unconfirmed: true }) });
  }
}
