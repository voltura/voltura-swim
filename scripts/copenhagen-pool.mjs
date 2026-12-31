import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";

const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const asMinutes = (hour, minute) => Number(hour) * 60 + Number(minute);

export function parseCopenhagenPool(html, source) {
  const $ = load(html);
  const oerestadUrl = "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oerestad-svoemmehal";
  const oerestad = source.url === oerestadUrl;
  if (oerestad && ($("link[rel=canonical]").attr("href") !== oerestadUrl ||
      $("title").text().trim() !== "Ørestad Svømmehal | SvømKBH" ||
      $("main h1").text().trim() !== "Ørestad Svømmehal" || $("meta[http-equiv=refresh i]").length)) {
    throw new Error("Ørestad week identity changed");
  }
  const tables = $("main table").filter((_, table) => {
    const header = $(table).find("tr").first().find("th").last();
    return header.text().trim() === "Åbningstider";
  });
  if (tables.length !== 1) throw new Error("Expected one regular Copenhagen opening-hours table");
  if (oerestad && tables.find("*").addBack().toArray().some(node =>
      $(node).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length ||
      $(node).parents().addBack().filter("[style]").toArray().some(el =>
        /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(el).attr("style"))))) {
    throw new Error("Ørestad opening-hours table is hidden");
  }
  const week = Array(7).fill(null);
  for (const row of tables.find("tr").toArray().slice(1)) {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Unexpected Copenhagen hours row");
    const dayLabel = $(cells[0]).text().trim();
    const [first, last = first] = dayLabel.split(/\s+(?:[-–]|til|og)\s+/u).map(day => days.indexOf(day));
    if (first < 0 || last < first || week.slice(first, last + 1).some(day => day !== null)) {
      throw new Error("Unexpected Copenhagen weekday range");
    }
    // Breaks separate split shifts. Inserting a space also works when the source has no surrounding whitespace.
    const intervalCell = $(cells[1]);
    intervalCell.find("br").replaceWith(" ");
    const value = intervalCell.text().replace(/\s+/gu, " ").trim();
    const intervals = [];
    if (value !== "Lukket") {
      const intervalPattern = /(\d{2}):([0-5]\d)\s*[-–]\s*(\d{2}):([0-5]\d)/gu;
      if (value.replace(intervalPattern, "").trim()) throw new Error("Unexpected Copenhagen hours text");
      for (const [, startHour, startMinute, endHour, endMinute] of value.matchAll(intervalPattern)) {
        const start = asMinutes(startHour, startMinute);
        const end = asMinutes(endHour, endMinute);
        if (start >= end || end > 1440 || intervals.at(-1)?.end > start) throw new Error("Invalid Copenhagen interval");
        intervals.push({ start, end });
      }
      if (!intervals.length) throw new Error("Missing Copenhagen hours");
    }
    week.fill(intervals, first, last + 1);
  }
  if (source.url.endsWith("/tingbjerg") && week.slice(0, 5).every(day => day === null)
    && week.slice(5).every(day => day?.length)) {
    // Tingbjerg's weekday school sessions are outside the public timetable.
    week.fill([], 0, 5);
  }
  if (week.includes(null) || !week.some(day => day.length)) throw new Error("Incomplete Copenhagen opening hours");
  // The default table covers the whole selected week, including weekdays before the refresh.
  const today = localDate.format(new Date(source.checkedAt));
  const validFrom = addDays(today, -weekday(today));
  const validTo = addDays(validFrom, 6);
  return [{ label: "Offentlig svømning", kind: "swim", week, validFrom, validTo, source,
    ...(oerestad && { facilityOnly: true }),
    notes: oerestad ? ["Kommunens offentliggjorte åbningstider. Særskilt sluttid i vandet og ledige baner er ikke oplyst i ugeplanen."] : [] }];
}

// Before opening, five dated holiday rows were explicitly unknown. Replace
// only the same unconfirmed swim-day records that this selected week proves.
export function oerestadConfirmedWeekExceptions(section, hours) {
  const unknownDates = new Set(["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]);
  const group = hours[0];
  return section.exceptions.filter(row => !(row.unconfirmed === true && row.kind === "swim" &&
    !row.label && row.from === row.to && unknownDates.has(row.from) &&
    group.validFrom <= row.from && row.from <= group.validTo));
}

export const kaiPoolId = "dk-kai-vandkulturhuset-papiroeen";
export const kaiStatusUrl = "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/kai";
export const kaiHoursUrl = "https://kai.kk.dk/about-kai/good-to-know-before-your-visit?language=da";
export const oebroSpaId = "dk-oebro-hallen-kurbad";
export const oebroSpaUrl = "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/oebro-hallen/spa";

export function parseOebroSpa(html, source) {
  const $ = load(html);
  const tables = $("main table");
  const rows = tables.find("tr").toArray();
  const copy = $("main").text().replace(/\s+/gu, " ");
  const booking = $("main a[href]").filter((_, node) => $(node).text().trim() === "booking" &&
    $(node).attr("href")?.startsWith("https://computicket.dk/"));
  const canonical = $('link[rel="canonical"]');
  const danishSpaUrl = "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oebro-hallen/kurbad";
  const danishEdition = canonical.attr("href") === danishSpaUrl && $("title").length === 1 &&
    $("title").text().trim() === "Kurbad | SvømKBH" && $("main h1").length === 1 &&
    $("main h1").text().trim() === "Kurbad" && copy.includes("Gunnar Nu Hansens Plads 3") &&
    copy.includes("2100 København Ø") && copy.includes("Minimumsalder 15 år.") &&
    !$("meta[http-equiv=refresh i]").length && !tables.find("*").addBack().toArray().some(node =>
      $(node).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length ||
      $(node).parents().addBack().filter("[style]").toArray().some(el =>
        /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(el).attr("style"))));
  // The same reviewed English destination now declares its exact Danish
  // canonical. Do not accept another municipal spa or a generic redirect.
  if (source.url !== oebroSpaUrl || canonical.length !== 1 ||
      canonical.attr("href") !== oebroSpaUrl && !danishEdition ||
      !copy.includes("Øbro-Hallens Kurbad") || !copy.includes("Book og betal for et aktuelt timeslot.") ||
      booking.length !== 1 || tables.length !== 1 || rows.length !== 7 ||
      localDate.format(new Date(source.checkedAt)) > "2027-01-31") {
    throw new Error("Missing Øbro-Hallens Kurbad slot timetable or current edition");
  }
  const week = rows.map((row, day) => {
    const cells = $(row).children("td, th");
    if (cells.length !== 7 || cells.first().text().replace(/[\s-]+/gu, "") !== days[day]) {
      throw new Error("Unexpected Øbro-Hallens Kurbad weekday");
    }
    return cells.slice(1).toArray().flatMap(cell => {
      const time = $(cell).text().trim();
      if (!time) return [];
      const match = /^(\d{1,2}):([0-5]\d)\s*[-–]\s*(\d{1,2}):([0-5]\d)$/u.exec(time);
      if (!match) throw new Error("Unexpected Øbro-Hallens Kurbad slot: " + time);
      const [, sh, sm, eh, em] = match;
      const start = asMinutes(sh, sm), end = asMinutes(eh, em);
      if (end - start !== 120 || end > 1440) throw new Error("Invalid Øbro-Hallens Kurbad slot: " + time);
      return [{ start, end, restricted: true, publicBookable: true }];
    });
  });
  if (week.some(slots => !slots.length || slots.some((slot, index) => index > 0 && slots[index - 1].end > slot.start))) {
    throw new Error("Incomplete or overlapping Øbro-Hallens Kurbad slots");
  }
  return {
    reservationOnly: true,
    booking: [{ title: "Booking", url: booking.attr("href") }],
    hours: [{ kind: "swim", label: "Kurbad", facilityOnly: true,
      validTo: "2027-01-31", week, source, notes: [] }],
    // The usual slots provide no evidence for departures from the holiday schedule.
    exceptions: [{ from: "2026-12-24", to: "2027-01-03", unconfirmed: true }],
  };
}

export function kaiWellnessBookingVerified(html) {
  const $ = load(html);
  return $("main p a[href]").toArray().some(link => $(link).attr("href")?.startsWith("https://computicket.dk/") &&
    $(link).text().includes("booke timeslot til KAI Wellness"));
}

const kaiOnsenNotice = "Onsen-badet er midlertidigt lukket.";
const kaiQueueNotice = "Der forekommer ventetid på mere end 1 time for at komme ind i KAI og kø for at benytte de mest besøgte bassiner. Dette gælder særligt mellem kl. 9.30 til 19.00 i weekenden og ferieperioder.";
const kaiLiftNotice = "Vådelevatoren er ude af drift.";
const kaiIceNotice = "Temperaturen i Isbassinet er for høj.";
const kaiSteamNotice = "Dampbadet er midlertidigt lukket.";
const kaiManagedNotices = new Set([kaiOnsenNotice, kaiQueueNotice, kaiLiftNotice, kaiIceNotice, kaiSteamNotice]);
const kaiMaintenanceNotice = /^Vedligeholdelse i KAI Wellness: Terapibassin og Ildbassin mandag kl\. \d{2}\.\d{2}–\d{2}\.\d{2}; Isbassin onsdag kl\. \d{2}\.\d{2}–\d{2}\.\d{2}\.$/u;
const kaiIsManagedNotice = notice => notice.url === kaiStatusUrl &&
  (kaiManagedNotices.has(notice.text) || kaiMaintenanceNotice.test(notice.text));

function kaiVisible($) {
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(node).attr("style") ?? "")).remove();
}

function kaiLines($, node) {
  const block = $(node).clone();
  block.find("br").replaceWith("\n");
  return block.text().split("\n").map(line => line.replace(/\s+/gu, " ").trim()).filter(Boolean);
}

function kaiOperatingProgramme(status, faq, regular, interval, normalized) {
  const operations = status("main h2").filter((_, node) => normalized(status(node).text()) === "Driftsinfo");
  const operation = operations.next("div");
  if (operations.length !== 1 || operation.length !== 1) throw new Error("Missing KAI operating notice");
  const maintenance = status("main h2").filter((_, node) => normalized(status(node).text()) === "Bemærk")
    .next("div").children("p");
  const hasMaintenance = maintenance.toArray().some(node =>
    kaiLines(status, node).some(line => line === "Lukketid for bassiner ved vedligehold"));
  const closures = new Map();
  const common = [], wellness = [];
  let onsenClosed = false;
  function setClosure(labels, day, span) {
    if (!(span.start < span.end) || span.start < regular.start || span.end > regular.end ||
        span.start === regular.start && span.end === regular.end)
      throw new Error("KAI pool-specific hours exceed regular opening hours");
    for (const label of labels) closures.set(label, { day, span });
  }
  if (!hasMaintenance) {
    // Earlier venue-specific notices still occur in reviewed captures.
    const activeNotice = normalized(operation.text());
    onsenClosed = /^Onsen-badet er desværre lukket pga\. tekniske problemer\.?$/u.test(activeNotice);
    if (!onsenClosed && !/^(?:Normal drift|Dampbadet er midlertidigt lukket pga\. tekniske (?:udfordringer|hensyn)\.?)$/u.test(activeNotice))
      throw new Error("KAI operating notice needs review");
    const notes = status("main li").toArray().map(node => normalized(status(node).text()));
    if (!notes.includes("Tirsdage åbner motionsbassinet først kl. 08") ||
        !notes.includes("Onsdage er Dalbassinet og Onsen lukket fra kl. 10 - 14"))
      throw new Error("KAI pool-specific hours need review");
    if (activeNotice.startsWith("Dampbadet")) wellness.push(kaiSteamNotice);
    setClosure(["Motionsbassin"], 1, { start: regular.start, end: 480 });
    setClosure(["Dalbassin", "Onsen-bad"], 2, { start: 600, end: 840 });
    return { closures, onsenClosed, common, wellness, modern: false };
  }
  // The municipal factbox identifies exact groups, not a venue-wide closure.
  if (status('link[rel="canonical"]').length !== 1 || status('link[rel="canonical"]').attr("href") !== kaiStatusUrl ||
      faq('link[rel="canonical"]').length !== 1 || faq('link[rel="canonical"]').attr("href") !== kaiHoursUrl.split("?")[0] ||
      !normalized(status("main").text()).includes("Papirøen 47 • 1436 København K") ||
      maintenance.length !== 1 || status("meta[http-equiv=refresh i]").length || faq("meta[http-equiv=refresh i]").length) {
    throw new Error("KAI maintenance source identity changed");
  }
  const lines = kaiLines(status, maintenance[0]);
  if (lines[0] !== "Lukketid for bassiner ved vedligehold" || lines.length !== 5) throw new Error("KAI maintenance programme changed");
  const groups = [
    ["Mandag: Terapibassin og Ildbassin", ["Terapibassin", "Ildbassin"], 0],
    ["Tirsdag: Motionsbassin", ["Motionsbassin"], 1],
    ["Onsdag: Onsen, Dalbassin og Isbassin", ["Onsen-bad", "Dalbassin", "Isbassin"], 2],
    // The operator identifies the warm ground-floor play pool as Legebassin;
    // the catalogue's ticket section calls the same 32°C pool Kaskadebassin.
    ["Torsdag: Læringsbassin og Legebassin", ["Læringsbassin", "Kaskadebassin"], 3],
  ];
  for (const [prefix, labels, day] of groups) {
    const matches = lines.slice(1).filter(line => line.startsWith(prefix + " kl."));
    const match = matches.length === 1 &&
      /^kl\.\s*(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})$/u.exec(matches[0].slice(prefix.length).trim());
    if (!match) throw new Error("KAI maintenance programme needs review: " + prefix);
    setClosure(labels, day, interval(...match.slice(1)));
  }
  const operationLines = operation.children("p").toArray().flatMap(node => kaiLines(status, node));
  if (!operationLines.length || new Set(operationLines).size !== operationLines.length ||
      operation.children().length !== operation.children("p").length ||
      operation.contents().toArray().some(node => node.type === "text" && normalized(node.data ?? "")))
    throw new Error("KAI operating notice needs review");
  for (const line of operationLines) {
    if (line === "Normal drift" || line === "Booking til KAI Wellness 2027 er nu tilgængelig online.") continue;
    if (line === kaiQueueNotice || line === kaiLiftNotice) common.push(line);
    else if (line === kaiIceNotice) wellness.push(line);
    else if (/^Onsen-badet er desværre lukket pga\. tekniske problemer\.?$/u.test(line)) onsenClosed = true;
    else if (/^Dampbadet er midlertidigt lukket pga\. tekniske (?:udfordringer|hensyn)\.?$/u.test(line)) wellness.push(kaiSteamNotice);
    else throw new Error("KAI operating notice needs review: " + line);
  }
  const displayTime = minutes => String(Math.floor(minutes / 60)).padStart(2, "0") + "." + String(minutes % 60).padStart(2, "0");
  const displayRange = label => {
    const { start, end } = closures.get(label).span;
    return displayTime(start) + "–" + displayTime(end);
  };
  wellness.push("Vedligeholdelse i KAI Wellness: Terapibassin og Ildbassin mandag kl. " +
    displayRange("Terapibassin") + "; Isbassin onsdag kl. " + displayRange("Isbassin") + ".");
  return { closures, onsenClosed, common, wellness, modern: true };
}

function kaiWithoutMaintenance(slots, closure, day) {
  if (!closure || closure.day !== day) return slots;
  const { start, end } = closure.span;
  return slots.flatMap(slot => {
    if (slot.end <= start || slot.start >= end) return [slot];
    return [{ ...slot, end: Math.min(slot.end, start) }, { ...slot, start: Math.max(slot.start, end) }]
      .filter(part => part.start < part.end);
  });
}

function kaiManagedHoliday(section, override) {
  // A dated label-specific row previously generated by this adapter must
  // match the old timetable's intersection with the old generic holiday.
  // Never remove an independent exception just because its label matches.
  if (!override.label || override.kind !== "swim" || override.from !== override.to ||
      override.floor !== undefined || override.cap !== undefined || override.unconfirmed || !Array.isArray(override.intervals)) return false;
  const generic = section.exceptions.filter(row => row.kind === "swim" && !row.label && row.from === override.from &&
    row.to === override.to && Array.isArray(row.intervals) && !row.unconfirmed);
  const groups = section.hours.filter(group => group.kind === "swim" && group.label === override.label);
  if (generic.length !== 1 || groups.length !== 1) return false;
  const intervals = generic[0].intervals.flatMap(a => (groups[0].week[weekday(override.from)] ?? []).map(b =>
    ({ ...a, start: Math.max(a.start, b.start), end: Math.min(a.end, b.end) })).filter(a => a.start < a.end));
  return JSON.stringify(intervals) === JSON.stringify(override.intervals) &&
    JSON.stringify(intervals) !== JSON.stringify(generic[0].intervals);
}

export function parseKaiPool(hoursHtml, statusHtml, source, sections) {
  const $ = load(hoursHtml);
  kaiVisible($);
  const normalized = value => value.replace(/\s+/gu, " ").trim();
  const schedule = $("main p").toArray().map(node => normalized($(node).text()))
    .map(line => /^KAIs svømmehal har åbnet hver dag kl\. (\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?(?:[,.]|$)/u.exec(line)).filter(Boolean);
  if (schedule.length !== 1) throw new Error("Missing KAI regular public swim timetable");
  const interval = (sh, sm, eh, em) => {
    const start = asMinutes(sh, sm ?? 0);
    const end = asMinutes(eh, em ?? 0);
    if (Number(sm) >= 60 || Number(em) >= 60 || start >= end || end > 1440) throw new Error("Invalid KAI opening interval");
    return { start, end };
  };
  const regular = interval(...schedule[0].slice(1));
  const status = load(statusHtml);
  kaiVisible(status);
  const { closures, onsenClosed, common, wellness, modern } = kaiOperatingProgramme(status, $, regular, interval, normalized);
  const holidays = $("main h4").filter((_, node) => normalized($(node).text()) === "Ændrede åbningstider over julen");
  const holidayRows = holidays.next("ul").children("li");
  if (holidays.length > 1 || holidays.length && !holidayRows.length) throw new Error("Missing KAI holiday hours");
  const published = new Map();
  for (const row of holidayRows.toArray()) {
    const match = /^(\d{2})\.(\d{2})\.(\d{4}) (?:Lukket|kl\. (\d{2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{2})(?:[.:](\d{2}))?)$/u.exec(normalized($(row).text()));
    if (!match) throw new Error("Unexpected KAI holiday hours");
    const [, day, month, year, sh, sm, eh, em] = match;
    const date = `${year}-${month}-${day}`;
    if (addDays(date, 0) !== date || published.has(date)) throw new Error("Invalid KAI holiday date");
    published.set(date, { from: date, to: date, kind: "swim", intervals: sh ? [interval(sh, sm, eh, em)] : [] });
  }
  const today = localDate.format(new Date(source.checkedAt));
  const missing = sections.filter(section => !section.reservationOnly)
    .flatMap(section => section.exceptions)
    .find(override => override.kind === "swim" && !override.label && override.from === override.to &&
      override.from >= today && Array.isArray(override.intervals) && !published.has(override.from));
  if (missing) throw new Error("Missing previously verified KAI holiday hours for " + missing.from);
  const updates = sections.filter(section => !section.reservationOnly).map(section => {
    const hours = section.hours.filter(group => group.label !== "Onsen-bad").flatMap(group => {
      const weekFor = label => Array.from({ length: 7 }, (_, day) =>
        kaiWithoutMaintenance([regular], closures.get(label), day));
      if (group.label !== "Dalbassin og Onsen" && group.label !== "Dalbassin")
        return [{ ...group, week: weekFor(group.label), source }];
      const dal = { ...group, label: "Dalbassin", poolName: "Dalbassin", week: weekFor("Dalbassin"), source };
      return onsenClosed ? [dal] : [dal, { ...dal, label: "Onsen-bad", poolName: "Onsen-bad", week: weekFor("Onsen-bad") }];
    });
    const exceptions = section.exceptions.filter(override => override.kind !== "swim" ||
      override.from !== override.to || !published.has(override.from) ||
      override.label && (override.from < today || !kaiManagedHoliday(section, override)));
    const dated = [...published.values()];
    // An explicitly shortened holiday opening must also respect the current
    // named basin's maintenance window. Never restate a past dated slot from
    // today's maintenance programme.
    if (modern) for (const row of published.values()) {
      if (row.from < today || !row.intervals.length) continue;
      for (const group of hours) {
        const intervals = kaiWithoutMaintenance(row.intervals, closures.get(group.label), weekday(row.from));
        if (JSON.stringify(intervals) === JSON.stringify(row.intervals)) continue;
        if (exceptions.some(old => old.kind === "swim" && old.label === group.label && old.from <= row.from && old.to >= row.to))
          throw new Error("Conflicting independently published KAI pool holiday hours");
        dated.push({ ...row, label: group.label, intervals });
      }
    }
    const notices = section.notices.filter(notice => !kaiIsManagedNotice(notice));
    const texts = [...common];
    if (onsenClosed && section.pools.some(pool => pool.name === "Onsen-bad")) texts.push(kaiOnsenNotice);
    notices.push(...texts.map(text => ({ text, url: kaiStatusUrl, from: today, to: today })));
    return { section, hours, exceptions: [...exceptions, ...dated], notices };
  });
  // Bookable wellness keeps its own booking mechanism and no invented public
  // timetable. Operational restrictions are useful even to a booked guest.
  {
    const section = sections.find(s => s.id === kaiPoolId + "-wellness" && s.reservationOnly);
    if (section && (modern || wellness.length || section.notices.some(kaiIsManagedNotice))) {
      const notices = section.notices.filter(notice => !kaiIsManagedNotice(notice));
      notices.push(...[...common, ...wellness].map(text => ({ text, url: kaiStatusUrl, from: today, to: today })));
      updates.push({ section, notices });
    }
  }
  return updates;
}
