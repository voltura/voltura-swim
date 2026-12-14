import { load } from "cheerio";
import { addDays, hoursFor } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, lines } from "./swedish-timetable.mjs";

const saunaTitle = "Värnamo simhall: bastuns jullovstider";
const noticeText = "Särskilda tider för bassänger, bastu och reception under jullovet.";
const labels = ["Stora bassängen", "Mellanbassängen", "Plaskbassängen"];

function calendarLabel(day) {
  return new Intl.DateTimeFormat("sv-SE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(day + "T12:00Z"));
}

function tableTimes($, table) {
  const rows = $(table).find("tr:has(td,th)").toArray();
  if (!rows.length) throw Error("Missing Värnamo holiday timetable rows");
  const windows = rows.map(row => {
    const [time, note] = $(row).children("th,td").toArray().map(cell => lines($, cell).join(" "));
    const spans = clockRanges(time);
    if (spans?.length !== 1 || !/^(?:Öppet|Motionssim(?: och lek|(?:, lek)?, snabb-bana i mån av plats)?|Hinderbana och lek|Medlemstid(?:: Motionssim(?: och lek|(?:, lek)?, snabb-bana i mån av plats)?)?)$/iu.test(note)) {
      throw Error("Unrecognized Värnamo holiday table row");
    }
    return { ...spans[0], ...(note !== "Öppet" && { note }), ...(/^Medlemstid/iu.test(note) && { restricted: true }) };
  });
  if (windows.some((window, i) => i > 0 && window.start < windows[i - 1].end)) throw Error("Conflicting Värnamo holiday rows");
  return windows;
}

export function parseVarnamoWinterProgramme(html, dates) {
  const $ = load(html);
  if ($("h1").length !== 1 || normal($("h1").text()) !== "Jullovsprogram" || !$("p").toArray().some(node =>
    /^Under jullovet, 21 december[–-]6 januari har simhallen, bastun, motionscentret och receptionen ändrade öppettider[.]/iu
      .test(normal($(node).text())))) throw Error("Unrecognized Värnamo holiday programme");
  const accordions = $("div.vmo-accordion").filter((_, node) => /\d{1,2} (?:december|januari)$/iu.test(normal($(node).text())));
  if (accordions.length !== dates.length) throw Error("Incomplete Värnamo holiday day list");
  return dates.map((date, index) => {
    const label = calendarLabel(date);
    const heading = accordions.eq(index);
    const text = normal(heading.text()).toLocaleLowerCase("sv");
    if (text !== label && !text.endsWith(", " + label)) throw Error("Värnamo holiday date mismatch");
    const box = heading.next(".sv-layout");
    if (!box.length || !heading.parents(".vmo-main__indented-main-content").is($("h1").closest(".vmo-main__indented-main-content"))) throw Error("Missing Värnamo holiday section");
    const reception = box.find("h2,h3,h4").filter((_, node) => normal($(node).text()) === "Receptionen");
    if (reception.length !== 1) throw Error("Missing Värnamo holiday reception heading");
    const receptionText = normal(reception.next("p").text());
    if (receptionText === "Stängt" && box.find("table").length === 0 &&
      /Simhallen, motionscentret, bastun och receptionen är stängda[.]/iu.test(normal(box.text()))) {
      return { date, water: [[], [], []], entry: [], sauna: [] };
    }
    const byCaption = names => {
      const expected = names.map(name => "öppettider " + name + ", " + label + ".");
      const matches = box.find("table").filter((_, table) => {
        const node = $(table);
        let caption = normal(node.children("caption").text()).toLocaleLowerCase("sv")
          .replace(/ (28|30) decemer[.]$/u, " $1 december.").replace(/ 23 decmber[.]$/u, " 23 december.");
        if (!caption && names[0] === "bastu" && node.prev().is("p") &&
          /^Bastu$/iu.test(normal(node.prev().prev("h2,h3,h4").text()))) caption = normal(node.prev().text()).toLocaleLowerCase("sv");
        if (caption.startsWith("öppettider bassängen,") && !/^Plaskbassängen$/iu.test(normal(node.prev("h2,h3,h4").text()))) return false;
        return expected.includes(caption);
      });
      if (matches.length !== 1) throw Error("Missing Värnamo holiday table: " + names[0]);
      return tableTimes($, matches.first());
    };
    const candidate = reception.next("table").add(reception.next("p").next("table"));
    const expectedReception = "öppettider för receptionen, " + label + ".";
    const receptionTable = candidate.filter((_, table) => {
      const caption = normal($(table).children("caption").text()).toLocaleLowerCase("sv");
      return caption === expectedReception || !caption && receptionText.toLocaleLowerCase("sv") === expectedReception;
    });
    const direct = clockRanges(receptionText);
    const entry = direct?.length === 1 ? direct : receptionTable.length === 1 ? tableTimes($, receptionTable.first()) : null;
    if (entry?.length !== 1 || entry[0].restricted || entry[0].note) throw Error("Unrecognized Värnamo holiday reception interval");
    return { date, entry,
      water: [byCaption(["stora bassängen", "för stora bassängen"]),
        byCaption(["mellanbassängen", "för mellanbassängen"]), byCaption(["plaskbassängen", "för plaskbassängen", "bassängen"])],
      sauna: byCaption(["bastu", "bastun", "för bastun"]),
    };
  });
}

export async function collectVarnamoWinter(section, prior, openingHtml, config, today, stamp, fetchOfficial, trySource) {
  if (today > config.to || addDays(today, 30) < config.from) return;
  const dates = [];
  for (let date = config.from; date <= config.to && dates.length <= 17; date = addDays(date, 1)) dates.push(date);
  if (dates.length !== 17) return;
  const groups = [...labels.map(label => section.hours.find(group => group.kind === "swim" && group.label === label)),
    section.hours.find(group => group.kind === "entry" && group.label === "Insläpp")];
  if (groups.some(group => !group)) return;
  const article = load(openingHtml ?? "");
  const linked = article("a[href]").toArray().some(node => {
    const href = article(node).attr("href");
    return URL.canParse(href, section.sources.hours.url) && new URL(href, section.sources.hours.url).href === config.url;
  });
  const result = linked && await trySource(config.url, async () => parseVarnamoWinterProgramme(await fetchOfficial(config.url), dates));
  const isEvidence = item => item.url === config.url && item.text === noticeText && item.from === config.from && item.to === config.to;
  const isSchedule = item => item.url === config.url && item.title === saunaTitle;
  const scoped = item => item.from === item.to && dates.includes(item.from) &&
    groups.some(group => item.label === group.label && item.kind === group.kind);
  // A separately verified whole-site closure or a more recent emergency is not
  // replaced by the holiday programme.
  const closed = day => section.closure && (section.closure.from ?? day) <= day && (section.closure.to ?? day) >= day;
  if (!result) {
    if (!prior?.notices?.some(isEvidence)) return;
    const verified = prior.exceptions?.filter(item => scoped(item) && !item.unconfirmed && Array.isArray(item.intervals));
    if (verified?.length !== dates.length * groups.length) return;
    section.exceptions = section.exceptions.filter(item => !scoped(item)).concat(verified.filter(item => !closed(item.from)));
    section.notices = section.notices.filter(item => !isEvidence(item)).concat(prior.notices.filter(isEvidence));
    section.schedules = section.schedules.filter(item => !isSchedule(item)).concat(prior.schedules?.filter(isSchedule) ?? []);
    if (prior.sources?.hours) section.sources.hours = prior.sources.hours;
    return;
  }
  section.exceptions = section.exceptions.filter(item => !scoped(item));
  for (const row of result) {
    if (closed(row.date)) continue;
    const bands = [...row.water, row.entry];
    groups.forEach(({ label, kind }, i) => section.exceptions.push({
      from: row.date, to: row.date, label, kind, intervals: bands[i],
    }));
  }
  section.notices = section.notices.filter(item => !isEvidence(item)).concat([{ url: config.url, text: noticeText, from: config.from, to: config.to }]);
  const sauna = result.filter(row => row.date >= today && !closed(row.date)).flatMap(row => row.sauna
    .filter(period => !period.restricted).map(({ start, end }) => ({ date: row.date, start, end, publicLanes: null, activities: ["Bastu"] })));
  section.schedules = section.schedules.filter(item => !isSchedule(item));
  if (sauna.length) section.schedules.push({ title: saunaTitle, url: config.url, from: config.from, to: config.to, checkedAt: stamp, windows: sauna });
}

export async function collectVarnamoGirlsSwim(section, prior, openingHtml, event, today, fetchOfficial, trySource) {
  const { date, url } = event;
  if (date < today || addDays(today, 14) < date || section.closure &&
    (section.closure.from ?? date) <= date && (section.closure.to ?? date) >= date) return;
  const notice = "Tjejtid kl. 12.00–16.00 i simhallen och bastun.";
  const page = load(openingHtml ?? "");
  const linked = page("a[href]").toArray().some(node =>
    URL.canParse(page(node).attr("href"), section.sources.hours.url) &&
    new URL(page(node).attr("href"), section.sources.hours.url).href === url);
  const known = prior?.notices?.some(item => item.from === date && item.to === date && item.url === url && item.text === notice);
  const confirmed = linked && await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if ($("h1").length !== 1 || normal($("h1").text()) !== "Tjejtid i simhallen och motionscentret") throw Error("Unrecognized Värnamo girls' swim event");
    return $("p.sv-font-nyheter-ingress").toArray().some(node =>
      /^Lördag 19 december kl[.] 12[.]00[-–]16[.]00 erbjuder vi en tjejtid i simhallen, bastun och motionscentret[.]$/iu.test(normal($(node).text())));
  });
  if (!confirmed && (confirmed === false || !known)) return;
  const start = 720, end = 960;
  for (const group of section.hours.filter(hour => hour.kind === "swim" || hour.kind === "entry")) {
    const windows = hoursFor(section, group, date);
    if (!windows?.some(window => window.start < end && window.end > start)) continue;
    const intervals = windows.flatMap(window => {
      if (window.end <= start || window.start >= end || window.restricted) return [window];
      return [
        { ...window, end: Math.min(start, window.end) },
        { ...window, start: Math.max(start, window.start), end: Math.min(end, window.end), note: "Tjejtid", restricted: true },
        { ...window, start: Math.max(end, window.start) },
      ].filter(item => item.start < item.end);
    });
    section.exceptions = section.exceptions.filter(item => !(item.from === date && item.to === date && item.label === group.label && item.kind === group.kind));
    section.exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, intervals });
  }
  section.notices = section.notices.filter(item => item.url !== url || item.from !== date).concat([{ from: date, to: date, url, text: notice }]);
  if (!confirmed && prior?.sources?.hours) section.sources.hours = prior.sources.hours;
}
