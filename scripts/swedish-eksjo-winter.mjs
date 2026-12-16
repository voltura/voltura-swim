import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, dateOf, lines, weekdays } from "./swedish-timetable.mjs";

export const eksjoWinterUrl = "https://eksjo.se/kultur-och-fritid/ungdomsaktiviteter/lovprogram/jullov-2026";
const poolUrl = "https://eksjo.se/kultur-och-fritid/idrott-och-motion/simhall";
const first = "2026-12-21", last = "2027-01-10";
const dates = Array.from({ length: 21 }, (_, i) => addDays(first, i));
const marker = "Eksjö simhalls jullovsschema 2026/27. Ordinarie tider från 11 januari.";
const holidays = new Map([
  ["Julafton", "2026-12-24"], ["Juldagen", "2026-12-25"], ["Annandag jul", "2026-12-26"],
  ["Nyårsafton", "2026-12-31"], ["Nyårsdagen", "2027-01-01"], ["Trettondagsafton", "2027-01-05"], ["Trettondagen", "2027-01-06"],
]);

function parseEdition($, hours, lead) {
  const canonical = $('link[rel="canonical"]');
  const title = $("main h1").filter((_, node) => normal($(node).text()) === "Jullov 2026");
  const label = $("main .cybercom-toggle__header").filter((_, node) => normal($(node).text()) === "Eksjö simhall");
  const body = label.next(".cybercom-toggle__content");
  const scopes = body.find(".sv-text-portlet-content");
  if (canonical.length !== 1 || URL.parse(canonical.attr("href") ?? "", eksjoWinterUrl)?.href !== eksjoWinterUrl ||
    title.length !== 1 || label.length !== 1 || scopes.length !== 1 ||
    !body.find("a[href]").toArray().some(node => URL.parse($(node).attr("href"), eksjoWinterUrl)?.href === poolUrl)) return;
  const children = scopes.children().toArray();
  const start = children.findIndex(node => normal($(node).text()) === "Öppettider under jullovet");
  const end = children.findIndex(node => normal($(node).text()) === "Från den 11 januari är det ordinarie tider i simhallen.");
  if (start < 0 || end <= start) return;
  const timetable = children.slice(start + 1, end).filter(node => node.name === "ul");
  const parsed = new Map();
  const notices = [{ from: first, to: last, text: marker, url: eksjoWinterUrl }];
  for (const list of timetable) {
    for (const row of $(list).children("li").toArray()) {
      const [text, ...extras] = lines($, row);
      const [, day, short, hoursText] = text?.match(/^([\p{L} ]+?) (\d{1,2} (?:december|januari))(?:, klockan |\s+[–-]\s+)(.+)$/iu) ?? [];
      const date = short && dateOf(short, first, short.includes("december") ? 2026 : 2027);
      const dayCorrect = date && (holidays.get(day) === date || weekdays[weekday(date)] === day.toLowerCase());
      const windows = hoursText && /^stängt$|^\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2}(?: och \d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2})?$/iu.test(hoursText)
        ? clockRanges(hoursText) : null;
      if (!dayCorrect || !dates.includes(date) || parsed.has(date) || windows === null ||
        windows.some((window, i) => i > 0 && window.start < windows[i - 1].end)) return;
      const regular = windows.flatMap(window => {
        if (date !== "2027-01-07" || window.end <= 1110) return [window];
        return [{ ...window, end: 1110 },
          { start: 1110, end: window.end, restricted: true, note: "Relaxbad, från 12 år" }];
      }).filter(window => window.start < window.end);
      if (extras.length) {
        const relax = date === "2027-01-07" && extras.join(" ") === "relaxbad med 12 årsgräns, klockan 18.30–20.30" &&
          windows.some(window => window.start < 1110 && window.end === 1230);
        const disco = date === "2027-01-08" && extras.join(" ") === "Jullovsdisko klockan 17.00–19.30";
        if (!relax && !disco) return;
        notices.push({ from: date, to: date, url: eksjoWinterUrl, text: extras[0] });
      } else if (date === "2027-01-07" || date === "2027-01-08") return;
      parsed.set(date, [regular, windows.map(window => ({ ...window, end: window.end - lead }))
        .filter(window => window.start < window.end)]);
    }
  }
  if (timetable.length !== 3 || parsed.size !== dates.length) return;
  const obstacle = children.findIndex(node => normal($(node).text()) === "Hinderbanematta");
  if (obstacle > end) {
    const list = children.slice(obstacle + 1).find(node => node.name === "ul");
    const warning = list && $(list).next("p");
    if (normal(warning?.text() ?? "") === "När balansbanan ligger i bassängen går det inte att motionssimma.") {
      for (const row of lines($, $(list).children("li"))) {
        const [, short, clocks] = row.match(/^[\p{L} ]+ (\d{1,2} (?:december|januari)), klockan (\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2})$/iu) ?? [];
        const date = short && dateOf(short, first, short.includes("december") ? 2026 : 2027);
        if (date && parsed.has(date) && parsed.get(date)[0].length) notices.push({
          from: date, to: date, url: eksjoWinterUrl, text: "Inget motionssim under hinderbanan kl. " + clocks + ".",
        });
      }
    }
  }
  const exceptions = dates.flatMap(date => hours.map((group, i) =>
    ({ from: date, to: date, kind: group.kind, label: group.label, intervals: parsed.get(date)[i] })));
  return { exceptions, notices };
}

export function collectEksjoWinter(calendar, source, today, hours, lead, prior) {
  if (today < "2026-12-10" || today > last) return { exceptions: [], notices: [] };
  const checkedAt = source.checkedAt;
  const parsed = calendar && parseEdition(calendar, hours, lead);
  if (parsed) return { ...parsed, hoursSource: { url: eksjoWinterUrl, checkedAt } };
  if (prior?.sources.hours.url === eksjoWinterUrl &&
    prior.notices?.some(note => note.url === eksjoWinterUrl && note.text === marker)) {
    const exceptions = prior.exceptions.filter(item => dates.includes(item.from) && item.from === item.to &&
      hours.some(group => group.kind === item.kind && group.label === item.label) && Array.isArray(item.intervals));
    if (exceptions.length === dates.length * hours.length &&
      new Set(exceptions.map(item => item.from + "|" + item.label)).size === exceptions.length) {
      return { exceptions, notices: prior.notices.filter(note => note.url === eksjoWinterUrl), hoursSource: prior.sources.hours };
    }
  }
  return { notices: [], exceptions: hours.map(group => ({
    from: first, to: last, label: group.label, kind: group.kind, unconfirmed: true,
  })) };
}
