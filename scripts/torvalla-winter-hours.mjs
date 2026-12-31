import { bookingHidden, dateOf, clockRanges, emptyWeek, lines, makeGroup } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";
import { addDays } from "../src/availability.ts";

export const torvallaHoursUrl = "https://www.haninge.se/uppleva-och-gora/simhallar-och-bad/torvalla-simhall/oppettider/";
const start = "2026-12-22", end = "2027-01-03";
const fixtureDates = Array.from({ length: 13 }, (_, index) => addDays(start, index));

export function torvallaWinterHours(rows, label, today, updated) {
  if (!/^2026-\d\d-\d\d$/u.test(updated ?? "") || today < updated || today > end) return [];
  const found = new Map();
  for (const raw of rows) {
    // The operator's one typo is unambiguous in the dated scope and sequence.
    const line = label === "Äventyrsplask" && raw.startsWith("2 janauri:") ? raw.replace("2 janauri:", "2 januari:") : raw;
    const match = line.match(/^(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?\s+(december|januari):\s*(.+)$/iu);
    if (!match) continue;
    const [, first, last = first, month, text] = match;
    const year = month.toLowerCase() === "december" ? 2026 : 2027;
    const from = dateOf(first + " " + month, today, year), to = dateOf(last + " " + month, today, year);
    if (!from || !to || from < start || to > end || from > to) return [];
    const intervals = /^stängt$/iu.test(text) ? [] :
      /^\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2}$/u.test(text) ? clockRanges(text) : null;
    if (intervals === null) return [];
    for (let date = from; date <= to; date = addDays(date, 1)) {
      if (found.has(date)) return [];
      found.set(date, intervals);
    }
  }
  if (!fixtureDates.every(date => found.has(date))) return [];
  return fixtureDates.map(date => ({ date, intervals: found.get(date) })).filter(x => x.date >= today);
}

export const torvallaProgrammeUrl = "https://www.haninge.se/uppleva-och-gora/simhallar-och-bad/torvalla-simhall/lov-i-torvalla-simhall/";
const programmeTitle = "Jullov i Torvalla simhall";
const programmeText = "Torvalla simhalls jullovsprogram 2026/27: motionssim och lek har olika tider.";
const playLabel = "Lek i stora bassängen";
const programmeDates = new Map([
  ["Tisdag 22 december", "2026-12-22"], ["Onsdag 23 december", "2026-12-23"],
  ["Tisdag 29 december", "2026-12-29"], ["Onsdag 30 december", "2026-12-30"],
  ["Torsdag 31 december Nyårsafton", "2026-12-31"],
  ["Lördag 2 januari", "2027-01-02"], ["Söndag 3 januari", "2027-01-03"],
]);
const labels = ["Stora bassängen", "Undervisningsbassäng", "Äventyrsplask", playLabel];
const hidden = bookingHidden + ",[inert]";
const clock = /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u;
function sortedSlots(values) {
  if (!values.length || values.some(value => !clock.test(value))) return;
  const slots = values.flatMap(clockRanges).sort((a,b) => a.start-b.start);
  if (slots.some((slot,i)=> i && slots[i-1].end > slot.start)) return;
  return slots;
}
export function torvallaHolidayProgramme(page, today, checkedAt, prior) {
  const cutoff = "2027-01-03";
  if (today < "2026-12-14" || today > cutoff) return;
  const source = { url: torvallaProgrammeUrl, checkedAt };
  const makePlay = proof => makeGroup({ label: playLabel, kind: "swim", poolKind: "leisure" }, emptyWeek().map(() => []), proof);
  const notice = to => [{ from: "2026-12-22", to, text: programmeText, url: torvallaProgrammeUrl }];
  const expected = new Set(programmeDates.values());
  const remaining = [...expected].filter(date => date >= today);
  const december = remaining.filter(date => date < "2027-01-01");
  const january = remaining.filter(date => date >= "2027-01-01");
  let found;
  if (page && page("link[rel=canonical]").attr("href") === torvallaProgrammeUrl &&
      page("meta[name='Last-Modified']").attr("content")?.slice(0,10) === "2026-12-14" &&
      page("main h1").toArray().some(h=>normal(page(h).text())===programmeTitle && !page(h).closest(hidden).length)) {
    const rows = new Map();
    for (const header of page("main h3").toArray()) {
      if (page(header).closest(hidden).length) continue;
      const date = programmeDates.get(normal(page(header).text()));
      if (!date || date < today) continue;
      if (rows.has(date)) { rows.clear(); break; }
      const list = page(header).next("ul").children("li").toArray().filter(node=>!page(node).closest(hidden).length)
        .map(node=>normal(page(node).text()));
      const pick = suffix => sortedSlots(list.flatMap(line=>{
        const m = suffix.exec(line);
        return m ? [m[1]] : [];
      }));
      let slots;
      try {
        slots = [
          pick(/^(.+?) Motionssim$/u),
          pick(/^(.+?) (?:Lek )?\(Mellanbassängen\)$/u),
          pick(/^(.+?) (?:Lek )?\(Äventyrsplasken, för barn 0[–-]5 år\)$/u),
          pick(/^(.+?) Lek$/u),
        ];
      } catch { break; }
      const count = date >= "2026-12-31" ? 1 : 2;
      const playCount = ["2026-12-22", "2026-12-29"].includes(date) ? 2 : 1;
      if (slots.some((value, i) => value?.length !== ([count,1,1,playCount][i]))) break;
      rows.set(date, slots.flatMap((intervals,i)=>[{
        from: date, to: date, label: labels[i], kind: "swim", intervals,
      }]));
    }
    // The operator removes elapsed weeks from this live article. Require
    // all remaining December dates and, when present, the complete
    // remaining January weekend. Do not lose verified current-day rows.
    const januaryComplete = january.length > 0 && january.every(date => rows.has(date));
    if (december.every(date => rows.has(date)) && (december.length || januaryComplete)) {
      found = [...december, ...(januaryComplete ? january : [])].flatMap(date => rows.get(date));
    }
  }
  if (found?.length) return { play: makePlay(source), exceptions: found, notices: notice(found.at(-1).to) };
  const previous = prior?.hours?.find(h=>h.label===playLabel &&
    [torvallaProgrammeUrl, torvallaHoursUrl].includes(h.source?.url) && h.source.checkedAt);
  const priorNotice = prior?.notices?.find(n=>n.url===torvallaProgrammeUrl && n.text===programmeText &&
    ["2026-12-31", cutoff].includes(n.to));
  if (previous && priorNotice && today <= priorNotice.to) {
    const preserved = prior.exceptions.filter(r=>expected.has(r.from)&&r.from===r.to&&r.from>=today&&
      r.kind==="swim"&&labels.includes(r.label)&&Array.isArray(r.intervals));
    const needed = remaining.filter(date => date <= priorNotice.to);
    if (needed.length && needed.every(date => labels.every(label => preserved.filter(row => row.from===date && row.label===label).length===1))) {
      return { play: previous, exceptions: preserved, notices: notice(priorNotice.to) };
    }
  }
}

export function torvallaRomanClosures(page, today, updated, prior) {
  if (today < "2026-12-14" || today > "2027-01-03") return [];
  const text = "Romerska badet är stängt.";
  const dates = [
    ["24–25 december: stängt", "2026-12-24", "2026-12-25"],
    ["28 december: stängt", "2026-12-28", "2026-12-28"],
    ["31 december–1 januari: stängt", "2026-12-31", "2027-01-01"],
  ];
  const retain = (from, to) => prior?.notices?.find(n => n.url === torvallaHoursUrl &&
    n.text === text && n.from === from && n.to === to &&
    n.unavailableAmenities?.length === 1 && n.unavailableAmenities[0] === "relaxArea");
  const collect = rows => dates.filter(([, , to]) => to >= today).flatMap(([line, from, to]) =>
    rows.has(line) ? [{ from, to, url: torvallaHoursUrl, text, unavailableAmenities: ["relaxArea"] }]
      : [retain(from, to)].filter(Boolean));
  if (!/^2026-\d\d-\d\d$/u.test(updated ?? "") ||
      page("link[rel=canonical]").attr("href") !== torvallaHoursUrl) return collect(new Set());
  const heading = page(".faq-block h2, .faq-block h3").filter((_,h)=>!page(h).closest(hidden).length &&
    normal(page(h).text())==="Romerska badet");
  if (heading.length !== 1) return collect(new Set());
  const body = heading.closest(".faq-block").find(".faq-block__body");
  const blocks = body.find("h3").filter((_,h)=>normal(page(h).text())==="Avvikande öppettider");
  if (blocks.length !== 1) return collect(new Set());
  return collect(new Set(lines(page, blocks.next("ul").children("li")
    .filter((_, node) => !page(node).closest(hidden).length))));
}
