// Danish 42-venue audit (2026-12-11, revision): fail-closed refresh adapters.
// Each parser re-verifies the ACTUAL venue page before publishing anything:
// identity, the reviewed weekday/programme-anchored phrases, AND every
// published time derived from the timetable itself. A weekly interval only
// publishes when a time range anchored to that weekday on the current page
// covers it with explained boundaries (exact range, a split at a stated
// boundary such as an adults-only tail, or adjacent stated ranges); a
// weekday-anchored range in the swim programme that overlaps the published
// hours but extends beyond them is a different timetable and also throws.
// The page is scoped into programme sections (headings, "åbningstider
// for/i ..." programme labels, footer/header chrome) so facility,
// reception, fitness, café and similar non-swim programmes on the same
// page are not read as swim times; a generic section with no exact
// published interval is likewise another programme only when the whole
// published timetable verifies exactly in a swim-labelled section. Extra
// ranges in a weekday row that already contains every published interval
// for that day are other columns of a multi-programme table (sauna & spa,
// babysvømning), not a changed swim time. Dated exception times must occur
// next to a matching date or holiday-programme context. A closure notice
// that conflicts with the timetable (undated whole-hall closure, a future
// dated closure with no matching closed/unconfirmed exception, or a
// weekday closure notice on a published day) throws instead of applying
// hours; closure dates are the date cluster belonging to the notice, not
// neighbouring programme rows, and part-scoped, part-of-day, past,
// out-of-edition week, school-holiday-policy (with reviewed closed
// exceptions) and programme-row ("mandag: lukket") closures are explained.
// Any throw keeps last-good hours with their original timestamp in the
// collector - a re-stamp is never proof by itself, and partial
// verification never publishes. Dated exceptions reviewed from the
// operator (Christmas closures, holiday programmes, unconfirmed dates) are
// returned with the hours; prepare-nordic-catalogue additionally preserves
// protected existing exceptions, so an adapter success can never erase a
// dated closure. Edition window 2026-12-11 to 2027-02-28: re-review before
// expiry. Held out (no adapter): Taastrup + Floeng (official site HTTP 403,
// hours unverified and not seeded), Snedsted (collector fetch fails; seed
// verified live, no refresh), Aqua Forum / Bramming / Egelund / Hinnerup /
// Them (seed-only, no plain-text timetable suitable for anchored phrases).
// Ikast and Grindsted publish their dated holiday programme on a second
// official page (extraUrl): the collector fetches it through the registry
// extra hook and the parser verifies exception times and closure notices
// against both pages, failing closed when the extra page is missing.
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { sportiumHoliday, winterEditions, winterFrom, revisedDanishTimetable, winterWaterTime, retainRegularDanishWeek, retainSkaerbaekHoliday } from "./danish-42-winter-hours.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
const editionStart = "2026-12-11";
const editionUntil = "2027-02-28";
const tidy = text => text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/giu, " ")
  .replace(/<[^>]+>/gu, " ")
  .replace(/&#x([0-9a-f]+);/giu, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/gu, (_, code) => String.fromCodePoint(+code))
  .replace(/&amp;/giu, "&").replace(/&nbsp;/giu, " ")
  .replace(/&aring;/giu, "å").replace(/&oslash;/giu, "ø").replace(/&aelig;/giu, "æ")
  .replace(/[–—]/gu, "-").replace(/\s+/gu, " ").trim().toLowerCase();
const dayNames = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
const clock = minutes => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
// Weekday tokens (Danish, plus the German/English rows some operators print
// side by side) and day-group tokens. "helligdage" maps to Saturday/Sunday
// for verification only: that is how the reviewed seed already reads those
// holiday hours, and no new day is inferred from it.
const tokenDays = new Map([
  ["mandag", [0]], ["monday", [0]], ["montag", [0]], ["man", [0]],
  ["tirsdag", [1]], ["tuesday", [1]], ["dienstag", [1]], ["tir", [1]],
  ["onsdag", [2]], ["wednesday", [2]], ["mittwoch", [2]], ["ons", [2]],
  ["torsdag", [3]], ["thursday", [3]], ["donnerstag", [3]], ["tors", [3]], ["tor", [3]],
  ["fredag", [4]], ["friday", [4]], ["freitag", [4]], ["fre", [4]],
  ["lørdag", [5]], ["saturday", [5]], ["samstag", [5]], ["sonnabend", [5]], ["lør", [5]],
  ["søndag", [6]], ["sunday", [6]], ["sonntag", [6]], ["søn", [6]],
  ["hverdage", [0, 1, 2, 3, 4]], ["hverdag", [0, 1, 2, 3, 4]],
  ["weekenden", [5, 6]], ["weekend", [5, 6]],
  ["alle dage", [0, 1, 2, 3, 4, 5, 6]], ["hver dag", [0, 1, 2, 3, 4, 5, 6]],
  ["dagligt", [0, 1, 2, 3, 4, 5, 6]],
  ["helligdage", [5, 6]], ["helligdag", [5, 6]],
]);
const tokenPattern = [...tokenDays.keys()].sort((a, b) => b.length - a.length)
  .map(token => token.replace(/ /gu, "\\s+")).join("|");
const tokenRe = new RegExp(`(?<![a-zæøå])(${tokenPattern})e?(?![a-zæøå])`, "giu");
// Time ranges as operators print them: 06:00-8:00, 6.00-9.30, kl. 10 - 12,
// 06-08, 14.30-16, 14.00 til 16.00, slash-separated lists
// (6.00-9.30/12.00-16.00). The lookbehind rejects the phantom inner range
// of a slash list ("12.00-16.00" re-read as 00:00-16:00) and date ranges
// (21/12-3/1); age/price ranges ("børn 2 - 17 år") are not times.
const rangeRe = /(?<!\d)(?<!\d[.:])(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|til)\s*(\d{1,2})(?:[:.](\d{2}))?(?!\d)/giu;
function rangesIn(text) {
  const ranges = [];
  // Operator typo "06-00-08.00" for 06.00-08.00: hour-minutes-hour.minutes.
  const typoSpans = [];
  for (const match of text.matchAll(/(?<!\d)(\d{1,2})-(\d{2})-(\d{1,2})[.:](\d{2})(?!\d)/gu)) {
    const start = +match[1] * 60 + +match[2];
    const end = +match[3] * 60 + +match[4];
    if (+match[2] >= 60 || +match[4] >= 60 || start >= end || end > 1440) continue;
    ranges.push({ start, end, index: match.index });
    typoSpans.push([match.index, match.index + match[0].length]);
  }
  for (const match of text.matchAll(rangeRe)) {
    const start = +match[1] * 60 + +(match[2] ?? 0);
    const end = +match[3] * 60 + +(match[4] ?? 0);
    if (+(match[2] ?? 0) >= 60 || +(match[4] ?? 0) >= 60) continue;
    if (start >= end || end > 1440 || end - start > 1080) continue;
    const after = text.slice(match.index + match[0].length, match.index + match[0].length + 12);
    if (/^\s*(?:år|kr\.?|%)(?![a-zæøå])/u.test(after)) continue;
    if (/^\/\d/u.test(after) && !match[2] && !match[4]) continue;
    // A range starting right after a slash is a slash-list time only when
    // it carries minutes and follows a digit ("9.30/12.00-16.00"); a bare
    // "12-3" after a slash is a date (21/12-3/1).
    if (text[match.index - 1] === "/" && !(match[2] && /\d/u.test(text[match.index - 2] ?? ""))) continue;
    if (/uge\s*$/u.test(text.slice(Math.max(0, match.index - 6), match.index))) continue;
    if (typoSpans.some(([from, to]) => match.index >= from && match.index < to)) continue;
    ranges.push({ start, end, index: match.index });
  }
  return ranges.sort((a, b) => a.index - b.index);
}
const holidayContextRe = /juleferie|vinterferie|efterårsferie|påskeferie|sommerferie|skoleferie|helligdag|mellem jul og nytår|åbningstider i julen/u;
// Weekday-anchored ranges: a weekday token (or a list/range of them joined
// only by connectors, e.g. "tirsdag og torsdag", "mandag-fredag",
// "tirsdag/dienstag/tuesday") anchors the ranges that follow it up to the
// next weekday token. Column-header tables anchor nothing and fail closed.
function anchoredRanges(text, section) {
  const tokens = [...text.matchAll(tokenRe)].map(match => ({
    days: tokenDays.get(match[1].replace(/\s+/gu, " ")),
    singleDay: tokenDays.get(match[1].replace(/\s+/gu, " ")).length === 1,
    start: match.index, end: match.index + match[0].length,
  }));
  const groups = [];
  for (const token of tokens) {
    const previous = groups.at(-1);
    const between = previous ? text.slice(previous.end, token.start) : "";
    const connectorOnly = previous && between.length <= 24 &&
      /^[\s,&/+.()-]*(?:og|til|and|und)?[\s,&/+.()-]*$/u.test(between);
    if (!connectorOnly) {
      groups.push({ days: [...token.days], start: token.start, end: token.end, singleDay: token.singleDay });
      continue;
    }
    const expands = /-|til/u.test(between) && previous.days.length === 1 && token.days.length === 1 &&
      previous.days[0] !== token.days[0];
    if (expands) {
      let day = previous.days[0];
      while (day !== token.days[0]) { day = (day + 1) % 7; previous.days.push(day); }
    } else {
      for (const day of token.days) if (!previous.days.includes(day)) previous.days.push(day);
    }
    previous.end = token.end;
  }
  const anchored = Array.from({ length: 7 }, () => []);
  groups.forEach((group, groupIndex) => {
    const segmentEnd = Math.min(groups[groupIndex + 1]?.start ?? text.length, group.end + 700);
    // The next group's first token starts before its recorded end; bound the
    // segment by the next token start instead when it is closer.
    const nextToken = tokens.find(token => token.start >= group.end);
    const segment = text.slice(group.end, Math.min(segmentEnd, nextToken?.start ?? segmentEnd));
    const context = text.slice(Math.max(0, group.start - 120), group.start);
    for (const range of rangesIn(segment)) {
      const before = context + segment.slice(0, range.index);
      const dated = section.holiday || datesIn(before).length > 0 ||
        /\d{1,2}\.\d{1,2}\.\d{4}/u.test(before) || holidayContextRe.test(before);
      for (const day of group.days) {
        anchored[day].push({
          ...range, index: group.end + range.index,
          weekdayRow: group.singleDay, dated, section, segment: groupIndex,
        });
      }
    }
  });
  return anchored;
}
// Programme sections: split the page at headings (keeping the heading
// stack as the section label), at footer/header/nav chrome, and at
// "åbningstider for/i <programme>" labels inside a section. A section is
// a swim programme, another programme (fitness, reception, café, ...),
// a holiday programme, generic, or chrome (facility hours in a footer).
const swimLabelRe = /svøm|bassin|helsebad|badeland/u;
const otherLabelRe = /fitness|træning|reception|billetsalg|café|cafe|bowling|bowl|springhal|springcenter|sundhedscenter|kiosk|salatbar|restaurant|hotelreception|legeland|kontor|informationen|powerbox|padel|sportsbooking|morgenmad|prisliste/u;
const holidayLabelRe = /ferie|julen|jul og nytår|helligdag|påske/u;
function classifySection(labelParts) {
  const deepest = labelParts.at(-1) ?? "";
  const holiday = labelParts.some(part => holidayLabelRe.test(part));
  let kind = "generic";
  if (otherLabelRe.test(deepest) && !swimLabelRe.test(deepest)) kind = "other";
  else if (swimLabelRe.test(deepest)) kind = "swim";
  else if (labelParts.some(part => otherLabelRe.test(part)) &&
      !labelParts.some(part => swimLabelRe.test(part))) kind = "other";
  else if (labelParts.some(part => swimLabelRe.test(part))) kind = "swim";
  return { kind, holiday };
}
const programmeLabelRe = new RegExp(
  "åbningstider(?:ne)?\\s+(?:for|i|til)\\s+([a-zæøåé&]+(?:\\s+(?:&|og|[a-zæøåé]+)){0,5})" +
  "|åbningstider\\s+([a-zæøåé]{2,20}(?:\\s*&\\s*[a-zæøåé]{2,20})?)" +
  "(?=\\s+(?:se|mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)\\b)", "gu");
function programmeSections(html) {
  const clean = String(html ?? "")
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/giu, " ");
  const chunks = [];
  let stack = [];
  let labelParts = [];
  let chrome = false;
  let last = 0;
  const boundaryRe = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>|<\/?(footer|header|nav|aside)\b[^>]*>/giu;
  for (const match of clean.matchAll(boundaryRe)) {
    chunks.push({ labelParts, chrome, text: tidy(clean.slice(last, match.index)) });
    if (match[3]) {
      chrome = !match[0].startsWith("</");
      last = match.index + match[0].length;
    } else {
      const level = +match[1];
      stack = stack.filter(item => item.level < level);
      stack.push({ level, text: tidy(match[2]) });
      labelParts = stack.map(item => item.text);
      last = match.index;
    }
  }
  chunks.push({ labelParts, chrome, text: tidy(clean.slice(last)) });
  const sections = [];
  for (const chunk of chunks) {
    if (!chunk.text) continue;
    const labels = [...chunk.text.matchAll(programmeLabelRe)]
      .map(match => ({ index: match.index, label: (match[1] ?? match[2] ?? "").trim(), venue: !match[1] }))
      .filter(item => item.label && !holidayLabelRe.test(item.label) &&
        (item.venue || swimLabelRe.test(item.label) || otherLabelRe.test(item.label)));
    if (!labels.length) {
      sections.push({ ...classifySection(chunk.labelParts), chrome: chunk.chrome, text: chunk.text });
      continue;
    }
    let start = 0;
    let parts = chunk.labelParts;
    for (const item of labels) {
      if (item.index > start) {
        sections.push({
          ...classifySection(parts), chrome: chunk.chrome,
          text: chunk.text.slice(start, item.index),
        });
      }
      start = item.index;
      parts = [item.label];
    }
    sections.push({ ...classifySection(parts), chrome: chunk.chrome, text: chunk.text.slice(start) });
  }
  return sections;
}
function mergedUnion(intervals) {
  const merged = [];
  for (const interval of [...intervals].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && interval.start <= last.end) last.end = Math.max(last.end, interval.end);
    else merged.push({ start: interval.start, end: interval.end });
  }
  return merged;
}
const withinUnion = (interval, union) =>
  union.some(part => interval.start >= part.start && interval.end <= part.end);
function verifyWeeklyHours(entry, sections) {
  const anchored = Array.from({ length: 7 }, () => []);
  for (const section of sections) {
    anchoredRanges(section.text, section).forEach((ranges, day) => anchored[day].push(...ranges));
  }
  const published = Array.from({ length: 7 }, () => []);
  for (const group of entry.hours) {
    group.week.forEach((day, index) => { for (const interval of day ?? []) published[index].push(interval); });
  }
  // The swim programme is located when every published interval occurs
  // exactly in a swim-labelled section; only then may a generic section
  // without any exact published interval be read as facility hours.
  const programmeLocated = published.every((intervals, day) => intervals.every(interval =>
    anchored[day].some(range => range.section.kind === "swim" &&
      range.start === interval.start && range.end === interval.end)));
  for (let day = 0; day < 7; day++) {
    const sourceRanges = anchored[day];
    const sourceUnion = mergedUnion(sourceRanges);
    const boundaries = new Set(sourceRanges.flatMap(range => [range.start, range.end]));
    for (const interval of published[day]) {
      if (!withinUnion(interval, sourceUnion) || !boundaries.has(interval.start) || !boundaries.has(interval.end)) {
        throw new Error(`${entry.id}: published ${dayNames[day]} ${clock(interval.start)}-${clock(interval.end)} ` +
          "not verified on source page; re-review");
      }
    }
    // A stated range for this weekday in the swim programme that overlaps
    // the published hours but is not contained in them means the operator
    // now prints different times for the programme; disjoint ranges and
    // other programmes' ranges are not a different swim timetable.
    const publishedUnion = mergedUnion(published[day]);
    const publishedAnyDay = published.flat();
    for (const range of sourceRanges) {
      // Holiday/date programmes ("åbent alle dage ...", dated rows) and
      // ranges that are exactly a published interval on another weekday
      // (a programme heading following this row) are not a different
      // timetable for this weekday.
      if (!range.weekdayRow || range.dated) continue;
      if (range.section.kind === "other" || range.section.chrome) continue;
      if (range.section.kind === "generic" && programmeLocated &&
          !sourceRanges.some(other => other.section === range.section &&
            publishedAnyDay.some(interval => interval.start === other.start && interval.end === other.end))) continue;
      if (publishedAnyDay.some(interval => interval.start === range.start && interval.end === range.end)) continue;
      // A weekday row that already contains every published interval for
      // the day is a multi-programme table row; its extra ranges are the
      // other columns (sauna & spa, babysvømning), not changed swim times.
      const rowRanges = sourceRanges.filter(other =>
        other.section === range.section && other.segment === range.segment);
      if (published[day].length && published[day].every(interval =>
        rowRanges.some(other => other.start === interval.start && other.end === interval.end))) continue;
      const overlaps = publishedUnion.some(part => range.start < part.end && part.start < range.end);
      if (overlaps && !withinUnion(range, publishedUnion)) {
        throw new Error(`${entry.id}: source page shows different ${dayNames[day]} times ` +
          `${clock(range.start)}-${clock(range.end)}; re-review`);
      }
    }
  }
}
const monthNumbers = new Map(Object.entries({
  januar: 1, februar: 2, marts: 3, april: 4, maj: 5, juni: 6, juli: 7,
  august: 8, september: 9, oktober: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9,
  okt: 10, nov: 11, dec: 12,
}));
const monthPattern = [...monthNumbers.keys()].sort((a, b) => b.length - a.length).join("|");
// Dates with their positions: 21/12, 21. december, shared-month lists
// ("27. 28. 29. & 30. dec.", "23., 24., 25., 26., dec.",
// "24-25-26 og 31 december"), shared-month ranges ("12. til og med den
// 31. december"), and numeric dates (24.12.2026, 24.12.).
function datesIn(text) {
  const dates = [];
  const add = (day, month, index, end) => {
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12) dates.push({ day, month, index, end });
  };
  for (const match of text.matchAll(/(?<!\d)(\d{1,2})\/(\d{1,2})(?!\d)/gu)) {
    add(+match[1], +match[2], match.index, match.index + match[0].length);
  }
  const monthRe = new RegExp(`(?<!\\d)(\\d{1,2})\\.?\\s*,?\\s*(${monthPattern})\\b`, "giu");
  for (const match of text.matchAll(monthRe)) {
    add(+match[1], monthNumbers.get(match[2]), match.index, match.index + match[0].length);
  }
  const listRe = new RegExp(
    `((?:\\d{1,2}\\.?\\s*(?:,|&|og|-)\\s*)+\\d{1,2})\\.?\\s*,?\\s*(${monthPattern})\\b`, "giu");
  for (const match of text.matchAll(listRe)) {
    for (const day of match[1].match(/\d{1,2}/gu) ?? []) {
      add(+day, monthNumbers.get(match[2]), match.index, match.index + match[0].length);
    }
  }
  const sharedRangeRe = new RegExp(
    `(?<!\\d)(\\d{1,2})\\.?\\s*(?:til(?: og med)?|-)\\s*(?:den\\s+)?(\\d{1,2})\\.?\\s*(${monthPattern})\\b`, "giu");
  for (const match of text.matchAll(sharedRangeRe)) {
    // The tail of a discrete list ("24-26-31 december") is not a range.
    if (/[-,\d]/u.test(text[match.index - 1] ?? "")) continue;
    add(+match[1], monthNumbers.get(match[3]), match.index, match.index + match[0].length);
    add(+match[2], monthNumbers.get(match[3]), match.index, match.index + match[0].length);
  }
  for (const match of text.matchAll(/(?<!\d)(\d{1,2})\.(\d{1,2})\.(\d{4})(?!\d)/gu)) {
    add(+match[1], +match[2], match.index, match.index + match[0].length);
  }
  for (const match of text.matchAll(/(?<![\d.])(\d{1,2})\.(\d{1,2})\.(?!\d)/gu)) {
    // A trailing-dot numeric date, not a time: the day cannot be an hour
    // boundary of a range, so reject when a time range touches it.
    const before = text.slice(Math.max(0, match.index - 8), match.index);
    const after = text.slice(match.index + match[0].length, match.index + match[0].length + 8);
    if (before.trimEnd().endsWith("-") || /^\s*-/.test(after)) continue;
    add(+match[1], +match[2], match.index, match.index + match[0].length);
  }
  return dates;
}
const isoDate = (year, month, day) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
function dateCandidates(date) {
  return [2026, 2027].map(year => isoDate(year, date.month, date.day))
    .filter(candidate => candidate >= "2026-11-01" && candidate <= editionUntil);
}
function verifyExceptionHours(entry, texts) {
  const pages = (Array.isArray(texts) ? texts : [texts])
    .map(text => ({ text, occurrences: rangesIn(text) }));
  for (const exception of entry.exceptions ?? []) {
    for (const interval of exception.intervals ?? []) {
      const verified = pages.some(({ text, occurrences }) => occurrences
        .filter(range => range.start === interval.start &&
          (range.end === interval.end ||
            // A holiday programme may state the start as a range and the
            // later close separately ("åbent alle dage 09.00-16.00
            // (tirsdag til kl. 18.00)"): the stated close boundary in
            // the same window verifies the derived interval end.
            new RegExp(`til kl\\.?\\s*${Math.floor(interval.end / 60)}` +
              `(?:[:.]${String(interval.end % 60).padStart(2, "0")})?\\b`, "u")
              .test(text.slice(range.index, range.index + 160))))
        .some(range => {
          const window = text.slice(Math.max(0, range.index - 240), range.index + 80);
          const candidates = datesIn(window).flatMap(dateCandidates).sort();
          const dated = candidates.some(candidate =>
            candidate >= exception.from && candidate <= exception.to);
          const holidayContext = holidayContextRe.test(window);
          // A holiday programme spanning the exception dates ("åbningstider
          // i julen fra d. 19. december - 3. januar: åbent alle dage ...")
          // dates the interval even when the exception day itself is not
          // printed next to it.
          const spanned = holidayContext && candidates.length > 1 &&
            candidates[0] <= exception.from && candidates.at(-1) >= exception.to;
          return dated || spanned || (holidayContext && candidates.length === 0);
        }));
      if (!verified) {
        throw new Error(`${entry.id}: published exception ${exception.from} ` +
          `${clock(interval.start)}-${clock(interval.end)} not verified on source page; re-review`);
      }
    }
  }
}
// Closure notices: explained only when scoped to a facility part or part of
// the day, dated inside a reviewed closed/unconfirmed exception, in the
// past, in a week outside the edition, a school-holiday policy backed by
// reviewed closed exceptions, a programme-table row, or on a weekday with
// no published hours. Anything else conflicts with applying the timetable
// and fails closed. Notices in other programmes' sections (salatbar,
// café) are not swim closures.
const partScoped = /vipper|rutsjebane|slide|diving board|rutsche|sprungbrett|seile|wellenbad|billetsalg|omklædning|sauna|dampbad|wellness|café|cafe|fitness|motionscenter|terapibassin|varmtvandsbassin|bølgebassin|wave pool|børnebassin|babybassin|strandbassin|grotten|det store bassin|store bassin|lille bassin|enkelte bassiner|\d+m-bassin|banesvømning|spring|kurbad|restaurant|reception/gu;
const partScopedAfter = /halgulv/u;
// The date cluster belonging to a notice: dates ending just before it
// ("24., 26. og 31. dec.: lukket", "1. januar er svømmehallen lukket") or
// starting just after it ("lukket den 15. januar", "lukket 24/12-26/12"),
// extended across list separators only - neighbouring programme rows with
// their own dates or times are not part of the notice. A hyphen/til span
// between cluster dates expands to every day in between.
function closureDates(text, match) {
  const dates = datesIn(text);
  // Dates stated after the notice are the notice's dates; dates before it
  // then belong to the preceding programme row and are not counted.
  let cluster = [];
  const afterText = text.slice(match.index + match[0].length, match.index + match[0].length + 40);
  if (/^\s*(?:den|d\.|fra|i perioden|\d)/u.test(afterText)) {
    const after = dates.filter(date => date.index >= match.index + match[0].length &&
      date.index - (match.index + match[0].length) <= 30).sort((a, b) => a.index - b.index);
    // "25. og 26. december lukket 27. december åbningstid: ..." - the date
    // after the notice starts the next programme row, it is not a closure
    // date; the notice's own dates precede it.
    if (after.length && !/^\s*(?:åbningstid|åbent)\b/u
      .test(text.slice(after[0].end, after[0].end + 30))) {
      cluster.push(after[0]);
      for (const date of after.slice(1)) {
        const gap = text.slice(cluster.at(-1).end, date.index);
        if (gap.length > 14 || !/^[\s,&.()-]*(?:og|samt|til)?[\s,&.()-]*$/u.test(gap)) break;
        cluster.push(date);
      }
    }
  }
  if (!cluster.length) {
    const before = dates.filter(date => date.end <= match.index && match.index - date.end <= 50)
      .sort((a, b) => b.end - a.end);
    if (before.length) {
      cluster.push(before[0]);
      for (const date of before.slice(1)) {
        const gap = text.slice(date.end, cluster.at(-1).index);
        if (gap.length > 14 || !/^[\s,&.()-]*(?:og|samt|til)?[\s,&.()-]*$/u.test(gap)) break;
        cluster.push(date);
      }
    }
  }
  // A dated closure whose dates all fall outside the edition window
  // (a past September swim meet, a March closure after the edition) does
  // not conflict with the timetable published now.
  if (cluster.length && !cluster.some(date => dateCandidates(date).length)) return null;
  const candidates = [...new Set(cluster.flatMap(dateCandidates))].sort();
  const expanded = new Set(candidates);
  // Only a pair of cluster dates actually joined by "-" or "til" in the
  // text ("24/12-26/12", "12. til og med den 31. december") expands to
  // every day between them; "&"-joined dates stay discrete.
  const ordered = [...cluster].sort((a, b) => a.index - b.index);
  for (let index = 1; index < ordered.length; index++) {
    const previous = ordered[index - 1];
    const current = ordered[index];
    const joined = previous.index === current.index
      ? /-|til/u.test(text.slice(previous.index, previous.end)) &&
        (text.slice(previous.index, previous.end).match(/\d{1,2}/gu) ?? []).length <= 2
      : /-|til/u.test(text.slice(previous.end, current.index));
    if (!joined) continue;
    for (const from of dateCandidates(previous)) {
      for (const to of dateCandidates(current)) {
        const spanDays = (Date.parse(to) - Date.parse(from)) / 86400000;
        if (spanDays > 1 && spanDays <= 62) {
          for (let day = 1; day < spanDays; day++) {
            expanded.add(new Date(Date.parse(from) + day * 86400000).toISOString().slice(0, 10));
          }
        }
      }
    }
  }
  return [...expanded].sort();
}
function weekOutsideEdition(week, today) {
  // A week-number closure ("uge 49 mandag-lørdag lukket", "uge 26 lukket
  // pga renovering") conflicts only when that ISO week overlaps the part
  // of the edition still ahead; past weeks and weeks after the edition
  // are explained.
  for (const year of [2026, 2027]) {
    const jan4 = Date.UTC(year, 0, 4);
    const monday = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * 86400000 +
      (week - 1) * 7 * 86400000;
    const from = new Date(monday).toISOString().slice(0, 10);
    const to = new Date(monday + 6 * 86400000).toISOString().slice(0, 10);
    if (to >= today && from <= editionUntil) return false;
  }
  return true;
}
function verifyNoConflictingClosure(entry, sections, today) {
  const closedOrUnconfirmed = (entry.exceptions ?? [])
    .filter(exception => exception.unconfirmed || exception.intervals?.length === 0);
  const publishedDays = new Set();
  for (const group of entry.hours) {
    group.week.forEach((day, index) => { if (day?.length) publishedDays.add(index); });
  }
  for (const section of sections) {
    if (section.kind === "other") continue;
    const text = section.text;
    for (const match of text.matchAll(/\b(lukket|aflyst|lukning|closed|geschlossen)\b/gu)) {
      const before = text.slice(Math.max(0, match.index - 140), match.index);
      const after = text.slice(match.index + match[0].length, match.index + match[0].length + 140);
      const window = before + match[0] + after;
      // Part-scoped when a facility part is named after any whole-hall
      // mention ("svømmehal & wellness - store bassin lukket ...").
      const partAt = [...before.slice(-80).matchAll(partScoped)].at(-1)?.index ?? -1;
      if (partAt > before.slice(-80).lastIndexOf("svømmehal")) continue;
      if (partScopedAfter.test(after.slice(0, 100))) continue;
      if (/(?:aften|morgen|formiddag|eftermiddag)\s*$/u.test(before.slice(-30))) continue;
      // A programme-table row ("mandag: lukket", "svømmehal mandag
      // lukket") is one programme's closed weekday; the weekly
      // verification above already proved the published swim times for
      // that day are on the page, or the seed publishes none that day.
      if (/(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)\s*:?\s*$/u.test(before.slice(-30))) continue;
      // Week-scoped and school-holiday-policy closures are scoped by
      // their own wording, not by neighbouring programme dates.
      // A week label after the notice scopes it only when the notice
      // carries no dates of its own; otherwise it belongs to the next
      // notice in the list ("25/12-26/12 2026 lukket uge 53 1/1 ...").
      const week = before.match(/uge\s*(\d{1,2})\b[^\d]{0,40}$/u) ??
        (datesIn(before.slice(-60)).length ? null
          : after.match(/^\s*(?:i\s+)?uge\s*(\d{1,2})\b/u));
      if (week) {
        if (weekOutsideEdition(+week[1], today)) continue;
        throw new Error(`${entry.id}: source page closure notice conflicts with timetable; re-review`);
      }
      // A school-holiday closure policy is explained by the reviewed
      // closed exceptions that already carry those holidays.
      if (/lukket i (?:alle )?skoleferier/u.test(window) &&
          closedOrUnconfirmed.some(exception => exception.to >= today)) continue;
      if (/^\s*:/u.test(after) && datesIn(after.slice(0, 200)).length) continue;
      const dates = closureDates(text, match);
      if (dates === null) continue; // Dated outside the edition window.
      const relevant = dates.filter(date => date >= today);
      if (relevant.length) {
        const explained = relevant.every(date => closedOrUnconfirmed
          .some(exception => date >= exception.from && date <= exception.to));
        if (!explained) {
          throw new Error(`${entry.id}: source page closure notice conflicts with timetable; re-review`);
        }
        continue;
      }
      if (dates.length) continue; // Past closure notice, no longer applies.
      // Stale news with an explicit past year is not a current closure.
      const years = [...window.matchAll(/\b(20\d{2})\b/gu)].map(item => +item[1]);
      if (years.length && years.every(year => year < +today.slice(0, 4))) continue;
      const weekday = [...window.matchAll(tokenRe)]
        .flatMap(token => tokenDays.get(token[1].replace(/\s+/gu, " ")));
      if (weekday.length && weekday.every(day => !publishedDays.has(day))) continue;
      if (weekday.some(day => publishedDays.has(day)) &&
          /(?:lukket|aflyst)[^.]{0,40}$/u.test(before) === false &&
          /(?:om|på)\s+(?:mandagen|tirsdagen|onsdagen|torsdagen|fredagen|lørdagen|søndagen)/u.test(window)) {
        throw new Error(`${entry.id}: source page closure notice conflicts with timetable; re-review`);
      }
      if (/holder lukket|er lukket|midlertidigt lukket|lukket i dag|lukket pga|lukket på grund|lukket indtil|lukket fra|lukket for offentlig|aflyst|lukning|genåbner|åbner igen|lukket om (?:mandagen|tirsdagen|onsdagen|torsdagen|fredagen|lørdagen|søndagen)/u
          .test(window) || /svømmehal|hallen|centret|badet/u.test(before.slice(-60))) {
        throw new Error(`${entry.id}: source page closure notice conflicts with timetable; re-review`);
      }
    }
  }
}
// An edition is the reviewed rendered source, not a few words that may
// survive when the operator adds a correction. Ignore script nonces,
// analytics, comments and formatting whitespace; retain semantic element
// boundaries, notice scoping, media, links, visibility and head identity.
const editionEvidence = {
  "dk-helle-hallen": ["5c3e7de538ca1e2d31bb56fed90636e3112f9cbfa62bbf0e7ab654107753a7d6"],
  "dk-oelgod-svoemmehal": ["3db60dc198517e0b4c0245e2ee815a16ef55119a1e0d02ba8fefb0f72463d359"],
  "dk-sportium-svoemmehal": ["6b8e94ddb8393c8012a0d03fae62ba21a16ce8a5601644cde629c77e08f2a448"],
  "dk-herning-svoemmehal": ["ca5b8b578d3bbda59b543170085160d9b739ca7e4957f0f0d07fdfd7203c329a"],
  "dk-snejbjerg-svoemmehal": ["3020a3810b122f7481b188576e6d442fb5105603416666d9a4cdb68bb911386f"],
  "dk-holstebro-svoemmecenter": ["011069ec292c8f6d589b1832148b843c70c8f19298b18c1c66eccd4ed8154d86"],
  "dk-ulfborg-svoemmehal": ["8524913ed94df06a95b93cf492c1bc2c1032e40d152def5cf012fce6a0fe96b3"],
  "dk-vinderup-svoemmehal": ["7b5a23393c8228067eb56f610e028c3d0ce6e0da966c6a2cd53e548d00c07f79"],
  "dk-ikast-svoemmecenter": ["36681df3d8fb4e66576324c21d36c1d1ca131182e2d9a4074e55fd80845f82a5","0c630c20f817a876994d2fd18e15d919ea3b4397d68de8b4989ee1d6509e291a"],
  "dk-struer-svoemmehal": ["e55219853fb58c23dee5e10b9f73a3a0f3ba9c7f76f259daeaef2d76e71eccd4"],
  "dk-sydthy-svoemmebad": ["35f97f993f26fdaaab02623e4eff62d289e698782ceac573aef0505cb0a0c541"],
  "dk-thyhallens-svoemmecenter": ["4d206679b54543db52b388c531ccc66186fcb6cdbef1d4b331cfa35a3df3bab4"],
  "dk-bjerringbro-svoemmehal": ["8853dde225c39b0351251a3869ed2f535656333e0a404015b4a0e98b13dc2fea"],
  "dk-skals-idraetscenter": ["0b252504a38373f75b9cd729ac69006fd64f2ee05d6d1dcdc89aebdcd9530051"],
  "dk-lystrup-svoemmehal": ["408f608d622752b49155ce380692a17aad9ba38c1c33801146788e637779485f"],
  "dk-braedstrup-svoemmehal": ["988b72d22ac3c17ff6e458b8bdfe9330378f017d206623a2ce343cc24b6d89e4"],
  "dk-roedding-centret": ["b52eb6149c1535cbc33dcedea8820578eed043f4ab74b771006118f25f2ce338"],
  "dk-sportscenter-danmark": ["c6e323c903fc07b133461229c1599a6a8dcb0e4c74ea0190c086c35b2a063ef8"],
  "dk-billund-bad": ["747e5426196fd94e9ed2f822e6e7dfc2a4d81f9187aba151703fcd3524ef9f68"],
  "dk-grindsted-svoemmehal": ["496d5ad6a60355a4010c875fbf4ebd31835f821bac0185e4bca20c37af5c496b","6f52439a8ff7cebdf5ba85833e9500ad8536bbe78bdf1d2f1ea3ef3020f0312e"],
  "dk-arrild-svoemmehal": ["8fe3a2d826c2545b397efdaa4fc202da7b92adaa5d3ef949230e1cce9428039b"],
  "dk-skaerbaekcentret-svoemmehal": ["aadb886a0f5a17e0f1f387da6b475ba26e9e28631e421e31f3325f39475428a5"],
  "dk-toender-svoemmehal": ["1179f06fc744a1c5230b88b3d07a03669c5c8a05d5996ca63a1592ae0b6dff75"],
  "dk-hammel-svoemmehal": ["d6646252fff634a34705b9cfa0e0d29cbd699c2abd8db27595d5e67efd08d77d"],
};
const editionAttrs = ["id", "class", "role", "aria-label", "aria-live", "aria-hidden", "hidden",
  "inert", "open", "style", "alt", "title", "src", "srcset", "data-src", "data-srcset", "poster", "background"];
const semantic = "h1,h2,h3,h4,h5,h6,article,aside,main,footer,header,nav,table,tr,td,th,p,li,dt,dd,details,summary,img,picture,source,video,iframe,object,embed,[role],[aria-live],[hidden],[aria-hidden],[inert],[style],[background]";
const normalizeEvidenceText = value => String(value ?? "").replace(/\s+/gu, " ").trim().normalize("NFC");
const evidenceHash = val => createHash("sha256").update(JSON.stringify(val)).digest("hex");
export function danish42Edition(html, address, winter = false, normalizeIkast = true) {
  const $ = load(String(html ?? ""));
  const head = $("head").first();
  const redirectsPage = $("meta[http-equiv]").toArray().some(node =>
    ($(node).attr("http-equiv") ?? "").trim().toLowerCase() === "refresh");
  const identity = [
    normalizeEvidenceText(head.find("title").text()),
    ...head.find('link[rel="canonical" i],base[href],meta[property="og:url" i]').toArray()
      .map(node => [node.name, $(node).attr("href") ?? $(node).attr("content")]),
  ];
  // Skals sends the same operational page with or without this exact
  // cookie-banner stylesheet depending on the request. Keep every other
  // stylesheet, visible notice, and canonical identity in the comparison.
  const optionalSkalsConsentStyle = address === "https://www.skalsidraetscenter.dk/svommehal/abningstider"
    ? "/media/plg_n3tcookieconsent/css/n3tconsentmanager.min.css?c7f9c2" : "";
  // Billund regenerates the same five Elementor stylesheet URLs with a
  // Unix timestamp. Keep the path, order and all other styles and markup.
  const stylesheet = node => {
    const href = $(node).attr("href") ?? "";
    // Ikast's two independently reviewed timetable pages regenerated these
    // exact Elementor assets on Dec 31. Their complete visible text, identity,
    // markup and links were unchanged. Normalize only the cache-busting value
    // for the previously reviewed paths; a new stylesheet, hidden element or
    // changed timetable still invalidates the edition.
    if (winter && normalizeIkast && node.name === "link") {
      const ikast = address === "https://svommecenter.dk/aabningstider-priser/"
        ? /^(https:\/\/svommecenter\.dk\/wp-content\/uploads\/elementor\/css\/post-(?:1492|1324|5561)\.css\?ver=)\d{10}$/u
        : address === "https://svommecenter.dk/"
          ? /^(https:\/\/svommecenter\.dk\/wp-content\/uploads\/elementor\/css\/post-(?:1492|226|5561)\.css\?ver=)\d{10}$/u
          : undefined;
      if (ikast) return href.replace(ikast, "$1revision");
    }
    return winter && address === "https://billund-bad.dk/aabningstider/" && node.name === "link"
      ? href.replace(/^(https:\/\/billund-bad\.dk\/wp-content\/uploads\/elementor\/css\/post-(?:29|99|68|71|54)\.css\?ver=)\d{10}$/u, "$1revision")
      : href;
  };
  const styles = $("style,link[rel~=stylesheet i]").toArray()
    .filter(node => node.name !== "link" || !optionalSkalsConsentStyle ||
      $(node).attr("href") !== optionalSkalsConsentStyle)
    .map(node => [node.name, stylesheet(node),
      normalizeEvidenceText($(node).text().replace(/\*wp_block_styles_on_demand_placeholder:[a-f0-9]+\*\//giu, ""))]);
  $("script,style").remove();
  // WordPress optimization toggles transparent placeholders and image-only
  // fallback duplicates; retain the rendered destination and its alt text.
  if (new URL(address).hostname === "sportscenterdk.com") {
    $("img[data-lazy-src]").each((_, node) => {
      const img = $(node);
      if (!/^data:image\/svg\+xml,%3Csvg%20xmlns=.+%3E%3C\/svg%3E$/u.test(img.attr("src") ?? "")) return;
      img.attr("src", img.attr("data-lazy-src"));
      if (img.attr("data-lazy-srcset")) img.attr("srcset", img.attr("data-lazy-srcset"));
      img.removeAttr("data-lazy-src data-lazy-srcset");
    });
    $("noscript").filter((_, node) => /^\s*<img\s[^>]+>\s*$/iu.test($(node).text())).each((_, node) => {
      const copy = load($(node).text(),{},false)("img").first();
      const mounted = $(node).prev("img");
      if (mounted.length && copy.attr("src") === mounted.attr("src") &&
          copy.attr("srcset") === mounted.attr("srcset") && copy.attr("alt") === mounted.attr("alt")) $(node).remove();
    });
  }
  const body = $("body");
  const tags = body.find(semantic).toArray().map(node => [
    node.name,
    normalizeEvidenceText($(node).contents().toArray().filter(child => child.type === "text").map(child => child.data).join(" ")),
    ...editionAttrs.map(attr => {
      const val = $(node).attr(attr);
      if (attr === "id" && node.name === "input" && /^[a-f0-9]{8}_ForgottenEmail$/u.test(val ?? "")) return "ForgottenEmail";
      if (attr === "alt" && new URL(address).hostname === "www.thyhallen.dk" && node.name === "img" &&
          $(node).closest("header").length &&
          $(node).attr("src") === "https://cdn2.gopublic.dk/thistedkommune/Media/638411868016353864/05 Thy Hallen logo med payoff 2023 pink.png" &&
          ["", "Thy Hallen. Sundhed - Fritid - Fællesskab"].includes(val)) return "Thy Hallen logo";
      if (attr === "id" && new URL(address).hostname === "www.thyhallen.dk" &&
          (node.name === "nav" || $(node).closest("nav").length)) {
        return val?.replace(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}(?=_menuItem\d+$|$)/iu, "generated-nav-id") ?? null;
      }
      return val ?? null;
    }),
  ]);
  const links = body.find("a[href]").toArray().map(node => {
    const value = $(node).attr("href");
    try {
      const url = new URL(value, address);
      if (url.pathname === "/cdn-cgi/l/email-protection" && /^#[a-f0-9]+$/iu.test(url.hash)) url.hash = "";
      return url.href;
    } catch { return value; }
  });
  return { digest: evidenceHash([identity, styles, normalizeEvidenceText(body.text()), tags, links]), links, redirectsPage };
}
function verifyEdition(entry, html, address, index, proof) {
  const edition = danish42Edition(html, address, proof === winterEditions[entry.id]);
  const approved = proof?.[index];
  const matches = digest => Array.isArray(approved) ? approved.includes(digest) : digest === approved;
  // Preserve earlier exact Ikast editions when their original digest, rather
  // than the newly normalized cache-token digest, was reviewed.
  const legacyIkast = !edition.redirectsPage && !matches(edition.digest) &&
    entry.id === "dk-ikast-svoemmecenter" && proof === winterEditions[entry.id] &&
    matches(danish42Edition(html, address, true, false).digest);
  if (edition.redirectsPage || !(matches(edition.digest) || legacyIkast)) {
    throw new Error(`${entry.id}: reviewed source edition or visible notice changed; re-review`);
  }
  return edition;
}


const publicProgramme = "Offentlig svømning";
const holidayProgramme = "Offentlig svømning i ferieprogrammet";
const after = (date, days) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
const dated = (from, to, start, end, label = publicProgramme) =>
  ({ from, to, label, kind: "swim", intervals: [{ start, end }] });
const suppress = (from, to, label) => ({ from, to, label, kind: "swim", unconfirmed: true });
const nullWeek = () => Array(7).fill(null);

function projectEdition(entry, source) {
  // Dated override labels are keys, not display prose. Keep generic closures
  // whole-venue, and attach each positive row to exactly its source programme.
  const groups = entry.hours.map(group => ({ ...group, source }));
  const schedule = (entry.exceptions ?? []).map(row => ({ ...row }));
  const positive = row => row.intervals?.length;
  const replace = (label, transform = row => row) => {
    for (let index = 0; index < schedule.length; index++) {
      if (positive(schedule[index])) schedule[index] = transform({ ...schedule[index], label });
      else delete schedule[index].label;
    }
  };
  const omitOrdinary = (from, to, include) => {
    for (const group of groups) {
      if (group.label === holidayProgramme || !include(group)) continue;
      const closures = schedule.filter(row => !row.label && row.intervals?.length === 0);
      let begin;
      for (let date = from; date <= after(to, 1); date = after(date, 1)) {
        const keep = date <= to && !closures.some(row => date >= row.from && date <= row.to);
        if (keep && !begin) begin = date;
        if (!keep && begin) {
          schedule.push(suppress(begin, after(date, -1), group.label));
          begin = undefined;
        }
      }
    }
  };
  const addHoliday = (from, to) => {
    omitOrdinary(from, to, () => true);
    groups.push({ kind: "swim", label: holidayProgramme, week: nullWeek(), notes: [], facilityOnly: true, source, validFrom: from, validTo: to });
  };
  const shorten = (row, minutes) => ({ ...row, intervals: row.intervals.map(value => ({ ...value, end: value.end - minutes })) });

  switch (entry.id) {
    case "dk-helle-hallen":
      replace(publicProgramme);
      omitOrdinary("2026-12-27", "2026-12-30", group => group.label !== publicProgramme);
      break;
    case "dk-ikast-svoemmecenter":
      replace(publicProgramme);
      omitOrdinary("2026-12-21", "2027-01-04", group => group.label !== publicProgramme);
      break;
    case "dk-braedstrup-svoemmehal":
      replace(publicProgramme);
      // Municipal/operator chart says the holiday programme covers all
      // three basins. It supersedes the usual restricted warm-pool/quiet slots.
      omitOrdinary("2026-12-18", "2027-01-04", group => group.label !== publicProgramme);
      break;
    case "dk-arrild-svoemmehal":
      replace(publicProgramme);
      omitOrdinary("2026-12-21", "2027-01-03", group => group.label !== publicProgramme);
      break;
    case "dk-skaerbaekcentret-svoemmehal":
      replace(publicProgramme);
      // The Christmas table has no adults-only marker; the starred
      // Wednesday quiet programme belongs to the separate ordinary edition.
      omitOrdinary("2026-12-21", "2027-01-03", group => group.label !== publicProgramme);
      break;
    case "dk-sportscenter-danmark":
      // Exact HTML and poster agree on hall hours; the operator explicitly
      // calls swimmers out 30 minutes before venue closing.
      replace(publicProgramme, row => shorten(row, 30));
      groups[0] = { ...groups[0], week: groups[0].week.map(day => day?.map(value => ({...value,end:value.end - 30})) ?? null) };
      break;
    case "dk-bjerringbro-svoemmehal": {
      // The pinned operator edition adds a separate dated swimming-pool
      // column for Christmas. The sauna hours do not follow that column.
      const christmasRows = [
        ["2026-12-22", [[360, 720]]], ["2026-12-23", [[960, 1260]]], ["2026-12-24", [[540, 780]]],
        ["2026-12-25", []], ["2026-12-26", []], ["2026-12-27", [[600, 960]]], ["2026-12-28", [[600, 1200]]],
        ["2026-12-29", [[600, 1200]]], ["2026-12-30", [[600, 1200]]], ["2026-12-31", []],
        ["2027-01-01", [[660, 900]]], ["2027-01-02", [[420, 540], [720, 960]]], ["2027-01-03", [[600, 960]]],
      ];
      schedule.splice(0, schedule.length,
        ...christmasRows.map(([date, times]) => ({
          from: date, to: date, kind: "swim", ...(times.length ? {label:publicProgramme} : {}),
          intervals: times.map(([start, end]) => ({ start, end: end - 15 })),
        })),
        { from: "2026-12-22", to: "2027-01-03", kind: "swim", label: "Stillesvømning (+15 år)", intervals: [] });
      for (const group of groups) {
        group.week = group.week.map(day => day?.map(value => ({ ...value, end: value.end - 15 })) ?? null);
      }
      break;
    }
    case "dk-grindsted-svoemmehal":
      replace(publicProgramme);
      break;
    case "dk-struer-svoemmehal": {
      replace(holidayProgramme, row => row.from === "2026-12-29"
        ? { ...row, intervals: row.intervals.filter(value => value.start !== 1200) }
        : row);
      const restricted = entry.hours.find(group => group.week.some(day => day?.some(value => value.restricted)));
      addHoliday("2026-12-24", "2027-01-01");
      // The ordinary Tuesday 20–22 is explicitly 16+; the holiday table
      // repeats the same slot without explaining any change to that limit.
      // Keep that published window separate and conservatively restricted.
      for (let index = schedule.length - 1; index >= 0; index--) {
        if (schedule[index].label === restricted.label && schedule[index].unconfirmed) schedule.splice(index, 1);
      }
      omitOrdinary("2026-12-24", "2026-12-28", group => group.label === restricted.label);
      schedule.push({ ...dated("2026-12-29", "2026-12-29", 1200, 1320, restricted.label),
          intervals: [{ start: 1200, end: 1320, restricted: true }] });
      break;
    }
    case "dk-sydthy-svoemmebad":
      // General holiday admission to the hall is not proof of any particular
      // basin/lane. The operator calls swimmers out 30 minutes before close.
      for (const [index, to] of [["2026-12-18", "2026-12-23"], ["2026-12-27", "2026-12-30"], ["2027-01-02", "2027-01-03"], ["2027-02-13", "2027-02-21"]]) {
        const row = schedule.find(item => item.from === index && !item.label && positive(item));
        row.label = holidayProgramme;
        row.to = to;
        row.intervals = row.intervals.map(value => ({ ...value, end: 990 }));
      }
      addHoliday("2026-12-18", "2027-01-03");
      groups.at(-1).validTo = "2027-02-21";
      groups.at(-1).week = nullWeek();
      // Winter holiday's separately published lane/stillesvømning sessions
      // retain their names; do not silently infer individual basin schedules.
      for (const group of groups.filter(group => group.label !== holidayProgramme)) {
        const groupRows = schedule.filter(row => row.label === group.label && row.from >= "2027-02-13" && positive(row));
        if (!groupRows.length) schedule.push(suppress("2027-02-13", "2027-02-21", group.label));
        else {
          schedule.push(suppress("2027-02-13", after(groupRows[0].from, -1), group.label));
          schedule.push(suppress(after(groupRows[0].to, 1), "2027-02-21", group.label));
        }
      }
      break;
    default:
      if (groups.length === 1) replace(groups[0].label);
      break;
  }
  // Published swimming/facility times are not proven ticket-sale limits.
  // An explicit unknown admission programme prevents a false Planner arrival.
  groups.push({ kind: "entry", label: "Billetsalg – sidste adgang ikke oplyst", week: nullWeek(), notes: [], source,
    validFrom: editionStart, validTo: editionUntil });
  // Catalogue consumers require at most one dated interval-bearing row
  // per day and programme. The row itself can contain several swim windows.
  for (const [index, row] of schedule.entries()) {
    if (!positive(row)) continue;
    if (schedule.slice(0, index).some(other => positive(other) && other.kind === row.kind &&
        other.label === row.label && row.from <= other.to && other.from <= row.to)) {
      throw new Error(`${entry.id}: overlapping dated swim rows; re-review`);
    }
  }
  return { hours: groups, exceptions: schedule };
}

function makeParser(entry) {
  return (html, source, id, extraHtml) => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
    if (today < editionStart || today > editionUntil) throw new Error(`${entry.id}: Danish 42 timetable needs review for the next edition`);
    if (source.url !== entry.url || id !== entry.id) throw new Error(`${entry.id}: source identity changed; re-review`);
    const winter = today >= winterFrom && winterEditions[entry.id];
    const approved = winter || editionEvidence[entry.id];
    const primaryEdition = verifyEdition(entry, html, entry.url, 0, approved);
    const text = tidy(String(html ?? ""));
    const identity = entry.name.toLowerCase().split(" ")[0];
    if (!text.includes(identity) && !text.replace(/ /gu, "").includes(identity)) throw new Error(`${entry.id}: venue identity not found on source page; re-review`);
    const extraUrl = winter && id === "dk-sportium-svoemmehal" ? sportiumHoliday : entry.extraUrl;
    if (extraUrl) {
      if (typeof extraHtml !== "string" || !extraHtml) throw new Error(`${entry.id}: holiday programme page ${extraUrl} unavailable; re-review`);
      if (!primaryEdition.links.includes(new URL(extraUrl).href)) throw new Error(`${entry.id}: official holiday programme no longer linked; re-review`);
      verifyEdition(entry, extraHtml, extraUrl, 1, approved);
      const name = id === "dk-sportium-svoemmehal" ? "varde svømmehal" : identity;
      if (!tidy(extraHtml).includes(name) && !tidy(extraHtml).replace(/ /gu,"").includes(name))
        throw new Error(`${entry.id}: venue identity not found on holiday programme page; re-review`);
    }
    const supplement = extraUrl ? {hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}} : {};
    if (winter) {
      const current = revisedDanishTimetable(entry, source, text, extraUrl && tidy(extraHtml), today);
      if (current) return {...current,...supplement};
    }
    for (const phrase of entry.phrases) {
      if (!text.includes(phrase)) throw new Error(`${entry.id}: reviewed timetable phrase "${phrase}" no longer on source page; re-review`);
    }
    const sections = programmeSections(html);
    verifyWeeklyHours(entry, sections);
    const texts = [text];
    if (entry.extraUrl) {
      texts.push(tidy(extraHtml));
      verifyNoConflictingClosure(entry, programmeSections(extraHtml), today);
    }
    verifyExceptionHours(entry, texts);
    verifyNoConflictingClosure(entry, sections, today);
    const result = projectEdition(entry, source);
    if (!winter) return result;
    return {...winterWaterTime(id,result,source,text,extraUrl && tidy(extraHtml)),...supplement};
  };
}
function fetchExtraPage(entry) {
  return async ({ fetchImpl = globalThis.fetch } = {}) => {
    const approved = new URL(entry.extraUrl).href;
    const response = await fetchSourceResponse(approved,
      { signal: AbortSignal.timeout(12000), headers: { accept: "text/html" } },
      (destination, options) => {
        if (destination.href !== approved) throw new Error(entry.id + ": unapproved holiday programme destination; re-review");
        return fetchImpl(destination.href, options);
      });
    if (response.headers.has("refresh") || response.url && response.url !== approved) {
      await response.body?.cancel();
      throw new Error(entry.id + ": holiday programme redirects; re-review");
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(entry.id + ": holiday programme page unavailable (HTTP " + response.status + ")");
    }
    return readSourceResponse(response, "text");
  };
}
const entries = [
 {
  "id": "dk-helle-hallen",
  "url": "https://hellehallen.dk/svoemmehal/",
  "name": "Helle Hallen",
  "phrases": [
   "lørdag kl. 10:00 - 12:00",
   "søndag kl. 10:00 - 12:00",
   "søndag kl. 14:00 - 16:00",
   "tirsdag kl. 19:00 - 21:00",
   "torsdag kl. 19:00 - 21:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1140,
       "end": 1260
      }
     ],
     [],
     [],
     [],
     [
      {
       "start": 600,
       "end": 720
      }
     ],
     [
      {
       "start": 600,
       "end": 720
      },
      {
       "start": 840,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften 1/9-31/3, over 14 år",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 1140,
       "end": 1260,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 840,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-oelgod-svoemmehal",
  "url": "https://www.oelgod-hallerne.dk/svm/bningstider1",
  "name": "Ølgod Svømmehal",
  "phrases": [
   "fredag: 06:00 - 8:00",
   "lørdag 07:00 - 9:00",
   "søndag 13:30 - 16:00",
   "torsdag 18:00 - 20:30 (19:40 - 20:30",
   "tirsdag og torsdag 18:00 - 20:30 (19:40 - 20:30 kun for voksne"
  ],
  "hours": [
   {
    "label": "Morgensvømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning (19:40-20:30 kun voksne)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1080,
       "end": 1180
      },
      {
       "start": 1180,
       "end": 1230,
       "restricted": true,
       "note": "kun voksne"
      }
     ],
     [],
     [
      {
       "start": 1080,
       "end": 1180
      },
      {
       "start": 1180,
       "end": 1230,
       "restricted": true,
       "note": "kun voksne"
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [],
     [],
     [
      {
       "start": 810,
       "end": 960
      }
     ],
     [
      {
       "start": 810,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-sportium-svoemmehal",
  "url": "https://sportium.dk/aabningstider/",
  "name": "Sportium Svømmehal",
  "phrases": [
   "mandag / montag / monday 05.30-08.00",
   "tirsdag / dienstag / tuesday 06.00-08.00",
   "lørdag / samstag / saturday 07.00-09.00",
   "søndag / sonntag / sunday 10.00-16.00",
   "tirsdag i uge 51 kl. 16.00-21.00",
   "ed. no waves in the wave pool 17.00-19.00",
   "svømmehal & wellness 19.00-21.00"
  ],
  "hours": [
   {
    "label": "Stillesvømning & Wellness; vipper/rutsjebane lukket, ingen bølger",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [
      {
       "start": 1140,
       "end": 1260
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Svømmehal & Wellness; 19-20 Emcare in large pool",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 960,
       "end": 1260
      }
     ],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 960,
       "end": 1260
      }
     ],
     [
      {
       "start": 1020,
       "end": 1140
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning; babysvømning 08:30-10 wave pool closed",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [],
     [],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-15",
    "to": "2026-12-15",
    "label": "Svømmehal & Wellness; 19-20 Emcare in large pool",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-herning-svoemmehal",
  "url": "https://herningbad.dk/aabningstider-i-svoemmehallen",
  "name": "Herning Svømmehal",
  "phrases": [
   "fredag kl. 06.00 - 19.00",
   "torsdag kl. 06.00 - 21.00",
   "helligdage kl. 08.00 - 16.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1140
      }
     ],
     [
      {
       "start": 480,
       "end": 960,
       "note": "also helligdage"
      }
     ],
     [
      {
       "start": 480,
       "end": 960,
       "note": "also helligdage"
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 720
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 720
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-snejbjerg-svoemmehal",
  "url": "https://www.snejbjergsvoemmehal.dk/aabningstider/",
  "name": "Snejbjerg Svømmehal",
  "phrases": [
   "søndag: 08:00 - 12:00",
   "lørdag: 09:00 - 11:00",
   "tirsdag: 18:30 - 20:30",
   "onsdag: 20:00 - 22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1110,
       "end": 1230
      }
     ],
     [
      {
       "start": 1200,
       "end": 1320
      }
     ],
     [],
     [],
     [
      {
       "start": 540,
       "end": 660
      }
     ],
     [
      {
       "start": 480,
       "end": 720
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-19",
    "to": "2027-01-04",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-02-13",
    "to": "2027-02-21",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-holstebro-svoemmecenter",
  "url": "https://holstebrosvoemmecenter.dk/aabningstider-og-priser",
  "name": "Holstebro Svømmecenter",
  "phrases": [
   "mandag: kl. 6.00-9.30",
   "torsdag: kl. 6.00-11.00",
   "fredag kl. 08.00-18.00",
   "mandag: kl. 6.00-9.30 og kl.12.00-20.00",
   "tirsdag: kl.6.00-9.30 og kl.12.00-21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 660
      },
      {
       "start": 720,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1200
      }
     ],
     [
      {
       "start": 480,
       "end": 1080
      }
     ],
     [
      {
       "start": 480,
       "end": 1080
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-23",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-03",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1080
     }
    ]
   },
   {
    "from": "2027-02-15",
    "to": "2027-02-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1080
     }
    ]
   }
  ]
 },
 {
  "id": "dk-ulfborg-svoemmehal",
  "url": "https://sportogfritidholstebro.dk/svoemmehallen/%C3%A5bningstider/",
  "name": "Ulfborg Svømmehal",
  "phrases": [
   "mandag: 6.00-8.00",
   "torsdag: 6.00-09.00",
   "tirsdag: 9.00-11.00",
   "søndag: 10.00-13.00",
   "onsdag: 18.00-21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 540,
       "end": 660
      }
     ],
     [
      {
       "start": 1080,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 540
      }
     ],
     [],
     [],
     [
      {
       "start": 600,
       "end": 780
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-vinderup-svoemmehal",
  "url": "https://www.vinderup-hallerne.dk/svoemmehallen/",
  "name": "Vinderup Svømmehal",
  "phrases": [
   "torsdag: 06.30 - 08.00",
   "tirsdag: 08.00 - 09.30",
   "søndag: 10.00 - 14.00",
   "lørdag: 10.30 - 13.00",
   "fredag: 15.00 - 18.00",
   "mandag: 17.00 - 20.00",
   "onsdag: 18.00 - 20.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1020,
       "end": 1200
      }
     ],
     [
      {
       "start": 480,
       "end": 570
      }
     ],
     [
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 390,
       "end": 480
      }
     ],
     [
      {
       "start": 900,
       "end": 1080
      }
     ],
     [
      {
       "start": 630,
       "end": 780
      }
     ],
     [
      {
       "start": 600,
       "end": 840
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-ikast-svoemmecenter",
  "url": "https://svommecenter.dk/aabningstider-priser/",
  "extraUrl": "https://svommecenter.dk/",
  "name": "Ikast Svømmecenter",
  "phrases": [
   "onsdag 6:00 - 7:45",
   "fredag 6:00 - 7:45 10:00 - 17:00",
   "torsdag 6:00 - 7:45 10:00 - 18:30",
   "onsdag 6:00 - 7:45 10:00 - 20:45",
   "torsdag 6:00 - 7:45 10:00 - 18:30 19:00 - 21:30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1245
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1245
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1245
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1110
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften (16 år +, ikke i skolernes ferier)",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 1140,
       "end": 1290,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-23",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 465
     },
     {
      "start": 600,
      "end": 1140
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 780
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1140
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 780
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-03",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2027-01-04",
    "to": "2027-01-04",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 465
     },
     {
      "start": 600,
      "end": 1140
     }
    ]
   }
  ]
 },
 {
  "id": "dk-struer-svoemmehal",
  "url": "https://struerenergipark.dk/svoemmehal/",
  "name": "Struer Svømmehal",
  "phrases": [
   "tirsdag den 29. dec. 06.00-08.00",
   "torsdag den 24. dec. 07.00-09.00",
   "søndag den 27. dec. 14.00-16.00",
   "torsdage kl. 15.00-17.00",
   "mandag den 28. dec. 18.00-20.00",
   "torsdage 18.30-20.00",
   "tirsdag den 29. dec. 06.00-08.00 & 20.00-22.00"
  ],
  "hours": [
   {
    "label": "Morgensvømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Eftermiddagssvømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 900,
       "end": 1020
      }
     ],
     [
      {
       "start": 900,
       "end": 1020
      }
     ],
     [
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 840,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Aftensvømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [],
     [],
     [
      {
       "start": 1110,
       "end": 1200
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Aftensvømning (min. 16 år)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1200,
       "end": 1320,
       "restricted": true
      }
     ],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 540
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "kind": "swim",
    "intervals": [
     {
      "start": 840,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "kind": "swim",
    "intervals": [
     {
      "start": 1080,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 1200,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-sydthy-svoemmebad",
  "url": "https://www.sydthy-svbad.dk/abningstider",
  "name": "Sydthy Svømmebad",
  "phrases": [
   "mandag d. 22/3 kl. 05.30 - 08.00",
   "onsdag: 09:00-17.00",
   "onsdag: 09:00-20:00",
   "åbningstider i vinterferien uge 7 fra den 13/2 til og med 21/2 åbent alle dage fra 10.00 - 17.00",
   "onsdag: 13:00-20.00",
   "torsdag: 05:30-08:00 & 15.00-18.45",
   "tirsdag: 15:00-20:00",
   "tirsdag: 16:00-20:00",
   "onsdag: 09:00-17.00 & 18.00- 19:30",
   "onsdag 19.30-21.30"
  ],
  "hours": [
   {
    "label": "Morgensvømning (store bassin og varmvandsbassinet)",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [],
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Det store bassin",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 780,
       "end": 1200
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      },
      {
       "start": 900,
       "end": 1200,
       "note": "krokodille bassinet er udlejet fra kl 18.00"
      }
     ],
     [
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 1170,
       "end": 1290
      }
     ],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Varmtvandsbassin",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [
      {
       "start": 960,
       "end": 1200
      }
     ],
     [
      {
       "start": 540,
       "end": 1020
      },
      {
       "start": 1080,
       "end": 1170
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      },
      {
       "start": 900,
       "end": 1125
      }
     ],
     [
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Grotten og strandbassin",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 540,
       "end": 1200
      }
     ],
     [
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-18",
    "to": "2026-12-23",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-03",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2027-02-13",
    "to": "2027-02-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2027-02-17",
    "to": "2027-02-17",
    "label": "Stillesvømning",
    "kind": "swim",
    "intervals": [
     {
      "start": 1170,
      "end": 1290
     }
    ]
   },
   {
    "from": "2027-02-18",
    "to": "2027-02-18",
    "label": "Morgensvømning (store bassin og varmvandsbassinet)",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 480
     }
    ]
   }
  ]
 },
 {
  "id": "dk-thyhallens-svoemmecenter",
  "url": "https://www.thyhallen.dk/aabningstider",
  "name": "Thyhallens Svømmecenter",
  "phrases": [
   "mandag: kl. 06.30 - 13.30 kl. 18.30 - 21.00 ingen banesvømning kl. 06.30 - 07.30",
   "onsdag: kl. 06.30 - 12.00",
   "mandag: kl. 06.30 - 13.30",
   "åbningstider i julen fra d. 19. december - 3. januar: åbent alle dage fra kl. 09.00-16.00",
   "onsdag: kl. 06.30 - 12.00 kl. 15.00 - 20.30",
   "mandag: kl. 06.30 - 13.30 kl. 18.30 - 21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 390,
       "end": 810,
       "note": "Ingen banesvømning 06.30-07.30; babysvømning 10.15-10.45 terapibassin lukket for øvrige; saunagus 07.00/18.30/19.30/20.30"
      },
      {
       "start": 1110,
       "end": 1260,
       "note": "Ingen banesvømning 06.30-07.30; babysvømning 10.15-10.45 terapibassin lukket for øvrige; saunagus 07.00/18.30/19.30/20.30"
      }
     ],
     [
      {
       "start": 390,
       "end": 810,
       "note": "Babysvømning 10.15-10.45 ingen adgang terapibassin; saunagus 11.00 (opstart 5/1)"
      }
     ],
     [
      {
       "start": 390,
       "end": 720,
       "note": "Aqua-fitness 08.30/09.30/11.00; saunagus 10.15/17.30/18.30/19.30; spring fra vipper 18.00-20.30"
      },
      {
       "start": 900,
       "end": 1230,
       "note": "Aqua-fitness 08.30/09.30/11.00; saunagus 10.15/17.30/18.30/19.30; spring fra vipper 18.00-20.30"
      }
     ],
     [
      {
       "start": 390,
       "end": 450,
       "note": "Saunagus 18.30/19.30; spring fra vipper 15.00-20.30"
      },
      {
       "start": 900,
       "end": 1230,
       "note": "Saunagus 18.30/19.30; spring fra vipper 15.00-20.30"
      }
     ],
     [
      {
       "start": 390,
       "end": 450,
       "note": "Ingen banesvømning 06.30-07.30 (note: babysvømning 11.00-11.30 stated though outside listed swim intervals — conflict); saunagus 07.00/18.30; spring 15.00-20.30"
      },
      {
       "start": 900,
       "end": 1230,
       "note": "Ingen banesvømning 06.30-07.30 (note: babysvømning 11.00-11.30 stated though outside listed swim intervals — conflict); saunagus 07.00/18.30; spring 15.00-20.30"
      }
     ],
     [
      {
       "start": 540,
       "end": 960,
       "note": "Saunagus 11.00 & 15.00; spring fra vipper 09.00-16.00; lukket 26/9-27/9 pga svømmestævne (past)"
      }
     ],
     [
      {
       "start": 540,
       "end": 960,
       "note": "Saunagus 11.00 & 15.00; spring fra vipper 09.00-16.00; lukket 26/9-27/9 pga svømmestævne (past)"
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-19",
    "to": "2026-12-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-28",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-03",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   }
  ]
 },
 {
  "id": "dk-bjerringbro-svoemmehal",
  "url": "https://bjerringbroip.dk/aabningstider/",
  "name": "Bjerringbro Svømmehal",
  "phrases": [
   "mandag 06.00 - 08.00",
   "lørdag 07.00 - 09.00",
   "onsdag 09.00 - 10.00",
   "tirsdag 06.00 - 08.00 09.30 - 12.00",
   "søndag 10.00 - 16.00",
   "onsdag 09.00 - 10.00 11.00 - 12.00",
   "lørdag 07.00 - 09.00 12.00 - 16.00",
   "onsdag 09.00 - 10.00 11.00 - 12.00 16.00 - 21.00",
   "fredag 06.00 - 08.00 18.00 - 20.00",
   "mandag 06.00 - 08.00 18.00 - 21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 570,
       "end": 720,
       "note": "Varmtvandsbassinet optaget 09.00-11.00"
      }
     ],
     [
      {
       "start": 540,
       "end": 600
      },
      {
       "start": 660,
       "end": 720
      },
      {
       "start": 960,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 540,
       "end": 600
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 420,
       "end": 540
      },
      {
       "start": 720,
       "end": 960
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning (+15 år)",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1080,
       "end": 1260,
       "restricted": true,
       "note": "stillesvømning (+15 år)"
      }
     ],
     [],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-skals-idraetscenter",
  "url": "https://www.skalsidraetscenter.dk/svommehal/abningstider",
  "name": "Skals Idrætscenter",
  "phrases": [
   "søndag 09.00 - 11.00",
   "fredag 14.00 - 15.00",
   "lørdag 14.00 - 16.00",
   "onsdag 15.00 - 17.00",
   "mandag 20.00 - 22.00",
   "onsdag 15.00 - 17.00 21.00 - 22.30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1200,
       "end": 1320
      }
     ],
     [],
     [
      {
       "start": 900,
       "end": 1020
      },
      {
       "start": 1260,
       "end": 1350
      }
     ],
     [],
     [
      {
       "start": 900,
       "end": 1020
      }
     ],
     [
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 540,
       "end": 660
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Kun seniorer 60+",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [],
     [
      {
       "start": 840,
       "end": 900,
       "restricted": true
      }
     ],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-lystrup-svoemmehal",
  "url": "https://www.lystrupsvoemning.dk/offentlig-svoemning/",
  "name": "Lystrup Svømmehal",
  "phrases": [
   "onsdag kl. 06:00 - 08:00",
   "lørdag kl. 08:00 - 10:30",
   "søndag kl. 09:00 - 10:00",
   "lørdag kl. 12:00 - 18:00",
   "mandag kl. 12.30-15.00",
   "torsdag kl. 19.30 - 21:30",
   "tirsdag kl. 19:45 - 20:45",
   "mandag kl. 20:00 - 21:30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 750,
       "end": 900,
       "note": "kun varmtvandsbassin"
      }
     ],
     [],
     [
      {
       "start": 750,
       "end": 900,
       "note": "kun varmtvandsbassin"
      }
     ],
     [],
     [
      {
       "start": 750,
       "end": 900,
       "note": "kun varmtvandsbassin"
      }
     ],
     [
      {
       "start": 720,
       "end": 1080,
       "note": "begge bassiner – 25m-bassin lukket 15:00-17:00"
      }
     ],
     [
      {
       "start": 720,
       "end": 1080,
       "note": "begge bassiner"
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "VoksenMotion",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1200,
       "end": 1290,
       "restricted": true
      }
     ],
     [
      {
       "start": 1185,
       "end": 1245,
       "restricted": true,
       "note": "halvdelen AquaFitness"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "restricted": true
      },
      {
       "start": 1170,
       "end": 1290,
       "note": "varmtvandsbassin åbner først 20.30",
       "restricted": true
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 1170,
       "end": 1290,
       "restricted": true,
       "note": "kun 25m-bassin, ingen sauna"
      }
     ],
     [],
     [
      {
       "start": 480,
       "end": 630,
       "restricted": true
      }
     ],
     [
      {
       "start": 540,
       "end": 600,
       "restricted": true
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-braedstrup-svoemmehal",
  "url": "https://sportshallerne.dk/aabningstider-og-priser/",
  "name": "Brædstrup Svømmehal",
  "phrases": [
   "mandag morgensvøm 06.00 - 07.45",
   "søndag 10.00 - 15.30",
   "mandag 10.30 - 12.30",
   "lørdag 10.30 - 14.15",
   "fredag 11.15 - 12.45",
   "tirsdag 15.00 - 17.15",
   "tirsdag 15.00 - 17.15 / / 18.30 - 21.00",
   "stilleaften 16+ 19.00 - 21.00"
  ],
  "hours": [
   {
    "label": "Morgensvøm",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 465,
       "note": "alle 3 bassiner"
      }
     ],
     [],
     [],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 900,
       "end": 1035
      },
      {
       "start": 1110,
       "end": 1260
      }
     ],
     [],
     [],
     [
      {
       "start": 675,
       "end": 765,
       "note": "fredag aften ung aften uge 45-11"
      },
      {
       "start": 1110,
       "end": 1260,
       "note": "fredag aften ung aften uge 45-11"
      }
     ],
     [
      {
       "start": 630,
       "end": 855
      }
     ],
     [
      {
       "start": 600,
       "end": 930
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften 16+",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 1140,
       "end": 1260,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Ekstra åbent varmtvandsbassin (kun voksne og voksne med små børn)",
    "kind": "swim",
    "week": [
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-18",
    "to": "2026-12-18",
    "label": "Juleferie 18/12-4/1, alle 3 bassiner; aften lukket",
    "kind": "swim",
    "intervals": [
     {
      "start": 675,
      "end": 765
     }
    ]
   },
   {
    "from": "2026-12-19",
    "to": "2026-12-22",
    "label": "Juleferie, alle 3 bassiner",
    "kind": "swim",
    "intervals": [
     {
      "start": 630,
      "end": 855
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-26",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-30",
    "label": "Juleferie, alle 3 bassiner",
    "kind": "swim",
    "intervals": [
     {
      "start": 630,
      "end": 855
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-04",
    "label": "Juleferie, alle 3 bassiner",
    "kind": "swim",
    "intervals": [
     {
      "start": 630,
      "end": 855
     }
    ]
   }
  ]
 },
 {
  "id": "dk-roedding-centret",
  "url": "https://rcentret.dk/om-os/aabningstider/",
  "name": "Rødding Centret",
  "phrases": [
   "morgensvømning 08:00-12.00 - alle er velkomne 06.00-08.00",
   "morgensvømning 08:00-10.00",
   "morgensvømning 08:00-12.00",
   "søndag 10:00-17:00",
   "lørdag 13:00-17:00",
   "morgensvømning 15.00-18.00",
   "tirsdag 20:00-22:00 - alle er velkomne 20.00-22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480,
       "note": "06-08 morgensvømning; helsebad only 06-08+09-10"
      },
      {
       "start": 480,
       "end": 720,
       "note": "06-08 morgensvømning; helsebad only 06-08+09-10"
      }
     ],
     [],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 900,
       "end": 1080
      }
     ],
     [],
     [
      {
       "start": 360,
       "end": 480,
       "note": "helsebad 06-08+15-18 only"
      },
      {
       "start": 480,
       "end": 600,
       "note": "helsebad 06-08+15-18 only"
      },
      {
       "start": 900,
       "end": 1080,
       "note": "helsebad 06-08+15-18 only"
      }
     ],
     [
      {
       "start": 780,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning (alle er velkomne)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1200,
       "end": 1320
      }
     ],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-sportscenter-danmark",
  "url": "https://sportscenterdk.com/information/aabningstider/",
  "name": "Sportscenter Danmark",
  "phrases": [
   "fredag den 16. okt. 05.30-20.00",
   "mandag den 12. okt. 05.30-22.00",
   "lørdag den 10. okt. 07.00-20.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1200
      }
     ],
     [
      {
       "start": 420,
       "end": 1200
      }
     ],
     [
      {
       "start": 420,
       "end": 1200
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-19",
    "to": "2026-12-19",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-20",
    "to": "2026-12-20",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 930
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 930
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1200
     }
    ]
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   }
  ]
 },
 {
  "id": "dk-billund-bad",
  "url": "https://billund-bad.dk/aabningstider/",
  "name": "Billund Bad",
  "phrases": [
   "mandag 06.00 - 07.45",
   "lørdag 07.00 - 09.00",
   "lørdag 10.00 - 15.00",
   "tirsdag 10.30 - 11.45",
   "torsdag 10.30 - 11.45 14.00 - 16.30",
   "tirsdag 10.30 - 11.45 14.00 - 17.30",
   "fredag 18.00 - 21.00"
  ],
  "hours": [
   {
    "label": "Morgensvømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Svømmehal/Wellness",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 630,
       "end": 705
      },
      {
       "start": 840,
       "end": 1050
      }
     ],
     [],
     [
      {
       "start": 630,
       "end": 705
      },
      {
       "start": 840,
       "end": 990
      }
     ],
     [
      {
       "start": 1080,
       "end": 1260
      }
     ],
     [
      {
       "start": 600,
       "end": 900
      }
     ],
     [
      {
       "start": 600,
       "end": 900
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-grindsted-svoemmehal",
  "url": "https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/",
  "extraUrl": "https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/",
  "name": "Grindsted Svømmehal",
  "phrases": [
   "mandag 05.45-08.00",
   "lørdag 07.00-08.30",
   "søndag 09.00-15.00",
   "onsdag 05.45-08.00 / 11.00-12.00",
   "lørdag 07.00-08.30 / 12.00-16.00",
   "tirsdag 05.45-08.00 / 13.15-18.30",
   "mandag 05.45-08.00 / 14.00-16.00",
   "fredag 05.45-08.00 / 17.00-21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 840,
       "end": 960,
       "note": "14-16 forbeholdt handicappede - men alle er velkomne"
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 795,
       "end": 1110
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 660,
       "end": 720
      },
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 1020,
       "end": 1260
      }
     ],
     [
      {
       "start": 420,
       "end": 510
      },
      {
       "start": 720,
       "end": 960
      }
     ],
     [
      {
       "start": 540,
       "end": 900
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Juleferie; varmtvand kun 10:00-15:00",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 1110
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-30",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Juleferie; ingen morgensvømning",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 720
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 510
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 900
     }
    ]
   }
  ]
 },
 {
  "id": "dk-arrild-svoemmehal",
  "url": "https://arrild-svoemmehal.dk/information/aabningstider/",
  "name": "Arrild Svømmehal",
  "phrases": [
   "tirsdag: kl. 10 - 12",
   "søndag: kl. 10 - 16",
   "lørdag d. 2/1: kl. 13.00-17.00",
   "onsdag: kl. 15 - 18",
   "fredag: kl. 15 - 19",
   "tirsdag: kl. 10 - 12 & 15 - 20",
   "stilleaften +18 år: kl. 18.30 - 20.30",
   "onsdag: kl. 15 - 18.30 & stilleaften +18 år: kl. 18.30 - 20.30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 600,
       "end": 720
      },
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 900,
       "end": 1110
      }
     ],
     [
      {
       "start": 600,
       "end": 720
      },
      {
       "start": 900,
       "end": 1080
      }
     ],
     [
      {
       "start": 900,
       "end": 1140
      }
     ],
     [
      {
       "start": 780,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften 18+",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 1110,
       "end": 1230,
       "restricted": true
      }
     ],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 720
     },
     {
      "start": 900,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 900,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 780,
      "end": 1020
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   }
  ]
 },
 {
  "id": "dk-skaerbaekcentret-svoemmehal",
  "url": "https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen",
  "name": "Skærbækcentret Svømmehal",
  "phrases": [
   "tirsdag/dienstag/tuesday 06-08",
   "tirsdag/dienstag/tuesday 06-08 10-12",
   "lørdag/samstag/saturday 10-17",
   "tirsdag/dienstag/tuesday 06-08 10-12 14-16",
   "onsdag/mittwoch/wedensday 10-12 14-16 18-21",
   "tirsdag/dienstag/tuesday 06-08 10-12 14-16 19-21",
   "mandag/montag/monday 14.30-16 19.30-21"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 870,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026, special weeks/holidays excepted"
      },
      {
       "start": 1170,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026, special weeks/holidays excepted"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 600,
       "end": 720,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 840,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 1140,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 720,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 840,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 870,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 720,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 840,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 1140,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 1020,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 1140,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 1020,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ]
    ],
    "validFrom": "2026-10-19",
    "validTo": "2026-12-20",
    "notes": []
   },
   {
    "label": "Stilleaften - kun for voksne",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 1080,
       "end": 1260,
       "restricted": true,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-10-19",
    "validTo": "2026-12-20",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 780
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 780,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 780
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Januar 2027",
    "kind": "swim",
    "intervals": [
     {
      "start": 780,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Januar 2027",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Januar 2027",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   }
  ]
 },
 {
  "id": "dk-toender-svoemmehal",
  "url": "https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",
  "name": "Tønder Svømmehal",
  "phrases": [
   "mandag morgen: 06:00 - 08:00",
   "helligdage: 10.30-16.00",
   "mandag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00",
   "onsdag morgen: 06:00 - 08:00 eftermiddag/aften 14:00-20:00",
   "mandag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00 aften: 18:00 - 20:00",
   "torsdag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00 aften: 18:00 - 21:00 (fra kl. 20:00 - 21:00",
   "tirsdag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00 aften: 20:00 - 22:00 ( fra kl. 21:00 - 22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      },
      {
       "start": 1200,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "Uge 9-12 ingen åbningstid fra kl. 16-18 (weeks 9-12: no opening 16:00-18:00 within this interval)"
      },
      {
       "start": 840,
       "end": 1200,
       "note": "Uge 9-12 ingen åbningstid fra kl. 16-18 (weeks 9-12: no opening 16:00-18:00 within this interval)"
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "only morning published ordinary Friday"
      }
     ],
     [
      {
       "start": 630,
       "end": 960
      }
     ],
     [
      {
       "start": 630,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Aften (kun voksne over 16 år)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1260,
       "end": 1320,
       "restricted": true
      }
     ],
     [],
     [
      {
       "start": 1200,
       "end": 1260,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-hammel-svoemmehal",
  "url": "https://hichammel.dk/svoemmehal/",
  "name": "Hammel Svømmehal",
  "phrases": [
   "mandag 21/12-26: 06:00 - 08:00",
   "onsdag: 06:00 - 08:00 09:00 - 10:00",
   "lørdag: 10:00 - 16:00",
   "mandag: 06:00 - 08:00 11:00 - 12:00",
   "fredag: 06:00 - 08:00 11:00 - 12:00 14:00 - 15:00",
   "tirsdag: 11:00 - 12:00 14:30 - 15:30",
   "stillesvømning 11:00 - 12:00 14:30 - 16:00",
   "åbningstider d. 26/02-2027 kl. 18.00 - 20.00",
   "stillesvømning 11:00 - 12:00 14:30 - 16:00 20:00 - 21:30",
   "stillesvømning 20:30 - 22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 660,
       "end": 720
      }
     ],
     [
      {
       "start": 660,
       "end": 720,
       "note": "14:30-15:30 Stillesvømning"
      },
      {
       "start": 870,
       "end": 930,
       "note": "14:30-15:30 Stillesvømning"
      },
      {
       "start": 1230,
       "end": 1320,
       "note": "14:30-15:30 Stillesvømning"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 540,
       "end": 600,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 660,
       "end": 720,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 870,
       "end": 960,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 1200,
       "end": 1290,
       "note": "09-10 and 20-21:30 Stillesvømning"
      }
     ],
     [
      {
       "start": 660,
       "end": 720
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "14-15 Stillesvømning"
      },
      {
       "start": 660,
       "end": 720,
       "note": "14-15 Stillesvømning"
      },
      {
       "start": 840,
       "end": 900,
       "note": "14-15 Stillesvømning"
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 660,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "kind": "swim",
    "intervals": [
     {
      "start": 660,
      "end": 900
     },
     {
      "start": 1080,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-27",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 }
];
export const danish42Pools = entries.map(entry => ({
  id: entry.id, url: entry.url, parse: makeParser(entry),
  ...(entry.extraUrl ? { extraUrl: entry.extraUrl, extra: fetchExtraPage(entry) } : {}),
  ...(["dk-grindsted-svoemmehal","dk-vinderup-svoemmehal"].includes(entry.id) && {
    retainRegular: (section, result) => retainRegularDanishWeek(entry,section,result),
  }),
  ...(entry.id === "dk-skaerbaekcentret-svoemmehal" && {retainRegular: retainSkaerbaekHoliday}),
  ...(entry.id === "dk-sportium-svoemmehal" && {
    extraUrl: sportiumHoliday, extra: fetchExtraPage({...entry,extraUrl:sportiumHoliday}),
  }),
}));
