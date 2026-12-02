import { load } from "cheerio";
import geography from "../data/sweden-geography.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };
import { advertisedPreview, normal, parseContact, parseWeek } from "./stockholm.mjs";

const municipalityNames = new Map(geography.municipalities);
const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const weekdayStart = new RegExp("^(" + weekdays.join("|") + ")", "iu");
const months = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const emptyWeek = () => Array(7).fill(null);

function minutes(h, m = "0") {
  return Number(m) < 60 && Number(h) <= 24 ? Number(h) * 60 + Number(m) : NaN;
}

function clockRanges(text) {
  const clean = text.replace(/\([^)]*\)/gu, "");
  const ranges = clean.matchAll(/(?<!\d)(\d{1,2})(?:[.:](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[.:](\d{2}))?(?![\d.:])/gu);
  const intervals = [];
  for (const [, startHour, startMinute, endHour, endMinute] of ranges) {
    if (!startMinute && !endMinute) continue;
    const start = minutes(startHour, startMinute);
    const end = minutes(endHour, endMinute);
    if (!Number.isFinite(start) || end > 1440 || !(start < end)) throw new Error("Invalid published hours: " + text);
    intervals.push({ start, end });
  }
  return intervals.length || /\b(?:stäng[dt]|closed|ej öppet)\b/iu.test(clean) ? intervals : null;
}

function dateOf(text, today, year) {
  const number = text.match(/(?<!\d)(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/u);
  const name = text.match(/(?<!\d)(\d{1,2})\s+([\p{L}]+)\.?(?:\s+(20\d{2}))?/u);
  const day = Number(number?.[1] ?? name?.[1]);
  const month = number ? Number(number[2]) : months.indexOf(name?.[2].toLowerCase().slice(0, 3).replace("oct", "okt") ?? "") + 1;
  if (!day || !month || month > 12) return;
  const currentYear = Number(today.slice(0, 4));
  const explicitYear = Number(number?.[3] ?? name?.[3] ?? year);
  const candidates = (explicitYear ? [explicitYear] : [currentYear - 1, currentYear, currentYear + 1])
    .map(candidate => [candidate, month, day].map(value => String(value).padStart(2, "0")).join("-"))
    .filter(candidate => Number.isFinite(Date.parse(candidate)) && Number(new Date(candidate).toISOString().slice(8, 10)) === day)
    .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(today)) - Math.abs(Date.parse(b) - Date.parse(today)));
  return candidates[0];
}

function lines($, node) {
  return $(node).toArray().flatMap(element => {
    const copy = $(element).clone();
    copy.find("br").replaceWith("\n");
    copy.find("p,li,h2,h3").each((_, child) => { $(child).prepend("\n"); $(child).append("\n"); });
    return copy.text().split("\n").map(normal).filter(Boolean);
  });
}

function heading($, pattern) {
  const match = new RegExp(pattern, "iu");
  const scope = $("main").length ? $("main") : $("body");
  return scope.find("h1,h2,h3,h4").filter((_, node) => match.test(normal($(node).text()))).first();
}

function makeGroup({ label, kind, poolKind, poolLength }, week, source) {
  return { label, kind, ...(poolKind ? { poolKind } : {}), ...(poolLength ? { poolLength } : {}), week, source, notes: [] };
}

function addOverride(exceptions, group, date, intervals) {
  if (date && intervals !== null) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, intervals });
}

function parseActic($, venue, source, today) {
  const tabs = venue.format === "acticTabs";
  const lists = $(tabs ? "#oppettider .page-component-center-open-hours-item" : ".list-opening-hours").toArray();
  const entry = [];
  const exceptions = [];
  const exceptionLists = [];
  for (const list of lists) {
    const rows = tabs ? $(list).find("ul").first().children("li") : $(list).children("li").slice(1);
    const header = $(list).children("li").first();
    const label = normal(header.find("span").first().text() || header.text()).replace(/\s+idag.*$/iu, "");
    const kind = /^Kassan$/iu.test(label) ? "entry" : /^(?:Bassängen|Bad|Äventyrsbad)$/iu.test(label) ? "swim" : /^Gym$/iu.test(label) ? "gym" : "";
    if (!kind) {
      if (/^Avvikande tider$/iu.test(label)) exceptionLists.push(rows.toArray());
      continue;
    }
    const poolKind = label === "Äventyrsbad" ? "leisure" : (label === "Bad" ? "lap" : undefined);
    const week = emptyWeek();
    rows.each((_, node) => {
      const row = normal($(node).text());
      const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
      if (day >= 0) week[day] = clockRanges(row);
    });
    if (week.some(value => value === null)) throw new Error("Incomplete Actic timetable: " + label);
    entry.push(makeGroup({ label, kind, poolKind }, week, source));
  }
  for (let index = 0; index < exceptionLists.length; index++) {
    const groups = entry.filter(group => index === 0 ? group.kind === "swim" : group.kind === "gym");
    for (const node of exceptionLists[index]) {
      const cells = $(node).find("span").toArray().map(element => normal($(element).text()));
      const date = dateOf(cells[0] ?? "", today);
      const intervals = clockRanges(cells.slice(1).join(" "));
      for (const group of groups) addOverride(exceptions, group, date, intervals);
    }
  }
  return { hours: entry, exceptions };
}

function parseOsmo($, source, today) {
  const group = makeGroup({ label: "Simhall", kind: "swim" }, emptyWeek(), source);
  const split = rows => {
    const groups = [];
    for (const line of rows) {
      if (weekdayStart.test(line) || /^(julafton|nyårsafton)/iu.test(line)) groups.push({ day: line, times: [] });
      else if (groups.length) groups.at(-1).times.push(line);
    }
    return groups;
  };
  const publicSwim = rows => rows.flatMap(row =>
    /\b(?:vattengympa|vattenträning)\b/iu.test(row) ? [] : clockRanges(row) ?? []);
  const weekly = heading($, "^Ordinarie öppettider").nextUntil("h2,h3", "p");
  for (const { day, times } of split(lines($, weekly))) {
    for (const [index, weekday] of weekdays.entries()) {
      if (day.toLowerCase().includes(weekday)) group.week[index] = publicSwim(times);
    }
  }
  const exceptions = [];
  for (const { day, times } of split(lines($, heading($, "^Öppettider under Jullovet").next()))) {
    const dated = [...day.matchAll(/\b(\d{1,2})(?:\s+(januari|december))?\b/giu)];
    if (!dated.length) continue;
    const defaultMonth = dated.at(-1)[2];
    for (const [, number, month] of dated) {
      const date = dateOf(number + " " + (month ?? defaultMonth), today);
      if (!date) continue;
      const weekday = weekdays.indexOf(day.match(weekdayStart)?.[0].toLowerCase());
      if (weekday >= 0 && (new Date(date).getUTCDay() + 6) % 7 !== weekday) continue;
      if (Math.abs(Date.parse(date) - Date.parse(today)) < 45 * 86_400_000) addOverride(exceptions, group, date, publicSwim(times));
    }
  }
  return { hours: [group], exceptions };
}

function parseTorvalla($, source) {
  const groups = [
    ["^Receptionens", "Reception", "entry"],
    ["^Stora bassängens", "Stora bassängen", "swim", "lap"],
    ["^Undervisningsbassängens", "Undervisningsbassäng", "swim", "teaching"],
    ["^Äventyrsplaskens", "Äventyrsplask", "swim", "leisure"],
  ];
  const hours = groups.map(([pattern, label, kind, poolKind]) => {
    const part = heading($, pattern).closest(".faq-block").find(".faq-block__body");
    const simple = parseWeek(lines($, part));
    const week = emptyWeek();
    if (part.find("h3").length) {
      const dates = part.find("h3").toArray();
      for (const node of dates) {
        const day = weekdays.indexOf(normal($(node).text()).toLowerCase());
        if (day < 0) continue;
        const values = lines($, $(node).nextUntil("h3"));
        week[day] = values.filter(line => !/vattenträning|endast bokad|endast simskola/iu.test(line)).flatMap(line => clockRanges(line) ?? []);
      }
    }
    return makeGroup({ label, kind, poolKind }, week.some(value => value !== null) ? week : simple, source);
  });
  return { hours };
}

function parseHeadedWeek($, venue, source, today) {
  const hours = venue.groups.map(spec => {
    const rows = lines($, heading($, spec.heading).nextUntil("h1,h2,h3,h4", "p,ul,div"))
      .map(line => line.replace(/\s+klockan\s+/iu, " "));
    return makeGroup(spec, parseWeek(rows), source);
  });
  const holidayRows = lines($, heading($, "^Avvikande öppettider").nextUntil("h2,h3", "p,ul,div"));
  const exceptions = [];
  for (const row of holidayRows) {
    if (/relax|gym|shop|simskola|kafé/iu.test(row)) continue;
    const date = dateOf(row, today);
    for (const group of hours.filter(group => group.kind === "swim" || group.kind === "entry")) {
      addOverride(exceptions, group, date, clockRanges(row.replace(/^\d{1,2}\/\d{1,2}\s*[-–]\s*/u, "")));
    }
  }
  return { hours, exceptions };
}

function tableRows($, table) {
  return $(table).find("tr").toArray().map(row => $(row).children("th,td").toArray().map(cell => lines($, cell).join(" ")));
}

function parseBotkyrka($, source, today) {
  const specs = [
    { label: "Motionssim", kind: "swim", poolKind: "lap" },
    { label: "Bad och lek", kind: "swim", poolKind: "leisure" },
    { label: "Gym", kind: "gym" },
    { label: "Reception", kind: "entry" },
  ];
  const tables = $("main table").toArray().map(table => tableRows($, table))
    .filter(([header]) => header?.length === 5 && /motionssim/iu.test(header[1]) && /reception/iu.test(header[4]));
  const ordinary = tables.find(([, row]) => row && /^mån\.?$/iu.test(row[0]));
  const hours = specs.map((spec, column) => {
    const week = emptyWeek();
    for (const [label, ...cells] of ordinary?.slice(1) ?? []) {
      const day = weekdays.findIndex(weekday => weekday.startsWith(label.toLowerCase().replace(/\.$/u, "")));
      if (day >= 0) week[day] = clockRanges(cells[column] ?? "");
    }
    return makeGroup(spec, week, source);
  });
  const exceptions = [];
  for (const table of tables.filter(value => value !== ordinary)) {
    for (const [label, ...cells] of table.slice(1)) {
      const fixedDates = [["julafton","24 dec"], ["juldagen","25 dec"], ["annandagjul","26 dec"],
        ["nyårsafton","31 dec"], ["nyårsdagen","1 jan"], ["trettondagen","6 jan"]];
      const condensed = label.toLowerCase().replace(/[^\p{L}]/gu, "");
      const dates = dateOf(label, today) ? [dateOf(label, today)] : fixedDates.filter(([name]) => condensed.includes(name))
        .map(([, date]) => dateOf(date, today));
      for (const date of dates) {
        for (const [column, group] of hours.entries()) addOverride(exceptions, group, date, clockRanges(cells[column] ?? ""));
      }
    }
  }
  return { hours, exceptions };
}

function weeklyCell(text) {
  if (!text || /^[-–—]$/u.test(text)) return [];
  const windows = clockRanges(text);
  if (!windows || !/meröppet|motionssim från \d+ år/iu.test(text)) return windows;
  return windows.map((window, index) => {
    const matches = [...text.matchAll(/\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}/gu)];
    const time = matches[index];
    const label = time ? text.slice(time.index + time[0].length, matches[index + 1]?.index) : "";
    return /meröppet|motionssim från \d+ år/iu.test(label) ? { ...window, restricted: true, note: normal(label) } : window;
  });
}

function parseWeeklyTables($, venue, source, today) {
  const tables = $("main table").toArray();
  const hours = venue.groups.map(spec => {
    const pattern = new RegExp(spec.table, "iu");
    const table = tables.find(node => {
      const row = tableRows($, node)[0] ?? [];
      return pattern.test(normal($(node).find("caption").text())) || row.slice(1).some(label => pattern.test(label));
    });
    const week = emptyWeek();
    for (const [label, ...cells] of tableRows($, table).slice(1)) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0 || !spec.columns.every(column => column <= cells.length)) continue;
      const windows = spec.columns.map(column => weeklyCell(cells[column - 1]));
      if (windows.every(value => value !== null)) week[day] = windows.flat();
    }
    return makeGroup(spec, week, source);
  });
  const exceptions = [];
  if (venue.id === "huddingehallen") {
    const dated = tables.map(node => tableRows($, node)).find(rows => rows[0]?.[0] === "Datum") ?? [];
    for (const [label, , ...cells] of dated.slice(1)) {
      const date = dateOf(label, today);
      for (const [index, group] of hours.entries()) {
        const cap = cells[index]?.match(/^\*\s*[-–]\s*(\d{1,2})[.:](\d{2})$/u);
        if (date && cap) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, cap: minutes(cap[1], cap[2]) });
        else addOverride(exceptions, group, date, clockRanges(cells[index] ?? ""));
      }
    }
  }
  return { hours, exceptions };
}

function listedExceptions(html, url, today, hours) {
  const $ = load(html);
  const notices = [];
  const exceptions = [];
  for (const node of $("main li").toArray()) {
    const line = normal($(node).text());
    if (!weekdayStart.test(line)) continue;
    const date = dateOf(line, today);
    const weekday = weekdays.indexOf(line.match(weekdayStart)?.[0].toLowerCase());
    if (!date || (new Date(date).getUTCDay() + 6) % 7 !== weekday) continue;
    if (date < today) continue;
    const scoped = /undervisningsbassäng|familjedel|hopplagun|relax/iu.test(line);
    if (scoped) {
      notices.push({ text: line, url, from: date, to: date });
      continue;
    }
    const swimmable = line.slice(line.indexOf(":") + 1);
    let intervals;
    try { intervals = weeklyCell(swimmable); } catch { intervals = null; }
    const close = line.match(/\b(?:badhuset|badet) stänger (?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const gate = line.match(/\bkassan stänger (?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const first = line.match(/\b(?:badhuset|badet) öppnar (?:redan )?(?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const cap = Math.min(close ? minutes(close[1], close[2]) : 1440, gate ? minutes(gate[1], gate[2]) : 1440);
    for (const group of hours.filter(group => group.kind === "swim")) {
      if (intervals?.length || intervals && /\bstängt\b/iu.test(swimmable)) addOverride(exceptions, group, date, intervals);
      if (cap < 1440) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, cap });
      if (first && !intervals?.length && group.week[weekday]?.length) {
        const regular = group.week[weekday][0];
        const start = minutes(first[1], first[2]);
        if (start < regular.end) addOverride(exceptions, group, date, [{ ...regular, start }, ...group.week[weekday].slice(1)]);
      }
    }
    if (!intervals && !close && !gate && !first) notices.push({ text: line, url, from: date, to: date });
  }
  return { exceptions, notices };
}

function parseWeekSpans($, venue, source, today) {
  const tables = $("main table").toArray();
  const hours = venue.groups.map(spec => {
    const rows = tableRows($, tables[spec.table]).slice(1).map(([label, range = ""]) =>
      label.replace(/\btill\b/iu, "–").replaceAll("*", "") + " " + range);
    return makeGroup(spec, parseWeek(rows), source);
  });
  const exceptions = [];
  if (!venue.exceptionsUrl) {
    for (const row of tableRows($, tables[1]).slice(1)) {
      addOverride(exceptions, hours[0], dateOf(row.at(-2) ?? "", today), clockRanges(row.at(-1) ?? ""));
    }
  }
  return { hours, exceptions };
}

function parseClub($, _venue, source) {
  const scope = $("main").length ? $("main") : $("body");
  const week = emptyWeek();
  const table = scope.find("table").first();
  let day = -1;
  for (const row of tableRows($, table)) {
    const [label, raw = "", activity = ""] = row;
    if (label) {
      day = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
      if (day >= 0) week[day] = [];
    }
    if (day < 0 || !raw || !activity) continue;
    const windows = clockRanges(raw.replace(/(?<=\d:\d{2}):(?=\d{1,2}:\d{2})/gu, "–")) ?? [];
    const access = activity.split(/(?<=\p{L})\s+(?=(?:motionssim|kvinnosim|familjebad)\b)/giu);
    for (const [index, window] of windows.entries()) {
      if (/kvinnosim/iu.test(access[index] ?? activity)) {
        week[day].push({ ...window, restricted: true, note: access[index] ?? activity });
      } else week[day].push(window);
    }
  }
  const holidays = ["julafton","juldagen","annandag jul","nyårsafton","nyårsdagen","midsommarafton","midsommardagen"]
    .filter(name => scope.find("li,p").toArray().some(node =>
      new RegExp("^" + name + "\\.?$", "iu").test(normal($(node).text()))))
    .map(name => ({ name, kind: "closed" }));
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, week, source)], holidays };
}

function parseDated($, venue, source, today) {
  const exceptions = [];
  const hours = venue.groups.map(spec => {
    const group = makeGroup(spec, emptyWeek(), source);
    const title = heading($, spec.heading);
    const values = venue.format === "datedTables"
      ? title.next().find("table").toArray().flatMap(table => tableRows($, table).slice(1))
      : title.parent().parent().find("li.date").toArray().map(row => [
        normal($(row).find(".date-text").text()),
        normal($(row).find(".right").text()),
      ]);
    for (const [label, range = "", info = ""] of values) {
      const date = dateOf(label, today);
      const intervals = /^(?:inställt|stängt)/iu.test(info) ? [] : clockRanges(range);
      addOverride(exceptions, group, date, intervals);
    }
    if (!exceptions.some(entry => entry.label === group.label && entry.to >= today)) {
      throw new Error("No current dated schedule for " + group.label);
    }
    return group;
  });
  return { hours, exceptions };
}

function parseSitevisionCalendar($, venue, source, today) {
  const items = $("main script[type='application/json'][data-id^='app_data_']").toArray().flatMap(node => {
    const data = JSON.parse($(node).text());
    return Array.isArray(data.items) ? data.items : [];
  });
  const exceptions = [];
  const hours = venue.groups.map(spec => {
    const schedule = items.find(item => item.name === spec.calendar)?.openingHours;
    if (!Array.isArray(schedule) || schedule.length < 7 ||
      dateOf(schedule.find(row => row.isToday)?.date ?? "", today) !== today) {
      throw new Error("Missing current public calendar for " + spec.calendar);
    }
    const group = makeGroup(spec, emptyWeek(), source);
    for (const row of schedule) {
      const date = dateOf(row.date, today);
      if (!date) throw new Error("Invalid calendar date: " + row.date);
      const writtenDay = weekdays.indexOf(row.date.toLowerCase().match(weekdayStart)?.[0]);
      if (writtenDay !== (new Date(date).getUTCDay() + 6) % 7) throw new Error("Calendar weekday and date disagree: " + row.date);
      const ranges = normal(row.time).split(/,\s*(?=[a-zåäö])/iu).filter(text => !/^(?:dusch|bastu|vattenträning)/iu.test(text));
      const intervals = ranges.length ? clockRanges(ranges.join(", ")) : [];
      const closed = /^(?:[-–—]\s*$|endast (?:för )?bokade grupper\b)/iu.test(normal(row.time));
      if (intervals === null && !closed) throw new Error("Unrecognized calendar hours: " + row.time);
      const lead = (row.info ?? "").match(/bassänger stänger (\d+) minuter före/iu);
      const windows = (intervals ?? []).map(interval => lead ? { ...interval, end: interval.end - Number(lead[1]) } : interval)
        .filter(interval => interval.end > interval.start);
      addOverride(exceptions, group, date, windows);
    }
    return group;
  });
  return { hours, exceptions };
}

function parseFacilityHoursList($, venue, source) {
  const rows = title => heading($, title).next("ul").children("li").toArray().map(node =>
    $(node).children("div").toArray().map(cell => normal($(cell).text())));
  const hours = venue.groups.map(spec => {
    const week = parseWeek(rows(spec.heading).map(([label, range]) =>
      label.replace(/\([^)]*\)/gu, "").replace(/^Lör- sön- och helgdag$/iu, "Lördag och söndag") + " " + range));
    return makeGroup(spec, week, source);
  });
  const holidays = rows("^Avvikelser från ovanstående tider$").flatMap(([name, time]) => {
    const cap = time?.match(/^Öppet till (\d{1,2})[.:](\d{2})$/iu);
    if (cap) return [{ name, kind: "cap", end: minutes(cap[1], cap[2]) }];
    return /^Stängt$/iu.test(time) ? [{ name, kind: "closed" }] : [];
  });
  return { hours, holidays };
}

function parsePublicPoolTables($, venue, source, today) {
  const exceptions = [];
  const hours = venue.groups.map(spec => {
    const tables = heading($, spec.heading).nextUntil("h1,h2,h3,h4", "table").toArray();
    const table = spec.tableHeader ? tables.find(node => tableRows($, node)[0]?.[0] === spec.tableHeader) : tables[0];
    if (!table) throw new Error("Missing public pool timetable for " + spec.label);
    const week = Array.from({ length: 7 }, () => []);
    const group = makeGroup(spec, week, source);
    let rows = 0;
    for (const [label, time = "", note = ""] of tableRows($, table).slice(1)) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0) continue;
      const intervals = clockRanges(time);
      if (!intervals && !/^endast\b/iu.test(time || note)) throw new Error("Unrecognized public pool hours: " + time);
      week[day] = intervals ?? [];
      rows++;
      const holidayHours = note.match(/^(\d{1,2} \p{L}+) är tiderna (.+)$/iu);
      if (holidayHours) addOverride(exceptions, group, dateOf(holidayHours[1], today), clockRanges(holidayHours[2]));
      const closure = note.match(/\b(\d{1,2})\s*[-–]\s*(\d{1,2}) (\p{L}+) är bassängen stängd\b/iu);
      if (closure) {
        const from = dateOf(closure[1] + " " + closure[3], today);
        const to = dateOf(closure[2] + " " + closure[3], today);
        if (from && to && from <= to) exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: [] });
      }
    }
    if (!rows) throw new Error("Empty public pool timetable for " + spec.label);
    return group;
  });
  const holidays = [["^Stängda dagar$", "closed"], ["^Öppet till \\d{1,2}[.:]\\d{2}$", "cap"]].flatMap(([title, kind]) => {
    const header = heading($, title);
    if (!header.length) throw new Error("Public pool holiday timetable missing");
    const end = normal(header.text()).match(/(\d{1,2})[.:](\d{2})$/u);
    return header.next("ul").children("li").toArray().map(node => ({
      name: normal($(node).text()).replace(/\.$/u, ""), kind, ...(end ? { end: minutes(end[1], end[2]) } : {}),
    }));
  });
  return { hours, holidays, exceptions };
}

function parsePoolHoursSentence($, venue, source, today) {
  const paragraphs = lines($, $("main, article").first().find("p"));
  const closurePattern = new RegExp(venue.closedPattern, "iu");
  const closed = paragraphs.find(text => closurePattern.test(text));
  if (closed) {
    const reopening = dateOf(closed, today);
    if (!reopening || reopening <= today) throw new Error("Missing current swimming hours after closure");
    const to = new Date(Date.parse(reopening) - 86_400_000).toISOString().slice(0, 10);
    return { closure: { from: today, to, text: closed, url: source.url } };
  }
  const prefix = new RegExp(venue.hoursPrefix, "iu");
  const line = paragraphs.find(text => prefix.test(text));
  const schedule = line?.replace(prefix, "").match(/^(.+?)\s+mellan\s+(\d{1,2})(?:[.:](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[.:](\d{2}))?\.?$/iu);
  if (!schedule) throw new Error("Missing published public swimming hours");
  const [, labels, fromHour, fromMinute, toHour, toMinute] = schedule;
  const days = labels.toLowerCase().split(/\s*(?:,|&|\boch\b)\s*/u).map(label => weekdays.indexOf(label));
  const start = minutes(fromHour, fromMinute);
  const end = minutes(toHour, toMinute);
  if (!days.length || days.some(day => day < 0) || !(start < end) || end > 1440) {
    throw new Error("Invalid published public swimming hours");
  }
  const week = weekdays.map((_, day) => days.includes(day) ? [{ start, end }] : []);
  const group = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  group.notes = paragraphs.filter(text => /barnfritt\s/i.test(text)).slice(0, 1);
  return { hours: [group] };
}

function parseSeason($, venue, source, today) {
  const text = normal($("main").text() || $("body").text());
  if (venue.requiredText && !text.includes(venue.requiredText)) throw new Error("Unrecognized public admission page");
  if (venue.format === "summer" && /öppnar i juni och stänger i augusti/iu.test(text)) {
    const year = Number(today.slice(0, 4));
    if (today < year + "-06-01") return { closure: { from: year + "-01-01", to: year + "-05-31", text: "Stängt för säsongen", url: source.url } };
    if (today > year + "-08-31") return { closure: { from: year + "-09-01", to: year + 1 + "-05-31", text: "Stängt för säsongen", url: source.url } };
  }
  if (venue.closedPattern && new RegExp(venue.closedPattern, "iu").test(text)) {
    return { closure: { text: venue.closureText ?? "Stängt för säsongen", url: source.url } };
  }
  return {};
}

const parsers = {
  acticTabs: (page, venue, source, today) => parseActic(page, venue, source, today),
  acticCarousel: (page, venue, source, today) => parseActic(page, venue, source, today),
  osmo: (page, _venue, source, today) => parseOsmo(page, source, today),
  torvalla: (page, _venue, source) => parseTorvalla(page, source),
  headedWeek: parseHeadedWeek,
  weekSpans: parseWeekSpans,
  clubWeek: parseClub,
  botkyrkaTable: (page, _venue, source, today) => parseBotkyrka(page, source, today),
  weeklyTables: parseWeeklyTables,
  datedTables: parseDated,
  datedList: parseDated,
  datedSitevision: parseSitevisionCalendar,
  facilityHoursList: parseFacilityHoursList,
  publicPoolTables: parsePublicPoolTables,
  poolHoursSentence: parsePoolHoursSentence,
  summer: parseSeason,
  seasonNotice: parseSeason,
  factsOnly: parseSeason,
};

function parsedFacts($, venue, url) {
  const region = $("main").length ? $("main") : $("body");
  const structured = $("script[type='application/ld+json']").toArray().flatMap(node => {
    try { return [JSON.parse($(node).text())]; } catch { return []; }
  }).find(entry => entry?.geo && entry.address);
  const maps = region.find("a[href*='google']").toArray().map(node => $(node).attr("href"))
    .map(link => link?.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/u)).find(Boolean);
  const coordinates = structured ? [structured.geo.latitude, structured.geo.longitude].map(Number) : maps?.slice(1).map(Number);
  const location = coordinates?.every(Number.isFinite) ? coordinates : venue.location;
  const photos = region.find("img[src]").toArray().flatMap(node => {
    const src = $(node).attr("src");
    const alt = normal($(node).attr("alt") ?? "");
    if (!/badhus|bassäng|simhall|simning|sydpool|mörbybad|motionssim|utebad/iu.test(alt)) return [];
    const href = new URL(src, url);
    if (href.protocol !== "https:") return [];
    const preview = advertisedPreview($, node, new URL(url).origin);
    return [{ url: href.href, ...(preview ? { preview } : {}), source: url, caption: alt, publisher: venue.operator }];
  }).slice(0, 5);
  return { address: structured?.address.streetAddress || venue.address, location,
    contact: parseContact($, region, url), photos };
}

export function parseRegistered(venue, opening, facts, today, checkedAt, specialHours, previousSection) {
  const hoursUrl = new URL(venue.hoursUrl ?? venue.url, venue.url).href;
  const factsUrl = new URL(venue.factsUrl ?? venue.url, venue.url).href;
  const source = { url: hoursUrl, checkedAt };
  const { hours = [], exceptions = [], closure, holidays = [] } = parsers[venue.format](load(opening), venue, source, today);
  const seasonal = ["summer", "seasonNotice", "factsOnly"].includes(venue.format);
  if (seasonal && !closure) source.checkedAt = "";
  const datedOnly = venue.format.startsWith("dated");
  if (!seasonal && !closure && (!hours.some(group => group.kind === "swim") ||
    !datedOnly && hours.some(group => group.week.some(value => value === null)))) {
    throw new Error("Incomplete opening hours");
  }
  const irregular = specialHours ? registeredExceptions(venue, specialHours, today, hours) : { exceptions: [], notices: [] };
  const previousStatus = previousSection?.sources.status;
  const factsData = facts ? parsedFacts(load(facts), venue, factsUrl) : {
    address: previousSection?.address ?? venue.address, location: previousSection?.location ?? venue.location,
    contact: previousSection?.contact, photos: previousSection?.photos,
  };
  const section = {
    id: venue.id, name: venue.name, environment: venue.environment ?? "indoor", website: venue.url,
    district: venue.district, ...factsData, hours, exceptions: [...exceptions, ...irregular.exceptions], closure, holidays,
    notices: irregular.notices, pools: venue.pools ?? [],
    amenities: Object.fromEntries(["sauna", "hotTub", "gym", "classes"].map(key =>
      [key, { available: venue.amenities?.includes(key) || key === "gym" && hours.some(group => group.kind === "gym") ? true : null }])),
    statusRequired: Boolean(venue.exceptionsUrl),
    schedules: venue.schedule ? [{ title: "Bassängschema", url: new URL(venue.schedule, venue.url).href }] : [],
    booking: [], sources: { hours: source, facts: facts ? { url: factsUrl, checkedAt } : previousSection?.sources.facts ?? { url: factsUrl, checkedAt: "" },
      ...(specialHours ? { status: { url: venue.exceptionsUrl, checkedAt } } : previousStatus ? { status: previousStatus } : {}) },
  };
  if (venue.exceptionsUrl && !specialHours && previousStatus) {
    section.exceptions = previousSection.exceptions;
    section.notices = previousSection.notices;
  }
  return {
    id: venue.id, name: venue.name, operator: venue.operator, municipality: municipalityNames.get(venue.municipalityCode),
    municipalityCode: venue.municipalityCode, sections: [section], directory: venue.directory ?? venue.url,
  };
}

function registeredExceptions(venue, html, today, hours) {
  if (venue.format !== "weekSpans") {
    if (!/avvikande\s+öppettider/iu.test(html)) throw new Error("Unrecognized exception schedule");
    return listedExceptions(html, venue.exceptionsUrl, today, hours);
  }
  const $ = load(html);
  const table = $("main table").first();
  if (!table.length) throw new Error("Unrecognized table of temporary opening hours");
  const exceptions = [];
  for (const [label, range] of tableRows($, table).slice(1)) {
    addOverride(exceptions, hours[0], dateOf(label, today), clockRanges(range ?? ""));
  }
  return { exceptions, notices: [] };
}

function photoRecord(url, source, venue, caption, preview, publisher) {
  return { url: url.href, source, publisher: publisher || venue.operator || new URL(source).hostname,
    caption: caption || venue.name, ...(preview && preview !== url.href ? { preview } : {}) };
}

export function registeredImages(source, html, rule, venue) {
  const links = (rule.images ?? []).map(image => photoRecord(new URL(image.url, source), source, venue, image.caption, image.preview, rule.publisher));
  if (!rule.selector) return links;
  const $ = load(html);
  const pattern = rule.match ? new RegExp(rule.match, "iu") : undefined;
  for (const element of $(rule.selector).toArray()) {
    const node = $(element);
    const raw = node.attr("data-src") ?? node.attr("src");
    if (!raw) continue;
    const displayed = new URL(raw, source);
    if (displayed.protocol !== "https:" || !/\.(?:avif|jpe?g|png|webp)$/iu.test(displayed.pathname)) continue;
    const name = decodeURIComponent(displayed.pathname.split("/").at(-1));
    if (pattern && !pattern.test(name)) continue;
    const possibleOriginal = node.closest("a[href]").attr("href");
    const parent = possibleOriginal ? new URL(possibleOriginal, source) : undefined;
    const original = parent?.origin === displayed.origin && /\.(?:avif|jpe?g|png|webp)$/iu.test(parent.pathname) ? parent : displayed;
    const advertised = advertisedPreview($, element, new URL(source).origin);
    links.push(photoRecord(original, source, venue, normal(node.attr("alt") ?? ""), advertised ?? displayed.href, rule.publisher));
  }
  return links;
}

async function registeredPhotos(venue, previous, fetchOfficial, trySource) {
  const groups = await Promise.all(venue.photoSources.map(async rule => {
    const source = new URL(rule.url ?? venue.url, venue.url).href;
    const verified = await trySource("Photos for " + venue.name, async () => {
      const photos = registeredImages(source, rule.selector ? await fetchOfficial(source) : "", rule, venue);
      if (!photos.length) throw new Error("No facility photos matched " + source);
      return photos;
    });
    return verified ?? (previous?.photos ?? []).filter(photo => photo.source === source);
  }));
  const unique = new Map();
  for (const photo of groups.flat()) {
    const url = new URL(photo.url);
    const key = url.origin + "/" + url.pathname.split("/").at(-1).toLowerCase();
    const existing = unique.get(key);
    if (!existing) unique.set(key, photo);
    else if (!existing.preview && photo.preview && photo.preview !== existing.url) existing.preview = photo.preview;
  }
  return [...unique.values()].slice(0, 9);
}

export async function importRegistered(fetchOfficial, trySource, previous, stamp, today) {
  const old = new Map((previous?.facilities ?? []).flatMap(facility => facility.sections.map(section =>
    [section.id, { ...facility, sections: [section] }])));
  const facilities = new Map();
  for (let index = 0; index < venues.length; index += 4) {
    const batch = await Promise.all(venues.slice(index, index + 4).map(async venue => {
      const verified = await trySource(venue.name, async () => {
        const hours = new URL(venue.hoursUrl ?? venue.url, venue.url).href;
        const facts = new URL(venue.factsUrl ?? venue.url, venue.url).href;
        const opening = fetchOfficial(hours);
        const [openingHtml, factsHtml, special] = await Promise.all([opening,
          facts === hours ? opening : trySource(facts, () => fetchOfficial(facts)),
          venue.exceptionsUrl ? trySource(venue.exceptionsUrl, () => fetchOfficial(venue.exceptionsUrl)) : undefined]);
        const prior = old.get(venue.id)?.sections[0];
        const facility = parseRegistered(venue, openingHtml, factsHtml, today, stamp, special, prior);
        if (venue.photoSources) {
          const photos = await registeredPhotos(venue, prior, fetchOfficial, trySource);
          if (photos.length) {
            photos[0] = { ...photos[0], cover: true };
            facility.sections[0].photos = photos;
          }
        }
        return facility;
      });
      return verified ?? old.get(venue.id);
    }));
    for (const facility of batch.filter(Boolean)) {
      const spec = venues.find(venue => venue.id === facility.sections[0].id);
      const id = spec.facilityId ?? spec.id;
      if (facilities.has(id)) facilities.get(id).sections.push(...facility.sections);
      else facilities.set(id, { ...facility, id });
    }
  }
  return [...facilities.values()];
}
