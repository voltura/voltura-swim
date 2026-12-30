import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { clockRanges, combineSwimWindows, dateOf, minutes, weekdays } from "./swedish-timetable.mjs";

const venue = "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall";
const guide = venue + "/infor-ditt-besok-i-larslunda-simhall";
const prefix = "Simtävling: simhallen stänger kl. ";
const norm = value => value.replace(/\s+/gu, " ").trim();

export function strangnasWinterHours($, venueId, source, today, hours, takeRows, offsets) {
  const lars = venueId === "larslunda-simhall";
  if (!lars && venueId !== "akersbadet") return [];
  const centre = lars ? "Larslunda simhall" : "Åkersbadet";
  const sourceUrl = lars ? venue + "/oppettider-i-larslunda-simhall" :
    "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/akersbadet";
  const meta = $('meta[name="Last-Modified"]');
  const stamp = /^(\d{4}-\d\d-\d\d)T/u.exec(meta.attr("content"))?.[1];
  const updated = stamp === (lars ? "2026-12-23" : "2026-12-20");
  const first = "2026-12-21", last = lars ? "2027-01-08" : updated ? "2027-01-07" : "2027-01-09";
  const beforeRegular = lars || updated ? last : "2027-01-10";
  if (today < "2026-12-14" || today > beforeRegular) return [];
  const caption = "Öppettider " + centre + (lars ? " från 21 december till 8 januari" :
    updated ? " 21 december till 7 januari" : " 21 december till 9 januari");
  const tables = $("table").filter((_, node) => norm($(node).children("caption").text()) === caption);
  if (!tables.length && today < first) return [];
  if (source.url !== sourceUrl || !isPage($, sourceUrl, lars ? "Öppettider i Larslunda simhall" : centre) ||
    meta.length !== 1 || (!updated && stamp !== "2026-12-14") || stamp > today || tables.length !== 1 ||
    (updated && !lars && !norm($("body").text()).includes("Från 8 januari är det ordinarie öppettider.")) ||
    hours.length !== 3 || hours[2].kind !== "entry") {
    throw new Error("Unverified " + centre + " holiday edition");
  }
  const [header, ...data] = takeRows($, tables);
  const obstacle = updated && lars ? "|Hinderbana *avvikelser kan förekomma" : "";
  if (header?.join("|") !== (lars ? "Dag|Datum|Motionssim|Allmänbad" + obstacle : "Dag|Datum|Typ av bad|Öppettider")) {
    throw new Error("Changed " + centre + " holiday columns");
  }
  const parsed = new Map();
  for (const [label, rawDate, a, b] of data) {
    const date = /^\d{1,2}\/(?:12|1)$/u.test(rawDate) && dateOf(rawDate, today, rawDate.endsWith("/12") ? 2026 : 2027);
    if (!date || date < first || date > last || weekdays[weekday(date)] !== label?.toLowerCase()) {
      throw new Error("Invalid " + centre + " holiday date");
    }
    if (lars) {
      const lap = clockRanges(a ?? ""), leisure = clockRanges(b ?? "");
      if (lap === null || leisure === null || parsed.has(date)) throw new Error("Invalid Larslunda holiday swim hours");
      parsed.set(date, [leisure, lap, leisure.length || lap.length ? null : []]);
    } else {
      const idx = a === "Allmänbad" ? 0 : a === "Motionssim" ? 1 : -1;
      const intervals = clockRanges(b ?? "");
      const entries = parsed.get(date) ?? [null, null];
      if (!intervals?.length || idx < 0 || entries[idx] !== null) throw new Error("Invalid Åkersbadet holiday swim hours");
      entries[idx] = intervals;
      parsed.set(date, entries);
    }
  }
  const akersDates = [0, 1, 2, 5, 7, 8, 9, 12, 14, 15, 16, 17];
  if (lars ? parsed.size !== 19 : updated
    ? parsed.size !== akersDates.length || akersDates.some(day => !parsed.has(addDays(first, day)))
    : parsed.size < 14 || !parsed.has(first) || !parsed.has(last)) {
    throw new Error("Incomplete " + centre + " holiday edition");
  }
  const exceptions = [];
  for (let date = first; date <= beforeRegular; date = addDays(date, 1)) {
    let rows = parsed.get(date) ?? [null, null, null];
    if (!lars && parsed.has(date)) {
      const [leisure = [], lap = []] = rows.map(x => x ?? []);
      const sorted = [...leisure, ...lap].sort((a, b) => a.start - b.start);
      if (sorted.some((x, i) => i > 0 && x.start < sorted[i - 1].end)) throw new Error("Overlapping Åkersbadet activities");
      const open = combineSwimWindows(sorted);
      const clip = (windows, lead) => windows.flatMap(window => {
        const continuous = open.find(span => window.start >= span.start && window.end <= span.end);
        const end = Math.min(window.end, continuous.end - lead);
        return end > window.start ? [{ ...window, end }] : [];
      });
      rows = [clip(leisure, offsets.swimLead), clip(lap, offsets.swimLead), clip(open, offsets.lead)];
    }
    for (const [index, group] of hours.entries()) exceptions.push({
      from: date, to: date, label: group.label, kind: group.kind,
      ...(rows[index] === null ? { unconfirmed: true } : { intervals: rows[index] }),
    });
  }
  return exceptions;
}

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
