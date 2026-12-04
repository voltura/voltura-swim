import { createHash } from "node:crypto";
import { load } from "cheerio";
import { collectGoteborgAccessibility, goteborgContact, goteborgPoolDetails } from "./goteborg-pools.mjs";
import { applyAccessibilityGuide, sitevisionAccessibility } from "./municipal-accessibility.mjs";
import { vattenhusetAccessibility } from "./vattenhuset.mjs";
import { collectValhallaLanes } from "./valhalla-lanes.mjs";
import { interbookPoolContact, pdfReceptionContact, receptionContact } from "./registered-contact.mjs";
import { medleyHours } from "./medley.mjs";
import { extractText } from "unpdf";
import geography from "../data/sweden-geography.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };
import { addDays, holidayDates, hoursFor, localClock, weekday } from "../src/availability.ts";
import { visitorAmenityKeys } from "../src/model.ts";
import { addLinkedVisitorAmenities, facilityPageText, publishedFacilityOffers, refreshSpaAmenities, reviewedAmenityOffers, visitorAmenities, visitorInfoLines } from "./visitor-amenities.mjs";
import { advertisedPreview, normal, parseContact, parseWeek, sourceAddress } from "./stockholm.mjs";
import { ersbodabadetHoursUrl, fetchErsbodabadetHours } from "./ersbodabadet.mjs";
import { botkyrkaPoolDetails, collectActicPoolTemperature, ekeroPoolDetails, hagabadetPoolDetails, hakkasPoolDetails, halmstadOutdoorPoolDetails, harjedalenPoolDetails, himlabadetOutdoorDetails, huddingePoolDetails, koppelhallanDetails, lundOutdoorPoolDetails, malmoOutdoorPoolDetails, midgardsbadetOutdoorDetails, norrahammarPoolDetails, parkbadetKronanDetails, piteaPoolDetails, refreshNamedPoolLaneCounts, refreshNamedPoolTemperatureMinimums, refreshNamedPoolTemperatures, ronnebyPoolDetails, rosenlundPoolDetails, skellefteaPoolDetails, sommarlandPoolDetails, sorredsbadetPoolDetails, svedalaOutdoorPoolDetails, vallentunaPoolDetails } from "./registered-pool-details.mjs";
import { norrtaljePoolDetails } from "./norrtalje-pools.mjs";
import { sodertornClosedHolidays, varbyHoursDetails, varbyPoolDetails, varbyReception } from "./varby.mjs";
import { collectActicLaneCalendar, collectMorbybadetCalendar, collectSydpoolenDetails } from "./sydpoolen.mjs";
import { fetchHjortvikenPass, parseHjortvikenPass } from "./hjortviken.mjs";
import { bookingPoolDetails } from "./ornskoldsvik-pools.mjs";

const municipalityNames = new Map(geography.municipalities);
const baseAmenityKeys = ["sauna", "hotTub", "gym", "classes"];
const lundKamratkortUrl = "https://lund.se/omsorg-och-stod/funktionsnedsattning/stod-for-dig-med-funktionsnedsattning/kamratkortet";
const lundKamratkortNote = "När badet är öppet går en stödperson in gratis med Kamratkortet. Du som har kortet betalar ordinarie inträde.";
const umeaKompiskortUrl = "https://www.umea.se/omsorgochstod/funktionsnedsattning/fritidsaktiviteterochmotesplatser/kompiskortet.4.1c16b00a1742340e02e2446.html";
const factPagePools = { parkbadetKronan: parkbadetKronanDetails, koppelhallan: koppelhallanDetails, ronneby: ronnebyPoolDetails, vallentuna: vallentunaPoolDetails, norrahammar: norrahammarPoolDetails, rosenlund: rosenlundPoolDetails, hakkas: hakkasPoolDetails, huddinge: huddingePoolDetails, lundOutdoor: lundOutdoorPoolDetails, halmstadOutdoor: halmstadOutdoorPoolDetails, malmoOutdoor: malmoOutdoorPoolDetails, sorredsbadet: sorredsbadetPoolDetails, skelleftea: skellefteaPoolDetails, ekero: ekeroPoolDetails, midgardsbadetOutdoor: midgardsbadetOutdoorDetails, hagabadet: hagabadetPoolDetails, pitea: piteaPoolDetails, sommarland: sommarlandPoolDetails, svedalaOutdoor: svedalaOutdoorPoolDetails, himlabadetOutdoor: himlabadetOutdoorDetails };
const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const factsDocument = venue => new URL(venue.factsUrl ?? venue.url, venue.url).href.split("#")[0];
const sharedFactsDocuments = new Set([...Map.groupBy(venues, factsDocument)]
  .filter(([, entries]) => new Set(entries.map(entry => entry.facilityId ?? entry.id)).size > 1).map(([url]) => url));
const fyrishovRenovationUrl = "https://fyrishov.se/om-oss/renovering-av-fyrishovs-bad/";
const publicHolidays = ["nyårsdagen", "trettondagen", "långfredagen", "påskdagen", "annandag påsk", "första maj", "kristi himmelsfärd",
  "nationaldagen", "midsommardagen", "alla helgons dag", "juldagen", "annandag jul"];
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

function makeGroup({ label, kind, poolKind, poolLength, poolName }, week, source) {
  return { label, kind, ...(poolKind ? { poolKind } : {}), ...(poolLength ? { poolLength } : {}),
    ...(poolName ? { poolName } : {}), week, source, notes: [] };
}

function capPoolHours(windows, end) {
  return windows?.filter(window => window.start < end)
    .map(window => ({ ...window, end: Math.min(window.end, end) })) ?? null;
}

function poolHoursWithin(windows, opening) {
  return windows.flatMap(window => opening.map(limit => ({
    ...window, start: Math.max(window.start, limit.start), end: Math.min(window.end, limit.end),
  }))).filter(window => window.start < window.end);
}

function parseErsbodabadet($, _venue, source, today) {
  $("script,style").remove();
  const rows = [...new Set(lines($, $("body")))];
  const groups = new Map([
    ["motionssim", "Motionssim"],
    ["allmänbad", "Allmänbad"],
    ["babybad", "Babybad"],
  ].map(([activity, label]) => [activity, makeGroup({ label, kind: "swim" }, weekdays.map(() => []), source)]));
  if (!rows.some(row => /^övriga dagar och tider /iu.test(row))) throw new Error("Missing Ersbodabadet weekly schedule");
  for (const row of rows) {
    const match = row.match(weekdayStart);
    if (!match) continue;
    const session = row.slice(match[0].length).match(/^(?:ar)?\s+(motionssim|allmänbad|babybad)\s+(.+)$/iu);
    if (!session) continue;
    const [, label, times] = session;
    const activity = label.toLowerCase();
    const day = weekdays.indexOf(match[0].toLowerCase());
    const intervals = clockRanges(times.replace(/(?<![\d.:])(\d{1,2})\s*[-–—]\s*(\d{1,2})(?![\d.:])/gu, "$1:00–$2:00"));
    if (!intervals?.length) throw new Error("Missing times for Ersbodabadet " + label);
    const group = groups.get(activity);
    for (const { start, end } of intervals) {
      if (!group.week[day].some(slot => slot.start === start && slot.end === end)) {
        group.week[day].push({ start, end, ...(activity === "babybad" && { restricted: true }) });
      }
    }
  }
  const hours = [...groups.values()].filter(group => group.week.some(day => day.length));
  if (!hours.some(group => group.label !== "Babybad")) throw new Error("Missing Ersbodabadet public swimming hours");
  const notices = [];
  const exceptions = [];
  for (const row of rows.filter(row => /^badet (?:är )?stängt\b/iu.test(row))) {
    const date = dateOf(row, today);
    if (!date) throw new Error("Undated Ersbodabadet closure");
    if (date < today) continue;
    exceptions.push({ from: date, to: date, intervals: [] });
    notices.push({ from: date, to: date, text: row, url: source.url });
  }
  return { hours, exceptions, notices };
}

function addOverride(exceptions, group, date, intervals) {
  if (date && intervals !== null) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, intervals });
}

function parseSkepplandaWeek($, _venue, source, today) {
  const page = normal($("main").text());
  const table = $("main table").filter((_, node) =>
    /badtemperatur/iu.test($(node).find("tr").first().text())).first();
  const entry = emptyWeek().map(() => []);
  const lap = emptyWeek().map(() => []);
  const family = emptyWeek().map(() => []);
  const covered = new Set();
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    covered.add(day);
    for (const slot of lines($, cells.eq(1)).flatMap(line => line.split(/(?=kl\s*\d)/iu))) {
      const times = clockRanges(slot) ?? [];
      if (/motionssim/iu.test(slot)) lap[day].push(...times);
      if (/bad oc[hk]+ lek/iu.test(slot)) family[day].push(...times);
    }
    entry[day] = combineSwimWindows([...lap[day], ...family[day]]).map(({ start, end }) => ({ start, end: end - 30 }))
      .filter(({ start, end }) => start < end);
  }
  if (covered.size < 5 || !entry.some(day => day.length) || !/insläpp[^.]*30 minuter/iu.test(page)) {
    throw new Error("Missing Skepplanda swimming timetable or admission cutoff");
  }
  const hours = [
    makeGroup({ label: "Insläpp", kind: "entry" }, entry, source),
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lap, source),
    makeGroup({ label: "Bad och lek", kind: "swim" }, family, source),
  ];
  const exceptions = [];
  if (/stängt i maj månad/iu.test(table.text())) {
    const year = Number(today.slice(0, 4));
    for (const candidate of [year, year + 1]) {
      for (let day = 1; day <= 31; day++) {
        const date = new Date(Date.UTC(candidate, 4, day));
        if (date.getUTCDay() !== 6) continue;
        const iso = date.toISOString().slice(0, 10);
        if (iso >= today) hours.forEach(group => addOverride(exceptions, group, iso, []));
      }
    }
  }
  return { hours, exceptions, holidays: /stäng[dt][^.]*röda dagar/iu.test(page) ? publicHolidays.map(name => ({ name, kind: "closed" })) : [] };
}

function parseVargardaWeek($, _venue, source, today) {
  const page = normal($("main").text());
  const year = page.match(/öppettider\s+(20\d{2})/iu)?.[1];
  if (year && year !== today.slice(0, 4)) return {};
  const table = $("main table").filter((_, node) =>
    /målgrupp.*bassängtid/iu.test($(node).find("tr").first().text())).first();
  const swim = emptyWeek().map(() => []);
  const lap = emptyWeek().map(() => []);
  const baby = emptyWeek().map(() => []);
  for (const [activity, audience, text] of tableRows($, table).slice(1)) {
    const day = weekdays.indexOf(activity.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const intervals = clockRanges(text) ?? [];
    if (/allmänhet/iu.test(audience)) swim[day].push(...intervals);
    else if (/vuxna/iu.test(audience) && /motionssim|varmbad/iu.test(activity)) {
      lap[day].push(...intervals.map(interval => ({
        ...interval, restricted: true, note: /varmbad/iu.test(activity) ? "Varmbad för vuxna" : "Motionssim för vuxna",
      })));
    } else if (/babybad/iu.test(activity)) {
      baby[day].push(...intervals.map(interval => ({ ...interval, restricted: true, note: audience })));
    }
  }
  if (!swim.some(day => day.length)) throw new Error("Missing Vårgårda public swimming timetable");
  return {
    hours: [
      makeGroup({ label: "Allmänhetens bad", kind: "swim" }, swim, source),
      makeGroup({ label: "Motionssim och varmbad", kind: "swim", poolKind: "lap", poolLength: 16.5 }, lap, source),
      makeGroup({ label: "Babybad", kind: "swim" }, baby, source),
    ].filter(group => group.week.some(day => day.length)),
    holidays: /stängt alla röda dagar/iu.test(page) ? publicHolidays.map(name => ({ name, kind: "closed" })) : [],
  };
}

function parseTangaSeason($, venue, source, today) {
  const article = normal($("article").text());
  const slot = article.match(/(?:öppet|öppettider)\s+kl\.?\s*(\d{1,2}(?:[.:]\d{2})?\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?)\s+varje dag/iu);
  const interval = slot && (outdoorClockRanges(slot[1]) ?? [])[0];
  const nextSummer = article.match(/stängt för säsongen[^.!]*sommaren (20\d{2})/iu)?.[1];
  const visit = interval ? {
    ...venue.visit,
    notes: ["Under sommarsäsongen är de ordinarie badtiderna " + slot[1] + ". Kontrollera aktuella säsongsdatum.", ...venue.visit.notes],
  } : venue.visit;
  if (nextSummer && today < nextSummer + "-06-01") {
    return { visit, closure: { to: nextSummer + "-05-31", text: "Stängt för säsongen", url: source.url } };
  }
  return { visit };
}

function parseHerrljungaSportcenter($, venue, source) {
  const table = $("main table").filter((_, node) =>
    /ordinarie öppettider.*simhall.*reception/iu.test($(node).find("tr").first().text())).first();
  const entry = emptyWeek();
  const swim = emptyWeek();
  for (const [label, poolHours, receptionHours] of tableRows($, table).slice(1)) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    swim[day] = clockRanges(poolHours);
    entry[day] = clockRanges(receptionHours);
  }
  if (swim.some(day => day === null) || entry.some(day => day === null)) {
    throw new Error("Missing Herrljunga swimming or admission schedule");
  }
  const lesson = lines($, $("main li")).find(line => /^simskolor pågår.*endast motionssim/iu.test(line));
  const family = swim.map((day, index) => {
    const weekday = weekdays[index];
    const sentence = lesson?.split(/\.\s+/u).find(part => part.toLowerCase().includes(weekday));
    const lessonSlot = sentence && (clockRanges(sentence) ?? [])[0];
    if (!lessonSlot) return day;
    return day.flatMap(interval => [
      { start: interval.start, end: Math.min(interval.end, lessonSlot.start) },
      { start: Math.max(interval.start, lessonSlot.end), end: interval.end },
    ].filter(({ start, end }) => start < end));
  });
  const limitedLanes = lines($, $("main li")).find(line => /^på tisdagar.*abonnerade/iu.test(line));
  return {
    hours: [
      makeGroup({ label: "Reception", kind: "entry" }, entry, source),
      makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, swim, source),
      makeGroup({ label: "Undervisningsbassäng", kind: "swim", poolKind: "teaching", poolLength: 12 }, family, source),
    ],
    visit: { ...venue.visit, notes: [limitedLanes, ...venue.visit.notes].filter(Boolean) },
  };
}

function parseNossebroHours($, venue, source, today) {
  const page = normal($("main").text());
  const title = heading($, "^öppettider$");
  const rows = lines($, title.parent().children("p"));
  const edition = rows.find(row => /vecka\s+\d+.*\(/iu.test(row));
  const dates = edition?.match(/\(\s*(\d{1,2}\s+\p{L}+)\s*[-–]\s*(\d{1,2}\s+\p{L}+)\s*\)/u);
  const updatedYear = page.match(/sidan uppdaterad:\s*(20\d{2})/iu)?.[1];
  const validFrom = dates && dateOf(dates[1], today, updatedYear);
  const validTo = dates && dateOf(dates[2], today, updatedYear);
  const group = venue.environment === "outdoor" ? "utomhus" : "inomhus";
  const publicSwim = emptyWeek().map(() => []);
  const lap = emptyWeek().map(() => []);
  let current = null;
  for (const row of rows) {
    if (new RegExp("^allmänhetens bad " + group + ":", "iu").test(row)) current = publicSwim;
    else if (/^motionssim:$/iu.test(row)) current = group === "inomhus" ? lap : null;
    else if (/^[\p{L} ]+:$/u.test(row)) current = null;
    if (!current) continue;
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    const intervals = clockRanges(row) ?? [];
    if (day < 0 || !intervals.length) continue;
    if (current === publicSwim && /barnfritt/iu.test(row)) {
      lap[day].push(...intervals.map(interval => ({ ...interval, restricted: true, note: "Relax med motionssim, barnfritt" })));
    } else {
      current[day].push(...intervals.filter(interval =>
        !current[day].some(existing => existing.start === interval.start && existing.end === interval.end)));
    }
  }
  const exceptions = ["julafton", "juldagen", "nyårsafton", "nyårsdagen", "trettondagsafton"]
    .filter(name => group === "inomhus" && updatedYear && rows.some(row => row.toLowerCase() === name + " stängt"))
    .map(name => holidayDates(Number(updatedYear) + Number(name === "nyårsdagen" || name === "trettondagsafton"))[name])
    .filter(date => date && date >= today)
    .map(date => ({ from: date, to: date, intervals: [] }));
  if (!publicSwim.some(day => day.length)) return { exceptions };
  if (!validFrom || !validTo || validFrom > validTo) throw new Error("Missing Nossebro published timetable dates");
  const hours = [
    makeGroup({ label: "Allmänhetens bad", kind: "swim" }, publicSwim, source),
    makeGroup({ label: "Motionssim", kind: "swim" }, lap, source),
  ].filter(item => item.week.some(day => day.length)).map(item => ({ ...item, validFrom, validTo }));
  return { hours, exceptions };
}

function parseBackeforsPublicBooking($, _venue, source) {
  const title = heading($, "^bokningsbara tider$");
  const table = title.parent().find("table").first();
  const week = emptyWeek();
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    const intervals = lines($, cells.eq(1)).flatMap(line => clockRanges(line) ?? []);
    week[day] = intervals.map(interval => ({ ...interval, restricted: true, note: "Förbokning krävs" }));
  }
  if (week.some(day => day === null) || !week.some(day => day.length)) {
    throw new Error("Missing Bäckefors public booking schedule");
  }
  return { hours: [makeGroup({ label: "Bokningsbart bad", kind: "swim" }, week, source)] };
}

function parseRadahallenWeek($, venue, source) {
  const groups = [
    { label: "Reception", kind: "entry", caption: /^cafeteria.*reception/iu },
    { label: "Familjebad", kind: "swim", caption: /^familjebad/iu },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25, caption: /^motionssim/iu },
    { label: "Varmvattenbassäng", kind: "swim", poolKind: "teaching", caption: /^varmvattenbassäng/iu, note: "Rehabbad" },
    { label: "Vuxenkväll", kind: "swim", caption: /^vuxenkvällar/iu, note: "Endast vuxna" },
    { label: "Seniorbad", kind: "swim", caption: /^seniorbad/iu, note: "Från 65 år" },
    { label: "Bad för barn 0–3 år", kind: "swim", poolKind: "leisure", caption: /^babysimma/iu, note: "För barn 0–3 år med vuxen" },
  ];
  const tables = $("table").toArray();
  const hours = groups.flatMap(spec => {
    const table = tables.find(node => spec.caption.test(normal($(node).children("caption").text())));
    if (!table) {
      if (spec.label === "Familjebad" || spec.kind === "entry") throw new Error("Missing Rådahallen timetable");
      return [];
    }
    const week = emptyWeek().map(() => []);
    for (const [label, start, , end] of tableRows($, $(table)).slice(1)) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0 || !end) continue;
      const intervals = clockRanges(start + "-" + end) ?? [];
      week[day].push(...intervals.map(interval => spec.note ? { ...interval, restricted: true, note: spec.note } : interval));
    }
    if (!week.some(day => day.length)) throw new Error("No Rådahallen times for " + spec.label);
    return [makeGroup(spec, week, source)];
  });
  const update = lines($, $("[role=main] p")).find(line => /arbete pågår just nu.*bastu/iu.test(line));
  return { hours, visit: { ...venue.visit, notes: [update, ...venue.visit.notes].filter(Boolean) } };
}

function radahallenHolidayHours(html, today, hours) {
  const { text, url } = JSON.parse(html);
  if (!text) return { exceptions: [], notices: [] };
  const heading = text.match(/jul och nyår (20\d{2})/iu);
  if (!heading) throw new Error("Unrecognized Rådahallen holiday document");
  const year = Number(heading[1]);
  const days = new RegExp("^\\s*(?:" + weekdays.join("|") + ")\\s+(\\d{1,2}(?:/\\d{1,2}|\\s+\\p{L}+)):\\s*", "gimu");
  const matches = [...text.matchAll(days)];
  if (!matches.length) throw new Error("Missing Rådahallen holiday periods");
  const categories = [
    ["Reception", /cafeteria\s*([\d.]+\s*-\s*[\d.]+)/iu],
    ["Familjebad", /familjebad\s*([\d.]+\s*-\s*[\d.]+)/iu],
    ["Motionssim", /motionssim(?:\s+och\s+rehabbad)?\s*([\d.]+\s*-\s*[\d.]+)/iu],
    ["Varmvattenbassäng", /rehabbad\s*([\d.]+\s*-\s*[\d.]+)/iu],
    ["Vuxenkväll", /vuxenkväll\s*([\d.]+\s*-\s*[\d.]+)/iu],
  ];
  const exceptions = [];
  const notices = [];
  for (const [index, match] of matches.entries()) {
    const date = dateOf(match[1], today, year + Number(/januari|\/1$/iu.test(match[1])));
    if (!date || date < today) continue;
    const block = normal(text.slice(match.index + match[0].length, matches[index + 1]?.index));
    const slots = new Map(categories.map(([label, re]) => [label, clockRanges(block.match(re)?.[1].replace(/\.$/u, "") ?? "") ?? []]));
    const all = [...slots.values()];
    if (!/\bstängt\b/iu.test(block) && !all.some(intervals => intervals.length)) continue;
    for (const group of hours) {
      const sample = group.week.flat().find(interval => interval?.restricted);
      const intervals = (slots.get(group.label) ?? []).map(interval =>
        sample ? { ...interval, restricted: true, note: sample.note } : interval);
      addOverride(exceptions, group, date, intervals);
    }
    notices.push({ from: date, to: date, text: all.some(intervals => intervals.length) ? "Ändrade öppettider" : "Stängt", url });
  }
  return { exceptions, notices };
}

function parseVitaSandarsPool($, _venue, source, today) {
  const text = normal($(".entry-content").text() || $("main").text() || $("body").text());
  const year = $('meta[property="article:modified_time"]').attr("content")?.match(/^20\d{2}/u)?.[0];
  const last = text.match(/poolområdet är öppet ända till\s+(\d{1,2}\/\d{1,2})/iu)?.[1];
  const end = last && year && dateOf(last, today, year);
  if (end && today > end && today <= Number(year) + 1 + "-04-30") {
    return { closure: { from: addDays(end, 1), to: Number(year) + 1 + "-04-30", text: "Stängt för säsongen", url: source.url } };
  }
  const summer = /pool(?:er|området)[^.]{0,150}(?:öppet under sommaren|öppet under sommarsäsongen)/iu.test(text);
  const month = Number(today.slice(5, 7));
  if (summer && (month <= 4 || month >= 10)) {
    const currentYear = Number(today.slice(0, 4));
    return { closure: { to: (currentYear + Number(month >= 10)) + "-04-30", text: "Stängt för säsongen", url: source.url } };
  }
  return {};
}

function parseJokkmokkWeek($, _venue, source, today) {
  const rows = lines($, ($("main").length ? $("main") : $("body")).find("p"));
  const regular = rows.map(row => row.match(/öppet för allmänheten\s+([^.!]+?)\s+kl(?:ockan)?\.?\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu)).find(Boolean);
  if (!regular) throw new Error("Missing Östra simhall public swimming hours");
  const week = parseWeek([regular[1] + " " + regular[2]]);
  if (!week.some(intervals => intervals?.length)) throw new Error("Invalid Östra simhall public swimming hours");
  const group = makeGroup({ label: "Allmänt bad", kind: "swim" }, week.map(intervals => intervals ?? []), source);
  const start = dateOf(rows.find(row => /allmänna badet.*startar upp/iu.test(row)) ?? "", today);
  const closure = start && start > today
    ? { from: today, to: addDays(start, -1), text: "Stängt fram till terminsstart", url: source.url } : undefined;
  const exceptions = [];
  const notices = [];
  for (const row of rows.filter(value => /^Avvikande öppettider:.*stängt/iu.test(value))) {
    const date = dateOf(row, start ?? today);
    if (!date || date < today) continue;
    addOverride(exceptions, group, date, []);
    notices.push({ from: date, to: date, text: row.replace(/^Avvikande öppettider:\s*/iu, ""), url: source.url });
  }
  return { hours: [group], exceptions, notices, closure };
}

function jokkmokkBookingNotices(venue, html, today, hours) {
  const $ = load(html);
  const rows = lines($, ($("main").length ? $("main") : $("body")).find("p"));
  if (!rows.some(row => /privatpersoner.*boka vår varmvattenbassäng/iu.test(row))) throw new Error("Missing Jokkmokk booking page");
  const published = rows.find(row => /^Senast uppdaterad:\s*20\d{2}-\d{2}-\d{2}/iu.test(row))?.match(/20\d{2}-\d{2}-\d{2}/u)?.[0];
  if (!published) throw new Error("Missing Jokkmokk booking publication date");
  const exceptions = [];
  const notices = [];
  for (const row of rows) {
    const message = row.match(/allmänna badet håller stängt\s+(\p{L}+\s+\d{1,2}\/\d{1,2}(?:\/20\d{2})?)/iu);
    if (!message) continue;
    const date = dateOf(message[1], published);
    if (!date || date < today) continue;
    addOverride(exceptions, hours[0], date, []);
    notices.push({ from: date, to: date, text: "Allmänna badet är stängt.", url: venue.exceptionsUrl });
  }
  return { exceptions, notices };
}

function parseJokkmokkSummer($, venue, source, today) {
  const rows = lines($, ($("main").length ? $("main") : $("body")).find("p"));
  const range = rows.find(row => /^Öppet\s+kl\./iu.test(row));
  const [window] = clockRanges(range ?? "") ?? [];
  if (!window || !rows.some(row => /fri entré till utebadet/iu.test(row))) throw new Error("Missing Arctic Camp pool hours");
  const time = value => String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
  const visit = { ...venue.visit, notes: [`Badet är öppet ${time(window.start)}–${time(window.end)} under högsäsong. Kontrollera säsongsdatumen före besöket.`, ...(venue.visit?.notes ?? [])] };
  const year = Number(today.slice(0, 4));
  if (today < year + "-05-01") return { visit, closure: { from: year + "-01-01", to: year + "-04-30", text: "Stängt för säsongen", url: source.url } };
  if (today > year + "-09-30") return { visit, closure: { from: year + "-10-01", to: year + 1 + "-04-30", text: "Stängt för säsongen", url: source.url } };
  return { visit };
}

function parseActic($, venue, source, today) {
  const sharedHolidayHours = venue.acticSharedHolidayHours;
  if (sharedHolidayHours && !heading($, "^" + RegExp.escape(sharedHolidayHours.facilityHeading) + "$").length) {
    throw new Error("Missing Actic opening-hours page for " + venue.name);
  }
  if (venue.closedPattern && new RegExp(venue.closedPattern, "iu").test(normal($("main").text()))) {
    return { closure: { text: venue.closureText, url: source.url } };
  }
  if (venue.reopeningNotice) {
    const pattern = new RegExp(venue.reopeningNotice, "iu");
    const notice = lines($, $("main p")).map(text => text.match(pattern)).find(Boolean);
    const updated = $("meta[property='article:modified_time']").attr("content")?.match(/^20\d{2}-\d{2}-\d{2}/u)?.[0];
    if (notice && updated) {
      const from = dateOf(notice[1], updated);
      const reopens = dateOf(notice[2], updated);
      if (from && reopens && from < reopens && today < reopens) {
        return { closure: { from, to: addDays(reopens, -1), text: "Stängt för renovering", url: source.url } };
      }
    }
  }
  const tabs = venue.format === "acticTabs";
  const lists = $(tabs ? "#oppettider .page-component-center-open-hours-item" : ".list-opening-hours").toArray();
  const entry = [];
  const exceptions = [];
  const exceptionLists = [];
  const listLabel = list => {
    const header = $(list).children("li").first();
    return normal(header.find("span").first().text() || header.text()).replace(/\s+idag.*$/iu, "").replace(/^Öppettider\s+/iu, "");
  };
  for (const list of lists) {
    const rows = tabs ? $(list).find("ul").first().children("li") : $(list).children("li").slice(1);
    const label = listLabel(list);
    const configured = venue.groups?.find(group => group.heading === label);
    const kind = configured?.kind ?? (/^Kassan$/iu.test(label) ? "entry" : /^(?:Bassäng(?:en)?|Bad|Äventyrsbad|Simhall öppen)$/iu.test(label) ? "swim" : /^Gym$/iu.test(label) ? "gym" : "");
    if (!kind) {
      if (/^Avvikande tider$/iu.test(label)) {
        const primaryLabel = listLabel($(list).closest(".opening-hours-center-carousel").find(".list-opening-hours").first());
        const area = primaryLabel === "Bad" ? "swim" : primaryLabel === "Gym" ? "gym" : undefined;
        exceptionLists.push({ rows: rows.toArray(), area });
      }
      continue;
    }
    const poolKind = label === "Äventyrsbad" ? "leisure" : (label === "Bad" ? "lap" : undefined);
    const week = emptyWeek();
    rows.each((_, node) => {
      const row = normal($(node).text());
      const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
      if (day >= 0) {
        const intervals = clockRanges(row);
        week[day] = configured?.restricted ? intervals?.map(interval => ({ ...interval, restricted: true })) ?? null : intervals;
      }
    });
    if (week.some(value => value === null)) throw new Error("Incomplete Actic timetable: " + label);
    entry.push(makeGroup(configured ?? { label, kind, poolKind }, week, source));
  }
  if (venue.groups?.some(spec => !entry.some(group => group.label === spec.label))) throw new Error("Missing required Actic timetable");
  for (let index = 0; index < exceptionLists.length; index++) {
    const { rows, area } = exceptionLists[index];
    const fallbackKind = index === 0 ? "swim" : "gym";
    const defaults = entry.filter(group => group.kind === (sharedHolidayHours && area ? area : fallbackKind));
    let groups = defaults;
    let common = false;
    for (const node of rows) {
      const cells = $(node).find("span").toArray().map(element => normal($(element).text()));
      const date = dateOf(cells[0] ?? "", today);
      if (!date && cells.length === 1) {
        const label = venue.groups?.find(group => group.heading === cells[0])?.label ?? cells[0];
        common = Boolean(sharedHolidayHours && area && label === "Hela gymmet");
        groups = common ? defaults : (sharedHolidayHours && area ? defaults : entry).filter(group => group.label === label);
        continue;
      }
      const intervals = clockRanges(cells.slice(1).join(" "));
      for (const group of groups) {
        const restricted = venue.groups?.some(spec => spec.label === group.label && spec.restricted);
        // The common bath timetable can shorten the pool times. Individual pool schedules still control when they start.
        const windows = common && area === "swim" && date && intervals?.length
          ? group.week[weekday(date)].flatMap(window => intervals.map(limit => ({
            ...window, start: Math.max(window.start, limit.start), end: Math.min(window.end, limit.end),
          })).filter(window => window.start < window.end))
          : restricted && intervals ? intervals.map(interval => ({ ...interval, restricted: true })) : intervals;
        addOverride(exceptions, group, date, windows);
      }
    }
  }
  return { hours: entry, exceptions };
}

function zoeziComponents($, path) {
  const prefix = "window.HOMEPAGE_CONFIG = ";
  const setup = $("script").toArray().map(node => $(node).text().trim()).find(text => text.startsWith(prefix));
  if (!setup) throw new Error("Missing public Zoezi site configuration");
  const config = JSON.parse(setup.slice(prefix.length).replace(/;$/u, "")).config;
  const findPage = value => {
    if (!value || typeof value !== "object") return undefined;
    if (value.path === path && value.config) return value.config;
    return Object.values(value).map(findPage).find(Boolean);
  };
  const route = findPage(config.routes);
  if (!route) throw new Error("Missing Zoezi page " + path);
  const components = [];
  const collect = value => {
    if (!value || typeof value !== "object") return;
    if (typeof value.component === "string" && value.props) components.push(value);
    for (const child of Object.values(value)) collect(child);
  };
  collect(route);
  return components;
}

function parseZoeziPoolHours($, venue, source, today) {
  const path = new URL(source.url).pathname;
  const records = new Map();
  let title = "";
  for (const { component, props } of zoeziComponents($, path)) {
    if (component === "zoezi-text-next" && props.html) {
      title = normal(load(props.html)("h3").first().text()).replace(/\s+,/gu, ",");
    } else if (component === "zoezi-open-hours") {
      records.set(title, props);
      title = "";
    }
  }
  const hours = venue.groups.map(spec => {
    const regular = records.get(spec.label);
    if (!regular) throw new Error("Missing Zoezi timetable for " + spec.label);
    const week = weekdays.map((_, day) => {
      const text = regular["day" + (day + 1)];
      return typeof text === "string" && text.trim() ? clockRanges(text) : null;
    });
    return makeGroup(spec, week, source);
  });
  const special = zoeziComponents($, venue.holidayPath).filter(item => item.component === "zoezi-text-next")
    .map(item => item.props.html ?? "").join("");
  const holidayPage = load(special);
  const exceptions = [];
  const aliases = { "lille julafton": "dag före julafton", "långfredag": "långfredagen" };
  let year;
  for (const row of lines(holidayPage, holidayPage("h3, p"))) {
    if (/^Avvikande öppettider 20\d{2}$/iu.test(row)) {
      year = Number(row.slice(-4));
      continue;
    }
    if (!year) continue;
    const time = row.match(/(?<![\d/])\d{1,2}(?:[.:]\d{2})?\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?|\bstängt\b/iu);
    if (!time) throw new Error("Unrecognized Zoezi holiday hours");
    const name = row.slice(0, time.index).replace(/[\s-]+$/u, "").toLowerCase();
    const date = holidayDates(year)[aliases[name] ?? name] ?? dateOf(name, today, year);
    if (!date) throw new Error("Unrecognized Zoezi holiday date: " + name);
    const poolRule = row.match(/\(simhall\s+([^)]*)\)/iu)?.[1];
    const restriction = poolRule?.toLowerCase() === "stängd" ? "Stängt" : poolRule ?? time[0];
    const limits = clockRanges(restriction.replace(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1:00–$2:00"));
    if (!limits) throw new Error("Unrecognized Zoezi holiday limit");
    if (date < today) continue;
    const weekday = (new Date(date).getUTCDay() + 6) % 7;
    for (const group of hours) {
      addOverride(exceptions, group, date, (group.week[weekday] ?? []).flatMap(window =>
        limits.map(limit => ({ start: Math.max(window.start, limit.start), end: Math.min(window.end, limit.end) }))
          .filter(window => window.start < window.end)));
    }
  }
  if (!year) throw new Error("Missing Zoezi holiday schedule");
  return { hours, exceptions };
}

function parseBillesholmWeek($, _venue, source, today) {
  const paragraphs = lines($, $("main p"));
  if (paragraphs.some(line => /^Simhallen i Billesholm (?:har |är )?stängt? för säsongen\b/iu.test(line))) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const region = heading($, "^Ordinarie öppettider").parent();
  const rows = lines($, region.children("p"));
  const cutoff = rows.join(" ").match(/Kassan stänger (\d+) min före/iu);
  const eve = rows.join(" ").match(/Dag före röd dag har badet öppet klockan (\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  const eveHours = eve && clockRanges(eve[1]);
  if (!cutoff || !eveHours?.length || !/röd dag är badet stängt/iu.test(rows.join(" "))) {
    throw new Error("Missing Billesholm admission policy");
  }
  const groups = [{ label: "Motionssim", kind: "swim", poolKind: "lap" },
    { label: "Bad för alla", kind: "swim", poolKind: "leisure" }];
  const regular = groups.map(() => Array.from({ length: 7 }, () => []));
  const listed = new Set();
  for (const row of rows) {
    const weekday = row.match(weekdayStart)?.[0].toLowerCase();
    if (!weekday) continue;
    const day = weekdays.indexOf(weekday);
    listed.add(day);
    if (/:\s*stängt$/iu.test(row)) continue;
    const sessions = [...row.matchAll(/(motionssim|bad för alla)\s+kl\s*(.+?)(?=,\s*(?:motionssim|bad för alla)|$)/giu)];
    if (!sessions.length) throw new Error("Unrecognized Billesholm session");
    for (const [, label, times] of sessions) {
      const windows = clockRanges(times);
      if (!windows?.length) throw new Error("Unrecognized Billesholm hours");
      regular[groups.findIndex(group => group.label.toLowerCase() === label.toLowerCase())][day].push(...windows);
    }
  }
  if (listed.size < 6) throw new Error("Incomplete Billesholm timetable");
  const admission = intervals => intervals.map(interval => ({ ...interval, end: interval.end - Number(cutoff[1]) }))
    .filter(interval => interval.start < interval.end);
  const [lap, family] = groups.map((group, index) => makeGroup(group, regular[index], source));
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, weekdays
    .map((_, day) => admission(regular.flatMap(week => week[day])).sort((a, b) => a.start - b.start)), source);
  const hours = [lap, family, entry];
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  for (const holidayYear of [year, year + 1]) {
    const dates = holidayDates(holidayYear);
    const closed = new Set(publicHolidays.map(name => dates[name]));
    for (const date of closed) {
      for (const group of hours) addOverride(exceptions, group, date, []);
      const before = addDays(date, -1);
      if (before < today || closed.has(before)) continue;
      addOverride(exceptions, lap, before, []);
      addOverride(exceptions, family, before, eveHours);
      addOverride(exceptions, entry, before, admission(eveHours));
    }
  }
  return { hours, exceptions };
}

function parseHebySwimWeek(rows) {
  const week = emptyWeek();
  for (const row of rows) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const intervals = clockRanges(row);
    if (!intervals) throw new Error("Unrecognized Heby Arena swimming hours: " + row);
    const adult = clockRanges(row.match(/\(vuxensim\*?\s+([^)]*)\)/iu)?.[1] ?? "")?.[0];
    const morning = clockRanges(row.match(/\((?:morgonsim|motionssim|morgonbad)\*?\s+([^)]*)\)/iu)?.[1] ?? "")?.[0];
    if (adult && intervals[0] && adult.end === intervals[0].end && adult.start > intervals[0].start) {
      intervals[0].end = adult.start;
      intervals.push({ ...adult, restricted: true, note: "Vuxensim 18+" });
    }
    if (morning) intervals.unshift(morning);
    week[day] = intervals;
  }
  if (week.some(day => day === null)) throw new Error("Incomplete Heby Arena swimming hours");
  return week;
}

function parseHebyArena($, _venue, source, today) {
  const regular = heading($, "^Ordinarie öppettider$");
  const block = regular.next("h3").filter((_, node) => /^Simhall$/iu.test(normal($(node).text()))).next("p");
  const rows = lines($, block);
  const swimming = makeGroup({ label: "Simhall", kind: "swim" }, parseHebySwimWeek(rows), source);
  const hours = [swimming];
  const exceptions = [];
  const sunday = rows.find(row => /^söndag\b/iu.test(row));
  const monthlyBreak = sunday?.match(/\bgäller ej under\s+([\p{L}]+)\s*[-–]\s*([\p{L}]+)/iu);
  if (monthlyBreak) {
    const first = months.indexOf(monthlyBreak[1].toLowerCase().slice(0, 3));
    const last = months.indexOf(monthlyBreak[2].toLowerCase().slice(0, 3));
    if (first < 0 || last < first) throw new Error("Unrecognized Heby Arena Sunday closure months");
    const year = Number(today.slice(0, 4));
    for (const summer of [year, year + 1]) {
      for (let date = new Date(Date.UTC(summer, first, 1)); date.getUTCMonth() <= last && date.getUTCFullYear() === summer; date.setUTCDate(date.getUTCDate() + 1)) {
        if (date.getUTCDay() === 0) addOverride(exceptions, swimming, date.toISOString().slice(0, 10), []);
      }
    }
  }
  const autumn = heading($, "^Öppettider under höstlovet 20\\d{2}$");
  if (autumn.length) {
    const year = Number(normal(autumn.text()).slice(-4));
    const monday = isoWeekStart(year, 44);
    const autumnWeek = parseHebySwimWeek(lines($, autumn.nextUntil("h2", "p,ul")));
    autumnWeek.forEach((intervals, day) => addOverride(exceptions, swimming, addDays(monday, day), intervals));
  }
  return { hours, exceptions };
}

function parseLandskronaTables($, venue, source, today) {
  const exceptions = [];
  const notices = [];
  const hours = venue.groups.map(spec => {
    const table = $("table").filter((_, node) => new RegExp(spec.caption, "iu").test(normal($(node).children("caption").text()))).first();
    if (!table.length) throw new Error("Missing Landskrona pool timetable");
    const rows = tableRows($, table).slice(1);
    const week = parseWeek(rows.filter(([day]) => weekdayStart.test(day)).map(([day, time]) => day + " " + time)).map(day => day ?? []);
    if (!week.some(day => day.length)) throw new Error("Missing regular Landskrona swimming hours");
    if (spec.poolKind === "leisure") {
      const delay = lines($, $("main p")).map(line => line.match(/^Bassängen stänger (\d+) minuter/iu)).find(Boolean);
      if (!delay) throw new Error("Missing Landskrona family swim cutoff");
      for (const day of week) for (const window of day) window.end -= Number(delay[1]);
    }
    const group = makeGroup(spec, week, source);
    for (const [label, time = ""] of rows) {
      if (!/^stängt\b/iu.test(time) || !/^\d{1,2}\s/u.test(label)) continue;
      const date = dateOf(label, today);
      addOverride(exceptions, group, date, []);
      if (date && date >= today && /\bsimtävling\b/iu.test(time)) {
        notices.push({ from: date, to: date, text: group.label + ": " + time, url: source.url });
      }
    }
    return group;
  });
  return { hours, exceptions, notices };
}

function parseStenungsundArena($, _venue, source) {
  const pageLines = lines($, $("main p"));
  const entryRule = pageLines.find(line => /^Insläppet till simhallen stänger/iu.test(line));
  const lead = Number(entryRule?.match(/(\d+) minuter innan stängning/iu)?.[1]);
  if (!Number.isFinite(lead)) throw new Error("Missing Stenungsund Arena admission cutoff");
  const morning = "Kort krävs när receptionen är stängd";
  const adult = "Vuxenkväll";
  const restricted = (intervals, from, to, note) => intervals.flatMap(window => {
    if (window.end <= from || window.start >= to) return [window];
    return [
      { ...window, end: Math.min(window.end, from) },
      { start: Math.max(window.start, from), end: Math.min(window.end, to), restricted: true, note },
      { ...window, start: Math.max(window.start, to) },
    ].filter(interval => interval.start < interval.end);
  });
  const groupSection = label => $(".ske-opening-hours").filter((_, node) =>
    normal($(node).children("h2").text()) === label).first();
  const values = rows => rows.toArray().map(row => [
    normal($(row).find(".ske-opening-hours__day").text()).replace(/:$/u, ""),
    normal($(row).find(".ske-opening-hours__time").text()),
  ]);
  const reception = groupSection("Reception");
  const receptionWeek = new Map(values(reception.children("ul").children("li")).map(([day, text]) => [
    day.toLowerCase(), clockRanges(text),
  ]));
  const receptionDates = new Map(values(reception.find(".ske-opening-hours__info li")).map(([date, text]) => [date, clockRanges(text)]));
  const access = (windows, spec, day, date) => {
    if (spec.restriction || !windows.length) return windows;
    const receptionWindows = receptionDates.get(date) ?? receptionWeek.get(weekdays[day]);
    if (receptionWindows === undefined || receptionWindows === null) throw new Error("Missing Stenungsund Arena reception hours");
    const opens = receptionWindows[0]?.start ?? 1440;
    const closes = receptionWindows.at(-1)?.end ?? 0;
    const afterOpening = restricted(windows, 0, opens, morning);
    return restricted(afterOpening, closes, 1440, morning);
  };
  const spans = (text, spec) => {
    const windows = text.split(/,\s*(?=\d)/u).flatMap(part => {
      const times = clockRanges(part);
      if (times === null) throw new Error("Unrecognized Stenungsund Arena hours: " + part);
      const after = part.match(/efter (\d{1,2})[.:](\d{2}).*vuxenkväll/iu);
      if (after) return restricted(times, minutes(after[1], after[2]), 1440, adult);
      const note = /vuxenkväll/iu.test(part) ? adult : /babybad/iu.test(part) ? "Babybad för barn upp till 4 år" : spec.restriction;
      const depth = part.match(/\((djup \d+ cm)\)/iu)?.[1];
      return times.map(window => ({ ...window, ...(note ? { restricted: true, note } : depth ? { note: depth } : {}) }));
    });
    return windows;
  };
  const entryWindows = windows => {
    const close = Math.max(...windows.map(window => window.end));
    return windows.map(window => ({ ...window, end: Math.min(window.end, close - lead) }))
      .filter(interval => interval.start < interval.end);
  };
  const specs = [
    { label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Varmbassäng", kind: "swim", poolKind: "teaching", poolLength: 12.5 },
    { label: "Varmbassäng reserverad för personer med funktionsvariation eller medicinska behov",
      kind: "swim", poolKind: "teaching", poolLength: 12.5, restriction: "För personer med funktionsvariation eller medicinska behov" },
  ];
  const hours = [];
  const exceptions = [];
  for (const spec of specs) {
    const section = groupSection(spec.label);
    const week = emptyWeek();
    for (const [label, text] of values(section.children("ul").children("li"))) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day >= 0) week[day] = access(spans(text, spec), spec, day);
    }
    if (week.some(value => value === null)) throw new Error("Missing Stenungsund Arena weekday hours: " + spec.label);
    const group = makeGroup(spec, week, source);
    hours.push(group);
    const entry = spec === specs[0] ? makeGroup({ label: "Insläpp", kind: "entry" }, week.map(entryWindows), source) : null;
    if (entry) hours.push(entry);
    for (const [date, text] of values(section.find(".ske-opening-hours__info li"))) {
      if (!/^20\d{2}-\d{2}-\d{2}$/u.test(date) || !Number.isFinite(Date.parse(date))) throw new Error("Invalid Stenungsund Arena date");
      const close = text.match(/stänger\s+(?:kl\.?\s*)?(\d{1,2})[.:](\d{2})/iu);
      const day = (new Date(date).getUTCDay() + 6) % 7;
      const regular = week[day];
      const windows = close ? regular.map(window => ({ ...window, end: Math.min(window.end, minutes(close[1], close[2])) }))
        .filter(interval => interval.start < interval.end) : access(spans(text, spec), spec, day, date);
      addOverride(exceptions, group, date, windows);
      if (entry) addOverride(exceptions, entry, date, entryWindows(windows));
    }
  }
  return { hours, exceptions };
}

function stenungsundArenaNotices(html, url, today) {
  const $ = load(html);
  if (!heading($, "^Driftinformation$").length) throw new Error("Missing Stenungsund Arena notices");
  const exceptions = [];
  const notices = [];
  for (const item of $(".sv-channel-item .ske-alert-info").toArray()) {
    const title = normal($(item).find("h3").text());
    if (!/simhallen|bassäng/iu.test(title) || !/stäng|öppettid/iu.test(title)) continue;
    const published = $(item).find("time").attr("datetime")?.slice(0, 10) ?? today;
    const span = title.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})\s+(\p{L}+)/u);
    const to = dateOf(span ? span[2] + " " + span[3] : title, published);
    if (!to) continue;
    const from = span ? addDays(to, Number(span[1]) - Number(span[2])) : to;
    const href = $(item).find("h3 a").attr("href");
    notices.push({ from, to, text: title, url: new URL(href ?? url, url).href });
    if (/\bsimhallen\s+är\s+stängd\b/iu.test(title)) exceptions.push({ from, to, intervals: [] });
  }
  return { exceptions, notices };
}

function parseHedensBy($, _venue, source, today) {
  const title = heading($, "^Terminstider:?$");
  const rows = lines($, title.nextAll("p,ul"));
  const group = makeGroup({ label: "Bokningsbart bad", kind: "swim", poolKind: "teaching", poolLength: 12 }, emptyWeek(), source);
  const seasons = [];
  const exceptions = [];
  let season;
  for (const row of rows) {
    const term = row.match(/^(?:vår|höst)termin\s+(20\d{2})$/iu);
    if (term) {
      season = { year: Number(term[1]) };
      seasons.push(season);
      continue;
    }
    if (!season) continue;
    const date = dateOf(row.replace(/\bvecka\s+\d+\b/iu, ""), today, season.year);
    if (/^(?:vår|höst)terminen startar/iu.test(row)) season.from = date;
    else if (/^Vi stänger för (?:jul|sommar)/iu.test(row)) {
      season.until = date;
      season.reason = /sommar/iu.test(row) ? "Stängt för sommaruppehåll" : "Stängt för jul- och nyårsuppehåll";
    } else if (date && /^\d{1,2}\s+\p{L}+/u.test(row)) {
      const range = row.match(/^\d{1,2}\s+\p{L}+\s*[-–]\s*(\d{1,2}\s+\p{L}+)/u);
      const to = range ? dateOf(range[1], today, season.year) : date;
      exceptions.push({ from: date, to, intervals: [] });
    }
  }
  if (!seasons.length || seasons.some(({ from, until }) => !from || !until || from >= until)) {
    throw new Error("Missing Hedens by term dates");
  }
  const breaks = seasons.sort((a, b) => a.from.localeCompare(b.from)).map((term, index) => {
    const next = seasons[index + 1];
    return { from: term.until, ...(next && { to: addDays(next.from, -1) }), text: term.reason, url: source.url };
  });
  const closure = breaks.find(period => period.from <= today && (!period.to || today <= period.to));
  const reservationOnly = $("main p").toArray().some(node =>
    /varje timm[ae] är bokad för olika grupper och föreningar/iu.test(normal($(node).text())));
  const link = $("main a[href]").toArray().find(node => /^Boka bassängen\b/iu.test(normal($(node).text())));
  const url = link && URL.parse($(link).attr("href"), source.url);
  const booking = url?.origin === "https://minasidor.ockero.se" && !url.username && !url.password ? [{ title: "Boka bassängen", url: url.href }] : [];
  return { hours: [group], exceptions, closure, notices: breaks.filter(period => period.from > today), reservationOnly, booking };
}

function parsePartilleBjorndammen($, _venue, source, today) {
  const block = expression => $("accordion-block").filter((_, node) => expression.test($(node).attr("title") ?? ""));
  const sessions = widget => {
    const days = [];
    let session;
    for (const row of lines($, widget.children("p,h4,ul"))) {
      if (weekdayStart.test(row) && /kassan?|insläpp|stängt/iu.test(row)) {
        session = { heading: row, entry: outdoorClockRanges(row), swim: [] };
        if (session.entry === null) throw new Error("Missing Björndammens simhall entry hours: " + row);
        days.push(session);
        continue;
      }
      const bath = row.match(/^klockan\s*(.*?)\s+(?:allmänt bad|motionssim)\b/iu);
      if (!session || !bath) continue;
      const intervals = outdoorClockRanges(bath[1]);
      if (!intervals?.length) throw new Error("Missing Björndammens simhall swim hours: " + row);
      session.swim.push(...intervals);
    }
    if (!days.length || days.some(day => day.entry.length > 0 && !day.swim.length)) {
      throw new Error("Incomplete Björndammens simhall opening hours");
    }
    return days;
  };
  const specs = [
    { field: "swim", label: "Allmänt bad", kind: "swim", poolKind: "lap", poolLength: 16.67 },
    { field: "entry", label: "Insläpp", kind: "entry" },
  ];
  const ordinary = block(/^Ordinarie öppettider/iu).first();
  const standard = sessions(ordinary);
  const groups = specs.map(spec => {
    const week = weekdays.map(day => standard.find(session => session.heading.toLowerCase().startsWith(day))?.[spec.field] ?? []);
    return makeGroup(spec, week, source);
  });
  const holidayNames = holidayDates(2000);
  const aliases = { "trettondedag jul": "trettondagen", långfredag: "långfredagen",
    "kristi himmelfärdsdag": "kristi himmelsfärd", "sveriges nationaldag": "nationaldagen" };
  const holidays = [...new Set(lines($, block(/^Stängningsdagar/iu).find("li")).map(row => {
    const name = row.toLowerCase();
    return aliases[name] ?? name;
  }))].filter(name => Object.hasOwn(holidayNames, name)).map(name => ({ name, kind: "closed" }));
  const exceptions = [];
  for (const widget of block(/^Öppettider i Björndammens simhall/iu).toArray()) {
    const period = lines($, $(widget).children("p")).map(row =>
      row.match(/^(\d{1,2}\s+\p{L}+\s+20\d{2})\s*[-–]\s*(\d{1,2}\s+\p{L}+\s+20\d{2})$/u)).find(Boolean);
    const from = period && dateOf(period[1], today);
    const to = period && dateOf(period[2], today);
    if (!from || !to || from > to) continue;
    const years = [...new Set([Number(from.slice(0, 4)), Number(to.slice(0, 4))])];
    for (const day of sessions($(widget))) {
      const date = years.map(year => dateOf(day.heading, today, year)).find(value => value >= from && value <= to);
      if (!date) throw new Error("Invalid Björndammens simhall exception date: " + day.heading);
      for (const [i, spec] of specs.entries()) addOverride(exceptions, groups[i], date, day[spec.field]);
    }
  }
  return { hours: groups, holidays, exceptions };
}

function parseGavleOpeningLists($, venue, source, today) {
  const exceptions = [];
  const eveningAccess = lines($, $("main p, main li")).find(line => /åldersgräns.*år/iu.test(line) && /kvällssim/iu.test(line));
  const hours = venue.groups.map(spec => {
    const section = heading($, spec.heading).closest(".place-info");
    const lists = section.find(".opening-list-section");
    const rows = lists.first().find(".opening-list").children().toArray().map(row => lines($, $(row).children("p")));
    const week = parseWeek(rows.map(([day, time]) => day?.replace(/\s*\([^)]+\)/u, "") + " " + time));
    for (const [day] of rows) {
      const after = day?.match(/\(([^)]*kvällssim[^)]*)\)/iu)?.[1];
      if (!after) continue;
      const windows = clockRanges(after);
      const dayIndex = weekdays.indexOf(day.split(" ")[0].toLowerCase());
      if (!windows?.length || !eveningAccess || dayIndex < 0 || !week[dayIndex]?.length) throw new Error("Unrecognized Gävle evening swim");
      week[dayIndex].push(...windows.map(window => ({ ...window, note: eveningAccess.replace(/^\*\s*/u, "") })));
    }
    const group = makeGroup(spec, week, source);
    for (const calendar of lists.slice(1).toArray()) {
      const year = Number($(calendar).find(".opening-section-title").text().match(/\b20\d{2}\b/u)?.[0]);
      if (!year) throw new Error("Undated Gävle holiday timetable");
      for (const row of $(calendar).find(".opening-list").children().toArray()) {
        const [day, time] = lines($, $(row).children("p"));
        const date = dateOf(day ?? "", today, year);
        const windows = clockRanges(time ?? "");
        if (!date || windows === null) throw new Error("Unrecognized Gävle holiday timetable");
        addOverride(exceptions, group, date, windows);
      }
    }
    return group;
  });
  return { hours, exceptions };
}

function sundsvallRows($, block) {
  const rows = [];
  for (const node of block.find("h3,h4,p,li").toArray()) {
    const item = $(node);
    if (item.is("h3,h4")) rows.push({ title: normal(item.text()), level: node.name, lines: [] });
    else if (!item.parents("li").length) rows.at(-1)?.lines.push(...lines($, item));
  }
  return rows;
}

function combineSwimWindows(windows) {
  const combined = [];
  for (const window of [...windows].sort((a, b) => a.start - b.start)) {
    const previous = combined.at(-1);
    if (previous && previous.end >= window.start && previous.restricted === window.restricted) {
      previous.end = Math.max(previous.end, window.end);
    } else combined.push({ ...window });
  }
  return combined;
}

function parseTranemoSimhall($, _venue, source) {
  if (!/insläpp till badet stänger 45 minuter/iu.test(normal($("main").text()))) {
    throw new Error("Missing Tranemo simhall admission cutoff");
  }
  const table = $("main table").filter((_, node) => /^Ordinarie öppettider$/iu.test(normal($(node).children("caption").text()))).first();
  const entry = emptyWeek();
  const lap = emptyWeek();
  const teaching = emptyWeek();
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    const lapIntervals = [];
    const teachingIntervals = [];
    const admission = [];
    for (const activity of lines($, cells.last())) {
      const intervals = clockRanges(activity);
      if (intervals === null) throw new Error("Unrecognized Tranemo simhall hours: " + activity);
      admission.push(...intervals);
      const note = /seniorbad/iu.test(activity) ? "Seniorbad (55+)"
        : /endast vuxna/iu.test(activity) ? "Vuxensim (18+)"
        : /vattenträningen|vattenträning i stora bassängen/iu.test(activity) ? "Endast deltagare i vattenträning" : "";
      const windows = note ? intervals.map(interval => ({ ...interval, restricted: true, note })) : intervals;
      if (!/lek i lilla bassängen/iu.test(activity)) lapIntervals.push(...windows);
      if (!/morgonsim|endast vuxna|vattenträn|motionssim i stora bassängen/iu.test(activity)) {
        teachingIntervals.push(...windows.map(interval => /endast i vuxens sällskap/iu.test(activity)
          ? { ...interval, note: "Barn badar i vuxens sällskap" } : interval));
      }
    }
    const gates = combineSwimWindows(admission);
    const final = gates.at(-1);
    if (final) final.end -= 45;
    entry[day] = gates.filter(interval => interval.start < interval.end);
    lap[day] = lapIntervals;
    teaching[day] = teachingIntervals;
  }
  return { hours: [
    makeGroup({ label: "Insläpp", kind: "entry" }, entry, source),
    makeGroup({ label: "25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25 }, lap, source),
    makeGroup({ label: "Lilla bassängen", kind: "swim", poolKind: "teaching" }, teaching, source),
  ] };
}

function parseHalmstadArena($, _venue, source, today) {
  const normalHours = heading($, "^Ordinarie öppettider");
  const season = normal(normalHours.text());
  const table = normalHours.next("table");
  const [head = [], ...rows] = tableRows($, table);
  const plans = [
    { label: "Äventyrsbad", kind: "swim", poolKind: "leisure" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
  ];
  const hours = plans.map(plan => {
    const column = head.indexOf(plan.label);
    if (column < 1) throw new Error("Halmstad Arena swimming table changed");
    const week = emptyWeek();
    for (const [label, ...cells] of rows) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0) continue;
      const text = cells[column - 1] ?? "";
      const match = text.match(/(\d{1,2})[-–]årsgräns\s+(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
      const publicTimes = clockRanges((match ? text.slice(0, match.index) : text).replace(/Bubbelpoolen.*$/iu, ""));
      if (publicTimes === null) throw new Error("Invalid Halmstad Arena swimming times");
      if (!match) {
        week[day] = publicTimes;
        continue;
      }
      const restricted = clockRanges(match[2])?.[0];
      if (!restricted) throw new Error("Invalid Halmstad Arena age restriction");
      week[day] = [
        ...publicTimes.map(window => ({ ...window, end: Math.min(window.end, restricted.start) }))
          .filter(window => window.end > window.start),
        { ...restricted, restricted: true, note: `${match[1]}-årsgräns` },
      ];
    }
    return makeGroup(plan, week, source);
  });
  const reception = lines($, normalHours.nextAll("p")).map(line => line.match(/Receptionen stänger (\d+) minuter före bassängtid/iu)).find(Boolean);
  if (!reception) throw new Error("Missing Halmstad Arena reception cutoff");
  const lead = Number(reception[1]);
  const admission = sessions => combineSwimWindows(sessions.map(({ start, end }) => ({ start, end })))
    .map(({ start, end }) => ({ start, end: end - lead })).filter(({ start, end }) => start < end);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, weekdays.map((_, day) =>
    admission(hours.flatMap(group => group.week[day] ?? []))), source);
  const exceptions = [];
  const seasonYear = Number(season.match(/\b20\d{2}\b/u)?.[0]);
  const holidays = heading($, "^Jul- och nyårsöppettider").next("p");
  for (const line of lines($, holidays)) {
    const match = line.match(/^(\d{1,2}) (dec|jan)\b:\s*(.+)$/iu);
    if (!match) continue;
    const [, day, month, description] = match;
    const year = seasonYear && (month.toLowerCase() === "jan" && /höst/iu.test(season) ? seasonYear + 1 : seasonYear);
    const date = dateOf(day + " " + month, today, year);
    const weekday = weekdays.indexOf(description.match(/som en vanlig (\p{L}+)/iu)?.[1]?.toLowerCase());
    const sessions = weekday < 0 ? clockRanges(description) : undefined;
    if (!date || sessions === null) throw new Error("Invalid Halmstad Arena holiday times");
    for (const group of hours) addOverride(exceptions, group, date, sessions ?? group.week[weekday]);
    addOverride(exceptions, entry, date, sessions ? admission(sessions) : entry.week[weekday]);
  }
  return { hours: [...hours, entry], exceptions };
}

function parseHalmstadOutdoors($, _venue, source, today) {
  const main = heading($, "^Öppettider och badsäsong$").closest(".sv-text-portlet-content");
  if (/stängt för säsongen/iu.test(normal(main.text()))) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const title = heading($, "^Ordinarie öppettider (?:bad)?bassäng");
  const week = parseWeek(lines($, title.next("p")).map(line => line.replace(/ och helgdag/iu, "")));
  if (week.some(value => value === null)) throw new Error("Halmstad outdoor pool timetable changed");
  const hours = makeGroup({ label: "Badbassänger", kind: "swim" }, week, source);
  const exceptions = [];
  const special = heading($, "^Avvikande öppettider").closest(".sv-text-portlet-content");
  for (const line of lines($, special.find("li"))) {
    const [day, ...times] = line.split(/:\s*/u);
    const date = dateOf(day, today);
    const intervals = clockRanges(times.join(":"));
    if (date && intervals) addOverride(exceptions, hours, date, intervals);
  }
  return { hours: [hours], exceptions };
}

function sundsvallWindows(rows) {
  const windows = rows.flatMap(row => {
    if (/^(?:gym|fritidsgård|relax|reception)/iu.test(row)) return [];
    if (/pensionärs\s*bad.*65\+/iu.test(row) && !/\bbad.*motionssim och pensionärs/iu.test(row)) return [];
    const adult = /\bvuxensim\b/iu.test(row);
    const text = row.replace(/(\d{1,2}) 00(?=\s+motionskväll)/iu, "$1.00")
      .replace(/(\d[.:]\d{2})[.:](?=\s|$)/gu, "$1");
    return (clockRanges(text) ?? [])
      .map(window => adult ? { ...window, restricted: true, note: "Vuxensim i hela bassängen." } : window);
  });
  const combined = combineSwimWindows(windows);
  return combined.length || rows.some(row => /^(?:bad:?\s*)?stängt\b/iu.test(row)) ? combined : null;
}

function parseSundsvallAccordions($, venue, source, today) {
  const accordion = title => title.closest(".sundsvall-main__accordion").find(".sv-decoration-content").first();
  const regular = heading($, "^Ordinarie öppettider");
  const dates = regular.text().match(/(\d{1,2} \p{L}+ 20\d{2})\s*[-–]\s*(\d{1,2} \p{L}+ 20\d{2})/u);
  if (!dates) throw new Error("Missing Sundsvall regular season dates");
  const [validFrom, validTo] = dates.slice(1).map(text => dateOf(text, today));
  if (!validFrom || !validTo || validFrom > validTo) throw new Error("Invalid Sundsvall regular season dates");
  const regularRows = sundsvallRows($, accordion(regular));
  const week = emptyWeek();
  const groups = new Set(venue.swimHeadings ?? []);
  let swimming = !groups.size;
  for (const row of regularRows) {
    const day = weekdays.indexOf(row.title.toLowerCase());
    if (groups.size && row.level === "h3") swimming = groups.has(row.title);
    if (swimming && day >= 0) {
      const windows = sundsvallWindows(row.lines);
      if (windows === null) throw new Error("Unrecognized Sundsvall regular swim hours: " + row.title + " " + row.lines.join(" / "));
      week[day] = week[day] === null ? windows : combineSwimWindows([...week[day], ...windows]);
    }
  }
  const group = { ...makeGroup({ label: "Simhall", kind: "swim" }, week, source), validFrom, validTo };
  const overrides = new Map();
  const startYear = Number(validFrom.slice(0, 4));
  const endYear = Number(validTo.slice(0, 4));
  const namedDate = (title, year) => holidayDates(year)[title.toLowerCase()
    .replace(/^långfredag$/u, "långfredagen").replace(/^sista april$/u, "valborgsmässoafton")
    .replace(/^1(?::a)? maj$/u, "första maj").replace(/^kristi himmels?färds?\s*(?:dag)?$/u, "kristi himmelsfärd")
    .replace(/^nationaldagen.*$/u, "nationaldagen")];
  const apply = (date, windows) => {
    if (date && date >= validFrom && date <= validTo && windows !== null) overrides.set(date, windows);
  };
  for (const { title, lines: times } of sundsvallRows($, accordion(heading($, "^Öppettider helgdagar$")))) {
    const windows = sundsvallWindows(times);
    for (const year of new Set([startYear, endYear])) apply(namedDate(title, year), windows);
  }
  let schoolWeek;
  for (const { title, lines: times } of sundsvallRows($, accordion(heading($, "^Öppettider skollov$")))) {
    const school = title.match(/^(Sportlov|Höstlov) vecka (\d{1,2})/iu);
    if (school) {
      const jan4 = `${/^sportlov/iu.test(school[1]) ? endYear : startYear}-01-04`;
      schoolWeek = addDays(jan4, (Number(school[2]) - 1) * 7 - (new Date(jan4).getUTCDay() + 6) % 7);
    } else if (/^Påsklov/iu.test(title)) {
      schoolWeek = holidayDates(endYear)["annandag påsk"];
    }
    const dated = title.match(/^(\d{1,2}) (december|januari)\b/iu);
    const day = weekdays.indexOf(title.split(" ")[0].toLowerCase());
    const date = dated ? dateOf(dated[0], today, dated[2].toLowerCase() === "januari" ? endYear : startYear)
      : day >= 0 && schoolWeek ? addDays(schoolWeek, day) : namedDate(title, endYear);
    apply(date, sundsvallWindows(times));
  }
  const notices = lines($, $("main p")).flatMap(text => {
    if (!/^Badet.*stäng[dt].*simtävling/iu.test(text)) return [];
    const date = dateOf(text, today);
    if (!date) return [];
    apply(date, []);
    return [{ from: date, to: date, text, url: source.url }];
  });
  const exceptions = [];
  for (const [date, windows] of overrides) addOverride(exceptions, group, date, windows);
  const priceBlock = accordion(heading($, "^Priser$"));
  const prices = sundsvallRows($, priceBlock);
  const pool = prices.findIndex(row => /^bad$/iu.test(row.title));
  const gym = prices.findIndex(row => /^gym$/iu.test(row.title));
  const swimmingPrices = prices.slice(Math.max(pool, 0), gym > pool ? gym : undefined);
  const price = swimmingPrices.filter(row => /^(?:bad|enkelbiljett(?: bad)?)$/iu.test(row.title))
    .flatMap(row => row.lines).find(line => /^Vuxen:\s*\d+\s*kronor/iu.test(line));
  const cashless = lines($, priceBlock.find("p")).find(line => /kontantfri anläggning/iu.test(line));
  const notes = [price && "Entré, " + price.replace(/^Vuxen/u, "vuxen").replace(/\.?$/u, "."), cashless].filter(Boolean);
  const visit = notes.length ? {
    notes: [...notes, ...(venue.visit?.notes ?? [])],
    links: [{ title: "Priser och badregler", url: source.url }, ...(venue.visit?.links ?? [])],
  } : venue.visit;
  return { hours: [group], exceptions, notices, visit };
}

function parseStodeSummer($, venue, source, today) {
  const main = $("main");
  if (!normal(main.text()).includes(venue.requiredText)) throw new Error("Missing Stöde outdoor pool description");
  const hours = [], exceptions = [];
  for (const node of main.find("h3").toArray()) {
    const title = $(node);
    const year = normal(title.text()).match(/^Öppettider sommar (20\d{2})$/iu)?.[1];
    if (!year || year < today.slice(0, 4)) continue;
    const dates = title.next("h3");
    const range = normal(dates.text()).match(/^(\d{1,2} \p{L}+)\s*[–-]\s*(\d{1,2} \p{L}+)$/u);
    const validFrom = range && dateOf(range[1], today, year);
    const validTo = range && dateOf(range[2], today, year);
    if (!validFrom || !validTo || validFrom > validTo) throw new Error("Invalid Stöde summer season");
    if (validTo < today) continue;

    const block = dates.nextUntil("h2,h3,h4");
    const swimRows = [], lapRows = [];
    for (const list of block.filter("ul").toArray()) {
      const days = normal($(list).prev("p").text());
      for (const row of lines($, $(list))) {
        const swim = row.match(/^Bad:\s*(?:klockan\s*)?(.+)$/iu);
        const lap = row.match(/^Motionssimning:\s*(.+?)\s+klockan:?\s*(.+)$/iu);
        if (swim) swimRows.push(days + " " + swim[1]);
        if (lap) lapRows.push(lap[1] + " " + lap[2].replace(/\.0\b/gu, ".00"));
      }
    }
    const swim = parseWeek(swimRows);
    if (swim.some(day => day === null)) throw new Error("Incomplete Stöde summer public hours");
    const groups = [makeGroup({ label: "Allmänt bad", kind: "swim" }, swim, source)];
    if (lapRows.length) {
      if (lapRows.some(row => !parseWeek([row]).some(day => day?.length))) throw new Error("Unrecognized Stöde summer lap hours");
      const lap = parseWeek(lapRows).map(day => day ?? []);
      groups.push(makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap" }, lap, source));
    }
    const midsummerClosed = block.filter("p").toArray().some(p =>
      /^Midsommarafton och midsommardagen:\s*Stängt\.?$/iu.test(normal($(p).text())));
    for (const group of groups) {
      hours.push({ ...group, validFrom, validTo });
      if (midsummerClosed) {
        const holidays = holidayDates(Number(year));
        for (const date of [holidays.midsommarafton, holidays.midsommardagen]) {
          if (date >= validFrom && date <= validTo) addOverride(exceptions, group, date, []);
        }
      }
    }
  }
  return { hours, exceptions };
}

function karlstadAccordion($, pattern) {
  return heading($, pattern).closest(".ks-accordion").find(".sv-decoration-content").first();
}

function parseValberg($, _venue, source, today) {
  const normalHours = karlstadAccordion($, "^Ordinarie öppettider simhallen$");
  const schedule = sundsvallRows($, normalHours);
  const week = Array.from({ length: 7 }, () => []);
  const cutoff = normal(normalHours.text()).match(/Kassan stänger klockan (\d{1,2})[.:](\d{2})/iu);
  if (!cutoff) throw new Error("Missing Vålberg admission cutoff");
  const latest = minutes(cutoff[1], cutoff[2]);
  for (const [index, day] of weekdays.entries()) {
    const row = schedule.find(item => item.title.toLowerCase() === day);
    if (!row) {
      if (index < 4) throw new Error("Missing Vålberg public weekday");
      continue;
    }
    week[index] = row.lines.flatMap(text => text.split(/(?<=bad|sim\*)\s*(?=\d{1,2}[.:])/iu)).flatMap(value => {
      const text = value.replace(/−/gu, "–");
      if (/pensionärsbad/iu.test(text)) return [];
      return (clockRanges(text) ?? []).map(window => /barnbad/iu.test(text) ? { ...window, note: "Barnbad" } : window);
    });
  }
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, week.map(windows =>
    windows.map(({ start, end }) => ({ start, end: Math.min(end, latest) })).filter(window => window.end > window.start)), source);
  const hours = [swim, entry];
  const exceptions = [];
  const special = sundsvallRows($, karlstadAccordion($, "^Avvikande öppettider simhallen$"));
  for (const { title, lines: deviations } of special) {
    const year = Number(title.match(/\b20\d{2}\b/u)?.[0]);
    if (!year) continue;
    for (const deviation of deviations) {
      const summer = deviation.match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) stängt/iu);
      if (summer) {
        const [from, to] = summer.slice(1).map(text => dateOf(text, today, year));
        if (from && to) exceptions.push({ from, to, intervals: [] });
      } else {
        const dates = deviation.match(/\b\d{1,2}\/\d{1,2}\b/gu) ?? [];
        for (const label of dates) {
          const date = dateOf(label, today, year);
          if (!date) continue;
          if (/morgonbadet är stängt/iu.test(deviation)) {
            const index = (new Date(date).getUTCDay() + 6) % 7;
            hours.forEach(group => addOverride(exceptions, group, date, group.week[index].filter(interval => interval.start >= 720)));
          } else if (/stängt/iu.test(deviation)) exceptions.push({ from: date, to: date, intervals: [] });
        }
      }
    }
  }
  return { hours, exceptions };
}

function parseSundstabadet($, _venue, source) {
  const board = karlstadAccordion($, "^BADA öppettider$");
  const rows = board.find("h3,h4").toArray();
  const linesFor = title => {
    const heading = rows.find(node => normal($(node).text()) === title);
    return heading ? lines($, $(heading).nextUntil("h3,h4", "p,ul")) : [];
  };
  const swim = makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, parseWeek(linesFor("Motionssim")), source);
  const adventure = makeGroup({ label: "Upplevelsebad", kind: "swim", poolKind: "leisure" }, parseWeek(linesFor("Upplevelsebad")), source);
  const exceptions = [];
  for (const line of linesFor("Avvikande öppettider")) {
    const [date, text, specific] = line.match(/^(20\d{2}-\d{2}-\d{2})\s+([^()]+?)(?:\s*\(Upplevelsebad\s+([^()]+)\))?$/iu)?.slice(1) ?? [];
    if (!date || !text) continue;
    const shared = clockRanges(text.trim());
    const different = specific && clockRanges(himlabadetTime(specific.trim()));
    if (shared === null || specific && different === null) throw new Error("Unrecognized Sundstabadet holiday time");
    addOverride(exceptions, swim, date, shared);
    addOverride(exceptions, adventure, date, different || shared);
  }
  return { hours: [swim, adventure], exceptions };
}

function parseSundstaActivity($, _venue, source, today) {
  const [regular, ...departures] = $("table").toArray();
  const week = parseWeek(tableRows($, regular).map(([day, time]) => day + " " + time));
  const group = makeGroup({ label: "Aktivitetsbassängen", kind: "swim", poolKind: "teaching" }, week, source);
  const exceptions = [];
  for (const table of departures) {
    for (const [label, time] of tableRows($, table)) {
      const date = dateOf(label, today);
      if (!date) continue;
      const day = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
      if (day >= 0 && day !== (new Date(date).getUTCDay() + 6) % 7) continue;
      addOverride(exceptions, group, date, clockRanges(time ?? ""));
    }
  }
  return { hours: [group], exceptions };
}

const borasWeekday = /^(mån(?:dag)?|tis(?:dag)?|ons(?:dag)?|tor(?:sdag)?|fre(?:dag)?|lör(?:dag)?|sön(?:dag)?)(?:\s*:\s*|\s+)(?:kl\.?\s*)?(.+)$/iu;

function borasClosingLead(body, group) {
  const phrase = group.kind === "entry" ? "Kassan(?: och insläppet)? stänger" : "Bassängerna[^.]*?stänger";
  const closing = body.match(new RegExp(phrase + "\\s+(\\d+)\\s*(tim\\w*|min\\w*)", "iu"));
  return closing ? Number(closing[1]) * (/^tim/iu.test(closing[2]) ? 60 : 1) : 0;
}

function borasAdjustIntervals(intervals, minutes) {
  return intervals.map(interval => ({ ...interval, end: interval.end - minutes })).filter(window => window.end > window.start);
}

function parseBorasWeek($, venue, source, today) {
  const content = $(".pagecontent");
  const body = lines($, content).join(" ");
  const season = body.match(/stängt för säsongen\.\s*öppnar åter i ([\p{L}]+ 20\d{2})/iu);
  const renovation = body.match(/stäng\p{L}* på\s*grund av reno\p{L}* fram till (hösten 20\d{2})/iu);
  if (season || renovation) {
    const text = season ? "Stängt för säsongen. Öppnar i " + season[1] + "." : "Stängt för renovering fram till " + renovation[1] + ".";
    return { closure: { text, url: source.url } };
  }
  const week = emptyWeek();
  for (const row of lines($, content.find("li"))) {
    const match = row.match(borasWeekday);
    if (!match) continue;
    const day = weekdays.findIndex(weekday => weekday.startsWith(match[1].toLowerCase()));
    const schedule = match[2].replace(/\s+stängt.*\bden\s+\d+.*$/iu, "").trim();
    const windows = clockRanges(schedule.replace(/\.$/u, ""));
    if (windows === null) continue;
    week[day] = windows.map(interval => {
      const ending = schedule.match(new RegExp(`\\b${Math.floor(interval.end / 60)}[.:]${String(interval.end % 60).padStart(2, "0")}\\s*\\((morgonsim|endast motionskväll)\\)`, "iu"));
      return ending ? { ...interval, note: ending[1] } : interval;
    });
  }
  for (const index of venue.closedDays ?? []) {
    if (week[index] === null) week[index] = [];
  }
  const swimming = { label: "Simhall", kind: "swim" };
  const swimLead = borasClosingLead(body, swimming);
  const group = makeGroup(swimming, week.map(windows => windows && borasAdjustIntervals(windows, swimLead)), source);
  const entry = { label: "Insläpp", kind: "entry" };
  const entryLead = borasClosingLead(body, entry);
  const hours = entryLead
    ? [group, makeGroup(entry, week.map(windows => windows && borasAdjustIntervals(windows, entryLead)), source)]
    : [group];
  const exceptions = [];
  for (const row of lines($, content.find("li"))) {
    const date = dateOf(row, today);
    if (!date || !/är badet stängt/iu.test(row)) continue;
    const closures = clockRanges(row);
    if (closures === null) continue;
    const day = (new Date(date).getUTCDay() + 6) % 7;
    for (const service of hours) {
      const open = closures.reduce((previous, closed) => previous.flatMap(window => {
        if (window.end <= closed.start || window.start >= closed.end) return [window];
        return [
          { ...window, end: closed.start },
          { ...window, start: closed.end },
        ].filter(interval => interval.start < interval.end);
      }), closures.length ? service.week[day] ?? [] : []);
      addOverride(exceptions, service, date, open);
    }
  }
  return { hours, exceptions };
}

function borasSpecialHours(venue, html, today, hours) {
  const $ = load(html);
  const content = $(".pagecontent");
  const body = lines($, content).join(" ");
  const exceptions = [];
  const notices = [];
  if (!content.length) throw new Error("Unrecognized Borås exception schedule");
  const apply = (from, to, windows, text) => {
    for (const group of hours) {
      const minutes = borasClosingLead(body, group) || venue.exceptionClosingLead?.[group.kind] || 0;
      exceptions.push({ from, to, kind: group.kind, label: group.label, intervals: borasAdjustIntervals(windows, minutes) });
    }
    if (text) notices.push({ from, to, text, url: venue.exceptionsUrl });
  };
  for (const row of lines($, content.find("li"))) {
    const value = row.match(/^(\d{1,2}\s+[\p{L}]+(?:\s+20\d{2})?)\s*:\s*(.+)$/u);
    if (!value) continue;
    const date = dateOf(value[1], today);
    const windows = clockRanges(value[2]);
    if (date && windows !== null) apply(date, date, windows);
  }
  const year = Number($("p").toArray().map(node => normal($(node).text()))
    .find(text => text.startsWith("Senast ändrad:"))?.match(/\b20\d{2}\b/u)?.[0]);
  for (const row of tableRows($, content.find("table"))) {
    const [label, , activity, schedule] = row;
    if (!label || !schedule) continue;
    const dates = label.match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})\s+([\p{L}]+)$/u);
    const from = dateOf(dates ? dates[1] + " " + dates[3] : label, today, year);
    const to = dates ? dateOf(dates[2] + " " + dates[3], today, year) : from;
    const windows = clockRanges(schedule);
    if (from && to && windows !== null) apply(from, to, windows, activity);
  }
  if (!exceptions.length) throw new Error("No recognized Borås exception dates");
  return { exceptions, notices };
}

function parseMarkKaskad($, _venue, source) {
  const content = $(".pagecontent");
  const table = content.find("table").first();
  const week = emptyWeek();
  const cutoff = lines($, content.find("li")).join(" ").match(/uppstigning ur bassängen[^.]*?(\d+) minuter före badhusets stängning/iu);
  if (!cutoff) throw new Error("Missing Kaskad pool cutoff");
  const lead = Number(cutoff[1]);
  for (const [label, time] of tableRows($, table)) {
    const day = weekdays.indexOf(label.toLowerCase());
    const windows = clockRanges(time ?? "");
    if (day < 0 || windows === null) continue;
    const adult = time.match(/\(([^()]*(?:vuxenkväll|vuxensim)[^()]*)\)/iu)?.[1];
    const restricted = adult && clockRanges(adult)?.[0];
    const intervals = borasAdjustIntervals(windows, lead);
    week[day] = restricted ? intervals.flatMap(window => {
      if (restricted.start >= window.end || restricted.end <= window.start) return [window];
      return [
        { start: window.start, end: Math.min(restricted.start, window.end) },
        { start: Math.max(window.start, restricted.start), end: Math.min(window.end, restricted.end), restricted: true, note: adult },
        { start: Math.max(window.start, restricted.end), end: window.end },
      ].filter(interval => interval.end > interval.start);
    }) : intervals;
  }
  const group = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  return { hours: [group] };
}

function parseOsmo($, source, today) {
  const group = makeGroup({ label: "Simhall", kind: "swim" }, emptyWeek(), source);
  const laps = makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, emptyWeek(), source);
  const split = rows => {
    const groups = [];
    for (const line of rows) {
      if (weekdayStart.test(line) || /^(julafton|nyårsafton)/iu.test(line)) groups.push({ day: line, times: [] });
      else if (groups.length) groups.at(-1).times.push(line);
    }
    return groups;
  };
  const publicSwim = (rows, lapOnly = false) => rows.flatMap(row => {
    if (/\b(?:vattengympa|vattenträning)\b/iu.test(row) ||
      lapOnly && !/\b(?:motionssim|allmänhe?tens?)\b/iu.test(row)) return [];
    const note = /gratisbad för alla barn.*ingen motionsbana/iu.test(row)
      ? "Gratisbad för barn utan motionsbana" : undefined;
    return (clockRanges(row) ?? []).map(interval => note ? { ...interval, restricted: true, note } : interval);
  });
  const weekly = heading($, "^Ordinarie öppettider").nextUntil("h2,h3", "p");
  for (const { day, times } of split(lines($, weekly))) {
    for (const [index, weekday] of weekdays.entries()) {
      if (day.toLowerCase().includes(weekday)) {
        group.week[index] = publicSwim(times);
        laps.week[index] = publicSwim(times, true);
      }
    }
  }
  const exceptions = [];
  const holiday = heading($, "^Öppettider under Jullovet");
  const updated = $("time[datetime]").filter((_, node) => /^Sidan senast ändrad:/iu.test(normal($(node).parent().text())))
    .first().attr("datetime")?.slice(0, 10);
  const hours = [group, laps];
  if (!updated || !Number.isFinite(Date.parse(updated))) return { hours, exceptions };
  const season = normal(holiday.text()).match(/(\d{1,2} december)\s*[-–]\s*(\d{1,2} januari)/iu);
  const decemberYear = Number(updated.slice(0, 4)) - Number(updated.slice(5, 7) === "01");
  const from = season && dateOf(season[1], updated, decemberYear);
  const to = season && dateOf(season[2], updated, decemberYear + 1);
  const addHoliday = (date, times) => {
    if (!from || !to || date < from || date > to || date < today) return;
    addOverride(exceptions, group, date, publicSwim(times));
    addOverride(exceptions, laps, date, publicSwim(times, true));
  };
  for (const { day, times } of split(lines($, holiday.next()))) {
    const dated = [...day.matchAll(/\b(\d{1,2})(?:\s+(januari|december))?\b/giu)];
    if (!dated.length && from && to && /^Lördagar och söndagar$/iu.test(day)) {
      for (let date = from; date <= to; date = addDays(date, 1)) {
        if (weekday(date) >= 5) addHoliday(date, times);
      }
    }
    const defaultMonth = dated.at(-1)?.[2];
    for (const [, number, month] of dated) {
      const monthName = month ?? defaultMonth;
      const date = dateOf(number + " " + monthName, updated, decemberYear + Number(monthName?.toLowerCase() === "januari"));
      if (!date) continue;
      const weekday = weekdays.indexOf(day.match(weekdayStart)?.[0].toLowerCase());
      if (weekday >= 0 && (new Date(date).getUTCDay() + 6) % 7 !== weekday) continue;
      addHoliday(date, times);
    }
  }
  return { hours, exceptions };
}

function molndalWeek($, pattern, select = row => clockRanges(row)) {
  return lines($, heading($, pattern).nextUntil("h2,h3,h4").filter("p"))
    .reduce((week, row) => {
      const match = row.match(weekdayStart);
      if (match) week[weekdays.indexOf(match[0].toLowerCase())] = select(row);
      return week;
    }, emptyWeek());
}

function parseForshallen($, _venue, source, today) {
  const block = heading($, "^Öppettider$").closest(".lp-expandable-content");
  if (!/kassan stänger 30 min innan badet stänger/iu.test(normal(block.text()))) {
    throw new Error("Missing Forshallen admission cutoff");
  }
  const ordinary = emptyWeek();
  const gate = intervals => combineSwimWindows(intervals.map(({ start, end }) => ({ start, end })))
    .map(({ start, end }) => ({ start, end: end - 30 })).filter(interval => interval.start < interval.end);
  for (const row of lines($, block.find("p"))) {
    const match = row.match(weekdayStart);
    if (!match) continue;
    const day = weekdays.indexOf(match[0].toLowerCase());
    const [regular, evening] = row.split(/,\s*kvällssim\s*/iu);
    let publicHours = outdoorClockRanges(regular.split(": ")[1] ?? "");
    if (publicHours === null) throw new Error("Unrecognized Forshallen hours for " + match[0]);
    const adult = evening ? outdoorClockRanges(evening)?.[0]
      : /morgonsim, 18-årsgräns/iu.test(regular) ? publicHours[0] : undefined;
    if (adult) {
      publicHours = publicHours.flatMap(interval => [
        ...(interval.start < adult.start ? [{ ...interval, end: Math.min(interval.end, adult.start) }] : []),
        ...(interval.end > adult.end ? [{ ...interval, start: Math.max(interval.start, adult.end) }] : []),
      ]);
      publicHours.push({ ...adult, restricted: true, note: evening ? "Kvällssim (18+)" : "Morgonsim (18+)" });
      publicHours.sort((a, b) => a.start - b.start);
    }
    ordinary[day] = publicHours;
  }
  if (ordinary.slice(0, 6).some(value => value === null)) throw new Error("Incomplete Forshallen opening hours");
  const swim = makeGroup({ label: "Simhallen", kind: "swim" }, ordinary, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, ordinary.map(day => day ? gate(day) : null), source);
  const published = $("main time[datetime]").first().attr("datetime")?.slice(0, 10);
  const exceptions = [];
  if (published) {
    for (const [label, value] of tableRows($, block.find("table").first())) {
      const match = label.match(/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\/(\d{1,2})$/u);
      if (!match) continue;
      const from = dateOf(match[1] + "/" + match[3], published);
      const to = dateOf((match[2] ?? match[1]) + "/" + match[3], published);
      const intervals = outdoorClockRanges(value);
      if (!from || !to || from > to || intervals === null) throw new Error("Invalid Forshallen holiday hours");
      for (let date = from; date <= to; date = addDays(date, 1)) {
        if (date < today) continue;
        addOverride(exceptions, swim, date, intervals);
        addOverride(exceptions, entry, date, gate(intervals));
      }
    }
  }
  return { hours: [entry, swim], exceptions };
}

function parseTibroWarm($, _venue, source, today) {
  const booking = normal(heading($, "^Bokning$").next("p").text());
  const range = booking.match(/mellan (\d{1,2} \p{L}+) och (\d{1,2} \p{L}+) (20\d{2})/iu);
  const window = booking.match(/helgfri måndag till fredag kl\.\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  if (!range || !window) throw new Error("Missing Tibro Varmbadhuset booking schedule");
  const year = Number(range[3]);
  const from = dateOf(range[1], today, year);
  const to = dateOf(range[2], today, year);
  if (!from || !to || from > to) throw new Error("Invalid Tibro Varmbadhuset booking dates");
  const holidays = holidayDates(year);
  const closed = new Set(publicHolidays.map(name => holidays[name]));
  const hours = makeGroup({ label: "Bokningsbara tider", kind: "swim", poolKind: "teaching" }, emptyWeek(), source);
  const intervals = clockRanges(window[1]).map(interval => ({ ...interval, restricted: true, note: "Förbokning krävs" }));
  const exceptions = [];
  for (let date = today < from ? from : today; date <= to && date <= addDays(today, 42); date = addDays(date, 1)) {
    const weekday = new Date(date).getUTCDay();
    addOverride(exceptions, hours, date, !closed.has(date) && weekday >= 1 && weekday <= 5 ? intervals : []);
  }
  return { hours: [hours], exceptions };
}

function parseAbybadetMolndal($, _venue, source) {
  const lapWeek = molndalWeek($, "^50-metersbassängen$");
  const shortLap = molndalWeek($, "^25-metersbassängen$", row =>
    /enbart öppet för lek/iu.test(row) ? [] : clockRanges(row));
  const shortLeisure = molndalWeek($, "^25-metersbassängen$", row => {
    const regular = clockRanges(row);
    const lapOnly = row.match(/endast motionssim (.+)$/iu);
    if (!lapOnly || !regular?.length) return regular;
    const restricted = outdoorClockRanges(lapOnly[1]);
    return restricted?.length ? [{ start: restricted[0].end, end: regular[0].end }] : null;
  });
  const groups = [
    makeGroup({ label: "50-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 50 }, lapWeek, source),
    makeGroup({ label: "Motionssim i 25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25 }, shortLap, source),
    makeGroup({ label: "Lek i 25-metersbassängen", kind: "swim", poolKind: "leisure", poolLength: 25 }, shortLeisure, source),
    makeGroup({ label: "Lilla och stora lekbassängen", kind: "swim", poolKind: "leisure" },
      molndalWeek($, "^Lilla och Stora lekbassängen$"), source),
    ...[1, 2].map(number => makeGroup({ label: "Varmbassäng " + number, kind: "swim", poolKind: "teaching" },
      molndalWeek($, "^Varmbassäng " + number + "$"), source)),
  ];
  const cutoff = normal(heading($, "^50-metersbassängen$").nextUntil("h2,h3,h4").text());
  if (!/insläpp stänger en timma före 50-metersbassängen/iu.test(cutoff)) throw new Error("Missing Åbybadet admission cutoff");
  const entry = lapWeek.map((day, index) => {
    const starts = groups.flatMap(group => group.week[index]?.map(interval => interval.start) ?? []);
    const end = day?.at(-1)?.end - 60;
    const start = Math.min(...starts);
    return Number.isFinite(end) && start < end ? [{ start, end }] : day?.length === 0 ? [] : null;
  });
  return { hours: [makeGroup({ label: "Insläpp", kind: "entry" }, entry, source), ...groups] };
}

function parseStreteredsbadet($, _venue, source) {
  const groups = [
    ["^Tider för allmänhetens bad$", "Allmänhetens bad", "Förbokning krävs"],
    ["^Tider för rehabbad$", "Rehabbad", "Förbokning och behov av rehabilitering eller anpassat bad"],
  ];
  return { hours: groups.map(([pattern, label, note]) => {
    const week = molndalWeek($, pattern, row => clockRanges(row)?.map(interval => ({ ...interval, restricted: true, note })) ?? null);
    if (!week.some(day => day?.length)) throw new Error("Missing Streteredsbadet opening hours: " + label);
    return makeGroup({ label, kind: "swim", poolKind: "teaching" }, week.map(day => day ?? []), source);
  }) };
}

async function fetchRegisteredExceptions(venue, fetchOfficial) {
  const html = await fetchOfficial(venue.exceptionsUrl);
  if (venue.format === "radahallenWeek") {
    const $ = load(html);
    const link = $("[role=main] a[href]").toArray().find(node => /(?:jul|nyar)[^/]*\.pdf(?:$|\?)/iu.test($(node).attr("href") ?? ""));
    if (!link) return JSON.stringify({ text: "", url: venue.exceptionsUrl });
    const url = new URL($(link).attr("href"), venue.exceptionsUrl);
    if (url.origin !== new URL(venue.exceptionsUrl).origin) throw new Error("Unexpected Rådahallen notices host");
    const { text } = await extractText(await fetchOfficial(url.href, "bytes"), { mergePages: true });
    return JSON.stringify({ text, url: url.href });
  }
  if (venue.format !== "abybadetMolndal") return html;
  const $ = load(html);
  if (!heading($, "^Åbybadet$").length) throw new Error("Unrecognized Åbybadet homepage");
  const link = $("main a[href]").toArray().find(node => /^Avvikande öppettider$/iu.test(normal($(node).text())));
  if (!link) return html;
  const url = new URL($(link).attr("href"), venue.exceptionsUrl);
  if (url.origin !== new URL(venue.exceptionsUrl).origin) throw new Error("Unexpected Åbybadet notices host");
  return fetchOfficial(url.href);
}

function abybadetNotices(venue, html, today, hours) {
  const $ = load(html);
  const exceptions = [];
  const notices = [];
  if (heading($, "^Åbybadet$").length) return { exceptions, notices };
  if (!heading($, "^Avvikande öppettider$").length) throw new Error("Unrecognized Åbybadet notices");
  const url = $("meta[property='og:url']").attr("content") ?? venue.exceptionsUrl;
  const published = new URL(url).pathname.match(/20\d{2}-\d{2}-\d{2}/u)?.[0] ?? today;
  for (const element of $("main h2,main h3").toArray()) {
    const item = $(element);
    const date = dateOf(normal(item.text()), published);
    const description = normal(item.next("p").text());
    if (!date || date < today || !description) continue;
    notices.push({ from: date, to: date, text: description, url });
    if (/hela Åbybadet.*håller stängt/iu.test(description)) {
      for (const group of hours) addOverride(exceptions, group, date, []);
    } else if (/ordinarie lördag/iu.test(description)) {
      for (const group of hours) addOverride(exceptions, group, date, group.week[5]);
    } else if (/övriga delar av Åbybadet håller stängt/iu.test(description) && /^50(?:-meters|m-)bassängen/iu.test(description)) {
      const lap = clockRanges(description.split(/\.\s/u)[0]);
      if (!lap?.length) continue;
      for (const group of hours) addOverride(exceptions, group, date,
        group.poolLength === 50 ? lap : group.kind === "entry" ? lap.map(({ start, end }) => ({ start, end: end - 60 })) : []);
    } else if (/^50-metersbassängen.*stänger kl\./iu.test(description)) {
      const close = description.match(/stänger kl\.\s*(\d{1,2})[.:](\d{2})/iu);
      const group = hours.find(item => item.poolLength === 50);
      if (!close || !group) continue;
      const weekday = (new Date(date).getUTCDay() + 6) % 7;
      const endMinute = minutes(close[1], close[2]);
      addOverride(exceptions, group, date, group.week[weekday]
        .map(interval => ({ ...interval, end: Math.min(interval.end, endMinute) })).filter(interval => interval.start < interval.end));
    }
  }
  return { exceptions, notices };
}

function parseTorvalla($, source, today) {
  const groups = [
    ["^Receptionens", "Reception", "entry"],
    ["^Stora bassängens", "Stora bassängen", "swim", "lap"],
    ["^Undervisningsbassängens", "Undervisningsbassäng", "swim", "teaching"],
    ["^Äventyrsplaskens", "Äventyrsplask", "swim", "leisure"],
  ];
  const updated = $("meta[name='Last-Modified']").attr("content")?.slice(0, 10);
  const exceptions = [];
  const notices = new Map();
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
    const group = makeGroup({ label, kind, poolKind }, week.some(value => value !== null) ? week : simple, source);
    const special = part.find("h3").filter((_, node) => /^Avvikande öppettider$/iu.test(normal($(node).text())));
    for (const row of lines($, special.next("ul"))) {
      const notice = row.match(/^(\d{1,2} \p{L}+(?: 20\d{2})?)\s*[-–]\s*(stängt mellan|bassängen stänger)\s+(\d{1,2})[.:](\d{2})(?:\s*[-–]\s*(\d{1,2})[.:](\d{2}))?\.?$/iu);
      if (!notice || !/^\d{4}-\d{2}-\d{2}$/u.test(updated ?? "")) continue;
      const [, day, description, startHour, startMinute, endHour, endMinute] = notice;
      const date = dateOf(day, updated);
      const start = minutes(startHour, startMinute);
      const end = /^stängt mellan$/iu.test(description) && endHour ? minutes(endHour, endMinute)
        : /^bassängen stänger$/iu.test(description) && !endHour ? 1440 : undefined;
      if (!date || date < today || !(start < end && end <= 1440)) continue;
      const regular = group.week[weekday(date)];
      if (!regular) continue;
      const open = regular.flatMap(interval => [
        { ...interval, end: Math.min(interval.end, start) },
        { ...interval, start: Math.max(interval.start, end) },
      ].filter(interval => interval.start < interval.end));
      addOverride(exceptions, group, date, open);
      const text = endHour ? row : `${label}: ${row}`;
      notices.set(date + text, { from: date, to: date, text, url: source.url });
    }
    return group;
  });
  return { hours, exceptions, notices: [...notices.values()] };
}

function parseSjuntorp($, _venue, source) {
  const regular = heading($, "^Ordinarie öppettider$");
  const rules = normal(regular.prev("p").text());
  const hoursBefore = rules.match(/kassan stänger (\d+) timm(?:e|ar) före/iu);
  const minutesBefore = rules.match(/bassängen stänger (\d+) minuter före/iu);
  if (!hoursBefore || !minutesBefore || !/gäller ej på onsdagens motionssim/iu.test(rules)) {
    throw new Error("Missing Sjuntorp admission and pool cutoffs");
  }
  const timetable = weekdays.map(() => []);
  let publishedDays = 0;
  for (const node of regular.nextUntil("h4", "h5").toArray()) {
    const day = weekdays.indexOf(normal($(node).text()).match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    publishedDays++;
    const windows = $(node).next("ul").find("li").toArray().flatMap(item => {
      const row = normal($(item).text());
      const [time, note = ""] = row.split(/:\s+/u, 2);
      const intervals = clockRanges(time);
      if (!intervals && !/^ej gym$/iu.test(row)) throw new Error("Unrecognized Sjuntorp swimming time " + row);
      return (intervals ?? []).map(interval => ({ ...interval, ...(note && { note }),
        ...(/babysim|remiss|endast|bokning/iu.test(note) && { restricted: true }) }));
    });
    timetable[day] = windows.sort((a, b) => a.start - b.start);
  }
  if (publishedDays < 5) throw new Error("Incomplete Sjuntorp schedule");
  const withCutoff = cutoff => timetable.map((day, index) => day.map((window, position) => {
    const next = day[position + 1];
    const continues = next?.start === window.end && next.restricted === window.restricted;
    const exempt = weekdays[index] === "onsdag" && /motionssim/iu.test(window.note ?? "");
    return { ...window, end: window.end - (continues || exempt ? 0 : cutoff) };
  }).filter(window => window.start < window.end));
  const swim = makeGroup({ label: "Simhall", kind: "swim", poolKind: "teaching" }, withCutoff(Number(minutesBefore[1])), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, withCutoff(60 * Number(hoursBefore[1])), source);
  return { hours: [swim, entry] };
}

function parseBollnasSwim($, venue, source, today) {
  const town = venue.id === "bollnas-simhall";
  const table = $("main table").filter((_, node) => /(?:från )?\d{1,2} \p{L}+ 20\d{2}/iu.test($(node).find("caption").text())).first();
  const caption = normal(table.find("caption").text());
  const dates = [...caption.matchAll(/\d{1,2} \p{L}+ 20\d{2}/gu)].map(match => dateOf(match[0], today));
  const [validFrom, validTo] = dates;
  if (!table.length || !validFrom) throw new Error("Missing Bollnäs public swim schedule edition");
  const groups = [
    { label: "Allmänt bad", kind: "swim", poolKind: "leisure" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: venue.pools[0].length },
  ];
  const weeks = groups.map(() => emptyWeek());
  const classified = (clocks, notes) => {
    const publicSwim = [];
    const laps = [];
    for (const value of clocks) {
      const row = value.trim();
      const intervals = clockRanges(row);
      if (!intervals) continue;
      if (town && /\*{2}/u.test(row) && /endast bastu/iu.test(notes)) continue;
      const lapOnly = /\bmotionssim\b/iu.test(row) || /\*(?!\*)$/u.test(row) && /motionssim/iu.test(notes);
      if (lapOnly) laps.push(...intervals.map(interval => ({ ...interval,
        ...(/18 år/iu.test(notes) && { restricted: true, note: "Motionssim, 18-årsgräns" }) })));
      else publicSwim.push(...intervals);
    }
    return [publicSwim, laps];
  };
  table.find("tr").slice(1).each((_, node) => {
    const cells = $(node).children("td");
    const day = weekdays.indexOf(normal(cells.eq(0).text()).toLowerCase());
    if (day < 0) return;
    const [regular, lap] = classified(lines($, cells.eq(1)), normal(cells.eq(2).text()));
    weeks[0][day] = regular;
    weeks[1][day] = lap;
  });
  if (weeks.some(week => week.includes(null))) throw new Error("Incomplete Bollnäs public swim timetable");
  const hours = groups.map((group, index) => ({ ...makeGroup(group, weeks[index], source), validFrom,
    ...(validTo && { validTo }) }));
  const exceptions = [];
  const holiday = $("main table").filter((_, node) => /DagDatumÖppet/iu.test($(node).find("tr").first().text().replace(/\s/gu, ""))).first();
  holiday.find("tr").slice(1).each((_, node) => {
    const cells = $(node).children("td");
    const label = normal(cells.eq(1).text());
    const year = Number(validFrom.slice(0, 4)) + (label.endsWith("/1") ? 1 : 0);
    const date = dateOf(label, today, year);
    if (!date) return;
    const [regular, lap] = classified(lines($, cells.eq(2)), "");
    addOverride(exceptions, hours[0], date, regular);
    addOverride(exceptions, hours[1], date, lap);
  });
  return { hours, exceptions };
}

function hudikAdmission(windows, lead) {
  const merged = [];
  for (const window of [...windows].sort((a, b) => a.start - b.start)) {
    const prior = merged.at(-1);
    if (prior && prior.end >= window.start && Boolean(prior.restricted) === Boolean(window.restricted)) {
      prior.end = Math.max(prior.end, window.end);
    } else {
      merged.push({ ...window });
    }
  }
  return merged.map(window => ({ ...window, end: window.end - lead })).filter(window => window.start < window.end);
}

function parseHudikSwim($, venue, source, today) {
  const table = $("main table").filter((_, node) => /ordinarie öppettider/iu.test($(node).find("caption").text())).first();
  const lead = Number(normal($("main").text()).match(/insläpp stänger (\d+) minuter före sista badtid/iu)?.[1]);
  if (!table.length || !lead) throw new Error("Missing Hudiksvall timetable or last admission");
  const groups = [
    { label: "Bad", kind: "swim", poolKind: "leisure" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: venue.pools[0].length },
    { label: "Insläpp", kind: "entry" },
  ];
  const weeks = groups.map(() => Array.from({ length: 7 }, () => []));
  const seen = new Set();
  let day = -1;
  for (const [label, raw, type] of tableRows($, table).slice(1)) {
    const nextDay = weekdays.indexOf(label?.match(weekdayStart)?.[0].toLowerCase());
    if (nextDay >= 0) { day = nextDay; seen.add(day); }
    if (!raw || day < 0 || !type || /^familjerelax/iu.test(type)) continue;
    const intervals = clockRanges(fullClock(raw));
    if (!intervals) throw new Error("Unrecognized Hudiksvall bath hours: " + raw);
    const group = /motionssim|morgonsim/iu.test(type) ? 1 : 0;
    weeks[group][day].push(...intervals.map(interval => ({ ...interval,
      ...(/endast.*kvinnor/iu.test(type) && { restricted: true, note: type }) })));
  }
  if (seen.size !== 7) throw new Error("Incomplete Hudiksvall public swim week");
  weeks[2] = weeks[0].map((intervals, day) => hudikAdmission([...intervals, ...weeks[1][day]], lead));
  const hours = groups.map((group, index) => makeGroup(group, weeks[index], source));

  const holidayNames = {
    "trettondag jul": "trettondagen", "dag före trettondag jul": "trettondagsafton",
    "valborgsmässoafton, sista april": "valborgsmässoafton", "kristi himmelfärdsdag": "kristi himmelsfärd",
    "sveriges nationaldag": "nationaldagen", "5 juni": "dagen före nationaldagen",
  };
  const closures = heading($, "^Avvikande öppettider helgdagar$").parent().find("li").toArray()
    .map(node => normal($(node).text()).toLowerCase());
  const holidays = [];
  const exceptions = [];
  for (const row of closures) {
    const match = row.match(/^(.+):\s*(stängt|stänger kl\.?\s*(\d{1,2})[.:](\d{2}))/u);
    if (!match) continue;
    const name = holidayNames[match[1]] ?? match[1];
    const previousDay = name.match(/^dag före (.+)$/u)?.[1];
    const calendarName = holidayNames[previousDay] ?? previousDay ?? name;
    const year = Number(today.slice(0, 4));
    if (match[2] === "stängt") { holidays.push({ name, kind: "closed" }); continue; }
    for (const target of [year, year + 1]) {
      const known = calendarName === "dagen före nationaldagen" ? target + "-06-05" : holidayDates(target)[calendarName];
      if (!known) continue;
      const date = previousDay ? addDays(known, -1) : known;
      const cap = minutes(match[3], match[4]);
      for (const group of hours) exceptions.push({ from: date, to: date, label: group.label,
        kind: group.kind, cap: cap - (group.kind === "entry" ? lead : 0) });
    }
  }

  const relax = heading($, "^Ändrade öppettider under relaxkvällarna$").parent().text();
  const adjustment = relax.match(/Datum:\s*([^.]+20\d{2})/iu)?.[1];
  const shortSession = relax.match(/öppet för allmänheten klockan (\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  const revised = relax.match(/öppnar klockan (\d{1,2})[.:](\d{2}).*?stänger klockan (\d{1,2})[.:](\d{2})/iu);
  if (adjustment && (shortSession || revised)) {
    for (const match of adjustment.matchAll(/(\d{1,2} \p{L}+)(?=[^0-9]|$)/gu)) {
      const year = Number(adjustment.slice(match.index).match(/20\d{2}/u)?.[0]);
      const date = dateOf(match[1], today, year);
      if (!date) continue;
      const weekday = (new Date(date).getUTCDay() + 6) % 7;
      const clip = intervals => {
        const opening = minutes(revised[1], revised[2]);
        const closing = minutes(revised[3], revised[4]);
        return intervals.map(interval => interval.end <= 12 * 60 ? interval
          : { ...interval, start: Math.max(interval.start, opening), end: Math.min(interval.end, closing) })
          .filter(interval => interval.start < interval.end);
      };
      const publicBath = shortSession ? clockRanges(shortSession[1]) : clip(weeks[0][weekday]);
      const lapBath = shortSession ? [] : clip(weeks[1][weekday]);
      addOverride(exceptions, hours[0], date, publicBath);
      addOverride(exceptions, hours[1], date, lapBath);
      addOverride(exceptions, hours[2], date, hudikAdmission([...publicBath, ...lapBath], lead));
    }
  }
  const notices = $("main h2,main h3").toArray().map(node => normal($(node).text()))
    .filter(text => /lilla bassängen.+stängd tills vidare|damernas bastu trasig/iu.test(text))
    .map(text => ({ text, url: source.url, ongoing: true }));
  return { hours, exceptions, holidays, notices };
}

function hudikChristmas(venue, html, today, hours) {
  const $ = load(html);
  const title = $("main h2").filter((_, node) => normal($(node).text()) === venue.name).first();
  const year = Number(venue.exceptionsUrl.match(/\/(20\d{2})-\d{2}-\d{2}-/u)?.[1]);
  const lead = Number(venue.entryLead ?? 30);
  const exceptions = [];
  for (const node of title.parent().find("h3").toArray()) {
    const day = normal($(node).text()).match(/(\d{1,2} (?:december|januari))/iu)?.[1];
    if (!day || !year) continue;
    const date = dateOf(day, today, year + (/januari/iu.test(day) ? 1 : 0));
    if (!date || date < today) continue;
    const block = $(node).nextUntil("h3");
    const rows = block.find("li").toArray().map(item => normal($(item).text()));
    const publicSwim = [];
    const laps = [];
    for (const row of rows) {
      const interval = clockRanges(row)?.[0];
      if (!interval) continue;
      if (/morgon-?sim|motionssim/iu.test(row)) laps.push(interval);
      else if (/kvinnobad/iu.test(row)) publicSwim.push({ ...interval, restricted: true, note: "Kvinnobad" });
      else if (/\bbad\b|disco|bassäng/iu.test(row) && !/bläckfisken|extrainsatt/iu.test(row) ||
        /^klockan\s+\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/iu.test(row)) publicSwim.push(interval);
    }
    const explicit = publicSwim.length || laps.length || /stängt|extrainsatt vattengymnastik/iu.test(normal(block.text()));
    if (!explicit) continue;
    addOverride(exceptions, hours[0], date, publicSwim);
    addOverride(exceptions, hours[1], date, laps);
    addOverride(exceptions, hours[2], date, hudikAdmission([...publicSwim, ...laps], lead));
  }
  return { exceptions, notices: [] };
}

function parseKarlskronaSwim($, venue, source, today) {
  const text = normal($("main").text());
  const offset = Number(text.match(/stänger (\d+) minuter innan stängning/iu)?.[1]);
  const publication = text.match(/\bUppdaterad (\d{1,2} \p{L}+ 20\d{2})\b/iu)?.[1];
  const referenceDate = publication && dateOf(publication, today) || today;
  if (!offset) throw new Error("Missing Karlskrona admission cutoff");
  const rodeby = venue.id === "rodeby-simhall";
  const header = rodeby ? /^Gym (?:och|&) bord\s*tennis$/iu : /^Barnbassäng(?:en)?$/iu;
  const tables = $("main table");
  tables.find(".tablesaw-cell-label").remove();
  const matching = tables.filter((_, node) => header.test(tableRows($, node)[0]?.[3]?.replaceAll("\u00ad", "") ?? ""));
  const table = matching.first();
  const rows = matching.toArray().flatMap(node => tableRows($, node).slice(1));
  if (!rows.length) throw new Error("Missing municipal pool timetable");
  const timetable = karlskronaHours(rows, venue, source, referenceDate, offset);
  if (rodeby) {
    const [lap, family, gym, admission] = timetable.hours;
    const changes = lines($, table.parent().children("p"));
    const section = changes.findIndex(line => /^Avvikande tider:$/iu.test(line));
    for (const line of section >= 0 ? changes.slice(section + 1) : []) {
      const event = line.match(/^(\d{1,2}\/\d{1,2}(?:\/20\d{2})?)\s+(?:Extra öppet )?Familjebad\s+(?:kl\.?\s*)?(.+)$/iu);
      if (!event) continue;
      const date = dateOf(event[1], referenceDate);
      const intervals = clockRanges(event[2]);
      if (!date || date < today || !intervals?.length ||
        timetable.exceptions.some(item => item.from === date && item.label === family.label)) continue;
      addOverride(timetable.exceptions, family, date, intervals);
      addOverride(timetable.exceptions, admission, date, listedAdmission(intervals, offset));
      for (const group of [lap, gym]) {
        if (group.week[weekday(date)]?.length) {
          timetable.exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
        }
      }
    }
  }
  const laneRule = normal(table.prev("p").text());
  if (venue.id === "karlskrona-simhall" && /^Om inget annat framgår så är alla åtta banorna öppna\.$/iu.test(laneRule)) {
    const windows = tableRows($, table).slice(1).flatMap(([label, cell]) => {
      const dayName = label?.match(weekdayStart)?.[0].toLowerCase();
      if (!dayName) return [];
      const date = dateOf(label, referenceDate);
      if (!date || date < today || weekdays[weekday(date)] !== dayName) return [];
      const opening = timetable.exceptions.find(exception => exception.from === date && exception.label === "Motionssim");
      return karlskronaLaneWindows(cell, date, opening?.intervals ?? []);
    }).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
    if (windows.length) timetable.schedules = [{ title: "Motionssim och banor", ...source, length: 25,
      from: windows[0].date, to: windows.at(-1).date, windows }];
  }
  return timetable;
}

function karlskronaLaneWindows(cell, date, openings) {
  if (!cell || !openings.length) return [];
  const defaultCount = 8;
  const timeRange = /\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}/gu;
  const note = cell.match(/\((\d+) banor mellan ([^()]+)\)/iu);
  const ordinaryHours = note ? cell.replace(note[0], "") : cell;
  if (ordinaryHours.replace(timeRange, "").trim()) return [];
  const reducedCount = Number(note?.[1]);
  let limits = [];
  if (note) {
    if (reducedCount > defaultCount || note[2].replace(timeRange, "").replace(/\boch\b/giu, "").trim()) return [];
    try { limits = clockRanges(note[2]); } catch { return []; }
    if (!limits?.length || limits.some(limit => !openings.some(open => open.start <= limit.start && open.end >= limit.end))) return [];
  }
  return openings.flatMap(open => {
    const inside = limits.filter(limit => open.start <= limit.start && limit.end <= open.end);
    const boundaries = [...new Set([open.start, open.end, ...inside.flatMap(({ start, end }) => [start, end])])].sort((a, b) => a - b);
    return boundaries.slice(0, -1).map((start, index) => {
      const end = boundaries[index + 1];
      const publicLanes = inside.some(limit => limit.start <= start && end <= limit.end) ? reducedCount : defaultCount;
      return { date, start, end, publicLanes, activities: [] };
    });
  });
}

function karlskronaHours(rows, venue, source, today, offset) {
  const rodeby = venue.id === "rodeby-simhall";
  const specs = [
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Familjebad", kind: "swim", poolKind: "leisure", poolLength: 25 },
    rodeby ? { label: "Gym och bordtennis", kind: "gym" } : { label: "Barnbassäng", kind: "swim", poolKind: "teaching" },
    { label: "Insläpp", kind: "entry" },
  ];
  const hours = specs.map(spec => makeGroup(spec, emptyWeek(), source));
  const exceptions = [];
  for (const [label, ...cells] of rows) {
    const day = weekdays.indexOf(label?.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0 || cells.length < 3) continue;
    const windows = cells.slice(0, 3).map(cell => {
      if (/^stängt\b/iu.test(cell)) return [];
      return clockRanges(cell.split(/Discobad|OBS/iu)[0]);
    });
    if (windows.includes(null)) continue;
    const admission = windows.slice(0, rodeby ? 2 : 3).flat().sort((a, b) => a.start - b.start);
    const windowsByGate = [];
    for (const current of admission) {
      const prior = windowsByGate.at(-1);
      if (prior && prior.end >= current.start) prior.end = Math.max(prior.end, current.end);
      else windowsByGate.push({ ...current });
    }
    windows.push(windowsByGate.map(interval => ({ ...interval, end: interval.end - offset }))
      .filter(interval => interval.start < interval.end));
    const dateText = label.match(/\d{1,2} \p{L}+(?: 20\d{2})?/u)?.[0];
    const date = dateText && dateOf(dateText, today);
    if (date && weekday(date) !== day) continue;
    hours.forEach((group, index) => {
      if (date) addOverride(exceptions, group, date, windows[index]);
      else if (rodeby && !dateText) group.week[day] = windows[index];
    });
  }
  if (!rodeby && !exceptions.length || rodeby && hours.some(group => group.week.includes(null))) {
    throw new Error("Incomplete Karlskrona public swimming hours");
  }
  return { hours, exceptions };
}

function parseVaggaIndoor($, _venue, source) {
  const title = normal(heading($, "^Allmänt bad och motionssim").text());
  const edition = title.match(/\b(hösten|våren|sommaren)\s+(20\d{2})\b/iu);
  if (!edition) throw new Error("Missing Väggabadet schedule edition");
  const period = {
    hösten: ["08-01", "12-23"],
    våren: ["01-02", "06-30"],
    sommaren: ["06-01", "08-31"],
  }[edition[1].toLowerCase()];
  const validity = { validFrom: edition[2] + "-" + period[0], validTo: edition[2] + "-" + period[1] };
  const schedules = [
    { title: "Reception och café", label: "Insläpp", kind: "entry" },
    { title: "Stora bassängen", label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25, activity: /Motionssim/iu },
    { title: "Stora bassängen", label: "Allmänt bad", kind: "swim", poolKind: "leisure", poolLength: 25, activity: /Allmänt bad/iu },
    { title: "Lilla bassängen", label: "Lilla bassängen", kind: "swim", poolKind: "teaching" },
    { title: "Barnpool, varmpool och bubbelpool", label: "Barnpool, varmpool och bubbelpool", kind: "swim", poolKind: "leisure" },
  ];
  const hours = schedules.map(spec => {
    const title = heading($, "^" + spec.title + "$");
    const week = emptyWeek();
    for (const node of title.nextUntil("h2,h3", "p").toArray()) {
      const row = lines($, node);
      const day = weekdays.indexOf(row[0]?.match(weekdayStart)?.[0].toLowerCase());
      if (day < 0) continue;
      if (spec.activity) {
        week[day] = row.filter(line => spec.activity.test(line)).flatMap(line => clockRanges(line) ?? []);
      } else {
        const clocks = clockRanges(row.join(" "));
        if (!clocks) throw new Error("Unrecognized Väggabadet swim window");
        week[day] = clocks;
      }
    }
    if (week.includes(null)) throw new Error("Incomplete Väggabadet timetable: " + spec.title);
    return { ...makeGroup(spec, week, source), ...validity };
  });
  const holidayTitle = heading($, "^Avvikande tider$");
  const exceptions = [];
  for (const row of lines($, holidayTitle.nextUntil("h2,h3", "p,li"))) {
    const item = row.match(/^(?:\p{L}+\s+)?(\d{1,2}\s*(?:\/\s*\d{1,2}|\p{L}+))\s*[:–]?\s+(Stängt.*)$/iu);
    if (!item) continue;
    const date = dateOf(item[1], validity.validTo);
    if (date) exceptions.push({ from: date, to: date, intervals: [] });
  }
  return { hours, exceptions };
}

function parseSummerHalf($, venue, source, today) {
  const text = normal($("main").text());
  if (!text.includes(venue.requiredText)) {
    throw new Error("Missing verified outdoor summer venue: " + venue.name);
  }
  const year = Number(today.slice(0, 4));
  const winterYear = today < year + "-05-01" ? year - 1 : today >= year + "-10-01" ? year : null;
  if (winterYear === null) return {};
  return { closure: { from: winterYear + "-10-01", to: (winterYear + 1) + "-04-30",
    text: "Stängt för säsongen", url: source.url } };
}

function parseVastervikSwim($, _venue, source, today) {
  const title = heading($, "^Öppettider i bassängerna");
  const period = normal(title.text()).match(/(\d{1,2} \p{L}+)\s+(?:till och med|[-–])\s+(\d{1,2} \p{L}+)/iu);
  const review = $("main").text().match(/Sidan senast granskad den\s+(\d{1,2} \p{L}+ 20\d{2})/iu);
  const reviewed = review && dateOf(review[1], today);
  const rows = title.nextAll("p").toArray().map(node => normal($(node).text()));
  const holidayIndex = rows.findIndex(row => /^Avvikande öppettider/iu.test(row));
  const lead = Number(rows.find(row => /^Kassan stänger/iu.test(row))?.match(/(\d+)\s*timm/iu)?.[1]) * 60;
  if (!period || !reviewed || !lead) throw new Error("Missing Västervik schedule edition or last admission");
  const year = Number(reviewed.slice(0, 4));
  const reviewedYearStart = dateOf(period[1], reviewed, year);
  const validFrom = reviewedYearStart > addDays(reviewed, 60) ? dateOf(period[1], reviewed, year - 1) : reviewedYearStart;
  const startYear = Number(validFrom?.slice(0, 4));
  const sameYearEnd = dateOf(period[2], reviewed, startYear);
  const validTo = sameYearEnd < validFrom ? dateOf(period[2], reviewed, startYear + 1) : sameYearEnd;
  if (!validFrom || !validTo || validTo < validFrom) throw new Error("Invalid Västervik season");
  const swimWeek = emptyWeek();
  const entryWeek = emptyWeek();
  const lastEntry = intervals => intervals.map(interval => ({ ...interval, end: interval.end - lead }))
    .filter(interval => interval.start < interval.end);
  for (const row of holidayIndex < 0 ? rows : rows.slice(0, holidayIndex)) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const intervals = clockRanges(row);
    if (!intervals) throw new Error("Unrecognized Västervik opening hours: " + row);
    const adult = row.match(/vuxenkväll från klockan (\d{1,2})[.:](\d{2})/iu);
    const boundary = adult ? minutes(adult[1], adult[2]) : Infinity;
    const split = windows => windows.flatMap(window => {
      if (window.end <= boundary) return [window];
      const restricted = { ...window, start: Math.max(boundary, window.start), restricted: true, note: "Vuxenkväll" };
      return boundary <= window.start ? [restricted] : [{ ...window, end: boundary }, restricted];
    });
    swimWeek[day] = split(intervals);
    entryWeek[day] = split(lastEntry(intervals));
  }
  if (swimWeek.includes(null)) throw new Error("Incomplete Västervik timetable");
  const swim = { ...makeGroup({ label: "Bad", kind: "swim" }, swimWeek, source), validFrom, validTo };
  const entry = { ...makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source), validFrom, validTo };
  const exceptions = [];
  for (const row of holidayIndex < 0 ? [] : rows.slice(holidayIndex + 1)) {
    const item = row.match(/^(\d{1,2}\/\d{1,2})\s+(.+)$/u);
    if (!item) continue;
    const date = [startYear, startYear + 1].map(candidate => dateOf(item[1], reviewed, candidate))
      .find(candidate => candidate && candidate >= validFrom && candidate <= validTo);
    const intervals = clockRanges(item[2]);
    if (intervals) {
      addOverride(exceptions, swim, date, intervals);
      addOverride(exceptions, entry, date, lastEntry(intervals));
    }
  }
  return { hours: [swim, entry], exceptions };
}

function parseVastervikResort($, _venue, source, today) {
  const block = $(".packagebox__info").filter((_, node) => /Besök i vårt Upplevelsebad/iu.test($(node).find("h2").text())).first();
  if (!block.length) throw new Error("Missing Västervik Resort admission section");
  if (/stängt för säsongen/iu.test(block.text())) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const swim = makeGroup({ label: "Äventyrsbad", kind: "swim", poolKind: "leisure" }, emptyWeek(), source);
  const exceptions = [];
  for (const node of block.find(".occations__table").children().toArray()) {
    const row = normal($(node).children().toArray().map(cell => $(cell).text()).join(" "));
    const dates = row.match(/\b(20\d{2})[/-](\d{2})[/-](\d{2})\b/gu)?.map(value => value.replaceAll("/", "-"));
    if (!dates?.length || dates.some(date => !Number.isFinite(Date.parse(date)))) continue;
    const hoursText = normal($(node).children().last().text());
    const intervals = clockRanges(hoursText);
    if (!intervals || /måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag|vardag|helg/iu.test(hoursText)) continue;
    const [from, to = from] = dates;
    if (from <= to && to >= today) exceptions.push({ from, to, label: swim.label, kind: swim.kind, intervals });
  }
  return exceptions.length ? { hours: [swim], exceptions } : {};
}

function parseSolviken($, _venue, source, today, venuePage) {
  const opening = normal(venuePage?.("main").text() ?? "").match(
    /(?:valborgsmässoafton\s+(20\d{2})|(\d{1,2} \p{L}+ 20\d{2}))\s+öppnar vi för en ny säsong/iu);
  const reopens = opening && (opening[1] ? opening[1] + "-04-30" : dateOf(opening[2], today));
  const edition = Number($('meta[property="article:modified_time"]').attr("content")?.slice(0, 4));
  const headingNode = heading($, "^Solvikens öppettider");
  if (!headingNode.length || !edition) throw new Error("Missing Solviken pool timetable");
  const swim = makeGroup({ label: "Utomhusbassäng", kind: "swim", poolKind: "leisure" }, emptyWeek(), source);
  const exceptions = [];
  for (const row of headingNode.nextUntil("h2,h3").toArray().map(node => normal($(node).text()))) {
    if (/café|restaurang/iu.test(row)) break;
    const item = row.match(/^(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})\s+(.+)$/u);
    if (!item) continue;
    const from = dateOf(item[1], today, edition);
    const to = dateOf(item[2], today, edition);
    const clocks = item[3].replace(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1:00–$2:00");
    const intervals = clockRanges(clocks);
    if (from && to && from <= to && intervals) exceptions.push({ from, to, label: swim.label, kind: swim.kind, intervals });
  }
  const lastPast = exceptions.map(row => row.to).filter(date => date < today).sort().at(-1);
  if (reopens && today < reopens && !exceptions.some(row => row.from <= today && row.to >= today)) {
    return { hours: exceptions.length ? [swim] : [], exceptions,
      closure: { ...(lastPast && { from: addDays(lastPast, 1) }), to: addDays(reopens, -1), text: "Stängt för säsongen", url: source.url } };
  }
  return exceptions.length ? { hours: [swim], exceptions } : {};
}

function parseBlackstadPool($, _venue, source, today) {
  const text = normal($("body").text());
  const school = text.match(/Under läsår:\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  const summer = text.match(/Under sommarlov:\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  if (!school || !summer) throw new Error("Missing Blackstad pool's published hours");
  const notes = [
    "Under bassängens öppna säsong gäller " + school[1] + " under läsåret och " + summer[1] + " under sommarlovet.",
    "Blackstads IF lämnar besked om årets exakta säsongsdatum.",
  ];
  const year = Number(today.slice(0, 4));
  const winter = today < year + "-05-01" ? [year - 1, year] : today >= year + "-10-01" ? [year, year + 1] : null;
  return { visit: { notes, links: [] }, ...(winter && {
    closure: { from: winter[0] + "-10-01", to: winter[1] + "-04-30", text: "Stängt för säsongen", url: source.url },
  }) };
}

function parseHultsfredHours($, venue, source) {
  const article = $("article.single").first();
  const table = article.find("table").first();
  if (!table.length) throw new Error("Missing Hultsfred swimming timetable");
  const week = Array.from({ length: 7 }, () => []);
  let weekday = -1;
  for (const [label, clocks, note] of tableRows($, table)) {
    if (label) weekday = weekdays.indexOf(label.toLowerCase());
    if (weekday < 0 || !clocks || /^stängt/iu.test(note ?? "")) continue;
    const windows = clockRanges(clocks);
    if (windows === null) throw new Error("Unrecognized Hultsfred swimming hours: " + clocks);
    const restricted = /\b(?:damer|herrar|ålders?gräns|från 16 år)\b/iu.test(note ?? "");
    week[weekday].push(...windows.map(window => ({ ...window, ...(note && { note }), ...(restricted && { restricted }) })));
  }
  if (!week.some(day => day.length)) throw new Error("No Hultsfred swimming hours found");
  const swimming = { label: "Bad", kind: "swim" };
  if (venue.id === "virserums-badhus") return { hours: [makeGroup(swimming, week, source)] };
  const period = article.find("h2,h3").toArray().map(node =>
    normal($(node).text()).match(/^Öppettider i simhallen\s+(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)/iu)).find(Boolean);
  const updated = $('meta[property="article:modified_time"]').attr("content")?.slice(0, 10);
  const lead = Number(article.text().match(/kassan stänger (\d+) minuter före/iu)?.[1]);
  if (!period || !updated || !lead) throw new Error("Missing Hagadal schedule edition or admission cutoff");
  const years = Number(updated.slice(0, 4));
  const from = dateOf(period[1], updated, years);
  const startsPreviousYear = from > addDays(updated, 60);
  const start = startsPreviousYear ? dateOf(period[1], updated, years - 1) : from;
  if (!start) throw new Error("Invalid Hagadal schedule start date");
  const sameYearEnd = dateOf(period[2], updated, Number(start.slice(0, 4)));
  const end = sameYearEnd < start ? dateOf(period[2], updated, Number(start.slice(0, 4)) + 1) : sameYearEnd;
  if (!end || end < start) throw new Error("Invalid Hagadal schedule end date");
  const admission = week.map(day => day.map(window => ({ ...window, end: window.end - lead }))
    .filter(window => window.start < window.end));
  const validity = { validFrom: start, validTo: end };
  return { hours: [
    { ...makeGroup(swimming, week, source), ...validity },
    { ...makeGroup({ label: "Insläpp", kind: "entry" }, admission, source), ...validity },
  ] };
}

function parseSalaSwim($, _venue, source, today) {
  const region = heading($, "^Öppettider$").nextUntil("h2,h3,h4");
  const items = region.filter("p").toArray().map(node => lines($, node));
  const week = emptyWeek();
  const teaching = emptyWeek();
  const admission = emptyWeek();
  const lead = Number(lines($, region).join(" ").match(/sista insläpp sker (\d+) minuter före/iu)?.[1]);
  if (!lead) throw new Error("Missing Sala's last admission cutoff");
  const exclude = (windows, period) => windows.flatMap(window => [
    { ...window, end: Math.min(window.end, period.start) },
    { ...window, start: Math.max(window.start, period.end) },
  ].filter(interval => interval.start < interval.end));
  for (const [label, ...rows] of items) {
    const titles = label?.replace(/:$/u, "").toLowerCase().split(/\s*[-–]\s*/u) ?? [];
    if (!titles.length || titles.some(day => !weekdays.includes(day))) continue;
    const windows = rows.filter(row => /^\d{1,2}[.:]\d{2}/u.test(row)).flatMap(row => {
      const note = row.replace(/^\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}\s*[-–—]?\s*/u, "").trim();
      const restricted = /seniorbad/iu.test(note) || /motionssim/iu.test(note) && rows.some(value => /obemannad/iu.test(value));
      return (clockRanges(row) ?? []).map(interval => ({ ...interval, ...(note && { note }), ...(restricted && { restricted }) }));
    });
    const adult = clockRanges((rows.find(row => /^Åldersgräns 18 år mellan/iu.test(row)) ?? "").replace(/\.$/u, ""))?.[0];
    const swimSchool = clockRanges((rows.find(row => /upptagen för simskola/iu.test(row)) ?? "").replace(/\.$/u, ""))?.[0];
    for (let day = weekdays.indexOf(titles[0]); day <= weekdays.indexOf(titles.at(-1)); day++) {
      week[day] = adult ? [...exclude(windows, adult), { ...adult, restricted: true, note: "18-årsgräns" }]
        .sort((a, b) => a.start - b.start) : windows;
      const pool = week[day].filter(interval => !/motionssim/iu.test(interval.note ?? ""));
      teaching[day] = rows.some(row => /undervisningsbassängen är stängd/iu.test(row)) ? []
        : swimSchool ? exclude(pool, swimSchool) : pool;
      admission[day] = windows.filter(interval => !interval.restricted)
        .map(interval => ({ ...interval, end: interval.end - lead })).filter(interval => interval.start < interval.end);
    }
  }
  const hours = [
    makeGroup({ label: "25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source),
    makeGroup({ label: "Undervisningsbassängen", kind: "swim", poolKind: "teaching", poolLength: 12.5 }, teaching, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, admission, source),
  ];
  const exceptions = [];
  const holidayRows = items.find(([label]) => label?.startsWith("Aftnar och helgdagar")) ?? [];
  const closed = new Set(["nyårsdagen", "kristi himmelsfärd", "midsommarafton", "midsommardagen"]);
  const holidayHours = clockRanges(holidayRows.find(row => /^Övriga aftnar och helgdagar/iu.test(row)) ?? "");
  if (holidayHours && holidayRows.some(row => /^Stängt på nyårsdagen, Kristi himmelsfärdsdag, midsommarafton och midsommardagen/iu.test(row))) {
    const year = Number(today.slice(0, 4));
    for (const calendarYear of [year, year + 1]) {
      for (const [name, date] of Object.entries(holidayDates(calendarYear))) {
        if (date < today || !publicHolidays.includes(name) && !name.endsWith("afton") && name !== "pingstdagen") continue;
        const intervals = closed.has(name) ? [] : holidayHours;
        addOverride(exceptions, hours[0], date, intervals);
        addOverride(exceptions, hours[2], date, intervals.map(interval => ({ ...interval, end: interval.end - lead })));
        if (closed.has(name)) addOverride(exceptions, hours[1], date, []);
      }
    }
  }
  return { hours, exceptions };
}

function parseBorgholmHours($, venue, source, today) {
  const exceptions = [];
  const hours = venue.groups.map(group => {
    const tables = $("h3").filter((_, node) => normal($(node).text()) === group.heading).first()
      .parent().children("table.mabel-bhi-businesshours");
    const week = emptyWeek();
    tables.first().find("tr").each((_, node) => {
      const cells = $(node).children("td");
      const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
      if (day >= 0) week[day] = clockRanges(lines($, cells.last()).join(" "));
    });
    const schedule = makeGroup(group, week, source);
    tables.eq(1).find("tr").each((_, node) => {
      const cells = $(node).children("td");
      if (!cells.length) return;
      const label = normal(cells.first().text()).toLowerCase();
      const date = dateOf(label, today) ?? holidayDates(Number(today.slice(0, 4)))[label];
      const intervals = clockRanges(lines($, cells.last()).join(" "));
      if (!date || !intervals) throw new Error("Unrecognized Borgholm special opening hours");
      addOverride(exceptions, schedule, date, intervals);
    });
    return schedule;
  });
  return { hours, exceptions };
}

function borgholmNotices(venue, html) {
  const $ = load(html);
  const body = $(".wp-block-post-content").first();
  if (!body.length) throw new Error("Missing Borgholm pool status");
  const news = lines($, body.find("p")).filter(row => /^(?:bubbelpoolen|barnpoolen|vattenrutschkanan|rutschkanan)\b.+\b(?:ur funktion|ur drift|avstängd)\b/iu.test(row));
  const notices = [...new Set(news)].map(text => ({ text, url: venue.exceptionsUrl, ongoing: true }));
  return { notices, exceptions: [] };
}

function parseBodaSand($, venue, source, today) {
  const rows = lines($, $("main li"));
  const season = rows.map(row => row.match(/^(20\d{2}) är badlandet öppet (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)$/iu)).find(Boolean);
  const admission = rows.find(row => /^Dagsbesökare är välkomna på drop in i mån av plats/iu.test(row));
  if (!season || !admission) throw new Error("Missing Böda Sand season or public admission");
  const [, year, first, last] = season;
  const from = dateOf(first, today, Number(year));
  const to = dateOf(last, today, Number(year));
  if (!from || !to || from > to) throw new Error("Invalid Böda Sand season dates");
  const visit = { ...venue.visit, notes: [admission + ".", season[0] + "."] };
  const hours = [makeGroup({ label: "Badlandet", kind: "swim" }, emptyWeek(), source)];
  const closure = today < from ? { from: today, to: addDays(from, -1) }
    : today > to && today.startsWith(year) ? { from: addDays(to, 1), to: year + "-12-31" } : undefined;
  return { visit, hours, ...(closure && { closure: { ...closure, text: "Stängt för säsongen", url: source.url } }) };
}

function parseKapelludden($, _venue, source, today) {
  const rows = lines($, $("main p").filter((_, node) => /^Öppettider 20\d{2}/iu.test(normal($(node).text()))).first());
  const year = Number(rows[0]?.match(/^Öppettider (20\d{2})$/iu)?.[1]);
  if (!year || rows.length < 2) throw new Error("Missing Kapelludden outdoor timetable");
  const blocks = rows.slice(1).map(row => {
    const range = row.match(/^v\.\s*(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s*:\s*(varje dag|måndag\s*[-–]\s*fredag)\s*:?\s*(\d{1,2})\s*[-–]\s*(\d{1,2})$/iu);
    if (!range) throw new Error("Unrecognized Kapelludden opening hours: " + row);
    const [, first, last = first, days, opens, closes] = range;
    const weekdaysOnly = !/^varje dag$/iu.test(days);
    const week = weekdays.map((_, day) => weekdaysOnly && day > 4 ? [] : clockRanges(opens + ":00–" + closes + ":00"));
    return { from: isoWeekStart(year, Number(first)), to: addDays(isoWeekStart(year, Number(last)), weekdaysOnly ? 4 : 6), week };
  });
  return publishedSummer(blocks, year, today, source);
}

function parseKramforsPoolHours($, venue, source) {
  const hours = venue.groups.map(spec => {
    const portlet = heading($, "^" + spec.heading + "$").closest(".sv-text-portlet");
    const table = portlet.add(portlet.next(".sv-text-portlet")).find("table").first();
    const week = venue.sparseDays ? weekdays.map(() => []) : emptyWeek();
    let rows = 0;
    for (const row of table.find("tr").toArray()) {
      const cells = $(row).children("th,td");
      const label = normal(cells.first().text()).toLowerCase();
      const [first, last = first] = label.split(/\s*[-–]\s*/u).map(day => weekdays.indexOf(day.replace(/ar$/u, "")));
      if (first < 0 || last < first) continue;
      const slots = lines($, cells.eq(1)).filter(text => !/motionssim vecka/iu.test(text));
      const intervals = slots.flatMap(text => {
        const windows = clockRanges(text);
        if (!windows) throw new Error("Unrecognized Kramfors timetable entry: " + text);
        const note = text.match(/(?:morgonbad|motionssim\/vuxenkväll från \d+ år)/iu)?.[0];
        return windows.map(window => ({ ...window, ...(note && { note }), ...(/från \d+ år/iu.test(text) && { restricted: true }) }));
      });
      rows++;
      for (let day = first; day <= last; day++) week[day] = intervals;
    }
    if (!rows) throw new Error("Missing Kramfors pool timetable: " + spec.heading);
    return makeGroup(spec, week, source);
  });
  if (venue.sparseDays) {
    const cutoff = normal($(".pagecontent").text()).match(/kassan stänger (\d{1,2})[.:](\d{2})/iu);
    if (!cutoff) throw new Error("Missing Skogs simhall admission cutoff");
    const week = hours[0].week.map(windows => windows.map(({ start, end }) => ({ start, end: Math.min(end, minutes(cutoff[1], cutoff[2])) }))
      .filter(({ start, end }) => start < end));
    hours.push(makeGroup({ label: "Kassa", kind: "entry" }, week, source));
  }
  return { hours };
}

function parseAkerbobadetHours($, _venue, source, today) {
  const rows = heading($, "^Öppettider$").nextUntil("h2,h3,h4", "p,ul");
  const text = lines($, rows);
  const notice = text.find(row => /^Från och med .+ kommer badet att vara stängt på grund av reparation/iu.test(row));
  const closure = notice && { from: dateOf(notice, today), text: notice.split(".")[0] + ".", url: source.url };
  if (closure?.from && today >= closure.from) return { closure };
  const cutoff = text.map(row => row.match(/poolen och kiosken stänger (\d+) minuter innan stängningstid/iu)?.[1]).find(Boolean);
  const week = parseWeek(text.map(row => row.replace(/,?\s+klockan\s*/iu, " ").replace(/(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1:00–$2:00")));
  if (!week.some(Boolean)) throw new Error("Missing Åkerbobadet public timetable");
  const swim = week.map(windows => (windows ?? []).map(({ start, end }) => ({ start, end: end - Number(cutoff ?? 0) }))
    .filter(window => window.end > window.start));
  return { hours: [makeGroup({ label: "Inomhusbassäng", kind: "swim" }, swim, source)], ...(closure?.from && { closure }) };
}

function parseAkerbobadetOutdoor($, _venue, source, today) {
  const text = normal(heading($, "^Utomhusbassäng$").next("p").text());
  if (!/^Sommartid har vi en uppvärmd utomhusbassäng/iu.test(text)) throw new Error("Missing Åkerbobadet seasonal pool details");
  const year = Number(today.slice(0, 4));
  const lastWeek = Number(text.match(/öppen till och med vecka (\d{1,2})/iu)?.[1]);
  const end = lastWeek ? addDays(isoWeekStart(year, lastWeek), 6) : year + "-08-31";
  if (today < year + "-06-01") {
    return { closure: { to: year + "-05-31", text: "Stängt för säsongen", url: source.url } };
  }
  if (today > end) {
    return { closure: { from: addDays(end, 1), to: (year + 1) + "-05-31", text: "Stängt för säsongen", url: source.url } };
  }
  return { hours: [makeGroup({ label: "Utomhusbassäng", kind: "swim" }, emptyWeek(), source)] };
}

function parseLjungandalensHours($, _venue, source) {
  const rows = title => heading($, title).closest(".lp-decoration-faq").find("table tr").toArray();
  const definitions = [
    { label: "Allmänt bad", kind: "swim" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Familjebad för de minsta", kind: "swim", poolKind: "leisure", restricted: true },
    { label: "Seniorbad", kind: "swim", restricted: true },
    { label: "Styrkehall", kind: "gym" },
  ];
  const hours = definitions.map(definition => makeGroup(definition, emptyWeek(), source));
  const parseRows = (title, schedules) => {
    for (const row of rows(title)) {
      const cells = $(row).children("th,td");
      const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
      if (day < 0) continue;
      const slots = lines($, cells.eq(1));
      for (const { group } of schedules) group.week[day] = [];
      for (const slot of slots) {
        if (/^stängt$/iu.test(slot)) continue;
        const schedule = schedules.find(({ definition }) => definition.kind === "gym" || slot.endsWith(definition.label));
        const intervals = clockRanges(slot);
        if (!schedule || !intervals) throw new Error("Unrecognized Ljungandalens swimming slot: " + slot);
        const { group, definition } = schedule;
        group.week[day].push(...intervals.map(window => definition.restricted ? { ...window, restricted: true } : window));
      }
    }
  };
  const schedules = definitions.map((definition, index) => ({ definition, group: hours[index] }));
  parseRows("^Öppettider Simhall$", schedules.slice(0, -1));
  parseRows("^Öppettider Styrkehall$", schedules.slice(-1));
  return { hours };
}

function parseMonsterasHours($, venue, source) {
  const hours = venue.groups.map(group => {
    const timetable = heading($, "^" + group.heading + "$").nextUntil("h2,h3,h4", "ul").first();
    const rows = lines($, timetable.children("li")).map(row => row.replace(/\bkl\.?\s*/iu, " "));
    return makeGroup(group, parseWeek(rows), source);
  });
  return { hours };
}

function parseTarnabadet($, _venue, source, today) {
  const title = heading($, "^Sommaren 20\\d{2}");
  const year = Number(title.text().match(/20\d{2}/u)?.[0]);
  const rows = lines($, title.nextUntil("h2,h3,h4"));
  const open = rows.find(row => /öppet dagligen/iu.test(row))?.match(/(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2}).*?kl\s*([\d:.\s–-]+)/iu);
  const lastEntry = rows.join(" ").match(/(?:kassa\/entré|entrén) stänger kl\s*(\d{1,2})(?:[.:](\d{2}))?/iu);
  if (!year || !open || !lastEntry) throw new Error("Missing Tärnabadet season dates or admission hours");
  const from = dateOf(open[1], today, year);
  const to = dateOf(open[2], today, year);
  const intervals = clockRanges(fullClock(open[3].trim()));
  const cutoff = minutes(lastEntry[1], lastEntry[2]);
  if (!intervals?.length || !Number.isFinite(cutoff)) throw new Error("Invalid Tärnabadet hours");
  const result = publishedSummer([{ from, to, week: Array(7).fill(intervals) }], year, today, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  result.hours.push(entry);
  const mid = holidayDates(year);
  const closesMidsummer = rows.some(row => /midsommarafton\/midsommardagen stängt/iu.test(row));
  for (const day of result.exceptions?.slice() ?? []) {
    if (closesMidsummer && [mid.midsommarafton, mid.midsommardagen].includes(day.from)) day.intervals = [];
    addOverride(result.exceptions, entry, day.from, day.intervals.map(value => ({
      ...value, end: Math.min(value.end, cutoff),
    })).filter(value => value.start < value.end));
  }
  return result;
}

function parseOskarshamnSwim($, _venue, source, today) {
  const tables = $("main table");
  const weekFor = name => parseWeek(tableRows($, tables.filter((_, table) => name.test(normal($(table).find("caption").text()))))
    .map(([day, time]) => day.replace(/&/gu, "och") + " " + (time ?? "")));
  const lapWeek = weekFor(/^Ordinarie öppettider$/iu);
  const adventureWeek = weekFor(/^Öppettider äventyrsdelen/iu);
  const visitRules = lines($, $("main p, main li")).join(" ");
  const lead = Number(visitRules.match(/receptionen stänger (\d+) minuter/iu)?.[1]);
  const holidayAdventureStart = visitRules.match(/under skollov och studiedagar.*?öppnar äventyrsbadet klockan (\d{1,2})[.:](\d{2})/iu);
  if (!lead || !holidayAdventureStart) throw new Error("Missing Oskarshamn admission or school holiday rule");
  const admission = intervals => intervals.map(interval => ({ ...interval, end: interval.end - lead }))
    .filter(interval => interval.start < interval.end);
  const lap = makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source);
  const adventure = makeGroup({ label: "Äventyrsbad", kind: "swim", poolKind: "leisure" }, adventureWeek, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, lapWeek.map(day => day && admission(day)), source);
  const hours = [lap, adventure, entry];
  const exceptions = [];
  const notices = [];
  const changed = tables.filter((_, table) => tableRows($, $(table))[0]?.[1] === "Datum").first();
  for (const [weekday, date, clocks, reason] of tableRows($, changed).slice(1)) {
    if (!date) continue;
    const [first, last] = date.split(/\s*[-–]\s*/u);
    const from = dateOf(first, today);
    const to = last ? dateOf(last, today) : from;
    const published = clockRanges(clocks ?? "");
    if (!from || !to || to < from || from < addDays(today, -30) || to > addDays(today, 90) || published === null) continue;
    if (!weekday && !published.length && /^Underhållsarbeten$/iu.test(reason ?? "")) {
      notices.push({ from, to, text: `Simhallen är stängd för underhållsarbeten ${date.replace(/\s*[-–]\s*/u, "–")}.`, url: source.url });
    }
    for (let day = from; day <= to; day = addDays(day, 1)) {
      const index = (new Date(day).getUTCDay() + 6) % 7;
      if (weekday && weekday.toLowerCase() !== weekdays[index]) continue;
      addOverride(exceptions, lap, day, published);
      addOverride(exceptions, entry, day, admission(published));
      const holidayOpening = index < 4 && /(?:lov|studiedag)/iu.test(reason ?? "")
        ? minutes(holidayAdventureStart[1], holidayAdventureStart[2]) : undefined;
      const adventureTimes = (adventureWeek[index] ?? []).flatMap(interval => published.map(visit => ({
        start: Math.max(holidayOpening ?? interval.start, visit.start),
        end: Math.min(interval.end, visit.end),
      })).filter(interval => interval.start < interval.end));
      addOverride(exceptions, adventure, day, adventureTimes);
    }
  }
  return { hours, exceptions, notices };
}

function parseGallivareSwim($, venue, source, today) {
  const normalizeTimes = text => text.replace(/(\d),(\d{2})/gu, "$1:$2");
  if (venue.id === "hakkas-simhall") {
    const block = $("#h-Hakkassimhall").closest(".sv-text-portlet").nextAll(".sv-text-portlet");
    const rows = lines($, block.find("p,li"));
    const closed = rows.find(row => /^stängt tills\s*vidare/iu.test(row));
    if (closed) return { closure: { text: closed, url: source.url } };
    const week = parseWeek(rows.map(normalizeTimes));
    return { hours: [makeGroup({ label: "Bad", kind: "swim" }, week, source)] };
  }
  const rows = lines($, $("#h-Oppettider").next("p")).map(normalizeTimes);
  const week = parseWeek(rows);
  const hours = makeGroup({ label: "Bad", kind: "swim" }, week, source);
  const exceptions = [];
  for (const row of lines($, $("#h-OBS")).map(normalizeTimes)) {
    const weekday = row.match(new RegExp("\\b(" + weekdays.join("|") + ")\\b", "iu"));
    const date = dateOf(row, today);
    if (!weekday || !date || date < today || date > addDays(today, 30) || !/\bstängt\b/iu.test(row)) continue;
    const index = (new Date(date).getUTCDay() + 6) % 7;
    if (weekdays[index] !== weekday[1].toLowerCase() || !week[index]) continue;
    const changes = clockRanges(row);
    const windows = (changes ?? []).reduce((intervals, closure) => intervals.flatMap(interval => [
      { ...interval, end: Math.min(interval.end, closure.start) },
      { ...interval, start: Math.max(interval.start, closure.end) },
    ].filter(interval => interval.start < interval.end)), week[index]);
    addOverride(exceptions, hours, date, changes?.length ? windows : []);
  }
  return { hours: [hours], exceptions };
}

function kirunaSwimWindows(opening, activity, listsSessions) {
  if (listsSessions) {
    const sessions = activity.split(/(?=\b\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2})/u);
    return sessions.flatMap(session => {
      const windows = clockRanges(session) ?? [];
      if (!/motionssimning/iu.test(session)) return windows;
      const age = session.match(/från\s+(\d+)\s+år/iu)?.[1];
      return windows.map(window => ({ ...window, note: age ? "Motionssimning från " + age + " år" : "Motionssimning",
        ...(age && { restricted: true }) }));
    });
  }
  if (!/vuxensim/iu.test(activity)) return opening;
  // The municipal table sometimes separates two complete clocks with a period.
  const adult = clockRanges(activity.replace(/(\d{1,2}\.\d{2})\.(\d{1,2}\.\d{2})/u, "$1-$2"))?.[0];
  if (!adult || !opening.some(window => adult.start >= window.start && adult.end <= window.end)) {
    throw new Error("Unrecognized Kiruna adult swim hours");
  }
  return opening.flatMap(window => adult.start < window.start || adult.end > window.end ? [window] : [
    { start: window.start, end: adult.start }, { ...adult, restricted: true, note: "Vuxensim" }, { start: adult.end, end: window.end },
  ].filter(interval => interval.start < interval.end));
}

function parseKirunaSwim($, venue, source, today) {
  const main = $("main");
  const advertisedWeek = emptyWeek().map(() => []);
  const groups = venue.groups.map(spec => {
    const title = new RegExp(spec.heading, "iu");
    const header = spec.table ? main.find("table").filter((_, table) => title.test(normal($(table).prev().text()))).first().prev()
      : heading($, spec.heading);
    if (!header.length) throw new Error("Missing Kiruna hours for " + venue.name + " " + spec.label);
    let week;
    if (spec.table) {
      week = emptyWeek().map(() => []);
      for (const [label, time = "", activity = ""] of tableRows($, header.nextAll("table").first())) {
        const day = weekdays.indexOf(label.toLowerCase());
        if (day < 0) continue;
        const opening = clockRanges(time);
        if (opening === null || spec.activity && clockRanges(activity) === null) throw new Error("Unrecognized Kiruna swim hours");
        advertisedWeek[day] = opening;
        week[day] = kirunaSwimWindows(opening, activity, spec.activity);
      }
    } else {
      week = parseWeek(lines($, header.nextAll("ul").first().children("li")));
    }
    if (!week.some(windows => windows?.length) || spec.allDays && week.some(windows => windows === null)) {
      throw new Error("Incomplete Kiruna weekly timetable");
    }
    const group = makeGroup(spec, week.map(windows => windows ?? []), source);
    if (venue.schoolYearEnds) group.validTo = venue.schoolYearEnds;
    const season = normal(header.text()).match(/(20\d{2})\s*[-–/]\s*(20\d{2})/u);
    if (season) {
      const seasonEnd = season[2] + "-06-30";
      if (!group.validTo || seasonEnd < group.validTo) group.validTo = seasonEnd;
    }
    if (group.validTo && group.validTo < today) group.week = emptyWeek();
    return group;
  });
  const exceptions = [];
  const lead = Number(main.text().match(/(?:sista insläpp|kassan(?: och bassängen)?) stänger (\d+) min(?:ut(?:er)?)? innan/iu)?.[1] ?? 0);
  const shorten = (windows, minutes) => windows?.map(window => ({ start: window.start, end: window.end - minutes }))
    .filter(window => window.start < window.end) ?? null;
  if (lead) {
    const regular = venue.groups[0].table && groups[0].week.some(Boolean) ? advertisedWeek : groups[0].week;
    const admissionWeek = regular.map(windows => shorten(windows, lead));
    const entry = makeGroup({ label: "Insläpp", kind: "entry" }, admissionWeek, source);
    if (groups[0].validTo) entry.validTo = groups[0].validTo;
    groups.push(entry);
  }

  const holidayHeader = heading($, "^Avvikande öppettider jul och nyår");
  const published = $("meta[name='rek:moddate']").attr("content")?.slice(0, 10) ?? today;
  for (const row of lines($, holidayHeader.nextUntil("h1,h2,h3,h4", "ul").first().children("li"))) {
    const date = dateOf(row, published);
    if (!date) continue;
    // The operator sometimes adds an extra zero to the minutes in its list.
    const windows = clockRanges(row.replace(/([.:]\d{2})0(?=\s*[-–])/u, "$1"));
    if (windows === null) throw new Error("Unrecognized Kiruna holiday hours");
    for (const group of groups) addOverride(exceptions, group, date, group.kind === "entry" ? shorten(windows, lead) : windows);
  }
  return { hours: groups, exceptions };
}

function parseArenaAlvhogsborg($, venue, source, today) {
  const exceptions = [];
  const hours = [];
  const windows = cell => {
    const values = cell.children("div").toArray();
    const intervals = (values.length ? values : cell.toArray()).map(node => clockRanges(normal($(node).text())));
    return intervals.length && intervals.every(Boolean) ? intervals.flat() : null;
  };
  for (const spec of venue.groups) {
    const part = heading($, spec.heading).closest(".e-con");
    if (!part.length) throw new Error("Missing Arena Älvhögsborg timetable for " + spec.label);
    if (venue.environment === "outdoor" && /stängt för säsongen/iu.test(normal(part.text()))) {
      return { closure: { from: today, to: addDays(today, 7), text: "Stängt för säsongen", url: source.url } };
    }
    const week = emptyWeek();
    for (const row of part.find(".time-block.regular tr.day").toArray()) {
      const day = weekdays.indexOf(normal($(row).find("td.label").text()).toLowerCase());
      if (day >= 0) week[day] = windows($(row).find("td.time").first());
    }
    if (venue.environment === "outdoor" && week.every(day => day === null)) {
      const rows = lines($, part.find("p,li")).map(row => row
        .replace(/^vardagar\s*:?/iu, "Måndag–fredag ").replace(/^helger\s*:?/iu, "Lördag–söndag ")
        .replace(/^alla dagar\s*:?/iu, "Måndag–söndag "));
      week.splice(0, 7, ...parseWeek(rows));
    }
    const group = makeGroup(spec, week, source);
    hours.push(group);
    for (const row of part.find(".time-block.deviating tr").has("td.time").toArray()) {
      const date = dateOf(normal($(row).find("td.label").text()), today);
      if (!date || date < addDays(today, -7) || date > addDays(today, 90)) continue;
      const intervals = windows($(row).find("td.time").first());
      if (intervals === null) throw new Error("Unrecognized Arena Älvhögsborg holiday hours");
      addOverride(exceptions, group, date, intervals);
    }
  }
  return { hours, exceptions };
}

function parseArenaSkovde($, venue, source, today, renovation) {
  const [spec] = venue.groups;
  const group = makeGroup(spec, emptyWeek(), source);
  const notices = [];
  let closure;
  if (renovation) {
    const project = load(renovation);
    const article = lines(project, project("main p"));
    const dates = article.findIndex(row => /^Viktiga datum:/iu.test(row));
    const milestones = article.slice(dates + 1);
    const starts = milestones.find(row => /fas 1 inleds/iu.test(row));
    const closes = milestones.find(row => /hela Arena Skövde Bad stänger för renovering/iu.test(row));
    const reopens = milestones.find(row => spec.poolKind === "lap"
      ? /motionsbassängen beräknas kunna öppna/iu.test(row)
      : /anläggningen, förutom motionsbassäng, beräknas kunna öppna/iu.test(row));
    const from = closes && dateOf(closes, today);
    const openingMonth = reopens && dateOf("1 " + reopens, today);
    if (from && openingMonth && from < openingMonth && today < openingMonth) {
      closure = { from, to: addDays(openingMonth, -1), text: "Stängt för renovering", url: venue.exceptionsUrl };
      const renovationStart = starts && dateOf(starts, today);
      if (venue.id === "arena-skovde" && renovationStart) {
        notices.push({ from: renovationStart, to: addDays(from, -1), text: "Renovering påverkar delar av upplevelsebadet", url: venue.exceptionsUrl });
      }
    }
    if (closure && today >= closure.from) return { hours: [group], closure, notices };
  }
  const rows = heading($, "^Öppettider$").next("ol.week-list").children("li.week-day-list");
  const exceptions = [];
  let previous;
  for (const row of rows.toArray()) {
    const date = dateOf(normal($(row).find(".short-date").text()), today);
    const day = weekdays.indexOf(normal($(row).find(".day").text()).toLowerCase());
    if (!date || day !== (new Date(date).getUTCDay() + 6) % 7 || previous && date !== addDays(previous, 1)) {
      throw new Error("Broken Arena Skövde calendar dates");
    }
    previous = date;
    const cell = $(row).find(".time");
    const ranges = cell.children("span").toArray().map(node => normal($(node).text())).join(" ");
    const windows = clockRanges(ranges || normal(cell.text()));
    if (windows === null) throw new Error("Missing Arena Skövde calendar hours on " + date);
    addOverride(exceptions, group, date, windows);
  }
  if (!exceptions.some(entry => entry.from === today)) throw new Error("Missing current Arena Skövde calendar");
  const schedules = spec.poolKind === "lap"
    ? arenaSkovdeLaneNotices($, venue, source, today, { exceptions, closure, holidays: [] }, group) : [];
  return { hours: [group], exceptions, closure, notices, schedules };
}

function arenaSkovdeLaneNotices($, venue, source, today, section, group) {
  const limit = venue.pools.find(pool => pool.name === group.label)?.lanes;
  const notice = heading($, "^Påverkan motionssim under närtid$").next("div");
  const reservations = [...new Set(lines($, notice.find("h1,h3,p,li")))].flatMap(row => {
    const match = row.match(/^(\p{L}+?)en den (\d{1,2} \p{L}+(?: 20\d{2})?) kommer \d{1,2} banor i motionsbassängen vara uppbokade mellan klockan (\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})\.\s*Bana (\d{1,2})\s*[-–]\s*(\d{1,2}) finns tillgängliga för motionssim\.$/iu);
    if (!match) return [];
    const [, day, publishedDate, fromHour, fromMinute, toHour, toMinute, firstLane, lastLane] = match;
    const date = dateOf(publishedDate, today);
    const start = minutes(fromHour, fromMinute), end = minutes(toHour, toMinute);
    const first = Number(firstLane), last = Number(lastLane);
    if (!date || date < today || weekdays[weekday(date)] !== day.toLowerCase()
      || !(start < end && end <= 1440) || !(first >= 1 && first <= last && last <= limit)) return [];
    return [{ date, start, end, publicLanes: last - first + 1, activities: ["Motionssim"] }];
  });
  const windows = clipLaneWindowsToPublicHours(section, group, reservations);
  return windows.length ? [{ title: "Motionssim och banor", ...source, length: group.poolLength,
    from: windows[0].date, to: windows.at(-1).date, windows }] : [];
}

function falkopingClockText(text) {
  return text.replace(/\b(\d{1,2})(?:[.:](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[.:](\d{2}))?\b/gu,
    (_, start, startMinute, end, endMinute) => `${start}:${startMinute ?? "00"}–${end}:${endMinute ?? "00"}`);
}

function parseUlricehamnSimhall($, _venue, source, today) {
  const winter = heading($, "^Öppettider 31 augusti till 31 maj$").parent();
  const summer = heading($, "^Öppettider 1 juni till 30 augusti$").parent();
  const hours = [
    makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source),
    makeGroup({ label: "Badet", kind: "swim" }, emptyWeek(), source),
    makeGroup({ label: "Gymmet", kind: "gym" }, emptyWeek(), source),
  ];
  const parseWeekBlock = block => {
    if (!/kassan stänger 30 minuter innan badet stänger/iu.test(normal(block.text()))) {
      throw new Error("Missing Ulricehamn simhall admission cutoff");
    }
    const week = emptyWeek();
    for (const header of block.find("h3,h4").toArray()) {
      const index = weekdays.indexOf(normal($(header).text()).toLowerCase());
      if (index < 0) continue;
      const rows = lines($, $(header).nextUntil("h3,h4").filter("p"));
      if (/^stängt\.?$/iu.test(rows[0] ?? "")) { week[index] = [[], [], []]; continue; }
      const bath = rows.find(row => /^badet:/iu.test(row));
      const gym = rows.find(row => /^gymmet:/iu.test(row));
      const windows = outdoorClockRanges((bath ?? "").replace(/\s+till\s+/giu, "–"));
      const gymWindows = outdoorClockRanges(gym ?? "");
      if (windows === null || gymWindows === null) throw new Error("Missing Ulricehamn simhall weekday hours");
      if (/vuxenbad/iu.test(bath)) Object.assign(windows.at(-1), { restricted: true, note: "Vuxenbad (18+)" });
      const seniors = rows.find(row => /^pensionärsbad:/iu.test(row));
      if (seniors) windows.push(...outdoorClockRanges(seniors).map(interval => ({ ...interval, restricted: true, note: "Pensionärsbad" })));
      const entry = combineSwimWindows(windows.map(({ start, end }) => ({ start, end })))
        .map(({ start, end }) => ({ start, end: end - 30 })).filter(interval => interval.start < interval.end);
      week[index] = [entry, windows.sort((a, b) => a.start - b.start), gymWindows];
    }
    if (week.some(value => value === null)) throw new Error("Incomplete Ulricehamn simhall timetable");
    return week;
  };
  const winterWeek = parseWeekBlock(winter);
  const published = $("dt").filter((_, node) => /^senast uppdaterad:/iu.test(normal($(node).text()))).next("dd").first().text();
  const publishedYear = Number(published.match(/20\d{2}/u)?.[0]);
  const summerStart = publishedYear ? dateOf(normal(summer.find("h3").first().text()), today, publishedYear) : undefined;
  const summerWeek = summerStart ? parseWeekBlock(summer) : undefined;
  const aliases = { "trettondag jul": "trettondagen", långfredag: "långfredagen", "1 maj": "första maj",
    "kristi himmelsfärds dag": "kristi himmelsfärd", "sveriges nationaldag": "nationaldagen" };
  const holidayNames = new Set(Object.keys(holidayDates(Number(today.slice(0, 4)))));
  const holidays = winter.find("h3").filter((_, node) => /^Övriga stängda helgdagar$/iu.test(normal($(node).text())))
    .nextUntil("h3").find("li").toArray().flatMap(node => {
      const name = normal($(node).text()).toLowerCase().replace(/\.$/u, "");
      const holiday = aliases[name] ?? name;
      return holidayNames.has(holiday) ? [{ name: holiday, kind: "closed" }] : [];
    });
  if (!holidays.length) throw new Error("Missing Ulricehamn simhall public holidays");
  const exceptions = [];
  for (let offset = 0; offset < 42; offset++) {
    const date = addDays(today, offset);
    const weekday = (new Date(date).getUTCDay() + 6) % 7;
    const day = date.slice(5);
    const closures = holidayDates(Number(date.slice(0, 4)));
    const closed = holidays.some(holiday => closures[holiday.name] === date);
    const week = day < "06-01" || day >= "08-31" ? winterWeek
      : date >= summerStart && date.slice(0, 4) === summerStart?.slice(0, 4) ? summerWeek : undefined;
    if (closed) hours.forEach(group => addOverride(exceptions, group, date, []));
    else if (week) hours.forEach((group, index) => addOverride(exceptions, group, date, week[weekday][index]));
  }
  return { hours, exceptions, holidays };
}

function parseOdenbadet($, _venue, source, today) {
  const specs = [
    { match: /reception/iu, column: "Reception", label: "Reception", kind: "entry" },
    { match: /familjebadet/iu, column: "Familjebadet", label: "Familjebad", kind: "swim", poolKind: "leisure" },
    { match: /25-metersbassängen/iu, column: "Bassängen öppen", label: "Motionsbassäng", kind: "swim", poolKind: "lap", poolLength: 25 },
    { match: /varmbassängen/iu, column: "Bad", label: "Varmvattenbassäng", kind: "swim", poolKind: "teaching" },
  ];
  const hours = specs.map(spec => {
    const table = $("main table").filter((_, node) => spec.match.test(normal($(node).find("caption").text()))).first();
    const [header, ...rows] = tableRows($, table);
    const column = header?.indexOf(spec.column) ?? -1;
    if (column < 0) throw new Error("Missing Odenbadet timetable for " + spec.label);
    const week = emptyWeek();
    for (const cells of rows) {
      const day = weekdays.indexOf(cells[0].toLowerCase());
      if (day >= 0) week[day] = clockRanges(falkopingClockText(cells[column] ?? ""));
    }
    return makeGroup(spec, week, source);
  });
  const holidaysBlock = heading($, "^Stängda dagar$").parent();
  const closed = normal(holidaysBlock.children("h2").nextUntil("h3").text()).toLowerCase().replace(/\b1 maj\b/u, "första maj");
  if (!closed.includes("nyårsdagen")) throw new Error("Missing Odenbadet holiday closures");
  const year = Number(today.slice(0, 4));
  const holidayNames = Object.keys(holidayDates(year));
  const holidays = holidayNames.filter(name => closed.includes(name) ||
    /midsommarhelgen/iu.test(closed) && ["midsommarafton", "midsommardagen"].includes(name))
    .map(name => ({ name, kind: "closed" }));
  const exceptions = [];
  const pageYear = Number($('meta[name="rek:moddate"]').attr("content")?.slice(0, 4));
  for (const [, days, month] of closed.matchAll(/\b(\d{1,2}(?:,\s*\d{1,2})*)\s+(juni|september|nov(?:ember)?)\b/gu)) {
    if (!pageYear) continue;
    for (const day of days.split(",")) {
      addOverride(exceptions, {}, dateOf(day.trim() + " " + month, today, pageYear), []);
    }
  }
  for (const dateYear of [year, year + 1]) {
    const namedDates = holidayDates(dateYear);
    if (/midsommarhelgen/iu.test(closed)) addOverride(exceptions, {}, addDays(namedDates.midsommardagen, 1), []);
    for (const node of holidaysBlock.children("h3").toArray()) {
      const intervals = clockRanges(falkopingClockText(normal($(node).text())));
      if (!intervals?.length) continue;
      const dates = normal($(node).next("p").text()).toLowerCase()
        .replace("trettondedag jul", "trettondagen").replace("23 december", "dag före julafton");
      for (const name of dates.split(/,\s*/u)) {
        for (const group of hours.filter(value => value.poolKind !== "teaching")) {
          addOverride(exceptions, group, namedDates[name], intervals);
        }
      }
    }
  }
  return { hours, exceptions, holidays };
}

function parseFalkopingOutdoors($, venue, source, today) {
  const seasonClosed = $("main h2, main p").toArray().some(node =>
    /^(?:utebadet|flobybadet|stenstorpsbadet) är stäng(?:t)? för säsongen/iu.test(normal($(node).text())));
  const closure = () => ({ closure: { from: today, to: addDays(today, 7), text: "Stängt för säsongen", url: source.url } });
  const title = normal($("main h1").first().text());
  const publishedYear = Number(title.match(/\b20\d{2}\b/u)?.[0] ?? $('meta[name="rek:moddate"]').attr("content")?.slice(0, 4));
  if (seasonClosed && publishedYear <= Number(today.slice(0, 4))) return closure();
  const specs = [{ column: "Bassäng", label: "Bassäng", kind: "swim" }, { column: "Kassa", label: "Insläpp", kind: "entry" }];
  const dates = /(\d{1,2} \p{L}+)\s*[-–—]\s*(\d{1,2} \p{L}+)/u;
  const blocks = $("main table").toArray().flatMap(node => {
    const range = normal($(node).find("caption").text()).match(dates);
    if (!range) return [];
    const [header, ...rows] = tableRows($, node);
    if (specs.some(spec => !header.includes(spec.column))) return [];
    return [{ range, weeks: specs.map(spec => parseWeek(rows.map(cells =>
      cells[0] + " " + falkopingClockText(cells[header.indexOf(spec.column)] ?? "")))) }];
  });
  if (venue.facilityId) {
    const range = normal(heading($, "^Öppettider \\d").text()).match(dates);
    if (range) {
      const labels = ["^Motionssimning och bad utomhus$", "^Kassans öppettider$"];
      const weeks = labels.map(label => parseWeek(lines($, heading($, label).nextUntil("h2,h3", "ul,p"))
        .map(row => falkopingClockText(row.replace(/\s+klockan\s+/iu, " ")))));
      blocks.push({ range, weeks });
    }
  }
  if (!publishedYear || !blocks.length) {
    if (seasonClosed) return closure();
    throw new Error("Missing Falköping outdoor schedules");
  }
  const hours = specs.map(spec => makeGroup(spec, emptyWeek(), source));
  const exceptions = [];
  const midsummer = $("main p").toArray().map(node =>
    normal($(node).text()).match(/stängt midsommarhelgen (\d{1,2})\s*[-–—]\s*(\d{1,2} \p{L}+)/iu)).find(Boolean);
  const closedDates = midsummer && [dateOf(midsummer[1] + " " + midsummer[2].split(" ")[1], today, publishedYear),
    dateOf(midsummer[2], today, publishedYear)];
  let latest;
  for (const { range, weeks } of blocks) {
    const from = dateOf(range[1], today, publishedYear);
    const to = dateOf(range[2], today, publishedYear);
    if (!from || !to || from > to || latest && from <= latest || weeks.some(week => week.some(day => day === null))) {
      throw new Error("Invalid Falköping outdoor schedule");
    }
    latest = to;
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const day = (new Date(date).getUTCDay() + 6) % 7;
      hours.forEach((group, index) => addOverride(exceptions, group, date,
        closedDates && date >= closedDates[0] && date <= closedDates[1] ? [] : weeks[index][day]));
    }
  }
  return { hours, exceptions, ...(seasonClosed ? closure() : {}) };
}

function parseTumlaren($, _venue, source) {
  const title = heading($, "^Öppettider\\s*[-–]\\s*reception, bad");
  const table = title.nextUntil("h2", "table").first();
  const week = emptyWeek();
  for (const [label, published, lap, detail] of tableRows($, table)) {
    const day = weekdays.indexOf(label?.toLowerCase());
    if (day < 0) continue;
    const windows = clockRanges(published ?? "");
    if (windows === null) throw new Error("Unrecognized Tumlaren opening hours");
    const senior = /seniorträning.+ej öppet för allmänheten/iu.test(detail ?? "");
    const adults = /relax sim.+endast för personer över/iu.test(detail ?? "");
    const sessions = (clockRanges(lap ?? "") ?? []).map(interval => ({ ...interval, note: "Motionssim" }));
    if (senior || adults) sessions.push(...(clockRanges(detail) ?? []).map(interval => ({
      ...interval, restricted: true, note: senior ? "Seniorträning" : "Relaxsim för vuxna",
    })));
    week[day] = sessions.reduce((intervals, session) => intervals.flatMap(window => {
      if (window.end <= session.start || window.start >= session.end) return [window];
      return [
        { ...window, end: Math.min(window.end, session.start) },
        { ...session, start: Math.max(window.start, session.start), end: Math.min(window.end, session.end) },
        { ...window, start: Math.max(window.start, session.end) },
      ].filter(interval => interval.start < interval.end);
    }), windows);
  }
  const closeTitle = heading($, "^Stängningsdagar$");
  const closureLists = closeTitle.next("ul").children("li");
  const dates = holidayDates(2000);
  const closeDays = [...new Set(lines($, closureLists).map(name => name.toLowerCase()))]
    .filter(name => Object.hasOwn(dates, name));
  return {
    hours: [makeGroup({ label: "Bassängbad", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source)],
    holidays: closeDays.map(name => ({ name, kind: "closed" })),
  };
}

function parseSmogensHafvsbad($, _venue, source, today) {
  const paragraph = $("p").filter((_, node) => /spaavdelning har öppet/iu.test($(node).text())).first();
  const schedule = lines($, paragraph);
  const ordinary = schedule.find(row => /sön\s*[-–]\s*tors.*fre\s*&\s*lör/iu.test(row));
  const times = ordinary && clockRanges(ordinary.replace(/(\d{1,2}[.:]\d{2}) och (\d{1,2}[.:]\d{2})/u, "$1–$2"));
  if (times?.length !== 2) throw new Error("Missing published Smögens Hafvsbad hours");
  const booked = interval => ({ ...interval, restricted: true, note: "Förbokning krävs" });
  const week = weekdays.map((_, day) => [booked(times[day === 4 || day === 5 ? 1 : 0])]);
  const group = makeGroup({ label: "Bokningsbart bad", kind: "swim", poolKind: "leisure" }, week, source);
  const summer = schedule.find(row => /^Sommaren/iu.test(row));
  const weeks = summer?.match(/v\s*(\d+)\s*[-–]\s*v\s*(\d+)\s+Alla dagar/iu);
  const summerHours = summer && clockRanges(summer);
  if (summer && (!weeks || summerHours?.length !== 1)) throw new Error("Unrecognized Smögens Hafvsbad summer hours");
  const year = Number(today.slice(0, 4));
  const exceptions = weeks ? [year, year + 1].map(value => ({
    from: isoWeekStart(value, Number(weeks[1])),
    to: addDays(isoWeekStart(value, Number(weeks[2])), 6),
    label: group.label,
    kind: group.kind,
    intervals: summerHours.map(booked),
  })) : [];
  return { hours: [group], exceptions };
}

function parseLidkopingsBadhus($, _venue, source, today) {
  const special = $("p").filter((_, node) => /^Avvikande öppettider:?$/iu.test(normal($(node).text()))).first();
  const ordinary = lines($, special.prev("p"));
  const warm = lines($, heading($, "^Varmvattenbassängen$").nextAll("p")).filter(row => weekdayStart.test(row));
  const published = lines($, $("p,li"));
  const gateRule = published.find(row => /^Kassan och entrén stänger/iu.test(row));
  const poolLead = gateRule?.match(/simbassänger, bastu och gym stänger (\d+) minuter/iu)?.[1];
  const lapPause = clockRanges(published.find(row => /^Ingen motionssim under barnens tid/iu.test(row)) ?? "")?.[0];
  const ageRule = ordinary.find(row => /^tisdag/iu.test(row))?.match(/från (\d{1,2}):(\d{2}) är det (\d+)-årsgräns/iu);
  if (!poolLead || !/stänger alltid en timme/iu.test(gateRule) || !lapPause || !ageRule) {
    throw new Error("Missing Lidköping admission or swimming rules");
  }
  const restricted = (intervals, from, to, note) => intervals.flatMap(window => [
    { ...window, end: Math.min(window.end, from) },
    { start: Math.max(window.start, from), end: Math.min(window.end, to), restricted: true, note },
    { ...window, start: Math.max(window.start, to) },
  ].filter(value => value.start < value.end));
  const specs = [
    { label: "Insläpp", kind: "entry", lead: 60 },
    { label: "Allmänt bad", kind: "swim", poolKind: "leisure", lead: Number(poolLead) },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25, lead: Number(poolLead) },
    { label: "Varmvattenbassäng", kind: "swim", poolKind: "teaching", warm: true, lead: 0 },
  ];
  const windowsFor = (spec, day, row, gateRow = row) => {
    const times = clockRanges(row);
    if (times === null) return null;
    let windows = times.map(window => ({ ...window, end: window.end - spec.lead })).filter(window => window.start < window.end);
    const card = gateRow.match(/badkort (?:krävs|för att komma in)[^)]*?kassan öppnar (\d{1,2}):(\d{2})/iu);
    if (card) windows = restricted(windows, 0, minutes(card[1], card[2]), "Badkort krävs");
    if (day === 1) windows = restricted(windows, minutes(ageRule[1], ageRule[2]), 1440, ageRule[3] + "-årsgräns");
    if (day === 4 && spec.poolKind === "lap") {
      windows = windows.flatMap(window => [
        { ...window, end: Math.min(window.end, lapPause.start) },
        { ...window, start: Math.max(window.start, lapPause.end) },
      ].filter(value => value.start < value.end));
    }
    return windows;
  };
  const hours = specs.map(spec => makeGroup(spec, weekdays.map((day, index) => {
    const regular = ordinary.find(row => row.toLowerCase().startsWith(day)) ?? "";
    const row = spec.warm ? warm.find(value => value.toLowerCase().startsWith(day)) ?? "" : regular;
    return windowsFor(spec, index, row, regular);
  }), source));
  const exceptions = [];
  const updated = published.find(row => /^Senast uppdaterad:/iu.test(row))?.match(/(\d{1,2} \p{L}+),?\s+(20\d{2})/u);
  const updatedDate = updated && dateOf(updated[1], today, Number(updated[2]));
  for (const row of lines($, special.nextAll("p"))) {
    if (!/^\d{1,2}\s/u.test(row) || !updatedDate) continue;
    const date = dateOf(row, updatedDate);
    if (!date || date < addDays(today, -7) || date > addDays(today, 90)) continue;
    const day = (new Date(date).getUTCDay() + 6) % 7;
    hours.forEach((group, index) => {
      const spec = specs[index];
      if (spec.warm) {
        const opening = clockRanges(row);
        const warmRow = warm.find(value => value.toLowerCase().startsWith(weekdays[day])) ?? "";
        const warmWindows = windowsFor(spec, day, warmRow, row);
        if (opening !== null && warmWindows !== null) {
          const poolOpening = borasAdjustIntervals(opening, Number(poolLead));
          addOverride(exceptions, group, date, poolHoursWithin(warmWindows, poolOpening));
        }
      } else {
        addOverride(exceptions, group, date, windowsFor(spec, day, row));
      }
    });
  }
  return { hours, exceptions };
}

function parseFramnasbadet($, _venue, source, today) {
  const title = heading($, "^Öppettider (?:för )?20\\d{2}:?$");
  const year = Number(title.text().match(/20\d{2}/u)?.[0]);
  const rows = lines($, title.nextAll("p"));
  const dateRange = /^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)$/u;
  const blocks = rows.flatMap((row, index) => {
    const match = row.match(dateRange);
    return match ? [{ from: dateOf(match[1], today, year), to: dateOf(match[2], today, year),
      week: parseWeek(rows.slice(index + 1, index + 3)) }] : [];
  });
  const copy = rows.join(" ");
  const entryLead = copy.match(/kassan stänger (\d+) minuter/iu)?.[1];
  const swimLead = copy.match(/bassängen stänger (\d+) minuter/iu)?.[1];
  if (!year || !entryLead || !swimLead) throw new Error("Missing Framnäs season dates or cutoffs");
  const schedule = publishedSummer(blocks, year, today, source);
  const dates = new Map((schedule.exceptions ?? []).map(override => [override.from, override.intervals]));
  for (const row of rows.filter(text => /^\d{1,2}\s+\p{L}+\s+/u.test(text))) {
    const date = dateOf(row, today, year);
    const windows = clockRanges(row);
    if (dates.has(date) && windows !== null) dates.set(date, windows);
  }
  const groups = [
    [schedule.hours[0], Number(swimLead)],
    [makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source), Number(entryLead)],
  ];
  const exceptions = [];
  for (const [date, intervals] of dates) {
    for (const [group, lead] of groups) addOverride(exceptions, group, date,
      intervals.map(value => ({ ...value, end: value.end - lead })).filter(value => value.start < value.end));
  }
  return { hours: groups.map(([group]) => group), exceptions, closure: schedule.closure };
}

function parseMariestadsBadhus($, _venue, source, today) {
  const content = label => {
    const accordion = $("a[aria-controls]").filter((_, node) => normal($(node).text()) === label).first();
    const id = accordion.attr("aria-controls");
    return id ? $("#" + id).find("h3").filter((_, node) => normal($(node).text()) === "Öppettider").first().next("ul") : $();
  };
  const specs = [
    { block: "Stora bassängen", label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25, include: /motionssim/iu },
    { block: "Stora bassängen", label: "Bad och lek", kind: "swim", poolKind: "leisure", include: /lek|vattengymnastik/iu },
    { block: "Mellanbassängen", label: "Mellanbassäng", kind: "swim", poolKind: "teaching" },
    { block: "Bebisbassängen", label: "Plaskbassäng", kind: "swim", poolKind: "leisure" },
  ];
  const hours = specs.map(spec => {
    const week = emptyWeek();
    for (const item of content(spec.block).children("li").toArray()) {
      const [first, ...later] = lines($, item);
      const [dayName, firstWindow] = (first ?? "").split(/:\s*/u, 2);
      const day = weekdays.indexOf(dayName.toLowerCase());
      if (day < 0) continue;
      week[day] = [firstWindow, ...later].filter(Boolean).flatMap(row => {
        const text = row.replace(/(\d)[.:](?=\s|$)/gu, "$1");
        const windows = clockRanges(text);
        if (windows === null) throw new Error("Unrecognized Mariestad pool schedule " + row);
        if (/stängt på grund av|stängd på grund av/iu.test(row) || spec.include && !spec.include.test(row)) return [];
        const note = row.replace(/^\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}[.:]?\s*/u, "");
        const restricted = /motionssim\/vuxen|130 centimeter|vattengymnastik/iu.test(note);
        return windows.map(window => ({ ...window, ...(note && { note }), ...(restricted && { restricted }) }));
      });
    }
    return makeGroup(spec, week, source);
  });
  hours.push(makeGroup({ label: "Gym", kind: "gym" }, parseWeek(lines($, content("Gymmet").children("li"))), source));
  const text = normal($("body").text());
  const holidays = /stängt på samtliga helgdagar/iu.test(text) ? publicHolidays.map(name => ({ name, kind: "closed" })) : [];
  const summer = /under sommarmånaderna juni, juli och augusti är badhuset och gymmet stängt/iu.test(text);
  const year = Number(today.slice(0, 4)) + (today.slice(5, 7) >= "09" ? 1 : 0);
  const closure = summer ? { from: year + "-06-01", to: year + "-08-31", text: "Stängt för säsongen", url: source.url } : undefined;
  return { hours, holidays, closure };
}

function parseEkudden($, _venue, source, today) {
  const body = $("main").length ? $("main") : $("body");
  const text = normal(body.text());
  const swim = makeGroup({ label: "Bassänger", kind: "swim" }, emptyWeek(), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const hours = [swim, entry];
  if (/stängt för säsongen/iu.test(text)) {
    const announcement = text.match(/öppnar igen i\s+(\p{L}+)\s+(20\d{2})/iu);
    const month = announcement && dateOf("1 " + announcement[1], today, Number(announcement[2]));
    const to = month && month > today ? addDays(month, -1) : today;
    return { hours, closure: { from: today, to, text: "Stängt för säsongen", url: source.url } };
  }
  const paragraphs = lines($, body.find("h2,h3,p"));
  const dateRange = /(\d{1,2} \p{L}+)\s*(?:[-–—]|till)\s*(\d{1,2} \p{L}+)\s+(20\d{2})/iu;
  const published = paragraphs.map(row => row.match(dateRange)).find(Boolean);
  if (!published) return { hours };
  const year = Number(published[3]);
  const from = dateOf(published[1], today, year);
  const to = dateOf(published[2], today, year);
  const week = parseWeek(lines($, heading($, "^Öppettider$").next("p")));
  const entryLead = text.match(/kassan och insläpp stänger (\d+) minuter/iu)?.[1];
  const swimLead = text.match(/bassängerna och bastu stänger (\d+) minuter/iu)?.[1];
  if (!entryLead || !swimLead) throw new Error("Missing Ekudden admission or swimming cutoff");
  const schedule = publishedSummer([{ from, to, week }], year, today, source);
  const closures = lines($, heading($, "^Avvikande öppettider$").next("ul")).flatMap(row => {
    const date = row.match(/^(\d{1,2})(?:\s*[-–—]\s*(\d{1,2}))?\s+(\p{L}+):\s*stängt/iu);
    if (!date) return [];
    const [, first, last, month] = date;
    return [{ from: dateOf(first + " " + month, today, year), to: dateOf((last ?? first) + " " + month, today, year) }];
  });
  const sameEdition = normal(heading($, "^Priser 20\\d{2}$").text()) === "Priser " + year;
  const exceptions = [];
  for (const override of schedule.exceptions ?? []) {
    const closed = sameEdition && closures.some(date => date.from <= override.from && override.from <= date.to);
    for (const [group, lead] of [[swim, Number(swimLead)], [entry, Number(entryLead)]]) {
      addOverride(exceptions, group, override.from, (closed ? [] : override.intervals).map(value => ({ ...value, end: value.end - lead }))
        .filter(value => value.start < value.end));
    }
  }
  return { hours, exceptions, closure: schedule.closure };
}

function kumlaTable($, caption) {
  return $("main table").filter((_, table) => caption.test(normal($(table).find("caption").text()))).first();
}

function kumlaWeeklyHours($, caption) {
  const table = kumlaTable($, caption);
  const week = parseWeek(tableRows($, table).map(row => row.join(" ")));
  if (week.some(value => value === null)) throw new Error("Incomplete Kumla swimming timetable: " + caption);
  return week;
}

function parseKumlaIndoor($, venue, source, today) {
  const hours = venue.groups.map(spec => makeGroup(spec, kumlaWeeklyHours($, new RegExp(spec.caption, "iu")), source));
  const maintenanceWeek = normal($("main").text()).match(/vecka (\d{1,2}) varje år är hela anläggningen stängd för underhåll/iu);
  const year = Number(today.slice(0, 4));
  const exceptions = maintenanceWeek ? [year, year + 1].map(value => {
    const from = isoWeekStart(value, Number(maintenanceWeek[1]));
    return { from, to: addDays(from, 6), intervals: [] };
  }) : [];
  return { hours, exceptions };
}

function parseKumlaOutdoor($, _venue, source, today) {
  const season = normal(heading($, "^Säsongen 20").text())
    .match(/^Säsongen (20\d{2}):\s*(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})$/iu);
  if (!season) throw new Error("Missing published Djupadalsbadet outdoor season");
  const year = Number(season[1]);
  const from = dateOf(season[2], today, year);
  const to = dateOf(season[3], today, year);
  const week = kumlaWeeklyHours($, /^Utomhusbadets öppettider$/iu);
  return publishedSummer([{ from, to, week }], year, today, source);
}

function kumlaHolidayHours(html, today, hours) {
  const $ = load(html);
  const table = kumlaTable($, /^Avvikande öppettider 20\d{2}$/iu);
  const year = Number(normal(table.find("caption").text()).match(/20\d{2}/u)?.[0]);
  if (!year) throw new Error("Missing published Djupadalsbadet holiday edition");
  const holidays = holidayDates(year);
  const names = [
    [/^Trettondag/iu, holidays.trettondagen],
    [/^Kristi Himmelsfärdsdag/iu, holidays["kristi himmelsfärd"]],
    [/^Alla Helgons Dag/iu, holidays["alla helgons dag"]],
    [/^Julafton/iu, holidays.julafton],
  ];
  const exceptions = [];
  for (const [label, value] of tableRows($, table)) {
    const published = clockRanges(value ?? "");
    if (published === null) continue;
    const dates = [...label.matchAll(/\b\d{1,2}\/\d{1,2}\b/gu)].map(match => match[0]);
    const midsummer = /^Midsommarhelgen/iu.test(label);
    const from = dates.length ? dateOf(dates[0], today, year)
      : midsummer ? holidays.midsommarafton : names.find(([pattern]) => pattern.test(label))?.[1];
    if (!from) continue;
    let to = dates.length > 1 ? dateOf(dates[1], today, year)
      : midsummer ? addDays(holidays.midsommardagen, 1) : from;
    if (dates.length > 1 && to && to < from) to = dateOf(dates[1], today, year + 1);
    if (!to || to < today) continue;
    for (const group of hours) {
      const explicitSwim = group.kind === "swim" && midsummer && published[1];
      const facility = published[0];
      const times = explicitSwim ? [explicitSwim] : facility ? [{
        start: group.kind === "swim" && /^Dan före dopparedan/iu.test(label)
          ? Math.max(facility.start, group.week[0][0]?.start ?? facility.start) : facility.start,
        end: facility.end - (group.kind === "swim" ? 30 : 0),
      }] : [];
      exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: times.filter(({ start, end }) => start < end) });
    }
  }
  return { exceptions, notices: [] };
}

function parseHeadedWeek($, venue, source, today) {
  const hours = venue.groups.map(spec => {
    const rows = lines($, heading($, spec.heading).nextUntil("h1,h2,h3,h4", "p,ul,div"))
      .map(line => line.replace(/\s+klockan\s+/iu, " "));
    const week = parseWeek(rows).map((day, index) => day ?? (spec.closedDays?.includes(index) ? [] : null));
    return makeGroup(spec, week, source);
  });
  if (venue.id === "gustavsbergsbadet") return gustavsbergHolidayHours($, hours, today);
  if (venue.id === "lillhagsbadet") {
    const groups = facilityPageText($, "Badaktiviteter");
    const friday = hours[0].week[4];
    const session = groups.find(line => /^Pappa-barn\s*bad fredagar klockan\b/iu.test(line));
    const [window] = session ? clockRanges(session.replace(/\.$/u, "")) ?? [] : [];
    if (friday?.length === 1 && window?.start === friday[0].start && window.end === friday[0].end) {
      hours[0].week[4] = restrictPoolWindows(friday, "Pappa-barnbad");
    }
  }
  const holidayRows = lines($, heading($, "^Avvikande öppettider").nextUntil("h2,h3", "p,ul,div"));
  const exceptions = [];
  for (const row of holidayRows) {
    if (/relax|gym|shop|simskola|kafé/iu.test(row)) continue;
    const date = dateOf(row, today);
    for (const group of hours.filter(group => group.kind === "swim" || group.kind === "entry")) {
      addOverride(exceptions, group, date, clockRanges(row.replace(/^\d{1,2}\/\d{1,2}\s*[-–]\s*/u, "")));
    }
  }
  if (venue.id === "ekero-badhus") {
    const regular = heading($, "^Våra ordinarie öppettider").nextUntil("h2,h3,h4", "p");
    const close = lines($, regular).map(row =>
      row.match(/\bbarnland\b.*\bstänger (\d{1,2})[.:](\d{2}) på vardagar/iu)).find(Boolean);
    if (close) {
      const end = minutes(close[1], close[2]);
      const hall = hours[0];
      const pool = makeGroup({ label: "Barnbassängen", kind: "swim", poolName: "Barnbassängen" },
        hall.week.map((day, index) => index < 5 ? capPoolHours(day, end) : day), source);
      pool.notes.push("Barnlandet har en egen stängningstid på vardagar.");
      hours.push(pool);
      // Special hours apply to admission to the whole hall. Keep the weekday pool cutoff.
      for (const override of exceptions.filter(item => item.label === hall.label)) {
        const day = new Date(override.from).getUTCDay();
        addOverride(exceptions, pool, override.from, day > 0 && day < 6
          ? capPoolHours(override.intervals, end) : override.intervals);
      }
    }
  }
  return { hours, exceptions };
}

function gustavsbergHolidayHours($, hours, today) {
  const updated = $('meta[name="rek:moddate"]').attr("content")?.match(/^20\d{2}-\d{2}-\d{2}/u)?.[0];
  const exceptions = [];
  if (updated && Number.isFinite(Date.parse(updated))) {
    let statedWeek;
    const section = heading($, "^Avvikande öppettider$").nextUntil("h1,h2,h3", "h4,p");
    for (const element of section) {
      if ($(element).is("h4")) {
        statedWeek = Number(normal($(element).text()).match(/^Vecka (\d{1,2})$/iu)?.[1]);
        continue;
      }
      for (const row of lines($, element)) {
        const detail = row.match(/^(\d{1,2}\/\d{1,2})\s*[-–]\s*(Stängt|\d.+)$/iu);
        const date = detail && dateOf(detail[1], updated);
        if (!date || date < today || !statedWeek) continue;
        const year = Number(addDays(date, 3 - weekday(date)).slice(0, 4));
        const monday = isoWeekStart(year, statedWeek);
        if (date < monday || date > addDays(monday, 6)) continue;
        const intervals = clockRanges(detail[2]);
        if (intervals?.length === 1) {
          // These are hall-wide hours. Each pool can still have a narrower schedule.
          const [{ start: floor, end: cap }] = intervals;
          exceptions.push({ from: date, to: date, floor, cap });
        } else if (intervals?.length === 0) exceptions.push({ from: date, to: date, intervals });
      }
    }
  }
  const alwaysClosed = lines($, heading($, "^Gustavsbergsbadet är helt stängt:?$").next("ul")).map(row => row.toLowerCase());
  const holidays = ["nyårsdagen", "julafton", "juldagen"].filter(name => alwaysClosed.includes(name))
    .map(name => ({ name, kind: "closed" }));
  if (alwaysClosed.includes("midsommarhelgen (fredag - söndag)")) {
    for (const year of [Number(today.slice(0, 4)), Number(today.slice(0, 4)) + 1]) {
      const from = holidayDates(year).midsommarafton;
      exceptions.push({ from, to: addDays(from, 2), intervals: [] });
    }
  }
  return { hours, exceptions, holidays };
}

function parseMoreHotell($, _venue, source) {
  const region = heading($, "^Öppettider$").closest("[class*='Preview_column']");
  const rows = lines($, region.find("h2,h3,p")).filter(row => weekdayStart.test(row));
  const week = parseWeek(rows.map(fullClock));
  return { hours: [makeGroup({ label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source)] };
}

function parseStromstadSimhall($, _venue, source) {
  const header = heading($, "^Öppettider$");
  const list = header.closest(".qode-advanced-pricing-list");
  const rows = list.find(".qode-apl-item").toArray().map(node => ({
    day: normal($(node).find(".qode-apl-item-title").text()),
    time: normal($(node).find(".qode-apl-item-price").text()),
  }));
  const week = parseWeek(rows.map(row => row.day + " " + row.time));
  const adultNote = lines($, list.closest(".vc_column-inner").find("p")).find(row => /^\*\s*Vuxensim/iu.test(row));
  const adultHours = adultNote && clockRanges(adultNote);
  for (const { day } of rows.filter(row => row.time.includes("*"))) {
    const index = weekdays.indexOf(day.toLowerCase());
    const interval = week[index]?.[0];
    if (!interval || week[index].length !== 1 || adultHours?.length !== 1 || adultHours[0].start <= interval.start ||
      adultHours[0].end !== interval.end) throw new Error("Unrecognized adult swim hours at Strömstads Badanstalt");
    const adults = adultHours[0];
    week[index] = [{ ...interval, end: adults.start }, { ...adults, restricted: true, note: "Vuxensim" }];
  }
  return { hours: [makeGroup({ label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source)] };
}

function parseStromstadRehab($, _venue, source) {
  const region = heading($, "^Välkommen till Rehabbassängen!$").parent();
  const title = region.find("p").filter((_, node) => /^Öppettider:?$/iu.test(normal($(node).text()))).first();
  if (!/behov av vattenträning och rehabilitering/iu.test(normal(region.text()))) {
    throw new Error("Missing admission rules for Strömstads Rehabbassäng");
  }
  const rows = lines($, title.nextUntil("p:has(strong)", "p"));
  const week = parseWeek(rows).map((day, index) => day?.map(value => ({
    ...value, restricted: true, note: "För dig med behov av vattenträning eller rehabilitering",
  })) ?? (index >= 5 ? [] : null));
  return { hours: [makeGroup({ label: "Rehabbassäng", kind: "swim", poolLength: 15 }, week, source)] };
}

function parseTanumstrand($, _venue, source, today) {
  const headings = heading($, "^Öppettider$").closest(".elementor-widget").next(".elementor-widget");
  const rows = lines($, headings.find("p"));
  const regular = rows.find(row => /^Alla dagar\b/iu.test(row)) ?? "";
  const publicTime = regular.match(/^Alla dagar\s+(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu)?.[1];
  const swim = publicTime && clockRanges(publicTime)?.[0];
  const lastEntry = regular.match(/Sista insläpp.*?kl\.?\s*(\d{1,2})[.:](\d{2})/iu);
  const admissionEnd = lastEntry && minutes(lastEntry[1], lastEntry[2]);
  const morning = normal(heading($, "motionssimning är tillgängligt").text())
    .match(/kl\.?\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\s+varje morgon\s*\((\d+)\s*års?\s*gräns\)/iu);
  if (!swim || !(admissionEnd > swim.start && admissionEnd <= swim.end) || !morning ||
    !(minutes(morning[1]) < minutes(morning[2]) && minutes(morning[2]) <= swim.start)) {
    throw new Error("Unrecognized Stora Blå bath or admission hours");
  }
  const lap = { start: minutes(morning[1]), end: minutes(morning[2]), restricted: true, note: "Motionssim från " + morning[3] + " år" };
  const admission = { ...swim, end: admissionEnd };
  const hours = [
    makeGroup({ label: "Familjebad", kind: "swim" }, Array.from({ length: 7 }, () => [lap, swim]), source),
    makeGroup({ label: "Insläpp", kind: "entry" }, Array.from({ length: 7 }, () => [lap, admission]), source),
  ];
  const cleaning = rows.find(row => /stänger badet för rengöring/iu.test(row));
  if (!cleaning) return { hours };
  const midday = cleaning.match(/kl\.?\s*(\d{1,2})\s*[-–]\s*(\d{1,2})/iu);
  const lastWeek = Number(normal($("main").text()).match(/sommarperioden\s*\(midsommar\s*[-–]\s*vecka\s*(\d{1,2})\)/iu)?.[1]);
  const start = midday && minutes(midday[1]);
  const end = midday && minutes(midday[2]);
  if (!lastWeek || lastWeek >= 53 || !(swim.start < start && start < end && end < admission.end)) {
    throw new Error("Unrecognized Stora Blå summer cleaning hours");
  }
  const year = Number(today.slice(0, 4));
  const exceptions = [year, year + 1].flatMap(value => hours.map(group => ({
    from: holidayDates(value).midsommarafton, to: addDays(isoWeekStart(value, lastWeek + 1), -1),
    label: group.label, kind: group.kind, intervals: [lap, { start: swim.start, end: start },
      { start: end, end: group.kind === "entry" ? admission.end : swim.end }],
  })));
  return { hours, exceptions };
}

function parseSollefteaAquarena($, venue, source, today) {
  const section = heading($, "Kassa/Simhall").closest(".pagecontent");
  const week = parseWeek(lines($, section.find("p")).map(row => row.replace(/^([\p{L}]+):\s*/u, "$1 ")));
  const hours = venue.groups.map(spec => makeGroup(spec, week, source));
  const exceptions = [];
  const notes = heading($, "Avvikande öppettider").nextUntil("h2,h3", "p,ul");
  for (const row of lines($, notes)) {
    const dated = row.match(/(?:^|,\s*)(\d{1,2})(?:\s*[-–—]\s*(\d{1,2}))?\s+(\p{L}+)(?:\s+(20\d{2}))?\s*:\s*(.+)$/u);
    if (!dated) continue;
    const [, first, last = first, month, year, status] = dated;
    const from = dateOf(`${first} ${month}`, today, year);
    const to = dateOf(`${last} ${month}`, today, year);
    const intervals = clockRanges(status);
    if (!from || !to || to < from || to > addDays(from, 31) || intervals === null) {
      throw new Error("Unrecognized Aquarena holiday hours: " + row);
    }
    for (let date = from; date <= to; date = addDays(date, 1)) {
      for (const group of hours) addOverride(exceptions, group, date, intervals);
    }
  }
  return { hours, exceptions };
}

function parseSollefteaLocalPool($, venue, source, today) {
  const region = heading($, venue.heading).closest(".lp-expandable-content");
  const rows = lines($, region.find("p"));
  if (!rows.length) throw new Error("Missing Sollefteå pool section: " + venue.name);
  const closure = rows.find(row => /stängt tills vidare|stängt för säsongen|kan vi inte öppna|stängt.*renovering/iu.test(row));
  if (closure) return { closure: { text: venue.closureText ?? closure, url: source.url } };
  if (venue.environment === "outdoor") {
    const publicDay = rows.find(row => /^Öppet alla dagar\b/iu.test(row));
    const interval = publicDay && clockRanges(publicDay.replace(/\.$/u, ""))?.[0];
    const cuts = rows.map(row => row.match(/Kassan stänger (\d{1,2})[.:](\d{2}) och du får bada till (\d{1,2})[.:](\d{2})/iu)).find(Boolean);
    if (!interval || !cuts) throw new Error("Incomplete Risöbadet visitor hours");
    const hours = venue.groups.map(spec => makeGroup(spec, weekdays.map(() => [{ ...interval,
      end: spec.kind === "entry" ? minutes(cuts[1], cuts[2]) : minutes(cuts[3], cuts[4]),
    }]), source));
    const morning = rows.find(row => /^Morgonsim fredagar/iu.test(row));
    const morningTimes = morning && clockRanges(morning);
    const range = morning?.match(/\(v\.?\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\)/iu);
    const exceptions = [];
    const year = Number(today.slice(0, 4));
    if (morningTimes?.length && range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      for (let week = Math.max(start, 1); week <= Math.min(end, 53); week++) {
        const date = addDays(isoWeekStart(year, week), 4);
        for (const group of hours) addOverride(exceptions, group, date, [...morningTimes, ...group.week[4]]);
      }
    }
    return { hours, exceptions };
  }
  const days = new RegExp("^(" + weekdays.join("|") + ")(?:ar)?\\b:?", "iu");
  const posted = Array.from({ length: 7 }, () => []);
  for (const row of rows) {
    const day = row.match(days)?.[1];
    if (!day) continue;
    posted[weekdays.indexOf(day.toLowerCase())] = clockRanges(row) ?? [];
  }
  if (!posted.some(day => day.length)) throw new Error("Incomplete Sollefteå public schedule for " + venue.name);
  const cut = pattern => Number(rows.map(row => row.match(pattern)?.[1]).find(Boolean) ?? 0);
  const cutoff = { swim: cut(/^Simhallen.*?stänger (\d+) min/iu), entry: cut(/^Insläpp stänger (\d+) min/iu) };
  const hours = venue.groups.map(spec => makeGroup(spec, posted.map(day => day.map(span => ({ ...span,
    end: span.end - (cutoff[spec.kind] ?? 0),
  })).filter(span => span.end > span.start)), source));
  for (const note of rows.filter(row => /^\*+\s*Inget hopp/iu.test(row))) hours[0].notes.push(note.replace(/^\*+\s*/u, ""));
  return { hours };
}

function osterasDateSpans(label, today) {
  const dateList = label.match(/^([\d,\s–-]+(?:och [\d\s]+)?)\s+(\p{L}+)(?:\s+(20\d{2}))?$/iu);
  if (!dateList) return [];
  const [, days, month, year] = dateList;
  return days.split(/\s*(?:,|\boch\b)\s*/u).flatMap(part => {
    const [first, last = first] = part.trim().split(/\s*[-–]\s*/u);
    if (!/^\d{1,2}$/u.test(first) || !/^\d{1,2}$/u.test(last)) return [];
    const from = dateOf(first + " " + month, today, year);
    const to = dateOf(last + " " + month, today, year);
    return from && to && from <= to ? [{ from, to }] : [];
  });
}

function parseOsterasbadet($, venue, source, today) {
  const general = lines($, heading($, "^Aktuellt på badet$").nextUntil("h2,h3", "p"))
    .filter(row => /hela badet|hela anläggningen/iu.test(row));
  const exceptions = [];
  const hours = venue.groups.map(spec => {
    const box = heading($, "^Ordinarie öppettider: " + spec.heading + "$").closest(".sv-collapsible-content");
    const week = emptyWeek();
    const table = box.find("table").first();
    for (const [label, time = ""] of tableRows($, table)) {
      const day = weekdays.indexOf(label.replace(/\*$/u, "").toLowerCase());
      if (day >= 0) week[day] = clockRanges(time);
    }
    const group = makeGroup(spec, week, source);
    const local = lines($, table.children("caption"));
    for (const row of [...local, ...general]) {
      const deviation = row.match(/^(\d[^:]+):\s*(.+)$/u);
      if (!deviation) continue;
      const [, label, message] = deviation;
      const spans = osterasDateSpans(label, today);
      const earlier = message.match(/stänger\s+(\d{1,2})[:.](\d{2})/iu);
      const intervals = clockRanges(message);
      for (const span of spans) {
        const ref = { ...span, label: group.label, kind: group.kind };
        if (earlier) exceptions.push({ ...ref, cap: minutes(earlier[1], earlier[2]) });
        else if (intervals !== null) exceptions.push({ ...ref, intervals });
      }
    }
    return group;
  });
  return { hours, exceptions };
}

function parseTimra($, venue, source, today) {
  const tables = $("main table").toArray().map(node => ({ node, rows: tableRows($, node) }));
  const regular = tables.find(({ rows }) => rows[0]?.includes("Simhall") && rows[1]?.includes("Måndag"));
  const booked = tables.find(({ rows }) => rows[0]?.includes("Relax") && rows[0]?.includes("Stora multi"));
  const holidays = tables.find(({ rows }) => rows[0]?.includes("Multi") && rows[0]?.includes("Simhall"));
  if (!regular || !booked || !holidays) throw new Error("Missing Timrå swimming tables");
  const period = $(regular.node).prevAll("p").first().text().match(/(\d{1,2}\/\d{1,2})\s*[-–—]\s*(\d{1,2}\/\d{1,2})/u);
  if (!period) throw new Error("Missing Timrå regular schedule period");
  const [first, last] = period.slice(1);
  const currentYear = Number(today.slice(0, 4));
  const startsThisYear = dateOf(first, today, currentYear);
  const endsThisYear = dateOf(last, today, currentYear);
  const crossesNewYear = endsThisYear < startsThisYear;
  const startYear = currentYear - Number(crossesNewYear && today <= endsThisYear);
  const validFrom = dateOf(first, today, startYear);
  const validTo = dateOf(last, today, startYear + Number(crossesNewYear));
  const details = lines($, $(regular.node).parent().find("li"));
  const cutoff = Number(details.find(line => /^Kassan\//iu.test(line))?.match(/(\d+) min/iu)?.[1]);
  if (!Number.isFinite(cutoff)) throw new Error("Missing Timrå ticket cutoff");
  const lastEntry = spans => spans.map(span => ({ ...span, end: span.end - cutoff })).filter(span => span.end > span.start);
  const subtract = (spans, pauses) => pauses.reduce((available, pause) => available.flatMap(span => [
    { start: span.start, end: Math.min(span.end, pause.start) },
    { start: Math.max(span.start, pause.end), end: span.end },
  ].filter(window => window.end > window.start)), spans);
  const hours = venue.groups.map(spec => {
    const column = regular.rows[0].findIndex(name => name === spec.column);
    const bookingColumn = booked.rows[0].indexOf(spec.booking);
    if (column < 0) throw new Error("Missing Timrå swimming column " + spec.column);
    const week = weekdays.map(day => {
      const regularRow = regular.rows.find(row => row[1]?.toLowerCase() === day);
      const cell = regularRow?.[column] ?? "";
      const spans = /^simskola$/iu.test(cell) ? [] : clockRanges(cell);
      if (spans === null) throw new Error("Incomplete Timrå swimming times for " + day);
      if (spec.kind === "entry") return lastEntry(spans);
      const bookedRow = booked.rows.find(row => row[0]?.toLowerCase() === day);
      return subtract(spans, clockRanges(bookedRow?.[bookingColumn] ?? "") ?? []);
    });
    return { ...makeGroup(spec, week, source), validFrom, validTo };
  });
  const morningLine = details.find(line => /^Morgonsim/iu.test(line));
  const morning = morningLine && clockRanges(morningLine.replace(/\.$/u, ""));
  if (morning) for (const day of morningLine.toLowerCase().matchAll(/(\p{L}+dag)ar\b/gu)) {
    const index = weekdays.indexOf(day[1]);
    if (index < 0) continue;
    for (const group of hours.filter(group => group.kind === "entry" || group.poolLength === 25)) group.week[index].unshift(...morning);
  }
  const exceptions = [];
  const aliases = { "långfredag": "långfredagen", "1:a maj": "första maj", "kristi himmelsfärds dag": "kristi himmelsfärd",
    "alla helgonsdag": "alla helgons dag", "sveriges nationaldag": "nationaldagen" };
  const calendars = [currentYear - 1, currentYear, currentYear + 1].map(holidayDates);
  for (const [when, label, simhall, , multi] of holidays.rows.slice(1)) {
    if (!when || !label) continue;
    const name = label.toLowerCase();
    const normalDate = dateOf(when, today);
    const namedDates = calendars.flatMap(calendar => calendar[aliases[name] ?? name] ?? []);
    const date = !namedDates.length || namedDates.includes(normalDate) ? normalDate
      : namedDates.find(candidate => candidate.slice(5) === normalDate?.slice(5)
        && Math.abs(Date.parse(candidate) - Date.parse(today)) < 366 * 86400000);
    if (!date) continue;
    const swimming = clockRanges(simhall ?? "");
    const multipool = clockRanges(multi ?? "");
    if (swimming === null || multipool === null) throw new Error("Incomplete Timrå holiday hours for " + when);
    for (const group of hours) addOverride(exceptions, group, date, group.kind === "entry" ? lastEntry(swimming)
      : group.poolLength === 25 ? swimming : multipool);
  }
  return { hours, exceptions };
}

function parseSitevisionPoolWeek($, venue, source, today) {
  const main = $("main").length ? $("main") : $("body");
  if (venue.closedPattern && new RegExp(venue.closedPattern, "iu").test(normal(main.text()))) {
    return { closure: { text: venue.closureText, url: source.url } };
  }
  const exceptions = [];
  const notices = [];
  const paragraphs = lines($, main.find("p"));
  const hours = venue.groups.flatMap(spec => {
    const header = heading($, spec.heading);
    if (!header.length) {
      if (spec.optional) return [];
      throw new Error("Missing Sitevision hours for " + spec.label);
    }
    const collapsed = header.closest(".sol-collapsible").find(".sv-decoration-content").first();
    const rows = lines($, collapsed.length ? collapsed.find("p,li").filter((_, node) => !$(node).parents("li").length)
      : header.nextUntil("h1,h2,h3,h4", "p,ul"));
    const weekdayOnly = new RegExp("^(?:" + weekdays.join("|") + ")(?:[-–](?:" + weekdays.join("|") + "))?$", "iu");
    let lastDay;
    const weekly = rows.flatMap(row => {
      const line = row.replace(/[:\s]+klockan\s+/iu, " ")
        .replace(/^vardagar\s*:?\s*/iu, "Måndag–fredag ")
        .replace(/^helger\s*:?\s*/iu, "Lördag–söndag ")
        .replace(/^alla dagar\s*:?\s*/iu, "Måndag–söndag ");
      if (weekdayOnly.test(line)) {
        lastDay = line;
        return [];
      }
      if (lastDay && /^\d{1,2}[.:]\d{2}/u.test(line)) return [lastDay + " " + line];
      lastDay = undefined;
      return weekdayStart.test(line) ? [line] : [];
    });
    const closedOtherwise = spec.otherwiseClosedPattern &&
      rows.some(row => new RegExp(spec.otherwiseClosedPattern, "iu").test(row));
    const week = parseWeek(weekly).map((day, index) => day ?? (closedOtherwise || spec.closedDays?.includes(index) ? [] : null));
    if (spec.optional && week.includes(null)) return [];
    const group = makeGroup(spec, week, source);
    if (spec.closurePattern) {
      const pattern = new RegExp(spec.closurePattern, "iu");
      for (const row of paragraphs) {
        const period = row.match(pattern);
        if (!period) continue;
        const from = dateOf(period[1], today);
        const to = dateOf(period[2], today);
        if (!from || !to || from > to) throw new Error("Invalid pool closure dates");
        if ([[period[1], from], [period[2], to]].some(([text, date]) =>
          weekdayStart.test(text) && weekdays[weekday(date)] !== text.split(/\s+/u)[0].toLowerCase())) continue;
        exceptions.push({ from, to, kind: group.kind, label: group.label, intervals: [] });
        if (to >= today) notices.push({ from, to, text: row.replace(/\s+Läs mer här\.?$/iu, ""), url: source.url });
      }
    }
    return [group];
  });
  if (venue.id === "navet-umea") {
    for (const row of paragraphs) {
      const text = row.replace(/^•\s*/u, "");
      const event = text.match(/^(\p{L}+)\s+(\d{1,2}\s+\p{L}+)\s+.*\bsimtävling\b.*\bMotionssimmet är fortsatt tillgängligt\b.*\b50-metersbassängen\b/iu);
      if (!event) continue;
      const date = dateOf(event[2], today);
      if (date && date >= today && weekdays[weekday(date)] === event[1].toLowerCase()) {
        notices.push({ from: date, to: date, text, url: source.url });
      }
    }
  }
  return { hours, exceptions, notices };
}

function navetWinterHours(venue, html, today, hours, opening) {
  const exceptions = [];
  if (today > venue.winterHoursThrough) return { exceptions, notices: [] };
  const $ = load(html);
  const winterHeading = heading($, "^Vinter$");
  const portlet = winterHeading.closest(".sv-text-portlet");
  const winter = portlet.length ? portlet : winterHeading.parent();
  const headings = lines($, winter.find("h4"));
  const term = headings.map(line => line.match(/^Jullov (\d{1,2} december)\s*[-–]\s*(\d{1,2} januari)$/iu)).find(Boolean);
  const from = term && dateOf(term[1], venue.winterHoursThrough);
  const to = term && dateOf(term[2], venue.winterHoursThrough);
  if (!from || !to || to > venue.winterHoursThrough || from > to) return { exceptions, notices: [] };

  const holidayWindows = new Map();
  for (const row of lines($, winter.find("li"))) {
    const published = row.match(/^(?:[\p{L} ]+ )?(\d{1,2} (?:december|januari))\s*:\s*(.+)$/iu);
    const date = published && dateOf(published[1], to);
    const windows = published && clockRanges(published[2]);
    if (date && date >= from && date <= to && windows) holidayWindows.set(date, windows);
  }
  const adventure = headings.map(line => line.match(/^Upplevelsebadet öppnar (\d{1,2}[.:]\d{2})$/iu)).find(Boolean);
  const diving = lines(opening, heading(opening, "^Hoppbassäng$").nextUntil("h1,h2,h3,h4", "p,ul"))
    .map(line => line.match(/^Under skollov öppnar Hoppbassängen kl\.?\s+(\d{1,2}[.:]\d{2})\.?$/iu)).find(Boolean);
  const earlyStarts = {
    Upplevelsebad: adventure && minutes(...adventure[1].split(/[.:]/u)),
    Hoppbassäng: diving && minutes(...diving[1].split(/[.:]/u)),
  };
  for (let date = today > from ? today : from; date <= to; date = addDays(date, 1)) {
    const venueHours = holidayWindows.get(date);
    for (const group of hours) {
      const regular = group.week[weekday(date)];
      if (!regular) continue;
      const start = earlyStarts[group.label];
      const adjusted = start !== undefined && regular.length && start < regular[0].end
        ? [{ ...regular[0], start }, ...regular.slice(1)] : regular;
      if (venueHours || adjusted !== regular) {
        addOverride(exceptions, group, date, venueHours ? poolHoursWithin(adjusted, venueHours) : adjusted);
      }
    }
  }
  return { exceptions, notices: [] };
}

function parseKungsorPoolHours($, _venue, source) {
  const page = $(".pagecontent,main");
  const scope = page.length ? page : $("body");
  if (/badhuset är stängt tills vidare/iu.test(normal(scope.text()))) {
    return { closure: { text: "Badhuset är tillfälligt stängt. Kommunen har ännu inte meddelat något öppningsdatum.", url: source.url } };
  }
  const published = lines($, scope.find("p,li,tr")).filter(row => weekdayStart.test(row));
  const week = parseWeek(published);
  if (!week.some(day => day?.length)) throw new Error("Missing Kungsörs badhus public hours");
  const groups = [
    { label: "Insläpp", kind: "entry", cutoff: 60 },
    { label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 16, cutoff: 30 },
  ];
  return { hours: groups.map(group => makeGroup(group, week.map(day => (day ?? [])
    .map(({ start, end }) => ({ start, end: end - group.cutoff })).filter(({ start, end }) => start < end)), source)) };
}

function parseEkangsbadetHours($, _venue, source, today) {
  const scope = heading($, "^Öppettider på badet$").closest(".pagecontent");
  const rows = tableRows($, scope.find("table").first());
  const swimming = emptyWeek();
  const admission = emptyWeek();
  const sessions = emptyWeek();
  const lunchStarts = normal(scope.text()).match(/insläpp för lu[nc]*ch?sim och hydrohex sker (\d{1,2})[:.](\d{2})/iu);
  const lunchStart = lunchStarts ? minutes(lunchStarts[1], lunchStarts[2]) : undefined;
  const toHours = windows => {
    const combined = combineSwimWindows(windows.map(({ start, end }) => ({ start, end })));
    return {
      swim: windows.map(({ lunch, ...window }) => {
        const opening = combined.find(slot => slot.start <= window.start && slot.end >= window.end);
        return { ...window, end: lunch ? window.end : Math.min(window.end, opening.end - 30) };
      }).filter(({ start, end }) => start < end),
      entry: combined.map(({ start, end }) => {
        const lunch = windows.find(window => window.lunch && window.start === start && window.end === end);
        return lunch && lunchStart < start ? { start: lunchStart, end: start } : { start, end: end - 60 };
      }).filter(({ start, end }) => start < end),
    };
  };
  if (!/sista insläpp 1 timme före stängning/iu.test(normal(scope.text()))) throw new Error("Missing Ekängsbadet admission cutoff");
  for (const [label, ...cells] of rows) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    const published = cells.join(" ").trim();
    const windows = clockRanges(published);
    if (!windows?.length) throw new Error("Missing Ekängsbadet hours for " + label);
    const notes = published.split(/\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}/u).slice(1);
    sessions[day] = windows.map((window, index) => {
      const session = normal(notes[index] ?? "");
      const ageRestricted = /vuxensim|kandelabersim/iu.test(session);
      return { ...window, lunch: /lunchsim/iu.test(session),
        ...(ageRestricted ? { note: session + " 16+", restricted: true } : session ? { note: session } : {}) };
    });
    const parsed = toHours(sessions[day]);
    swimming[day] = parsed.swim;
    admission[day] = parsed.entry;
  }
  if (sessions.some(day => day === null)) throw new Error("Incomplete Ekängsbadet weekly hours");
  const hours = [
    makeGroup({ label: "Insläpp", kind: "entry" }, admission, source),
    makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 25 }, swimming, source),
  ];
  const exceptions = [];
  const updateText = lines($, $("p")).find(row => /^Senast uppdaterad:/iu.test(row));
  const publishedAt = dateOf(updateText ?? "", today);
  const closures = lines($, heading($, "^Avv?ikande öppettider$").closest(".sv-text-portlet").find("p"));
  for (const row of closures) {
    const closure = row.match(/^(\d{1,2}\/\d{1,2})(?:\s*[-–]\s*(\d{1,2}\/\d{1,2}))?\s+stängt\b/iu);
    if (closure) {
      const from = dateOf(closure[1], publishedAt ?? today);
      const to = dateOf(closure[2] ?? closure[1], from ?? publishedAt ?? today);
      if (!from || !to || from > to) throw new Error("Invalid Ekängsbadet closure dates");
      for (const group of hours) exceptions.push({ from, to, kind: group.kind, label: group.label, intervals: [] });
      continue;
    }
    const holiday = row.match(/^Under vecka (\d{1,2})(?:\s*[-–]\s*(\d{1,2}))? är det inget morgonsim, lunchsim/iu);
    if (!holiday || !publishedAt) continue;
    const year = Number(publishedAt.slice(0, 4));
    const from = isoWeekStart(year, Number(holiday[1]));
    const lastWeek = Number(holiday[2] ?? holiday[1]);
    const to = isoWeekStart(year + (lastWeek < Number(holiday[1]) ? 1 : 0), lastWeek);
    if (!from || !to) throw new Error("Invalid Ekängsbadet holiday week");
    for (let date = from; date <= addDays(to, 6); date = addDays(date, 1)) {
      if (exceptions.some(exception => exception.from <= date && date <= exception.to)) continue;
      const day = (new Date(date).getUTCDay() + 6) % 7;
      const windows = sessions[day].filter(window => !window.lunch && window.start >= 9 * 60);
      if (windows.length === sessions[day].length) continue;
      const parsed = toHours(windows);
      addOverride(exceptions, hours[0], date, parsed.entry);
      addOverride(exceptions, hours[1], date, parsed.swim);
    }
  }
  return { hours, exceptions };
}

function parseSkantzoSummer($, _venue, source, today) {
  const title = heading($, "^Skantzöbadets öppettider$");
  if (!title.length) throw new Error("Missing Skantzöbadet opening times");
  const rows = lines($, title.closest(".sv-layout").find("p,li"));
  const text = rows.join(" ");
  const upcoming = text.match(/stängt för säsongen\.\s*Öppnar åter i (\p{L}+) (20\d{2})/iu);
  if (upcoming) {
    const opens = dateOf("1 " + upcoming[1], today, Number(upcoming[2]));
    if (opens && today < opens) {
      return { closure: { to: addDays(opens, -1), text: "Stängt för säsongen", url: source.url } };
    }
  }
  const season = text.match(/(\d{1,2} \p{L}+)\s*(?:[-–]|till)\s*(\d{1,2} \p{L}+)\s+(20\d{2})/iu);
  const daily = text.match(/(?:alla dagar|varje dag|dagligen)\s*(?:kl\.?|klockan)?\s*:?\s*(\d{1,2}(?:[.:]\d{2})?\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?)/iu);
  if (!season || !daily) throw new Error("No complete public Skantzöbadet summer hours published");
  const year = Number(season[3]);
  const intervals = clockRanges(daily[1].replace(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1:00–$2:00"));
  return publishedSummer([{ from: dateOf(season[1], today, year), to: dateOf(season[2], today, year), week: Array(7).fill(intervals) }],
    year, today, source);
}

function parseVallmobadetHours($, _venue, source, today) {
  const title = heading($, "^Ordinarie öppettider$");
  if (!title.length && /Vallmobadet är stängt för säsongen/iu.test(normal($("main").text()))) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const building = emptyWeek();
  const exceptions = [];
  const updated = lines($, $("main p")).map(row => row.match(/^Sidan uppdaterades den (.+)$/iu)).find(Boolean)?.[1];
  const year = updated && Number(dateOf(updated, today)?.slice(0, 4));
  const modifications = [];
  for (const item of title.nextUntil("h2,h3").filter("ul,ol").children("li").toArray()) {
    const [label, ...slots] = lines($, item);
    const day = weekdays.indexOf(label.toLowerCase().replace(/ar$/u, ""));
    if (day < 0) continue;
    building[day] = slots.flatMap(row => {
      if (/enbart för bokade grupper|^stängt$/iu.test(row)) return [];
      const times = clockRanges(row);
      if (!times?.length) throw new Error("Missing Vallmobadet times for " + label);
      const note = row.split(/\s*\(/u)[0].replace(/^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}\s*/u, "").trim();
      const different = row.match(/tillfällig ändring\s+([\d,\s]+(?:och\s+\d{1,2})?)\s+(\p{L}+):\s*([^)]+)/iu);
      if (different && year) {
        const times = clockRanges(different[3]);
        if (!times?.length) throw new Error("Unrecognized Vallmobadet exception time");
        for (const date of different[1].match(/\d{1,2}/gu)) {
          const local = dateOf(date + " " + different[2], today, year);
          if (!local) throw new Error("Unrecognized Vallmobadet exception date");
          modifications.push({ local, day, original: times[0], note });
        }
      }
      return times.map(interval => ({ ...interval, note }));
    });
  }
  if (building.some(day => day === null)) throw new Error("Incomplete Vallmobadet weekly hours");
  const trimPools = windows => {
    const combined = combineSwimWindows(windows);
    return windows.map(window => ({ ...window, end: Math.min(window.end,
      combined.find(span => span.start <= window.start && span.end >= window.end).end - 30) }))
      .filter(({ start, end }) => start < end);
  };
  const rehabOnly = windows => windows.filter(window => /rehab/iu.test(window.note));
  const swimming = makeGroup({ label: "Stora bassängen", kind: "swim", poolKind: "lap", poolLength: 16 },
    building.map(trimPools), source);
  const rehab = makeGroup({ label: "Rehabbassäng", kind: "swim" }, building.map(day => rehabOnly(trimPools(day))), source);
  for (const { local, day, original, note } of modifications) {
    const matching = building[day].findLastIndex(window => window.note === note);
    const windows = building[day].map((window, index) => index === matching ? { ...original, note } : window);
    const corrected = trimPools(windows);
    addOverride(exceptions, swimming, local, corrected);
    addOverride(exceptions, rehab, local, rehabOnly(corrected));
  }
  return { hours: [swimming, rehab], exceptions };
}

function parseHallsbergIndoor($, _venue, source, today) {
  const regular = lines($, heading($, "^Öppettider badet$").next(".sv-text-portlet").find("p"));
  const admissionLead = regular.join(" ").match(/Sista insläpp är (\d+) minuter innan badet stänger/iu);
  if (!admissionLead) throw new Error("Missing Alléhallen admission cutoff");
  const admission = intervals => combineSwimWindows(intervals)
    .map(({ start, end }) => ({ start, end: end - Number(admissionLead[1]) })).filter(span => span.start < span.end);
  const swimming = emptyWeek();
  const family = emptyWeek();
  let activeDays = [];
  for (const row of regular) {
    const day = weekdays.indexOf(row.toLowerCase());
    if (day >= 0 || /^lördag och söndag$/iu.test(row)) {
      activeDays = day >= 0 ? [day] : [5, 6];
      for (const index of activeDays) {
        swimming[index] = [];
        family[index] = [];
      }
      continue;
    }
    const session = row.match(/[-–]\s*(Motionssim|Familjebad)$/iu)?.[1];
    if (!session) continue;
    const intervals = clockRanges(row);
    for (const index of activeDays) {
      swimming[index].push(...intervals.map(interval => ({ ...interval, note: session })));
      if (session === "Familjebad") family[index].push(...intervals);
    }
  }
  if (swimming.some(day => !day?.length)) throw new Error("Incomplete Alléhallen weekly swimming hours");
  const lap = makeGroup({ label: "Stora bassängen", kind: "swim", poolKind: "lap", poolLength: 25 }, swimming, source);
  const leisure = makeGroup({ label: "Familjebad", kind: "swim", poolKind: "leisure" }, family, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, swimming.map(admission), source);
  const gymText = lines($, heading($, "^Öppettider gymmet$").next(".sv-text-portlet").find("p"));
  const gymHours = clockRanges((gymText.find(row => /^Alla dagar /iu.test(row)) ?? "").replace(/\.$/u, ""));
  if (!gymHours?.length) throw new Error("Missing Alléhallen gym hours");
  const gym = makeGroup({ label: "Gym", kind: "gym" }, weekdays.map(() => gymHours), source);
  const exceptions = [];
  const headingNode = heading($, "^Avvikande öppettider 20");
  const year = Number(headingNode.text().match(/20\d{2}/u)?.[0]);
  if (!year) throw new Error("Missing Alléhallen holiday edition");
  const edits = lines($, headingNode.next(".sv-text-portlet").find("h4,p"));
  const holidayWindows = new Map();
  const holidayStart = edits.join(" ").match(/under följande lov öppnar vi klockan (\d{1,2})(?:[.:](\d{2}))? alla dagar/iu);
  if (holidayStart) {
    for (const row of edits) {
      const week = row.match(/lov, vecka (\d{1,2})$/iu);
      const dates = row.match(/lov, (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)\.?$/iu);
      const from = week ? isoWeekStart(year, Number(week[1])) : dates && dateOf(dates[1], today, year);
      let to = week ? addDays(from, 6) : dates && dateOf(dates[2], today, year);
      if (!from || !to) continue;
      if (to < from) to = dateOf(dates[2], today, year + 1);
      for (let date = from; date <= to; date = addDays(date, 1)) {
        const index = (new Date(date).getUTCDay() + 6) % 7;
        holidayWindows.set(date, [{ start: minutes(holidayStart[1], holidayStart[2]), end: swimming[index].at(-1).end }]);
      }
    }
  }
  const dated = new Map();
  let monthsYear = year;
  for (const row of edits) {
    const headingYear = row.match(/^\p{L}+ (20\d{2})$/u);
    if (headingYear) monthsYear = Number(headingYear[1]);
    if (!/^\d{1,2} \p{L}+/u.test(row)) continue;
    const date = dateOf(row, today, monthsYear);
    if (date && date >= today) dated.set(date, row);
  }
  for (const date of new Set([...holidayWindows.keys(), ...dated.keys()])) {
    if (date < today) continue;
    const index = (new Date(date).getUTCDay() + 6) % 7;
    const special = dated.get(date) ?? "";
    const windows = clockRanges(special.replace(/(?<=\d)\.(?=\s|$)/gu, ""));
    const boundary = special.match(/(?:stänger|öppnar)(?: klockan)? (\d{1,2})[.:](\d{2})/iu);
    const lapOnly = /stora bassängen/iu.test(special);
    const cap = (spans, from, to) => spans.map(span => ({ ...span, start: Math.max(span.start, from), end: Math.min(span.end, to) }))
      .filter(span => span.start < span.end);
    const update = spans => {
      if (/\bstängt?\b|\bstängd\b/iu.test(special)) {
        return windows?.length ? [...cap(spans, 0, windows[0].start), ...cap(spans, windows[0].end, 1440)] : [];
      }
      if (windows?.length) return windows;
      if (!boundary) return spans;
      const limit = minutes(boundary[1], boundary[2]);
      return /stänger/iu.test(special) ? cap(spans, 0, limit) : cap(spans, limit, 1440);
    };
    const pool = update(holidayWindows.get(date) ?? swimming[index]);
    const familyBase = holidayWindows.get(date) ?? family[index];
    const play = lapOnly ? familyBase : update(familyBase);
    addOverride(exceptions, lap, date, pool);
    addOverride(exceptions, leisure, date, play);
    addOverride(exceptions, entry, date, admission([...pool, ...play]));
    if (/bad och gym/iu.test(special)) addOverride(exceptions, gym, date, update(gymHours));
  }
  if (gymText.some(row => /Under röda dagar.*gymmet är då stängt/iu.test(row))) {
    for (const calendar of [holidayDates(Number(today.slice(0, 4))), holidayDates(Number(today.slice(0, 4)) + 1)]) {
      for (const name of publicHolidays) {
        const date = calendar[name];
        if (date && date >= today) addOverride(exceptions, gym, date, []);
      }
    }
  }
  return { hours: [lap, leisure, entry, gym], exceptions };
}

function parseHallsbergOutdoor($, _venue, source, today) {
  const headingNode = heading($, "^Utomhuspoolen$");
  if (!lines($, headingNode.nextUntil("h2,h3", "p")).some(row => /utomhuspool är öppen under sommaren/iu.test(row))) {
    throw new Error("Missing Alléhallen seasonal outdoor swimming information");
  }
  const year = Number(today.slice(0, 4));
  const closure = today >= year + "-10-01" ? { from: year + "-10-01", to: year + 1 + "-04-30" }
    : today <= year + "-04-30" ? { from: year - 1 + "-10-01", to: year + "-04-30" } : undefined;
  const outdoor = makeGroup({ label: "Utomhuspool", kind: "swim", poolKind: "leisure", poolLength: 10 }, emptyWeek(), source);
  return { hours: [outdoor], ...(closure && { closure: { ...closure, text: "Stängt för säsongen", url: source.url } }) };
}

function parseEksjoHours($, _venue, source, today) {
  const regular = $("main strong").filter((_, node) => /^Ordinarie öppettider$/iu.test(normal($(node).text()))).first();
  const rows = lines($, regular.closest(".sv-text-portlet-content"));
  const text = rows.join(" ");
  const season = text.match(/öppen mellan vecka (\d{1,2})\s*[-–]\s*(\d{1,2})/iu);
  const cutoff = text.match(/stänger inträdet (\d+) minuter innan stängningstiden/iu);
  if (!season || !cutoff) throw new Error("Missing Eksjö pool season or admission cutoff");
  const [, startWeek, endWeek] = season.map(Number);
  if (endWeek < 1 || startWeek <= endWeek || startWeek > 53) throw new Error("Invalid Eksjö pool season");

  const weekly = emptyWeek();
  let day = -1;
  for (const row of rows) {
    const weekday = row.toLowerCase().replace(/ar$/u, "");
    if (weekdays.includes(weekday)) {
      day = weekdays.indexOf(weekday);
      weekly[day] = [];
    } else if (day >= 0 && /^Klockan\s/iu.test(row)) {
      weekly[day].push(...(clockRanges(row.replace(/\.$/u, "")) ?? []));
    }
  }
  if (weekly.some(windows => !windows?.length)) throw new Error("Incomplete Eksjö regular opening hours");
  const lead = Number(cutoff[1]);
  const entry = windows => windows.map(({ start, end }) => ({ start, end: end - lead })).filter(window => window.start < window.end);
  const swimming = makeGroup({ label: "Simhall", kind: "swim" }, weekly, source);
  const admission = makeGroup({ label: "Insläpp", kind: "entry" }, weekly.map(entry), source);
  const year = Number(today.slice(0, 4));
  const holidayNames = { "långfredag": "långfredagen", "1 maj": "första maj", "sveriges nationaldag": "nationaldagen" };
  const holidays = (text.match(/Helgdagar som (.*?) är simhallen stängd/iu)?.[1] ?? "").toLowerCase().split(/,\s*|\s+och\s+/u)
    .map(name => holidayNames[name] ?? name)
    .filter(name => Object.hasOwn(holidayDates(year), name)).map(name => ({ name, kind: "closed" }));
  const exceptions = [year - 1, year, year + 1].map(calendarYear => ({
    from: addDays(isoWeekStart(calendarYear, endWeek), 7),
    to: addDays(isoWeekStart(calendarYear, startWeek), -1),
    intervals: [],
  }));
  const notices = [];
  const relevant = date => date && date >= addDays(today, -30) && date <= addDays(today, 120);
  const updates = heading($, "^Aktuellt$").parent().add(regular.closest(".cybercom-toggle__content"));
  for (const row of lines($, updates)) {
    const closure = row.match(/^Simhallen är stängd (\d{1,2})\s*(?:till|[-–])\s*(\d{1,2}\s+\p{L}+(?:\s+20\d{2})?)\b/iu);
    if (closure) {
      const [, start, last] = closure;
      const to = dateOf(last, today);
      const from = to && dateOf(last.replace(/^\d{1,2}/u, start), to);
      if (relevant(to) && from && from <= to) {
        exceptions.push({ from, to, intervals: [] });
        notices.push({ from, to, text: row, url: source.url });
      }
      continue;
    }
    const early = row.match(/^\p{L}+\s+(?:den\s+)?(\d{1,2}\s+\p{L}+(?:\s+20\d{2})?)\s+stänger vi simhallen klockan (\d{1,2})[.:](\d{2})/iu);
    if (early) {
      const date = dateOf(early[1], today);
      if (!relevant(date)) continue;
      const cap = minutes(early[2], early[3]);
      exceptions.push({ from: date, to: date, kind: "swim", cap }, { from: date, to: date, kind: "entry", cap: cap - lead });
      notices.push({ from: date, to: date, text: row, url: source.url });
    }
  }
  return { hours: [swimming, admission], exceptions, holidays, notices };
}

function parseStrandbadetHours($, venue, source, today) {
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  const hours = venue.groups.map(spec => {
    const portlet = heading($, spec.heading).closest(".sv-text-portlet");
    const table = portlet.find("table").add(portlet.next(".sv-text-portlet").find("table")).first();
    if (!table.length) throw new Error("Missing Strandbadet timetable for " + spec.label);
    const week = spec.extraHours ? weekdays.map(() => []) : emptyWeek();
    const group = makeGroup(spec, week, source);
    for (const [label, time = ""] of tableRows($, table).slice(1)) {
      const day = weekdays.indexOf(label.toLowerCase());
      const intervals = clockRanges(time);
      if (day < 0 || !intervals) throw new Error("Unrecognized Strandbadet timetable row: " + label);
      const term = time.match(/\(under v\.\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\)/iu);
      if (!term) {
        if (time.includes("(")) throw new Error("Unrecognized Strandbadet timetable period: " + time);
        week[day] = intervals;
        continue;
      }
      const [, first, last] = term.map(Number);
      if (first < 1 || last < first || last > 53) throw new Error("Invalid Strandbadet timetable weeks");
      for (let index = first; index <= last; index++) {
        addOverride(exceptions, group, addDays(isoWeekStart(year, index), day), intervals);
      }
    }
    return group;
  });
  const holidayList = heading($, "^Avvikande öppettider$").closest(".sv-text-portlet").next(".sv-text-portlet").find("li");
  if (!holidayList.length) throw new Error("Missing Strandbadet holiday and summer information");
  const rows = lines($, holidayList);
  const holidays = rows.flatMap(row => (row.match(/^(.+?)\s*[-–]\s*stängt\.?$/iu)?.[1] ?? "").split(/\s*(?:&|\boch\b)\s*/iu)
    .map(name => name.toLowerCase()).filter(name => Object.hasOwn(holidayDates(year), name)).map(name => ({ name, kind: "closed" })));
  const summer = rows.find(row => /^sommarstängt\b/iu.test(row));
  if (summer) {
    const closure = summer.match(/^Sommarstängt vecka (\d{1,2})\s*[-–]\s*(\d{1,2})/iu);
    if (!closure) throw new Error("Unrecognized Strandbadet summer closure");
    const [, firstClosed, lastClosed] = closure.map(Number);
    const reduced = (summer.match(/begränsade öppettider vecka (.+)/iu)?.[1].match(/\d{1,2}/gu) ?? []).map(Number);
    const allWeeks = [firstClosed, lastClosed, ...reduced];
    if (allWeeks.some(week => week < 1 || week > 53) || firstClosed > lastClosed) throw new Error("Invalid Strandbadet summer weeks");
    const summerStart = Math.min(...allWeeks), summerEnd = Math.max(...allWeeks);
    const periodYear = today < isoWeekStart(year, summerStart) ? year - 1 : year;
    for (const group of hours) {
      group.validFrom = addDays(isoWeekStart(periodYear, summerEnd), 7);
      group.validTo = addDays(isoWeekStart(periodYear + 1, summerStart), -1);
    }
    for (const target of [year, year + 1]) {
      exceptions.push({ from: isoWeekStart(target, firstClosed), to: addDays(isoWeekStart(target, lastClosed), 6), intervals: [] });
    }
  }
  return { hours, holidays, exceptions };
}

function parseKokpunktenHours($, venue, source, today) {
  const ordinary = lines($, heading($, "^Vardagar kl"))
    .map(line => line.replace(/^Vardagar kl:\s*/iu, "Måndag–fredag ").replace(/^Helger kl:\s*/iu, "Lördag–söndag "));
  const main = $("main");
  const lead = normal(main.text()).match(/senast (\d+) min före stängning/iu)?.[1];
  if (!lead) throw new Error("Missing Kokpunkten pool cutoff");
  const beforeClosing = intervals => intervals?.map(({ start, end }) => ({ start, end: end - Number(lead) }))
    .filter(interval => interval.end > interval.start) ?? null;
  const week = parseWeek(ordinary);
  const swimming = makeGroup({ label: "Actionbad", kind: "swim", poolKind: "leisure" }, week.map(beforeClosing), source);
  const admission = makeGroup({ label: "Insläpp", kind: "entry" }, week, source);

  const calendar = heading($, "^Särskilda öppettider$").closest(".fusion-layout-column");
  if (!calendar.length) throw new Error("Missing Kokpunkten holiday timetable");
  const entries = calendar.find(".fusion-builder-row").toArray().flatMap(row => {
    const columns = $(row).children(".fusion-layout-column").toArray().map(node => lines($, $(node).find("p"))[0]);
    if (columns.length !== 3 || columns.some(value => !value)) return [];
    const [, dates, hours] = columns;
    const days = dates.match(/\b\d{1,2}\/\d{1,2}\b/gu) ?? [];
    const from = dateOf(days[0] ?? "", today);
    const to = dateOf(days.at(-1) ?? "", today);
    const intervals = clockRanges(hours);
    if (!from || !to || from > to || intervals === null) throw new Error("Unrecognized Kokpunkten holiday interval");
    return [{ from, to, intervals, duration: Date.parse(to) - Date.parse(from) }];
  });
  const calendarDays = new Map();
  entries.sort((a, b) => b.duration - a.duration);
  for (const { from, to, intervals } of entries) {
    for (let day = from; day <= to; day = addDays(day, 1)) calendarDays.set(day, intervals);
  }
  const exceptions = [];
  for (const [date, intervals] of calendarDays) {
    addOverride(exceptions, swimming, date, beforeClosing(intervals));
    addOverride(exceptions, admission, date, intervals);
  }
  return { hours: [swimming, admission], exceptions };
}

function parseTillbergaHours($, venue, source, today) {
  const opening = heading($, "^Öppettider$").closest("section");
  const content = lines($, opening.find(".org-info")).join(" ");
  const cutoff = content.match(/Kassan stänger (\d+) timme.*bad & bastu stänger (\d+) minuter/iu);
  if (!cutoff) throw new Error("Missing Tillbergabadet admission and pool cutoffs");
  const raw = venue.groups.map(spec => {
    const rows = opening.find(".org-group").filter((_, node) => normal($(node).find("h3").text()) === spec.label).find(".org-row");
    if (!rows.length) throw new Error("Missing " + spec.label + " at Tillbergabadet");
    return parseWeek(rows.toArray().map(node => $(node).find("span").map((_, span) => normal($(span).text())).get().join(" ")))
      .map(value => value ?? []);
  });
  const gates = weekdays.map((_, day) => {
    const intervals = raw.flatMap(week => week[day]).sort((a, b) => a.start - b.start);
    const joined = [];
    for (const interval of intervals) {
      const current = joined.at(-1);
      if (current && current.end >= interval.start) current.end = Math.max(current.end, interval.end);
      else joined.push({ ...interval });
    }
    return joined;
  });
  const cutoffForDay = (day, delay) => (gates[day].at(-1)?.end ?? 0) - delay;
  const shorten = (intervals, cap) => intervals.map(interval => ({ ...interval, end: Math.min(interval.end, cap) }))
    .filter(interval => interval.end > interval.start);
  const hours = venue.groups.map((spec, index) =>
    makeGroup(spec, raw[index].map((intervals, day) => shorten(intervals, cutoffForDay(day, Number(cutoff[2])))), source));
  hours.push(makeGroup({ label: "Insläpp", kind: "entry" },
    gates.map((intervals, day) => shorten(intervals, cutoffForDay(day, 60 * Number(cutoff[1])))), source));
  const closureList = content.match(/Badet håller stängt ([^.]+)/iu)?.[1];
  if (!closureList) throw new Error("Missing Tillbergabadet holiday closure rules");
  const holidayNames = holidayDates(Number(today.slice(0, 4)));
  const aliases = { "trettondagen jul": "trettondagen", "alla helgon": "alla helgons dag" };
  const names = closureList.toLowerCase().split(/\s*,\s*/u).map(name => aliases[name] ?? name);
  if (names.some(name => !holidayNames[name])) throw new Error("Unrecognized Tillbergabadet holiday");
  const holidays = names.map(name => ({ name, kind: "closed" }));
  const exceptions = [];
  for (const line of lines($, $("main .org-intro h3"))) {
    const match = line.match(/kommer badet att hålla stängt/iu);
    if (!match) continue;
    const date = dateOf(line, today);
    if (!date) throw new Error("Unrecognized Tillbergabadet closure date");
    const day = weekdays[(new Date(date).getUTCDay() + 6) % 7];
    if (line.toLowerCase().startsWith(day)) hours.forEach(group => addOverride(exceptions, group, date, []));
  }
  return { hours, holidays, exceptions };
}

function parseIksuHours($, venue, source, today) {
  const values = node => $(node).children("span").map((_, span) => normal($(span).text())).get();
  const regular = $(".regular-hours li").toArray().map(node => values(node).join(" "));
  const week = parseWeek(regular);
  const swim = makeGroup({ label: venue.swimLabel, kind: "swim", poolKind: venue.poolKind }, week, source);
  const entrance = makeGroup({ label: "Insläpp", kind: "entry" }, week, source);
  const exceptions = [];
  const special = $(".deviant-details li").toArray();
  for (const node of special) {
    const [label, opening] = values(node);
    const dates = label?.match(/\b\d{1,2}\/\d{1,2}\b/gu) ?? [];
    const from = dateOf(dates[0] ?? "", today);
    const to = dateOf(dates.at(-1) ?? "", today);
    const intervals = clockRanges(opening ?? "");
    if (!from || !to || from > to || intervals === null) throw new Error("Unrecognized IKSU exception");
    for (let day = from; day <= to; day = addDays(day, 1)) {
      addOverride(exceptions, swim, day, intervals);
      addOverride(exceptions, entrance, day, intervals);
    }
  }
  return { hours: [swim, entrance], exceptions };
}

function maserhallenRows($, title) {
  return lines($, heading($, "^" + title + "$").nextUntil("h2", "p,ul"));
}

function parseMaserhallen($, venue, source, today) {
  const exceptions = [];
  const notices = [];
  const hours = venue.groups.map(spec => {
    let rows = maserhallenRows($, spec.heading);
    if (spec.heading === "Simhall") {
      const lap = rows.findIndex(row => /^Lugnt motionssim$/iu.test(row));
      if (lap >= 0) rows = rows.slice(0, lap);
    }
    let week = parseWeek(rows);
    if (spec.heading === "Multibassäng" && week.some(day => day?.length)) week = week.map(day => day ?? []);
    const group = makeGroup(spec, week.map(day => day?.sort((a, b) => a.start - b.start) ?? null), source);
    for (const row of rows) {
      const early = row.match(/(?:den )?(\d{1,2} \p{L}+) stänger.+?kl\.?\s*(\d{1,2})[.:](\d{2})/iu);
      if (!early) continue;
      const date = dateOf(early[1], today);
      if (!date || date < today || date > addDays(today, 35)) continue;
      const closing = minutes(early[2], early[3]);
      const intervals = week[(new Date(date).getUTCDay() + 6) % 7]
        ?.map(interval => ({ ...interval, end: Math.min(interval.end, closing) })).filter(interval => interval.end > interval.start);
      if (!intervals) continue;
      addOverride(exceptions, group, date, intervals);
      notices.push({ from: date, to: date, text: group.label + " stänger tidigare.", url: source.url });
    }
    return group;
  });
  return { hours, exceptions, notices };
}

function maserhallenHolidays(venue, html, today, hours) {
  const $ = load(html);
  const exceptions = [];
  const multi = [];
  for (const [index, group] of hours.entries()) {
    const spec = venue.groups[index];
    const title = spec.holidayHeading ?? spec.heading;
    for (const row of maserhallenRows($, title)) {
      if (title === "Multibassängen") {
        const dates = row.match(/^(\d{1,2}\/\d{1,2}(?:,\s*\d{1,2}\/\d{1,2})*)\s+\p{L}+[:\s]/iu)?.[1];
        const times = dates && clockRanges(row.slice(dates.length));
        if (dates && times) for (const label of dates.split(/,\s*/u)) {
          const date = dateOf(label, today);
          if (date) multi.push({ date, times });
        }
        continue;
      }
      const dated = row.match(/^(\d{1,2}\/\d{1,2})(?:\s*[-–]\s*(\d{1,2}\/\d{1,2}))?\s+(.+)$/u);
      if (!dated) continue;
      const from = dateOf(dated[1], today);
      const to = dated[2] ? dateOf(dated[2], today) : from;
      const times = clockRanges(dated[3]);
      if (!from || !to || !times || from > to || to > addDays(from, 31)) continue;
      const labels = dated[3].split(/,\s*/u);
      const daySpecific = labels.filter(value => weekdayStart.test(value));
      for (let date = from; date <= to; date = addDays(date, 1)) {
        const day = weekdays[(new Date(date).getUTCDay() + 6) % 7];
        const named = daySpecific.find(value => value.toLowerCase().startsWith(day + " "));
        if (!named && daySpecific.length > 1) continue;
        addOverride(exceptions, group, date, named ? clockRanges(named) : times);
      }
    }
  }
  const adventure = exceptions.filter(exception => exception.label === "Aqua Nova").map(exception => exception.from).sort();
  const multiGroup = hours.find(group => group.label === "Multibassängen");
  if (multiGroup && multi.length && adventure.length && adventure.at(-1) <= addDays(adventure[0], 31)) {
    for (let date = adventure[0]; date <= adventure.at(-1); date = addDays(date, 1)) {
      addOverride(exceptions, multiGroup, date, multi.filter(record => record.date === date)
        .flatMap(record => record.times).sort((a, b) => a.start - b.start));
    }
  }
  if (!exceptions.length) throw new Error("Missing Maserhallen holiday hours");
  return { exceptions, notices: [] };
}

const publicHolidayNames = ["nyårsdagen", "trettondagen", "långfredagen", "påskdagen", "annandag påsk", "första maj",
  "kristi himmelsfärd", "pingstdagen", "nationaldagen", "midsommardagen", "alla helgons dag", "juldagen", "annandag jul"];

const ornskoldsvikDateRange = /(\d{1,2}\s+\p{L}+(?:\s+20\d{2})?)\s*[-–—]\s*(?:\p{L}+\s+)?(\d{1,2}\s+\p{L}+(?:\s+20\d{2})?)/gu;

function ornskoldsvikPeriod(first, last, today) {
  const start = dateOf(first, today);
  const end = dateOf(last, today);
  if (!start || !end) throw new Error("Unrecognized Örnsköldsvik schedule dates");
  let year = Number(start.slice(0, 4));
  if (end.slice(5) < start.slice(5)) year++;
  const validTo = dateOf(last, today, year);
  if (validTo < start) throw new Error("Reversed Örnsköldsvik schedule dates");
  return { validFrom: start, validTo };
}

function ornskoldsvikSessions(group) {
  const day = group.week.findIndex(ranges => ranges?.length);
  if (!group.notes.length || group.week[day]?.length !== 1) return [group];
  const [whole] = group.week[day];
  const sessions = [];
  let next = whole.start;
  for (const part of group.notes.flatMap(row => row.split(/,\s*/u))) {
    const label = part.match(/\b(bad och lek|motionssim|familjebad|allmänt bad)\b/iu)?.[0];
    const times = clockRanges(part.replace(/\.$/u, ""));
    if (!label || times?.length !== 1 || times[0].start !== next) return [group];
    next = times[0].end;
    sessions.push(makeGroup({ label: label[0].toUpperCase() + label.slice(1).toLowerCase(), kind: "swim" },
      weekdays.map((_, index) => index === day ? times : []), group.source));
  }
  return next === whole.end ? sessions : [group];
}

function parseOrnskoldsvik($, venue, source, today) {
  const start = $("main p > strong").filter((_, node) => normal($(node).text()) === venue.name).first().parent();
  const rows = lines($, start.nextUntil("p:has(> strong:only-child),table,h3", "p"));
  if (!start.length || !rows.length) throw new Error("Missing municipal swimming hours for " + venue.name);
  const closed = rows.find(row => /^stängt\b/iu.test(row));
  if (closed) return { closure: { text: closed, url: source.url } };
  const hours = [];
  let pending = [];
  for (const row of rows) {
    const opening = row.match(/^Allmänhetens (bad|motionssim).*?helgfria (\p{L}+ar)\b/iu);
    if (opening) {
      const day = weekdays.indexOf(opening[2].toLowerCase().slice(0, -2));
      const times = clockRanges(row.replace(/\.$/u, ""));
      if (day < 0 || !times?.length) throw new Error("Unrecognized municipal swimming day: " + row);
      const label = opening[1].toLowerCase() === "motionssim" ? "Motionssim" : "Allmänhetens bad";
      pending.push(makeGroup({ label, kind: "swim" }, weekdays.map((_, index) => index === day ? times : []), source));
    } else if (/\b(?:bad och lek|motionssim|familjebad)\b/iu.test(row)) {
      pending.at(-1)?.notes.push(row);
    }
    if (!/^Tiderna gäller\b/iu.test(row)) continue;
    const periods = [...row.matchAll(ornskoldsvikDateRange)].map(([, from, to]) => ornskoldsvikPeriod(from, to, today));
    if (!periods.length || !pending.length) throw new Error("Missing municipal term schedule: " + row);
    const sessions = pending.flatMap(ornskoldsvikSessions);
    hours.push(...periods.flatMap(period => sessions.map(group => ({ ...group, ...period }))));
    pending = [];
  }
  if (!hours.length || pending.length) throw new Error("Missing complete municipal term schedule for " + venue.name);
  return { hours, holidays: publicHolidayNames.map(name => ({ name, kind: "closed" })) };
}

function ornskoldsvikDays(label) {
  const days = label.toLowerCase().split(/\s*[-–—]\s*/u).map(day => weekdays.indexOf(day));
  return days.every(day => day >= 0) ? weekdays.slice(days[0], days.at(-1) + 1) : [];
}

function parseParadiset($, venue, source, today) {
  const hours = [];
  const holidayHours = new Map();
  const published = lines($, $("main p")).find(row => /^Tider och priser gäller från\b/iu.test(row));
  const period = published && [...published.matchAll(ornskoldsvikDateRange)][0];
  if (!period) throw new Error("Missing Paradiset schedule period");
  const dates = ornskoldsvikPeriod(period[1], period[2], today);
  for (const spec of venue.groups) {
    const region = heading($, "^" + spec.heading + "$").closest(".sv-row");
    const week = Array(7).fill(null);
    for (const dayHeading of region.find("h3").toArray()) {
      const days = ornskoldsvikDays(normal($(dayHeading).text()));
      if (!days.length) continue;
      const table = $(dayHeading).closest(".sv-collapsible-content").find("table").first();
      for (const [label, time = ""] of tableRows($, table)) {
        const range = clockRanges(time);
        if (/^Öppet\b/iu.test(label) && range?.length) for (const day of days) week[weekdays.indexOf(day)] = range;
        if (/^Tisdag\s*[+&]\s*Fredag\b/iu.test(label) && range?.length) week[1] = range;
        const holiday = label.match(/röd dag och afton öppet\s+([\d.:]+\s*[-–]\s*[\d.:]+)/iu)?.[1];
        if (holiday) holidayHours.set(spec.label, clockRanges(holiday));
      }
    }
    if (spec.kind === "entry") {
      const mornings = lines($, region.find("p")).find(row => /^Tisdag\s*[+&]\s*Fredag öppet från/iu.test(row));
      if (mornings) for (const day of [1, 4]) week[day] = clockRanges(mornings);
    }
    if (week.some(day => day === null)) throw new Error("Incomplete Paradiset schedule for " + spec.label);
    hours.push({ ...makeGroup(spec, week, source), ...dates });
  }
  const exceptions = [];
  const notices = [];
  const closed = ["julafton", "juldagen", "midsommarafton", "midsommardagen"];
  const holidayNames = [...publicHolidayNames, "trettondagsafton", "påskafton", "valborgsmässoafton", "pingstafton", "nyårsafton"];
  for (const year of new Set([dates.validFrom.slice(0, 4), dates.validTo.slice(0, 4)])) {
    const calendar = holidayDates(Number(year));
    for (const name of holidayNames) {
      const date = calendar[name];
      if (closed.includes(name) || date < dates.validFrom || date > dates.validTo) continue;
      for (const group of hours) addOverride(exceptions, group, date, holidayHours.get(group.label));
    }
  }
  for (const node of $("main .b3-banner-information__title").toArray()) {
    const title = normal($(node).text());
    const url = new URL($(node).parent().attr("href") || source.url, source.url).href;
    const updated = url.match(/\/(20\d{2}-\d{2}-\d{2})-/u)?.[1];
    const date = dateOf(title, updated ?? today);
    if (date && /^stängt\b/iu.test(title)) {
      if (date < today || date > addDays(today, 35)) continue;
      const removal = clockRanges(title)?.[0];
      const day = (new Date(date).getUTCDay() + 6) % 7;
      for (const group of hours) {
        const normalHours = exceptions.find(exception => exception.from === date && exception.label === group.label)?.intervals ?? group.week[day];
        const updated = removal ? normalHours.flatMap(span => [
          { start: span.start, end: Math.min(span.end, removal.start) },
          { start: Math.max(span.start, removal.end), end: span.end },
        ].filter(span => span.end > span.start)) : [];
        addOverride(exceptions, group, date, updated);
      }
      notices.push({ from: date, to: date, text: title, url });
    } else if (title) notices.push({ text: title, url });
  }
  return { hours, exceptions, notices, holidays: closed.map(name => ({ name, kind: "closed" })) };
}

function parseMellanselsbadet($, _venue, source, today) {
  const year = Number($("main h5").toArray().map(node => normal($(node).text()))
    .map(title => title.match(/^Öppettider (20\d{2})$/iu)?.[1]).find(Boolean));
  const rows = lines($, $("main p"));
  const dates = rows.flatMap(row => [...row.matchAll(ornskoldsvikDateRange)])[0];
  const limit = Number(rows.find(row => /Uppstigning ur poolerna/iu.test(row))?.match(/(\d+) minuter/iu)?.[1]);
  const week = Array(7).fill(null);
  for (const row of rows) {
    const time = row.match(/^(\p{L}+\s*[-–]\s*\p{L}+)\s+(\d.+)$/u);
    if (!time) continue;
    const windows = clockRanges(time[2])?.map(span => ({ ...span, end: span.end - limit })).filter(span => span.end > span.start);
    for (const day of ornskoldsvikDays(time[1])) week[weekdays.indexOf(day)] = windows;
  }
  if (!year || !dates || !Number.isFinite(limit) || week.some(day => !day?.length)) throw new Error("Incomplete Mellanselsbadet summer schedule");
  const from = dateOf(dates[1], today, year);
  const to = dateOf(dates[2], today, year);
  const result = publishedSummer([{ from, to, week }], year, today, source);
  for (const name of ["midsommarafton", "midsommardagen"]) {
    const date = holidayDates(year)[name];
    if (date >= from && date <= to && rows.some(row => row.toLowerCase().startsWith(name) && /stängt/iu.test(row))) {
      addOverride(result.exceptions ?? [], result.hours[0], date, []);
    }
  }
  return result;
}

function harnosandTableHours(table, column, spec, source) {
  const index = table[0]?.findIndex(cell => cell.toLowerCase() === column);
  if (!(index > 0)) throw new Error("Missing swimming timetable column " + column);
  const week = Array(7).fill(null);
  for (const row of table.slice(1)) {
    const day = weekdays.indexOf(row[0]?.toLowerCase());
    if (day >= 0) week[day] = clockRanges(row[index] ?? "");
  }
  if (week.some(day => day === null)) throw new Error("Incomplete swimming timetable column " + column);
  return makeGroup(spec, week, source);
}

function parseHarnosand($, venue, source, today) {
  const tables = $(".entry-content table");
  const regular = tableRows($, tables.eq(0));
  const rules = venue.groups.map(spec => harnosandTableHours(regular, spec.column, spec, source));
  const swim = rules.find(group => group.kind === "swim");
  const entry = rules.find(group => group.kind === "entry");
  const extra = $(".entry-content h2").filter((_, node) => /^Morgon- och kvällssim/iu.test(normal($(node).text()))).first();
  const separateDays = new RegExp(",\\s+|\\s+och\\s+(?=" + weekdays.join("|") + ")", "iu");
  for (const row of normal(extra.next("p").text()).split(separateDays)) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day >= 0) swim.week[day].push(...(clockRanges(row) ?? []));
  }
  for (const spans of swim.week) spans.sort((a, b) => a.start - b.start);
  const period = $(".entry-content").text().match(/Avvikande öppettider\s+(20\d{2})/iu);
  const year = Number(period?.[1]);
  if (!year) throw new Error("Missing year for Härnösand holiday timetable");
  const holiday = tableRows($, tables.eq(1));
  const swimColumn = holiday[0]?.findIndex(cell => /^bad$/iu.test(cell));
  const entryColumn = holiday[0]?.findIndex(cell => /^reception$/iu.test(cell));
  if (!(swimColumn > 0) || !(entryColumn > 0)) throw new Error("Missing Härnösand holiday columns");
  const aliases = { "långfredag": "långfredagen", "annandagpåsk": "annandag påsk", "1:a maj": "första maj",
    "kristi himmelsfärds dag": "kristi himmelsfärd" };
  const calendar = holidayDates(year);
  const exceptions = [];
  const publishedDates = new Set();
  const notices = [];
  for (const row of holiday.slice(1)) {
    const name = row[0]?.toLowerCase();
    if (!name) continue;
    const date = name === "nyårsdagen" && publishedDates.has(calendar.nyårsafton) ? `${year + 1}-01-01`
      : calendar[aliases[name] ?? name] ?? dateOf(row[0], today, year);
    if (!date) continue;
    const swimming = clockRanges(row[swimColumn] ?? "");
    const tickets = clockRanges(row[entryColumn] ?? "");
    if (swimming === null || tickets === null) throw new Error("Unknown Härnösand holiday hours for " + row[0]);
    publishedDates.add(date);
    addOverride(exceptions, swim, date, swimming);
    addOverride(exceptions, entry, date, tickets);
    if (!swimming.length && date >= today && /simtävling/iu.test(row[swimColumn])) {
      notices.push({ from: date, to: date, text: row[swimColumn], url: source.url });
    }
  }
  const rule = lines($, $(".entry-content p")).find(row => /veckodag innan röd dag stänger badet/iu.test(row));
  const earlier = rule?.match(/badet och stillery\s+(\d{1,2})[.:](\d{2}).*receptionen\s+(\d{1,2})[.:](\d{2})/iu);
  if (earlier) for (const [name, holidayDate] of Object.entries(calendar)) {
    if (/afton|dag före|skärtorsdag/iu.test(name)) continue;
    const date = addDays(holidayDate, -1);
    const weekday = (new Date(date).getUTCDay() + 6) % 7;
    if (weekday >= 5 || publishedDates.has(date)) continue;
    exceptions.push({ from: date, to: date, label: swim.label, kind: swim.kind, cap: minutes(earlier[1], earlier[2]) },
      { from: date, to: date, label: entry.label, kind: entry.kind, cap: minutes(earlier[3], earlier[4]) });
  }
  return { hours: rules, exceptions, notices };
}

function parseHalledal($, venue, source, today) {
  const table = tableRows($, $("main table").first());
  const hours = venue.groups.map(spec => harnosandTableHours(table, spec.column, spec, source));
  const swim = hours.find(group => group.kind === "swim");
  const captions = table[0].findIndex(cell => /mer information/iu.test(cell));
  const saturday = table.find(row => /^lördag$/iu.test(row[0]));
  const year = Number(today.slice(0, 4));
  const exceptions = [];
  const summer = lines($, $("main p")).find(row => /^Sommarstängt i bad-/iu.test(row));
  const seasonMonths = text => text?.match(/(\p{L}+)\s*[-–—]\s*(\p{L}+)/u)?.slice(1)
    .map(name => months.indexOf(name.toLowerCase().slice(0, 3)));
  const closedMonths = seasonMonths(summer?.match(/\(([^)]+)\)/u)?.[1]);
  const saturdayMonths = seasonMonths(saturday?.[captions]);
  if (!closedMonths || !saturdayMonths || [...closedMonths, ...saturdayMonths].some(month => month < 0)) {
    throw new Error("Missing Hälledal summer or Saturday season");
  }
  const iso = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
  const closures = [year - 1, year, year + 1].map(start => ({ from: iso(start, closedMonths[0], 1),
    to: iso(start + Number(closedMonths[1] < closedMonths[0]), closedMonths[1] + 1, 0) }));
  exceptions.push(...closures.map(period => ({ ...period, intervals: [] })));
  for (let date = addDays(today, -7); date <= addDays(today, 370); date = addDays(date, 1)) {
    if (new Date(date).getUTCDay() !== 6) continue;
    const [start, end] = saturdayMonths;
    const month = Number(date.slice(5, 7)) - 1;
    const inSeason = start <= end ? month >= start && month <= end : month >= start || month <= end;
    if (!inSeason) exceptions.push({ from: date, to: date, intervals: [] });
  }
  const ageRule = lines($, $("main p")).find(row => /^På onsdagar efter.+endast motionssim/iu.test(row));
  if (ageRule) swim.notes.push(ageRule);
  const active = closures.find(period => period.from <= today && today <= period.to);
  const closure = active && { ...active, text: "Sommarstängt", url: source.url };
  return { hours, exceptions, closure };
}

function parseArjeplogWeek($, venue, source, today) {
  const sections = $(".accordion-item").toArray();
  const regular = sections.find(node => /^Övriga öppettider Sporthall och simhall/iu.test(normal($(node).children().first().text())));
  const paragraphs = $(regular).find(".accordion-item__content p").toArray().map(node => lines($, node));
  const hours = venue.groups.map(group => {
    const rows = paragraphs.find(([title]) => new RegExp(group.heading, "iu").test(title ?? ""));
    let note;
    const schedule = (rows?.slice(1) ?? []).flatMap(row => {
      if (!weekdayStart.test(row)) {
        note = row.replace(/:$/u, "");
        return [];
      }
      const time = row.replace(/\s*&\s*/gu, " och ");
      return [time + (note ? " (" + note.replace(/[()]/gu, "") + ")" : "")];
    });
    const week = parseWeek(schedule);
    if (!week.some(intervals => intervals?.length) || schedule.some(row => parseWeek([row]).every(intervals => intervals === null))) {
      throw new Error("Incomplete Arjeplog hours for " + group.label);
    }
    return makeGroup(group, week.map(intervals => (intervals ?? []).map(interval =>
      /^Barn under \d+ år med målsman$/iu.test(interval.note ?? "") ? { ...interval, restricted: true } : interval)), source);
  });

  const exceptions = [];
  for (const section of sections) {
    const title = normal($(section).children().first().text());
    if (!/^Vecka\s+\d+.*Öppettider sport- och simhall/iu.test(title)) continue;
    const days = new Map();
    let active;
    for (const row of lines($, $(section).find(".accordion-item__content p"))) {
      const heading = row.match(weekdayStart);
      if (heading && /\d{1,2}\/\d{1,2}/u.test(row)) {
        const date = dateOf(row, today);
        const weekday = date && weekdays[(new Date(date).getUTCDay() + 6) % 7];
        active = date && date >= today && date <= addDays(today, 35) && weekday === heading[0].toLowerCase()
          ? hours.map(() => []) : undefined;
        if (active) days.set(date, active);
        continue;
      }
      if (!active) continue;
      const group = /^(?:allmänt bad|barnbad|halloweenbad)\b/iu.test(row) ? 1 : /^motionssim\b/iu.test(row) ? 0 : -1;
      if (group < 0) continue;
      const intervals = clockRanges(row.replace(/(\d{1,2}),(\d{2})\b/gu, "$1.$2"));
      if (!intervals) throw new Error("Invalid Arjeplog holiday schedule: " + row);
      active[group].push(...intervals);
    }
    for (const [date, intervals] of days) {
      hours.forEach((group, index) => addOverride(exceptions, group, date, intervals[index]));
    }
  }
  return { hours, exceptions };
}

function arjeplogClosureNews(venue, html, today, hours) {
  const $ = load(html);
  const cards = $("a.post-item[href]").toArray();
  if (!cards.length) throw new Error("Missing Arjeplog municipal news");
  const exceptions = [];
  const notices = [];
  for (const element of cards) {
    const card = $(element);
    const label = normal(card.find(".post-item__item-title").text());
    const summary = normal(card.find(".post-item__item-excerpt").text());
    if (!/^(?:simhallen|simbassängen|badet)\b.*(?:stäng|avstäng)/iu.test(label) || /har öppnat|öppet som vanligt/iu.test(label)) continue;
    const published = card.find("time").attr("datetime");
    const date = published && dateOf(summary, published);
    if (!date || published > today || date < today || date < published || date > addDays(published, 30)) continue;
    const afternoon = /stängd under eftermiddag och kväll/iu.test(summary);
    const allDay = /(?:stängd|stängt|avstängd) under hela dagen/iu.test(summary);
    if (!afternoon && !allDay) continue;
    const day = (new Date(date).getUTCDay() + 6) % 7;
    for (const group of hours.filter(value => value.kind === "swim")) {
      const intervals = afternoon ? group.week[day].filter(window => window.start < 720)
        .map(window => ({ ...window, end: Math.min(720, window.end) })) : [];
      addOverride(exceptions, group, date, intervals);
    }
    notices.push({ from: date, to: date, text: summary, url: new URL(card.attr("href"), venue.exceptionsUrl).href });
  }
  return { exceptions, notices };
}

function parsePajalaWeeks($, venue, source, today) {
  const updated = dateOf(normal($(".last-update-date").text()), today);
  if (!updated) throw new Error("Missing Pajala schedule publication date");
  const year = Number(updated.slice(0, 4));
  const hours = venue.groups.map(group => makeGroup(group, emptyWeek(), source));
  const [general, lapOnly] = hours;
  const exceptions = [];
  for (const table of $("main table").toArray()) {
    const header = $(table).find("thead tr").first().children("th,td");
    const title = normal(header.eq(0).text());
    const number = Number(title.match(/\bv(?:ecka)?\.?\s*(\d{1,2})\b/iu)?.[1]);
    if (!(number >= 1 && number <= 53) || !/bad\s+allmänhet/iu.test(header.eq(1).text())) continue;
    const publishedYear = Number(title.match(/\b20\d{2}\b/u)?.[0]);
    const first = (publishedYear ? [publishedYear] : [year - 1, year, year + 1])
      .map(value => isoWeekStart(value, number))
      .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(updated)) - Math.abs(Date.parse(b) - Date.parse(updated)))[0];
    if (addDays(first, 6) < today) continue;
    for (const row of $(table).find("tbody tr").toArray()) {
      const cells = $(row).children("th,td");
      const [startDay, endDay = startDay] = normal(cells.eq(0).text()).toLowerCase().split(/\s*[-–]\s*/u);
      const from = weekdays.indexOf(startDay);
      const to = weekdays.indexOf(endDay);
      if (from < 0 || to < from) continue;
      const values = lines($, cells.eq(1));
      if (!values.length) continue;
      const generalTimes = [];
      const lapTimes = [];
      for (const line of values) {
        const times = clockRanges(line.replace(/(?<![\d.:])(\d{1,2})\s*[-–]\s*(\d{1,2})(?![\d.:])/gu, "$1:00–$2:00"));
        if (times === null) throw new Error("Unrecognized Pajala swim hours: " + line);
        const onlyLap = /^(?:endast\s+)?motionssim\s+\d/iu.test(line);
        (onlyLap ? lapTimes : generalTimes).push(...times);
      }
      for (let day = from; day <= to; day++) {
        const date = addDays(first, day);
        addOverride(exceptions, general, date, generalTimes);
        addOverride(exceptions, lapOnly, date, lapTimes);
      }
    }
  }
  if (!exceptions.length) throw new Error("No current Pajala swimming schedule");
  return { hours, exceptions };
}

function parseArvidsjaur($, venue, source) {
  const table = $("main table").filter((_, node) => /Motionssim\s*:/iu.test($(node).text())).first();
  const hours = venue.groups.map(group => makeGroup(group, emptyWeek(), source));
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.eq(0).text()).toLowerCase());
    if (day < 0) continue;
    for (const line of lines($, cells.eq(1))) {
      const match = line.match(/^([^:]+):\s*(.+)$/u);
      if (!match) continue;
      const [, label, values] = match;
      const group = hours.find(item => item.label === label.trim());
      if (!group) continue;
      const intervals = values.split(",").flatMap(value => {
        const windows = clockRanges(value);
        if (windows === null) throw new Error("Unrecognized Arvidsjaur opening hours: " + value);
        if (/stängd för/iu.test(value)) return [];
        const note = value.match(/\(([^)]+)\)/u)?.[1];
        return windows.map(window => ({ ...window, ...(note && { note }),
          ...(/endast motionssim/iu.test(note ?? "") && { restricted: true }) }));
      });
      group.week[day] = intervals;
    }
  }
  return { hours };
}

function parseOverkalixIndoor($, venue, source, today, specialHours) {
  const section = heading($, "^Öppettider$");
  const groups = venue.groups.map(spec => ({
    ...spec, pattern: new RegExp(spec.heading, "iu"), week: Array.from({ length: 7 }, () => []),
  }));
  let day = -1;
  for (const row of lines($, section.nextUntil("h2,h3", "h4,p"))) {
    const weekday = weekdays.indexOf(row.toLowerCase());
    if (weekday >= 0) {
      day = weekday;
      continue;
    }
    const group = groups.find(value => value.pattern.test(row));
    if (!group || day < 0) continue;
    const intervals = clockRanges(row);
    if (intervals === null) throw new Error("Unrecognized Överkalix swimming hours: " + row);
    group.week[day].push(...intervals.map(interval => group.restricted ? { ...interval, restricted: true } : interval));
  }
  if (!groups.some(group => group.week.some(intervals => intervals.length))) throw new Error("Missing Överkalix opening hours");
  const hours = groups.map(group => makeGroup(group, group.week, source));
  const year = today.slice(0, 4);
  const season = normal(section.parent().text());
  const status = specialHours ? load(specialHours) : undefined;
  const reopening = status
    ? status(".news-intro").toArray().map(node => normal(status(node).text()))
      .filter(row => /öppnar badhusbassängen för säsongen/iu.test(row))
      .map(row => dateOf(row, today)).find(date => date?.startsWith(year + "-08-"))
    : undefined;
  const end = reopening ?? year + "-09-01";
  const closure = /öppetsäsong är från början av september till slutet av maj/iu.test(season)
    && today >= year + "-06-01" && today < end
    ? { from: year + "-06-01", to: addDays(end, -1), text: "Stängt för säsongen", url: source.url } : undefined;
  return { hours, closure };
}

function overkalixClosureNews(venue, html, today, hours) {
  const $ = load(html);
  const cards = $("a.news-article-link").toArray();
  if (!cards.length) throw new Error("Missing Överkalix municipal news");
  const exceptions = [];
  const notices = [];
  for (const element of cards) {
    const card = $(element);
    const title = normal(card.find(".news-body h3").text());
    const summary = normal(card.find(".news-intro").text());
    if (!/^(?:badhuset|badhusets bassäng|simbassängen|simhallen)\b.*stäng/iu.test(title) ||
      !/(?:håller|är) stäng[dt]/iu.test(summary) || /fram till|tills vidare|mellan/iu.test(summary)) continue;
    const published = dateOf(normal(card.find(".news-meta .date").text()), today);
    const date = published && dateOf(title, published);
    if (!date || date < today || date < published || date > addDays(published, 30)) continue;
    for (const group of hours) addOverride(exceptions, group, date, []);
    notices.push({ from: date, to: date, text: title, url: new URL(card.attr("href"), venue.exceptionsUrl).href });
  }
  return { exceptions, notices };
}

function parseOverkalixSummer($, _venue, source, today) {
  const text = normal($("body").text());
  if (!/heated outdoor pool is open from mid-June to mid-August/iu.test(text)) throw new Error("Missing Överkalix Camping pool season");
  const year = Number(today.slice(0, 4));
  if (today < year + "-06-01") return { closure: { from: year + "-01-01", to: year + "-05-31", text: "Stängt för säsongen", url: source.url } };
  if (today > year + "-08-31") return { closure: { from: year + "-09-01", to: year + 1 + "-05-31", text: "Stängt för säsongen", url: source.url } };
  return {};
}

function parseHaparandaHours($, _venue, source) {
  const timetable = $("main p").filter((_, node) => /^Måndagar$/iu.test(lines($, node)[0] ?? "")).first().parent();
  const week = emptyWeek();
  let active;
  for (const row of lines($, timetable)) {
    const days = row.toLowerCase().split(/[–-]/u).map(part => weekdays.indexOf(part.trim().replace(/ar$/u, "")));
    if (days[0] >= 0) {
      active = Array.from({ length: (days.at(-1) >= days[0] ? days.at(-1) : days[0]) - days[0] + 1 }, (_, index) => days[0] + index);
      continue;
    }
    const times = clockRanges(row);
    if (!active || times === null) continue;
    const note = row.split(/\s+-\s+/u)[1];
    for (const day of active) {
      week[day] = [...(week[day] ?? []), ...times.map(interval => note ? { ...interval, note } : interval)];
    }
  }
  if (week.some(value => value === null)) throw new Error("Unrecognized Haparanda public swimming schedule");
  const holidays = /stängt på helgdagar\s*\(röda dagar\)/iu.test(normal(timetable.text()))
    ? publicHolidays.map(name => ({ name, kind: "closed" })) : [];
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, week, source)], holidays };
}

function parseKrokomCalendar($, venue, source, today) {
  const panel = $(".lp-hours--view-month").filter((_, node) =>
    $(node).hasClass("lp-schema__" + venue.calendarKey)).first();
  const firstDate = panel.find(".lp-hours__list-item__date").first().text();
  const month = Number(firstDate.split("/")[1]);
  const next = panel.find("a[href*='date=']").last().attr("href");
  const nextDate = next && new URL(next, source.url).searchParams.get("date");
  const [nextMonth, nextYear] = (nextDate ?? "").split("-").map(Number);
  const year = nextMonth === 1 ? nextYear - 1 : nextYear;
  if (!month || !year || nextMonth !== month % 12 + 1 ||
      today.slice(0, 7) !== year + "-" + String(month).padStart(2, "0")) {
    throw new Error("Missing current Krokom public swimming calendar");
  }
  const group = makeGroup({ label: "Allmänbad och motionssim", kind: "swim" }, emptyWeek(), source);
  const exceptions = [];
  for (const element of panel.find(".lp-hours__list-item")) {
    const row = $(element);
    const date = dateOf(row.find(".lp-hours__list-item__date").text(), today, year);
    const intervals = clockRanges(normal(row.find(".lp-hours__openhours").text()));
    if (!date || intervals === null) throw new Error("Incomplete Krokom calendar entry");
    addOverride(exceptions, group, date, intervals);
  }
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (new Set(exceptions.map(item => item.from)).size !== daysInMonth) {
    throw new Error("Incomplete Krokom public swimming calendar");
  }
  return { hours: [group], exceptions };
}

function parseAreMunicipal($, _venue, source) {
  const table = $("main table").filter((_, node) => /^badtider på /iu.test(normal($(node).text()))).first();
  const week = Array.from({ length: 7 }, () => []);
  for (const row of table.find("tr")) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    week[day] = lines($, cells.eq(1)).flatMap(value => {
      const note = value.split(/\s+[–—]\s+/u)[1];
      return (clockRanges(value) ?? []).map(interval => note ? {
        ...interval, note, ...(/funktionshindrade|röda korset/iu.test(note) ? { restricted: true } : {}),
      } : interval);
    });
  }
  if (!week.some(intervals => intervals.length)) throw new Error("Missing Åre public swimming hours");
  return { hours: [makeGroup({ label: "Allmänbad", kind: "swim" }, week, source)] };
}

function parseJarpen($, _venue, source) {
  const section = heading($, "^öppettider$").parent();
  const daysText = lines($, section.find("p")).find(text => weekdayStart.test(text)) ?? "";
  const dayPattern = new RegExp(weekdays.join("|"), "giu");
  const days = new Set((daysText.match(dayPattern) ?? []).map(day => day.toLowerCase()));
  const intervals = lines($, section.find("ul").first()).flatMap(text => {
    const note = text.replace(/^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}\s*/u, "").replace(/\.$/u, "");
    return (clockRanges(text) ?? []).map(interval => ({ ...interval, note }));
  });
  if (!days.size || !intervals.length) throw new Error("Missing Röjsmohallen public swimming hours");
  const week = weekdays.map(day => days.has(day) ? intervals : []);
  return { hours: [makeGroup({ label: "Allmänbad och motionssim", kind: "swim" }, week, source)] };
}

function parseKall($, _venue, source) {
  const section = heading($, "^öppettider$").next("ul");
  const hours = [];
  for (const row of lines($, section)) {
    const entry = row.match(/^(allmänbad|motionssim):\s*(.+)$/iu);
    if (!entry) continue;
    const week = parseWeek([entry[2].replace(/dagar\b/gu, "dag")]).map(value => value ?? []);
    if (!week.some(value => value.length)) throw new Error("Invalid Kallbadet public swimming hours");
    hours.push(makeGroup({ label: entry[1], kind: "swim" }, week, source));
  }
  if (!hours.length) throw new Error("Missing Kallbadet public swimming hours");
  return { hours };
}

function parseHolidayClubAre($, _venue, source) {
  const labels = ["Aktivitetsbadet", "Morgonsim i horisontpoolen"];
  const hours = labels.map(label => {
    const heading = $("p strong").filter((_, node) => normal($(node).text()) === label).first();
    const rows = lines($, heading.parent());
    const daily = rows[rows.indexOf(label) + 1];
    const intervals = daily && /^alla dagar\b/iu.test(daily) && clockRanges(daily);
    if (!intervals?.length) throw new Error("Missing Holiday Club Åre daily hours: " + label);
    return makeGroup({ label, kind: "swim", poolKind: label.startsWith("Morgonsim") ? "lap" : "leisure" },
      Array(7).fill(intervals), source);
  });
  return { hours };
}

function parseKockumSwim($, _venue, source, today) {
  const openingHeading = heading($, "^Öppettider kommande sju dagar$");
  const aquaHeading = heading($, "^Tider vattengympa$");
  const schedule = title => tableRows($, title.closest(".rc__main").find("table").first())
    .map(([label, range = ""]) => ({ day: weekdays.indexOf(label.toLowerCase()), range }));
  const opening = schedule(openingHeading);
  const aqua = schedule(aquaHeading);
  const firstDay = opening[0]?.day;
  const todayDay = (new Date(today).getUTCDay() + 6) % 7;
  if (firstDay !== todayDay || opening.length !== 7 || opening.some(({ day }, index) => day !== (firstDay + index) % 7)) {
    throw new Error("Missing current seven-day Kockum Fritid swimming schedule");
  }
  if (aqua.length !== 7 || aqua.some(({ day }, index) => day !== opening[index].day)) {
    throw new Error("Missing current Kockum Fritid water aerobics schedule");
  }
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const swim = makeGroup({ label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 }, emptyWeek(), source);
  const exceptions = [];
  for (const [index, { range }] of opening.entries()) {
    const date = addDays(today, index);
    const windows = /^[-–—]$/u.test(range) ? [] : clockRanges(range);
    if (!windows) throw new Error("Invalid Kockum Fritid swimming hours for " + date);
    const fullPool = [...aqua[index].range.matchAll(/([0-9:.]+\s*[-–—]\s*[0-9:.]+)\s*\*/gu)]
      .flatMap(([, match]) => clockRanges(match) ?? []);
    const available = lead => fullPool.reduce((intervals, reserved) => intervals.flatMap(interval => [
      { start: interval.start, end: Math.min(interval.end, reserved.start - lead) },
      { start: Math.max(interval.start, reserved.end), end: interval.end },
    ].filter(({ start, end }) => start < end)),
    windows.map(({ start, end }) => ({ start, end: end - lead })).filter(({ start, end }) => start < end));
    addOverride(exceptions, entry, date, available(30));
    addOverride(exceptions, swim, date, available(0));
  }
  return { hours: [entry, swim], exceptions };
}

function parseAquasundOpenSwim($, _venue, source) {
  const rows = lines($, $("p")).filter(row => /Öppet för alla som vill/iu.test(row));
  const week = weekdays.map(day => rows
    .filter(row => row.toLowerCase().startsWith("alla " + day + "ar "))
    .flatMap(row => clockRanges(row) ?? []));
  if (!week.some(day => day.length)) throw new Error("Missing Aquasund public swim hours");
  return { hours: [makeGroup({ label: "Öppet bad", kind: "swim", poolKind: "teaching" }, week, source)] };
}

function parseMalmoHours($, _venue, source, today) {
  const section = $("main h2").filter((_, node) => /^ordinarie öppettider$/iu.test(normal($(node).text()))).first();
  const week = parseWeek(lines($, section.nextUntil("h2,h3", "p")));
  const page = normal($("main").text());
  const lastEntry = page.match(/(\d+) minuter innan stängning:\s*(?:insläpp|kassan)\b/iu);
  const lastSwim = page.match(/(\d+) minuter innan stängning:\s*(?:bassänger|besökare går upp ur bassängen)/iu);
  if (!lastEntry || !lastSwim) throw new Error("Missing Malmö admission and pool cutoffs");
  const shorten = (intervals, lead) => intervals?.map(window => ({ ...window, end: window.end - lead }))
    .filter(window => window.end > window.start) ?? null;
  const specs = [[{ label: "Simhall", kind: "swim" }, Number(lastSwim[1])], [{ label: "Insläpp", kind: "entry" }, Number(lastEntry[1])]];
  const hours = specs.map(([spec, lead]) => makeGroup(spec, week.map(windows => shorten(windows, lead)), source));
  const closed = heading($, "^Stängt$").next("ul");
  const holiday = heading($, "^Avvikande öppettider$");
  if (!holiday.length) throw new Error("Missing Malmö holiday hours");
  const specialRows = lines($, holiday.nextUntil("h2,h3", "p"));
  const closedNames = (closed.length ? lines($, closed) : (specialRows.find(row => /^Stängt:/iu.test(row)) ?? "")
    .replace(/^Stängt:\s*/iu, "").replace(/\.$/u, "").split(/,\s*/u)).map(name => name.toLowerCase());
  const shorter = lines($, heading($, "^Begränsade öppettider$").next("ul"));
  const allPublic = specialRows.find(row => /^Begränsade öppettider:\s*Övriga röda dagar/iu.test(row));
  const reducedPublicHours = allPublic && clockRanges(allPublic.replace(/\.$/u, ""));
  const additionalDate = allPublic?.match(/\bröda dagar och (\d{1,2} \p{L}+)/iu)?.[1];
  const maintenanceWeeks = page.match(/vecka (\d{1,2}) och (\d{1,2}) varje år är hela anläggningen stängd/iu);
  const maintenanceDates = page.match(/hela anläggningen håller stängt under perioden (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)/iu);
  const apply = (date, windows, exceptions) => hours.forEach((group, i) => addOverride(exceptions, group, date, shorten(windows, specs[i][1])));
  const exceptions = [];
  const thisYear = Number(today.slice(0, 4));
  for (const year of [thisYear, thisYear + 1]) {
    const dates = holidayDates(year);
    if (reducedPublicHours?.length) {
      for (const name of publicHolidays) {
        if (!closedNames.includes(name)) apply(dates[name], reducedPublicHours, exceptions);
      }
      if (additionalDate) apply(dateOf(additionalDate, today, year), reducedPublicHours, exceptions);
    }
    for (const row of shorter) {
      const name = row.split(":")[0].toLowerCase().replace(/^kristi himmelsfärdsdag$/u, "kristi himmelsfärd");
      apply(dates[name], clockRanges(row), exceptions);
    }
    for (const name of closedNames) apply(dates[name], [], exceptions);
    const janFour = `${year}-01-04`;
    const firstMonday = addDays(janFour, -(new Date(janFour).getUTCDay() + 6) % 7);
    const from = maintenanceWeeks ? addDays(firstMonday, (Number(maintenanceWeeks[1]) - 1) * 7) : maintenanceDates && dateOf(maintenanceDates[1], today, year);
    const to = maintenanceWeeks ? addDays(firstMonday, Number(maintenanceWeeks[2]) * 7 - 1) : maintenanceDates && dateOf(maintenanceDates[2], today, year);
    if (from && to && from <= to) for (const group of hours) exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: [] });
  }
  return { hours, exceptions: exceptions.filter(entry => entry.to >= today) };
}

const simmetDivision = "Simmet är en 50-metersbassäng som tillfälligt är delad i två 25-metersdelar.";

function hylliePoolDetails($, section) {
  const simmet = heading($, "^Simbassängen Simmet$").closest(".sv-text-portlet");
  const inventory = simmet.nextUntil(".sv-text-portlet:has(h2,h3)").find("li");
  const divided = lines($, inventory).some(text => /^50-metersbassäng \(tillfälligt omställd till två 25-metersbassänger\)\.?$/iu.test(text));
  const pools = divided ? section.pools.map(pool => pool.kind === "lap" && pool.name === "Simmet" && pool.length === 50
    ? { ...pool, swimLength: 25 } : pool) : section.pools;
  return { pools, amenities: [], notes: divided ? [simmetDivision] : [] };
}

function oxieLaneSchedule($, section, url, today, checkedAt) {
  const school = heading($, "^Kommande tider för skolsim$").closest(".sv-text-portlet");
  const allocation = lines($, $("main .pagecontent p")).some(text =>
    /\bDå används två av bassängens fyra banor för undervisning, medan de två övriga banorna är öppna för motionssim\./iu.test(text));
  const swim = section.hours.find(group => group.kind === "swim");
  if (!allocation || !school.length || !swim) return [];
  const reservations = [];
  for (const yearHeading of school.find("h4").toArray()) {
    const year = Number(normal($(yearHeading).text()));
    if (!Number.isInteger(year) || year < Number(today.slice(0, 4)) || year > Number(today.slice(0, 4)) + 1) continue;
    for (const row of lines($, $(yearHeading).nextUntil("h2,h3,h4", "ul"))) {
      const dayName = row.match(weekdayStart)?.[0].toLowerCase();
      const date = dateOf(row, today, year);
      if (!date || date < today || weekdays[weekday(date)] !== dayName) continue;
      const intervals = clockRanges(row);
      if (intervals?.length === 1) reservations.push({ date, ...intervals[0], publicLanes: 2, activities: ["Skolsim"] });
    }
  }
  const windows = clipLaneWindowsToPublicHours(section, swim, reservations);
  return windows.length ? [{ title: "Tider med färre banor för motionssim", url, length: 25,
    from: windows[0].date, to: windows.at(-1).date, checkedAt, windows }] : [];
}

function clipLaneWindowsToPublicHours(section, swim, windows) {
  return windows.flatMap(window => (hoursFor(section, swim, window.date) ?? []).flatMap(open => {
    const start = Math.max(window.start, open.start), end = Math.min(window.end, open.end);
    return !open.restricted && start < end ? [{ ...window, start, end }] : [];
  })).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}

const fullClock = text => text.replace(/(?<![\d.:])\b(\d{1,2})(?=\s*[–-]|$)/gu, "$1.00")
  .replace(/([–-]\s*\d{1,2})(?![\d.:])/gu, "$1.00");

function parseHogevall($, _venue, source, today) {
  const motionTitle = heading($, "^Motionssimmets öppettider$");
  const motionTable = motionTitle.nextUntil("h2,h3,h4", "table").first();
  const weekdaysTable = heading($, "^Vardagar$").closest(".sv-text-portlet").next(".sv-layout").find("table").first();
  const weekendTable = heading($, "^Helger, helgdagar och lov$").closest(".sv-layout").next(".sv-layout").find("table").first();
  const receptionTitle = heading($, "^Receptionens öppettider$");
  const reception = parseWeek(lines($, receptionTitle.nextUntil("h2,h3,h4", "p"))
    .map(row => fullClock(row.replace(/\s+till\s+/iu, "–"))));
  const weekdaysOnly = tableRows($, weekdaysTable).slice(1);
  const passes = tableRows($, weekendTable).flatMap(([, value]) => clockRanges(fullClock(value ?? "")) ?? []);
  if (!weekdaysOnly.length || !passes.length) throw new Error("Missing Högevall adventure pool timetable");
  const weeklyRows = table => tableRows($, table).slice(1).map(([day, value]) => `${day}: ${fullClock(value ?? "")}`);
  const lapWeek = parseWeek(weeklyRows(motionTable));
  const leisureWeek = parseWeek(weekdaysOnly.map(([day, value]) => `${day}: ${fullClock(value ?? "")}`));
  leisureWeek[5] = passes;
  leisureWeek[6] = passes;
  const laps = makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap" }, lapWeek, source);
  const leisure = makeGroup({ label: "Äventyrsbadet", kind: "swim", poolKind: "leisure" }, leisureWeek, source);
  const entry = makeGroup({ label: "Reception", kind: "entry" }, reception, source);
  const hours = [laps, leisure, entry];
  const exceptions = [];
  const holidayHeader = heading($, "^Öppettider jul och nyår 20\\d{2}");
  const christmasYear = Number(holidayHeader.text().match(/20\d{2}/u)?.[0]);
  const published = visitorInfoLines($);
  const regularLapAdmission = published.some(line =>
    /^Tiderna visar när insläppet till motionssimmet är öppet\. Vid stängning får du vara kvar i poolen ytterligare 30 minuter\./iu.test(line));
  const holidayLapAdmission = published.some(line =>
    /^\*?Du får stanna kvar i bassängen 30 minuter efter angivet klockslag i tabellen\./iu.test(line));
  if (regularLapAdmission && (!christmasYear || holidayLapAdmission)) {
    laps.notes.push("Tiderna gäller insläpp till motionssimmet. Du får simma i 30 minuter efter sista insläpp.");
  }
  if (published.some(line => /\bVi släpper tider för de olika bokningsbara passen tidigast sju dagar i förväg\./iu.test(line))) {
    leisure.notes.push("Pass på helger, helgdagar och lov kan bokas tidigast sju dagar i förväg.");
  }
  if (christmasYear) for (const group of hours) {
    const title = heading($, "^" + group.label + "$");
    const table = title.closest("caption").closest("table").add(title.next("table")).first();
    const rows = tableRows($, table);
    if (!rows.length) throw new Error("Missing Högevall holiday timetable for " + group.label);
    for (const [label, value] of rows) {
      const dates = label.match(/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s+(\p{L}+)(?:\s+(20\d{2}))?/u);
      const windows = clockRanges(fullClock(value ?? ""));
      if (!dates || !windows) throw new Error("Unrecognized Högevall holiday hours: " + label);
      const [, day, last, month, year] = dates;
      const from = dateOf(`${day} ${month}`, today, year ?? christmasYear);
      const to = dateOf(`${last ?? day} ${month}`, today, year ?? christmasYear);
      if (!from || !to || from > to) throw new Error("Invalid Högevall holiday date: " + label);
      if (to >= today) exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: windows });
    }
  }
  const closures = lines($, heading($, "^Fyra dagar om året håller vi stängt$").nextUntil("h2,h3,h4", "p,ul"));
  const studyYear = Number(closures.find(row => /^Dagar vi håller stängt under 20\d{2}/iu.test(row))?.match(/20\d{2}/u)?.[0]);
  if (studyYear) for (const row of closures) {
    if (!/^\d{1,2} \p{L}+$/u.test(row)) continue;
    const date = dateOf(row, today, studyYear);
    if (date && date >= today) for (const group of [laps, leisure]) addOverride(exceptions, group, date, []);
  }
  return { hours, exceptions };
}

function parsePepparrotsbadetLists($, _venue, source, today) {
  const rows = title => lines($, heading($, title).next("ul").children("li"));
  const clock = text => clockRanges(fullClock(text.replace(/\.$/u, "")));
  const read = (items, prefix) => {
    const row = items.find(value => value.startsWith(prefix));
    const intervals = row && clock(row);
    if (!intervals?.length) throw new Error("Missing Pepparrotsbadet hours: " + prefix);
    return intervals;
  };
  const weekdaysOpen = rows("^Måndag [–-] fredag$");
  const weekendOpen = rows("^Lördag [–-] söndag$");
  const laps = read(weekdaysOpen, "25-metersbassängen:");
  const monday = weekdaysOpen.find(row => row.startsWith("25-metersbassängen:"))
    .match(/måndagar öppnar .*?klockan\s+(\d{1,2})(?:[.:](\d{2}))?/iu);
  const lapWeek = [monday ? laps.map(window => ({ ...window, start: Math.max(window.start, minutes(monday[1], monday[2])) })) : laps,
    laps, laps, laps, laps, read(weekendOpen, "25-metersbassängen lördag:"), read(weekendOpen, "25-metersbassängen söndag:")];
  const leisureWeek = weekdays.map((_, day) => read(day < 5 ? weekdaysOpen : weekendOpen, "Upplevelsedelen:"));
  const teachingWeek = [[], [], [], [], [], read(weekendOpen, "Undervisningen lördag:"), read(weekendOpen, "Undervisningen söndag:")];
  const hours = [
    makeGroup({ label: "25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
    makeGroup({ label: "Upplevelsedelen", kind: "swim", poolKind: "leisure" }, leisureWeek, source),
    makeGroup({ label: "Undervisningsbassängen", kind: "swim", poolKind: "teaching" }, teachingWeek, source),
  ];
  const special = rows("^Avvikande öppettider$");
  const maintenance = special.map(row => row.match(/^Stängt (\p{L}+) (\d{1,2} \p{L}+)\s*[–-]\s*(\d{1,2} \p{L}+)/iu)).find(Boolean);
  const currentYear = Number(today.slice(0, 4));
  const calendarYear = maintenance && [currentYear - 1, currentYear, currentYear + 1].find(year => {
    const date = dateOf(maintenance[2], today, year);
    return date && weekdays[(new Date(date).getUTCDay() + 6) % 7] === maintenance[1].toLowerCase();
  });
  const exceptions = [];
  if (!calendarYear) return { hours, exceptions };
  const from = dateOf(maintenance[2], today, calendarYear);
  const to = dateOf(maintenance[3], today, calendarYear);
  if (from && to && from <= to && to >= today) {
    for (const group of hours.slice(0, 2)) exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: [] });
  }
  const aliases = { "långfredag": "långfredagen", "kristi himmelfärd": "kristi himmelsfärd" };
  const annual = holidayDates(calendarYear);
  const nextAnnual = holidayDates(calendarYear + 1);
  for (const row of special) {
    const fullClosure = row.match(/^(\d{1,2} \p{L}+) och (\d{1,2} \p{L}+) hela anläggningen stängd/iu);
    if (fullClosure) {
      for (const label of fullClosure.slice(1)) {
        const date = dateOf(label, today, calendarYear);
        if (date && date >= today) for (const group of hours) addOverride(exceptions, group, date, []);
      }
      continue;
    }
    const cleaned = row.replace(/\s*\([^)]*\)/gu, "");
    const label = cleaned.split(/:|\s+(?=\d{1,2}[.:]\d{2})/u)[0].toLowerCase().trim();
    const date = /^(nyårsdagen|trettondagen)$/iu.test(label) ? nextAnnual[label] :
      annual[aliases[label] ?? label] ?? dateOf(label, today, calendarYear);
    const intervals = clock(cleaned);
    if (!date || date < today || intervals === null || /^stängt\b/iu.test(label)) continue;
    for (const group of hours.slice(0, 2)) addOverride(exceptions, group, date, intervals);
    const teaching = teachingWeek[(new Date(date).getUTCDay() + 6) % 7].flatMap(window =>
      intervals.map(limit => ({ start: Math.max(window.start, limit.start), end: Math.min(window.end, limit.end) })))
      .filter(window => window.end > window.start);
    addOverride(exceptions, hours[2], date, teaching);
  }
  return { hours, exceptions };
}

function parseParkbadetTables($, _venue, source, today) {
  const tables = $("main table");
  const regular = tables.filter((_, table) => {
    const header = tableRows($, table)[0] ?? [];
    return /^Veckodag$/iu.test(header[0]) && /^Simhall,/iu.test(header[1]);
  }).first();
  const week = parseWeek(tableRows($, regular).slice(1).map(([day, value]) => day + ": " + value));
  const swim = makeGroup({ label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source);
  const holidays = tables.filter((_, table) => /^Öppettider vid lov och helgdagar\b/iu.test(normal($(table).find("caption").text()))).first();
  const years = holidays.length && normal(holidays.find("caption").text()).match(/(20\d{2})(?:\s*[-–]\s*(20\d{2}))?/u);
  if (holidays.length && !years) throw new Error("Missing published Parkbadet holiday year");
  const exceptions = [];
  if (years) for (const [label, value] of tableRows($, holidays)) {
    const month = label.match(/\b\d{1,2}\/(\d{1,2})\b/u)?.[1];
    const date = dateOf(label, today, Number((Number(month) < 7 && years[2]) || years[1]));
    const intervals = clockRanges(value ?? "");
    if (!date || intervals === null || weekdays[(new Date(date).getUTCDay() + 6) % 7] !== label.toLowerCase().split(" ")[0]) {
      throw new Error("Unrecognized Parkbadet holiday hours: " + label);
    }
    if (date >= today) addOverride(exceptions, swim, date, intervals);
  }
  const permanentClosure = heading($, "^Parkbadets äventyrsbad kommer inte att öppna igen$");
  const notices = permanentClosure.length ? [{
    text: "Äventyrsbadet och relaxen är permanent stängda. Simhallen är öppen.",
    url: source.url,
    ongoing: true,
  }] : [];
  return { hours: [swim], exceptions, notices };
}

function parseValhalla($, venue, source, today) {
  const paragraphs = $("main p").toArray();
  const paragraph = paragraphs.find(node => lines($, node).filter(line => weekdayStart.test(line)).length === 7);
  const week = parseWeek(lines($, paragraph));
  const closesAfterAdmission = lines($, $(paragraph).next("p"))
    .some(line => /^Simhall och bastur stänger en halvtimme därefter\.$/iu.test(line));
  const admission = { label: "Insläpp till simhallen", kind: "entry" };
  const group = closesAfterAdmission
    ? makeGroup({ label: "Simhall", kind: "swim" }, week.map(day => day.map(interval => ({
      ...interval, end: Math.min(1440, interval.end + 30),
    }))), source)
    : makeGroup({ ...admission, kind: "swim" }, week, source);
  const hours = closesAfterAdmission ? [group, makeGroup(admission, week, source)] : [group];
  const exceptionTitle = heading($, "^Avvikande öppettider 20\\d{2}$");
  const year = Number(exceptionTitle.text().match(/20\d{2}/u)?.[0]);
  if (!year) throw new Error("Missing Valhallabadet holiday year");
  const aliases = { "1:a maj": "första maj", "kristi himmelsfärdsdag": "kristi himmelsfärd",
    "dag före kristi himmelsfärdsdag": "dag före kristi himmelsfärd", "trettondag jul": "trettondagen",
    "trettondedag jul": "trettondagen", trettondedagsafton: "trettondagsafton" };
  const dates = holidayDates(year);
  const upcoming = holidayDates(year + 1);
  const exceptions = [];
  for (const row of lines($, exceptionTitle.nextUntil("h1,h2,h3", "p"))) {
    const [label, value] = row.split(/:\s+/u);
    if (!value) continue;
    const name = aliases[label.toLowerCase()] ?? label.toLowerCase();
    const date = /^(nyårsdagen|trettondag)/u.test(name) ? upcoming[name] : dates[name];
    if (date && date >= today) for (const published of hours) addOverride(exceptions, published, date, clockRanges(value));
  }
  const notices = [];
  const schedules = venue.schedule ? [{ title: "Bassängschema", url: new URL(venue.schedule, venue.url).href }] : [];
  for (const text of visitorInfoLines($)) {
    const closed = text.match(/^(?:Från )?(\p{L}+) (\d{1,2} \p{L}+) t o m\. (\p{L}+) (\d{1,2} \p{L}+) är (.+)$/iu);
    if (!closed) continue;
    const [, firstDay, firstDate, lastDay, lastDate, description] = closed;
    const relaxClosed = /^Relaxbadet stängt\.$/iu.test(description);
    const shortHallClosed = /^25M-hallen \([^)]*\) stängd för genomförandet av tävlingen [^.]+\. Endast motionssimning i 50M-bassängen\b/iu.test(description);
    if (!relaxClosed && !shortHallClosed) continue;
    const from = dateOf(firstDate, today, year);
    const to = dateOf(lastDate, today, year);
    if (!from || !to || to < today || to < from || weekdays[weekday(from)] !== firstDay.toLowerCase()
      || weekdays[weekday(to)] !== lastDay.toLowerCase()) continue;
    notices.push({ from, to, text, url: source.url });
    if (!shortHallClosed || to > addDays(from, 30)) continue;
    const windows = [];
    for (let date = from; date <= to; date = addDays(date, 1)) {
      windows.push({ date, start: 0, end: 1440, publicLanes: 0, activities: [] });
    }
    schedules.push({ title: "25-metershallen stängd", ...source, length: 25, from, to, windows });
  }
  return { hours, exceptions, notices, schedules };
}

function valhallaWarmPeriod(label, today) {
  const range = label.match(/^Ändrade öppettider för (?:familjebad|remissbad)\s+v\.?\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\s*\(([^()]+?)\s*[-–]\s*([^()]+?)\)$/iu);
  if (!range) throw new Error("Unrecognized Varmbadet holiday period: " + label);
  const [, startWeek, endWeek, start, end] = range;
  const weeks = [Number(startWeek), Number(endWeek)];
  if (weeks.some(week => week < 1 || week > 53)) throw new Error("Invalid Varmbadet holiday weeks");
  const year = Number(today.slice(0, 4));
  // The source omits the year. Require both printed dates to agree with their ISO weeks.
  for (const candidate of [year - 1, year]) {
    const endYear = candidate + Number(weeks[1] < weeks[0]);
    const from = dateOf(start, today, candidate);
    const to = dateOf(end, today, endYear);
    if (!from || !to || to < today || to < from || from > addDays(today, 180) || to > addDays(from, 90)) continue;
    const matchingWeek = (date, weekYear, week) =>
      addDays(date, -weekday(date)) === isoWeekStart(weekYear, week);
    if (matchingWeek(from, candidate, weeks[0]) && matchingWeek(to, endYear, weeks[1])) return { from, to };
  }
}

function parseValhallaWarmHours($, venue, source, today, referral) {
  const first = $("main .rich-text p").first();
  const rows = lines($, first.add(first.nextUntil("h1,h2,h3", "p")));
  const regular = rows.findIndex(row => /^Ordinarie öppettider$/iu.test(row));
  const title = referral ? "Bassängträning i varmbadet" : "Familjebad i varmbadet";
  const eligibility = referral
    ? /fysisk aktivitet på recept \(FaR\) eller ett badintyg från legitimerad vårdpersonal\b/iu.test(normal($("main .article-page__preamble").text()))
    : /minst en vuxen\b.*max tre barn\b.*under sju år\b/iu.test(rows.slice(0, regular).join(" "));
  if (!heading($, "^" + title + "$").length || regular < 0 || !eligibility) {
    throw new Error("Missing Varmbadet opening hours or eligibility rule");
  }
  const changedHours = referral ? /^Ändrade öppettider för remissbad\b/iu : /^Ändrade öppettider för familjebad\b/iu;
  const different = rows.findIndex(row => changedHours.test(row));
  const dated = rows.findIndex(row => /^Dagar med ändrade öppettider$/iu.test(row));
  const readWeek = block => {
    if (!/^Bassängtid en halvtimme därefter\.$/iu.test(block.at(-1) ?? "")) {
      throw new Error("Missing Varmbadet pool closing time");
    }
    const week = weekdays.map(() => []);
    for (const row of block.slice(0, -1)) {
      const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
      const intervals = clockRanges(row);
      if (day < 0 || intervals === null) throw new Error("Unrecognized Varmbadet hours: " + row);
      week[day].push(...intervals);
    }
    if (!week.some(day => day.length)) throw new Error("Missing Varmbadet sessions");
    return week;
  };
  const admissionWeek = readWeek(rows.slice(regular + 1, different >= 0 ? different : dated >= 0 ? dated : undefined));
  const poolTime = intervals => intervals.map(interval => ({ ...interval, end: Math.min(1440, interval.end + 30) }));
  const swim = makeGroup({ label: referral ? "Remissbad" : title, kind: "swim", poolLength: venue.pools[0].length },
    admissionWeek.map(poolTime), source);
  if (!referral) swim.notes.push("Familjebad för en vuxen med ett till tre barn under sju år.");
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, admissionWeek, source);
  const exceptions = [];
  if (different >= 0) {
    const week = readWeek(rows.slice(different + 1, dated >= 0 ? dated : undefined));
    const period = valhallaWarmPeriod(rows[different], today);
    if (period) {
      const { from, to } = period;
      for (const { label, kind } of [swim, entry]) exceptions.push({ from, to, label, kind, intervals: [] });
      for (let date = from; date <= to; date = addDays(date, 1)) {
        const intervals = week[weekday(date)];
        if (!intervals.length) continue;
        addOverride(exceptions, swim, date, poolTime(intervals));
        addOverride(exceptions, entry, date, intervals);
      }
    }
  }
  if (dated >= 0) for (const row of rows.slice(dated + 1)) {
    const date = dateOf(row, today);
    const day = row.match(weekdayStart)?.[0].toLowerCase();
    const intervals = clockRanges(row);
    if (!date || !day || intervals === null) throw new Error("Unrecognized Varmbadet exception: " + row);
    if (date < today || weekdays[weekday(date)] !== day) continue;
    addOverride(exceptions, swim, date, poolTime(intervals));
    addOverride(exceptions, entry, date, intervals);
  }
  return { hours: [swim, entry], exceptions };
}

function parseValhallaFamily($, venue, source, today) {
  return parseValhallaWarmHours($, venue, source, today, false);
}

function parseValhallaReferral($, venue, source, today) {
  const { hours: [swim, entry], exceptions } = parseValhallaWarmHours($, venue, source, today, true);
  const calendar = { exceptions, holidays: [] };
  const to = exceptions.reduce((latest, exception) => latest < exception.to ? exception.to : latest, addDays(today, 13));
  const windows = [];
  const activities = [[entry, "Insläpp med FaR eller badintyg"], [swim, "Bassängtid med FaR eller badintyg"]];
  for (let date = today; date <= to; date = addDays(date, 1)) {
    for (const [group, activity] of activities) {
      for (const { start, end } of hoursFor(calendar, group, date) ?? []) {
        windows.push({ date, start, end, publicLanes: null, activities: [activity] });
      }
    }
  }
  return { title: "Remissbad i varmbadet", ...source, from: today, to, windows };
}

function parseVaggerydWeek($, _venue, source, today) {
  const table = $("main caption").filter((_, node) => /^Ordinarie öppettider$/iu.test(normal($(node).text()))).first().parent("table");
  const rule = lines($, $("main p")).find(line => /får du vara kvar i bassängen i \d+ minuter/iu.test(line));
  const afterEntry = Number(rule?.match(/bassängen i (\d+) minuter/iu)?.[1]);
  if (!table.length || !Number.isInteger(afterEntry)) throw new Error("Missing Vaggeryd swim timetable or checkout rule");

  const entryWeek = Array.from({ length: 7 }, () => []);
  const seasonal = [];
  let weekday = -1;
  for (const [label, text] of tableRows($, table).slice(1)) {
    const newDay = weekdays.indexOf(label.toLowerCase());
    if (newDay >= 0) weekday = newDay;
    if (!text?.trim()) continue;
    const intervals = clockRanges(text);
    if (weekday < 0 || !intervals) throw new Error("Unrecognized Vaggeryd opening hours: " + label + " " + text);
    const weeks = [...label.matchAll(/\bvecka\s+(\d{1,2})\s*[-–]\s*(\d{1,2})/giu)].map(([, from, to]) => [Number(from), Number(to)]);
    if (/\bvecka\b/iu.test(label) && !weeks.length) throw new Error("Unrecognized Vaggeryd seasonal weeks: " + label);
    if (weeks.length) seasonal.push({ weekday, weeks, intervals });
    else entryWeek[weekday].push(...intervals);
  }
  if (!entryWeek.some(day => day.length)) throw new Error("No public swim sessions found for Vaggeryd");
  const swimming = intervals => combineSwimWindows(intervals).map(window => ({ ...window, end: Math.min(1440, window.end + afterEntry) }));
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, entryWeek.map(swimming), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek.map(combineSwimWindows), source);
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  for (const { weekday, weeks, intervals } of seasonal) {
    for (const candidate of [year, year + 1]) {
      for (const [from, to] of weeks) {
        if (from < 1 || to > 53 || from > to) throw new Error("Invalid Vaggeryd seasonal weeks");
        for (let week = from; week <= to; week++) {
          const date = addDays(isoWeekStart(candidate, week), weekday);
          const admissions = [...entry.week[weekday], ...intervals];
          addOverride(exceptions, entry, date, combineSwimWindows(admissions));
          addOverride(exceptions, swim, date, swimming(admissions));
        }
      }
    }
  }
  return { hours: [swim, entry], exceptions };
}

function parseGullmarsborgHours($, venue, source, today) {
  const definitions = [
    { match: /^Kassa(?:\/entré)?$/iu, label: "Kassa", kind: "entry" },
    { match: /^(?:Simhall\b(?!\s+stängd)|Lek\b)/iu, label: "Simhall", kind: "swim", poolLength: 25 },
    { match: /^(?:Morgon|Kvälls|Motions)sim\b/iu, label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { match: /^(?:Gym(?:met)?|Simhall\s*&\s*gym)\b/iu, label: "Gym", kind: "gym" },
  ];
  const regularHeading = heading($, "^Ordinarie öppettider$").closest(".sv-text-portlet");
  const regular = regularHeading.next(".sv-vertical");
  if (!regular.length) throw new Error("Missing Gullmarsborg ordinary timetable");
  const weeks = definitions.map(() => emptyWeek());
  const dayLabels = label => label.toLowerCase().split(/\s*(?:,|&|\boch\b)\s*/u)
    .map(day => weekdays.indexOf(day.replace(/ar$/u, "")));
  const values = rows => definitions.map(spec => rows.filter(([label]) => spec.match.test(label)).flatMap(([, time]) => {
    const intervals = clockRanges(time ?? "");
    if (!intervals) throw new Error("Unrecognized Gullmarsborg opening hours: " + time);
    return intervals;
  }));
  for (const table of regular.find("table").toArray()) {
    const rows = tableRows($, table);
    const header = rows[0]?.[0];
    const nearby = $(table).closest(".sv-text-portlet").prevAll(".sv-text-portlet").find("h2,h3").first().text();
    const [day] = dayLabels(rows[0]?.[1] ? nearby : header ?? "");
    if (day < 0 || weeks[0][day] !== null) throw new Error("Unrecognized Gullmarsborg weekly timetable day");
    values(rows).forEach((intervals, index) => { weeks[index][day] = intervals; });
  }
  if (weeks.some(week => week.some(day => day === null)) || weeks[0].some(day => !day.length)) {
    throw new Error("Incomplete Gullmarsborg weekly timetable");
  }
  const paragraphs = lines($, $("p"));
  const validFrom = dateOf(paragraphs.find(row => /^Tiderna gäller från/iu.test(row)) ?? "", today);
  const hours = definitions.map((spec, index) => ({
    ...makeGroup(spec, weeks[index], source), ...(validFrom ? { validFrom } : {}),
  }));

  const special = heading($, "^Avvikande öppettider").closest(".sv-text-portlet").parent();
  const publishedWeek = normal(special.find("h3").text()).match(/\bvecka (\d{1,2}) (20\d{2})\b/iu);
  const monday = publishedWeek && isoWeekStart(Number(publishedWeek[2]), Number(publishedWeek[1]));
  const exceptions = [];
  for (const table of special.find("table").toArray()) {
    const rows = tableRows($, table);
    const label = rows[0]?.[0] ?? "";
    const statedDate = dateOf(label, today);
    const dates = statedDate && !monday ? [statedDate] : monday
      ? dayLabels(label).filter(day => day >= 0).map(day => addDays(monday, day)) : [];
    for (const date of dates) {
      values(rows.slice(1)).forEach((intervals, index) => addOverride(exceptions, hours[index], date, intervals));
    }
  }
  const proposal = paragraphs.map(row => row.match(/^Omgång 2 \(([^)]*\b20\d{2})\)/iu)).find(Boolean);
  const visit = proposal ? {
    ...venue.visit,
    notes: [...venue.visit.notes, "Renovering planeras under " + proposal[1].replace(/\s*-\s*/u, "–") + "."],
  } : venue.visit;
  return { hours, exceptions, visit };
}

function parsePoolScheduleTable($, venue, source) {
  const table = $("main table").filter((_, node) => {
    const header = tableRows($, node)[0] ?? [];
    return header[0] === "Dag" && venue.groups.every(spec => header.some(label => new RegExp(spec.column, "iu").test(label)));
  }).first();
  if (!table.length) throw new Error("Missing public pool timetable");
  const header = tableRows($, table)[0];
  const hours = venue.groups.map(spec => {
    const column = header.findIndex(label => new RegExp(spec.column, "iu").test(label));
    const week = emptyWeek();
    table.find("tbody tr").each((_, row) => {
      const cells = $(row).children("th,td");
      const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
      if (day < 0) return;
      const written = lines($, cells.eq(column));
      const schedule = (spec.firstLineOnly ? written.slice(0, 1) : written).filter(line =>
        !/^(?:skolsim|simskola|vattenträning|bokning|omklädningsrum|\*)/iu.test(line));
      const windows = schedule.map(line => clockRanges(fullClock(line)));
      if (schedule.length && windows.every(value => value !== null)) week[day] = windows.flat();
    });
    return makeGroup(spec, week.map((day, index) => day ?? (venue.closedDays?.includes(index) ? [] : null)), source);
  });
  const holidays = venue.closesPublicHolidays && /stängt på helgdagar/iu.test($("main").text())
    ? publicHolidays.map(name => ({ name, kind: "closed" })) : [];
  return { hours, holidays };
}

function parseRimnersbadet($, _venue, source, today) {
  if (!heading($, "^Ordinarie öppettider$").length) throw new Error("Missing Rimnersbadet ordinary hours");
  const special = heading($, "^Avvikande öppettider$").closest(".sv-text-portlet").next(".sv-collapsible-content");
  const notes = lines($, special.find("p,li"));
  const publishedYear = Number(notes.find(row => /följande dagar 20\d{2}/iu.test(row))?.match(/20\d{2}/u)?.[0]);
  if (!publishedYear || !special.length) throw new Error("Missing Rimnersbadet holiday timetable");
  const definitions = [
    { match: /^50-metersbassäng/iu, label: "Delfinen", kind: "swim", poolKind: "lap", poolLength: 50 },
    { match: /^Vattenvanebassäng/iu, label: "Sälen", kind: "swim", poolKind: "teaching" },
    { match: /^Familjebassäng/iu, label: "Krabban", kind: "swim", poolKind: "leisure" },
  ];
  const shortLanes = weekdays.map(() => []);
  const adultNotes = [];
  const entryWeek = emptyWeek();
  const poolWeeks = definitions.map(() => emptyWeek());
  const teachingOverrides = [];
  for (const header of $("main h3").toArray()) {
    const day = weekdays.indexOf(normal($(header).text()).toLowerCase());
    if (day < 0) continue;
    const rows = lines($, $(header).nextUntil("h3"));
    definitions.forEach(({ match }, index) => {
      const position = rows.findIndex(text => match.test(text));
      if (position < 0) return;
      const row = rows[position];
      if (index !== 1) {
        poolWeeks[index][day] = clockRanges(row);
        return;
      }
      const continuation = rows[position + 1];
      const teaching = /^\(vecka\s+/iu.test(continuation ?? "") ? row + " " + continuation : row;
      const specialWeek = teaching.match(/\s*\(vecka\s+(\d{1,2})\s+([^()]*)\)\.?$/iu);
      const ordinary = specialWeek ? teaching.slice(0, specialWeek.index) : teaching;
      poolWeeks[index][day] = /:\s*Stängt\b/iu.test(ordinary) ? [] : clockRanges(ordinary.replace(/\.$/u, ""));
      if (specialWeek) {
        const week = Number(specialWeek[1]);
        const monday = isoWeekStart(publishedYear, week);
        const intervals = clockRanges(specialWeek[2]);
        if (week < 1 || monday >= isoWeekStart(publishedYear + 1, 1) || intervals === null) {
          throw new Error("Invalid Rimnersbadet teaching-pool override for " + normal($(header).text()));
        }
        teachingOverrides.push({ date: addDays(monday, day), intervals });
      }
    });
    const admission = rows.find(row => /^Sista insläpp/iu.test(row))?.match(/(\d+) minuter innan/iu);
    if (admission && poolWeeks[0][day]) {
      entryWeek[day] = poolWeeks[0][day].map(({ start, end }) => ({ start, end: end - Number(admission[1]) }))
        .filter(interval => interval.end > interval.start);
    }
    const short = rows.find(row => /endast 25-metersbanor/iu.test(row))?.replace(/\s+(?:och|till)\s+/iu, "–");
    shortLanes[day] = short ? clockRanges(short) ?? [] : [];
    adultNotes.push(...rows.filter(row => /sista fredagen varje månad/iu.test(row)));
  }
  const hours = definitions.map((spec, index) => makeGroup(spec, poolWeeks[index], source));
  if ([...poolWeeks, entryWeek].some(week => week.some(day => day === null))) throw new Error("Incomplete Rimnersbadet weekly timetable");
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source);
  hours.push(entry);
  if (shortLanes.some(day => day.length)) {
    hours[0].week = poolWeeks[0].map((intervals, day) => shortLanes[day].reduce((remaining, short) => remaining.flatMap(interval => [
      { ...interval, end: Math.min(short.start, interval.end) },
      { ...interval, start: Math.max(short.end, interval.start) },
    ].filter(value => value.end > value.start)), intervals));
    hours.push(makeGroup({ label: "Delfinen, endast 25-metersbanor", kind: "swim", poolKind: "lap", poolLength: 25 }, shortLanes, source));
  }
  const exceptions = [];
  for (const { date, intervals } of teachingOverrides) addOverride(exceptions, hours[1], date, intervals);
  const regular = (group, day) => group.week[(new Date(day).getUTCDay() + 6) % 7] ?? [];
  const adultWindow = adultNotes[0]?.match(/(\d{1,2})[.:](\d{2})\s+och\s+(\d{1,2})[.:](\d{2})/iu);
  const year = Number(today.slice(0, 4));
  if (adultWindow) {
    const start = minutes(adultWindow[1], adultWindow[2]), end = minutes(adultWindow[3], adultWindow[4]);
    for (let month = 1; month <= 13; month++) {
      const last = new Date(Date.UTC(year, month, 0));
      const friday = addDays(last.toISOString().slice(0, 10), -((last.getUTCDay() + 2) % 7));
      for (const group of hours.filter(group => group.kind === "swim")) {
        addOverride(exceptions, group, friday, regular(group, friday).flatMap(interval => [
          { ...interval, end: Math.min(start, interval.end) },
          { start: Math.max(start, interval.start), end: Math.min(end, interval.end), restricted: true, note: "Endast för vuxna" },
          { ...interval, start: Math.max(end, interval.start) },
        ].filter(value => value.end > value.start)));
      }
    }
  }
  for (const note of notes) {
    const name = note.toLowerCase();
    const nextYear = name === "nyårsdagen" && notes.findIndex(row => /^nyårsafton$/iu.test(row)) >= 0
      && notes.findIndex(row => /^nyårsafton$/iu.test(row)) < notes.indexOf(note);
    const holidays = holidayDates(publishedYear + Number(nextYear));
    if (Object.hasOwn(holidays, name)) {
      exceptions.push({ from: holidays[name], to: holidays[name], intervals: [] });
      continue;
    }
    const range = note.match(/^(\d{1,2})( \p{L}+)?\s*[-–]\s*(\d{1,2} \p{L}+)$/u);
    if (range) {
      const from = dateOf(range[1] + (range[2] ?? " " + range[3].split(" ")[1]), today, publishedYear);
      const to = dateOf(range[3], today, publishedYear);
      if (!from || !to || from > to) throw new Error("Invalid Rimnersbadet closure dates");
      exceptions.push({ from, to, intervals: [] });
    }
    const early = note.match(/^(\d{1,2} \p{L}+) öppet till (\d{1,2})[.:](\d{2})$/iu);
    if (early) {
      const date = dateOf(early[1], today, publishedYear);
      const end = minutes(early[2], early[3]);
      for (const group of hours) {
        const day = (new Date(date).getUTCDay() + 6) % 7;
        const lead = group === entry ? (poolWeeks[0][day].at(-1)?.end ?? 0) - (entry.week[day].at(-1)?.end ?? 0) : 0;
        exceptions.push({ from: date, to: date, kind: group.kind, label: group.label, cap: end - lead });
      }
    }
  }
  return { hours, exceptions };
}

function parseLandbadet($, _venue, source, today, municipalSource) {
  const rows = lines($, $("p"));
  const season = rows.map(row => row.match(
    /öppnar för säsongen (20\d{2}) den (\d{1,2} \p{L}+) (\d{1,2}[.:]\d{2}) och håller sedan öppet tom (\d{1,2} \p{L}+)/iu)).find(Boolean);
  if (!season) throw new Error("No opening and closing dates published for Landbadet");
  const year = Number(season[1]);
  const from = dateOf(season[2], today, year), to = dateOf(season[4], today, year);
  if (!from || !to || from > to) throw new Error("Invalid Landbadet season dates");
  const recess = today >= year + "-01-01" && today < from ? [year + "-01-01", addDays(from, -1)]
    : today > to && today <= year + "-12-31" ? [addDays(to, 1), year + "-12-31"] : undefined;
  const closure = recess && { from: recess[0], to: recess[1], text: "Stängt för säsongen", url: source.url };
  const regular = municipalSource && lines(municipalSource, municipalSource("li"))
    .find(row => /^Ordinarie öppettider: Måndag[–-]Söndag/iu.test(row));
  const typical = regular && clockRanges(regular.replace(/\.$/u, ""));
  if (!typical) {
    // The operator's dates establish the off-season without needing the municipality's regular hours.
    if (closure) return { closure };
    throw new Error("Incomplete Landbadet season timetable");
  }
  const group = makeGroup({ label: "Bassängbad", kind: "swim", poolLength: 50 }, weekdays.map(() => typical), source);
  group.validFrom = from;
  group.validTo = to;
  const exceptions = [];
  const [hour, minute] = season[3].split(/[.:]/u);
  addOverride(exceptions, group, from, typical.map(interval => ({ ...interval, start: minutes(hour, minute) }))
    .filter(interval => interval.end > interval.start));
  $("p").each((_, node) => {
    const [label, ...special] = lines($, node);
    const week = label?.match(/^Vecka (\d{1,2})$/iu)?.[1];
    if (!week || !special.length) return;
    const monday = isoWeekStart(year, Number(week));
    const times = parseWeek(special.map(row => row.replace(/(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1:00–$2:00")));
    for (const [day, intervals] of times.entries()) {
      const date = addDays(monday, day);
      if (date >= from && date <= to) addOverride(exceptions, group, date, intervals);
    }
  });
  if (rows.some(row => /midsommarafton och midsommardagen har vi stängt/iu.test(row))) {
    for (const day of ["midsommarafton", "midsommardagen"]) addOverride(exceptions, group, holidayDates(year)[day], []);
  }
  return { hours: [group], exceptions, closure };
}

function parseHafstenPool($, _venue, source, today) {
  const panel = heading($, "^Poolområdet$").parent();
  if (!panel.length) throw new Error("Missing Hafsten pool hours");
  const rows = lines($, panel.find("p,li"));
  const reopening = rows.find(row => /poolområdet öppnar igen/iu.test(row));
  const date = reopening && dateOf(reopening, today);
  if (date && today < date) return { closure: { to: addDays(date, -1), text: reopening, url: source.url } };
  const week = parseWeek(rows.map(row => row.replace(/^Alla dagar\s+/iu, "Måndag–söndag ")));
  return { hours: [makeGroup({ label: "Poolområdet", kind: "swim", poolKind: "leisure" }, week, source)] };
}

function parseLundbyMjolbyTables($, _venue, source, today) {
  const tables = $("main table");
  const caption = table => normal($(table).find("caption").text());
  const regular = tables.filter((_, table) => /^Öppettider för reception och bassänger$/iu.test(caption(table))).first();
  const lapWeek = emptyWeek(), leisureWeek = emptyWeek();
  for (const row of regular.find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    const [opening = "", ...notes] = lines($, cells.eq(1));
    const windows = clockRanges(fullClock(opening.replaceAll("*", "")));
    if (windows === null) throw new Error("Unrecognized Mjölby hours for " + weekdays[day]);
    lapWeek[day] = windows;
    const lapOnly = notes.find(note => /bara motionssim/iu.test(note));
    const restricted = lapOnly ? clockRanges(fullClock(lapOnly)) : [];
    if (restricted === null) throw new Error("Unrecognized Mjölby lap-only hours for " + weekdays[day]);
    leisureWeek[day] = restricted.reduce((available, slot) => available.flatMap(window => {
      if (slot.end <= window.start || slot.start >= window.end) return [window];
      return [{ start: window.start, end: slot.start }, { start: slot.end, end: window.end }]
        .filter(interval => interval.end > interval.start);
    }), windows);
  }
  const laps = makeGroup({ label: "25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source);
  const leisure = makeGroup({ label: "Äventyrsbad", kind: "swim", poolKind: "leisure" }, leisureWeek, source);
  const hours = [laps, leisure];
  const holidays = tables.filter((_, table) => /under helgdagar/iu.test(caption(table))).first();
  const years = caption(holidays).match(/20\d{2}/gu);
  if (holidays.length && !years) throw new Error("Missing published Mjölby holiday year");
  const exceptions = [];
  if (years) for (const [label, value] of tableRows($, holidays).slice(1)) {
    const month = label.match(/\d{1,2}\s+(\p{L}+)/u)?.[1]?.toLowerCase().slice(0, 3);
    const monthIndex = months.indexOf(month);
    const year = Number(monthIndex < 7 ? years.at(-1) : years[0]);
    const date = dateOf(label, today, year);
    const intervals = clockRanges(fullClock(value ?? ""));
    if (!date || intervals === null || monthIndex < 0) throw new Error("Unrecognized Mjölby holiday hours: " + label);
    if (!date.startsWith(year + "-") || date < today) continue;
    for (const group of hours) addOverride(exceptions, group, date, intervals);
  }
  return { hours, exceptions };
}

function parseEmmabodaHours($, _venue, source) {
  const closure = lines($, $("p,h2,h3")).find(row =>
    /^(?:badet|simhallen|badverksamheten)\s+(?:är\s+|håller\s+)?(?:fortsatt\s+)?(?:tillfälligt\s+)?stäng[dt](?:\s+tills vidare)?[.!]?$/iu.test(row));
  if (closure) return { closure: { text: closure, url: source.url } };

  const table = $("table").filter((_, node) =>
    $(node).find("th").toArray().some(cell => /^Bad(?:,|$)/iu.test(normal($(cell).text())))).first();
  const [headers, ...rows] = tableRows($, table);
  if (!headers) throw new Error("Missing Emmaboda swim timetable");
  const group = (title, kind, pattern) => {
    const column = headers.findIndex(label => pattern.test(label));
    if (column < 0) return null;
    const week = emptyWeek();
    for (const row of rows) {
      const day = weekdays.indexOf(row[0]?.toLowerCase());
      if (day >= 0) week[day] = clockRanges(row[column] ?? "");
    }
    return makeGroup({ label: title, kind }, week, source);
  };
  const swim = group("Simhall", "swim", /^Bad(?:,|$)/iu);
  if (swim.week.every(day => day?.length === 0)) return { closure: { text: "Badet är stängt.", url: source.url } };
  return { hours: [swim, group("Reception", "entry", /^Reception\b/iu), group("Gym", "gym", /^Gym\b/iu)].filter(Boolean) };
}

function parseWeekdayAdmission($, venue, source, today) {
  const paragraph = $("p").toArray().map(node => normal($(node).text())).find(text =>
    /motionssim för privatpersoner mellan klockan .* på vardagar/iu.test(text));
  const hoursText = paragraph?.match(/mellan klockan (.+?) på vardagar/iu)?.[1];
  const cutoff = paragraph?.match(/Receptionen stänger klockan (\d{1,2})[.:](\d{2})/iu);
  const intervals = hoursText && clockRanges(hoursText);
  if (intervals?.length !== 1 || !cutoff) throw new Error("Missing weekday public swimming or last admission");
  const [window] = intervals;
  const end = minutes(cutoff[1], cutoff[2]);
  if (!(window.start < end && end <= window.end)) throw new Error("Invalid public swimming cutoff");
  const week = span => weekdays.map((_, day) => day < 5 ? [span] : []);
  const divingClosure = lines($, $(".af-importantMsg h2")).find(text => /^Hoppbassängen avstängd tills vidare$/iu.test(text));
  const swim = makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap" }, week(window), source);
  const hours = [swim,
    makeGroup({ label: "Insläpp", kind: "entry" }, week({ start: window.start, end }), source),
  ];
  const notices = divingClosure ? [{ text: divingClosure, ongoing: true, url: source.url }] : [];
  const publicSwim = visitorInfoLines($).find(text =>
    /^På Simhallsbadet kan du som privatperson motionssimma\b[^.]*\bvarje helgfri vardag\b/iu.test(text));
  const holidays = publicSwim ? publicHolidays.map(name => ({ name, kind: "closed" })) : [];
  const pools = (venue.pools ?? []).filter(pool => pool.kind === "lap" && pool.length);
  if (pools.length !== 1 || !publicSwim || !/ På badet finns två banor tillgängliga att simma i\.$/iu.test(publicSwim)) {
    return { hours, holidays, notices };
  }
  const to = addDays(today, 6);
  const dates = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  const windows = clipLaneWindowsToPublicHours({ holidays, exceptions: [] }, swim, dates.map(date => ({
    date, ...window, publicLanes: 2, activities: [],
  })));
  const schedules = [{ title: "Motionssim och banor", url: source.url, from: today, to, length: pools[0].length,
    checkedAt: source.checkedAt, windows }];
  return { hours, holidays, notices, schedules };
}

function parseNoraHours($, _venue, source, today) {
  const page = $("article");
  const title = page.find("p").filter((_, node) => /^Ordinarie öppettider$/iu.test(normal($(node).text()))).first();
  const week = weekdays.map(() => []);
  const rows = lines($, title.next("p"));
  if (rows.length < 6) throw new Error("Missing Nora public swimming timetable");
  for (const row of rows) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const matches = [...row.matchAll(/(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?\s*,?\s*([^,]*)/gu)];
    if (!matches.length) throw new Error("Missing Nora opening windows for " + row);
    week[day] = matches.map(([, startHour, startMinute, endHour, endMinute, activity]) => {
      const start = minutes(startHour, startMinute), end = minutes(endHour, endMinute);
      if (!(start < end && end <= 1440)) throw new Error("Invalid Nora swimming interval");
      const note = /^motionssim/iu.test(activity) ? "Motionssim från 16 år" : /^pensionärsbad/iu.test(activity) ? "Pensionärsbad" : "";
      return { start, end, ...(note && { note, restricted: true }) };
    });
  }
  const group = makeGroup({ label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source);
  const text = lines($, page.find("h1,p")).join(" ");
  const summer = text.match(/Sommarstängt vecka (\d{1,2})\s*[-–]\s*(\d{1,2})/iu);
  const saturdayClosed = /stängd lördagar i juni, juli och augusti/iu.test(text);
  const cap = text.match(/Dag före helgdag stänger simhallen (\d{1,2})[.:](\d{2})/iu);
  const holidays = /helgdagar stängt/iu.test(text) ? publicHolidays.map(name => ({ name, kind: "closed" })) : [];
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  for (const value of [year, year + 1]) {
    if (summer) {
      const from = isoWeekStart(value, Number(summer[1]));
      const to = addDays(isoWeekStart(value, Number(summer[2])), 6);
      if (today <= to) exceptions.push({ from, to, intervals: [] });
    }
    if (saturdayClosed) for (let date = value + "-06-01"; date <= value + "-08-31"; date = addDays(date, 1)) {
      if (date >= today && new Date(date).getUTCDay() === 6) addOverride(exceptions, group, date, []);
    }
    if (cap) {
      const calendar = holidayDates(value);
      for (const name of publicHolidays) {
        const date = addDays(calendar[name], -1);
        if (date >= today) exceptions.push({ from: date, to: date, cap: minutes(cap[1], cap[2]) });
      }
    }
  }
  const holidayStart = text.match(/Öppet från (\d{1,2})[.:](\d{2}) tisdag-fredag höstlov/iu);
  if (holidayStart) group.notes.push("Öppet från " + holidayStart[1] + "." + holidayStart[2] + " tisdag–fredag under skollov.");
  return { hours: [group], holidays, exceptions };
}

function noraSchoolHolidays(html, today, hours) {
  const $ = load(html);
  const school = lines($, $("article").find("h3,p"));
  const start = hours[0].notes.join(" ").match(/Öppet från (\d{1,2})[.:](\d{2})/iu);
  if (!start) return { exceptions: [], notices: [] };
  if (!school.some(row => /^(?:Höst|Sport|Påsk|Jul)lov/iu.test(row))) throw new Error("Missing Nora school holiday timetable");
  const exceptions = [];
  let year = Number(today.slice(0, 4));
  const open = minutes(start[1], start[2]);
  for (const row of school) {
    const periodYear = row.match(/^(?:Höst|Vår)terminen (20\d{2})$/iu);
    if (periodYear) year = Number(periodYear[1]);
    const week = row.match(/^(?:Höst|Sport|Påsk)lov:? vecka (\d{1,2})/iu);
    const christmas = row.match(/^Jullov:.*?(\d{1,2} december).*?(\d{1,2} januari)(?: (20\d{2}))?/iu);
    const from = week ? isoWeekStart(year, Number(week[1])) : christmas && dateOf(christmas[1], today, year);
    const to = week ? addDays(from, 4) : christmas && dateOf(christmas[2], today, Number(christmas[3]) || year + 1);
    if (!from || !to) continue;
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const day = new Date(date).getUTCDay();
      const holiday = holidayDates(Number(date.slice(0, 4)));
      if (date < today || day < 2 || day > 5 || publicHolidays.some(name => holiday[name] === date)) continue;
      const intervals = hours[0].week[day - 1].map(interval => ({ ...interval }));
      const session = intervals.find(interval => !interval.restricted && interval.start >= open);
      if (session) {
        session.start = open;
        addOverride(exceptions, hours[0], date, intervals);
      }
    }
  }
  return { exceptions, notices: [] };
}

function parseEnergikallan($, _venue, source, today) {
  const tables = $("main table");
  const rows = tableRows($, tables.first());
  const specs = [
    { column: /^Bad och relax$/iu, label: "Bassänger", kind: "swim" },
    { column: /^Gym$/iu, label: "Gym", kind: "gym" },
  ];
  const hours = specs.map(spec => {
    const row = rows.find(([title]) => spec.column.test(title));
    if (!row || row.length !== 3) throw new Error("Missing Energikällan timetable for " + spec.label);
    return makeGroup(spec, weekdays.map((_, day) => clockRanges(row[day > 4 ? 2 : 1])), source);
  });
  const holidayTitle = heading($, "^Julens öppettider 20");
  const holidayTable = holidayTitle.closest(".sv-text-portlet").find("table").first();
  const year = Number(holidayTitle.text().match(/20\d{2}/u)?.[0]);
  const lead = normal($("main").text()).match(/Bassänger och relax stänger (\d+) minuter före receptionen/iu);
  if (year && !lead) throw new Error("Missing Energikällan holiday pool cutoff");
  const exceptions = [];
  for (const [label, raw] of tableRows($, holidayTable).slice(1)) {
    const dates = label.match(/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s+(dec\p{L}*|jan\p{L}*)$/iu);
    if (!dates || !year) continue;
    const [, first, last = first, month] = dates;
    const holidayYear = year + Number(/^jan/iu.test(month));
    const from = dateOf(first + " " + month, today, holidayYear), to = dateOf(last + " " + month, today, holidayYear);
    const intervals = clockRanges(raw ?? "");
    if (from && to && intervals && to >= today) {
      exceptions.push({ from, to, kind: "swim", label: hours[0].label,
        intervals: intervals.map(({ start, end }) => ({ start, end: end - Number(lead[1]) })).filter(window => window.start < window.end) });
    }
  }
  const irregular = heading($, "^Avvikande öppettider$").closest(".sv-text-portlet").find("table").first();
  for (const [activity, label, raw] of tableRows($, irregular).slice(1)) {
    const weekday = label.match(weekdayStart)?.[0].toLowerCase();
    const date = dateOf(label, today, year || undefined);
    if (!date || date < today || !/^bad/iu.test(activity) ||
      weekday && weekdays[(new Date(date).getUTCDay() + 6) % 7] !== weekday) continue;
    const intervals = clockRanges(raw ?? "");
    if (intervals) addOverride(exceptions, hours[0], date, intervals.map(({ start, end }) =>
      ({ start, end: end - (/reception/iu.test(activity) ? Number(lead?.[1] ?? 0) : 0) })).filter(window => window.start < window.end));
  }
  return { hours, exceptions };
}

function parseBergslagenOutdoor($, venue, source, today) {
  const text = lines($, $("article,.item-page,.box__content")).join(" ");
  if (!new RegExp(venue.requiredText, "iu").test(text)) throw new Error("Missing published hours notice for " + venue.name);
  const season = text.match(/(?:säsong(?:en)? |[öÖ]ppettider badet )(20\d{2})\s*:?\s*(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)/iu);
  const hours = makeGroup({ label: "Utomhusbad", kind: "swim" }, emptyWeek(), source);
  const daily = text.match(/(?:Måndag till Söndag|Öppettider:\s*Alla dagar(?: kl\.?)?)\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  if (season && daily) {
    const year = Number(season[1]);
    const from = dateOf(season[2], today, year), to = dateOf(season[3], today, year);
    return publishedSummer([{ from, to, week: weekdays.map(() => clockRanges(daily[1])) }], year, today, source);
  }
  const year = Number(today.slice(0, 4));
  const winter = today >= year + "-10-01" ? year : today <= year + "-04-30" ? year - 1 : undefined;
  const closure = winter && { from: winter + "-10-01", to: winter + 1 + "-04-30", text: "Stängt för säsongen", url: source.url };
  return { hours: [hours], closure };
}

function parseTollstorpsHours($, _venue, source, today) {
  const texts = lines($, $("main li"));
  const admissionLead = Number(texts.join(" ").match(/Kassan stänger (\d+) minuter före/iu)?.[1]);
  const swimLead = Number(texts.join(" ").match(/stiga upp ur bassängen (\d+) minuter innan/iu)?.[1]);
  const family = texts.find(text => /^Familjebad: Fredagar efter/iu.test(text))?.match(/efter (\d{1,2})[.:](\d{2})/iu);
  if (!admissionLead || !swimLead || !family) throw new Error("Missing Töllstorpshallen swim and entry rules");
  const familyStart = minutes(family[1], family[2]);
  const table = $("main table").filter((_, node) =>
    weekdays.includes(normal($(node).find("tr").first().children("th,td").first().text()).toLowerCase())).first();
  const weekly = parseWeek(tableRows($, table).map(row => row.join(" ")));
  const adjustEnd = (intervals, lead) => intervals?.map(({ start, end }) => ({ start, end: end - lead }))
    .filter(window => window.start < window.end) ?? null;
  const swimming = (intervals, day) => {
    const windows = adjustEnd(intervals, swimLead);
    if (day !== 4 || !windows) return windows;
    return windows.flatMap(({ start, end }) => [
      { start, end: Math.min(end, familyStart) },
      { start: Math.max(start, familyStart), end, restricted: true, note: "Familjebad för barn under 16 år med målsman" },
    ]).filter(window => window.start < window.end);
  };
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, weekly.map(swimming), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, weekly.map(day => adjustEnd(day, admissionLead)), source);
  const exceptions = [];
  const notices = [];
  const updates = $("main h2,h3").filter((_, node) => /^Ändrade öppettider\b/iu.test(normal($(node).text())));
  for (const node of updates.toArray()) {
    const text = lines($, $(node).parent()).join(" ");
    const date = dateOf(text.match(/\d{1,2}\s+\p{L}+\s+20\d{2}/u)?.[0] ?? normal($(node).text()), today);
    if (!date || date < addDays(today, -7) || date > addDays(today, 180)) continue;
    const day = (new Date(date).getUTCDay() + 6) % 7;
    const delayed = text.match(/Simhallen öppnar (?:först )?(?:vid|klockan|kl\.)\s*(\d{1,2})[.:](\d{2})/iu);
    const closed = /\bSimhallen (?:är|håller) stängd\b/iu.test(text);
    if (!closed && !delayed) continue;
    const start = delayed ? minutes(delayed[1], delayed[2]) : 0;
    const exact = closed ? [] : weekly[day]?.map(window => ({ ...window, start: Math.max(window.start, start) }))
      .filter(window => window.start < window.end) ?? [];
    addOverride(exceptions, swim, date, swimming(exact, day));
    addOverride(exceptions, entry, date, adjustEnd(exact, admissionLead));
    notices.push({ from: date, to: date, text: normal($(node).text()), url: source.url });
  }
  return { hours: [swim, entry], exceptions, notices };
}

function parseMullsjoHours($, _venue, source, today) {
  const body = lines($, $("body p")).join(" ");
  const admissionLead = Number(body.match(/Kassan stänger (\d+) timm(?:e|ar) innan/iu)?.[1]) * 60;
  const swimLead = admissionLead - Number(body.match(/Bassängerna stänger (\d+) minuter efter kassans stängning/iu)?.[1]);
  if (!(admissionLead > 0 && swimLead >= 0)) throw new Error("Missing Mullsjö closing rules");

  const after = title => lines($, heading($, title).next("p"));
  const trim = (intervals, lead) => intervals.map(({ start, end }) => ({ start, end: end - lead }))
    .filter(window => window.start < window.end);
  const swimWeek = emptyWeek(), entryWeek = emptyWeek();
  for (const [index, day] of weekdays.entries()) {
    const rows = after("^" + day + "$");
    if (!rows.length) throw new Error("Missing Mullsjö weekday: " + day);
    const regular = [], adultSwim = [];
    for (const row of rows) {
      const windows = clockRanges(row);
      if (!windows) throw new Error("Unrecognized Mullsjö opening hours: " + row);
      if (/\bvuxensim\b/iu.test(row)) {
        const age = row.match(/från (\d+) år/iu)?.[1];
        adultSwim.push(...windows.map(window => ({ ...window, note: age ? `Vuxensim från ${age} år` : "Vuxensim" })));
      } else {
        const note = /\bpensionärsbad\b/iu.test(row) ? "Pensionärsbad" : undefined;
        regular.push(...windows.map(window => ({ ...window, note })));
      }
    }
    entryWeek[index] = trim(regular, admissionLead);
    swimWeek[index] = regular.flatMap(({ start, end, note }) => {
      const poolEnd = end - swimLead;
      if (note) return [{ start, end: poolEnd, restricted: true, note }].filter(window => window.start < window.end);
      return adultSwim.reduce((windows, adult) => windows.flatMap(window => {
        if (window.restricted || adult.end <= window.start || adult.start >= window.end) return [window];
        return [
          { start: window.start, end: adult.start },
          { start: Math.max(window.start, adult.start), end: Math.min(window.end, adult.end), restricted: true, note: adult.note },
          { start: adult.end, end: window.end },
        ].filter(part => part.start < part.end);
      }), trim([{ start, end }], swimLead));
    });
  }
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, swimWeek, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source);
  const closedAliases = {
    "trettondag jul": "trettondagen", långfredag: "långfredagen",
    "1 maj": "första maj", "kristi himmelfärdsdag": "kristi himmelsfärd",
  };
  const year = Number(today.slice(0, 4));
  const calendar = holidayDates(year);
  const holidays = after("^Övriga helgdagar stängt$").join(" ").replace(/\.$/u, "").toLowerCase().split(/,\s*|\s+och\s+/u)
    .map(name => closedAliases[name] ?? name)
    .map(name => {
      if (!Object.hasOwn(calendar, name)) throw new Error("Unrecognized Mullsjö holiday: " + name);
      return { name, kind: "closed" };
    });
  const exceptions = [];
  const summer = after("^Sommarstängt$").join(" ").match(/vecka\s+(\d{1,2})\s*[-–]\s*(\d{1,2})/iu);
  if (!summer) throw new Error("Missing Mullsjö summer closure");
  for (const candidate of [year, year + 1]) {
    const dates = holidayDates(candidate);
    for (const [label, date] of [["annandag påsk", dates["annandag påsk"]], ["23 december", dates["dag före julafton"]]]) {
      const [row, condition] = after("^" + label + "$");
      const windows = clockRanges(row ?? "");
      const gate = row?.match(/kassan stänger\s+(\d{1,2})[.:](\d{2})/iu);
      if (!windows || (windows.length && !gate)) throw new Error("Unrecognized Mullsjö holiday hours: " + row);
      const weekday = weekdays[(new Date(date).getUTCDay() + 6) % 7];
      const closed = condition?.toLowerCase().includes("på en " + weekday) && /stängd/iu.test(condition);
      const holidayHours = closed ? [] : windows;
      const lastAdmission = gate ? minutes(gate[1], gate[2]) : 0;
      const cap = latest => holidayHours.map(({ start, end }) => ({ start, end: Math.min(end, latest) }))
        .filter(window => window.start < window.end);
      addOverride(exceptions, entry, date, cap(lastAdmission));
      addOverride(exceptions, swim, date, cap(lastAdmission + admissionLead - swimLead));
    }
    for (const group of [swim, entry]) {
      exceptions.push({ from: isoWeekStart(candidate, Number(summer[1])), to: addDays(isoWeekStart(candidate, Number(summer[2])), 6),
        label: group.label, kind: group.kind, intervals: [] });
    }
  }
  return { hours: [swim, entry], holidays, exceptions };
}

function parseTrelleborgBadhus($, _venue, source, today) {
  const region = heading($, "^Ordinarie öppettider").closest(".c-card");
  if (!region.length) throw new Error("Missing Trelleborg badhus timetable");
  const lapWeek = emptyWeek(), leisureWeek = emptyWeek(), warmWeek = emptyWeek(), entryWeek = emptyWeek();
  const ranges = row => clockRanges(fullClock(row.replace(/klockan(?=\d)/giu, "klockan ").replace(/\.$/u, "").replace(/, (?=klockan)/giu, " ")));
  for (const accordion of region.find(".c-accordion__button").toArray()) {
    const header = normal($(accordion).find(".c-accordion__button-column").text());
    const day = weekdays.indexOf(header.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const windows = ranges(header);
    if (windows === null) throw new Error("Unrecognized Trelleborg opening hours: " + header);
    const body = $(accordion).next();
    const rows = body.find("li").toArray().filter(node => !$(node).children("ul").length).map(node => normal($(node).text()));
    const morning = rows.filter(row => /^morgonbad\b/iu.test(row)).flatMap(row => ranges(row) ?? []);
    const lap = rows.filter(row => /^(?:motionssim|klockan .* i (?:gamla|nya) 25:an)/iu.test(row))
      .flatMap(row => ranges(row) ?? []);
    const leisure = rows.filter(row => /^(?:äventyrsbadet|hopp och lek)/iu.test(row)).flatMap(row => ranges(row) ?? []);
    const warm = rows.filter(row => /^\d[.:]\d{1,2} meter klockan/iu.test(row)).flatMap(row => ranges(row) ?? []);
    lapWeek[day] = combineSwimWindows([...morning, ...lap]);
    leisureWeek[day] = combineSwimWindows(leisure);
    warmWeek[day] = combineSwimWindows(warm);
    entryWeek[day] = [...morning, ...windows].map(window => ({ ...window, end: window.end - 60 }))
      .filter(window => window.start < window.end);
    if (windows.length && !lapWeek[day].length && !leisureWeek[day].length) {
      throw new Error("Missing public pool hours for " + header);
    }
  }
  const hours = [
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
    makeGroup({ label: "Äventyrsbad", kind: "swim", poolKind: "leisure" }, leisureWeek, source),
    makeGroup({ label: "Rehabbassäng", kind: "swim", poolKind: "teaching" }, warmWeek, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source),
  ];
  const year = Number($("main time").last().text().match(/20\d{2}/u)?.[0]);
  const exceptions = [], notices = [];
  for (const message of lines($, $("main .c-notice__message"))) {
    const dates = message.match(/badhuset håller stängt (?:den )?(\d{1,2})(?: och (\d{1,2}))? (\p{L}+)(?: (20\d{2}))?/iu);
    if (!dates || !year && !dates[4]) continue;
    for (const day of dates.slice(1, 3).filter(Boolean)) {
      const date = dateOf(day + " " + dates[3], today, Number(dates[4]) || year);
      if (!date) continue;
      hours.forEach(group => addOverride(exceptions, group, date, []));
      notices.push({ from: date, to: date, text: message, url: source.url });
    }
  }
  return { hours, exceptions, notices };
}

function parseAnderslövSummer($, _venue, source, today) {
  const area = heading($, "^Öppettider friluftsbadet$").closest(".c-card");
  const rows = lines($, area.find("p"));
  const season = rows.map(row => row.match(/är öppet (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})/iu)).find(Boolean);
  if (!season) throw new Error("Missing Anderslöv season dates");
  const [, opens, closes, published] = season;
  const year = Number(published);
  const from = dateOf(opens, today, year);
  const to = dateOf(closes, today, year);
  const readRows = label => lines($, heading($, label).next("ul").children("li"));
  const readWeek = rows => parseWeek(rows.map(row => fullClock(row.split(/\.\s+Kassan/iu)[0])));
  const earlyWeek = readWeek(readRows("^Öppettider till och med vecka"));
  const late = heading($, "^Öppettider vecka");
  const lateDate = normal(late.text()).match(/\((\d{1,2})\s*[-–]\s*\d{1,2} (\p{L}+)\)/u);
  const lateFrom = lateDate && dateOf(lateDate[1] + " " + lateDate[2], today, year);
  const blocks = [{ from, to: lateFrom ? addDays(lateFrom, -1) : to, week: earlyWeek }];
  if (lateFrom) {
    const week = readWeek(lines($, late.next("ul").children("li")));
    if (week.every(value => value === null)) throw new Error("Missing Anderslöv late-summer hours");
    blocks.push({ from: lateFrom, to, week: week.map(value => value ?? []) });
  }
  const result = publishedSummer(blocks, year, today, source);
  if (!result.exceptions) return result;
  const swim = result.hours[0];
  for (const row of readRows("^Avvikande öppettider$")) {
    const [day, value] = row.split(": ");
    const date = dateOf(day, today, year);
    if (date && date >= from && date <= to) addOverride(result.exceptions, swim, date, clockRanges(fullClock(value ?? "")));
  }
  for (const row of readRows("^Friluftsbadet är stängt följande dagar")) {
    const date = dateOf(row, today, year);
    if (date && date >= from && date <= to) addOverride(result.exceptions, swim, date, []);
  }
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const shorten = (intervals, lead) => intervals.map(interval => ({ ...interval, end: interval.end - lead }))
    .filter(interval => interval.start < interval.end);
  return { ...result, hours: [swim, entry], exceptions: result.exceptions.flatMap(override => [
    { ...override, intervals: shorten(override.intervals, 30) },
    { ...override, label: entry.label, kind: entry.kind, intervals: shorten(override.intervals, 60) },
  ]) };
}

function parseHoljebadet($, _venue, source, today) {
  const rows = lines($, $("main"));
  const period = rows.map(row => row.match(
    /^gäller från och med den (\d{1,2} \p{L}+)(?: (20\d{2}))? till och med (?:den )?(\d{1,2} \p{L}+) (20\d{2})$/iu,
  )).find(Boolean);
  if (!period) throw new Error("Missing Holjebadet schedule period");
  const [, begin, beginYear, finish, finishYear] = period;
  const validFrom = dateOf(begin, today, Number(beginYear ?? finishYear));
  const validTo = dateOf(finish, today, Number(finishYear));
  if (!validFrom || !validTo || validFrom > validTo) throw new Error("Invalid Holjebadet schedule period");
  const tables = $("main table").toArray().map(node => tableRows($, node));
  const regular = tables.find(([header]) => header.some(cell => /^allmänt?bad$/iu.test(cell)));
  if (!regular) throw new Error("Missing Holjebadet public swimming schedule");
  const exceptions = [];
  const hours = [
    { label: "Allmänbad", pattern: /^allmänt?bad$|^bad$/iu },
    { label: "Relaxsim", pattern: /^relaxsim/iu, note: "Från 16 år" },
  ].map(({ label, pattern, note }) => {
    const column = regular[0].findIndex(cell => pattern.test(cell));
    if (column < 1) throw new Error("Missing Holjebadet " + label);
    const windows = row => (clockRanges(row ?? "") ?? []).map(interval =>
      note ? { ...interval, restricted: true, note } : interval);
    const week = emptyWeek();
    for (const row of regular.slice(1)) {
      const day = weekdays.indexOf(row[0].toLowerCase());
      if (day >= 0) week[day] = windows(row[column]);
    }
    if (week.some(value => value === null)) throw new Error("Incomplete Holjebadet " + label);
    const group = { ...makeGroup({ label, kind: "swim" }, week, source), validFrom, validTo };
    for (const table of tables.filter(([header]) => header.some(cell => /^reception$/iu.test(cell)))) {
      const specialColumn = table[0].findIndex(cell => pattern.test(cell));
      if (specialColumn < 1) continue;
      for (const row of table.slice(1)) {
        const date = dateOf(row[0], validTo);
        const publishedDay = row[0].match(/\d+\s+(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)/iu)?.[1];
        if (date && (!publishedDay || weekdays[(new Date(date).getUTCDay() + 6) % 7] === publishedDay.toLowerCase())) {
          addOverride(exceptions, group, date, windows(row[specialColumn]));
        }
      }
    }
    return group;
  });
  return { hours, exceptions };
}

function parseVictoriabadet($, _venue, source, today, specialHours) {
  const rows = lines($, $("main"));
  const year = Number(rows.find(row => /^säsongsinformation 20\d{2}$/iu.test(row))?.slice(-4));
  const validTo = year + "-12-31";
  const closing = rows.map(row => row.match(/victoriabadet har öppet till och med (?:\p{L}+\s+)?(\d{1,2} \p{L}+)/iu)).find(Boolean);
  const opening = rows.map(row => row.match(/badet öppnar åter (?:\p{L}+\s+)?(\d{1,2} \p{L}+)/iu)).find(Boolean);
  const closeDate = closing && dateOf(closing[1], today, year);
  const reopenDate = opening && dateOf(opening[1], today, year);
  const policy = rows.find(row => /sista insläpp .*uppstigning/iu.test(row));
  const entryLead = policy?.match(/(\d+) timm\w* före stängning/iu)?.[1];
  const swimLead = policy?.match(/(\d+) minuter före stängning/iu)?.[1];
  if (!closeDate || !reopenDate || reopenDate <= closeDate || !entryLead || !swimLead) {
    throw new Error("Incomplete Victoriabadet season or admission cutoff");
  }
  const lastDay = addDays(reopenDate, -1);
  const summer = { from: addDays(closeDate, 1), to: lastDay, text: "Stängt för sommaren", url: source.url };
  const windows = (text, lead) => (clockRanges(text) ?? []).map(({ start, end }) => ({
    start, end: end - lead, ...(/pensionär/iu.test(text) && { restricted: true, note: "Pensionärsbad" }),
  })).filter(({ start, end }) => start < end);
  const schedule = rows.filter(row => /^[\p{L}]+(?:[-–][\p{L}]+)?:\s*(?:stängt|pensionärsbad|allmänbad)/iu.test(row));
  const regular = parseWeek(schedule.map(row => row.replace(/(?:pensionärsbad|allmänbad) kl\.?\s*/iu, "")));
  if (regular.some(value => value === null)) throw new Error("Incomplete Victoriabadet weekly schedule");
  const exceptions = [];
  const notices = [];
  const holidayPage = specialHours ? load(specialHours) : undefined;
  const holidayRows = holidayPage ? lines(holidayPage, holidayPage(".et_pb_slide_content p")) : [];
  const hours = [
    { label: "Simhall", kind: "swim", lead: Number(swimLead) },
    { label: "Insläpp", kind: "entry", lead: Number(entryLead) * 60 },
  ].map(spec => {
    const week = regular.map((day, index) => {
      const row = schedule.find(text => text.match(weekdayStart)?.[0].toLowerCase() === weekdays[index]);
      return day.length ? windows(row, spec.lead) : day;
    });
    const group = { ...makeGroup(spec, week, source), validTo };
    for (const row of holidayRows) {
      const day = row.match(weekdayStart)?.[0].toLowerCase();
      const date = day && dateOf(row, validTo);
      if (!date || weekdays[(new Date(date).getUTCDay() + 6) % 7] !== day) continue;
      if (/osäker|preliminär/iu.test(row)) {
        if (spec.kind === "swim") notices.push({ from: date, to: date, text: "Öppettiden är ännu inte bekräftad.", url: "https://valjeviken.se/victoriabadet/" });
        continue;
      }
      const range = clockRanges(row);
      if (range !== null) addOverride(exceptions, group, date, windows(row, spec.lead));
    }
    return group;
  });
  return { hours, exceptions, notices, closure: summer };
}

function parseHalleviksbadet($, _venue, source, today) {
  const rows = lines($, $("main").length ? $("main") : $("body"));
  const schedule = rows.map(row => row.match(
    /^öppet alla dagar fr\.?\s*o\.?\s*m\.?\s*(?:den\s+)?(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})(?:\s+(20\d{2}))?\s+kl\.?\s*(.*)$/iu,
  )).find(Boolean);
  const year = Number(schedule?.[3] ?? rows.find(row => /^sommarsimskola 20\d{2}$/iu.test(row))?.slice(-4));
  if (!schedule || !year) throw new Error("Missing Hälleviksbadet season");
  const from = dateOf(schedule[1], today, year), to = dateOf(schedule[2], today, year);
  const swim = rows.map(row => row.match(/uppstigning.*senast kl\.?\s*(\d{1,2})[.:](\d{2})/iu)).find(Boolean);
  const intervals = clockRanges(fullClock(schedule[4].replace(/\.$/u, "")));
  if (!from || !to || !swim || !intervals?.length) throw new Error("Incomplete Hälleviksbadet opening hours");
  const result = publishedSummer([{ from, to, week: Array(7).fill(intervals) }], year, today, source, minutes(swim[1], swim[2]));
  const midsummer = holidayDates(year).midsommarafton;
  if (result.exceptions && midsummer >= from && midsummer <= to && rows.some(row => /midsommarafton\s*:?\s*stängt/iu.test(row))) {
    for (const group of result.hours) addOverride(result.exceptions, group, midsummer, []);
  }
  return result;
}

function parseNolhagaAccordions($, _venue, source) {
  const entry = emptyWeek(), lap = emptyWeek(), extra = emptyWeek(), leisure = emptyWeek();
  const hoursCard = heading($, "^Öppettider$").closest(".c-card");
  const windows = row => clockRanges(fullClock(row));
  for (const accordion of hoursCard.find("details").toArray()) {
    const details = $(accordion);
    const day = weekdays.indexOf(normal(details.children("summary").text()).toLowerCase());
    if (day < 0) continue;
    const paragraphs = details.children(".c-accordion__item__content").children("p").toArray().map(node => lines($, node));
    const reception = paragraphs.find(([row]) => /^Reception\s*:/iu.test(row));
    const experience = paragraphs.find(([row]) => /^Upplevelsebad(?: och relax)?\s*:/iu.test(row));
    const motionIndex = paragraphs.findIndex(([row]) => /^Motionssim\b/iu.test(row));
    if (!reception || !experience || motionIndex < 0 || entry[day] !== null) throw new Error("Unrecognized Nolhaga timetable for " + weekdays[day]);
    entry[day] = windows(reception[0]);
    leisure[day] = windows(experience[0]);
    const motion = paragraphs[motionIndex];
    const next = paragraphs[motionIndex + 1] ?? [];
    const publicRows = [
      ...(/Endast för dig med årskort/iu.test(motion.join(" ")) ? [] : motion),
      ...(/^kl\./iu.test(next[0] ?? "") ? next : []),
    ];
    lap[day] = combineSwimWindows(publicRows.filter(row => /stora bassängen Mjörn\b/iu.test(row)).flatMap(row => windows(row) ?? []));
    extra[day] = publicRows.filter(row => /kombibassängen Färgen\b/iu.test(row)).flatMap(row => windows(row) ?? []);
    const family = paragraphs.find(([row]) => /^Kombibassängen Färgen\b/iu.test(row));
    if (family) extra[day].push(...(windows(family[0]) ?? []));
    if (!lap[day].length && !extra[day].length && !motion.some(row => /\bstäng[dt]\b/iu.test(row))) {
      throw new Error("Missing public Nolhaga swimming hours for " + weekdays[day]);
    }
  }
  return { hours: [
    makeGroup({ label: "Reception", kind: "entry" }, entry, source),
    makeGroup({ label: "Mjörn", kind: "swim", poolKind: "lap", poolLength: 25 }, lap, source),
    makeGroup({ label: "Färgen", kind: "swim", poolKind: "teaching", poolLength: 25 }, extra, source),
    makeGroup({ label: "Upplevelsebad", kind: "swim", poolKind: "leisure" }, leisure, source),
  ] };
}

function parseBalstaHours($, venue, source, today) {
  const tables = $("main table").toArray().map(node => ({ node, rows: tableRows($, node) }));
  const hours = venue.groups.map(spec => {
    const table = tables.find(({ rows }) => new RegExp(spec.heading, "iu").test(rows[0]?.[1] ?? ""));
    if (!table) throw new Error("Missing Bålsta schedule: " + spec.label);
    const week = emptyWeek();
    for (const [label, published] of table.rows.slice(1)) {
      const index = weekdays.indexOf(label.toLowerCase());
      if (index < 0) continue;
      const window = published.match(/^(?:\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}|stängt)/iu)?.[0];
      if (!window) throw new Error("Unrecognized Bålsta swimming hours: " + published);
      week[index] = clockRanges(window);
    }
    return makeGroup(spec, week, source);
  });
  const special = tables.find(({ rows }) => rows[0]?.slice(0, 3).join("|") === "Dag|Tid|Information");
  if (!special) return { hours };
  const entry = hours.find(group => group.kind === "entry");
  const lap = hours.find(group => group.poolKind === "lap");
  const calendar = $(special.node).closest(".sv-collapsible-content");
  const years = [...normal(calendar.children("p").first().text()).matchAll(/\b20\d{2}\b/gu)].map(match => Number(match[0]));
  const currentYear = Number(today.slice(0, 4));
  if (!years.length) years.push(currentYear, currentYear + 1, currentYear - 1);
  const cutoff = Number($(special.node).prev("p").text().match(/Sista insläpp\s+(\d+)\s+minuter/iu)?.[1] ?? 0);
  const exceptions = [];
  const notices = [];
  for (const [label, time, information] of special.rows.slice(1)) {
    if (!label || !time) continue;
    const publishedDay = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
    const explicit = label.match(/\b20\d{2}\b/u);
    const date = (explicit ? [Number(explicit[0])] : years).map(year => dateOf(label, today, year))
      .find(day => day && (publishedDay < 0 || weekday(day) === publishedDay));
    if (!date) throw new Error("Unrecognized date in Bålsta special timetable: " + label);
    const intervals = clockRanges(time);
    if (!intervals) throw new Error("Unrecognized interval in Bålsta special timetable: " + time);
    addOverride(exceptions, entry, date, intervals.map(item => ({ ...item, end: item.end - cutoff })).filter(item => item.start < item.end));
    addOverride(exceptions, lap, date, intervals);
    if (!intervals.length || /^Simtävling fram till klockan\b/iu.test(information ?? "")) {
      const day = weekday(date);
      for (const group of hours.filter(group => group.kind === "swim" && group !== lap)) {
        const windows = (group.week[day] ?? []).flatMap(window => intervals.map(({ start, end }) =>
          ({ ...window, start: Math.max(window.start, start), end: Math.min(window.end, end) })))
          .filter(window => window.start < window.end);
        addOverride(exceptions, group, date, windows);
      }
    }
    if (information) notices.push({ from: date, to: date, text: information, url: source.url });
  }
  return { hours, exceptions, notices };
}

function balstaClosureNews(html, url, today, hours) {
  const $ = load(html);
  if (!$("main h1").length) throw new Error("Unrecognized Bålsta venue news page");
  const closures = [];
  const extensions = [];
  $("main a[href*='/nyhetsarkiv-balsta-simhall/']").each((_, node) => {
    const route = $(node).attr("href");
    const published = route.match(/\b20\d{2}-\d{2}-\d{2}\b/u)?.[0];
    if (!published || published > today || published < addDays(today, -180)) return;
    const title = normal($(node).text());
    const date = dateText => dateOf(dateText, published);
    const range = title.match(/stäng[dt]\s+(?:från\s+)?(\d{1,2}\s+[\p{L}]+)\s+(?:till|[-–])\s+(\d{1,2}\s+[\p{L}]+)/iu);
    const extension = /förlängd stängning av simhallen/iu.test(title) &&
      title.match(/stängt för allmänheten till och med (?:[\p{L}]+\s+)?(?:den\s+)?(\d{1,2}\s+[\p{L}]+)/iu);
    const to = date(range?.[2] ?? extension?.[1] ?? "");
    if (!to || to < published) return;
    const source = new URL(route, url).href;
    if (range) {
      const from = date(range[1]);
      if (from && from <= to && addDays(from, 90) >= to) closures.push({ from, to, url: source });
    } else {
      extensions.push({ from: published, to, url: source });
    }
  });
  for (const extension of extensions) {
    const existing = closures.find(period => period.from <= extension.from && extension.from <= addDays(period.to, 1));
    if (existing && extension.to > existing.to) Object.assign(existing, { to: extension.to, url: extension.url });
    else if (!existing) closures.push(extension);
  }
  const inWindow = closures.filter(period => period.to >= addDays(today, -30));
  return {
    exceptions: inWindow.flatMap(period => hours.filter(group => group.kind !== "gym")
      .map(group => ({ from: period.from, to: period.to, label: group.label, kind: group.kind, intervals: [] }))),
    notices: inWindow.map(period => ({ ...period, text: "Simhallen är stängd på grund av underhåll" })),
  };
}

function parseNassjoHours($, _venue, source, today) {
  const table = $("main table").filter((_, node) => /^Öppettider Simhallen$/iu.test(normal($(node).children("caption").text()))).first();
  const swimming = emptyWeek();
  const entry = emptyWeek();
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.eq(0).text()).toLowerCase());
    if (day < 0) continue;

    const publicTimes = lines($, cells.eq(1));
    const intervals = clockRanges(publicTimes.join(" "));
    if (intervals === null) continue;
    swimming[day] = publicTimes.flatMap(line => (clockRanges(line) ?? []).map(interval =>
      /\b18\s*\+/u.test(line) ? { ...interval, restricted: true, note: "18-årsgräns" } : interval));

    const cutoff = lines($, cells.eq(2)).join(" ").match(/(\d{1,2})[.:](\d{2})\s+Kassan stänger/iu);
    const end = cutoff ? minutes(cutoff[1], cutoff[2]) : 1440;
    entry[day] = swimming[day].map(window => ({ start: window.start, end: Math.min(end, window.end) }))
      .filter(window => window.start < window.end);
  }
  const hours = [
    makeGroup({ label: "Simhall", kind: "swim" }, swimming, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, entry, source),
  ];
  const exceptions = [];
  for (const line of lines($, heading($, "^Ändrade öppettider$").parent())) {
    const day = line.match(weekdayStart)?.[1].toLowerCase();
    const date = day && dateOf(line, today);
    if (!date || (new Date(date).getUTCDay() + 6) % 7 !== weekdays.indexOf(day)) continue;

    const intervals = clockRanges(line.replace(/\.$/u, ""));
    for (const group of hours) addOverride(exceptions, group, date, intervals);
  }
  return { hours, exceptions };
}

function tableRows($, table) {
  return $(table).find("tr").toArray().map(row => $(row).children("th,td").toArray().map(cell => lines($, cell).join(" ")));
}


function kopingAdjustedHours(intervals, lead) {
  return intervals.map(interval => ({ ...interval, end: interval.end - lead }))
    .filter(interval => interval.end > interval.start);
}

function parseKopingIndoor($, venue, source) {
  const malma = venue.format === "kopingMalma";
  const table = $("table").toArray().map(node => tableRows($, node))
    .find(([header]) => header.some(cell => (malma ? /^Morgon\/kvällssim/iu : /^Innebadet$/iu).test(cell)));
  const text = lines($, $(".sv-text-portlet"));
  const admissionRule = text.some(row => /(?:kassan|reception och café) stänger (?:en|1) timme (?:innan|före)/iu.test(row));
  const poolRule = text.some(row => /bassänger?n?a? (?:och relaxen )?stänger 30 minuter (?:innan|före)/iu.test(row));
  if (!table || !admissionRule || !poolRule) throw new Error("Missing Köping swimming hours or admission cutoff");
  const regular = emptyWeek(), entry = emptyWeek(), lap = weekdays.map(() => []);
  for (const [label, publicTime, dedicatedTime] of table.slice(1)) {
    const day = weekdays.indexOf(label.toLowerCase());
    const publicIntervals = clockRanges(publicTime ?? "");
    if (day < 0 || !publicIntervals) continue;
    const dedicated = (clockRanges(malma ? dedicatedTime ?? "" : publicTime.match(/\(([^)]*endast motionssim[^)]*)\)/iu)?.[1] ?? "") ?? [])[0];
    const swim = kopingAdjustedHours(publicIntervals, 30);
    const admission = kopingAdjustedHours(publicIntervals, 60);
    if (dedicated) {
      const overlapsPublic = publicIntervals.some(({ start, end }) => dedicated.start >= start && dedicated.start < end);
      const note = malma && overlapsPublic ? "Motionssim för vuxna" : "Endast motionssim";
      const lapInterval = { ...dedicated, note, ...(malma && overlapsPublic ? { restricted: true } : {}) };
      if (overlapsPublic) {
        lap[day] = kopingAdjustedHours([lapInterval], 30);
        swim.forEach(window => { window.end = Math.min(window.end, dedicated.start); });
        if (malma) admission.forEach(window => { window.end = Math.min(window.end, dedicated.start); });
        if (malma) admission.push(...kopingAdjustedHours([lapInterval], 60));
      } else {
        lap[day] = [lapInterval];
        admission.unshift(lapInterval);
      }
    }
    regular[day] = swim.filter(window => window.end > window.start);
    entry[day] = admission.filter(window => window.end > window.start);
  }
  if (regular.some(value => value === null)) throw new Error("Incomplete Köping swimming week");
  // Malmabadet's public and lap-swimming sessions use the same basin.
  const publicPool = malma && venue.pools?.length === 1 ? venue.pools[0].name : undefined;
  const hours = [
    makeGroup({ label: "Allmänt bad", kind: "swim", poolName: publicPool }, regular, source),
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lap, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, entry, source),
  ];
  const holidays = malma && text.some(row => /stängt röda dagar/iu.test(row))
    ? publicHolidays.map(name => ({ name, kind: "closed" })) : [];
  const exceptions = [];
  const pageDate = $("time[datetime]").first().attr("datetime")?.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(pageDate ?? "") || !Number.isFinite(Date.parse(pageDate))) {
    return { hours, exceptions, holidays };
  }
  const updates = lines($, heading($, "^Avvikande öppettider$").parent());
  for (const row of updates) {
    const dates = [...row.matchAll(/\b(\d{1,2}\s+(?:jan|feb|mar|apr|maj|jun|jul|aug|sep|okt|nov|dec)\p{L}*(?:\s+20\d{2})?)\b/giu)];
    if (!dates.length || dates.length > 2 || !/^(?:Badet stängt|(?:\p{L}{2,4}\s+)?\d)/iu.test(row)) continue;
    // Keep an unchanged holiday notice tied to its publication, even after the next refresh or year.
    const from = dateOf(dates[0][1], pageDate);
    const to = from && dateOf(dates.at(-1)[1], from);

    if (!from || !to || to < from || to > addDays(from, 30)) continue;
    if (/stäng[dt]/iu.test(row)) {
      exceptions.push({ from, to, intervals: [] });
      continue;
    }
    const published = clockRanges(row);
    if (!published?.length || from !== to) continue;
    const explicitlyMorning = /morgonsim/iu.test(row);
    const regularLap = lap[(new Date(from).getUTCDay() + 6) % 7];
    const morning = published.filter(interval => interval.end <= 600 && (explicitlyMorning || malma &&
      regularLap.some(({ start, end }) => start === interval.start && end === interval.end)));
    const publicSwim = published.filter(interval => !morning.includes(interval));
    addOverride(exceptions, hours[0], from, kopingAdjustedHours(publicSwim, 30));
    addOverride(exceptions, hours[1], from, morning.map(interval => ({ ...interval, note: "Endast motionssim" })));
    addOverride(exceptions, hours[2], from, [...morning, ...kopingAdjustedHours(publicSwim, 60)]);
  }
  return { hours, exceptions, holidays };
}

function parseKopingOutdoor($, _venue, source, today) {
  const year = Number(heading($, "^Sommarlovsprogram").text().match(/\b20\d{2}\b/u)?.[0]);
  const start = heading($, "^Utomhusbadet:");
  const season = normal(start.text()).match(/från (\d{1,2} \p{L}+) till vecka (\d{1,2})/iu);
  if (!year || !season) throw new Error("Missing Köpings Bad & Sport outdoor season");
  const from = dateOf(season[1], today, year);
  const to = addDays(isoWeekStart(year, Number(season[2]) + 1), -1);
  const week = parseWeek(lines($, start.nextUntil("h4", "ul").first().find("li"))
    .map(row => row.replace(/\s+till\s+/giu, "–").replace(/:\s*/u, " ")));
  const result = publishedSummer([{ from, to, week }], year, today, source);
  const policy = lines($, $(".sv-text-portlet")).find(row => /kassan stänger 1 timme.*bassängerna 30 minuter/iu.test(row));
  if (!policy) throw new Error("Missing Köpings Bad & Sport summer admission cutoff");
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  return { ...result, hours: [...result.hours, entry], exceptions: result.exceptions.flatMap(override => [
    { ...override, intervals: kopingAdjustedHours(override.intervals, 30) },
    { ...override, label: entry.label, kind: entry.kind, intervals: kopingAdjustedHours(override.intervals, 60) },
  ]) };
}

function parseHalleforsHours($, venue, source, today) {
  const [publicPool, specialSwim, entry] = venue.groups;
  const publicWeek = emptyWeek();
  const specialWeek = weekdays.map(() => []);
  let day = -1;
  for (const row of tableRows($, $("main table").first())) {
    const [weekday, time, activity] = row.length === 2 ? ["", ...row] : row;
    if (weekday) day = weekdays.indexOf(weekday.toLowerCase());
    if (day < 0) continue;
    if (/^Allmänhetens bad/iu.test(activity)) publicWeek[day] = clockRanges(time);
    if (/babysim|soft sim/iu.test(activity)) {
      for (const interval of clockRanges(time) ?? []) {
        specialWeek[day].push({ ...interval, restricted: true, note: activity });
      }
    }
  }
  const text = lines($, $("main p, main li")).join(" ");
  if (/söndagar är det stängt/iu.test(text)) publicWeek[6] = [];
  const lead = Number(text.match(/Kassan stänger (\d+) minuter innan badtidens slut/iu)?.[1]);
  if (!Number.isFinite(lead) || publicWeek.some(day => day === null)) throw new Error("Missing Hällefors public swim hours");
  const entryWeek = publicWeek.map((day, index) => combineSwimWindows([...day, ...specialWeek[index]].map(interval =>
    ({ ...interval, end: interval.end - lead })).filter(interval => interval.end > interval.start)));
  const hours = [makeGroup(publicPool, publicWeek, source), makeGroup(specialSwim, specialWeek, source), makeGroup(entry, entryWeek, source)];
  const holidays = /och alla röda dagar/iu.test(text)
    ? [...publicHolidays, "midsommarafton", "julafton", "nyårsafton"].map(name => ({ name, kind: "closed" })) : [];
  const lastDay = text.match(/Sista baddag är [^.!?]*?(\d{1,2} juni)/iu)?.[1];
  const firstDay = text.match(/Badhuset öppnar igen [^.!?]*?(\d{1,2} augusti)/iu)?.[1];
  const year = text.match(/inför hösten (20\d{2})/iu)?.[1];
  const last = lastDay && year && dateOf(lastDay, today, year);
  const first = firstDay && year && dateOf(firstDay, today, year);
  const closure = last && first && last < first ? {
    from: addDays(last, 1), to: addDays(first, -1), text: "Stängt för allmänheten under sommaren", url: source.url,
  } : undefined;
  return { hours, holidays, closure };
}

function parseKristinehamnHours($, venue, source, today) {
  const [family, lap, teaching] = venue.groups;
  const tables = new Map();
  let title = "";
  for (const node of $("h1,h2,h3,h4,table")) {
    if (node.name !== "table") title = normal($(node).text()).toLowerCase();
    else tables.set(title, node);
  }
  const weekFor = name => {
    const table = tables.get(name);
    if (!table) throw new Error("Missing Kristinehamn schedule: " + name);
    const week = emptyWeek();
    for (const [label, published] of tableRows($, table)) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day >= 0) week[day] = clockRanges(published);
    }
    if (week.some(day => day === null)) throw new Error("Incomplete Kristinehamn schedule: " + name);
    return week;
  };
  const familyWeek = weekFor("allmänt bad");
  const lapWeek = weekFor("motionssim").map((day, index) => day.flatMap(window => {
    const publicWindow = familyWeek[index][0];
    const restricted = { restricted: true, note: "18-årsgräns för motionssim utanför allmänhetens bad" };
    if (!publicWindow || window.end <= publicWindow.start || window.start >= publicWindow.end) return [{ ...window, ...restricted }];
    return [
      ...(window.start < publicWindow.start ? [{ start: window.start, end: publicWindow.start, ...restricted }] : []),
      { start: Math.max(window.start, publicWindow.start), end: Math.min(window.end, publicWindow.end) },
      ...(window.end > publicWindow.end ? [{ start: publicWindow.end, end: window.end, ...restricted }] : []),
    ];
  }));
  const teachingWeek = weekFor("bassäng");
  const hours = [makeGroup(family, familyWeek, source), makeGroup(lap, lapWeek, source), makeGroup(teaching, teachingWeek, source)];
  const exceptions = [];
  let year;
  let date;
  let previousMonth = 0;
  for (const node of $("h1,h2,h3,h4,p")) {
    const text = lines($, node).join(" ");
    if (/^h[1-4]$/.test(node.name)) {
      if (year) break;
      year = Number(text.match(/^Avvikande öppettider\s+(20\d{2})/iu)?.[1]);
      continue;
    }
    if (!year) continue;
    const match = text.match(/^\d{1,2}\/(\d{1,2})(?:\/(20\d{2}))?$/u);
    if (match) {
      const month = Number(match[1]);
      if (match[2]) year = Number(match[2]);
      else if (previousMonth === 12 && month === 1) year += 1;
      previousMonth = month;
      date = dateOf(text, today, year);
      continue;
    }
    if (!date || !/^bad\s*(?:stängt|\d)/iu.test(text)) continue;
    const intervals = clockRanges(text);
    if (intervals === null) throw new Error("Invalid Kristinehamn holiday hours: " + text);
    addOverride(exceptions, family, date, intervals);
    addOverride(exceptions, lap, date, intervals);
    const regular = teachingWeek[(new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7];
    addOverride(exceptions, teaching, date, regular.flatMap(window => intervals.map(interval =>
      ({ start: Math.max(interval.start, window.start), end: Math.min(interval.end, window.end) }))
      .filter(interval => interval.start < interval.end)));
    date = undefined;
  }
  return { hours, exceptions };
}

function parseOrnahallenHours($, _venue, source, today) {
  const table = title => {
    const accordion = $("main .sv-collapsible-content").filter((_, node) =>
      normal($(node).children("p").first().text()).toLowerCase() === title.toLowerCase()).first();
    return accordion.find("table").first();
  };
  const term = normal(heading($, "^Öppettider .*terminen").text());
  const endText = term.match(/till och med (.+)/iu)?.[1];
  const validTo = endText && dateOf(endText, today);
  if (endText && !validTo) throw new Error("Unrecognized Örnahallen term end: " + endText);
  const weekly = (label, kind) => {
    const week = emptyWeek();
    for (const [day, text] of tableRows($, table(label)).slice(1)) {
      const name = day.match(weekdayStart)?.[0];
      if (!name) continue;
      const note = day.slice(name.length).trim();
      const intervals = clockRanges(text ?? "");
      if (intervals) week[weekdays.indexOf(name.toLowerCase())] = intervals.map(window => ({ ...window, ...(note && { note }) }));
    }
    return { ...makeGroup({ label, kind }, week, source), ...(validTo && { validTo }) };
  };
  const swim = weekly("Simhall", "swim");
  const entry = weekly("Reception", "entry");
  const gym = weekly("Gym", "gym");
  const exceptions = [];
  const anchor = validTo || today;
  const termYear = Number(term.match(/\b20\d{2}\b/u)?.[0]);
  const autumnTerm = term ? /höstterminen/iu.test(term) : Number(anchor.slice(5, 7)) >= 7;
  const springYear = (termYear || Number(anchor.slice(0, 4))) + Number(autumnTerm);
  const aliases = {
    långfredag: "långfredagen", "dag före trettondag jul": "trettondagsafton", "trettondag jul": "trettondagen",
    kristihimmelfärdsdag: "kristi himmelsfärd", "dag före kristihimmelfärdsdag": "dag före kristi himmelsfärd",
    "sveriges nationaldag": "nationaldagen",
  };
  for (const [label, text] of tableRows($, table("Avvikande öppettider")).slice(1)) {
    const provisional = dateOf(label, today, springYear);
    if (!provisional || !text) continue;
    const date = Number(provisional.slice(5, 7)) >= 7 && !/\b20\d{2}\b/u.test(label)
      ? dateOf(label, today, springYear - 1) : provisional;
    if (!date || date < addDays(today, -7)) continue;
    const dates = holidayDates(Number(date.slice(0, 4)));
    const name = label.split(/\s+[-–]\s+/u)[1]?.toLowerCase() ?? "";
    const holidayDate = name === "dag före midsommarafton" ? addDays(dates.midsommarafton, -1) :
      name === "dag före pingstafton" ? addDays(dates.pingstafton, -1) : dates[aliases[name] ?? name];
    const expectedDay = label.match(weekdayStart)?.[0].toLowerCase();
    const actualDay = weekdays[(new Date(date).getUTCDay() + 6) % 7];
    // The operator sometimes leaves outdated weekday or holiday labels next to the written dates.
    if ((holidayDate && date !== holidayDate) || (expectedDay && expectedDay !== actualDay)) continue;
    const closed = /^stäng[dt]$/iu.test(text);
    for (const group of [swim, entry]) {
      const parts = [...text.matchAll(/\b(reception|simhall)\s*(.*?)(?=\b(?:reception|simhall)\b|$)/giu)]
        .filter(([, label]) => label.toLowerCase() === group.label.toLowerCase());
      const intervals = parts.flatMap(([, , range]) => clockRanges(range) ?? []);
      if (!closed && !intervals.length && !parts.some(([, , range]) => /^stäng[dt]$/iu.test(range.trim()))) {
        throw new Error("Unrecognized Örnahallen special hours: " + text);
      }
      addOverride(exceptions, group, date, closed ? [] : intervals);
    }
  }
  return { hours: [swim, entry, gym], exceptions };
}

function parseJönköpingHours($, venue, source, today) {
  const weekdaysShort = weekdays.map(day => day.slice(0, 3));
  const dayIndex = line => weekdaysShort.indexOf(line.toLowerCase().slice(0, 3));
  const main = $("main");
  const [regular, ...dated] = main.find("table").toArray().map(table => tableRows($, table));
  const gate = makeGroup({ label: "Reception", kind: "entry" }, parseWeek(lines($,
    heading($, "^Receptionens öppettider").nextUntil("h1,h2,h3,h4", "p,ul"))), source);
  const value = (cells, columns, spec, datedRow = false) => {
    const column = columns.findIndex(name => new RegExp(datedRow ? spec.datedHeader ?? spec.column : spec.column, "iu").test(name));
    if (column < 0) return null;
    const content = cells[column] ?? "";
    if (!spec.prefix || datedRow) return content;
    return content.match(new RegExp(spec.prefix + "[^:]*:\\s*(.+?)(?=\\.\\s*(?:[A-ZÅÄÖ]|$)|$)", "iu"))?.[1] ?? null;
  };
  const windows = (raw, spec, label) => {
    const result = raw === null ? null : clockRanges(raw.replace(/(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2})-(\d{2})(?!\d)/gu, "$1.$2"));
    const restriction = label.match(/(?:vuxen|kvinno)kväll(?: från \d+ år)?/iu)?.[0];
    if (!restriction || spec.poolKind !== "lap" || !result?.some(interval => interval.start === 1080)) return result;
    return result.map(interval => interval.start >= 1080 ? { ...interval, restricted: true, note: restriction }
      : { ...interval, end: Math.min(interval.end, 1080) });
  };
  const groups = venue.groups.map(spec => {
    const week = emptyWeek();
    for (const [label, ...cells] of regular?.slice(1) ?? []) {
      const day = dayIndex(label);
      if (day >= 0) week[day] = windows(value(cells, regular[0].slice(1), spec), spec, label);
    }
    return makeGroup(spec, week, source);
  });
  const exceptions = [];
  const specialHeadings = main.find("h2").toArray().filter(node => /^Öppettider vecka \d+/iu.test(normal($(node).text())));
  for (const [index, title] of specialHeadings.entries()) {
    const dates = normal($(title).text()).match(/(\d{1,2})(?:\/(\d{1,2}))?\s*[-–]\s*(\d{1,2})\/(\d{1,2})/u);
    if (!dates || !dated[index]) throw new Error("Missing holiday week timetable");
    const start = dateOf(dates[1] + "/" + (dates[2] ?? dates[4]), today);
    const end = dateOf(dates[3] + "/" + dates[4], today);
    if (!start || !end || addDays(start, 6) !== end || new Date(start).getUTCDay() !== 1) continue;
    const daysFor = label => {
      const span = label.match(/(?<!\d)(\d{1,2})[-–](\d{1,2})\/(\d{1,2})/u);
      const explicit = (span ? [span[1] + "/" + span[3], span[2] + "/" + span[3]]
        : label.match(/(?<!\d)\d{1,2}\/\d{1,2}/gu) ?? []).map(date => dateOf(date, today));
      const named = [...label.toLowerCase().matchAll(/\b(mån|tis|ons|tor|fre|lör|sön)\p{L}*/gu)]
        .map(match => addDays(start, weekdaysShort.indexOf(match[1])));
      const valid = explicit.filter(date => date >= start && date <= end);
      // Some rows retain dates from another week. The named weekday inside the published week disambiguates them.
      return explicit.length && valid.length === explicit.length ? valid : named;
    };
    const block = $(title).closest(".sol-js-collapsible-header").parent().parent();
    for (const line of lines($, block.find("p"))) {
      const schedule = line.replace(/^Receptionens öppettider.*$/iu, "").trim();
      if (/^(?:från och med|motionsim? och)/iu.test(schedule)) continue;
      const intervals = clockRanges(schedule.replace(/\d{1,2}\s*[-–]\s*\d{1,2}\/\d{1,2}|\d{1,2}\/\d{1,2}/gu, ""));
      if (!intervals) continue;
      for (const date of daysFor(schedule)) {
        addOverride(exceptions, gate, date, intervals);
        for (const [groupIndex, spec] of venue.groups.entries()) {
          if (spec.datedFromReception) addOverride(exceptions, groups[groupIndex], date,
            intervals.map(interval => ({ ...interval, end: interval.end + spec.datedFromReception })));
        }
      }
    }
    const [columns, ...rows] = dated[index];
    for (const [label, ...cells] of rows) {
      for (const [groupIndex, spec] of venue.groups.entries()) {
        if (spec.datedFromReception) continue;
        const intervals = windows(value(cells, columns.slice(1), spec, true), spec, label);
        for (const date of daysFor(label)) addOverride(exceptions, groups[groupIndex], date, intervals);
      }
    }
  }
  const holidays = ["julafton", "juldagen", "nyårsdagen"].map(name => ({ name, kind: "closed" }));
  const notices = [];
  for (const title of main.find("h2").toArray()) {
    const year = normal($(title).text()).match(/^Avvikande öppettider i bassäng (20\d{2})$/iu)?.[1];
    if (!year) continue;
    const block = $(title).closest(".sol-js-collapsible-header").parent().parent();
    for (const table of block.find("table").toArray()) {
      const preamble = lines($, $(table).prevUntil("table", "p"));
      if (!preamble.some(line => /^Under nedanstående datum, tider och bassänger är det stängt för allmänheten\.?$/iu.test(line))) continue;
      const [columns, ...rows] = tableRows($, table);
      if (columns?.join("|") !== "Datum|Tid|Bassäng|Aktivitet") continue;
      for (const [label, time, pool] of rows) {
        if (pool !== "Hoppbassängen") continue;
        const date = dateOf(label, today, year);
        if (!date || date < today || dayIndex(label) !== (new Date(date).getUTCDay() + 6) % 7 ||
          !time || !clockRanges(time)?.length) continue;
        const span = time.replace(/\s*[-–]\s*/gu, "–");
        notices.push({ from: date, to: date, text: `Hoppbassängen är stängd för allmänheten kl. ${span}.`, url: source.url });
      }
    }
  }
  return { hours: [...groups, gate], exceptions, holidays, notices };
}

function parseLammhultSummer($, venue, source, today) {
  const season = lines($, $("p")).map(line => line.match(/^Under (20\d{2}) har Lammhultsbadet öppet (.+)$/iu)).find(Boolean);
  if (!season) throw new Error("Missing published Lammhultsbadet season");
  const year = Number(season[1]);
  const periods = season[2].matchAll(/(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)\s+(.+?)(?=,\s*\d|\s+samt\s+\d|$)/giu);
  const blocks = Array.from(periods, ([, start, end, schedule]) => {
    const times = {};
    for (const [, type, time] of schedule.matchAll(/(vardagar|helger)\s+(?:klockan|kl\.?)\s+([\d.:]+\s*[-–]\s*[\d.:]+)/giu)) {
      times[type.toLowerCase()] = clockRanges(time.replace(/\.$/u, ""));
    }
    if (!times.helger?.length) throw new Error("Missing Lammhultsbadet weekend hours");
    return {
      from: dateOf(start, today, year),
      to: dateOf(end, today, year),
      week: weekdays.map((_, day) => (day < 5 ? times.vardagar : times.helger) ?? []),
    };
  });
  const result = publishedSummer(blocks, year, today, source);
  if (/stängt\s+midsommarafton/iu.test($("body").text())) {
    const midsummer = holidayDates(year).midsommarafton;
    for (const date of result.exceptions ?? []) if (date.from === midsummer) date.intervals = [];
  }
  return result;
}

function parseLuleaIndoor($, venue, source, today) {
  const tables = $("main table");
  const regular = tables.filter((_, table) => /^Öppettider (?:bassänger|på)/iu.test(normal($(table).find("caption").text()))).first();
  const changes = tables.filter((_, table) => /^Avvikande öppettider/iu.test(normal($(table).find("caption").text()))).first();
  const admissions = tables.filter((_, table) => /^Öppettider café och kassa$/iu.test(normal($(table).find("caption").text()))).first();
  const exceptions = [];
  const notices = [];
  const weekFor = (rows, column, label) => {
    if (column < 1) throw new Error("Missing Luleå hours for " + label);
    const week = emptyWeek();
    for (const [weekday, ...cells] of rows) {
      const index = weekdays.indexOf(weekday.toLowerCase());
      if (index < 0) continue;
      const value = cells[column - 1] ?? "";
      const windows = clockRanges(value) ?? (/^Ej motionssim$/iu.test(value) ? [] : null);
      const modes = [...value.matchAll(/((?:Endast )?(?:motionssim(?: och lek)?|lek))\*?:\s*(.+?)(?=\s+(?:Endast )?(?:motionssim(?: och lek)?|lek)\*?:|$)/giu)];
      const labels = new Map(modes.flatMap(([, mode, text]) => (clockRanges(text) ?? []).map(interval => [interval.start, mode])));
      week[index] = windows?.map(interval => labels.has(interval.start) ? { ...interval, note: labels.get(interval.start) } : interval) ?? null;
    }
    return week;
  };
  const [columns, ...rows] = tableRows($, regular);
  if (!columns || !changes.length) throw new Error("Missing Luleå pool or exception table");
  const hours = venue.groups.map(spec => makeGroup(spec, weekFor(rows,
    columns.findIndex(column => new RegExp(spec.heading, "iu").test(column)), spec.label), source));
  if (admissions.length) {
    const [, ...rows] = tableRows($, admissions);
    hours.push(makeGroup({ label: "Insläpp", kind: "entry" }, weekFor(rows, 1, "Insläpp"), source));
  }
  let year;
  for (const [label, value, reason] of tableRows($, changes).slice(1)) {
    if (/^20\d{2}$/u.test(label)) {
      year = Number(label);
      continue;
    }
    const from = year && dateOf(label, today, year);
    if (!from) continue;
    const repeated = value?.match(/^Stängt på (måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)ar$/iu);
    if (repeated && /framåt/iu.test(label)) {
      const day = weekdays.indexOf(repeated[1].toLowerCase());
      for (let date = from; date < addDays(today, 40); date = addDays(date, 1)) {
        if ((new Date(date).getUTCDay() + 6) % 7 === day) exceptions.push({ from: date, to: date, intervals: [] });
      }
      continue;
    }
    const intervals = clockRanges(value ?? "");
    if (!intervals) throw new Error("Unrecognized Luleå exception: " + label + " " + value);
    exceptions.push({ from, to: from, intervals });
    if (from >= today && reason && /tävling|underhåll|träningsläger/iu.test(reason)) {
      notices.push({ from, to: from, text: reason, url: source.url });
    }
  }
  const noticesTitle = $("main h2,main h3,main p").filter((_, node) => /^Aktuellt på badet$/iu.test(normal($(node).text()))).first();
  const current = lines($, noticesTitle.nextAll("p"));
  const subtract = (intervals, closed) => intervals.flatMap(interval =>
    interval.start < closed.end && closed.start < interval.end
      ? [{ ...interval, end: Math.min(interval.end, closed.start) }, { ...interval, start: Math.max(interval.start, closed.end) }]
        .filter(part => part.start < part.end)
      : [interval]);
  const isoWeek = date => {
    const thursday = new Date(addDays(date, 3 - (new Date(date).getUTCDay() + 6) % 7));
    return Math.ceil((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1) + 86_400_000) / (7 * 86_400_000));
  };
  const applyClosed = (date, closed) => {
    const dated = exceptions.find(exception => exception.from === date && !exception.label)?.intervals;
    const day = (new Date(date).getUTCDay() + 6) % 7;
    for (const group of hours) addOverride(exceptions, group, date, subtract(dated ?? group.week[day] ?? [], closed));
  };
  for (const [index, line] of current.entries()) {
    if (/^(?:Dambastun|Bubbelpoolen).*(?:trasig|stängd)/iu.test(line)) {
      notices.push({ text: line, url: source.url, ongoing: true });
    }
    const closure = line.match(/Stängt mellan\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
    const date = closure && dateOf(line, today);
    if (closure && date && date >= today && date <= addDays(today, 35)) {
      const [closed] = clockRanges(closure[1]) ?? [];
      if (closed) {
        applyClosed(date, closed);
        notices.push({ from: date, to: date, text: line, url: source.url });
      }
    }
    const course = line.match(/^Tisdagar vecka (\d{1,2})\s*[-–]\s*(\d{1,2}) \(med uppehåll vecka (\d{1,2})\)\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
    if (course) {
      const [, first, last, pause, times] = course;
      const [closed] = clockRanges(times) ?? [];
      for (let date = today; closed && date <= addDays(today, 35); date = addDays(date, 1)) {
        const week = isoWeek(date);
        if (new Date(date).getUTCDay() === 2 && week >= Number(first) && week <= Number(last) && week !== Number(pause)) applyClosed(date, closed);
      }
    }
    if (/^Multibassängen är abonnerad/i.test(line)) {
      const pool = hours.find(group => group.label === "Multibassängen");
      for (const [, weekday, times] of (current[index + 1] ?? "").matchAll(/(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)ar\s+(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/giu)) {
        const day = weekdays.indexOf(weekday.toLowerCase());
        const [closed] = clockRanges(times) ?? [];
        if (closed && pool?.week[day]) pool.week[day] = subtract(pool.week[day], closed);
      }
    }
  }
  return { hours, exceptions, notices };
}

function parseLuleaSummer($, venue, source, today) {
  const title = heading($, "^Öppettider (?:20\\d{2}|Arcusbadet)$");
  const rows = title.is("h2") && title.next("p").length
    ? lines($, title.nextUntil("h1,h2,h3", "p"))
    : lines($, title.closest(".sv-text-portlet").nextUntil(".sv-text-portlet:has(h2,h3)").find("p"));
  const dates = rows.find(row => /\d{1,2} \p{L}+\s*[-–]\s*\d{1,2} \p{L}+/u.test(row))
    ?.match(/(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)(?:\s+(20\d{2}))?/u);
  const year = Number(dates?.[3] ?? title.text().match(/20\d{2}/u)?.[0]);
  const everyday = rows.find(row => /^(?:Måndag\s*[-–]\s*söndag|\d{1,2}[.:]\d{2})/iu.test(row));
  const windows = everyday && clockRanges(everyday.replace(/\.$/u, ""));
  if (!dates || !year || !windows?.length) throw new Error("Missing published summer hours for " + venue.name);
  const result = publishedSummer([{ from: dateOf(dates[1], today, year), to: dateOf(dates[2], today, year),
    week: Array(7).fill(windows) }], year, today, source);
  for (const row of rows.filter(row => /stängt/iu.test(row))) {
    for (const label of row.matchAll(/\b\d{1,2}\/\d{1,2}\b/gu)) {
      const date = dateOf(label[0], today, year);
      const exception = result.exceptions?.find(exception => exception.from === date);
      if (exception) exception.intervals = [];
    }
  }
  if (venue.operator === "Luleå kommun") {
    const rule = rows.find(row => /enbart motionssim/iu.test(row));
    if (rule) result.hours[0].notes.push(rule);
  }
  return result;
}

function lugnetSchedule($) {
  const module = $(".sv-opening-hours").first().attr("id")?.replace(/^svid/u, "").replace("_", ".");
  const script = $("script").toArray().map(node => $(node).text())
    .find(text => text.includes(`registerInitialState('${module}',`) && text.includes('"landingPages"'));
  if (!script) throw new Error("Missing registered Lugnet opening hours");
  return JSON.parse(script.slice(script.indexOf("{"), script.lastIndexOf("}") + 1)).landingPages;
}

function parseLugnet($, venue, source, today) {
  const published = lugnetSchedule($);
  const exceptions = [];
  let closure;
  const hours = venue.groups.map(spec => {
    const area = published.find(row => row.title === spec.calendarTitle);
    if (area?.weekdays?.length !== 7 || !Array.isArray(area.daysOff)) throw new Error("Incomplete Lugnet calendar");
    const week = [...area.weekdays.slice(1), area.weekdays[0]].map(time => clockRanges(normal(time ?? "")));
    const group = makeGroup(spec, week, source);
    const expires = area.openingHoursValidTo?.slice(0, 10);
    if (/^20\d{2}-\d{2}-\d{2}$/u.test(expires ?? "")) group.validTo = expires;
    for (const { date, time } of area.daysOff) {
      if (!/^20\d{2}-\d{2}-\d{2}$/u.test(date) || date < addDays(today, -7)) continue;
      const windows = clockRanges(normal(time ?? ""));
      if (windows === null) throw new Error("Unrecognized Lugnet dated hours");
      addOverride(exceptions, group, date, windows);
    }
    if (venue.environment === "outdoor" && area.weekdays.every(time => /stängt för säsongen/iu.test(time)) &&
      !exceptions.some(item => item.to >= today && item.intervals.length)) {
      closure = { text: normal(area.weekdays[0]), url: source.url };
    }
    return group;
  });
  return { hours, exceptions, closure };
}

function lugnetEventHours(venue, html, today) {
  const $ = load(html);
  const row = lines($, $(".pagecontent li")).find(line => /^badhuset är stängt\b/iu.test(line));
  const period = row?.match(/(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})/u);
  const year = Number(new URL(venue.exceptionsUrl).pathname.match(/20\d{2}/u)?.[0]);
  if (!period || !year) throw new Error("Unrecognized Lugnet championship closure");
  const from = dateOf(period[1], today, year);
  const to = dateOf(period[2], today, year);
  if (!from || !to || from > to) throw new Error("Invalid Lugnet championship dates");
  return { exceptions: [{ from, to, intervals: [] }],
    notices: [{ from, to, text: "Badhuset är stängt under skid-VM.", url: venue.exceptionsUrl }] };
}

function parseBjursas($, _venue, source, today) {
  const content = $(".pagecontent");
  const text = lines($, content).join(" ");
  const season = text.match(/öppnar (\d{1,2} \p{L}+ 20\d{2}), stänger (\d{1,2} \p{L}+ 20\d{2})/iu);
  if (!season) throw new Error("Missing Bjursåsbadet season dates");
  const validFrom = dateOf(season[1], today);
  const validTo = dateOf(season[2], today);
  if (!validFrom || !validTo || validFrom > validTo) throw new Error("Invalid Bjursåsbadet season");
  const week = Array.from({ length: 7 }, () => []);
  const rows = lines($, content.find("li")).filter(line => /^(?:onsdagar|torsdagar|fredagar)\s*:/iu.test(line));
  if (rows.length !== 3) throw new Error("Missing Bjursåsbadet public swimming sessions");
  for (const row of rows) {
    const day = weekdays.indexOf(row.toLowerCase().split(":")[0].replace(/ar$/u, ""));
    const label = row.match(/:\s*(Familjebad|Damer|Herrar)\b/iu)?.[1];
    const window = clockRanges(row.replace(/\.$/u, ""));
    if (day < 0 || !label || window?.length !== 1) throw new Error("Unrecognized Bjursåsbadet public swim session");
    week[day] = window.map(interval => ({ ...interval, note: label, ...(/^(?:damer|herrar)$/iu.test(label) && { restricted: true }) }));
  }
  const group = { ...makeGroup({ label: "Simhall", kind: "swim" }, week, source), validFrom, validTo };
  const exceptions = [];
  const notices = [];
  const maintenance = text.match(/hålla stängt från och med (\d{1,2} \p{L}+)\s*[-–]?\s*(20\d{2}) till och med (\d{1,2} \p{L}+)\s*[-–]?\s*(20\d{2}) på grund av planerat underhållsarbete/iu);
  if (maintenance) {
    const from = dateOf(maintenance[1], today, Number(maintenance[2]));
    const to = dateOf(maintenance[3], today, Number(maintenance[4]));
    if (!from || !to || from > to) throw new Error("Invalid Bjursåsbadet maintenance dates");
    exceptions.push({ from, to, intervals: [] });
    notices.push({ from, to, text: "Bjursåsbadet är stängt för planerat underhåll.", url: source.url });
  }
  if (/dag före röd dag, röd dag eller skollov är badet stängt/iu.test(text)) {
    for (const year of new Set([Number(validFrom.slice(0, 4)), Number(validTo.slice(0, 4))])) {
      const dates = holidayDates(year);
      for (const name of publicHolidays) {
        const date = dates[name];
        for (const closed of [addDays(date, -1), date]) {
          if (closed >= validFrom && closed <= validTo) addOverride(exceptions, group, closed, []);
        }
      }
    }
  }
  return { hours: [group], exceptions, notices };
}

function bjursasSchoolHolidayHours(venue, html, today, hours) {
  const $ = load(html);
  const group = hours[0];
  const exceptions = [];
  let inSchool = false;
  let found = false;
  let lastDay;
  const close = (from, to) => {
    if (!from || !to || from > to || to < group.validFrom || from > group.validTo) return;
    exceptions.push({ from, to, intervals: [] });
  };
  for (const node of $(".pagecontent").find("h2,table").toArray()) {
    if (node.name === "h2") inSchool = normal($(node).text()) === "Falu kommuns grundskolor";
    if (!inSchool || node.name !== "table") continue;
    const year = Number($(node).find("caption,h3").first().text().match(/20\d{2}/u)?.[0]);
    if (!year) continue;
    found = true;
    for (const [label, event] of tableRows($, node)) {
      if (/^(?:skolstart|terminsavslutning)/iu.test(event ?? "")) {
        const date = dateOf(label, today, year);
        if (date && lastDay && /^skolstart/iu.test(event)) close(addDays(lastDay, 1), addDays(date, -1));
        lastDay = /^terminsavslutning/iu.test(event) ? date : undefined;
      }
      if (!/(?:sportlov|påsklov|höstlov|lovdag)/iu.test(event ?? "")) continue;
      const range = label.match(/^(\d{1,2})(?:\s+(\p{L}+))?\s*[-–]\s*(\d{1,2})\s+(\p{L}+)/u);
      const from = dateOf(range ? `${range[1]} ${range[2] ?? range[4]}` : label, today, year);
      const to = range ? dateOf(`${range[3]} ${range[4]}`, today, year) : from;
      close(from, to);
    }
  }
  if (!found) throw new Error("Missing Falu school term calendar");
  return { exceptions, notices: [] };
}

function parseStromsundIndoor($, venue, source, today) {
  const title = heading($, "^öppettider allmänna badet i " + venue.district + "$");
  const rows = lines($, title.nextUntil("h2").filter("p,ul"));
  const terms = rows.find(row => row.includes("reservation för ändringar") && row.includes("–"));
  const dates = Array.from((terms ?? "").matchAll(/(\d{1,2}\s+\p{L}+)\s*[–-]\s*(\d{1,2}\s+\p{L}+)\s+(20\d{2})/gu),
    ([, start, end, year]) => [dateOf(start, today, Number(year)), dateOf(end, today, Number(year))]);
  if (!dates.length || dates.some(([from, to]) => !from || !to || to < from)) throw new Error("Missing Strömsund swimming terms");

  const week = Array.from({ length: 7 }, () => []);
  let day = -1;
  let closed = false;
  for (const row of rows) {
    const weekday = row.match(weekdayStart)?.[0].toLowerCase();
    if (weekday) {
      day = weekdays.indexOf(weekday);
      closed = /tillfälligt stängt/iu.test(row);
    }
    const intervals = clockRanges(row);
    if (day < 0 || !intervals?.length || closed) continue;
    const note = row.replace(/^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}\s*/u, "");
    const restricted = /pensionärsbad|småbarnsbad/iu.test(note);
    week[day].push(...intervals.map(interval => ({ ...interval, note, ...(restricted ? { restricted } : {}) })));
  }
  if (!week.some(intervals => intervals.length)) throw new Error("Missing Strömsund public swimming hours");
  const group = makeGroup({ label: "Allmänbad", kind: "swim" }, week, source);
  const hours = dates.map(([validFrom, validTo]) => ({
    ...group, label: validFrom.slice(5, 7) === "08" ? "Allmänbad hösttermin" : "Allmänbad vårtermin", validFrom, validTo,
  }));
  const exceptions = [];
  const notices = [];
  const addClosure = (from, to, text, intervals = []) => {
    if (!from || !to || from > to || to < today) return;
    const activeGroup = hours.find(hour => hour.validFrom <= from && from <= hour.validTo);
    exceptions.push({ from, to, kind: group.kind, ...(intervals.length && activeGroup ? { label: activeGroup.label } : {}), intervals });
    notices.push({ from, to, text, url: source.url });
  };

  const holidayList = heading($, "^följande tider är simhallarna stängda").nextUntil("h2").filter("ul");
  for (const row of lines($, holidayList)) {
    const currentYear = Number((/oktober|december/iu.test(row) ? dates[0][0] : dates.at(-1)[1]).slice(0, 4));
    const full = [...row.matchAll(/\b\d{1,2}\s+\p{L}+(?:\s+20\d{2})?/gu)].map(match => match[0]);
    if (/skärtorsdag/iu.test(row) && full.length === 1) {
      const firstDay = row.match(/(\d{1,2})\s+\p{L}+\s*[-–]/u)?.[1];
      if (firstDay) full.unshift(firstDay + " " + full[0].split(/\s+/u)[1]);
    }
    const from = dateOf(full[0] ?? "", today, currentYear);
    const end = dateOf(full.at(-1) ?? "", today, currentYear);
    addClosure(from, /^julstängt/iu.test(row) && end ? addDays(end, -1) : end, row);
  }

  if (dates.length === 2) {
    addClosure(addDays(dates[0][1], 1), addDays(dates[1][0], -1), "Terminsuppehåll för allmänbad");
  }

  const current = heading($, "^aktuellt just nu").closest(".sv-text-portlet");
  for (const row of lines($, current.find("li"))) {
    if (!row.includes("Allmänna badet i " + venue.district) || !/\bstängt\b/iu.test(row)) continue;
    const mentions = row.matchAll(/\b(lördag|söndag|måndag|tisdag|onsdag|torsdag|fredag)\s+(\d{1,2}\s+\p{L}+(?:\s+20\d{2})?)/giu);
    for (const [, dayName, text] of mentions) {
      const date = dateOf(text, today);
      const intervals = dayName.toLowerCase() === "torsdag" && /endast pensionärsbadet är öppet/iu.test(row)
        ? week[3].filter(interval => /pensionärsbad/iu.test(interval.note)) : [];
      addClosure(date, date, row, intervals);
    }
  }
  const rules = heading($, "^ordningsregler\\s*i simhallarna$").nextUntil("h2");
  const admission = $("main p").toArray().map(node => normal($(node).text())).find(text =>
    /^(?:gratis bad|fri entré) i alla simhallar[.!]?$/iu.test(text));
  const visitNotes = lines($, rules.filter("ul,p")).filter(text =>
    /^max \d+ personer får bada samtidigt/iu.test(text) || /barn under \d+ år.*ansvarig vuxen/iu.test(text));
  return { hours, exceptions, notices, visit: { notes: [admission, ...visitNotes].filter(Boolean), links: [] } };
}

const stromsundBookingUrl = "https://www.stromsund.se/1666.html";

export function stromsundPoolBooking(html, district) {
  const $ = load(html);
  const heading = $("main h2").filter((_, node) => normal($(node).text()) === district);
  if (heading.length !== 1) return;
  const pools = heading.nextUntil("h2").filter("p").filter((_, node) => /\bsimhall\b/iu.test(lines($, node).join(" ")));
  if (pools.length !== 1) return;
  const booking = normal(pools.next("ul").children("li").first().text());
  if (!/^bokning:\s*\S/iu.test(booking) || booking.length > 200) return;
  const anchor = heading.attr("id");
  return { title: booking.replace(/^bokning:/iu, "Bokning av simhallen:"), url: stromsundBookingUrl + (anchor ? "#" + encodeURIComponent(anchor) : "") };
}

function parseStromsundOutdoor($, _venue, source, today) {
  const table = $("main").length ? $("main table") : $("table");
  const rows = tableRows($, table.first());
  const title = rows.find(([text]) => /^utomhusbadet är öppet/iu.test(text))?.[0];
  const season = title?.match(/(\d{1,2}\s+\p{L}+)\s+(?:till|[-–])\s+(\d{1,2}\s+\p{L}+)\s+(20\d{2})/u);
  const from = season && dateOf(season[1], today, Number(season[3]));
  const to = season && dateOf(season[2], today, Number(season[3]));
  const weekdays = clockRanges(rows.find(([text]) => /^måndag till fredag$/iu.test(text))?.[1] ?? "");
  const weekends = clockRanges(rows.find(([text]) => /^helger\b/iu.test(text))?.[1] ?? "");
  if (!from || !to || from > to || !weekdays?.length || !weekends?.length) throw new Error("Missing Strömsund outdoor pool season");
  const year = Number(to.slice(0, 4));
  const closure = today < from ? { from: String(year) + "-01-01", to: addDays(from, -1), text: "Stängt för säsongen", url: source.url }
    : today > to && today.slice(0, 4) === String(year) ? { from: addDays(to, 1), to: String(year) + "-12-31", text: "Stängt för säsongen", url: source.url }
      : undefined;
  const group = makeGroup({ label: "Friluftsbadet", kind: "swim" }, [...Array(5).fill(weekdays), weekends, weekends], source);
  const exceptions = [];
  const midsummer = holidayDates(year).midsommarafton;
  if (from <= midsummer && midsummer <= to) addOverride(exceptions, group, midsummer, weekends);
  return { hours: [{ ...group, validFrom: from, validTo: to }], exceptions, closure };
}

function parseBotkyrka($, source, today) {
  const specs = [
    { label: "Motionssim", kind: "swim", poolKind: "lap" },
    { label: "Bad och lek", kind: "swim", poolKind: "leisure" },
    { label: "Gym", kind: "gym" },
    { label: "Reception", kind: "entry" },
  ];
  const tables = $("main table").toArray().map(table => ({
    title: normal($(table).prevAll("h2,h3").first().text()),
    rows: tableRows($, table),
  })).filter(({ rows: [header] }) => header?.length === 5 && /motionssim/iu.test(header[1]) && /reception/iu.test(header[4]));
  const ordinary = tables.find(({ rows: [, row] }) => row && /^mån\.?$/iu.test(row[0]))?.rows;
  const hours = specs.map((spec, column) => {
    const week = emptyWeek();
    for (const [label, ...cells] of ordinary?.slice(1) ?? []) {
      const day = weekdays.findIndex(weekday => weekday.startsWith(label.toLowerCase().replace(/\.$/u, "")));
      if (day >= 0) week[day] = clockRanges(cells[column] ?? "");
    }
    return makeGroup(spec, week, source);
  });
  const softSwimAge = lines($, $("main p")).find(row => /^\*?Softsim från/iu.test(row))
    ?.match(/(?:åldersgräns )?från (\d+) år/iu)?.[1];
  const exceptions = [];
  for (const { title, rows } of tables.filter(table => /^Julöppettider\b/iu.test(table.title))) {
    const season = title.match(/\b(20\d{2})\s*[-–/]\s*(20\d{2})\b/u);
    if (!season || Number(season[2]) !== Number(season[1]) + 1) continue;
    for (const [label, ...cells] of rows.slice(1)) {
      const fixedDates = [["julafton","24 dec"], ["juldagen","25 dec"], ["annandagjul","26 dec"],
        ["nyårsafton","31 dec"], ["nyårsdagen","1 jan"], ["trettondagen","6 jan"]];
      const condensed = label.toLowerCase().replace(/[^\p{L}]/gu, "");
      const candidates = dateOf(label, today) ? [label] : fixedDates.filter(([name]) => condensed.includes(name))
        .map(([, date]) => date);
      const dates = candidates.map(value => {
        const month = dateOf(value, today)?.slice(5, 7);
        const year = month === "12" ? season[1] : month === "01" ? season[2] : undefined;
        const date = year && dateOf(value, today, Number(year));
        return date && date.slice(0, 4) === year && date >= today ? date : undefined;
      }).filter(Boolean);
      if (!dates.length) continue;
      const byColumn = hours.map((_, column) => {
        const time = cells[column] ?? "";
        const softSwim = column === 0 && softSwimAge && time.match(/\bSoftsim\s+(.+)$/iu);
        const intervals = clockRanges(softSwim ? time.slice(0, softSwim.index) : time);
        const session = softSwim && outdoorClockRanges(softSwim[1])?.[0];
        if (softSwim && !session) throw new Error("Unrecognized Botkyrka holiday Softsim hours: " + time);
        return session && intervals ? intervals.flatMap(window => {
          const start = Math.max(window.start, session.start);
          const end = Math.min(window.end, session.end);
          if (start >= end) return [window];
          return [
            { ...window, end: start },
            { start, end, restricted: true, note: `Softsim från ${softSwimAge} år` },
            { ...window, start: end },
          ].filter(slot => slot.start < slot.end);
        }) : intervals;
      });
      for (const date of dates) {
        for (const [column, group] of hours.entries()) addOverride(exceptions, group, date, byColumn[column]);
      }
    }
  }
  return { hours, exceptions };
}

function isoWeekStart(year, week) {
  const fourth = year + "-01-04";
  return addDays(fourth, (week - 1) * 7 - (new Date(fourth).getUTCDay() + 6) % 7);
}

function parseGullringen($, _venue, source) {
  const headingPattern = /^Öppettider\s+(20\d{2})\s+(?:(f\.?\s*o\.?\s*m\.?)\s*)?(?:vecka\s*|v\.?\s*)(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/iu;
  const titles = $("p,h2,h3,h4").toArray().filter(node => headingPattern.test(normal($(node).text())));
  const weekdayNames = /^(månd|tisd|onsd|torsd|fred|lörd|sönd)(?:ag)?\.?\s+/iu;
  const weekdayIndex = ["månd", "tisd", "onsd", "torsd", "fred", "lörd", "sönd"];
  const hours = [];
  const exceptions = [];
  for (const title of titles) {
    const [, yearText, ongoing, firstWeek, lastWeek = firstWeek] = normal($(title).text()).match(headingPattern);
    const year = Number(yearText);
    if (Number(firstWeek) < 1 || Number(lastWeek) > 53 || Number(firstWeek) > Number(lastWeek)) {
      throw new Error("Invalid Gullringen schedule weeks");
    }
    const rows = lines($, $(title).parent());
    const cutoff = Number(rows.find(row => /gå upp ur bassängen/iu.test(row))
      ?.match(/(\d+)\s+minuter?\s+innan stängning/iu)?.[1] ?? 0);
    const sessions = emptyWeek();
    let day = -1;
    for (const row of rows) {
      const weekday = row.match(weekdayNames);
      if (weekday) {
        day = weekdayIndex.indexOf(weekday[1].toLowerCase());
        sessions[day] = [];
      }
      if (day < 0 || !/^(?:\d|\p{L}+\s+\d)|stäng[dt]/iu.test(row)) continue;
      const parts = clockRanges(row.replace(/(?<=\d),(?=\d{2})/gu, "."));
      if (!parts?.length) continue;
      const adults = /vuxensim|simma lugnt.*\bvuxna\b/iu.test(row);
      const note = row.match(/vuxensim\s*&\s*crawl|simma lugnt(?:\s*\([^)]*\))?/iu)?.[0];
      sessions[day].push(...parts.map(interval => ({ ...interval, class: /vattengympa/iu.test(row),
        ...(adults && { restricted: true, note: normal(note) }) })));
    }
    if (sessions.some(day => day === null) || !sessions.some(day => day.some(interval => !interval.class))) {
      throw new Error("Incomplete Gullringen opening hours");
    }
    const week = sessions.map(day => {
      const closingTime = Math.max(0, ...day.map(interval => interval.end)) - cutoff;
      return day.filter(interval => !interval.class).map(({ class: _class, ...interval }) =>
        ({ ...interval, end: Math.min(interval.end, closingTime) })).filter(({ start, end }) => start < end);
    });
    const group = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
    const from = isoWeekStart(year, Number(firstWeek));
    if (ongoing) {
      hours.push({ ...group, validFrom: from, validTo: year + "-12-31" });
      continue;
    }
    const to = addDays(isoWeekStart(year, Number(lastWeek)), 6);
    for (let date = from; date <= to; date = addDays(date, 1)) {
      addOverride(exceptions, group, date, week[(new Date(date).getUTCDay() + 6) % 7]);
    }
  }
  if (!hours.length) {
    if (!exceptions.length) throw new Error("Missing Gullringen opening hours");
    hours.push(makeGroup({ label: "Simhall", kind: "swim" }, emptyWeek(), source));
  }
  return { hours, exceptions };
}

function parseGrodis($, _venue, source, today) {
  const rows = lines($, $("main").length ? $("main") : $("body"));
  const publication = rows.map(row => row.match(
    /(?:från|öppnar(?: för säsongen)?(?: den)?)\s+(\d{1,2}\s+\p{L}+)(?:\s+(20\d{2}))?\s*(?:[-–]|till och med|till|och stänger(?: den)?)\s*(?:den\s+)?(\d{1,2}\s+\p{L}+)(?:\s+(20\d{2}))?/iu,
  )).find(match => match?.[2] || match?.[4]);
  const closed = rows.map(row => row.match(/stängd för säsongen\s+(20\d{2})/iu)).find(Boolean);
  const year = Number(publication?.[2] ?? publication?.[4]);
  if (publication && (!closed || year > Number(closed[1]))) {
    const from = dateOf(publication[1], today, year);
    const to = dateOf(publication[3], today, year);
    const daily = rows.filter(row => /öppet dagligen/iu.test(row))
      .map(row => clockRanges(row.replace(/\.$/u, ""))).find(value => value?.length);
    if (!from || !to || !daily) throw new Error("Incomplete published Grodis season");
    return publishedSummer([{ from, to, week: Array(7).fill(daily) }], year, today, source);
  }
  if (closed) {
    const reopening = rows.map(row => row.match(/öppnar igen i\s+(\p{L}+)\s+(20\d{2})/iu)).find(Boolean);
    const resumeMonth = reopening && dateOf("1 " + reopening[1], today, Number(reopening[2]));
    if (!resumeMonth || today < resumeMonth) return { closure: {
      ...(resumeMonth && { to: addDays(resumeMonth, -1) }),
      text: "Stängt för säsongen", url: source.url,
    } };
  }
  return { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)] };
}

function parseSorseleHours($, _venue, source, today) {
  const table = $("main table").filter((_, node) => /allmänt bad.*motionssim.*minibad/iu.test(normal($(node).text()))).first();
  const columns = [
    { label: "Allmänt bad", kind: "swim" },
    { label: "Motionssim", kind: "swim", poolKind: "lap" },
    { label: "Minibad", kind: "swim", poolKind: "teaching" },
  ];
  const hours = columns.map(column => makeGroup(column, emptyWeek().fill([]), source));
  const exceptions = [];
  const days = new Set();
  const year = Number(today.slice(0, 4));
  const end = addDays(today, 120);
  table.find("tr").each((_, row) => {
    const cells = $(row).children("th,td");
    const name = normal(cells.first().text());
    const day = weekdays.indexOf(name.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) return;
    if (cells.length !== columns.length + 1 || days.has(day)) throw new Error("Unrecognized Sorsele swimming schedule row");
    days.add(day);
    const parity = name.toLowerCase().match(/\b(jämna|udda)\s+veckor\b/u)?.[1];
    for (const [index, group] of hours.entries()) {
      const ranges = lines($, cells.eq(index + 1)).flatMap(line => {
        const intervals = clockRanges(line);
        if (intervals === null) throw new Error("Unrecognized Sorsele swimming time");
        return intervals;
      });
      if (!parity) {
        group.week[day] = ranges;
        continue;
      }
      if (!ranges.length) continue;
      for (const scheduleYear of [year - 1, year, year + 1]) {
        for (let week = parity === "udda" ? 1 : 2; week <= 53; week += 2) {
          const weekStart = isoWeekStart(scheduleYear, week);
          if (weekStart >= isoWeekStart(scheduleYear + 1, 1)) break;
          const date = addDays(weekStart, day);
          if (date >= today && date <= end) addOverride(exceptions, group, date, ranges);
        }
      }
    }
  });
  if (days.size < 6) throw new Error("Incomplete Sorsele swimming schedule");
  return { hours, exceptions };
}

function parseBjurholmHours($, _venue, source) {
  const text = normal($("main").text());
  if (/simhallen är (?:nu )?stängd för sommaren/iu.test(text)) {
    return { closure: { text: "Stängt för sommaren", url: source.url } };
  }
  const table = $("main table").toArray().map(node => tableRows($, node))
    .find(rows => rows[0]?.[0].startsWith("Måndag"));
  if (!table) throw new Error("Missing Bjurholm swimming schedule");
  const groups = [
    { label: "Familjebad", kind: "swim" },
    { label: "Motionssim", kind: "swim", poolKind: "lap" },
    { label: "Bebis- och småbarnsbad", kind: "swim", poolKind: "leisure" },
  ];
  const hours = groups.map(group => makeGroup(group, emptyWeek().map(() => []), source));
  let day = -1;
  for (const [activity, time] of table) {
    const weekday = weekdays.indexOf(activity.match(weekdayStart)?.[0].toLowerCase());
    if (weekday >= 0) {
      day = weekday;
      continue;
    }
    const group = /^(?:familjebad|allmänbad)/iu.test(activity) ? hours[0]
      : /^motionssim/iu.test(activity) ? hours[1]
      : /bebis|småbarnsbad/iu.test(activity) ? hours[2] : undefined;
    if (!group || day < 0) continue;
    const intervals = clockRanges(time ?? "");
    if (!intervals?.length) throw new Error("Invalid Bjurholm swimming times");
    group.week[day].push(...intervals.map(interval => group === hours[2] ? { ...interval, note: activity } : interval));
  }
  if (!hours[0].week.some(day => day.length)) throw new Error("Missing Bjurholm public swimming times");
  const holidays = /stängt röda dagar och aftnar/iu.test(text)
    ? [...publicHolidays, "påskafton", "midsommarafton", "julafton", "nyårsafton"].map(name => ({ name, kind: "closed" })) : [];
  return { hours, holidays };
}

function parseGotlandCalendar($, venue, source, today) {
  const states = new Map($("script").toArray().flatMap(node =>
    [...$(node).text().matchAll(/registerInitialState\('([^']+)',\s*(\{"openHours":.*?)\);/gsu)]
      .map(([, id, payload]) => [id, payload])));
  const interval = ({ open, close, text }) => {
    const windows = clockRanges(open + "–" + close);
    if (!windows?.length) throw new Error("Invalid Region Gotland calendar time");
    const note = normal(text ?? "").replace(/\*+$/u, "");
    return { ...windows[0], ...(note && { note }), ...(/\d+[-– ]årsgräns|endast|bokad|pensionär/iu.test(note) && { restricted: true }) };
  };
  const exceptions = [];
  const notices = [];
  const hours = venue.groups.map(spec => {
    const payload = states.get(spec.calendar);
    if (!payload) throw new Error("Missing Region Gotland calendar " + spec.calendar);
    const { openHours, deviantHours, currentWeek, nextWeeks } = JSON.parse(payload);
    if (openHours?.length !== 7 || !openHours.every(Array.isArray) || !Array.isArray(deviantHours) || !nextWeeks?.length) {
      throw new Error("Incomplete Region Gotland calendar");
    }
    const group = makeGroup(spec, openHours.map(day => day.map(interval)), source);
    const checkedWeek = new Date(currentWeek?.timestamp).getTime();
    const lastWeek = nextWeeks.at(-1);
    group.validTo = addDays(isoWeekStart(lastWeek.year, lastWeek.week), 6);
    const earliest = addDays(today, -7);
    const latest = addDays(today, 90);
    for (const row of deviantHours.filter(({ date }) => /^\d{4}-\d{2}-\d{2}$/u.test(date) && date >= earliest && date <= latest)) {
      const windows = row.closed ? [] : ["", 2, 3, 4, 5].flatMap(suffix => {
        const open = row["open" + suffix];
        const close = row["close" + suffix];
        return open || close ? [interval({ open, close, text: row["text" + suffix] })] : [];
      });
      if (!row.closed && !windows.length && !/stäng[dt]/iu.test(row.title ?? "")) {
        throw new Error("Missing times in Region Gotland calendar exception");
      }
      addOverride(exceptions, group, row.date, windows);
      if (row.date >= today && row.closed && /\bsimtävling\b/iu.test(row.title ?? "")) {
        const text = venue.groups.length > 1 ? group.label + ": " + row.title : row.title;
        notices.push({ from: row.date, to: row.date, text, url: source.url });
      }
    }
    if (!Number.isFinite(checkedWeek) || checkedWeek < Date.parse(earliest) || group.validTo < today) {
      throw new Error("Stale Region Gotland calendar");
    }
    return group;
  });
  return { hours, exceptions, notices };
}

function parseVetlandaHours($, venue, source, today) {
  const section = heading($, "^" + venue.hoursHeading + "$").closest(".sv-collapsible-content");
  const headingIn = pattern => section.find("h4").filter((_, node) => pattern.test(normal($(node).text()))).first();
  const intervals = text => text.split(/,\s*/u).flatMap(part => {
    const note = part.match(/\b(?:babybad|endast remiss\/intyg)\b/iu)?.[0];
    const normalized = part.replace(/\b(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?\b/gu,
      (_, start, startMinutes = "00", end, endMinutes = "00") => start + ":" + startMinutes + "–" + end + ":" + endMinutes);
    return (clockRanges(normalized) ?? []).map(window => note ? { ...window, restricted: true, note } : window);
  });
  const rowsToWeek = rows => {
    const week = emptyWeek();
    for (const row of rows) {
      const label = row.match(weekdayStart)?.[0];
      const day = weekdays.indexOf(label?.toLowerCase());
      if (day >= 0) week[day] = intervals(row.slice(label.length));
    }
    return week;
  };
  const weekly = rowsToWeek(lines($, headingIn(/^Ordinarie öppettider$/iu).next("ul")));
  const hours = [makeGroup({ label: "Simhall", kind: "swim" }, weekly, source)];
  const rehabHeading = headingIn(/^Rehabbassängen$/iu);
  if (rehabHeading.length) {
    const morning = normal(rehabHeading.next("p").text()).match(/^Morgonbad varje (.+?) klockan (.+?)(?:\.\s|$)/iu);
    if (!morning) throw new Error("Missing Vetlanda morning rehabilitation pool schedule");
    const scheduled = rowsToWeek(lines($, rehabHeading.nextAll("ul").first()));
    const rehabWeek = weekdays.map((day, index) => [
      ...(morning[1].toLowerCase().includes(day) ? intervals(morning[2]) : []),
      ...(scheduled[index] ?? []),
    ]);
    hours.push(makeGroup({ label: "Rehabbassängen", kind: "swim", poolKind: "teaching" }, rehabWeek, source));
  }
  const state = section.find("script").toArray().map(node =>
    $(node).text().match(/registerInitialState\('[^']+',\s*(\{"ordinaryHours":.*?)\);/su)?.[1]).find(Boolean);
  const calendar = state && JSON.parse(state).deviantHours;
  if (!Array.isArray(calendar)) throw new Error("Missing Vetlanda holiday schedule");
  const exceptions = [];
  const override = (date, windows) => {
    addOverride(exceptions, hours[0], date, windows);
    if (hours[1]) {
      const day = (new Date(date).getUTCDay() + 6) % 7;
      const rehab = hours[1].week[day].flatMap(window => windows.map(({ start, end }) =>
        ({ ...window, start: Math.max(window.start, start), end: Math.min(window.end, end) })))
        .filter(window => window.start < window.end);
      addOverride(exceptions, hours[1], date, rehab);
    }
  };
  const first = addDays(today, -30), last = addDays(today, 180);
  const year = Number(today.slice(0, 4));
  for (const title of section.find("h4").filter((_, node) => /lovstider|avvikande öppettider/iu.test(normal($(node).text()))).toArray()) {
    const block = $(title).nextUntil("h4");
    const week = Number(normal(block.filter("p").text()).match(/\bvecka\s+(\d{1,2})\b/iu)?.[1]);
    if (!(week >= 1 && week <= 53)) continue;
    const monday = [year - 1, year, year + 1].map(value => isoWeekStart(value, week))
      .find(date => date >= first && date <= last);
    if (!monday) continue;
    rowsToWeek(lines($, block.filter("ul"))).forEach((windows, day) => {
      if (windows !== null) override(addDays(monday, day), windows);
    });
  }
  for (const row of calendar) {
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(row.date) || row.date < first || row.date > last) continue;
    if (!row.closed && exceptions.some(entry => entry.from === row.date)) continue;
    const windows = row.closed ? [] : [
      ...intervals(row.open + "–" + row.close),
      ...intervals(row.open2 + "–" + row.close2),
    ];
    if (row.closed || windows.length) override(row.date, windows);
  }
  return { hours, exceptions };
}

function parseKustparksbadet($, _venue, source, today) {
  const title = $("b").filter((_, node) => /^Badets öppettider\s+v\./iu.test(normal($(node).text()))).first();
  const season = normal(title.text()).match(/v\.\s*(\d{1,2})\s*[-–]\s*(\d{1,2})$/iu);
  if (!season) throw new Error("Missing Kustparksbadet season weeks");
  const week = weekdays.map(() => []);
  const rows = lines($, title.parent().parent());
  for (const row of rows.slice(rows.findIndex(text => text === normal(title.text())) + 1)) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day >= 0) week[day] = clockRanges(row);
  }
  if (week.some(value => value === null) || !week.some(value => value.length)) throw new Error("Missing Kustparksbadet bathing hours");
  const startWeek = Number(season[1]);
  const endWeek = Number(season[2]);
  if (startWeek <= endWeek || startWeek > 53 || endWeek < 1) throw new Error("Invalid Kustparksbadet winter season");
  const year = Number(today.slice(0, 4));
  const currentEnd = addDays(isoWeekStart(year, endWeek), 6);
  const endYear = today <= currentEnd ? year : year + 1;
  const group = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  return { hours: [{ ...group, validFrom: isoWeekStart(endYear - 1, startWeek), validTo: addDays(isoWeekStart(endYear, endWeek), 6) }] };
}

function parseKneippbyn($, _venue, source, today) {
  const rows = $("main h2, main h3, main p").toArray().map(node => normal($(node).text()));
  const title = rows.find(text => /^Sommarens roligaste dagar på Gotland 20\d{2}$/u.test(text));
  const year = Number(title?.match(/20\d{2}/u)?.[0]);
  if (!year) throw new Error("Missing Kneippbyn season year");
  const dateRange = /(\d{1,2})(?:\s+(\p{L}+))?\s*[-–]\s*(\d{1,2})\s+(\p{L}+)/u;
  const blocks = [];
  let highSeason;
  for (const text of rows) {
    if (/^Högsommar\b/iu.test(text)) highSeason = text.match(dateRange);
    if (!/^Sommar\s*&\s*Vattenland öppet/iu.test(text)) continue;
    const dates = text.match(/under perioden\s+(.+)/iu)?.[1].match(dateRange) ?? highSeason;
    highSeason = undefined;
    const intervals = clockRanges(text);
    if (!dates || !intervals?.length) throw new Error("Incomplete Kneippbyn schedule period");
    const [, firstDay, firstMonth, lastDay, lastMonth] = dates;
    const from = dateOf(firstDay + " " + (firstMonth ?? lastMonth), today, year);
    const to = dateOf(lastDay + " " + lastMonth, today, year);
    blocks.push({ from, to, week: weekdays.map(() => intervals) });
  }
  const schedule = publishedSummer(blocks, year, today, source);
  if (schedule.closure && today < schedule.closure.from) schedule.closure.from = today;
  if (schedule.exceptions) {
    for (let index = 1; index < blocks.length; index++) {
      for (let date = addDays(blocks[index - 1].to, 1); date < blocks[index].from; date = addDays(date, 1)) {
        addOverride(schedule.exceptions, schedule.hours[0], date, []);
      }
    }
  }
  return schedule;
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

function parseMalaHours($, _venue, source) {
  const title = $("main p").filter((_, node) => /^ordinarie öppettider:?\s*$/iu.test(normal($(node).text()))).first();
  const scope = title.parent();
  const publicWeek = emptyWeek().fill([]);
  const lapWeek = emptyWeek().fill([]);
  const regular = lines($, title.next());
  const lap = lines($, scope.find("p").filter((_, node) => /^öppettider för motionssim/iu.test(normal($(node).text()))).first());
  const booking = /krävs bokning/iu.test(normal(scope.text()));
  const age = normal(scope.text()).match(/åldersgräns (\d+) år/iu)?.[1];
  for (const [rows, week] of [[regular, publicWeek], [lap, lapWeek]]) {
    for (const row of rows) {
      const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
      if (day < 0 || /stängt.*bokningsbart/iu.test(row)) continue;
      const times = clockRanges(row);
      if (times === null) throw new Error("Unrecognized Malå swimming time");
      const restrictions = week === lapWeek && (booking || age);
      week[day] = restrictions ? times.map(interval => ({
        ...interval,
        ...(booking && { restricted: true }),
        note: [booking && "Bokning krävs", age && "Från " + age + " år"].filter(Boolean).join(" · "),
      })) : times;
    }
  }
  if (!publicWeek.some(day => day.length) || !lapWeek.some(day => day.length)) throw new Error("Incomplete Malå swimming schedule");
  return { hours: [
    makeGroup({ label: "Allmänt bad", kind: "swim" }, publicWeek, source),
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap" }, lapWeek, source),
  ] };
}

function parseStorumanHours($, _venue, source, today) {
  const tables = $("table").toArray().map(node => tableRows($, node));
  const groups = [
    { label: "Kassan", kind: "entry", table: "Kassan öppen", columns: ["Kassan öppen"] },
    { label: "Motionsbassäng", kind: "swim", poolKind: "lap", poolLength: 16, table: "Kassan öppen", columns: ["Bassäng öppen", "Morgon-sim"] },
    { label: "Terapibassäng", kind: "swim", poolKind: "teaching", table: "Småbarns-sim", columns: ["Bassäng öppen", "Morgon-sim"] },
    { label: "Småbarnssim", kind: "swim", poolKind: "teaching", table: "Småbarns-sim", columns: ["Småbarns-sim"] },
  ];
  const hours = groups.map(spec => {
    const table = tables.find(([header]) => header?.includes(spec.table));
    const columns = spec.columns.map(column => table?.[0]?.indexOf(column) ?? -1);
    if (!table || table.length < 6 || columns.includes(-1)) throw new Error("Unrecognized Storuman swimming schedule");
    const week = emptyWeek().fill([]);
    for (const [label, ...cells] of table.slice(1)) {
      const day = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
      if (day < 0) continue;
      const note = spec.label === "Småbarnssim" ? "För barn 0–5 år" : label.includes("endast motionssim") && spec.poolKind === "lap" ? "Endast motionssim" : undefined;
      week[day] = columns.flatMap(column => {
        const intervals = weeklyCell(cells[column - 1]);
        if (intervals === null) throw new Error("Invalid Storuman swimming times");
        return intervals.map(interval => note ? { ...interval, note } : interval);
      }).sort((a, b) => a.start - b.start);
    }
    return makeGroup(spec, week, source);
  });
  const exceptions = [];
  $("h2,h3").filter((_, node) => /^öppettider.*lovet.*20\d{2}/iu.test(normal($(node).text()))).each((_, node) => {
    const year = Number($(node).text().match(/\b20\d{2}\b/u)?.[0]);
    for (const row of lines($, $(node).nextUntil("h2,h3"))) {
      const date = dateOf(row, today, year);
      const times = clockRanges(row);
      if (date && date >= today && times) addOverride(exceptions, hours[1], date, times);
    }
  });
  return { hours, exceptions };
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
      const windows = spec.columns.map(column => weeklyCell(spec.stripFootnotes
        ? cells[column - 1].replace(/\*/gu, "") : cells[column - 1]));
      if (windows.every(value => value !== null)) week[day] = windows.flat();
    }
    return makeGroup(spec, week, source);
  });
  const exceptions = [];
  const admissionLead = venue.operator === "Norrtälje kommun" && venue.exceptionsUrl
    ? Number(normal($("main").text()).match(
      /(?:Kassan stänger|Reception och café stänger|Reception, café och entrédörr stänger) (\d+) minuter (?:före badtidens slut|innan (?:simhallen|stora bassängen) stänger)/iu,
    )?.[1])
    : undefined;
  if (Number.isFinite(admissionLead)) {
    const admission = hours[0].week.map(windows => windows && listedAdmission(windows, admissionLead));
    hours.push(makeGroup({ label: "Insläpp", kind: "entry" }, admission, source));
  }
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
    const rows = lines($, $("main li"));
    const thursday = rows.map(row => row.match(
      /Torsdag: Sista insläppet för barn under (\d+) år är klockan (\d{1,2})[.:](\d{2})\. Efter (\d{1,2})[.:](\d{2}) får inga barn vistas i simhallen/iu,
    )).find(Boolean);
    const cleaning = rows.some(row => /Djungellandet har samma öppettider som simhallen med undantag torsdagar jämna veckor/iu.test(row));
    if (thursday && cleaning) {
      const hall = hours.find(group => group.label === "Simhall");
      const end = minutes(thursday[4], thursday[5]);
      const pool = makeGroup({ label: "Djungellandet", kind: "swim", poolName: "Djungellandet" },
        hall.week.map((day, index) => index === 3 ? capPoolHours(day, end) : day), source);
      pool.closedOnEvenWeekday = 3;
      const [, age, entryHour, entryMinute, endHour, endMinute] = thursday;
      pool.notes.push("Stängt på torsdagar under jämna veckor.",
        `Torsdagar: sista insläpp för barn under ${age} år kl. ${entryHour}.${entryMinute}, bad till kl. ${endHour}.${endMinute}.`);
      hours.push(pool);
      for (const override of exceptions.filter(item => item.label === hall.label)) {
        const isThursday = new Date(override.from).getUTCDay() === 4;
        exceptions.push({ ...override, label: pool.label,
          ...(isThursday && { cap: Math.min(override.cap ?? 1440, end) }) });
      }
    }
    return { hours, exceptions: huddingeSwimAdmission(hours, exceptions, rows), admissionLead };
  }
  return { hours, exceptions, admissionLead };
}

function huddingeSwimAdmission(hours, exceptions, rows) {
  const selfService = rows.some(row =>
    /när reception är öppen eller lösa en engångsbiljett i vår självbetjäningsautomat i entrén\./iu.test(row));
  const cutoff = rows.map(row => row.match(/^Sista insläpp till simhallen och gymmet är (\d+) minuter innan stängning\.$/iu)).find(Boolean);
  const swim = hours.find(group => group.kind === "swim" && group.label === "Simhall");
  const admission = hours.find(group => group.kind === "entry" && group.label === "Reception");
  if (!selfService || !cutoff || !swim || !admission) return exceptions;
  const lead = Number(cutoff[1]);
  const receptionLabel = admission.label;
  admission.label = "Insläpp";
  admission.week = swim.week.map(day => day && listedAdmission(day, lead));
  admission.notes.push("Engångsbiljetter kan köpas i självbetjäningsautomaten när receptionen är stängd.");
  return [
    ...exceptions.filter(item => item.label !== receptionLabel || item.kind !== "entry"),
    ...exceptions.filter(item => item.label === swim.label && item.kind === swim.kind).map(item => ({
      ...item, label: admission.label, kind: admission.kind,
      ...(item.intervals && { intervals: listedAdmission(item.intervals, lead) }),
      ...(item.cap !== undefined && { cap: Math.max(0, item.cap - lead) }),
    })),
  ];
}

function parseAvestaPool($, venue, source, today) {
  const content = $(".page-content-main").first();
  const expected = venue.groups.length === 1 ? weekdays : weekdays.slice(0, 5);
  const rows = content.find("table").toArray().map(table => tableRows($, $(table))
    .filter(([day]) => weekdays.includes(day.toLowerCase())))
    .find(table => expected.every(day => table.some(([key]) => key.toLowerCase() === day)));
  if (!rows) throw new Error("Missing Avesta pool weekdays");
  const hours = venue.groups.map(spec => {
    const week = Array.from({ length: 7 }, () => []);
    for (const [label, ...cells] of rows) {
      const day = weekdays.indexOf(label.toLowerCase());
      const value = cells[spec.column - 1];
      const ordinary = value?.split(/(?<=\d)\.\s+|\s+Mellan\s+\d/iu)[0];
      const windows = ordinary && clockRanges(ordinary);
      if (!windows) throw new Error("Invalid Avesta pool time: " + label);
      const note = /pensionärsbad/iu.test(cells[0]) ? "Pensionärsbad" : /endast motionssim/iu.test(value) ? value.split(/(?<=\d)\.\s+/u)[1] : undefined;
      week[day].push(...windows.map(interval => note ? { ...interval, note, ...(/pensionärsbad/iu.test(note) && { restricted: true }) } : interval));
    }
    return makeGroup(spec, week, source);
  });
  const notices = [];
  const exceptions = [];
  if (venue.id === "horndals-badhus") {
    const holidayTable = content.find("h2,h3,h4").filter((_, node) =>
      /^Öppettider jul och nyår\.?$/iu.test(normal($(node).text()))).first().next("table");
    const holiday = tableRows($, holidayTable).flatMap(([label, times]) => {
      const day = label.match(weekdayStart)?.[1].toLowerCase();
      const date = day && dateOf(label, today);
      return date && times ? [{ day, date, label, times }] : [];
    }).sort((a, b) => a.date.localeCompare(b.date));
    const from = holiday[0]?.date, to = holiday.at(-1)?.date;
    if (from && to >= today && to <= addDays(from, 45)) {
      // The seasonal table gives basin sessions only. Ordinary admission and any
      // omitted or contradictory dates cannot establish public access in this edition.
      const [swim, entry] = hours;
      exceptions.push({ from, to, label: entry.label, kind: entry.kind, unconfirmed: true });
      const byDate = new Map(holiday.map(row => [row.date, row]));
      for (let date = from; date <= to; date = addDays(date, 1)) {
        const row = byDate.get(date);
        const intervals = row && weekdays[weekday(date)] === row.day ? avestaHolidaySwim(row.times) : null;
        if (intervals === null) exceptions.push({ from: date, to: date, label: swim.label, kind: swim.kind, unconfirmed: true });
        else addOverride(exceptions, swim, date, intervals);
      }
      notices.push({ from, to, url: source.url,
        text: "Öppettider jul och nyår: " + holiday.map(row => `${row.label}: ${row.times}`).join(". ") });
    }
  }
  for (const row of lines($, content.find("p"))) {
    if (/reparationsarbete/iu.test(row) && /badhus och gym håller stängt/iu.test(row)) {
      const period = row.match(/stängt (?:från och med |från )?(\d{1,2} \p{L}+(?: 20\d{2})?)\s*(?:[-–]|till och med|till)\s*(\d{1,2} \p{L}+(?: 20\d{2})?)/iu);
      const from = period && dateOf(period[1], today);
      const to = period && dateOf(period[2], today);
      if (from && to && from <= to) exceptions.push({ from, to, intervals: [] });
      notices.push({ ...(from && to && { from, to }), text: row, url: source.url });
    } else if (/fjärrvärmen/iu.test(row) && /kallvatten i duschar/iu.test(row)) {
      const date = dateOf(row, today);
      if (date) notices.push({ from: date, to: date, text: row, url: source.url });
    }
  }
  return { hours, exceptions, notices };
}

function avestaHolidaySwim(text) {
  const [first, general] = text.replace(/\([^)]*\)/gu, "").trim().replace(/\.$/u, "").split(/\s+pensionärsbad\s*/iu);
  const intervals = clockRanges(first);
  if (general === undefined || intervals === null) return intervals;
  const publicSwim = general ? clockRanges(general) : [];
  return publicSwim === null ? null : [
    ...intervals.map(interval => ({ ...interval, restricted: true, note: "Pensionärsbad" })), ...publicSwim,
  ];
}

function parseAvestaTeachingPool($, source) {
  const content = $(".page-content-main").first();
  const paragraphs = lines($, content.find("p"));
  const publicOpening = paragraphs.some(row =>
    /^Tiderna nedan är undervisnings?bassängen öppen för allmänheten\./iu.test(row));
  const [header, ...rows] = tableRows($, content.find("table").first());
  if (!publicOpening || !header?.length ||
    !header.every(cell => /^\d[\d,\s-]*m djup \((?:Lek och skoj|Endast träning och relax)\)\.?$/iu.test(cell))) {
    throw new Error("Missing Metropoolen public teaching-pool schedule");
  }
  const week = Array.from({ length: 7 }, () => []);
  for (const row of rows) {
    for (const [column, value] of row.entries()) {
      if (!value) continue;
      const day = weekdays.indexOf(value.split(" ")[0].toLowerCase());
      const intervals = clockRanges(value);
      if (day < 0 || !header[column] || !intervals?.length) throw new Error("Invalid Metropoolen teaching-pool hours: " + value);
      const note = header[column].replace(/\.$/u, "");
      week[day].push(...intervals.map(interval => ({ ...interval, note })));
    }
  }
  if (week.some(day => !day.length)) throw new Error("Incomplete Metropoolen teaching-pool schedule");
  const group = makeGroup({ label: "Undervisningsbassängen", kind: "swim", poolKind: "teaching" },
    week.map(day => day.sort((a, b) => a.start - b.start)), source);
  if (paragraphs.some(row => /Under lov sänker vi inte botten på kvällarna\./iu.test(row))) {
    group.notes.push("Under lov sänks bassängbotten inte på kvällarna.");
  }
  return group;
}

function moraSwimWindows(text, note) {
  const windows = clockRanges(text);
  if (!windows || !note) return windows;
  const restriction = clockRanges(note)?.[0];
  if (!restriction) return windows.map(window => ({ ...window, note }));
  return windows.flatMap(window => {
    const start = Math.max(window.start, restriction.start);
    const end = Math.min(window.end, restriction.end);
    if (start >= end) return [window];
    return [
      ...(window.start < start ? [{ start: window.start, end: start }] : []),
      { start, end, note },
      ...(end < window.end ? [{ start: end, end: window.end }] : []),
    ];
  });
}

function parseMoraSwim($, venue, source, today, calendar) {
  const regular = lines($, $("main p"));
  const week = weekdays.map(day => {
    const start = "öppettider " + day + ":";
    const noteStart = "beskrivning " + day + ":";
    const text = regular.find(row => row.toLowerCase().startsWith(start));
    const note = regular.find(row => row.toLowerCase().startsWith(noteStart));
    return text ? moraSwimWindows(text.slice(start.length), note?.slice(noteStart.length).trim()) : null;
  });
  if (week.some(value => value === null)) throw new Error("Missing Mora pool weekdays");
  const gate = windows => combineSwimWindows(windows.map(({ start, end }) => ({ start, end })))
    .map(interval => ({ ...interval, end: interval.end - venue.lastEntryMinutes })).filter(window => window.end > window.start);
  const swim = makeGroup({ label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, week.map(gate), source);
  const exceptions = [];
  if (calendar) {
    const special = load(calendar);
    const panel = special("main a").filter((_, node) => /^Hitta till Mora simhall/iu.test(normal(special(node).text())))
      .first().closest(".sv-decoration-content");
    const days = tableRows(special, panel.find("table")).slice(1);
    if (!days.length) throw new Error("Missing Mora pool calendar");
    for (const [, when, text, note] of days) {
      const date = dateOf(when, today);
      const windows = moraSwimWindows(text ?? "", note);
      if (!date || windows === null) throw new Error("Invalid Mora pool calendar row");
      addOverride(exceptions, swim, date, windows);
      addOverride(exceptions, entry, date, gate(windows));
    }
  }
  return { hours: [swim, entry], exceptions };
}

function parseVenjanSwim($, _venue, source, today) {
  const rows = lines($, $("p"));
  const session = (row, label) => {
    const time = rows.map(text => text.match(row)).find(Boolean);
    if (!time) throw new Error("Missing Venjan swim session: " + label);
    const start = minutes(time[1], time[2]);
    const end = minutes(time[3], time[4]);
    if (!(start < end)) throw new Error("Invalid Venjan swim session: " + label);
    return [{ start, end, note: label }];
  };
  const women = session(/^Dambad:\s*Torsdag\p{L}*\s+(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?/iu, "Dambad");
  const men = session(/^Herrbad:\s*Fredag\p{L}*\s+(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?/iu, "Herrbad");
  const family = session(/^Familjebad:\s*första lördagen varje månad\s+(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?/iu, "Familjebad");
  const year = Number(today.slice(0, 4));
  if (today.startsWith(year + "-07-")) {
    return { closure: { from: year + "-07-01", to: year + "-07-31", text: "Stängt under sommarlovet", url: source.url } };
  }
  const firstYear = today < year + "-06-01" ? year - 1 : year;
  const validFrom = firstYear + "-09-01";
  const validTo = firstYear + 1 + "-05-31";
  const swim = { ...makeGroup({ label: "Simhall", kind: "swim" }, [[], [], [], women, men, [], []], source), validFrom, validTo };
  const exceptions = [];
  for (const month of [9, 10, 11, 12, 1, 2, 3, 4, 5]) {
    const monthStart = (month < 9 ? firstYear + 1 : firstYear) + "-" + String(month).padStart(2, "0") + "-01";
    const day = addDays(monthStart, (6 - new Date(monthStart).getUTCDay() + 7) % 7);
    addOverride(exceptions, swim, day, family);
  }
  const holidays = publicHolidays.map(name => ({ name, kind: "closed" }));
  return { hours: [swim], exceptions, holidays };
}

function parseSitevisionSwimCalendar($, venue, source, today) {
  const rows = tableRows($, $("main .sol-opening-hours table").first());
  if (rows[0]?.slice(0, 3).join("|") !== "Dag|Datum|Öppettider" || rows.length < 2) {
    throw new Error("Missing public pool calendar");
  }
  const pool = venue.pools.find(({ kind }) => kind === "lap");
  const swim = makeGroup({ label: "Simhall", kind: "swim", poolKind: pool?.kind, poolLength: pool?.length }, emptyWeek(), source);
  const exceptions = [];
  for (const [, when, text, note] of rows.slice(1)) {
    const date = dateOf(when, today);
    const windows = clockRanges(text ?? "");
    if (!date || windows === null) throw new Error("Invalid public pool calendar row");
    const labels = note?.split(/,\s*/u) ?? [];
    if (windows.length < 2 || labels.length !== windows.length) {
      addOverride(exceptions, swim, date, moraSwimWindows(text, note));
      continue;
    }
    addOverride(exceptions, swim, date, windows.map((window, index) => {
      const label = labels[index].replace(/^vuxen-$/iu, "Vuxenbad").replace(/^pensionär-$/iu, "Pensionärsbad");
      return label ? { ...window, note: label } : window;
    }));
  }
  return { hours: [swim], exceptions };
}

function parseMalungHours($, venue, source, today) {
  const rows = tableRows($, $("main table").first());
  if (rows[0]?.join("|") !== "Veckodag|Öppet") throw new Error("Missing Malung public opening hours");
  const week = weekdays.map(day => clockRanges(rows.find(([name]) => name.toLowerCase() === day)?.[1] ?? ""));
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  const exceptions = [];
  const { image, dates } = venue.holidayHours;
  if ($("main img").toArray().some(node => $(node).attr("src") === image)) {
    for (const [date, text] of Object.entries(dates)) addOverride(exceptions, swim, date, clockRanges(text));
  }
  const notices = lines($, $("main p")).flatMap(text => {
    const maintenance = text.match(/^Planerat underhåll (\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})[.] Multibassängen är stängd/iu);
    if (!maintenance) return [];
    const from = dateOf(maintenance[1], today);
    const to = dateOf(maintenance[2], today);
    return from && to && from <= to ? [{ from, to, text, url: source.url }] : [];
  });
  return { hours: [swim], exceptions, notices };
}

function parseExperiumPools($, _venue, source, today) {
  const season = normal($("main h1").text()).match(/^Öppettider (20\d{2})(?:\/(\d{2,4}))?$/u);
  if (!season) throw new Error("Missing Experium schedule season");
  const startYear = Number(season[1]);
  const lastYear = season[2] ? Number(season[2].length === 2 ? "20" + season[2] : season[2]) : startYear;
  const date = text => dateOf(text, startYear + "-12-01");
  const schedules = ["Äventyrsbad", "Morgonsim", "Discobad"].flatMap(label => {
    const table = heading($, "^" + label + "$").next().find("table").first();
    if (!table.length) return [];
    const periods = [];
    for (const [description, text] of tableRows($, table)) {
      if (!text) {
        const range = description.match(/^(\d{1,2})(?:\s+(\p{L}+))?\s*[-–]\s*(\d{1,2}\s+(\p{L}+))$/u);
        const onward = description.match(/^Från\s+(\d{1,2}\s+\p{L}+)$/iu);
        const from = range ? date(range[1] + " " + (range[2] ?? range[4])) : onward && date(onward[1]);
        const to = range ? date(range[3]) : lastYear + "-12-31";
        if (!from || !to || from > to) throw new Error("Invalid Experium period: " + description);
        periods.push({ from, to, week: Array(7).fill(null), overrides: new Map() });
        continue;
      }
      const period = periods.at(-1);
      const windows = clockRanges(text);
      if (!period || windows === null) throw new Error("Invalid Experium opening row: " + description);
      const publishedDay = description.match(/\d{1,2}\s+\p{L}+/u)?.[0];
      if (publishedDay) {
        const override = date(publishedDay);
        if (!override || override < period.from || override > period.to) throw new Error("Invalid Experium change date");
        period.overrides.set(override, windows);
        continue;
      }
      const fullDays = description.toLowerCase().replace(/^alla dagar$/u, "måndag–söndag")
        .replace(/\b(mån|tis|ons|tors?|fre|lör|sön)\b/gu, prefix => weekdays.find(day => day.startsWith(prefix)))
        .replace(/\s*&\s*/gu, " och ");
      const parsed = parseWeek([fullDays + " " + text]);
      if (!parsed.some(day => day !== null)) throw new Error("Invalid Experium weekdays: " + description);
      parsed.forEach((value, index) => {
        if (value !== null) period.week[index] = [...(period.week[index] ?? []), ...value];
      });
    }
    return [{ label, periods }];
  });
  if (schedules[0]?.label !== "Äventyrsbad" || !schedules[0].periods.length) throw new Error("Missing Experium public pool hours");
  const hours = schedules.map(({ label }) => makeGroup({ label, kind: "swim", poolKind: "leisure" }, emptyWeek(), source));
  const first = schedules[0].periods[0].from;
  const last = schedules[0].periods.at(-1).to;
  const horizon = addDays(today, 30);
  const exceptions = [];
  for (let day = first > today ? first : today; day <= last && day <= horizon; day = addDays(day, 1)) {
    const weekday = (new Date(day).getUTCDay() + 6) % 7;
    for (const [index, { periods }] of schedules.entries()) {
      const period = periods.find(({ from, to }) => from <= day && day <= to);
      addOverride(exceptions, hours[index], day, period?.overrides.get(day) ?? period?.week[weekday] ?? []);
    }
  }
  return { hours, exceptions };
}

function knivstaHolidayHours(html, source, today, hours) {
  const $ = load(html);
  const rows = $("main table").toArray().map(node => tableRows($, node))
    .find(table => table[0]?.slice(1).join("|") === "Reception|Gym|Simhall");
  if (!rows) throw new Error("Missing Hälsohuset holiday hours");
  const aliases = { "trettondag jul": "trettondagen", "skärtorsdag": "skärtorsdagen",
    "långfredag": "långfredagen", "valborg": "valborgsmässoafton",
    "kristi himmelsfärds dag": "kristi himmelsfärd" };
  let year = Number(today.slice(0, 4));
  const lastNewYear = rows.findLast(([label]) => /^nyårsdagen\s+1 januari 20\d{2}$/iu.test(label));
  const christmasYear = lastNewYear && Number(lastNewYear[0].slice(-4)) - 1;
  const holidaySwim = makeGroup({ label: "Simhallens avvikande tider", kind: "swim" }, weekdays.map(() => []), source);
  const exceptions = [];
  const notices = [];
  for (const [label, reception, gym, swim] of rows.slice(1)) {
    if (!label) continue;
    const datePart = label.match(/\d{1,2}\s+[\p{L}]+(?:\s+(20\d{2}))?/u);
    if (!datePart) throw new Error("Unrecognized Hälsohuset holiday date: " + label);
    const title = normal(label.slice(0, datePart.index)).toLowerCase();
    const knownHoliday = aliases[title] ?? title;
    const december = /\bdecember\b/iu.test(datePart[0]);
    const years = datePart[1] ? [Number(datePart[1])] : december && christmasYear ? [christmasYear] : [year, year - 1, year + 1];
    const dates = years.map(candidate => dateOf(datePart[0], today, candidate)).filter(Boolean);
    const date = dates.find(day => holidayDates(Number(day.slice(0, 4)))[knownHoliday] === day) ?? dates[0];
    if (!date) throw new Error("Invalid Hälsohuset holiday date: " + label);
    year = Number(date.slice(0, 4));
    if (date < addDays(today, -30)) continue;
    for (const [kind, value] of [["entry", reception], ["gym", gym], ["swim", swim]]) {
      const first = value?.match(/^(?:\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}|stängt)/iu)?.[0];
      if (!first) throw new Error("Unrecognized Hälsohuset holiday hours: " + label);
      const intervals = clockRanges(first);
      if (intervals === null) throw new Error("Invalid Hälsohuset holiday hours: " + label);
      for (const group of hours.filter(group => group.kind === kind)) {
        if (kind === "swim" && intervals.length) {
          exceptions.push({ from: date, to: date, label: group.label, kind, unconfirmed: true });
        } else {
          addOverride(exceptions, group, date, intervals);
        }
      }
      if (kind === "swim" && intervals.length) addOverride(exceptions, holidaySwim, date, intervals);
      if (kind === "swim" && /\bdisco\b/iu.test(value)) {
        const description = normal(value.slice(first.length)).replace(/^\*+/u, "");
        notices.push({ from: date, to: date, text: description, url: source.url });
      }
    }
  }
  return { exceptions, notices, ...(exceptions.some(item => item.label === holidaySwim.label) && { hours: [holidaySwim] }) };
}

function parseYstadArena($, venue, source, today) {
  const { hours, exceptions } = parseWeeklyTables($, venue, source, today);
  for (const table of $("main table").toArray()) {
    const caption = normal($(table).find("caption").text());
    const period = caption.match(/(\d{1,2} \p{L}+ 20\d{2})\s*[-–]\s*(\d{1,2} \p{L}+ 20\d{2})/u);
    if (!period) continue;
    const from = dateOf(period[1], today);
    const to = dateOf(period[2], today);
    if (!from || !to || from > to) throw new Error("Unrecognized Ystad holiday dates");

    const holidayDate = label => [Number(from.slice(0, 4)), Number(to.slice(0, 4))]
      .map(year => dateOf(label, today, year)).find(date => date && date >= from && date <= to);
    const [header, ...rows] = tableRows($, table);
    for (const [label, ...cells] of rows) {
      const date = holidayDate(label);
      for (const [index, group] of hours.entries()) {
        const column = venue.groups[index].columns[0];
        if (column < header.length) addOverride(exceptions, group, date, clockRanges(cells[column - 1] ?? ""));
      }
    }

    const extra = $("main [data-ystad-holiday] table").first();
    const [extraHeader, ...extraRows] = tableRows($, extra);
    const multiColumn = extraHeader?.findIndex(label => /^multibassängen$/iu.test(label)) ?? -1;
    const multi = hours.find(group => group.label === "Multibassäng");
    if (multi && multiColumn >= 0) {
      for (const row of extraRows) {
        addOverride(exceptions, multi, holidayDate(row[0]), clockRanges(row[multiColumn] ?? ""));
      }
    }
  }
  return { hours, exceptions };
}

async function fetchYstadArenaHours(url, venue, fetchOfficial, trySource) {
  const opening = await fetchOfficial(url);
  const $ = load(opening);
  const announced = $("main table caption").toArray().map(node =>
    normal($(node).text()).match(/^(\p{L}+lov)\b/iu)?.[1]).find(Boolean);
  if (!announced) return opening;
  const homepage = await trySource(venue.url, () => fetchOfficial(venue.url));
  if (!homepage) return opening;
  const details = load(homepage);
  const source = details("main a[href*='/nyhetsarkiv/']").toArray().find(link =>
    normal(details(link).text()).toLowerCase().startsWith(announced.toLowerCase()));
  const href = source && details(source).attr("href");
  if (!href) return opening;
  const requested = new URL(href, url);
  if (requested.origin !== new URL(url).origin) return opening;
  const article = await trySource(requested.href, () => fetchOfficial(requested.href));
  if (!article) return opening;
  const news = load(article);
  const table = news("main table").filter((_, node) => /multibassängen/iu.test(news(node).find("thead").text())).first();
  if (!table.length) return opening;
  $("main").append(`<div data-ystad-holiday>${news.html(table)}</div>`);
  return $.html();
}

function parseNybrostrand($, _venue, source, today) {
  const text = normal($("main").text());
  const reopen = text.match(/stängt för säsongen\.\s*Välkomna åter (\d{1,2} \p{L}+ 20\d{2})/iu);
  const nextOpening = reopen && dateOf(reopen[1], today);
  if (nextOpening && today < nextOpening) {
    return { closure: { from: today, to: addDays(nextOpening, -1), text: "Stängt för säsongen", url: source.url } };
  }
  const title = heading($, "^Öppettider");
  const closed = { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)] };
  const dates = normal(title.text()).match(/^Öppettider (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)(?: (20\d{2}))?/iu);
  if (!dates) return closed;
  const year = Number(dates[3] ?? $("meta[name='DC.modified']").attr("content")?.slice(0, 4));
  if (!Number.isInteger(year) || year < 2000) return closed;
  const body = title.closest(".sv-text-portlet").nextUntil(".sv-text-portlet:has(h2,h3)");
  const weekdayLines = [...lines($, body.find("p,li")), ...body.find("table").toArray()
    .flatMap(table => tableRows($, table).map(row => row.join(" ")))];
  const week = parseWeek(weekdayLines);
  if (week.some(day => day === null)) return closed;
  const from = dateOf(dates[1], today, year);
  const to = dateOf(dates[2], today, year);
  return publishedSummer([{ from, to, week }], year, today, source);
}

function listedAdmission(windows, lead, cutoff = 1440) {
  const staffed = windows.filter(window => !listedMemberHours(window))
    .map(({ start, end }) => ({ start, end }));
  return combineSwimWindows(staffed).map(({ start, end }) => ({ start, end: Math.min(end - lead, cutoff) }))
    .filter(({ start, end }) => start < end);
}

function listedMemberHours(window) {
  return /meröppet/iu.test(window.note ?? "");
}

function listedExceptions(html, url, today, hours, admissionLead) {
  const $ = load(html);
  const notices = [];
  const exceptions = [];
  const swimming = hours.filter(group => group.kind === "swim");
  const entry = hours.find(group => group.kind === "entry");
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
      if (/\bfamiljedel(?:en)?\b.*\bstängda?\b/iu.test(line)) {
        const family = swimming.find(group => group.label === "Familjedelen");
        if (family) addOverride(exceptions, family, date, []);
      }
      continue;
    }
    const swimmable = line.slice(line.indexOf(":") + 1);
    let intervals;
    try { intervals = weeklyCell(swimmable); } catch { intervals = null; }
    const close = line.match(/\b(?:badhuset|badet) stänger (?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const gate = line.match(/\bkassan stänger (?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const first = line.match(/\b(?:badhuset|badet) öppnar (?:redan )?(?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const swimEnd = close ? minutes(close[1], close[2]) : 1440;
    const entryEnd = gate ? minutes(gate[1], gate[2]) : 1440;
    const hasExactHours = intervals?.length || intervals && /\bstängt\b/iu.test(swimmable);
    const memberHoursCancelled = $(node).siblings("li").toArray().some(item => /^meröppet utgår/iu.test(normal($(item).text())));
    if (!hasExactHours && !close && !gate && !first &&
      /information kommer inom kort|^\s*\d[\d.:]*\s*[-–—]/iu.test(swimmable)) {
      for (const group of hours) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
    }
    for (const [index, group] of swimming.entries()) {
      let windows = hasExactHours ? intervals : group.week[weekday];
      if (hasExactHours && group.label === "Familjedelen") {
        // The facility-wide holiday window does not replace the family area's separate opening hours.
        windows = intervals.flatMap(window => (group.week[weekday] ?? []).map(regular => ({
          ...window, start: Math.max(window.start, regular.start), end: Math.min(window.end, regular.end),
        })).filter(({ start, end }) => start < end));
      }
      if (first && !hasExactHours && windows?.length) {
        const [regular, ...rest] = windows;
        const start = minutes(first[1], first[2]);
        if (start < regular.end) windows = [{ ...regular, start }, ...rest];
      }
      if (windows && (hasExactHours || close || first)) {
        const scheduled = memberHoursCancelled ? windows.filter(window => !listedMemberHours(window)) : windows;
        const limited = scheduled.map(interval => ({ ...interval, end: Math.min(interval.end, swimEnd) }))
          .filter(({ start, end }) => start < end);
        addOverride(exceptions, group, date, limited);
        if (!index && entry) addOverride(exceptions, entry, date, listedAdmission(limited, admissionLead, entryEnd));
      }
    }
    if (gate && !hasExactHours && !close && !first && entry) {
      exceptions.push({ from: date, to: date, label: entry.label, kind: entry.kind, cap: entryEnd });
    }
    if (!intervals && !close && !gate && !first) notices.push({ text: line, url, from: date, to: date });
  }
  return { exceptions, notices };
}

function rimboHolidayNotice(html, { date, url }) {
  const $ = load(html);
  const text = lines($, $("main p"));
  const time = text.find(row => /^Tid:\s/iu.test(row));
  const announcedDate = text.find(row => /^Datum:\s/iu.test(row));
  if (!heading($, "^Rimbo badhus bjuder in till En jul för alla").length ||
    !text.includes("Plats: Rimbo badhus") || !time || !clockRanges(time)?.length ||
    !announcedDate || dateOf(announcedDate, date) !== date || !text.some(row => /möjlighet att bada/iu.test(row))) {
    throw new Error("Missing Rimbo holiday event confirmation");
  }
  return { from: date, to: date, text: "En jul för alla med möjlighet att bada " + time.slice(5) + ".", url };
}

function parseVellingeHours($, venue, source, today) {
  const tables = $("main table");
  const swimWeek = emptyWeek();
  const entryWeek = emptyWeek();

  for (const row of tables.first().find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    const swim = [];
    const entry = [];
    for (const line of lines($, cells.eq(1))) {
      const intervals = clockRanges(line);
      if (!intervals) throw new Error("Unrecognized Vellinge opening hours: " + line);
      const swimEnd = line.match(/\((?:bad|simning) till (\d{1,2})[.:](\d{2})\)/iu);
      const adultOnly = /vuxen(?:sim|kväll|bad)/iu.test(line);
      const note = adultOnly ? "18-årsgräns" : /lek och bad/iu.test(line) ? "Lek och bad"
        : /motionssim|morgonsim/iu.test(line) ? "Motionssim" : undefined;
      for (const interval of intervals) {
        const end = swimEnd ? minutes(swimEnd[1], swimEnd[2]) : interval.end;
        if (!(end >= interval.end)) throw new Error("Invalid Vellinge swimming end: " + line);
        entry.push(interval);
        swim.push({ start: interval.start, end, ...(note && { note }), ...(adultOnly && { restricted: true }) });
      }
    }
    swimWeek[day] = swim;
    entryWeek[day] = combineSwimWindows(entry);
  }

  if (swimWeek.some(day => day === null) || !swimWeek.some(day => day.length)) {
    throw new Error("Incomplete Vellinge public swimming schedule");
  }

  const [swimming] = venue.groups;
  const swim = makeGroup(swimming, swimWeek, source);
  if (!venue.entrySchedule) return { hours: [swim] };

  const entry = makeGroup({ label: "Kassan", kind: "entry" }, entryWeek, source);
  const notices = [];
  if (/äventyrsdelen är avstängd tills\s*vidare/iu.test(normal($("main").text()))) {
    notices.push({ text: "Äventyrsdelen är stängd tills vidare. Träningsbassängen är öppen enligt publicerat schema.",
      url: source.url, ongoing: true });
  }
  const exceptions = [];
  const updated = $("main time[datetime]").first().attr("datetime")?.slice(0, 10) ?? today;
  const year = Number(updated.slice(0, 4));
  for (const [label, value] of tableRows($, tables.eq(1))) {
    const plainLabel = label.replace(/:(?:a|e)\b/giu, "");
    const currentYear = dateOf(plainLabel, updated, year);
    const date = currentYear && currentYear < updated ? dateOf(plainLabel, updated, year + 1) : currentYear;
    const intervals = clockRanges(value ?? "");
    if (!date || !intervals) continue;
    if (!intervals.length) {
      addOverride(exceptions, {}, date, []);
      continue;
    }
    const checkout = value.match(/kassan stänger (?:kl\.\s*)?(\d{1,2})[.:](\d{2})/iu);
    if (!checkout) throw new Error("Missing Vanningen holiday admission cutoff: " + value);
    const gates = intervals.map(({ start, end }) => ({ start, end: Math.min(end, minutes(checkout[1], checkout[2])) }));
    if (gates.some(gate => gate.end <= gate.start)) throw new Error("Invalid Vanningen holiday admission cutoff: " + value);
    addOverride(exceptions, swim, date, intervals);
    addOverride(exceptions, entry, date, gates);
  }
  return { hours: [swim, entry], exceptions, notices };
}

function parseVellingeTeachingPool($, source) {
  const table = heading($, "^Öppettider undervisningsbassängen$").closest(".sv-collapsible-content").find("table");
  const publicOpening = lines($, $("main p")).some(row =>
    /^Bassängen är öppen för barn under sju år och har särskilda öppettider för allmänheten\./iu.test(row));
  const week = parseWeek(tableRows($, table).map(([day, value]) => day + " " + value));
  if (!publicOpening || table.length !== 1 || week.some(day => day === null) || !week.some(day => day.length)) {
    throw new Error("Incomplete Vanningen public teaching-pool schedule");
  }
  const restriction = "För barn under 7 år med vuxen i bassängen";
  return makeGroup({ label: "Undervisningsbassängen", kind: "swim", poolKind: "teaching" },
    week.map(day => restrictPoolWindows(day, restriction)), source);
}

function parseHalsansHus($, _venue, source, today) {
  const regular = $("main p,h2,h3").filter((_, node) =>
    /^Öppettider Simhall\s*\/\s*Reception$/iu.test(normal($(node).text()))).first();
  const table = regular.nextAll("table").first();
  const week = emptyWeek();
  for (const [label, time = ""] of tableRows($, table)) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day >= 0) week[day] = clockRanges(time);
  }
  if (week.some(value => value === null)) throw new Error("Missing Hälsans Hus swim hours");
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  const holiday = heading($, "^Öppettider Jul (?:&|och) Nyår 20\\d{2}");
  const year = Number(holiday.text().match(/20\d{2}/u)?.[0]);
  const exceptions = [];
  const notices = [];
  if (year) {
    const holidays = { ...holidayDates(year), nyårsdagen: year + 1 + "-01-01" };
    const tables = holiday.nextUntil("h1,h2", "table").toArray();
    for (const [label, time = ""] of tables.flatMap(node => tableRows($, node))) {
      const month = Number(label.match(/\d{1,2}\/(\d{1,2})/u)?.[1]);
      const name = label.toLowerCase().replace(/^annandagen$/u, "annandag jul");
      const date = month ? dateOf(label, today, year + Number(month === 1)) : holidays[name];
      const windows = clockRanges(time);
      if (!date || windows === null) continue;
      addOverride(exceptions, swim, date, windows);
      if (/stängt julstäd/iu.test(time)) {
        notices.push({ from: date, to: date, text: "Stängt för julstädning", url: source.url });
      }
    }
  }
  return { hours: [swim], exceptions, notices };
}

function parseAlvsbynWeeks($, venue, source, today) {
  const updated = normal($("body").text()).match(/Senast uppdaterad:\s*(20\d{2}-\d{2}-\d{2})/u)?.[1];
  if (!updated) throw new Error("Missing Älvsbyn schedule publication date");
  const year = Number(updated.slice(0, 4));
  const scope = heading($, "^Öppettider Älvsbyns Sportcenter Simhall$").closest(".content-block__container");
  const hours = venue.groups.map(group => makeGroup(group, emptyWeek(), source));
  const schedule = [];
  let period;
  let days = [];
  const dayPattern = new RegExp("^(" + weekdays.join("|") + ")(?:\\s*(?:&|och|[-–])\\s*(" + weekdays.join("|") + "))?(?:\\s+(\\d.*))?$", "iu");
  for (const row of lines($, scope.find("h3,h4,p"))) {
    const numbered = row.match(/^vecka\s+(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s*$/iu);
    if (numbered) {
      const startWeek = Number(numbered[1]);
      const endWeek = Number(numbered[2] ?? startWeek);
      if (startWeek < 1 || startWeek > 53 || endWeek < 1 || endWeek > 53) throw new Error("Invalid Älvsbyn week");
      const first = [year - 1, year, year + 1].map(value => isoWeekStart(value, startWeek))
        .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(updated)) - Math.abs(Date.parse(b) - Date.parse(updated)))[0];
      const firstYear = new Date(addDays(first, 3)).getUTCFullYear();
      const last = isoWeekStart(firstYear + Number(endWeek < startWeek), endWeek);
      period = { first, last, days: new Map(), dates: new Map() };
      schedule.push(period);
      days = [];
      continue;
    }
    if (!period) continue;
    const heading = row.match(dayPattern);
    if (heading) {
      // The municipal week headings and weekdays disambiguate mistyped dates in the schedule.
      days = heading.slice(1, 3).filter(Boolean).map(day => weekdays.indexOf(day.toLowerCase()));
      const dates = heading[3]?.match(/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\/(\d{1,2})$/u);
      for (const [index, day] of days.entries()) {
        period.days.set(day, hours.map(() => []));
        if (dates && Boolean(dates[2]) === (days.length === 2)) {
          period.dates.set(day, [Number(dates[3]), Number(dates[index + 1])]);
        } else {
          period.dates.delete(day);
        }
      }
      continue;
    }
    if (!days.length) continue;
    const separator = row.indexOf(":");
    const label = separator > 0 ? row.slice(0, separator) : "";
    const groupIndex = venue.groups.findIndex(value => new RegExp(value.heading, "iu").test(label));
    if (groupIndex < 0) continue;
    const windows = row.slice(separator + 1).split("&").flatMap(value => {
      const intervals = clockRanges(value);
      if (intervals === null) throw new Error("Unrecognized Älvsbyn swimming hours: " + value);
      const note = value.match(/\(([^)]+)\)/u)?.[1];
      return intervals.map(interval => ({ ...interval, ...(note && { note }),
        ...(venue.groups[groupIndex].restricted && { restricted: true }) }));
    });
    for (const day of days) period.days.get(day)[groupIndex].push(...windows);
  }
  const exceptions = [];
  const publishedLanes = new Map();
  const lapIndex = hours.findIndex(group => group.label === "Motionssim");
  for (const { first, last, days, dates } of schedule) {
    for (let monday = first; monday <= last; monday = addDays(monday, 7)) {
      for (const [day, groups] of days) {
        const date = addDays(monday, day);
        for (const [index, group] of hours.entries()) addOverride(exceptions, group, date, groups[index]);
        const [month, dayOfMonth] = dates.get(day) ?? [];
        // Only offer exact lane counts on dates independently confirmed by the day and week headings.
        const intervals = date >= today && Number(date.slice(5, 7)) === month && Number(date.slice(8, 10)) === dayOfMonth
          ? groups[lapIndex] : [];
        publishedLanes.set(date, (intervals ?? []).flatMap(({ start, end, note }) => {
          const count = note?.match(/^([1-9]\d?)\s+ban(?:a|or)$/iu)?.[1];
          return count ? [{ date, start, end, publicLanes: Number(count), activities: [] }] : [];
        }));
      }
    }
  }
  if (!exceptions.some(entry => entry.to >= today)) throw new Error("No current Älvsbyn swimming schedule");
  const warning = lines($, scope.find("p")).find(row => /^Bubbelpoolen.*(?:ur funktion|avstängd|stängd)/iu.test(row));
  const notices = warning ? [{ text: warning, url: source.url, ongoing: true }] : [];
  const windows = [...publishedLanes.values()].flat().sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const schedules = windows.length ? [{ title: "Motionssim och banor", ...source, length: hours[lapIndex].poolLength,
    from: windows[0].date, to: windows.at(-1).date, windows }] : [];
  return { hours, exceptions, notices, schedules };
}

function weekSpanTable($, { table = 0, tableCaption }) {
  const tables = $("main table");
  return tableCaption ? tables.filter((_, node) => normal($(node).children("caption").text()) === tableCaption).first() : tables.eq(table);
}

function restrictPoolWindows(intervals, restriction) {
  return intervals && (restriction ? intervals.map(interval => ({ ...interval, restricted: true, note: restriction })) : intervals);
}

function sigtunaFritidscenterHours($, swim, source, today) {
  const paragraphs = lines($, $("main p"));
  const ageRule = paragraphs.find(row => /Endast för vuxna över \d+ år på tisdagar och torsdagar/iu.test(row))
    ?.match(/(Endast för vuxna över \d+ år).*?från klockan (\d{1,2})[.:](\d{2})/iu);
  const usualBreak = paragraphs.find(row => /Inga motionsbanor på lördagar och söndagar/iu.test(row));
  const holidayBreaks = paragraphs.find(row => /inga motionsbanor vardagar.*under lov/iu.test(row));
  const breaks = holidayBreaks && clockRanges(holidayBreaks);
  const weekendBreak = usualBreak && clockRanges(usualBreak)?.[0];
  const lapWeek = emptyWeek();
  const laps = makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source);
  const children = ageRule && makeGroup({ label: "Barnbassäng", kind: "swim", poolName: "Barnbassäng" },
    emptyWeek(), source);
  if (children) {
    const age = ageRule[1].match(/\d+/u)[0];
    children.notes.push(`Barnbassängen stänger när vuxensimmet för besökare över ${age} år börjar på tisdagar och torsdagar.`);
  }
  const adultOnly = (windows, applies) => {
    if (!applies || !ageRule) return windows;
    const cutoff = minutes(ageRule[2], ageRule[3]);
    return windows.flatMap(window => [
      { ...window, end: Math.min(window.end, cutoff) },
      { ...window, start: Math.max(window.start, cutoff), restricted: true, note: ageRule[1] },
    ].filter(({ start, end }) => start < end));
  };
  const lapWindows = (windows, gap) => !gap ? windows : windows.flatMap(window => [
    { ...window, end: Math.min(window.end, gap.start) },
    { ...window, start: Math.max(window.start, gap.end) },
  ].filter(({ start, end }) => start < end));
  for (const [day, windows] of swim.week.entries()) {
    if (windows === null) continue;
    swim.week[day] = adultOnly(windows, day === 1 || day === 3);
    lapWeek[day] = lapWindows(swim.week[day], day >= 5 ? weekendBreak : undefined);
    if (children) children.week[day] = swim.week[day].filter(window => !window.restricted);
  }
  const holiday = heading($, "^Öppettider Jullov 20\\d{2}$");
  const year = Number(normal(holiday.text()).slice(-4));
  const exceptions = [];
  for (const row of tableRows($, weekSpanTable($, { table: 1 })).slice(1)) {
    if (!year) break;
    const [label, range] = row.slice(-2);
    if (!label || range === undefined) continue;
    const date = dateOf(label, today, year + Number(/januari\b/iu.test(label)));
    if (!date || date < today || !["12", "01"].includes(date.slice(5, 7))) continue;
    const day = weekday(date);
    if (label.match(weekdayStart)?.[0].toLowerCase() !== weekdays[day]) continue;
    const windows = clockRanges(range ?? "");
    if (windows === null) continue;
    const adjusted = adultOnly(windows, range.includes("*") && (day === 1 || day === 3));
    addOverride(exceptions, swim, date, adjusted);
    addOverride(exceptions, laps, date, lapWindows(adjusted, breaks?.[day >= 5 ? 1 : 0]));
    if (children) addOverride(exceptions, children, date, adjusted.filter(window => !window.restricted));
  }
  return { hours: children ? [swim, laps, children] : [swim, laps], exceptions };
}

function parseWeekSpans($, venue, source, today) {
  const hours = venue.groups.map(spec => {
    const rows = tableRows($, weekSpanTable($, spec)).slice(1).map(([label, range = ""]) =>
      label.replace(/\btill\b/iu, "–").replaceAll("*", "") + " " + range);
    const week = parseWeek(rows);
    if (spec.sparse && (!week.some(day => day?.length) || rows.some(row => !parseWeek([row]).some(day => day !== null)))) {
      throw new Error("Incomplete public timetable for " + spec.label);
    }
    const group = makeGroup(spec, week.map(day => restrictPoolWindows(spec.sparse ? day ?? [] : day, spec.restriction)), source);
    group.notes.push(...spec.notes ?? []);
    return group;
  });
  if (venue.id === "sigtuna-fritidscenter") return sigtunaFritidscenterHours($, hours[0], source, today);
  const exceptions = [];
  if (!venue.exceptionsUrl) {
    for (const row of tableRows($, weekSpanTable($, { table: 1 })).slice(1)) {
      addOverride(exceptions, hours[0], dateOf(row.at(-2) ?? "", today), clockRanges(row.at(-1) ?? ""));
    }
  }
  return { hours, exceptions };
}

function parseForsnasbadet($, _venue, source) {
  const rows = lines($, heading($, "^Simhallens öppettider$").next("p"));
  const week = emptyWeek();
  for (const row of rows) {
    const weekday = row.match(weekdayStart)?.[0].toLowerCase();
    if (!weekday) continue;
    const day = weekdays.indexOf(weekday);
    week[day] = row.split(/\s*\/\s*/u).flatMap(part => {
      const windows = clockRanges(part) ?? [];
      const note = /pensionärssim/iu.test(part) ? "Pensionärssim"
        : /motionssim|träningssim/iu.test(part) ? "Motionssim från 15 år" : undefined;
      return windows.map(window => note ? { ...window, restricted: true, note } : window);
    });
  }
  if (week.some(value => value === null)) throw new Error("Incomplete Forsnäsbadet swimming schedule");
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, week, source)] };
}

function parseKlaralvsbadet($, _venue, source, today) {
  const publicArea = heading($, "^Allmänhetens bad$").closest(".sv-collapsible-content");
  const motionArea = heading($, "^Motionssim$").closest(".sv-collapsible-content");
  const rows = (area, title) => lines($, area.find("h2").filter((_, node) =>
    title.test(normal($(node).text()))).first().nextUntil("h2", "p,ul"));
  const weeklyRows = area => rows(area, /^Öppettider$/iu).filter(row => weekdayStart.test(row));
  const publicWeek = parseWeek(weeklyRows(publicArea).map(fullClock));
  const motionWeek = parseWeek(weeklyRows(motionArea).map(fullClock));
  const limit = lines($, publicArea).find(row => /insläpp stänger.*före badtidens slut/iu.test(row));
  const lead = /en halvtimme/iu.test(limit ?? "") ? 30 : Number(limit?.match(/(\d+) minuter/iu)?.[1]);
  if (!Number.isFinite(lead) || publicWeek.filter(day => day?.length).length < 5
    || !motionWeek.some(day => day?.length)) throw new Error("Incomplete Klarälvsbadet hours");
  const yearMatch = normal($("main").text()).match(/sidan uppdaterad:\s*(20\d{2})-(\d{2})-\d{2}/iu);
  const decemberYear = yearMatch && Number(yearMatch[1]) - (Number(yearMatch[2]) <= 2 ? 1 : 0);
  const specialRows = rows(publicArea, /^Öppettider under högtider/iu);
  const christmasRows = rows(publicArea, /^Öppettider under jullovet$/iu);
  if (christmasRows.length && !decemberYear) throw new Error("Missing Klarälvsbadet Christmas schedule year");
  const specialDate = row => dateOf(row, today, decemberYear
    ? decemberYear + (/\bjanuari\b/iu.test(row) ? 1 : 0) : undefined);
  const published = new Map([...specialRows, ...christmasRows].flatMap(row => {
    const time = row.match(/^\d+\s+\p{L}+(?:\s+\([^)]*\))?\s+öppet(?: kl\.?)?\s+(.+)$/iu)?.[1];
    const date = time && specialDate(row);
    const windows = time && clockRanges(fullClock(time));
    return date && windows?.length ? [[date, windows]] : [];
  }));
  const christmasStart = specialDate(christmasRows.find(row => /^\d+ december öppet/iu.test(row)) ?? "");
  const resume = specialDate(christmasRows.find(row => /^från den \d+ januari/iu.test(row)) ?? "");
  if (christmasStart && resume && christmasStart < resume) {
    for (let date = christmasStart; date < resume; date = addDays(date, 1)) {
      if (!published.has(date)) published.set(date, []);
    }
  }
  const week = publicWeek.map((day, index) => [...(day ?? []), ...(motionWeek[index] ?? [])
    .map(interval => ({ ...interval, restricted: true, note: "Motionssim från 14 år" }))]);
  const admission = intervals => intervals.map(interval => ({ ...interval, end: interval.end - lead }))
    .filter(({ start, end }) => start < end);
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, week.map(admission), source);
  const exceptions = [];
  for (const [date, intervals] of published) {
    addOverride(exceptions, swim, date, intervals);
    addOverride(exceptions, entry, date, admission(intervals));
  }
  return { hours: [swim, entry], exceptions };
}

function parseHindasgarden($, _venue, source) {
  const heading = $("p").filter((_, node) => /^Öppettider spa$/iu.test(normal($(node).text()))).first();
  const publicAccess = /komma över dagen/iu.test(normal(heading.parent().text()));
  const week = parseWeek(lines($, heading.next("p")).map(row => row.replace(/(\d{1,2}),(\d{2})/gu, "$1:$2")));
  if (!publicAccess || !week.slice(0, 5).every(day => day?.length)) throw new Error("Missing public spa hours for Hindåsgården");
  return { hours: [makeGroup({ label: "Spa och bassäng", kind: "swim", poolKind: "leisure" }, week, source)] };
}

function parseClub($, venue, source) {
  const scope = $("main").length ? $("main") : $("body");
  const week = emptyWeek();
  const table = scope.find("table").first();
  let day = -1;
  for (const element of table.find("tr")) {
    const row = $(element).children("th,td").toArray().map(cell => lines($, cell));
    const [dayLabel, times = [], activities = [], comments = []] = venue.id === "skogas-simhall" && row.length === 2
      ? [[], ...row] : row;
    const label = dayLabel?.join(" ");
    if (label) {
      day = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
      if (day >= 0) week[day] = [];
    }
    if (day < 0 || !times.length || !activities.length) continue;
    const windows = clockRanges(times.join(" ").replace(/(?<=\d:\d{2}):(?=\d{1,2}:\d{2})/gu, "–")) ?? [];
    if (activities.length > 1 && activities.length !== windows.length) throw new Error("Unmatched Södertörn swimming activities");
    const comment = comments.join(" ");
    for (const [index, window] of windows.entries()) {
      const activity = activities.length === 1 ? activities[0] : activities[index];
      if (/^kvinnosim\b/iu.test(activity)) {
        week[day].push({ ...window, restricted: true, note: [activity, venue.id === "varby-simhall" && comment].filter(Boolean).join(" – ") });
      } else week[day].push(venue.id === "varby-simhall" && /^Lilla bassängen\b/iu.test(comment) ? { ...window, note: comment } : window);
    }
  }
  const hours = [makeGroup({ label: "Simhall", kind: "swim" }, week, source)];
  if (venue.id === "varby-simhall") return { hours, ...varbyHoursDetails($, source) };
  const cutoff = lines($, scope.find("p")).map(row => row.match(/^Insläpp stänger (\d+)\s*min(?:uter)? före bassängtidens slut\.?$/iu)).find(Boolean);
  if (cutoff) {
    const entryWeek = week.map(windows => windows && combineSwimWindows(windows)
      .map(window => ({ ...window, end: window.end - Number(cutoff[1]) })).filter(window => window.start < window.end));
    hours.push(makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source));
  }
  const holidays = sodertornClosedHolidays($);
  const namedClosures = ["julafton","juldagen","annandag jul","nyårsafton","nyårsdagen","midsommarafton","midsommardagen"]
    .filter(name => scope.find("li,p").toArray().some(node =>
      new RegExp("^" + name + "\\.?$", "iu").test(normal($(node).text()))))
    .filter(name => !holidays.some(holiday => holiday.name === name));
  return { hours, holidays: [...holidays, ...namedClosures.map(name => ({ name, kind: "closed" }))] };
}

function parseHagfors($, _venue, source) {
  const title = heading($, "^Öppettider$");
  const rows = lines($, title.nextUntil("h2", "p"));
  const cutoff = rows.find(row => /uppstigning ur bassängen/iu.test(row))?.match(/(\d+) minuter innan/iu)?.[1];
  if (!cutoff) throw new Error("Missing Hagfors swimming cutoff");
  const week = emptyWeek();
  for (const row of rows) {
    const weekday = row.match(weekdayStart)?.[0].toLowerCase();
    if (!weekday) continue;
    const day = weekdays.indexOf(weekday);
    const windows = clockRanges(row);
    if (windows === null) continue;
    const relax = row.match(/\((Relaxkväll[^)]*)\)/iu)?.[1];
    const adult = relax && clockRanges(relax)?.[0];
    week[day] = windows.flatMap(({ start, end }) => {
      const finish = end - Number(cutoff);
      if (finish <= start) return [];
      if (!adult) return [{ start, end: finish }];
      if (adult.start < start || adult.end !== end || adult.start >= finish) throw new Error("Invalid Hagfors relax schedule");
      return [...(adult.start > start ? [{ start, end: adult.start }] : []),
        { start: adult.start, end: finish, restricted: true, note: "Relaxkväll från 18 år" }];
    });
  }
  if (week.some(value => value === null)) throw new Error("Incomplete Hagfors opening hours");
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, week, source)] };
}


function parseArbogaHours($, venue, source, today, factsPage) {
  const title = heading($, "^Öppettider inomhusbadet$");
  const rows = lines($, title.nextUntil("h2,h3", "p"));
  const clean = row => row.replace(/,\s*/gu, " och ").replace(/:\s*/u, " ");
  const weekly = parseWeek(rows.map(clean));
  const lapRows = lines($, heading($, "^Motionssim$").nextUntil("h2,h3", "p"));
  const laps = parseWeek(lapRows.map(clean)).map(day => day ?? []);
  const lead = Number(lapRows.join(" ").match(/Kassan stänger (\d+) min(?:uter)? innan/iu)?.[1]);
  if (weekly.some(day => day === null) || !laps.some(day => day.length) || !Number.isInteger(lead)) {
    throw new Error("Missing Ekbacksbadet pool or admission hours");
  }
  const entry = weekly.map(day => day.map(({ start, end }) => ({ start, end: end - lead })).filter(item => item.start < item.end));
  const hours = [
    makeGroup({ label: "Allmänt bad", kind: "swim" }, weekly, source),
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, laps, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, entry, source),
  ];
  const notices = [];
  if (factsPage) {
    const poolUpdate = factsPage(".sv-channel-item a").filter((_, item) => {
      const title = normal(factsPage(item).find("h2,h3").text());
      return /plaskpool\p{L}*\b.*(?:avstängd|stängd|öpp)/iu.test(title);
    }).first();
    const updateTitle = normal(poolUpdate.find("h2,h3").text());
    const detail = normal(poolUpdate.find(".startpage__article-ingress2").text());
    const publication = poolUpdate.attr("href")?.match(/\/(20\d{2})-\d{2}-\d{2}-/u);
    const from = publication && dateOf(detail, today, Number(publication[1]));
    if (from && /avstängd|stängd/iu.test(updateTitle) && /tillsvidare/iu.test(detail)) {
      notices.push({ from, ongoing: true, text: updateTitle, url: new URL(poolUpdate.attr("href"), venue.url).href });
    }
  }
  return { hours, notices };
}

function arvikaComboSchedules($, venue, source, today) {
  const links = $("main .sv-text-portlet-content").filter((_, node) =>
    lines($, node).some(row => /^De tider som anges är kombibassängen öppen för allmänheten\./iu.test(row)))
    .find("a[href]");
  const origin = new URL(source.url).origin;
  const weeks = new Map();
  for (const link of links) {
    const url = URL.parse($(link).attr("href"), source.url);
    if (!url || url.origin !== origin || url.username || url.password) continue;
    const file = url.pathname.match(/^\/download\/[^/]+\/(\d{13})\/Badschema%20v\.(\d{1,2})\.pdf$/iu);
    const title = normal($(link).clone().children().remove().end().text()).match(/^Öppettider vecka (\d{1,2})$/iu);
    if (!file || !title || Number(file[2]) !== Number(title[1])) continue;
    const week = Number(file[2]);
    if (week < 1 || week > 53) continue;

    // The PDF identifies the week but omits the year. Use the dated Sitevision file version
    // to select the nearby ISO week, including a December upload for week 1.
    const version = Number(file[1]);
    const published = localClock(new Date(version)).date;
    const year = Number(published.slice(0, 4));
    const starts = [year - 1, year, year + 1].flatMap(candidate => {
      const start = isoWeekStart(candidate, week);
      return start < isoWeekStart(candidate + 1, 1) ? [start] : [];
    });
    const from = starts.find(start => start <= addDays(published, 31) && addDays(start, 6) >= published);
    if (!from) continue;
    const to = addDays(from, 6);
    if (to < today || (weeks.get(from)?.version ?? 0) >= version) continue;
    weeks.set(from, { version, schedule: { title: `Kombibassängen · vecka ${week} (PDF)`, url: url.href,
      from, to, checkedAt: source.checkedAt } });
  }
  const schedules = [...weeks.values()].map(({ schedule }) => schedule).sort((a, b) => a.from.localeCompare(b.from));
  if (venue.schedule) schedules.push({ title: "Alla veckoscheman för kombibassängen", url: new URL(venue.schedule, venue.url).href });
  return schedules;
}

function parseArvika($, venue, source, today) {
  const rows = lines($, $("main"));
  const schedule = rows.filter(row => weekdayStart.test(row) && /:\s*kl\.?\s*\d/iu.test(row));
  const week = parseWeek(schedule.map(row => row.replace(/:\s*kl\.?\s*/iu, ": ")));
  if (week.some(value => value === null)) throw new Error("Incomplete Arvika swimming schedule");
  const morning = rows.find(row => /morgonsim.*månads-, halvårs-, eller helårskort/iu.test(row));
  const staffed = morning?.match(/receptionen är bemannad från kl\.?\s*(\d{1,2})[.:](\d{2})/iu);
  if (morning && !staffed) throw new Error("Missing Arvika morning admission cutoff");
  const publicStart = staffed ? minutes(staffed[1], staffed[2]) : 0;
  const publicWeek = week.map(day => day.flatMap(interval => {
    if (interval.start >= publicStart) return [interval];
    const early = { start: interval.start, end: Math.min(publicStart, interval.end),
      restricted: true, note: "Morgonsim med giltigt periodkort" };
    return interval.end <= publicStart ? [early] : [early, { ...interval, start: publicStart }];
  }));
  const group = makeGroup({ label: "Simhall", kind: "swim" }, publicWeek, source);
  const closed = rows.find(row => /^simhallen har stängt/iu.test(row));
  const open = rows.find(row => /^simhallen har öppet kl/iu.test(row));
  const summer = closed?.match(/vecka\s+(\d{1,2})\s*[-–]\s*(\d{1,2})/iu);
  const openWindows = open ? clockRanges(open) : null;
  if (!closed || !summer || !openWindows?.length) throw new Error("Incomplete Arvika holiday hours");
  const closedHolidays = [
    ["julafton", "julafton"], ["juldagen", "juldagen"], ["nyårsafton", "nyårsafton"], ["nyårsdagen", "nyårsdagen"],
    ["långfredagen", "långfredag"], ["påskafton", "påskafton"], ["påskdagen", "påskdagen"], ["första maj", "1 maj"],
    ["kristi himmelsfärd", "kristi himmelsfärdsdag"], ["nationaldagen", "nationaldagen"],
    ["midsommarafton", "midsommarafton"], ["midsommardagen", "midsommardagen"],
  ];
  const lateHolidays = [
    ["annandag jul", "annandag jul"], ["trettondagen", "trettondag jul"],
    ["annandag påsk", "annandag påsk"], ["alla helgons dag", "alla helgonsdag"],
  ];
  const holidays = closedHolidays.filter(([, text]) => closed.toLowerCase().includes(text))
    .map(([name]) => ({ name, kind: "closed" }));
  const year = Number(today.slice(0, 4));
  const exceptions = [];
  for (const value of [year, year + 1]) {
    const dates = holidayDates(value);
    for (const [name, text] of lateHolidays) {
      if (open.toLowerCase().includes(text)) addOverride(exceptions, group, dates[name], openWindows);
    }
    const from = isoWeekStart(value, Number(summer[1]));
    const to = addDays(isoWeekStart(value, Number(summer[2])), 6);
    exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: [] });
  }
  return { hours: [group], holidays, exceptions, schedules: arvikaComboSchedules($, venue, source, today) };
}

function parseGrums($, _venue, source) {
  const title = heading($, "^Motionssim och bad$");
  if (!title.length) throw new Error("Missing Grums swimming schedule");
  const week = emptyWeek();
  let day = -1;
  for (const row of lines($, title.parent().children("p,ul"))) {
    const weekday = weekdays.indexOf(row.toLowerCase());
    if (weekday >= 0) {
      day = weekday;
      week[day] = [];
      continue;
    }
    if (day < 0 || !/^\d/u.test(row)) continue;
    const ranges = clockRanges(row.split(/\bobs\b/iu)[0]) ?? [];
    const note = row.match(/babybad(?: \d+-\d+ år)?|rehab-bad|pensionärsbad/iu)?.[0];
    week[day].push(...ranges.map(interval => note ? { ...interval, restricted: true, note } : interval));
  }
  if (week.slice(0, 6).some(value => value === null)) throw new Error("Incomplete Grums swimming schedule");
  week[6] ??= [];
  const mergedWeek = week.map(day => day
    .sort((a, b) => a.start - b.start || b.end - a.end).reduce((merged, interval) => {
      const previous = merged.find(window => window.note === interval.note && window.end >= interval.start);
      if (previous) previous.end = Math.max(previous.end, interval.end);
      else merged.push(interval);
      return merged;
    }, []));
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, mergedWeek, source)] };
}

function grumsHolidayHours(venue, html, today, hours) {
  const $ = load(html);
  const title = heading($, "^Grums bad- och sporthall$");
  const year = Number($("main").text().match(/\b(20\d{2})-12-\d{2}\b/u)?.[1]);
  if (!title.length || !year) throw new Error("Missing published Grums holiday schedule");
  const exceptions = [];
  const group = hours.find(group => group.kind === "swim");
  for (const row of lines($, title.nextUntil("h2", "ul"))) {
    if (/ordinarie öppettider/iu.test(row)) continue;
    const date = dateOf(row, today, /\bjanuari\b/iu.test(row) ? year + 1 : year);
    if (/stängt/iu.test(row)) addOverride(exceptions, group, date, []);
    else {
      const bath = [...row.matchAll(/\b(?:morgonbad|bad)\s+([^,]+)/giu)]
        .flatMap(([, times]) => clockRanges(times) ?? []);
      if (bath.length) addOverride(exceptions, group, date, bath);
    }
  }
  if (!exceptions.length) throw new Error("Missing Grums holiday exceptions: " + venue.exceptionsUrl);
  return { exceptions, notices: [] };
}

function sundbybergPoolDetails($, source, today, checkedAt) {
  const pools = [], notes = [], schedules = [];
  const kinds = new Map([["Stora bassängen", "lap"], ["Multibassäng", "teaching"], ["Undervisningsbassäng", "teaching"],
    ["Barnbassäng (regnbågsbassängen)", "leisure"], ["Plaskbassängen", "leisure"]]);
  for (const element of $("main h2")) {
    const title = normal($(element).text());
    const kind = kinds.get(title);
    if (!kind) continue;
    const rows = lines($, $(element).nextUntil("h2", "p, ul"));
    const length = rows.join(" ").match(/\b(\d{1,2}) meter lång/iu);
    const water = rows.join(" ").match(/(?:bassängvattnet är|vattentemperatur på) (\d{1,2}(?:,\d+)?) grader/iu);
    const seasonal = rows.find(row => /vattnet upp till/iu.test(row));
    const peak = seasonal?.match(/upp till (\d{1,2}(?:,\d+)?) (?:varmt )?grader/iu);
    const min = water && Number(water[1].replace(",", "."));
    const max = peak ? Number(peak[1].replace(",", ".")) : min;
    pools.push({ name: title, kind, ...(length && { length: Number(length[1]) }),
      ...(min > 0 && max >= min && max <= 45 && { temperature: [min, max] }) });
    if (seasonal) notes.push(title + " – " + seasonal);
    if (title === "Barnbassäng (regnbågsbassängen)" && rows.some(row => /under våra ordinarie öppettider/iu.test(row))
      && rows.some(row => /med medföljande vuxen/iu.test(row))) {
      notes.push("Regnbågsbassängen följer simhallens ordinarie öppettider. Små barn badar med en vuxen.");
    }
    if (title === "Plaskbassängen" && rows.some(row => /under våra ordinarie öppettider/iu.test(row))) {
      notes.push("Plaskbassängen följer simhallens ordinarie öppettider.");
    }
  }
  for (const widget of $("main .sv-se-soleil-openingHours-week")) {
    const title = normal($(widget).find("h2").first().text());
    if (!/^(?:Crawl|Motionssimning|Lek) i (?:stora bassängen|multibassängen|undervisningsbassängen)$/iu.test(title)) continue;
    const windows = [];
    for (const row of $(widget).find("li.date")) {
      const date = dateOf(normal($(row).find(".date-text").text()), today);
      if (!date || date < today || date > addDays(today, 6)) continue;
      for (const slot of $(row).find(".right .times")) {
        const times = $(slot).find(".date-time");
        const note = normal(times.siblings().text());
        for (const interval of clockRanges(normal(times.text())) ?? []) {
          windows.push({ date, ...interval, publicLanes: null, activities: [note || title] });
        }
      }
    }
    const url = new URL(source);
    if ($(widget).attr("id")) url.hash = $(widget).attr("id");
    windows.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
    schedules.push({ title, url: url.href,
      ...(windows.length && { from: windows[0].date, to: windows.at(-1).date, checkedAt, windows }) });
  }
  if (!pools.length) throw new Error("Missing Sundbyberg pool inventory");
  return { pools, notes, schedules, amenities: [] };
}

function appendDatedTableExceptions($, group, title, today, exceptions) {
  // Bro's weekly widget renders one week but also publishes future exceptions in its initial state.
  const headingText = normal(title.text());
  const payloads = $("main script").toArray().flatMap(node => {
    const raw = $(node).text().trim().match(/^AppRegistry\.registerInitialState\('[^']+',\s*(\{"place":.*\})\);$/su)?.[1];
    if (!raw) return [];
    try {
      const { place } = JSON.parse(raw);
      return place?.plusboxHeading === headingText && Array.isArray(place.openinghours?.deviating)
        ? [place.openinghours.deviating] : [];
    } catch { return []; }
  });
  if (payloads.length !== 1) return;
  const rendered = new Set(exceptions.filter(item => item.label === group.label).map(item => item.from));
  const dates = new Map();
  const clock = /^\d{1,2}[.:]\d{2}$/u;
  const last = addDays(today, 90);
  for (const row of payloads[0]) {
    const date = row?.date;
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(date) || date < today || date > last
      || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date || rendered.has(date)) continue;
    const closed = !row.open && !row.close && /^Stängt\b/iu.test(row.reason ?? "");
    const start = typeof row.open === "string" && clock.test(row.open) ? minutes(...row.open.split(/[.:]/u)) : NaN;
    const end = typeof row.close === "string" && clock.test(row.close) ? minutes(...row.close.split(/[.:]/u)) : NaN;
    const intervals = closed ? [] : start < end && end <= 1440 ? [{ start, end }] : null;
    const previous = dates.get(date);
    dates.set(date, intervals && previous !== null && (!previous || Boolean(previous.length) === Boolean(intervals.length))
      ? [...(previous ?? []), ...intervals] : null);
  }
  for (const [date, intervals] of dates) {
    if (intervals) addOverride(exceptions, group, date, combineSwimWindows(intervals));
    else exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
  }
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
    if (venue.format === "datedTables") appendDatedTableExceptions($, group, title, today, exceptions);
    return group;
  });
  return { hours, exceptions };
}

function motalaWidget($, spec) {
  return heading($, spec.heading).nextUntil("h2", ".mk_opening_hours_js").first();
}

async function fetchFalkenbergCalendar(url, today, fetchOfficial) {
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  return Promise.all(Array.from({ length: 4 }, (_, index) => {
    const date = addDays(monday, index * 7);
    const page = new URL(url);
    page.searchParams.set("start", date);
    return fetchOfficial(page.href, "json").then(data => ({ date, data }));
  }));
}

function parseFalkenbergCalendar(pages, venue, source) {
  const hours = venue.groups.map(spec => makeGroup(spec, emptyWeek(), source));
  const exceptions = [];
  for (const { date, data } of pages) {
    if (data.start_date !== date || data.end_date !== addDays(date, 7) || !Array.isArray(data.events) ||
      !Array.isArray(data.facilities) || venue.groups.some(spec => !data.facilities.includes(spec.calendar))) {
      throw new Error("Unrecognized Falkenberg swimming calendar for " + date);
    }
    for (const [index, spec] of venue.groups.entries()) {
      const windows = new Map();
      for (const event of data.events.filter(row => row.facility === spec.calendar)) {
        if (event.date < date || event.date >= data.end_date) continue;
        const intervals = !event.is_all_day && clockRanges(event.start_time + "–" + event.end_time);
        if (intervals?.length !== 1) throw new Error("Invalid Falkenberg swim event on " + event.date);
        const note = /anpassad badtid/iu.test(event.title) ? "Anpassad badtid"
          : /aftonbad/iu.test(event.title) ? "Aftonbad för vuxna" : undefined;
        const window = note ? { ...intervals[0], note, restricted: true } : intervals[0];
        windows.set(event.date, [...(windows.get(event.date) ?? []), window]);
      }
      for (let day = date; day < data.end_date; day = addDays(day, 1)) {
        addOverride(exceptions, hours[index], day, windows.get(day) ?? []);
      }
    }
  }
  return { hours, exceptions };
}

function parseSaxnasSummer($, _venue, source, today) {
  const title = heading($, "^Öppettider för Sydpoolen sommaren 20\\d{2}$");
  if (!title.length) throw new Error("Missing Saxnäs pool season");
  const year = Number(normal(title.text()).slice(-4));
  const weekday = "([\\p{L}]+) vecka (\\d{1,2})";
  const days = new RegExp("^" + weekday + "\\s*[-–]\\s*" + weekday + "$", "iu");
  const paragraphs = $("p").toArray().map(node => lines($, node));
  const regular = paragraphs.find(rows => rows.some(row => days.test(row)));
  if (!regular) throw new Error("Missing Saxnäs regular pool hours");
  const [, firstDay, firstWeek, lastDay, lastWeek] = regular.find(row => days.test(row)).match(days);
  const calendarDay = (day, week) => {
    const weekdayIndex = weekdays.indexOf(day.toLowerCase());
    if (weekdayIndex < 0 || Number(week) < 1 || Number(week) > 53) throw new Error("Invalid Saxnäs pool week");
    return addDays(isoWeekStart(year, Number(week)), weekdayIndex);
  };
  const daily = regular.filter(row => /alla dagar/iu.test(row)).map(clockRanges).find(value => value?.length);
  if (!daily) throw new Error("Missing Saxnäs daily pool hours");
  const from = calendarDay(firstDay, firstWeek), to = calendarDay(lastDay, lastWeek);
  const blocks = [{ from, to, week: Array(7).fill(daily) }];
  const extended = paragraphs.find(rows => rows.some(row => /utökad badsäsong/iu.test(row)));
  let weatherDay;
  if (extended) {
    const daily = extended.filter(row => /öppettider/iu.test(row)).map(clockRanges).find(value => value?.length);
    if (!daily) throw new Error("Missing Saxnäs extended pool hours");
    const calendarDate = "(\\d{1,2} \\p{L}+)";
    const dateSpan = new RegExp("^[-–]?\\s*(?:" + calendarDate + "|(nationaldagen[^–-]*))\\s*[-–]\\s*" + calendarDate + "$", "iu");
    const spans = extended.map(row => row.match(dateSpan)).filter(Boolean);
    if (!spans.length) throw new Error("Missing Saxnäs extended pool dates");
    for (const [, begin, nationalDay, end] of spans) {
      const start = nationalDay ? year + "-06-06" : dateOf(begin, today, year);
      if (nationalDay && /väder/iu.test(nationalDay)) weatherDay = start;
      const first = start === weatherDay ? addDays(start, 1) : start;
      const last = dateOf(end, today, year);
      if (!first || !last || first > last) throw new Error("Invalid Saxnäs extended pool dates");
      if (first < from) blocks.push({ from: first, to: last < from ? last : addDays(from, -1), week: Array(7).fill(daily) });
      if (last > to) blocks.push({ from: first > to ? first : addDays(to, 1), to: last, week: Array(7).fill(daily) });
    }
  }
  blocks.sort((a, b) => a.from.localeCompare(b.from));
  const data = publishedSummer(blocks, year, today, source);
  if (weatherDay && data.closure?.to === weatherDay) data.closure.to = addDays(weatherDay, -1);
  return data;
}

function pirateIslandCalendarQuery(today) {
  const year = Number(today.slice(0, 4));
  return { start_date: year + "-01-01", end_date: year + 1 + "-12-31", per_page: 100 };
}

async function fetchPirateIslandCalendar(hours, today, fetchOfficial) {
  const url = new URL("/wp-json/tribe/events/v1/events", hours);
  url.search = new URLSearchParams(pirateIslandCalendarQuery(today));
  return fetchOfficial(url.href, "json");
}

function pirateIslandEventDate(value) {
  if (typeof value !== "string") return;
  const date = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(date)) return;
  const parsed = new Date(date);
  if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date) return date;
}

function parsePirateIslandCalendar(calendar, _venue, source, today) {
  const { start_date: firstDate, end_date: lastDate, per_page: limit } = pirateIslandCalendarQuery(today);
  if (!Array.isArray(calendar?.events) || calendar.events.length > limit || calendar.total_pages > 1) {
    throw new Error("Incomplete Pirate Island calendar");
  }
  const group = makeGroup({ label: "Vattenland", kind: "swim" }, emptyWeek(), source);
  const exceptions = [];
  let closure;
  for (const { title, start_date: starts, end_date: ends, description } of calendar.events) {
    const start = pirateIslandEventDate(starts), end = pirateIslandEventDate(ends);
    if (!start || !end || start > end) {
      throw new Error("Invalid Pirate Island calendar dates");
    }
    if (end < firstDate || start > lastDate) continue;
    const from = start < firstDate ? firstDate : start;
    const to = end > lastDate ? lastDate : end;
    if (/stängt för säsongen/iu.test(title) && from <= today && to >= today) {
      closure = { from, to, text: "Stängt för säsongen", url: source.url };
    }
    const $ = load(description ?? "");
    const hours = lines($, $("body")).filter(row => /(?:äventyrsbad(?:et)?|vattenland(?:et)?)\s*(?:är\s+)?(?:öppet\s+)?kl\.?\s*\d/iu.test(row))
      .map(row => clockRanges(fullClock(row.replace(/\.$/u, "")))).find(value => value?.length);
    if (!hours) continue;
    exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: hours });
  }
  return { hours: [group], exceptions, closure };
}

async function fetchMotalaCalendar(venue, url, fetchOfficial) {
  const $ = load(await fetchOfficial(url));
  await Promise.all(venue.groups.map(async spec => {
    const widget = motalaWidget($, spec);
    const link = widget.find("a[rel='next']").attr("href");
    if (!link || !link.startsWith("/ajax/mk_opening_hours/")) return;
    const next = await fetchOfficial(new URL(link, url).href).catch(() => undefined);
    if (!next) return;
    const $next = load(next);
    widget.find(".mabel-bhi-businesshours-inline").append($next(".mbhi-row:has(.mabel-bhi-day)").toArray()
      .map(row => $next(row).prop("outerHTML")).join(""));
  }));
  return $.html();
}

function parseMotalaCalendar($, venue, source, today) {
  const lead = Number(normal($("main li").text()).match(/stänger\s+(\d{1,2})\s+minuter före badtidens slut/iu)?.[1]);
  if (!Number.isFinite(lead)) throw new Error("Missing Motala cashier cutoff");
  const schedules = venue.groups.map(spec => {
    const days = new Map();
    const rows = motalaWidget($, spec).find(".mbhi-row:has(.mabel-bhi-day)");
    for (const row of rows.toArray()) {
      const label = normal($(row).find(".mabel-bhi-day").text());
      const date = dateOf(label, today);
      const intervals = clockRanges(normal($(row).children("div").eq(1).text()));
      if (!date || intervals === null || label.toLowerCase().split(" ")[0] !== weekdays[(new Date(date).getUTCDay() + 6) % 7]) continue;
      if (date >= today && date <= addDays(today, 13)) days.set(date, intervals);
    }
    return days;
  });
  if (schedules.some(days => !days.has(today))) throw new Error("Missing current Motala pool hours");
  const hours = venue.groups.map(spec => makeGroup(spec, emptyWeek(), source));
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const exceptions = [];
  for (const date of schedules[0].keys()) {
    if (!schedules.every(days => days.has(date))) continue;
    const windows = schedules.map(days => days.get(date));
    hours.forEach((group, index) => addOverride(exceptions, group, date, windows[index]));
    const admission = combineSwimWindows(windows.flat()).map(window => ({ ...window, end: window.end - lead }))
      .filter(window => window.end > window.start);
    addOverride(exceptions, entry, date, admission);
  }
  return { hours: [...hours, entry], exceptions };
}


function parseVansbroSwim($, _venue, source, today) {
  const table = $("table").toArray().map(node => tableRows($, node))
    .find(([header]) => header.some(cell => /^Mer information$/iu.test(cell)));
  if (!table) throw new Error("Missing Vansbro dated swimming schedule");
  const groups = [
    { label: "Allmänhetens bad", kind: "swim" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Pensionärstid", kind: "swim" },
  ].map(spec => makeGroup(spec, emptyWeek(), source));
  const exceptions = [];
  let previous;
  for (const [weekday, label, schedule, activities] of table.slice(1)) {
    const date = dateOf(label, today);
    if (!date) throw new Error("Missing Vansbro schedule date");
    if (previous && date !== addDays(previous, 1)) throw new Error("Noncontiguous Vansbro swimming schedule");
    const day = weekdays.indexOf(weekday.toLowerCase());
    if (day >= 0 && day !== (new Date(date).getUTCDay() + 6) % 7) throw new Error("Vansbro weekday differs from schedule date");
    const times = schedule.split(/,\s*/u);
    const descriptions = activities.split(/,\s*/u);
    if (times.length !== descriptions.length) throw new Error("Unrecognized Vansbro activity labels");
    const windows = groups.map(() => []);
    times.forEach((value, index) => {
      const interval = clockRanges(value.replace(/[()]/gu, ""));
      if (!interval) throw new Error("Unrecognized Vansbro date hours: " + value);
      const activity = descriptions[index];
      const isSenior = /pensionär/iu.test(activity);
      const group = isSenior ? 2 : /(?:motions|morgon)sim/iu.test(activity) ? 1 : 0;
      windows[group].push(...interval.map(item => isSenior ? { ...item, restricted: true, note: "Pensionärstid" } : item));
    });
    groups.forEach((group, index) => addOverride(exceptions, group, date, windows[index]));
    previous = date;
  }
  if (!exceptions.length) throw new Error("No Vansbro calendar dates");
  return { hours: groups, exceptions };
}

function parsePlasket($, _venue, source, _today, factsPage) {
  const text = normal($("main").text() || $("body").text());
  if (!/tempererad 25-meters utomhusbassäng/iu.test(text)) throw new Error("Unrecognized Plasket pool page");
  if (/plasket har nu stängt för säsongen/iu.test(text)) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const swim = { label: "Bad", kind: "swim", poolKind: "lap", poolLength: 25 };
  const operatorText = factsPage && normal(factsPage("main").text() || factsPage("body").text());
  const posted = operatorText?.match(/(\d{1,2}(?:[.:]\d\d)?\s*[-–]\s*\d{1,2}(?:[.:]\d\d)?)\s+alla dagar/iu);
  return { hours: [makeGroup(swim, /\bplasket är (?:nu )?öppet/iu.test(text) && posted
    ? weekdays.map(() => clockRanges(fullClock(posted[1]))) : emptyWeek(), source)] };
}

function parseNorsjoHours($, venue, source) {
  const reference = $("meta[property='article:modified_time']").attr("content")?.slice(0, 10);
  if (!reference || !Number.isFinite(Date.parse(reference))) throw new Error("Missing Norsjö schedule date");
  const year = Number(reference.slice(0, 4));
  const groups = [
    { label: "Simhall", kind: "swim" },
    { label: "Babybad", kind: "swim", poolKind: "teaching" },
  ];
  const hours = groups.map(group => makeGroup(group, emptyWeek(), source));
  const headers = $("main p").filter((_, node) => /^vecka \d{1,2}$/iu.test(normal($(node).text())));
  if (!headers.length) throw new Error("Missing Norsjö weekly schedules");
  const exceptions = [];
  const weeks = new Set();
  for (const header of headers.toArray()) {
    const week = Number(normal($(header).text()).match(/\d{1,2}/u)?.[0]);
    if (week < 1 || week > 53 || weeks.has(week)) throw new Error("Invalid Norsjö swimming week");
    weeks.add(week);
    const from = [year - 1, year, year + 1].map(candidate => isoWeekStart(candidate, week))
      .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(reference)) - Math.abs(Date.parse(b) - Date.parse(reference)))[0];
    const byGroup = groups.map(() => emptyWeek().map(() => []));
    let day = -1;
    const rows = [];
    for (let paragraph = $(header).next(); paragraph.length; paragraph = paragraph.next()) {
      if (/^vecka /iu.test(normal(paragraph.text()))) break;
      if (paragraph.is("p")) rows.push(...lines($, paragraph));
    }
    for (const row of rows) {
      const weekday = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
      if (weekday >= 0) {
        day = weekday;
        continue;
      }
      const times = day >= 0 && clockRanges(row);
      if (!times?.length) continue;
      const group = /babybad/iu.test(row) ? 1 : /allmänbad|barnpool|motionssim/iu.test(row) ? 0 : -1;
      if (group < 0) continue;
      const note = row.replace(/^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}\s*/u, "");
      byGroup[group][day].push(...times.map(interval => note ? { ...interval, note } : interval));
    }
    if (!byGroup[0].some(day => day.length)) throw new Error("Missing Norsjö public swimming times");
    for (const [index, group] of hours.entries()) {
      byGroup[index].forEach((intervals, day) => addOverride(exceptions, group, addDays(from, day), intervals));
    }
  }
  const cutoff = lines($, headers.first().parent()).find(row => /^obs: bassäng.*stänger 30 minuter/iu.test(row));
  const visit = cutoff ? { ...venue.visit, notes: [cutoff] } : venue.visit;
  return { hours, exceptions, visit };
}

function parseSitevisionCalendar($, venue, source, today) {
  const items = $("main script[type='application/json'][data-id^='app_data_']").toArray().flatMap(node => {
    const data = JSON.parse($(node).text());
    return Array.isArray(data.items) ? data.items : [];
  });
  const earlyPoolClose = venue.id === "eddahallen" && lines($, $("main p"))
    .map(row => row.match(/lördagar, söndagar samt helgdagar stänger alla bassänger (\d+) min(?:uter)? före utsatt tid/iu)).find(Boolean);
  const seasonClosedDays = [];
  const exceptions = [];
  const hours = venue.groups.flatMap(spec => {
    const schedule = items.find(item => item.name === spec.calendar)?.openingHours;
    const current = Array.isArray(schedule) && schedule.find(row => row.isToday);
    if (!current || schedule.length < 7 || dateOf(current.date, today) !== today) {
      throw new Error("Missing current public calendar for " + spec.calendar);
    }
    const closedDates = venue.environment === "outdoor" && spec.kind === "swim" ? new Set() : undefined;
    if (closedDates) seasonClosedDays.push(closedDates);
    const group = makeGroup(spec, emptyWeek(), source);
    const childPool = spec.childPoolRestriction && makeGroup({ label: "Barnbassängen", kind: "swim", poolKind: "leisure" }, emptyWeek(), source);
    for (const row of schedule) {
      const date = dateOf(row.date, today);
      if (!date) throw new Error("Invalid calendar date: " + row.date);
      const writtenDay = weekdays.indexOf(row.date.toLowerCase().match(weekdayStart)?.[0]);
      if (writtenDay !== (new Date(date).getUTCDay() + 6) % 7) throw new Error("Calendar weekday and date disagree: " + row.date);
      if (closedDates && /^stängt för säsongen[.!]?$/iu.test(normal(row.time) || normal(row.info ?? ""))) closedDates.add(date);
      const ranges = normal(row.time).split(/,\s*(?=[a-zåäö])/iu).filter(text => !/^(?:dusch|bastu|vattenträning)/iu.test(text));
      const intervals = ranges.length ? clockRanges(ranges.join(", ")) : [];
      const closed = /^(?:[-–—]\s*$|endast (?:för )?bokade grupper\b)/iu.test(normal(row.time)) ||
        (!normal(row.time) && /^stängt för säsongen\b/iu.test(normal(row.info ?? "")));
      if (intervals === null && !closed) throw new Error("Unrecognized calendar hours: " + row.time);
      const rowLead = (row.info ?? "").match(/bassänger stänger (\d+) minuter före/iu)?.[1];
      const holidays = earlyPoolClose && holidayDates(Number(date.slice(0, 4)));
      const publishedLead = earlyPoolClose && (writtenDay >= 5 || publicHolidays.some(name => holidays[name] === date));
      const lead = Number(rowLead ?? (publishedLead ? earlyPoolClose[1] : 0));
      const windows = (intervals ?? []).map(interval => lead ? { ...interval, end: interval.end - lead } : interval)
        .filter(interval => interval.end > interval.start);
      addOverride(exceptions, group, date, windows);
      if (childPool) {
        const detail = normal(row.info ?? "").match(/^Barnbassängen:\s*(.+)$/iu)?.[1];
        if (detail) addOverride(exceptions, childPool, date, restrictPoolWindows(clockRanges(detail), spec.childPoolRestriction));
        else if (closed || /^stängt[.!]?$/iu.test(normal(row.time))) addOverride(exceptions, childPool, date, []);
      }
    }
    return childPool ? [group, childPool] : [group];
  });
  let closure;
  if (seasonClosedDays.length && seasonClosedDays.every(dates => dates.has(today))) {
    let to = today;
    while (seasonClosedDays.every(dates => dates.has(addDays(to, 1)))) to = addDays(to, 1);
    closure = { from: today, to, text: "Stängt för säsongen", url: source.url };
  }
  return { hours, exceptions, closure };
}

function parseMoliden($, _venue, source, today, holiday) {
  const hours = [
    { label: "Insläpp", kind: "entry" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Allmänt bad", kind: "swim" },
    { label: "Bebissim", kind: "swim", poolKind: "teaching" },
  ].map(spec => makeGroup(spec, emptyWeek(), source));
  const schedules = new Map();
  const read = page => {
    const updated = normal(page("main").text()).match(/senast ändrad:\s*(\d{1,2} \p{L}+ 20\d{2})/iu);
    const published = updated && dateOf(updated[1], today);
    if (!published) throw new Error("Missing Moliden opening hours publication date");
    const year = Number(published.slice(0, 4));
    let monday;
    let group;
    for (const row of lines(page, page("main .article-editor").first())) {
      const week = row.match(/^(?:vecka\s+|v\.\s*)(\d{1,2})(?:\/1)?$/iu);
      if (week) {
        const weeks = [year - 1, year, year + 1].map(value => isoWeekStart(value, Number(week[1])));
        monday = weeks.sort((a, b) => Math.abs(Date.parse(a) - Date.parse(published)) - Math.abs(Date.parse(b) - Date.parse(published)))[0];
        group = undefined;
        continue;
      }
      const weekday = row.match(weekdayStart);
      if (weekday && monday) {
        group = [[], [], []];
        const date = addDays(monday, weekdays.indexOf(weekday[0].toLowerCase()));
        schedules.set(date, group);
        continue;
      }
      if (!group || !/mot(?:ions|ins)sim|allmänt bad|bebissim/iu.test(row)) continue;
      const intervals = outdoorClockRanges(row);
      if (!intervals?.length) throw new Error("Missing public Moliden pool hours: " + row);
      if (/mot(?:ions|ins)sim/iu.test(row)) group[0].push(...intervals);
      if (/allmänt bad/iu.test(row)) group[1].push(...intervals);
      if (/bebissim/iu.test(row)) {
        group[2].push(...intervals.map(interval => ({ ...interval, restricted: true, note: "Bebissim" })));
      }
    }
  };
  if (!/receptionen stänger 30 minuter före simhallen/iu.test(normal($("main").text()))) {
    throw new Error("Missing Moliden admission cutoff");
  }
  read($);
  if (!schedules.size) throw new Error("Missing Moliden pool calendar");
  if (holiday && heading(holiday, "Jullov$").length) read(holiday);
  const exceptions = [];
  for (const [date, daily] of schedules) {
    if (date < today || date > addDays(today, 42)) continue;
    const entry = combineSwimWindows(daily.flat().map(({ start, end }) => ({ start, end })))
      .map(({ start, end }) => ({ start, end: end - 30 })).filter(interval => interval.start < interval.end);
    addOverride(exceptions, hours[0], date, entry);
    daily.forEach((intervals, index) => addOverride(exceptions, hours[index + 1], date, intervals));
  }
  return { hours, exceptions };
}

function parseLunnevibadet($, _venue, source, today) {
  if (!/reception, bastu och simhall stänger 30 minuter innan anläggningen/iu.test(normal($("main").text()))) {
    throw new Error("Missing Lunnevibadet closing rule");
  }
  const ordinary = emptyWeek();
  const members = emptyWeek();
  const [header, ...rows] = tableRows($, $("main table").first());
  if (!header.includes("Allmänhetens bad") || !header.includes("Enbart motionssim")) {
    throw new Error("Missing Lunnevibadet public hours table");
  }
  const beforeClosing = intervals => intervals.map(interval => ({ ...interval, end: interval.end - 30 }))
    .filter(interval => interval.start < interval.end);
  for (const [label, swim, lap] of rows) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    const publicSwim = clockRanges(swim);
    const lapSwim = clockRanges(lap);
    if (!publicSwim || !lapSwim) throw new Error("Unreadable Lunnevibadet weekday hours for " + label);
    ordinary[day] = publicSwim.length ? [...publicSwim.slice(0, -1), ...beforeClosing(publicSwim.slice(-1))] : [];
    members[day] = publicSwim.reduce((intervals, publicTime) => intervals.flatMap(interval => [
      ...(interval.start < publicTime.start ? [{ ...interval, end: Math.min(interval.end, publicTime.start) }] : []),
      ...(interval.end > publicTime.end ? [{ ...interval, start: Math.max(interval.start, publicTime.end) }] : []),
    ]), lapSwim).map(interval => ({ ...interval, restricted: true, note: "Armband med årskort eller klippkort krävs" }));
  }
  const publicGroup = makeGroup({ label: "Allmänhetens bad", kind: "swim" }, ordinary, source);
  const laps = makeGroup({ label: "Enbart motionssim", kind: "swim", poolKind: "lap" }, members, source);
  const published = $('meta[name="rek:moddate"]').attr("content")?.slice(0, 10);
  const exceptions = [];
  if (published) {
    const named = { ...holidayDates(Number(published.slice(0, 4))), ...Object.fromEntries(
      Object.entries(holidayDates(Number(published.slice(0, 4)) + 1)).filter(([name]) =>
        ["nyårsdagen", "trettondagsafton", "trettondagen"].includes(name))) };
    for (const row of lines($, heading($, "^Avvikande tider:").nextUntil("h2").filter("p"))) {
      const match = row.match(/^(\d{1,2}\/\d{1,2}|[\p{L} ]+):?\s*(\d.*|stängt)$/iu);
      if (!match) continue;
      const name = match[1].trim().toLowerCase().replace(/^trettondag jul$/u, "trettondagen");
      const date = named[name] ?? dateOf(name, published);
      const intervals = outdoorClockRanges(match[2]);
      if (date && date >= today && intervals !== null) {
        addOverride(exceptions, publicGroup, date, beforeClosing(intervals));
        addOverride(exceptions, laps, date, []);
      }
    }
  }
  return { hours: [publicGroup, laps], exceptions };
}

function parseToreboda($, _venue, source, today, school) {
  const title = heading($, "^Öppettider (höst|vår)terminen 20[0-9]{2}$");
  const term = normal(title.text()).replace(/^Öppettider /iu, "");
  const year = Number(term.match(/20\d{2}/u)?.[0]);
  const schedule = title.next("ul");
  const conditions = normal(schedule.next("p").text());
  if (!year || !/kassan stänger 30 minuter före badtidens slut/iu.test(conditions) ||
      !/stängt alla aftnar, helgdagar och röda dagar/iu.test(conditions)) {
    throw new Error("Missing Töreboda simhall season or admission rules");
  }
  const schoolTerm = school ? heading(school, "^" + term + "$") : undefined;
  const period = schoolTerm && lines(school, schoolTerm.next("p"))[0]?.match(/(\d{1,2} \p{L}+)\s*[-–]\s*\p{L}+\s+(\d{1,2} \p{L}+)/u);
  const from = period && dateOf(period[1], today, year);
  const to = period && dateOf(period[2], today, year);
  if (!from || !to || from > to) throw new Error("Missing official Töreboda term dates");
  const week = Array.from({ length: 7 }, () => []);
  const cancellations = new Map();
  for (const row of lines($, schedule.find("li"))) {
    const day = weekdays.indexOf(row.split(":")[0].toLowerCase());
    const intervals = outdoorClockRanges(row);
    if (day < 0 || !intervals?.length) throw new Error("Unrecognized Töreboda simhall hours: " + row);
    if (/pensionärsbad/iu.test(row)) {
      Object.assign(intervals[0], { restricted: true, note: "Pensionärsbad" });
      const cancelled = row.match(/inställt vecka (\d{1,2})/iu);
      if (cancelled) cancellations.set(day, Number(cancelled[1]));
    }
    if (/motionssim\.\*$/iu.test(row) && /åldersgräns 15 år/iu.test(conditions)) {
      Object.assign(intervals.at(-1), { restricted: true, note: "Motionssim (15+)" });
    }
    week[day] = intervals;
  }
  const swim = makeGroup({ label: "Simhallen", kind: "swim" }, emptyWeek(), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const exceptions = [];
  const closed = new Set([year, year + 1].flatMap(value => Object.entries(holidayDates(value))
    .filter(([name]) => !name.startsWith("dag före "))
    .map(([, date]) => date)));
  for (let offset = 0; offset < 42; offset++) {
    const date = addDays(today, offset);
    const day = (new Date(date).getUTCDay() + 6) % 7;
    const cancelled = cancellations.get(day);
    const cancelledDate = cancelled && addDays(isoWeekStart(year, cancelled), day);
    if (closed.has(date) || date === cancelledDate) {
      addOverride(exceptions, swim, date, []);
      addOverride(exceptions, entry, date, []);
    } else if (from <= date && date <= to) {
      const slots = week[day];
      const gates = combineSwimWindows(slots.map(({ start, end }) => ({ start, end })))
        .map(({ start, end }) => ({ start, end: end - 30 })).filter(interval => interval.start < interval.end);
      addOverride(exceptions, swim, date, slots);
      addOverride(exceptions, entry, date, gates);
    }
  }
  return { hours: [entry, swim], exceptions };
}

function parseVilanOutdoor($, venue, source, today) {
  const headingPortlet = heading($, "^Utomhusbadet$").closest(".sv-text-portlet");
  const outdoor = headingPortlet.nextUntil(".sv-text-portlet:has(h2)");
  const calendars = outdoor.filter(".sv-limepark-openhours2-view-week");
  const id = calendars.first().attr("id")?.replace(/^svid/u, "");
  const inlineCalendar = outdoor.find("script").toArray().map(node => $(node).text())
    .find(text => text.startsWith("AppRegistry.registerInitialState('" + id + "',"));
  if (inlineCalendar) {
    const data = JSON.parse(inlineCalendar.slice(inlineCalendar.indexOf("{"), inlineCalendar.lastIndexOf("}") + 1));
    const calendar = Object.values(data.daysMap ?? {}).flatMap(day => day.items).find(item => item.name)?.name;
    if (calendar) return parseLimeparkCalendar([$.html()], { ...venue, groups: [
      { label: "Utomhusbadet", kind: "swim", calendarId: id, calendar },
    ] }, source, today);
  }
  if (!/tiderna för utebadet visas endast under säsong/iu.test(normal(outdoor.text()))) {
    throw new Error("Missing Vilanbadet outdoor season status");
  }
  const monthDay = today.slice(5);
  const closed = monthDay < "06-01" || monthDay > "08-31";
  return { hours: [makeGroup({ label: "Utomhusbadet", kind: "swim" }, emptyWeek(), source)],
    ...(closed ? { closure: { from: today, to: addDays(today, 1), text: "Stängt för säsongen", url: source.url } } : {}) };
}

function parseArdalabadet($, _venue, source, today) {
  const text = normal(heading($, "^Öppettider$").nextAll("p").slice(0, 3).text());
  const season = text.match(/Ardalabadet öppnar (?:\p{L}+ )?(\d{1,2} \p{L}+).*?stänger (?:\p{L}+ )?(\d{1,2} \p{L}+)/iu);
  const regular = text.match(/måndag[-–]fredag\s*(.*?)\s+och\s+lördag[-–]söndag\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  const year = Number(normal($("main").text()).match(/uppdaterad\s+(20\d{2})-\d{2}-\d{2}/iu)?.[1]);
  if (!season || !regular || !year) throw new Error("Missing Ardalabadet season dates or hours");
  const from = dateOf(season[1], today, year);
  const to = dateOf(season[2], today, year);
  const week = Array.from({ length: 7 }, (_, index) => clockRanges(regular[index < 5 ? 1 : 2]));
  const result = publishedSummer([{ from, to, week }], year, today, source);
  if (/midsommarafton och midsommardagen är badet stängt/iu.test(text) && result.exceptions) {
    const { midsommarafton, midsommardagen } = holidayDates(year);
    const closed = new Set([midsommarafton, midsommardagen]);
    for (const override of result.exceptions) if (closed.has(override.from)) override.intervals = [];
  }
  return result;
}

function parseLimeparkCalendar(pages, venue, source, today) {
  const specs = venue.groups ?? [{ label: venue.name, kind: "swim", calendarId: venue.calendarId, calendar: venue.name }];
  const hours = specs.map(spec => makeGroup(spec, emptyWeek(), source));
  const exceptions = [];
  const currentGroups = new Set();
  const laneWindows = new Map();
  for (const html of pages) {
    const $ = load(html);
    const scripts = $("script").toArray().map(node => $(node).text());
    const morningNote = lines($, $(venue.factsSelector).find("p")).find(text => /^\*Morgonbad klockan/iu.test(text));
    for (const [index, spec] of specs.entries()) {
      const group = hours[index];
      const module = scripts.find(text => text.startsWith("AppRegistry.registerInitialState('" + spec.calendarId + "',"));
      if (!module) continue;
      const data = JSON.parse(module.slice(module.indexOf("{"), module.lastIndexOf("}") + 1));
      for (const [date, { items }] of Object.entries(data.daysMap ?? {})) {
        if (!/^20\d{2}-\d{2}-\d{2}$/u.test(date) || exceptions.some(entry => entry.label === group.label && entry.from === date)) continue;
        const item = items.find(row => row.name === spec.calendar);
        if (!item) continue;
        const { opens, closes, isOpen } = item.currentRule;
        const descriptions = opens.map((open, index) => closes[index] ? open + "–" + closes[index] : open).join(", ");
        const regular = isOpen ? clockRanges(descriptions) ?? [] : [];
        const limited = [...descriptions.matchAll(/\(([^)]+)\)/gu)].flatMap(([, text]) =>
          (clockRanges(text) ?? []).map(interval => ({ ...interval, restricted: true, note: text.split(/\s+(?=\d{1,2}[.:]\d{2})/u)[0].replace(/\*$/u, "") })));
        const morning = morningNote && /\*\s*$/u.test(descriptions)
          ? (clockRanges(morningNote.replace(/(?<=\d)\.(?=\s)/gu, "")) ?? [])
            .map(interval => ({ ...interval, note: morningNote.replace(/^\*/, "") }))
          : [];
        if (isOpen && !regular.length && !limited.length && !morning.length) continue;
        const intervals = [...morning, ...limited, ...regular];
        addOverride(exceptions, group, date, spec.note || spec.restricted ? intervals.map(interval => ({
          ...interval,
          ...(spec.note ? { note: spec.note } : {}),
          ...(spec.restricted ? { restricted: true } : {}),
        })) : intervals);
        if (date === today && item.isToday) currentGroups.add(group);
        const laneCount = spec.poolKind === "lap" && !spec.restricted && spec.poolLength
          ? item.name.match(/\(Lunchsim endast ([1-9]\d?) ban(?:a|or)\)$/iu)?.[1] : undefined;
        if (laneCount && date >= today && regular.length) {
          const windows = laneWindows.get(spec) ?? [];
          windows.push(...regular.map(interval => ({
            date, ...interval, publicLanes: Number(laneCount), activities: [group.label],
          })));
          laneWindows.set(spec, windows);
        }
      }
    }
  }
  if (currentGroups.size !== hours.length) throw new Error("Missing current public calendar for " + venue.name);
  const schedules = [...laneWindows].map(([spec, windows]) => {
    windows.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
    return { title: "Motionssim och banor", ...source, length: spec.poolLength,
      from: windows[0].date, to: windows.at(-1).date, windows };
  });
  return { hours, exceptions, schedules };
}

async function fetchLimeparkCalendar(venue, url, today, fetchOfficial) {
  const first = await fetchOfficial(url);
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  const future = await Promise.all([7, 14, 21, 28, 35].map(offset => {
    const thursday = new Date(addDays(monday, offset + 3));
    const year = thursday.getUTCFullYear();
    const week = Math.ceil((thursday - Date.UTC(year, 0, 1) + 86_400_000) / (7 * 86_400_000));
    const page = new URL(url);
    for (const id of venue.calendarIds ?? venue.groups.map(spec => spec.calendarId)) {
      page.searchParams.set("date" + id.replace(".", "_"), week + "-" + year);
    }
    return fetchOfficial(page.href).catch(() => undefined);
  }));
  return [first, ...future.filter(Boolean)];
}

function parseAmalSimhall($, _venue, source, today) {
  const ageRule = (intervals, from) => !from ? intervals : intervals.flatMap(interval => [
    ...(interval.start < from ? [{ ...interval, end: Math.min(interval.end, from) }] : []),
    ...(interval.end > from ? [{ ...interval, start: Math.max(interval.start, from), restricted: true, note: "18-årsgräns" }] : []),
  ]);
  const schedule = pattern => {
    const table = heading($, pattern).next("table");
    const period = normal(table.find("caption").text()).match(/(\d{1,2}\/\d{1,2}),\s*(20\d{2})\s*[-–]\s*(\d{1,2}\/\d{1,2}),\s*(20\d{2})/u);
    if (!period) throw new Error("Missing Åmål simhall schedule dates");
    const week = emptyWeek();
    for (const [label, value] of tableRows($, table)) {
      const match = label.toLowerCase().match(weekdayStart);
      if (!match) continue;
      const day = weekdays.indexOf(match[0]);
      const age = label.match(/18-årsgräns från (\d{1,2})[.:](\d{2})/iu);
      const intervals = clockRanges(value);
      if (intervals === null) throw new Error("Missing Åmål simhall hours for " + label);
      week[day] = { intervals, adultFrom: age ? minutes(age[1], age[2]) : undefined };
    }
    if (week.some(value => value === null)) throw new Error("Incomplete Åmål simhall timetable");
    return { from: dateOf(period[1], today, Number(period[2])), to: dateOf(period[3], today, Number(period[4])), week };
  };
  if (!/efter att kassan är stängd får du bada en halvtimme/iu.test(normal($("main").text()))) {
    throw new Error("Missing Åmål simhall cashier rules");
  }
  const ordinary = schedule("^Simhallens öppettider$");
  const teaching = schedule("^Rehab bassängens öppettider$");
  const [entry, pool, rehab] = [
    { label: "Insläpp", kind: "entry" }, { label: "Simhall", kind: "swim" },
    { label: "Rehabbassäng", kind: "swim", poolKind: "teaching" },
  ].map(spec => makeGroup(spec, emptyWeek(), source));
  const irregular = new Map();
  let year;
  for (const [label, value] of tableRows($, heading($, "^Avvikande öppettider$").next("p").next("table"))) {
    if (/^20\d{2}$/u.test(label)) { year = Number(label); continue; }
    const date = year ? dateOf(label, today, year) : undefined;
    const intervals = clockRanges(value ?? "");
    if (date && intervals !== null) irregular.set(date, intervals);
  }
  if (!irregular.size) throw new Error("Missing Åmål simhall exception schedule");
  const exceptions = [];
  for (let offset = 0; offset < 42; offset++) {
    const date = addDays(today, offset);
    const weekday = (new Date(date).getUTCDay() + 6) % 7;
    const special = irregular.get(date);
    const normalDay = ordinary.from <= date && date <= ordinary.to ? ordinary.week[weekday] : undefined;
    const publicDay = teaching.from <= date && date <= teaching.to ? teaching.week[weekday] : undefined;
    const admission = special ?? normalDay?.intervals;
    const poolHours = admission?.map(interval => ({ ...interval, end: interval.end + 30 }));
    if (admission) {
      addOverride(exceptions, entry, date, admission);
      addOverride(exceptions, pool, date, ageRule(poolHours, special ? undefined : normalDay.adultFrom));
    }
    if (special?.length === 0) {
      addOverride(exceptions, rehab, date, []);
    } else if (publicDay) {
      const regularRehab = ageRule(publicDay.intervals, publicDay.adultFrom);
      const rehabHours = special ? poolHoursWithin(regularRehab, poolHours) : regularRehab;
      addOverride(exceptions, rehab, date, rehabHours);
    }
  }
  return { hours: [entry, pool, rehab], exceptions };
}

function parseStorsjobadet($, venue, source) {
  const exceptions = [];
  const rules = normal($(".elementor-widget-theme-post-content").first().text());
  const entryLead = Number(rules.match(/Sista insläppet för bad är (\d+) min/iu)?.[1]);
  const swimLead = Number(rules.match(/bassängerna stänger (\d+) min/iu)?.[1]);
  if (!entryLead || !swimLead || entryLead < swimLead) throw new Error("Missing Storsjöbadet admission rules");
  const hours = venue.groups.map(spec => {
    const section = $(".sb-open-section").filter((_, node) => normal($(node).children("h3").text()) === spec.heading).first();
    const rows = tableRows($, section.find("table").first());
    const week = parseWeek(rows.filter(([, value]) => value).map(([label, value]) => label + " " + value));
    const cap = intervals => intervals.map(interval => ({
      ...interval,
      end: interval.end - (spec.kind === "entry" ? entryLead - swimLead : spec.facilityClosing ? swimLead : 0),
      ...(spec.restricted ? { restricted: true, note: "Värdekort eller abonnemang krävs." } : {}),
    })).filter(interval => interval.end > interval.start);
    const group = makeGroup(spec, week.map((intervals, day) => intervals ? cap(intervals) : spec.closedDays?.includes(day) ? [] : null), source);
    for (const [label, value] of section.find("table").slice(1).toArray().flatMap(table => tableRows($, table))) {
      const date = label.match(/\b20\d{2}-\d{2}-\d{2}\b/u)?.[0];
      const windows = clockRanges(value ?? "");
      if (date && windows !== null) addOverride(exceptions, group, date, cap(windows));
    }
    return group;
  });
  const morning = hours.find(group => group.label === "Morgonbad");
  const entry = hours.find(group => group.kind === "entry");
  if (morning && entry) entry.week = entry.week.map((intervals, day) =>
    intervals ? [...(morning.week[day] ?? []), ...intervals] : null);
  const notices = $(".sb-attraction-item").toArray().flatMap(node => {
    const status = normal($(node).find(".sb-status-message").text());
    const name = normal($(node).find(".sb-attraction-name").text());
    return name && /\b(?:ur funktion|avstängd)\b/iu.test(status)
      ? [{ text: name + " – " + status, url: source.url, ongoing: true }]
      : [];
  });
  return { hours, exceptions, notices };
}

const serviceGuideDays = 32;

function parseServiceGuide(calendars, venue, source, today) {
  const exceptions = [];
  const hours = venue.groups.map(spec => {
    const rows = calendars[spec.calendar]?.entries;
    if (!Array.isArray(rows) || rows.length < 7 || rows[0].date !== today) {
      throw new Error("Missing current Gothenburg calendar for " + spec.label);
    }
    const group = makeGroup(spec, emptyWeek(), source);
    for (const [index, row] of rows.entries()) {
      const [entry] = row.entries ?? [];
      const visit = entry?.visit;
      if (row.date !== addDays(today, index) || row.entries?.length !== 1 || entry.type !== "function" ||
        typeof visit?.open !== "boolean" || !Array.isArray(visit.times) || (visit.open && !visit.times.length)) {
        throw new Error("Unrecognized calendar entry for " + spec.label + " on " + row.date);
      }
      const windows = visit.open ? visit.times.flatMap(({ start, end, comment }) => {
        const activity = normal(comment ?? "");
        if (/\bstäng[dt]\b/iu.test(activity) ||
          spec.publicActivity && activity.toLowerCase() !== spec.publicActivity.toLowerCase()) return [];
        const parsed = clockRanges(`${start}–${end}`);
        if (parsed?.length !== 1) throw new Error("Invalid hours for " + spec.label + " on " + row.date);
        const restricted = spec.restricted || /vuxen\s*kväll|vuxensim|ungdomsbad|åldersgräns|år\s*[-–]?\s*gräns|intygsbad|personer med funktionsneds|endast (?:kvinnor|bok|för förening)/iu.test(activity);
        const note = spec.note ?? activity;
        return [{ ...parsed[0], ...(note && { note }), ...(restricted && { restricted }) }];
      }) : [];
      addOverride(exceptions, group, row.date, windows);
    }
    return group;
  });
  const firstPool = venue.groups.find(group => group.kind === "swim");
  const entry = calendars[firstPool?.calendar]?.entries[0]?.entries[0];
  const period = entry?.deviatingPeriod;
  const closure = entry?.visit.open === false && /^stängt för säsongen$/iu.test(period?.name ?? "") &&
    period.start <= today && today <= period.end && venue.groups.filter(group => group.kind === "swim").length === 1
    ? { from: period.start, to: period.end, text: period.name, url: source.url } : undefined;
  return { hours, exceptions, closure };
}

function parseVindelnHours($, venue, source, today) {
  const starts = $("main h2").filter((_, node) => /^öppettider \d{1,2}\s/iu.test(normal($(node).text())));
  if (!starts.length) throw new Error("Missing Vindeln seasonal schedules");
  const definitions = [
    { label: "Allmänhetens bad", kind: "swim" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Småbarnsbad", kind: "swim", poolKind: "teaching" },
  ];
  const hours = [];
  for (const header of starts.toArray()) {
    const dates = normal($(header).text()).match(/^öppettider\s+(\d{1,2}\s+\p{L}+\s+20\d{2})\s*[-–]\s*(\d{1,2}\s+\p{L}+\s+20\d{2})/iu);
    if (!dates) throw new Error("Unrecognized Vindeln schedule dates");
    const from = dateOf(dates[1], today);
    const to = dateOf(dates[2], today);
    if (!from || !to || from > to) throw new Error("Invalid Vindeln schedule dates");
    const weeks = definitions.map(() => emptyWeek().map(() => []));
    let day = -1;
    for (const row of lines($, $(header).nextUntil("h2,h3"))) {
      const currentDay = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
      if (currentDay >= 0) day = currentDay;
      if (day < 0 || !/\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}/u.test(row)) continue;
      const group = /småbarnsfamiljer/iu.test(row) ? 2 : /motionssim/iu.test(row) ? 1 : /allmänheten/iu.test(row) ? 0 : -1;
      if (group < 0) continue;
      const times = clockRanges(row.replace(/(?<=\d):(?=\s|$)/gu, ""));
      if (!times?.length) throw new Error("Unrecognized Vindeln swimming times: " + row);
      const age = group === 2 ? row.match(/upp till \d+ år/iu)?.[0] : undefined;
      weeks[group][day].push(...times.map(interval => group === 2
        ? { ...interval, restricted: true, ...(age && { note: "Barn " + age }) } : interval));
    }
    if (!weeks[0].some(day => day.length) || !weeks[1].some(day => day.length)) throw new Error("Incomplete Vindeln swimming schedule");
    definitions.forEach((group, index) => {
      if (!weeks[index].some(day => day.length)) return;
      hours.push({ ...makeGroup(group, weeks[index], source), validFrom: from, validTo: to });
    });
  }
  const cutoff = lines($, $("main p")).find(row => /kassan stänger för insläpp 30 minuter/iu.test(row));
  const visit = cutoff ? { ...venue.visit, notes: [cutoff] } : venue.visit;
  return { hours, visit };
}

function parsePublishedWeeks($, venue, source, today) {
  const title = heading($, "^Motionssim$");
  const rows = lines($, title.nextUntil("h1,h2,h3,h4", "p,div"));
  const schedules = new Map();
  let week;
  for (const row of rows) {
    const number = row.match(/^v(?:ecka|\.)\s*(\d{1,2})$/iu);
    if (number) {
      week = Number(number[1]);
      if (week < 1 || week > 53 || schedules.has(week)) throw new Error("Invalid published week: " + row);
      schedules.set(week, []);
    } else if (week && weekdayStart.test(row)) {
      schedules.get(week).push(row);
    }
  }
  const monday = addDays(today, -(new Date(today).getUTCDay() + 6) % 7);
  const group = makeGroup(venue.groups[0], emptyWeek(), source);
  const exceptions = [];
  for (let offset = -7; offset <= 28; offset += 7) {
    const first = addDays(monday, offset);
    const thursday = new Date(addDays(first, 3));
    const number = Math.ceil((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1) + 86_400_000) / (7 * 86_400_000));
    const published = schedules.get(number);
    if (!published) continue;
    if (!published.length || published.some(row => !clockRanges(row))) throw new Error("Invalid public swimming hours for week " + number);
    parseWeek(published).forEach((value, day) => addOverride(exceptions, group, addDays(first, day), value ?? []));
  }
  if (!exceptions.some(entry => entry.to >= today)) throw new Error("No current published swimming weeks");
  return { hours: [group], exceptions };
}

function parseOutdoorCalendar($, venue, source, today) {
  const section = $(venue.calendar).first();
  const year = Number($(venue.calendarYear).first().text().match(/\b20\d{2}\b/u)?.[0]);
  const currentYear = Number(today.slice(0, 4));
  if (!year || currentYear > year) throw new Error("No dates published for the new outdoor season");
  const period = /(?<!\d)(\d{1,2})(?:\/(\d{1,2})| (\p{L}+))?\s*[-–]\s*(\d{1,2})(?:\/(\d{1,2})| (\p{L}+))/iu;
  const span = text => {
    const found = text.match(period);
    if (!found) return;
    const [, first, firstNumber, firstMonth, last, lastNumber, lastMonth] = found;
    const localDate = (day, number, month) => dateOf(day + (number ? "/" + number : " " + month), today, year);
    const from = localDate(first, firstNumber ?? (firstMonth ? undefined : lastNumber), firstMonth ?? lastMonth);
    const to = localDate(last, lastNumber, lastMonth);
    if (!from || !to || from > to) throw new Error("Invalid dates in outdoor calendar");
    return [from, to];
  };
  const timeRange = text => text.replace(/(?<![\d.:/])(\d{1,2})\s*[-–]\s*(\d{1,2})(?![\d.:/])/gu, "$1:00–$2:00");
  const overrides = new Map();
  const addException = line => {
    const dates = span(line);
    const from = dates?.[0] ?? dateOf(line, today, year);
    if (!from) return;
    const times = clockRanges(timeRange(line.replace(period, " ").replace(/\b\d{1,2}\/\d{1,2}\b/gu, "")));
    if (times === null) return;
    for (let day = from; day <= (dates?.[1] ?? from); day = addDays(day, 1)) overrides.set(day, times);
  };
  const blocks = [];
  for (const paragraph of section.children("p").toArray()) {
    const title = normal($(paragraph).children("strong,b").text());
    const dates = span(title);
    if (!dates) {
      if (/^Avvikande öppettider/iu.test(title)) lines($, paragraph).forEach(addException);
      continue;
    }
    const [from, to] = dates;
    const rows = lines($, paragraph);
    rows[0] = rows[0].slice(title.length).trim();
    const weekly = rows.flatMap(line => line.split(/,\s*(?=helger)/iu)).filter(Boolean).map(line => timeRange(line)
      .replace(/^vardagar\s*:?\s*/iu, "Måndag–fredag ")
      .replace(/^helger\s*:?\s*/iu, "Lördag–söndag ")
      .replace(/^alla dagar\s*:?\s*/iu, "Måndag–söndag ")
      .replace(/^(?=\d{1,2}[.:]\d{2})/u, "Måndag–söndag "));
    const week = parseWeek(weekly);
    if (week.some(value => value === null)) throw new Error("Incomplete weekly outdoor hours");
    rows.forEach(addException);
    blocks.push({ from, to, week });
  }
  if (!blocks.length || blocks.some((block, index) => index > 0 && blocks[index - 1].to >= block.from)) {
    throw new Error("Missing or overlapping outdoor swimming periods");
  }
  const first = blocks[0].from;
  const last = blocks.at(-1).to;
  if (today < first || today > last) {
    return { closure: { from: today < first ? today : addDays(last, 1),
      to: today < first ? addDays(first, -1) : year + "-12-31", text: "Stängt för säsongen", url: source.url } };
  }
  const text = lines($, section).join(" ");
  const entryLead = text.match(/entr(?:én|ékassa) stänger (\d+) min/iu)?.[1];
  const swimLead = text.match(/(\d+) minuter innan badet stänger.*upp ur vattnet/iu)?.[1];
  if (!entryLead || swimLead === undefined && !/vid stängningstid skall alla badgäster ha lämnat området/iu.test(text)) {
    throw new Error("Missing published outdoor admission or pool cutoff");
  }
  const hours = [makeGroup({ label: "Bassänger", kind: "swim" }, emptyWeek(), source),
    makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source)];
  const exceptions = [];
  for (let date = first; date <= last; date = addDays(date, 1)) {
    const block = blocks.find(block => date >= block.from && date <= block.to);
    const intervals = overrides.get(date) ?? block?.week[(new Date(date).getUTCDay() + 6) % 7] ?? [];
    for (const group of hours) {
      const lead = group.kind === "entry" ? Number(entryLead) : Number(swimLead ?? 0);
      addOverride(exceptions, group, date, intervals.map(({ start, end }) => ({ start, end: end - lead })).filter(value => value.end > value.start));
    }
  }
  return { hours, exceptions };
}

function parseSeasonWeeks($, venue, source, today) {
  const header = $("p").filter((_, node) => /^Öppettider$/iu.test(normal($(node).text()))).first();
  const rows = header.nextUntil("p:has(+ table)").filter("p:has(+ ul)").toArray();
  const dates = rows.map(node => normal($(node).text()).match(
    /^(\d{1,2} \p{L}+(?: \d{4})?)\s*[-–]\s*(\d{1,2} \p{L}+(?: \d{4})?)\s*:?$/u));
  const year = Number(dates.find(date => date?.[0].match(/\b20\d{2}\b/u))?.[0].match(/\b20\d{2}\b/u)?.[0]);
  if (!year || dates.some(date => !date)) throw new Error("Unrecognized seasonal swimming periods");
  const blocks = rows.map((node, index) => {
    const [, first, last] = dates[index];
    const from = dateOf(first, today, year);
    const to = dateOf(last, today, year);
    const schedule = lines($, $(node).next("ul").children("li"));
    const week = parseWeek(schedule.map(row => row.replace(/(?<=\p{L})\/(?=\p{L})/gu, " och ")));
    if (!from || !to || from > to || week.some(day => day === null)) throw new Error("Incomplete seasonal swimming period");
    const holidays = holidayDates(year);
    const overrides = new Map(schedule.flatMap(row => {
      const name = row.match(/^(.+?)\s+kl\./iu)?.[1].toLowerCase();
      return name && holidays[name] ? [[holidays[name], clockRanges(row)]] : [];
    }));
    return { from, to, week, overrides };
  });
  if (blocks.some((block, index) => index > 0 && addDays(blocks[index - 1].to, 1) !== block.from)) {
    throw new Error("Published seasonal periods must be consecutive");
  }
  const first = blocks[0].from;
  const last = blocks.at(-1).to;
  if (today < first || today > last) {
    if (Number(today.slice(0, 4)) > year) throw new Error("No dates published for the new season");
    const [from, to] = today < first ? [today, addDays(first, -1)] : [addDays(last, 1), year + "-12-31"];
    return { closure: { from, to, text: "Stängt för säsongen", url: source.url } };
  }
  const cutoff = normal(header.parent().text()).match(/entrén stänger (\d+) tim\b.*?bassängerna stänger (\d+) minuter/iu);
  if (!cutoff) throw new Error("Missing outdoor bath admission cutoff");
  const hours = venue.groups.map(spec => makeGroup(spec, emptyWeek(), source));
  const exceptions = [];
  for (const { from, to, week, overrides } of blocks) {
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const intervals = overrides.get(date) ?? week[(new Date(date).getUTCDay() + 6) % 7];
      hours.forEach(group => {
        const lead = group.kind === "entry" ? Number(cutoff[1]) * 60 : Number(cutoff[2]);
        addOverride(exceptions, group, date, intervals.map(({ start, end }) => ({ start, end: end - lead })).filter(value => value.end > value.start));
      });
    }
  }
  return { hours, exceptions };
}

function parseObbolabadet($, _venue, source, today) {
  const title = heading($, "^Öppettider$");
  const rows = lines($, title.nextUntil("h1,h2,h3,h4", "p"));
  const opening = rows.map(row => row.match(
    /^Vi öppnar för säsongen (\p{L}+) (\d{1,2} \p{L}+)(?: (20\d{2}))?\./iu)).find(Boolean);
  const daily = rows.map(row => row.match(
    /^Vi har öppet alla dagar klockan (.+?) (?:fram till|till och med) (\d{1,2} \p{L}+)\./iu)).find(Boolean);
  const pageYear = $("time").toArray().map(node => normal($(node).text()).match(/^(20\d{2})-\d{2}-\d{2}$/u)?.[1]).find(Boolean);
  const year = Number(opening?.[3] ?? pageYear);
  if (!year) throw new Error("Missing Obbolabadet season year");
  if (Number(today.slice(0, 4)) > year) return {};
  const from = opening && dateOf(opening[2], today, year);
  const to = daily && dateOf(daily[2], today, year);
  const intervals = daily && clockRanges(eslovClock(daily[1]));
  if (!from || !to || !intervals?.length || weekdays[(new Date(from).getUTCDay() + 6) % 7] !== opening[1].toLowerCase()) {
    throw new Error("Missing or inconsistent Obbolabadet outdoor season");
  }
  const datedMidsummer = rows.join(" ").match(/stängt midsommarhelgen,\s*(\d{1,2})\s*[-–]\s*(\d{1,2} \p{L}+)/iu);
  if (/\bmidsommar/iu.test(rows.join(" ")) && !datedMidsummer) throw new Error("Unrecognized Obbolabadet midsummer hours");
  const result = publishedSummer([{ from, to, week: weekdays.map(() => intervals) }], year, today, source);
  if (datedMidsummer) {
    const month = datedMidsummer[2].split(" ")[1];
    const closedFrom = dateOf(datedMidsummer[1] + " " + month, today, year);
    const closedTo = dateOf(datedMidsummer[2], today, year);
    if (!closedFrom || !closedTo || closedFrom < from || closedTo > to || closedFrom > closedTo) {
      throw new Error("Invalid Obbolabadet midsummer closure");
    }
    for (const date of result.exceptions) {
      if (date.from >= closedFrom && date.from <= closedTo) date.intervals = [];
    }
  }
  return result;
}

function parseSkultunabadet($, _venue, source, today) {
  const title = heading($, "^Öppettider 20\\d{2}$");
  const year = Number(normal(title.text()).slice(-4));
  if (!year) throw new Error("Missing Skultunabadet season year");
  if (Number(today.slice(0, 4)) > year) return {};
  const rows = lines($, title.nextUntil("h1,h2,h3,h4"));
  const season = rows[0]?.match(/^Sommaren (20\d{2}) har vi öppet (\d{1,2} \p{L}+) *[-–] *(\d{1,2} \p{L}+)/iu);
  const blocks = rows.filter(row => /^Badet öppet alla dagar\b/iu.test(row)).map(row => {
    const period = row.match(/^Badet öppet alla dagar kl\.? (.+?) från (\d{1,2} \p{L}+) till (\d{1,2} \p{L}+) \(sista insläpp en timme innan\)/iu);
    const intervals = period && clockRanges(eslovClock(period[1]));
    if (intervals?.length !== 1 || intervals[0].end - intervals[0].start <= 60) throw new Error("Invalid Skultunabadet admission hours");
    return { from: dateOf(period[2], today, year), to: dateOf(period[3], today, year), week: weekdays.map(() => intervals) };
  });
  if (!season || Number(season[1]) !== year || !blocks.length ||
    blocks[0].from !== dateOf(season[2], today, year) || blocks.at(-1).to !== dateOf(season[3], today, year)) {
    throw new Error("Missing or inconsistent Skultunabadet outdoor season");
  }
  const result = publishedSummer(blocks, year, today, source);
  const midsummer = holidayDates(year).midsommarafton;
  const closedMidsummer = rows.some(row => /midsommarafton är det stängt/iu.test(row));
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const admission = [];
  for (const date of result.exceptions) {
    if (closedMidsummer && date.from === midsummer) date.intervals = [];
    addOverride(admission, entry, date.from, date.intervals.map(({ start, end }) => ({ start, end: end - 60 })));
  }
  return { ...result, hours: [...result.hours, entry], exceptions: [...result.exceptions, ...admission] };
}

function parseDrottninghogsbadet($, _venue, source, today) {
  const opening = normal(heading($, "^Säsongsöppning\\b").text()).match(/^Säsongsöppning (\d{1,2} \p{L}+) (20\d{2})$/iu);
  const year = Number(opening?.[2]);
  if (!year) throw new Error("Missing Drottninghogsbadet season year");
  if (Number(today.slice(0, 4)) > year) return {};
  const rows = lines($, heading($, "^Öppettider$").next("p"));
  const blocks = [];
  const closed = new Set();
  let closureList = false;
  for (const row of rows) {
    if (/^Stängt:?$/iu.test(row)) {
      closureList = true;
    } else if (closureList) {
      const date = dateOf(row, today, year);
      if (!date) throw new Error("Undated Drottninghögsbadet closure");
      closed.add(date);
    } else {
      const dates = row.match(/^(\d{1,2} \p{L}+) *[-–] *(\d{1,2} \p{L}+)$/u);
      if (dates) {
        blocks.push({ from: dateOf(dates[1], today, year), to: dateOf(dates[2], today, year), rows: [] });
      } else {
        if (!blocks.length || !parseWeek([row]).some(day => day?.length)) throw new Error("Invalid Drottninghögsbadet opening hours");
        blocks.at(-1).rows.push(row);
      }
    }
  }
  if (!blocks.length || blocks[0].from !== dateOf(opening[1], today, year)) {
    throw new Error("Missing or inconsistent Drottninghögsbadet outdoor season");
  }
  const result = publishedSummer(blocks.map(({ from, to, rows }) => ({ from, to, week: parseWeek(rows) })), year, today, source);
  for (const exception of result.exceptions) {
    if (closed.has(exception.from)) exception.intervals = [];
  }
  return result;
}

function publishedSummer(blocks, year, today, source, poolEnd) {
  const swim = makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const hours = poolEnd === undefined ? [swim] : [swim, entry];
  if (!blocks.length || blocks.some(({ from, to, week }, index) => !from || !to || from > to ||
    !from.startsWith(year + "-") || !to.startsWith(year + "-") || week.some(day => day === null) ||
    index > 0 && blocks[index - 1].to >= from)) throw new Error("Incomplete or overlapping summer schedules");
  if (Number(today.slice(0, 4)) > year) return { hours };
  const exceptions = [];
  for (const { from, to, week } of blocks) {
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const intervals = week[(new Date(date).getUTCDay() + 6) % 7];
      addOverride(exceptions, swim, date, poolEnd === undefined ? intervals : intervals
        .map(interval => ({ ...interval, end: Math.min(interval.end, poolEnd) })).filter(interval => interval.end > interval.start));
      if (poolEnd !== undefined) addOverride(exceptions, entry, date, intervals);
    }
  }
  const first = blocks[0].from;
  const last = blocks.at(-1).to;
  const offSeason = today < first ? [year + "-01-01", addDays(first, -1)]
    : today > last ? [addDays(last, 1), year + "-12-31"] : undefined;
  const closure = offSeason && { from: offSeason[0], to: offSeason[1], text: "Stängt för säsongen", url: source.url };
  return { hours, exceptions, closure };
}

function eslovYear($) {
  return Number($("main time[datetime]").first().attr("datetime")?.slice(0, 4));
}

function eslovClock(value) {
  return value.replace(/(?<![\d.:])(\d{1,2})(?![\d.:])/gu, "$1.00");
}

function parseKarlsrobadet($, _venue, source, today) {
  const aliases = ["mån", "tis", "ons", "tors", "fre", "lör", "sön"];
  const year = eslovYear($);
  const tables = $("main table");
  const groups = [
    { name: /^Äventyrsbadet$/iu, label: "Äventyrsbadet", kind: "swim", poolKind: "leisure" },
    { name: /^Simhallen/iu, label: "Simhallen och undervisningsbassängen", kind: "swim" },
    { name: /^Reception$/iu, label: "Insläpp", kind: "entry" },
  ];
  const exceptions = [];
  const hours = groups.map(spec => {
    const matches = tables.filter((_, node) =>
      spec.name.test(normal($(node).closest(".c-accordion__item").children().first().text())));
    const week = emptyWeek();
    const [regular, ...variants] = matches.toArray();
    const windows = (text) => clockRanges(text)?.slice(0, 1) ?? null;
    for (const [label, value] of tableRows($, regular).slice(1)) {
      const day = weekdays.indexOf(label.toLowerCase());
      const index = day < 0 ? aliases.indexOf(label.toLowerCase()) : day;
      if (index >= 0) week[index] = windows(value ?? "");
    }
    const group = makeGroup(spec, week, source);
    if (spec.label.startsWith("Simhallen")) {
      group.notes.push("Vid vattengymnastik och när hopptornet är öppet finns inga banor avsatta för motionssim.");
    }
    for (const table of variants) {
      const passRule = spec.kind === "entry" && lines($, $(table).closest(".c-accordion__item").find("p"))
        .map(row => row.match(/^([\p{L}, &]+) erbjuder vi alla som har förköpt badkort att motions{1,2}imma mellan (.+) när receptionen är obemannad\./iu))
        .find(Boolean);
      const passWindow = passRule && outdoorClockRanges(passRule[2])?.[0];
      for (const [label, value] of tableRows($, table).slice(1)) {
        const [day, month] = label.match(/\d{1,2}\/\d{1,2}/u)?.[0].split("/") ?? [];
        const date = day && year ? dateOf(day + "/" + month, today, year + Number(month === "1")) : undefined;
        const intervals = windows(value ?? "");
        const weekday = label.match(weekdayStart)?.[0].toLowerCase();
        if (passWindow && intervals?.length && passRule[1].toLowerCase().split(/[^\p{L}]+/u).includes(weekday)) {
          const end = Math.min(passWindow.end, intervals[0].start);
          if (passWindow.start < end) intervals.unshift({ ...passWindow, end, restricted: true, note: "Förköpt badkort krävs" });
        }
        addOverride(exceptions, group, date, intervals);
      }
    }
    return group;
  });
  const notices = [];
  for (const text of new Set(lines($, $("main p")).filter(line => /håller verksamheten stängt mellan/iu.test(line)))) {
    const date = dateOf(text, today, year);
    const closed = text.match(/mellan kl\.\s*(\d{1,2}[.:]\d{2}) och (\d{1,2}[.:]\d{2})/iu);
    if (!date || !closed) continue;
    const [cut] = clockRanges(closed[1] + "-" + closed[2]);
    for (const group of hours) {
      const day = (new Date(date).getUTCDay() + 6) % 7;
      const intervals = exceptions.findLast(override => override.label === group.label && override.from === date)?.intervals ?? group.week[day];
      if (!intervals) continue;
      addOverride(exceptions, group, date, intervals.flatMap(window => [
        { ...window, end: Math.min(window.end, cut.start) },
        { ...window, start: Math.max(window.start, cut.end) },
      ].filter(value => value.start < value.end)));
    }
    notices.push({ from: date, to: date, url: source.url, text });
  }
  const renovation = heading($, "^Vi bygger om$").closest(".c-notice");
  const renovationText = normal(renovation.text());
  const period = renovationText.match(/under perioden (\d{1,2})\s*[-–]\s*(\d{1,2}\s+\p{L}+)/iu);
  if (period && /omklädningsrum/iu.test(renovationText)) {
    const month = period[2].split(" ")[1];
    const from = dateOf(period[1] + " " + month, today, year);
    const to = dateOf(period[2], today, year);
    const link = renovation.find("a[href]").first().attr("href");
    if (from && to) notices.push({ from, to, text: "Ombyggnaden påverkar omklädningsrummen.", url: link ?? source.url });
  }
  return { hours, exceptions, notices };
}

function parseEslovOutdoor($, venue, source, today, facts) {
  const tables = $("main table").toArray();
  const summer = tables.map(table => tableRows($, table)).find(rows => rows[0]?.[0]?.startsWith("Öppettider ") &&
    /bassäng/iu.test(rows[0]?.[1] ?? "") && /grind/iu.test(rows[0]?.[2] ?? ""));
  if (!summer && venue.facilityId) {
    const hours = [makeGroup({ label: "Utomhusbad", kind: "swim" }, emptyWeek(), source)];
    const year = Number(today.slice(0, 4));
    const offSeason = today < year + "-05-01" ? [year + "-01-01", year + "-04-30"]
      : today >= year + "-10-01" ? [year + "-10-01", year + "-12-31"] : undefined;
    const text = normal(facts?.("main").text() ?? "");
    const closure = offSeason && /när sommaren kommer flyttar badglädjen utomhus|stängt för säsongen/iu.test(text)
      ? { from: offSeason[0], to: offSeason[1], text: "Stängt för säsongen", url: venue.url } : undefined;
    return { hours, closure };
  }
  if (!summer) throw new Error("Missing Eslöv outdoor season");
  const [header, ...rows] = summer;
  const season = header[0].match(/(\d{1,2}\s+\p{L}+)\s*[-–]\s*(\d{1,2}\s+\p{L}+)(?:\s+(20\d{2}))?/u);
  const year = Number(season?.[3] ?? eslovYear($));
  if (!season || !year) throw new Error("Missing Eslöv outdoor season dates");
  const from = dateOf(season[1], today, year);
  const to = dateOf(season[2], today, year);
  const recurring = rows.filter(([label]) => weekdayStart.test(label));
  const readWeek = column => parseWeek(recurring.map(row => row[0] + " " + eslovClock(row[column] ?? "")));
  const week = readWeek(1), openGate = readWeek(2);
  const result = publishedSummer([{ from, to, week }], year, today, source);
  if (!result.exceptions) return result;
  const lead = Number(normal($("main").text()).match(/receptionen stänger (\d+) minuter innan bassängerna stänger/iu)?.[1]);
  if (lead && openGate.some(day => day === null)) throw new Error("Missing Eslöv public reception hours");
  const [swim] = result.hours;
  for (const [label, value] of rows) {
    const date = dateOf(label, today, year);
    addOverride(result.exceptions, swim, date, clockRanges(eslovClock(value ?? "")));
  }
  if (!lead) return result;
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  for (const { from: date, intervals } of result.exceptions.slice()) {
    const day = (new Date(date).getUTCDay() + 6) % 7;
    const gates = intervals.flatMap(interval => openGate[day].map(gate => ({
      start: Math.max(interval.start, gate.start), end: Math.min(gate.end, interval.end - lead),
    })).filter(value => value.start < value.end));
    addOverride(result.exceptions, entry, date, gates);
  }
  result.hours.push(entry);
  return result;
}

function parseFjardhundra($, venue, source, today) {
  const region = heading($, "^Öppettider och kontakt$").nextUntil("h2");
  const period = lines($, region.filter("p")).map(row =>
    row.match(/öppnar för säsongen den (\d{1,2} \p{L}+)(?: (20\d{2}))? och stänger (\d{1,2} \p{L}+)(?: (20\d{2}))?/iu)).find(Boolean);
  if (!period) throw new Error("Missing published Fjärdhundrabadet season");
  const [, begin, beginYear, finish, finishYear] = period;
  const year = Number(beginYear ?? finishYear ?? venue.reviewedPeriod.from.slice(0, 4));
  const from = dateOf(begin, today, year), to = dateOf(finish, today, year);
  if (!from || !to || !beginYear && !finishYear && (from !== venue.reviewedPeriod.from || to !== venue.reviewedPeriod.to)) {
    throw new Error("Unconfirmed dates for Fjärdhundrabadet season");
  }
  const clock = row => clockRanges(fullClock(row.replace(/\.$/u, "")));
  const blocks = region.filter("h4").toArray().flatMap(title => {
    const calendar = [...normal($(title).text()).matchAll(/vecka (\d+)\s*[–-]\s*(\d+)/giu)];
    const rows = lines($, $(title).next("ul").children("li"));
    const everyday = rows.find(row => /^Alla dagar:/iu.test(row));
    const workday = rows.find(row => /^Vardagar:/iu.test(row));
    const weekend = rows.find(row => /^Lördagar och söndagar:/iu.test(row));
    const week = weekdays.map((_, day) => clock(everyday ?? (day < 5 ? workday : weekend) ?? ""));
    const late = rows.find(row => /^Onsdagar:.*?klockan/iu.test(row))?.match(/klockan\s+(\d{1,2})[.:](\d{2})/iu);
    if (late && week[2]?.length) week[2] = week[2].map(window => ({ ...window, end: minutes(late[1], late[2]) }));
    return calendar.map(([, first, last]) => ({
      from: [from, isoWeekStart(year, Number(first))].sort().at(-1),
      to: [to, addDays(isoWeekStart(year, Number(last)), 6)].sort()[0],
      week,
    }));
  }).sort((a, b) => a.from.localeCompare(b.from));
  const result = publishedSummer(blocks, year, today, source);
  if (result.exceptions) {
    const eve = holidayDates(year).midsommarafton;
    const mid = lines($, heading($, "^Avvikande öppettider$").next("ul").children("li"))
      .find(row => /^Midsommarafton\b/iu.test(row));
    if (mid && from <= eve && eve <= to) addOverride(result.exceptions, result.hours[0], eve, clock(mid));
  }
  return result;
}

function parseSjoviken($, _venue, source, today) {
  const title = heading($, "^Öppettider 20\\d{2}$");
  const year = Number(title.text().match(/20\d{2}/u)?.[0]);
  const rows = lines($, title.closest(".et_pb_row").find("h4,p,li"));
  const dates = rows.map(row => row.match(/^Öppet mellan (\d{1,2} \p{L}+)\s+(?:till|[-–])\s*(\d{1,2} \p{L}+)\.?$/iu)).find(Boolean);
  if (!year || !dates) throw new Error("Missing published Sjöviken season");
  const first = dateOf(dates[1], today, year);
  const last = dateOf(dates[2], today, year);
  const week = parseWeek(rows.filter(row => weekdayStart.test(row)));
  const result = publishedSummer([{ from: first, to: last, week }], year, today, source);
  if (!result.exceptions) return result;
  const midsummer = rows.some(row => /stängt under midsommarafton/iu.test(row)) && holidayDates(year).midsommarafton;
  const schoolHours = rows.find(row => /skolsimskola/iu.test(row));
  const school = schoolHours?.match(/mellan (\d{1,2} \p{L}+)\s+till\s+(\d{1,2} \p{L}+).*?vardagarna kl\s+(\d{1,2})[.:](\d{2})/iu);
  if (schoolHours && !school) throw new Error("Unrecognized Sjöviken school swim dates");
  const schoolStart = school && dateOf(school[1], today, year);
  const schoolEnd = school && dateOf(school[2], today, year);
  for (const day of result.exceptions) {
    if (day.from === midsummer) day.intervals = [];
    else if (school && day.from >= schoolStart && day.from <= schoolEnd && (new Date(day.from).getUTCDay() + 6) % 7 < 5) {
      const opening = minutes(school[3], school[4]);
      day.intervals = day.intervals.map(value => ({ ...value, start: Math.max(value.start, opening) }))
        .filter(value => value.start < value.end);
    }
  }
  return result;
}

function parseKalixStrandangsbadet($, _venue, source, today) {
  const rows = lines($, heading($, "^Strandängsbadets öppettider$").nextUntil("h1,h2,h3,h4", "p,ul"));
  const period = rows.map(row => row.match(/^Öppet (\d{1,2} \p{L}+)\s*(?:till|[-–])\s*(\d{1,2} \p{L}+) (20\d{2})\.?$/iu)).find(Boolean);
  if (!period) throw new Error("Missing Strandängsbadet season");
  const [, from, to, year] = period;
  const schedule = rows.map(row => row.replace(/\s+klockan\s+/iu, " "));
  const general = parseWeek(schedule);
  const morning = parseWeek(schedule.filter(row => /^Morgonsim /iu.test(row)).map(row => row.replace(/^Morgonsim /iu, "")));
  const week = general.map((day, index) => day && combineSwimWindows([...(morning[index] ?? []), ...day]));
  return publishedSummer([{ from: dateOf(from, today, year), to: dateOf(to, today, year), week }],
    Number(year), today, source);
}

function parseOvertorneaWeek($, venue, source, today) {
  const outdoor = venue.environment === "outdoor";
  const title = heading($, outdoor ? "^ekobadet" : "^simhallen övertorneå");
  if (!title.length) throw new Error("Missing Övertorneå pool heading");
  if (outdoor && /stängt för säsongen/iu.test(normal(title.text()))) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const season = normal(heading($, "^simhallen hedenäset").text()).match(/stängt (\d{1,2}\s+\p{L}+)\s*[-–]\s*(\d{1,2}\s+\p{L}+)/iu);
  const year = Number(today.slice(0, 4));
  if (!outdoor && season) {
    const from = dateOf(season[1], today, year);
    const to = dateOf(season[2], today, year);
    if (from && to && today >= from && today <= to) return { closure: { from, to, text: "Sommarstängt", url: source.url } };
  }
  const timetable = $("main table").filter((_, node) =>
    (outdoor ? /sista insläpp/iu : /allmänbad.*motionssim/iu).test(normal($(node).text()))
  ).first();
  const week = emptyWeek();
  timetable.find("tr").each((_, node) => {
    const cells = $(node).children("th,td");
    const label = normal(cells.first().text());
    const day = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) return;
    const rows = lines($, cells.eq(1));
    for (const row of rows) {
      const windows = clockRanges(row);
      if (windows === null) continue;
      const note = row.match(/^(?:morgonsim|motionssim|allmänbad)\b/iu)?.[0]
        ?? (outdoor && rows.some(line => /^motionssim$/iu.test(line)) && row === rows[0] ? "Motionssim" : undefined);
      week[day] = [...(week[day] ?? []), ...windows.map(interval => note ? { ...interval, note } : interval)];
    }
  });
  if (week.some(value => value === null)) throw new Error("Incomplete Övertorneå swimming schedule");
  const group = makeGroup({ label: outdoor ? "Utomhusbad" : "Simhall", kind: "swim" }, week, source);
  const exceptions = [];
  const pageYear = Number($("meta[property='article:modified_time']").attr("content")?.slice(0, 4));
  if (!pageYear) throw new Error("Missing date on Övertorneå schedule");
  const opens = outdoor
    ? $("main p").filter((_, node) => /^ekobadet öppnar /iu.test(normal($(node).text()))).first().text()
    : lines($, title).find(line => /öppnar /iu.test(line)) ?? "";
  const firstDay = dateOf(opens, today, pageYear);
  if (firstDay && today < firstDay) {
    return { hours: [group], closure: { to: addDays(firstDay, -1), text: "Öppet från " + firstDay, url: source.url } };
  }
  if (!outdoor) {
    const holidayList = $("main p").filter((_, node) => /^vi har stängt följande helgdagar/iu.test(normal($(node).text())));
    for (const [, start, end, month, explicitYear] of normal(holidayList.text()).matchAll(/(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s+(\p{L}+)(?:\s*[-–]?\s*(20\d{2}))?/giu)) {
      for (let day = Number(start); day <= Number(end ?? start); day += 1) {
        const date = dateOf(day + " " + month, today, Number(explicitYear) || pageYear);
        if (date && date >= today) addOverride(exceptions, group, date, []);
      }
    }
  } else {
    const opening = opens.match(/kl\.\s*(\d{1,2})[:.](\d{2})/iu);
    if (firstDay && firstDay >= today && opening) {
      const day = (new Date(firstDay).getUTCDay() + 6) % 7;
      const start = minutes(opening[1], opening[2]);
      addOverride(exceptions, group, firstDay, week[day].map(interval => ({ ...interval, start: Math.max(interval.start, start) }))
        .filter(interval => interval.start < interval.end));
    }
  }
  const lastEntry = outdoor && timetable.find("tr").toArray().find(node => /sista insläpp/iu.test(normal($(node).text())));
  const time = lastEntry && normal($(lastEntry).children("td").last().text()).match(/^\d{1,2}[:.]\d{2}$/u)?.[0];
  const visit = time ? { notes: ["Sista insläpp " + time], links: [] } : undefined;
  return { hours: [group], exceptions, visit };
}

function parseHedenasetStatus($, _venue, _source, today) {
  if (!$("h2").toArray().some(node => /sökresultat bland nyheter/iu.test(normal($(node).text())))) {
    throw new Error("Unrecognized Övertorneå municipal news search");
  }
  const updates = $("h3").toArray().flatMap(node => {
    const headline = normal($(node).text());
    if (!/hedenäset/iu.test(headline) || !/simhall/iu.test(headline)) return [];
    const article = $(node).parent();
    const date = normal(article.find(".search-result-date").text());
    const url = $(node).find("a").attr("href");
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(date) || date > today || !url) return [];
    const message = normal(article.find("p").text());
    if (/tillfälligt stängd/iu.test(headline) && /tekniska problem/iu.test(message)) return [{ date, url, closed: true }];
    if (/öppnar|öppen igen/iu.test(headline + " " + message) && !/stäng(?:d|t)/iu.test(headline)) return [{ date, url, closed: false }];
    return [];
  }).sort((a, b) => b.date.localeCompare(a.date));
  const latest = updates[0];
  return latest?.closed ? { closure: { from: latest.date, text: "Tillfälligt stängt enligt kommunen", url: latest.url } } : {};
}

function parseNordmalingHours($, _venue, source) {
  const table = $("main table").toArray().map(node => tableRows($, node))
    .find(([header]) => header?.join("|") === "Dag|Tid|Typ av bad");
  if (!table) throw new Error("Missing Nordmaling swimming schedule");
  const groups = [
    { label: "Allmänhetens bad", kind: "swim" },
    { label: "Motionssim", kind: "swim", poolKind: "lap" },
  ];
  const hours = groups.map(group => makeGroup(group, emptyWeek().map(() => []), source));
  const year = normal(heading($, "^öppettider 20\\d{2}$").text()).match(/20\d{2}/u)?.[0];
  if (year) hours.forEach(group => { group.validTo = year + "-12-31"; });
  let day = -1;
  for (const [label, time, activity] of table.slice(1)) {
    if (label) day = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0 || !activity || /vattengympa/iu.test(activity)) continue;
    const type = /^allmänhetens bad/iu.test(activity) ? 0 : /^(?:morgon|motions|vuxen)sim/iu.test(activity) ? 1 : -1;
    const intervals = clockRanges(time ?? "");
    if (type < 0 || !intervals?.length) throw new Error("Unrecognized Nordmaling swimming row: " + activity);
    const note = activity === groups[type].label ? undefined : activity;
    const adultsOnly = /^(?:vuxensim|motionssim vuxna)\b/iu.test(activity);
    hours[type].week[day].push(...intervals.map(interval => ({
      ...interval, ...(note && { note }), ...(adultsOnly && { restricted: true }),
    })));
  }
  if (hours[0].week.filter(day => day.length).length < 4) throw new Error("Incomplete Nordmaling swimming timetable");
  return { hours };
}

function parseKalixSportCity($, venue, source, _today, facts) {
  const tables = $("main table").toArray().map(table => tableRows($, table));
  const swimRows = tables.find(rows => rows[0]?.[1] === "Allmänhet");
  const gymRows = tables.find(rows => rows[0]?.[1] === "Öppet");
  if (!swimRows || !gymRows) throw new Error("Missing Kalix SportCity hours");
  const general = parseWeek(swimRows.slice(1).map(([day, time]) => day + " " + time));
  const motion = emptyWeek().map(() => []);
  for (const [label, , activities = ""] of swimRows.slice(1)) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    for (const [, activity, time] of activities.matchAll(/(Morgonsim|Kvällssim)\s+(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/giu)) {
      motion[day].push(...clockRanges(time).map(window => ({ ...window, note: activity })));
    }
  }
  const gym = parseWeek(gymRows.slice(1).map(([day, time]) => day + " " + time));
  const hours = [
    makeGroup({ label: "Simhall", kind: "swim" }, general, source),
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, motion, source),
    makeGroup({ label: "Gym", kind: "gym" }, gym, source),
  ];
  const babySwim = facts && lines(facts, facts("main p")).map(row => row.match(
    /^babybad (\d+)\s*[-–]\s*(\d+) år fredagar mellan kl\.?\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s+drop[ -]in\b.*lillabassängen/iu)).find(Boolean);
  if (babySwim && swimRows.some(([day, , activity]) => /^fredag$/iu.test(day) && /\bbabybad\b/iu.test(activity ?? ""))) {
    const week = emptyWeek().map(() => []);
    week[4] = clockRanges(babySwim[3]).map(window => ({ ...window, restricted: true, note: `Babybad ${babySwim[1]}–${babySwim[2]} år, drop-in` }));
    hours.push(makeGroup({ label: "Babybad", kind: "swim", poolKind: "teaching", poolName: "Barnbassängen" },
      week, { ...source, url: new URL(venue.factsUrl ?? venue.url, venue.url).href }));
  }
  const notices = lines($, $("main h2,main h3,main h4,main p")).filter(row => /rutschkanan.*stängd/iu.test(row))
    .map(row => ({ text: row, url: source.url, ongoing: true }));
  return { hours, notices };
}

function parseStorviksbadet($, _venue, source, today) {
  const region = heading($, "^Öppettider$").closest(".sv-text-portlet");
  const rows = lines($, region.find("p"));
  const period = rows.map(row => row.match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})$/iu)).find(Boolean);
  if (!period) throw new Error("Missing published Storviksbadet season");
  const [, fromText, toText, published] = period;
  const year = Number(published);
  const week = parseWeek(rows.filter(row => weekdayStart.test(row)));
  const motion = rows.find(row => /^Motionssim:/iu.test(row));
  if (motion) {
    const lapHours = clockRanges(motion.replace(/\.$/u, ""));
    const lapDays = motion.toLowerCase().match(/\p{L}+/gu);
    if (!lapHours?.length || !weekdays.some(day => lapDays.includes(day))) throw new Error("Incomplete Storviksbadet lap hours");
    for (const [index, day] of weekdays.entries()) {
      if (lapDays.includes(day) && week[index]) week[index] = combineSwimWindows([...week[index], ...lapHours]);
    }
  }
  return publishedSummer([{ from: dateOf(fromText, today, year), to: dateOf(toText, today, year), week }], year, today, source);
}

function parseLedaSummer($, _venue, source, today) {
  const title = heading($, "^Öppettider 20\\d{2}$");
  const year = Number(title.text().match(/20\d{2}/u)?.[0]);
  const rows = lines($, heading($, "^Öppet för allmänheten$").nextAll("p"));
  const datePattern = /^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)$/u;
  const blocks = rows.flatMap((row, index) => {
    const dates = row.match(datePattern);
    if (!dates) return [];
    const nextBlock = rows.findIndex((value, rowIndex) => rowIndex > index && datePattern.test(value));
    const week = parseWeek(rows.slice(index + 1, nextBlock < 0 ? undefined : nextBlock)
      .map(value => value.replace(/:\s*kl\s*/iu, " ")));
    return [{ from: dateOf(dates[1], today, year), to: dateOf(dates[2], today, year), week }];
  });
  if (!year) throw new Error("Missing published season year");
  return publishedSummer(blocks, year, today, source);
}

function parseParydSummer($, _venue, source, today) {
  const rows = lines($, $(".template-text p"));
  const schedule = rows.flatMap((row, index) => {
    const heading = row.match(/^Öppettider v\s*([\d,\s–-]+):?$/iu);
    if (!heading) return [];
    const next = rows.findIndex((value, i) => i > index && /^(?:Öppettider|Undantag)/iu.test(value));
    const week = parseWeek(rows.slice(index + 1, next < 0 ? undefined : next));
    return heading[1].split(",").map(value => {
      const [first, last = first] = value.trim().split(/\s*[-–]\s*/u).map(Number);
      return { first, last, week: week.map(day => day ?? []) };
    });
  }).sort((a, b) => a.first - b.first);
  if (!schedule.length || schedule.some(block => block.first < 1 || block.last > 53 || block.last < block.first
    || !block.week.some(day => day.length))) throw new Error("Unrecognized Pårydsbadet summer schedule");
  const year = Number(today.slice(0, 4));
  const jan4 = year + "-01-04";
  const weekOne = addDays(jan4, -(new Date(jan4).getUTCDay() + 6) % 7);
  const result = publishedSummer(schedule.map(({ first, last, week }) => ({
    from: addDays(weekOne, (first - 1) * 7), to: addDays(weekOne, last * 7 - 1), week,
  })), year, today, source);
  if (rows.some(row => /midsommarafton stängt/iu.test(row))) {
    addOverride(result.exceptions, result.hours[0], holidayDates(year).midsommarafton, []);
  }
  return result;
}

function parsePilangenHours($, _venue, source) {
  const panelFor = title => heading($, "^" + title + "$").closest("[class*='Preview_column__']");
  const specifications = [
    { title: "Stora bassängen", label: "Stora bassängen", kind: "swim", poolKind: "lap", poolLength: 25 },
    { title: "Lilla bassängen", label: "Lilla bassängen", kind: "swim", poolKind: "leisure" },
    { title: "Reception", label: "Insläpp", kind: "entry" },
  ];
  const notes = new Map(lines($, panelFor("Stora bassängen").find("p")).flatMap(row => {
    const match = row.match(/^(\*+)\s*(.+)$/u);
    return match ? [[match[1], match[2]]] : [];
  }));
  const schedule = specifications.map(spec => {
    const week = emptyWeek();
    for (const [label, ...cells] of tableRows($, panelFor(spec.title).find("table").first())) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0) continue;
      week[day] = cells.flatMap(cell => {
        if (!cell) return [];
        const times = clockRanges(cell);
        if (times === null) throw new Error("Unrecognized Pilängsbadet hours: " + cell);
        const rules = Array.from(cell.matchAll(/\*+/gu), match => notes.get(match[0]) ?? "");
        const closed = rules.find(rule => /^Stora bassängen stängd/iu.test(rule));
        const blocked = closed ? clockRanges(closed)?.[0] : undefined;
        const open = blocked ? times.flatMap(({ start, end }) => [
          { start, end: Math.min(end, blocked.start) },
          { start: Math.max(start, blocked.end), end },
        ].filter(slot => slot.start < slot.end)) : times;
        const boundary = rules.map(rule => rule.match(/(endast vuxna|endast motionssim) efter (\d{1,2})[.:](\d{2})/iu)).find(Boolean);
        if (!boundary) return open;
        const cutoff = minutes(boundary[2], boundary[3]);
        const adult = /vuxna/iu.test(boundary[1]);
        return open.flatMap(({ start, end }) => [
          { start, end: Math.min(end, cutoff) },
          { start: Math.max(start, cutoff), end, ...(adult ? { restricted: true, note: "Endast vuxna" } : { note: "Endast motionssim" }) },
        ].filter(slot => slot.start < slot.end));
      });
    }
    if (week.some(value => value === null)) throw new Error("Incomplete Pilängsbadet timetable: " + spec.title);
    return makeGroup(spec, week, source);
  });
  return { hours: schedule };
}

function parseVattnetsHus($, venue, source, today) {
  const { label, poolKind, poolLength } = venue.hoursGroup;
  const panel = heading($, "^" + label + "$").parent();
  const rows = lines($, panel.children("p"));
  const week = parseWeek(rows.flatMap((row, index) => weekdayStart.test(row) ? [row + " " + (rows[index + 1] ?? "")] : []));
  const admissionCutoff = $("p").toArray().map(node => normal($(node).text()))
    .map(row => row.match(/Receptionen stänger (\d+) minuter före bassängerna/iu)).find(Boolean);
  if (!admissionCutoff || week.some(day => day === null)) throw new Error("Incomplete Vattnets Hus day or last entry");
  const lead = Number(admissionCutoff[1]);
  const entryHours = windows => windows.map(({ start, end }) => ({ start, end: end - lead })).filter(window => window.end > window.start);
  const swim = makeGroup({ label, kind: "swim", poolKind, poolLength }, week, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, week.map(entryHours), source);
  const exceptions = [];
  const irregular = $("#Avvikande");
  if (!irregular.length) throw new Error("Missing Vattnets Hus irregular hours section");
  const service = label === "Motionssim" ? /^motionss?im$/iu : /^vattenlandet$/iu;
  irregular.find("h3").each((_, node) => {
    const date = dateOf(normal($(node).text()), today);
    if (!date) return;
    const entries = lines($, $(node).nextUntil("h3", "p"));
    const index = entries.findIndex(item => service.test(item));
    const windows = clockRanges(entries[index + 1] ?? "");
    if (index < 0 || windows === null) return;
    addOverride(exceptions, swim, date, windows);
    addOverride(exceptions, entry, date, entryHours(windows));
  });
  return { hours: [swim, entry], exceptions };
}

function orkelljungaPoolWeek($, table, exitLead) {
  const week = Array.from({ length: 7 }, () => []);
  let parsed = 0;
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).children("td");
    const [first, last = first] = normal(cells.first().text()).toLowerCase().split(/[-–]/u);
    const from = weekdays.findIndex(day => day.startsWith(first));
    const to = weekdays.findIndex(day => day.startsWith(last));
    if (!first || from < 0 || to < from) throw new Error("Unrecognized Örkelljunga weekday");
    const text = lines($, cells.eq(1).find("p"))[0];
    const opening = text?.match(/^(\d{1,2})(?:[,:.](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[,:.](\d{2}))?/u);
    const notes = lines($, cells.eq(1).find("p")).filter(line => /motionssim|varmare vatten|lekbad/iu.test(line)).join(" · ");
    const intervals = text && /^stängt/iu.test(text) ? [] : opening && [{
      start: minutes(opening[1], opening[2]), end: minutes(opening[3], opening[4]) - exitLead, ...(notes && { note: notes }),
    }];
    if (!intervals || intervals.some(({ start, end }) => !(start < end))) throw new Error("Invalid Örkelljunga swim time");
    for (let day = from; day <= to; day++) week[day] = intervals;
    parsed++;
  }
  if (!parsed) throw new Error("Missing Örkelljunga swim timetable");
  return week;
}

function parseOrkelljungaPool($, _venue, source, today, specialHours) {
  const exitLead = lines($, $("p")).map(line => line.match(/uppstigning ur bassäng (\d+) min(?:uter)? innan stängning/iu)).find(Boolean);
  const dates = lines($, $("h1,h2,h3,h4,p")).map(line => line.match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)(?: (20\d{2}))?$/u)).find(Boolean);
  if (!exitLead || !dates) throw new Error("Missing Örkelljunga season dates or pool cutoff");
  const year = Number(dates[3] ?? today.slice(0, 4));
  const through = dateOf(dates[2], today, year);
  const first = dateOf(dates[1], today, year);
  const validFrom = first > through ? dateOf(dates[1], today, year - 1) : first;
  if (!validFrom || !through || validFrom > through) throw new Error("Invalid Örkelljunga season dates");
  const week = orkelljungaPoolWeek($, $("table").first(), Number(exitLead[1]));
  const hours = { ...makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 25 }, week, source),
    validFrom, validTo: through };
  const exceptions = [];
  if (specialHours) {
    const special = load(specialHours);
    const years = lines(special, special("h1,h2,h3,h4")).map(row => row.match(/jul\s*&\s*nyår (20\d{2})\s*\/\s*(20\d{2})/iu)).find(Boolean);
    let activeWeek;
    special("h1,h2,h3,h4,p,table").each((_, node) => {
      const el = special(node);
      if (el.parents("table").length) return;
      const label = normal(el.text()).match(/^vecka (\d{1,2})$/iu);
      if (label && years) {
        const number = Number(label[1]);
        activeWeek = isoWeekStart(Number(years[number > 45 ? 1 : 2]), number);
      }
      if (activeWeek && el.is("table")) {
        const intervals = orkelljungaPoolWeek(special, el, Number(exitLead[1]));
        intervals.forEach((value, day) => addOverride(exceptions, hours, addDays(activeWeek, day), value));
        activeWeek = undefined;
      }
    });
  }
  return { hours: [hours], exceptions };
}

function parseAngelholmMunicipal($, venue, source, today) {
  const table = $("main table").filter((_, node) => normal($(node).children("caption").text()) === "Ordinarie öppettider för " + venue.name).first();
  const scope = table.closest(".sv-collapsible-content");
  if (!scope.length) throw new Error("Missing Ängelholm municipal pool timetable");
  const year = Number(today.slice(0, 4));
  const rows = lines($, scope.find("h3,h4,p,li"));
  const seasonClosed = rows.some(row => /är stängt för (?:säsongen|sommaren)/iu.test(row));
  if (seasonClosed || venue.environment !== "outdoor" && today >= `${year}-07-01` && today <= `${year}-08-31`) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const lead = (pattern, unit) => {
    const row = rows.find(text => pattern.test(text));
    const time = row?.match(unit);
    if (!time) throw new Error("Missing Ängelholm municipal pool or ticket cutoff");
    return time[1] ? Number(time[1]) : /halvtimme/iu.test(time[0]) ? 30 : 60;
  };
  const entryLead = lead(/kassan stänger/iu, /en timme|(\d+) min(?:uter)? före/iu);
  const swimLead = lead(/badtiden slutar/iu, /en halvtimme|(\d+) min(?:uter)? före/iu);
  const week = parseWeek(table.find("tbody tr").map((_, row) =>
    $(row).children("td").slice(0, 2).map((_, cell) => normal($(cell).text())).get().join(" ")).get());
  if (week.some(value => value === null)) throw new Error("Incomplete Ängelholm municipal pool timetable");
  const cap = (windows, minutes) => windows.map(interval => ({ ...interval, end: interval.end - minutes })).filter(window => window.end > window.start);
  const swim = makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 25 }, week.map(day => cap(day, swimLead)), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, week.map(day => cap(day, entryLead)), source);
  if (venue.environment === "outdoor") {
    const season = rows.map(row => row.match(/öppet för sommarsäsongen (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)(?: (20\d{2}))?/iu)).find(Boolean);
    if (!season) throw new Error("Missing Vejbybadet published summer dates");
    const seasonYear = Number(season[3] ?? year);
    const from = dateOf(season[1], today, seasonYear);
    const to = dateOf(season[2], today, seasonYear);
    if (!from || !to || from > to) throw new Error("Invalid Vejbybadet summer dates");
    if (today < from || today > to) return { closure: { text: "Stängt för säsongen", url: source.url } };
    Object.assign(swim, { validFrom: from, validTo: to });
    Object.assign(entry, { validFrom: from, validTo: to });
  }
  const exceptions = [];
  for (const row of rows.filter(text => /(?:\bhar stängt\b|\bstängt\b)/iu.test(text))) {
    const date = dateOf(row, today, year);
    if (!date) continue;
    for (const group of [swim, entry]) addOverride(exceptions, group, date, []);
  }
  return { hours: [swim, entry], exceptions };
}

function angelholmPublicWeek(pool, reception) {
  return pool.map(window => reception.map(gate => ({ start: Math.max(window.start, gate.start), end: Math.min(window.end, gate.end) })))
    .flat().filter(window => window.end > window.start);
}

function parseVattnetsHusAngelholm($, _venue, source, today) {
  const rows = table => new Map(table.find("tr").toArray().map(row => {
    const cells = $(row).children("td");
    return [normal(cells.first().text()).toLowerCase(), normal(cells.eq(1).text())];
  }));
  const week = name => {
    const section = $("h3").filter((_, node) => normal($(node).text()) === name).first().closest("[id]");
    const values = rows(section.find("table").eq(section.find("h3").toArray().findIndex(node => normal($(node).text()) === name)));
    const result = weekdays.map(day => clockRanges(values.get(day) ?? ""));
    if (result.some(day => day === null)) throw new Error("Missing Vattnets Hus Ängelholm schedule: " + name);
    return result;
  };
  const reception = week("Reception");
  const specs = [
    { heading: "25 meters bassängen", label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { heading: "Äventyrsbad", label: "Äventyrsbad", kind: "swim", poolKind: "leisure" },
  ];
  const hours = specs.map(spec => makeGroup(spec, week(spec.heading).map((windows, day) => angelholmPublicWeek(windows, reception[day])), source));
  const exceptions = [];
  const irregular = $("#Avvikande");
  if (!irregular.length) throw new Error("Missing Vattnets Hus Ängelholm holiday schedule");
  const aliases = { "trettonsdagsafton": "trettondagsafton", "långfredag": "långfredagen",
    "valborg": "valborgsmässoafton", "kristihimmelsfärdsdagen": "kristi himmelsfärd", "lilljulafton": "dag före julafton" };
  const year = Number(today.slice(0, 4));
  const calendars = [holidayDates(year), holidayDates(year + 1)];
  let title = "";
  irregular.find("h1,h2,h3,h4,p,table").each((_, node) => {
    const el = $(node);
    if (el.parents("table").length) return;
    if (!el.is("table")) {
      title = normal(el.text()).toLowerCase();
      return;
    }
    const values = rows(el);
    const names = title === "stängt" ? [...values.keys()] : title.split(/,\s*/u);
    for (const name of names) {
      for (const dates of calendars) {
        const date = dates[aliases[name] ?? name];
        if (!date) continue;
        const gate = title === "stängt" ? [] : clockRanges(values.get("reception") ?? "");
        for (const group of hours) {
          const windows = title === "stängt" ? [] : clockRanges(values.get(group.label.toLowerCase()) ?? "");
          if (!windows || !gate) throw new Error("Incomplete Vattnets Hus Ängelholm holiday hours: " + title);
          addOverride(exceptions, group, date, angelholmPublicWeek(windows, gate));
        }
      }
    }
  });
  return { hours, exceptions };
}

function piteaWindows(row, cutoff, includeActivity = false) {
  const clean = row.replace(/\([^)]*\)/gu, "");
  const ranges = clean.matchAll(/\b(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?\b([^\d]*)/gu);
  return Array.from(ranges, ([, a, b, c, d, suffix]) => {
    const start = suffix.includes("*") ? Math.max(cutoff ?? 0, minutes(a, b)) : minutes(a, b);
    const activity = includeActivity && suffix.trim().match(/^(Simma|Träna|Leka|Hinderbad)\b/iu)?.[0].toLowerCase();
    const note = { simma: "Motionssim", träna: "Träning i varmvattenbassängen", leka: "Lekbad", hinderbad: "Hinderbad" }[activity];
    return { start, end: minutes(c, d), ...(note && { note }) };
  }).filter(({ start, end }) => start < end && end <= 1440);
}

function parsePiteaIndoor($, venue, source, today) {
  const text = lines($, $(".mainbody").first());
  const hours = venue.groups.map(spec => {
    const first = text.findIndex(row => row.startsWith(spec.heading));
    if (first < 0) throw new Error("Missing Piteå pool timetable: " + spec.heading);
    const week = emptyWeek();
    let active = [];
    for (const row of text.slice(first + 1)) {
      if (/^(?:\*(?:För tillgång|Omklädningsrum)|Öppettider|Beskrivningar|Köp din)/iu.test(row)) break;
      const day = row.match(/^(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)(?:(?:,| och)\s*(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag))?(?::|\s|$)/iu);
      if (day) {
        active = day.slice(1).filter(Boolean).map(name => weekdays.indexOf(name.toLowerCase()));
        for (const index of active) week[index] = [];
      }
      if (active.length && /^\d{1,2}(?:[.:]\d{2})?\s*[-–]/u.test(row)) {
        const windows = piteaWindows(row, venue.membersOnlyBefore);
        for (const index of active) week[index].push(...windows);
      }
    }
    if (week.some(value => value === null)) throw new Error("Incomplete Piteå pool timetable: " + spec.heading);
    const period = text.map(row => row.match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})$/u)).find(Boolean);
    const endYear = Number(period?.[3]);
    const validTo = period ? dateOf(period[2], today, endYear) : venue.reviewedPeriod?.to;
    const sameYearStart = period ? dateOf(period[1], today, endYear) : venue.reviewedPeriod?.from;
    const validFrom = period && sameYearStart > validTo ? dateOf(period[1], today, endYear - 1) : sameYearStart;
    if (!validFrom || !validTo || validFrom > validTo ||
        (!period && !text[first].includes(venue.reviewedPeriod?.heading))) throw new Error("Invalid Piteå pool season");
    const group = { ...makeGroup(spec, week, source), validFrom, validTo };
    if (venue.membersOnlyBefore) group.notes.push("Morgonbad före kl. 08.00 kräver års- eller klippkort.");
    return group;
  });
  const exceptions = [];
  const notices = [];
  const eventPattern = /Den (\d{1,2})\s*[-–]\s*(\d{1,2}) (\p{L}+) är stora bassängen stängd på grund av simtävling\b/iu;
  const lap = hours[0];
  if (venue.groups[0].calendarName === "HORTLAX") {
    const calm = text.map(row => row.match(/lugna vågor kommer finnas .*?dessa datum:\s*(.*?)\s+kl\.?\s*(\d{1,2}(?:[.:]\d{2})?\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?)/iu)).find(Boolean);
    if (calm) {
      const [calmHours] = piteaWindows(calm[2]);
      for (const [label] of calm[1].matchAll(/\b\d{1,2}\/\d{1,2}\b/gu)) {
        const date = dateOf(label, today);
        if (!calmHours || !date || date < today || date < lap.validFrom || date > lap.validTo) continue;
        const windows = lap.week[weekday(date)].flatMap(window => {
          const [event] = poolHoursWithin([window], [calmHours]);
          return event ? [
            ...capPoolHours([window], event.start),
            { ...event, note: "Lugna vågor, från 5 år i målsmans sällskap", restricted: true },
            ...(event.end < window.end ? [{ ...window, start: event.end }] : []),
          ] : [window];
        });
        if (windows.some(window => window.restricted)) addOverride(exceptions, lap, date, windows);
      }
    }
  }
  if (venue.groups[0].calendarName === "ÖJEBYN") {
    const event = text.find(row => eventPattern.test(row));
    const competition = event?.match(eventPattern);
    if (!competition) return { hours, exceptions, notices };
    const [, first, last, month] = competition;
    const from = dateOf(first + " " + month, today);
    const to = dateOf(last + " " + month, today);
    if (from && to && from <= to && from >= lap.validFrom && to <= lap.validTo) {
      for (let date = from; date <= to; date = addDays(date, 1)) addOverride(exceptions, lap, date, []);
      if (to >= today) {
        const paragraph = $(".mainbody").first().find("p").filter((_, node) => normal($(node).text()) === event).first();
        const heading = paragraph.next("p");
        const warmHeading = normal(heading.text());
        const warmHours = /^Öppettider i varmbadet:$/iu.test(warmHeading)
          ? lines($, heading.next("ul").children("li")).join(", ") : "";
        notices.push({ from, to, text: warmHours ? event + " " + warmHeading + " " + warmHours : event, url: source.url });
      }
    }
  }
  return { hours, exceptions, notices };
}

function piteaHolidayHours(venue, html, today, hours) {
  const $ = load(html);
  const title = $("h2").filter((_, node) => normal($(node).text()) === "Öppettider").last();
  const rows = title.nextUntil("h1,h2,h3", "p").toArray().flatMap(node => lines($, node));
  const eventRows = lines($, heading($, "^Jullovsevent$").nextUntil("h1,h2,h3", "p"));
  const eveIndex = eventRows.findIndex(row => /^JULAFTONSÖPPET\b.*\b24\/12\b/iu.test(row));
  const eveActivity = eveIndex >= 0 && /Munksund simhall/iu.test(eventRows[eveIndex + 1] ?? "")
    ? eventRows.slice(eveIndex + 2).find(row => /Simma\s*[-–]\s*\d{1,2}[.:]\d{2}.*Leka/iu.test(row)) : undefined;
  const eveWindows = eveActivity ? piteaWindows(eveActivity, undefined, true) : [];
  const names = new Set(["ÖJEBYN", "VARMBADET", "MUNKSUND", "HORTLAX"]);
  const dateLabels = new RegExp("(" + weekdays.join("|") + ")\\s+(\\d{1,2}\\/\\d{1,2})", "giu");
  const published = new Map();
  let dates = [], active, christmasEve = false;
  for (const row of rows) {
    const labels = Array.from(row.matchAll(dateLabels));
    if (labels.length) {
      dates = labels.flatMap(([, name, label]) => {
        const date = dateOf(label, today);
        return date && weekdays[(new Date(date).getUTCDay() + 6) % 7] === name.toLowerCase() ? [date] : [];
      });
      dates.forEach(date => published.set(date, new Map()));
      active = undefined;
      christmasEve = dates.some(date => date.endsWith("-12-24"));
      continue;
    }
    const pool = row.toUpperCase();
    if (names.has(pool)) active = pool;
    else if (active || christmasEve) {
      const name = active ?? "MUNKSUND";
      for (const date of dates) {
        const day = published.get(date);
        day.set(name, [...(day.get(name) ?? []), ...piteaWindows(row, venue.membersOnlyBefore ?? 480, true)]);
      }
    }
  }
  if (!published.size) throw new Error("Missing current Piteå holiday calendar");
  const exceptions = [];
  for (const [date, byPool] of published) {
    const christmasSwim = date.endsWith("-12-24") && byPool.get("MUNKSUND");
    if (christmasSwim?.length === 1 && eveWindows.length === 2 && eveWindows[0].start === christmasSwim[0].start
      && eveWindows[0].end === eveWindows[1].start && eveWindows[1].end === christmasSwim[0].end) {
      byPool.set("MUNKSUND", eveWindows);
    }
    for (const spec of venue.groups) addOverride(exceptions, hours.find(group => group.label === spec.label), date, byPool.get(spec.calendarName) ?? []);
  }
  return { exceptions, notices: [] };
}

function parseNorrstrand($, _venue, source, today) {
  const text = lines($, $(".mainbody").first());
  const year = Number(text.find(row => /^Öppettider 20\d{2}$/iu.test(row))?.slice(-4));
  const open = text.findIndex(row => /^Öppet varje dag/iu.test(row));
  const holiday = text.findIndex((row, i) => i > open && /^Avvikande öppettider/iu.test(row));
  const dates = text[open]?.match(/(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)/u);
  if (!year || !dates) throw new Error("Missing published Norrstrands season");
  const intervals = combineSwimWindows(text.slice(open + 1, holiday < 0 ? undefined : holiday).flatMap(row => piteaWindows(row)));
  if (!intervals.length) throw new Error("Missing Norrstrands opening hours");
  const result = publishedSummer([{ from: dateOf(dates[1], today, year), to: dateOf(dates[2], today, year), week: Array(7).fill(intervals) }],
    year, today, source);
  if (holiday >= 0 && /Midsommarafton.*Midsommardagen/iu.test(text[holiday + 1])) {
    const special = text.slice(holiday + 2).filter(row => /^\d{1,2}[.:]\d{2}/u.test(row)).flatMap(row => piteaWindows(row));
    const { midsommarafton, midsommardagen } = holidayDates(year);
    for (const date of result.exceptions ?? []) {
      if ([midsommarafton, midsommardagen].includes(date.from)) date.intervals = special.length ? special : date.intervals;
    }
  }
  return result;
}

function parsePiteOutdoor($, _venue, source, today) {
  const block = $("main h2,main h3").filter((_, node) => normal($(node).text()) === "Utomhuspool" &&
    !$(node).closest(".elementor-hidden-desktop.elementor-hidden-tablet.elementor-hidden-mobile").length).closest(".elementor-widget-wrap");
  if (block.length !== 1) return { hours: [] };
  if (block.find("p,.elementor-tab-title").toArray().some(node => /^Stängt för säsongen$/iu.test(normal($(node).text())))) {
    return { hours: [], closure: { from: today, to: today, text: "Utomhuspoolen är stängd för säsongen.", url: source.url } };
  }
  const timeBlock = block.find(".elementor-toggle-item").filter((_, node) =>
    /^Öppettider\s*\|/iu.test(normal($(node).find(".elementor-toggle-title").text()))).first();
  const dates = normal(timeBlock.find(".elementor-toggle-title").text())
    .match(/(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)(?: (20\d{2}))?$/iu);
  if (!dates) return { hours: [] };
  const year = Number(dates[3] ?? today.slice(0, 4));
  const from = dateOf(dates[1], today, year), to = dateOf(dates[2], today, year);
  if (!from || !to || from > to || !dates[3] && (today < from || today > to)) return { hours: [] };
  const content = lines($, timeBlock.find(".elementor-tab-content"));
  const slots = clockRanges(content.find(row => /^Alla dagar:/iu.test(row)) ?? "");
  if (!slots?.length) return { hours: [] };
  const group = makeGroup({ label: "Utomhuspool", kind: "swim" }, weekdays.map(() => slots), source);
  const weather = content.find(row => /stängt vid dåligt väder/iu.test(row));
  if (weather) group.notes.push(weather);
  return { hours: [{ ...group, validFrom: from, validTo: to }] };
}

function parsePiteHavsbad($, _venue, source, today) {
  const region = heading($, "^Äventyrsbadet$").closest(".elementor-widget-wrap");
  const sections = region.find(".elementor-toggle-item").toArray();
  const title = node => normal($(node).find(".elementor-toggle-title").text());
  const body = node => lines($, $(node).find(".elementor-tab-content"));
  const normalHours = sections.find(node => /^Ordinarie öppettider$/iu.test(title(node)));
  if (!normalHours) throw new Error("Missing ordinary Pite Havsbad hours");
  const aliases = { fre: "Fredag", lör: "Lördag", sön: "Söndag" };
  const week = parseWeek(body(normalHours).map(row => row.replace(/^(fre|lör|sön)\b/iu, label => aliases[label.toLowerCase()])));
  if (week.slice(4).some(value => !value?.length)) throw new Error("Incomplete Pite Havsbad timetable");
  const group = makeGroup({ label: "Äventyrsbad", kind: "swim", poolKind: "leisure" }, week.map(day => day ?? []), source);
  const published = $("meta[property='article:modified_time']").attr("content")?.slice(0, 10);
  const year = Number(published?.slice(0, 4));
  const dates = new Map();
  for (const section of sections) {
    const period = title(section).match(/^(?:Jul & nyår|Öppettider \|)\s*(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)$/iu);
    if (!period || !year) continue;
    const [fromText, toText] = period.slice(1);
    const start = dateOf(fromText, published, year);
    const end = dateOf(toText, published, /\bjan/iu.test(toText) ? year + 1 : year);
    const rows = body(section);
    const regular = clockRanges(rows.find(row => /^Alla dagar/iu.test(row)) ?? "");
    if (!start || !end || end < today || !regular?.length || end < start || Date.parse(end) - Date.parse(start) > 90 * 86_400_000) continue;
    for (let date = start; date <= end; date = addDays(date, 1)) {
      if (!dates.has(date)) dates.set(date, regular);
    }
    for (const row of rows) {
      const date = dateOf(row, start, /\bjan/iu.test(row) ? year + 1 : year);
      const intervals = clockRanges(row);
      if (date && date >= start && date <= end && intervals !== null) dates.set(date, intervals);
    }
  }
  const exceptions = [];
  for (const [date, intervals] of dates) addOverride(exceptions, group, date, intervals);
  return { hours: [group], exceptions };
}

function sundsvallOutdoorBlock($, venue) {
  return $(venue.outdoorHeading).filter("h2").first().nextUntil("h2");
}

function parseSundsvallOutdoors($, venue, source, today) {
  const block = sundsvallOutdoorBlock($, venue);
  const title = block.filter("h3").filter((_, node) => /^Öppettider\b/iu.test(normal($(node).text()))).first();
  const dates = title.text().match(/(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})/u);
  if (!dates) throw new Error("Missing published Sundsvall outdoor season");
  const [, first, last, published] = dates;
  const year = Number(published);
  const rows = lines($, title.nextUntil("h2,h3,h4", "ul,p"));
  const week = parseWeek(rows.filter(row => /^\p{L}+\s*[-–]\s*\p{L}+ klockan/iu.test(row))
    .map(row => row.replace(/\s+klockan\s+/iu, " ").replace(/\.$/u, "")));
  const lapSwim = rows.find(row => /motionssimning i hela bassängen/iu.test(row));
  if (lapSwim && /^måndaga?\s*[-–]\s*fredagar/iu.test(lapSwim)) {
    const windows = clockRanges(lapSwim.replace(/\.$/u, ""));
    if (windows?.length) for (let day = 0; day < 5; day++) {
      if (week[day]) week[day] = combineSwimWindows([...week[day], ...windows]);
    }
  }
  const result = publishedSummer([{ from: dateOf(first, today, year), to: dateOf(last, today, year), week }], year, today, source);
  const holidays = holidayDates(year);
  if (rows.some(row => /midsommarafton och midsommardagen.*stängt/iu.test(row))) {
    for (const exception of result.exceptions ?? []) {
      if ([holidays.midsommarafton, holidays.midsommardagen].includes(exception.from)) exception.intervals = [];
    }
  }
  const admission = lines($, block.filter("ul")).find(line => /^Vuxen från \d+ år \d+ kronor/iu.test(line));
  const visit = admission ? { notes: [admission + "."], links: [{ title: "Badentré", url: source.url }] } : undefined;
  return { ...result, visit };
}

function himlabadetTime(text) {
  return text.replace(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1.00–$2.00");
}

function parseHimlabadet($, venue, source, today) {
  const headersIn = $(".sk-collapse").children("h2,h3");
  const accordion = pattern => {
    const match = new RegExp(pattern, "iu");
    return headersIn.filter((_, node) => match.test(normal($(node).text()))).first().parent();
  };
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  const departures = tableRows($, accordion("^Avvikande öppettider$").find("table").first());
  const headers = departures.shift() ?? [];
  const hours = venue.groups.map(spec => {
    const table = accordion(spec.heading).find("table").first();
    const week = parseWeek(tableRows($, table).map(([day, ...times]) => [day, ...times.map(himlabadetTime)].join(" ")));
    const group = makeGroup(spec, week, source);
    const column = headers.indexOf(spec.calendarColumn);
    if (column < 1) throw new Error("Missing Himlabadet holiday column");
    for (const [label, ...cells] of departures) {
      const value = normal(cells[column - 1] ?? "");
      if (!value || /ordi\.?\s*öppet/iu.test(value)) continue;
      const windows = clockRanges(himlabadetTime(value));
      if (windows === null) throw new Error("Unrecognized Himlabadet holiday time: " + value);
      const period = label.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})\/(\d{1,2}) (20\d{2})/u);
      if (period) {
        const [, start, end, month, published] = period;
        const range = [dateOf(start + "/" + month, today, Number(published)), dateOf(end + "/" + month, today, Number(published))];
        if (!range[0] || !range[1]) throw new Error("Invalid Himlabadet closure");
        exceptions.push({ from: range[0], to: range[1], label: group.label, kind: group.kind, intervals: windows });
        continue;
      }
      const holiday = label.toLowerCase().replace(/^trettondagjul$/u, "trettondagen").replace(/^långfredag$/u, "långfredagen")
        .replace(/^annandagpåsk$/u, "annandag påsk").replace(/^valborg.*$/u, "valborgsmässoafton")
        .replace(/^1:a maj$/u, "första maj").replace(/^kristihimmelsfärd$/u, "kristi himmelsfärd");
      const dated = dateOf(label, today);
      if (dated && /^\d{1,2} \p{L}+ 20\d{2}$/u.test(label)) addOverride(exceptions, group, dated, windows);
      else for (const candidate of [year, year + 1]) addOverride(exceptions, group, holidayDates(candidate)[holiday], windows);
    }
    return group;
  });
  const season = normal(accordion("^Utebadet\\b").children("h3").text());
  const closure = venue.environment === "outdoor" && /stängt för säsongen/iu.test(season)
    ? { text: "Stängt för säsongen", url: source.url } : undefined;
  return { hours, exceptions, closure };
}

function himlabadetCalendar(venue, html, today, hours) {
  const $ = load(html);
  const widget = $(".opening-hours-wrapper").first();
  const date = normal(widget.find(".current-date").text());
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(date) || date !== today) throw new Error("Himlabadet calendar is not for today");
  const rows = new Map(widget.find(".location-information .title").toArray().map(node =>
    [normal($(node).find("a span").first().text()).replace(/:$/u, ""), normal($(node).find(".opening").text())]));
  const exceptions = [];
  for (const spec of venue.groups) {
    const label = spec.calendarLabel ?? spec.label;
    const windows = clockRanges(himlabadetTime(rows.get(label) ?? ""));
    if (windows === null) throw new Error("Missing calendar hours for " + label);
    const group = hours.find(group => group.label === spec.label);
    addOverride(exceptions, group, date, windows);
  }
  return { exceptions, notices: [] };
}

function parseSummerSentence($, _venue, source, today) {
  const rows = lines($, $("main li"));
  const season = rows.map(row => row.match(/öppet från (\d{1,2} \p{L}+) till (\d{1,2} \p{L}+) (20\d{2}), varje dag klockan (.+)/iu)).find(Boolean);
  const end = rows.map(row => row.match(/^Bassängen stänger klockan (\d{1,2})[.:](\d{2})/iu)).find(Boolean);
  if (!season || !end || !Number.isFinite(minutes(end[1], end[2]))) throw new Error("Unrecognized public summer hours");
  const [, first, last, published, clock] = season;
  const year = Number(published);
  const intervals = clockRanges(clock.replace(/\.$/u, ""));
  return publishedSummer([{ from: dateOf(first, today, year), to: dateOf(last, today, year), week: Array(7).fill(intervals) }],
    year, today, source, minutes(end[1], end[2]));
}

function parseFirstCampPoolCard($, _venue, source, today) {
  const [dates, time] = lines($, heading($, "^Öppettider poolområde$").next("p"));
  const season = dates?.match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})$/u);
  const windows = time ? clockRanges(time) : null;
  if (!season || !windows?.length) throw new Error("Missing First Camp public pool season");
  const [, begin, end, year] = season;
  return publishedSummer([{ from: dateOf(begin, today, year), to: dateOf(end, today, year), week: Array(7).fill(windows) }],
    Number(year), today, source);
}

function parseFirstCampDailyPool($, _venue, source, today) {
  const heading = $("strong").filter((_, node) => /^Öppettider 20\d{2}$/iu.test(normal($(node).text()))
    && /Priser för allmänheten|Bor du inte på campingen/iu.test($(node).closest("p").parent().text())).first();
  const rows = lines($, heading.closest("p").parent().find("p"));
  const headingIndex = rows.indexOf(normal(heading.text()));
  const [title, dates, time, admission] = rows.slice(headingIndex);
  const year = Number(title?.slice(-4));
  const season = dates?.match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)$/u);
  const windows = /^(Varje dag|Alla dagar)\b/iu.test(time ?? "") && clockRanges(eslovClock(time));
  if (!year || !season || !windows?.length) throw new Error("Missing First Camp public daily pool season");
  const result = publishedSummer(
    [{ from: dateOf(season[1], today, year), to: dateOf(season[2], today, year), week: Array(7).fill(windows) }],
    year, today, source,
  );
  if (!/^Sista insläppet/iu.test(admission ?? "")) return result;
  const cutoff = admission.match(/(\d{1,2})[.:](\d{2})/u);
  const end = cutoff && minutes(cutoff[1], cutoff[2]);
  if (!Number.isFinite(end)) throw new Error("Invalid First Camp last admission time");
  const gate = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const entry = windows.map(interval => ({ ...interval, end: Math.min(interval.end, end) }))
    .filter(interval => interval.start < interval.end);
  return {
    ...result,
    hours: [...result.hours, gate],
    ...(result.exceptions && { exceptions: [...result.exceptions, ...result.exceptions.map(({ from, to }) =>
      ({ from, to, label: gate.label, kind: gate.kind, intervals: entry }))] }),
  };
}

function parseEdeforsCalendar($, _venue, source, today) {
  const group = makeGroup({ label: "Simhall", kind: "swim" }, emptyWeek(), source);
  const swimTitle = /^(?:Badhuset har öppet|Motionssim)$/iu;
  const events = $("script[type='application/ld+json']").toArray().flatMap(node => {
    try {
      const data = JSON.parse($(node).text());
      return Array.isArray(data) ? data.filter(event => event["@type"] === "Event") : [];
    } catch { return []; }
  });
  if (!$(".tribe-events").length) throw new Error("Missing Edefors calendar");
  const visits = new Map();
  for (const event of events) {
    const publicSwim = /^Badhuset har öppet$/iu.test(event.name);
    if (!swimTitle.test(event.name) || !event.eventStatus?.endsWith("/EventScheduled")) continue;
    const starts = event.startDate?.match(/^(20\d{2}-\d{2}-\d{2})T(\d{2}):(\d{2}):/u);
    const ends = event.endDate?.match(/^(20\d{2}-\d{2}-\d{2})T(\d{2}):(\d{2}):/u);
    if (!starts || !ends || starts[1] !== ends[1]) throw new Error("Unrecognized Edefors opening time");
    const [, date, hour, minute] = starts;
    if (date < today) continue;
    const cutoff = publicSwim && event.description?.match(/bassängen stänger (\d+) min(?:uter)? innan/iu);
    if (publicSwim && !cutoff) throw new Error("Missing Edefors pool cutoff");
    const start = minutes(hour, minute);
    const end = minutes(ends[2], ends[3]) - Number(cutoff?.[1] ?? 0);
    if (!(start < end)) throw new Error("Invalid Edefors swimming time");
    const adultsOnly = /över 18 år/iu.test(event.description ?? "");
    const windows = visits.get(date) ?? [];
    windows.push({ start, end, ...(adultsOnly ? { restricted: true, note: "Motionssim för personer över 18 år" } : {}) });
    visits.set(date, windows);
  }
  const exceptions = [];
  const displayedStart = $("#tribe-events-top-bar-date").val();
  const displayedSwimDates = $(".tribe-events-calendar-list__event-title").toArray()
    .filter(node => swimTitle.test(normal($(node).text())))
    .map(node => $(node).closest("article").find(".tribe-events-calendar-list__event-datetime").attr("datetime"));
  const displayedVisits = Map.groupBy(displayedSwimDates, date => date);
  const lastSwim = [...visits.keys()].sort().at(-1);
  // The date-filtered list covers the days up to its last listed swim. Leave later days unknown.
  if (displayedStart === today && lastSwim && displayedVisits.size === visits.size
    && [...visits].every(([date, windows]) => displayedVisits.get(date)?.length === windows.length)) {
    const coverageEnd = addDays(today, 30);
    for (let date = today; date < lastSwim && date <= coverageEnd; date = addDays(date, 1)) {
      if (!visits.has(date)) addOverride(exceptions, group, date, []);
    }
  }
  for (const [date, windows] of visits) addOverride(exceptions, group, date, windows.sort((a, b) => a.start - b.start));
  return { hours: [group], exceptions };
}

function parseNordpoolen($, _venue, source) {
  const regular = $("#h-Oppettider").closest(".sv-text-portlet").next(".sv-text-portlet").find("p");
  const posted = parseWeek(lines($, regular));
  const paragraphs = lines($, $("p"));
  const closesBefore = paragraphs.find(row => /^Samtliga bassänger stänger \d+ minuter före/iu.test(row))?.match(/\d+/u);
  const adventureStarts = paragraphs.map(row => row.match(/^(?:på )?(.+) öppnar äventyret (\d{1,2})[.:](\d{2})\.?$/iu)).find(Boolean);
  if (!closesBefore || !adventureStarts || posted.some(day => day === null) || !posted.some(day => day.length)) {
    throw new Error("Incomplete Nordpoolen hours");
  }
  const [, days, hour, minute] = adventureStarts;
  const adventureDay = new Set(days.toLowerCase().split(/\s*(?:,|\boch\b)\s*/u).map(day => day.replace(/ar$/u, "")));
  if ([...adventureDay].some(day => !weekdays.includes(day))) throw new Error("Unrecognized Nordpoolen adventure weekday");
  const swim = posted.map(day => day.map(({ start, end }) => ({ start, end: end - Number(closesBefore[0]) }))
    .filter(window => window.start < window.end));
  const adventure = swim.map((day, index) => adventureDay.has(weekdays[index])
    ? day.map(({ start, end }) => ({ start: Math.max(start, minutes(hour, minute)), end })).filter(window => window.start < window.end)
    : day);
  return { hours: [
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, swim, source),
    makeGroup({ label: "Äventyrsbad", kind: "swim", poolKind: "leisure" }, adventure, source),
  ] };
}

function nordpoolenLapNotices(venue, html, today, hours) {
  const $ = load(html);
  if (!$("main article").length) throw new Error("Missing Nordpoolen activity list");
  const lap = hours.find(group => group.poolKind === "lap");
  const exceptions = [];
  const notices = [];
  for (const article of $("main article").toArray()) {
    const node = $(article);
    const link = node.find("header a[href]").first();
    const dateText = normal(node.find("header small").text());
    const published = dateOf(dateText, today);
    const date = published && dateOf(normal(link.text()), published);
    if (!date || date < today) continue;
    const summary = normal(node.find("span.env-text-body-01").text());
    const range = summary.match(/samtliga banor bokade mellan (?:kl\.\s*|klockan\s+)?(\d{1,2}[.:]\d{2}) och (\d{1,2}[.:]\d{2})/iu);
    if (!range) continue;
    const [closed] = clockRanges(range[1] + "–" + range[2]);
    const day = (new Date(date).getUTCDay() + 6) % 7;
    const windows = lap.week[day].flatMap(({ start, end }) => [
      { start, end: Math.min(end, closed.start) }, { start: Math.max(start, closed.end), end },
    ]).filter(window => window.start < window.end);
    addOverride(exceptions, lap, date, windows);
    notices.push({ from: date, to: date, text: summary, url: new URL(link.attr("href"), venue.exceptionsUrl).href });
  }
  return { exceptions, notices };
}


function parseFirstCampMolle($, _venue, source, today) {
  const title = $("strong").filter((_, node) => /^Öppettider 20\d{2}$/iu.test(normal($(node).text()))
    && /barnpoolen/iu.test($(node).closest("p").parent().text())).first();
  const year = Number(normal(title.text()).slice(-4));
  const section = title.closest("p").parent();
  const dateRange = /(?:^|\s)(\d{1,2})\s+(\p{L}+)\s*[-–]\s*(\d{1,2})\s+(\p{L}+)$/iu;
  const guestWeeks = lines($, section).map(row => row.match(/^Vecka\s+(\d{1,2})\s*[-–]\s*(\d{1,2}).*endast.*gäster som bor på campingen/iu)).find(Boolean);
  if (!year || !guestWeeks) throw new Error("Missing First Camp Mölle season or guest-only weeks");
  const closedFrom = isoWeekStart(year, Number(guestWeeks[1]));
  const closedTo = addDays(isoWeekStart(year, Number(guestWeeks[2]) + 1), -1);
  if (closedTo < closedFrom || !closedFrom.startsWith(year + "-") || !closedTo.startsWith(year + "-")) {
    throw new Error("Invalid guest-only weeks for First Camp Mölle");
  }
  const shortDay = { "mån": "måndag", "tis": "tisdag", "ons": "onsdag", "tors": "torsdag", "fre": "fredag", "lör": "lördag", "sön": "söndag" };
  const blocks = section.children("p").toArray().flatMap(node => {
    const [label, ...rows] = lines($, node);
    const dates = label?.match(dateRange);
    if (!dates || !rows.length) return [];
    const from = dateOf(dates[1] + " " + dates[2], today, year);
    const to = dateOf(dates[3] + " " + dates[4], today, year);
    const daily = rows.find(row => /^(?:varje dag|alla dagar)\b/iu.test(row));
    let week;
    if (daily) {
      week = weekdays.map(() => clockRanges(fullClock(daily)));
    } else {
      week = parseWeek(rows.map(row => {
        const divider = row.indexOf(":");
        if (divider < 0) return row;
        const days = row.slice(0, divider);
        const times = row.slice(divider + 1);
        const longDays = days.replace(/\b(mån|tis|ons|tors|fre|lör|sön)\b/giu, day => shortDay[day.toLowerCase()]);
        return longDays + " " + fullClock(normal(times ?? "").replace(/^kl\.?\s*/iu, ""));
      }));
    }
    return [{ from, to, week }];
  });
  const result = publishedSummer(blocks, year, today, source);
  return { ...result, exceptions: (result.exceptions ?? []).map(window => window.from >= closedFrom && window.to <= closedTo
    ? { ...window, intervals: [] } : window) };
}

function parseFirstCampSummer($, _venue, source, today) {
  const title = $("strong").filter((_, node) => /^Öppettider 20\d{2}$/iu.test(normal($(node).text()))
    && /pool/iu.test($(node).closest("p").parent().text())).last();
  const year = Number(normal(title.text()).slice(-4));
  if (!year) throw new Error("Missing First Camp season year");
  const container = title.closest("p").parent();
  const blocks = container.children("p").toArray().flatMap(paragraph => {
    const [range, time] = lines($, paragraph).filter(line => !/^Öppettider 20\d{2}$/iu.test(line));
    const dates = range?.match(/^(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)$/u);
    if (!dates) return [];
    const everyDay = time?.match(/^(?:Alla dagar|Varje dag):?\s*(?:kl\.?\s*)?(.+)$/iu)?.[1];
    if (!everyDay) throw new Error("Missing First Camp pool hours for " + range);
    const windows = clockRanges(everyDay.replace(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1:00–$2:00"));
    return [{ from: dateOf(dates[1], today, year), to: dateOf(dates[2], today, year), week: Array(7).fill(windows) }];
  });
  const result = publishedSummer(blocks, year, today, source);
  const policy = lines($, container).find(line => /reserverat för våra boende gäster/iu.test(line));
  if (!policy) return result;
  const dates = policy.match(/under perioden (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)/iu);
  const from = dates && dateOf(dates[1], today, year);
  const to = dates && dateOf(dates[2], today, year);
  if (!from || !to || from > to) throw new Error("Unrecognized period for First Camp visitor restrictions");
  const admission = makeGroup({ label: "Insläpp för dagbesök", kind: "entry" }, emptyWeek(), source);
  const exceptions = result.exceptions ?? [];
  const confirmedDates = exceptions.filter(window => window.from < from || window.from > to);
  return { ...result, hours: [...result.hours, admission], exceptions: [...exceptions,
    ...confirmedDates.map(window => ({ ...window, label: admission.label, kind: admission.kind }))] };
}

function parsePoolHoursByHeading($, venue, source, today) {
  const title = pattern => $("h3").filter((_, node) => pattern.test(normal($(node).text()))).first();
  const block = (section, label) => {
    const group = section.nextUntil("h3", "h6").filter((_, node) => normal($(node).text()) === label).first();
    return lines($, group.nextUntil("h3,h6", "p"));
  };
  const regular = title(/^Ordinarie öppettider$/iu);
  const special = title(/^Avvikande öppettider/iu);
  const admission = normal(regular.parent().text()).match(/sista insläpp[^.]+?(\d+) min(?:uter)? före simhallens stängning/iu);
  if (!admission) throw new Error("Missing Kristinedal last admission");
  const normalizeRange = row => row.replace(/(?<=:\s|[–-])\d{1,2}(?=\s*[–-]|$)/gu, hour => hour + ":00");
  const year = Number(today.slice(0, 4));
  const holidayCalendars = [year - 1, year, year + 1].map(holidayDates);
  const exceptions = [];
  const hours = venue.groups.map(spec => {
    const cap = intervals => intervals.map(interval => ({ ...interval, end: interval.end - (spec.kind === "entry" ? Number(admission[1]) : 0) }))
      .filter(interval => interval.end > interval.start);
    const weekly = block(regular, spec.heading).map(row => normalizeRange(row.replace(/\btill\b/iu, "–")));
    const week = parseWeek(weekly);
    const group = makeGroup(spec, week.map(day => day && cap(day)), source);
    for (const row of block(special, spec.heading)) {
      const delimiter = row.indexOf(":");
      if (delimiter < 0) continue;
      const label = row.slice(0, delimiter).toLowerCase().replace(/^trettondedag jul$/u, "trettondagen");
      const dates = holidayCalendars.map(calendar => calendar[label]).filter(Boolean)
        .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(today)) - Math.abs(Date.parse(b) - Date.parse(today)));
      const date = dates[0] ?? dateOf(label, today);
      if (!date) continue;
      const intervals = clockRanges(normalizeRange(row).slice(delimiter + 1));
      if (intervals === null) throw new Error("Unrecognized special pool hours: " + row);
      addOverride(exceptions, group, date, cap(intervals));
    }
    return group;
  });
  return { hours, exceptions };
}

function parseArjang($, _venue, source) {
  const week = emptyWeek();
  let day = -1;
  for (const row of lines($, $("main"))) {
    const weekday = weekdays.indexOf(row.toLowerCase());
    if (weekday >= 0) {
      day = weekday;
      week[day] = [];
      continue;
    }
    if (day < 0 || !/allmänhetens bad|motionssim|funktionsvarierad|rehabträning|pensionär/iu.test(row)) continue;
    const ranges = /^\d/u.test(row) && clockRanges(row);
    if (!ranges?.length) continue;
    const note = row.match(/motionssim från \d+ år|funktionsvarierad, rehabträning, pensionär/iu)?.[0];
    week[day].push(...ranges.map(interval => note ? { ...interval, restricted: true, note } : interval));
  }
  if (week.slice(0, 6).some(value => value === null)) throw new Error("Incomplete Årjäng swimming schedule");
  week[6] ??= [];
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, week, source)] };
}

function parseHorbyIndoor($, _venue, source) {
  const table = $("main table").filter((_, node) => /Öppettider Allmänt Bad/iu.test($(node).text())).first();
  const ordinaryWeek = emptyWeek();
  const lapWeek = emptyWeek();
  for (const [label, general, lapOnly, access] of tableRows($, table).slice(1)) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    const ageAfter = (general ?? "").match(/(\d{1,2})\s*[- ]?års\s*gräns efter kl\.?\s*(\d{1,2})[.:](\d{2})/iu);
    const ordinary = clockRanges(general ?? "");
    if (ordinary === null) throw new Error("Unrecognized Hörby hours for " + label);
    const cutoff = ageAfter ? minutes(ageAfter[2], ageAfter[3]) : 1440;
    ordinaryWeek[day] = ageAfter ? ordinary.flatMap(window => [
      { start: window.start, end: Math.min(window.end, cutoff) },
      { start: Math.max(window.start, cutoff), end: window.end, restricted: true, note: ageAfter[1] + "-årsgräns" },
    ].filter(interval => interval.start < interval.end)) : ordinary;
    const minimumAge = access?.match(/(\d{1,2})\s*[- ]?års\s*gräns/iu)?.[1];
    const lap = (clockRanges(lapOnly ?? "") ?? []).map(interval =>
      minimumAge ? { ...interval, restricted: true, note: minimumAge + "-årsgräns" } : interval);
    lapWeek[day] = combineSwimWindows([...lap, ...ordinaryWeek[day]]);
  }
  if (ordinaryWeek.includes(null) || !ordinaryWeek.some(day => day.length)) throw new Error("Missing Hörby public opening hours");
  const closed = normal(heading($, "^Stängt$").nextAll("p").first().text()).split(".")[0] ?? "";
  const holidays = [
    ["midsommarafton", /midsommarafton/iu],
    ["midsommardagen", /midsommardag/iu],
    ["julafton", /julafton/iu],
    ["juldagen", /juldagen/iu],
    ["nyårsafton", /nyårsafton/iu],
    ["nyårsdagen", /nyårsdag/iu],
  ].filter(([, pattern]) => pattern.test(closed)).map(([name]) => ({ name, kind: "closed" }));
  return {
    hours: [
      makeGroup({ label: "Allmänt bad", kind: "swim", poolKind: "leisure" }, ordinaryWeek, source),
      makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
    ],
    holidays,
  };
}

function parseGoingeIndoor($, _venue, source) {
  const block = heading($, "^Simhallens öppettider$").parent();
  const linesOfHours = lines($, block.find("p"));
  const admission = linesOfHours.find(row => /^Kassan stänger/iu.test(row));
  const lead = Number(admission?.match(/(\d+)\s+minuter/iu)?.[1]);
  if (!Number.isFinite(lead)) throw new Error("Unrecognized Broby simhall admission cutoff");
  const groups = [
    { label: "Allmänbad", kind: "swim", poolKind: "leisure" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Insläpp", kind: "entry" },
  ];
  const weeks = groups.map(() => Array.from({ length: 7 }, () => []));
  let day = -1;
  for (const row of linesOfHours) {
    const headingDay = weekdays.indexOf(row.toLowerCase());
    if (headingDay >= 0) {
      day = headingDay;
      continue;
    }
    const match = row.match(/^(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s*:?\s*(Allmänbad|Motionssim)\b/iu);
    if (!match || day < 0) continue;
    const interval = clockRanges(match[1])[0];
    const group = /^Allmänbad$/iu.test(match[2]) ? 0 : 1;
    weeks[group][day].push(interval);
    if (interval.end - lead > interval.start) weeks[2][day].push({ start: interval.start, end: interval.end - lead });
  }
  if (!weeks[2].some(windows => windows.length)) throw new Error("Missing Broby public swimming hours");
  return { hours: groups.map((group, index) => makeGroup(group, weeks[index], source)) };
}

function parseGoingeSummer($, venue, source, today, facts) {
  const headline = heading($, "^" + venue.name + "( i Glimåkra)?$");
  const rows = lines($, headline.nextUntil("h1,h2,h3,h4", "p,ul"));
  const area = normal($("main").text());
  const opens = area.match(/Friluftsbaden öppnar(?: för säsongen)? den (\d{1,2}\s+\p{L}+)(?:\s+(20\d{2}))?/iu);
  const closes = area.match(/(?:Friluftsbaden|och) stänger(?: för säsongen)? den (\d{1,2}\s+\p{L}+)(?:\s+(20\d{2}))?/iu);
  const year = Number(opens?.[2] ?? closes?.[2] ?? area.match(/Senast uppdaterad:\s*\d{1,2}\s+\p{L}+\s+(20\d{2})/iu)?.[1]);
  const allDays = rows.find(row => /^Öppettider:\s*Måndag\s*[-–]\s*söndag/iu.test(row));
  const daily = allDays && clockRanges(allDays);
  if (opens && closes && daily?.length && Number.isFinite(year)) {
    const from = dateOf(opens[1], today, year);
    const to = dateOf(closes[1], today, year);
    return publishedSummer([{ from, to, week: Array(7).fill(daily) }], year, today, source);
  }

  const summer = normal(facts?.("main").text() ?? "");
  if (!summer.includes(venue.name) || !/öppna sommartid, under juni\s*[-–]\s*augusti/iu.test(summer)) {
    throw new Error("Unrecognized outdoor season at " + venue.name);
  }
  const currentYear = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const offSeason = month < 6 ? [currentYear + "-01-01", currentYear + "-05-31"]
    : month > 8 ? [currentYear + "-09-01", (currentYear + 1) + "-05-31"] : undefined;
  const closure = offSeason && { from: offSeason[0], to: offSeason[1], text: "Stängt för säsongen", url: source.url };
  return { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)], closure };
}

function parseBromollaHours($, _venue, source) {
  const title = $("#content article p").filter((_, node) => /^Öppettider simhallen$/iu.test(normal($(node).text()))).first();
  const week = emptyWeek();
  const lapWeek = emptyWeek();
  const gymWeek = emptyWeek();
  const toWeek = (rows, visit) => {
    for (const row of rows) {
      const match = row.match(/^(\p{L}+):\s*(.+)$/u);
      const day = match && weekdays.indexOf(match[1].toLowerCase());
      if (day === null || day < 0) continue;
      const schedule = match[2].split(/\s+(?=[\p{L}(])/u, 1)[0].split(/\s*,\s*/u);
      const parsed = schedule.map(time => clockRanges(fullClock(time)));
      if (parsed.some(time => time === null)) throw new Error("Unrecognized Bromölla hours for " + match[1]);
      visit(day, parsed.flat(), match[2]);
    }
  };

  const maintenance = heading($, "^Information om driftunderhåll i simhallen$").next();
  const bulletin = normal(maintenance.find("p").first().text());
  const lapClosed = /besked om när stora bassängen kan öppnas|stora bassängen är stängd/iu.test(bulletin);
  toWeek(lines($, title.next()), (day, intervals, label) => {
    const adult = label.match(/vuxensim.*?från (\d+) år/iu);
    week[day] = adult ? intervals.map(time => ({ ...time, restricted: true, note: adult[1] + "-årsgräns" })) : intervals;
    lapWeek[day] = lapClosed || /inga motionsbanor/iu.test(label) ? [] : week[day];
  });
  const gym = heading($, "^Öppettider styrketräningen$");
  if (gym.length) toWeek(lines($, gym.next("p")), (day, intervals) => { gymWeek[day] = intervals; });
  if (week.some(value => value === null)) throw new Error("Incomplete Bromölla swimming hours");
  const notices = lapClosed ? [{ text: "Stora bassängen är tillfälligt stängd. Övriga delar håller öppet.", url: source.url, ongoing: true }] : [];
  if (lapClosed && lines($, maintenance.find("p")).some(line =>
    /lilla bassängen kan bli full och vi begränsar eventuellt insläppet/iu.test(line) &&
    /det finns ingen möjlighet att boka plats i bassängen/iu.test(line))) {
    notices.push({ text: "Insläppet till lilla bassängen kan begränsas om den blir full. Det går inte att boka plats.", url: source.url, ongoing: true });
  }
  return {
    hours: [
      makeGroup({ label: "Allmänbad", kind: "swim", poolKind: "leisure" }, week, source),
      makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
      ...(gymWeek.every(value => value !== null) ? [makeGroup({ label: "Styrketräning", kind: "gym" }, gymWeek, source)] : []),
    ],
    notices,
  };
}

function parseOsthammarPools($, venue, source, today) {
  const title = heading($, "^Ordinarie öppettider$");
  const table = title.next("dl");
  const publicWeek = emptyWeek();
  const teachingWeek = emptyWeek();
  const closedDates = holidayDates(Number(today.slice(0, 4)));
  const holidays = heading($, "^Stängda dagar under").next().find("li").toArray()
    .map(item => normal($(item).text()).toLowerCase())
    .filter(name => closedDates[name]).map(name => ({ name, kind: "closed" }));
  const mainHeading = $("h1").first();
  const bulletin = lines($, mainHeading.nextUntil(".lead")).find(line =>
    /\b(?:är|har)\s+stäng[dt]\s+(?:för säsongen|tills vidare)|\bstängt på grund av\b/iu.test(line));
  if (bulletin) return { closure: { text: bulletin, url: source.url }, holidays };

  for (const dayLabel of table.children("dt").toArray()) {
    const day = weekdays.indexOf(normal($(dayLabel).text()).toLowerCase());
    if (day < 0) continue;
    const swimming = [];
    const teaching = [];
    for (const line of lines($, $(dayLabel).next("dd"))) {
      const intervals = clockRanges(line);
      if (!intervals) throw new Error("Unrecognized Östhammar swimming hours: " + line);
      const lapOnly = /motionssim|stora bassängen|\bstora\.?b\./iu.test(line);
      const teachingOnly = /undervisnings\s*\.?b|undervisningsbass/i.test(line);
      const restricted = /bad för funktionsn/iu.test(line);
      for (const interval of intervals) {
        const session = { ...interval, ...(restricted && { restricted: true, note: "Bad för personer med funktionsnedsättning" }),
          ...(/obevakat/iu.test(line) && { note: "Obevakat motionssim" }) };
        if (!teachingOnly) swimming.push(session);
        if (!lapOnly) teaching.push(session);
      }
    }
    publicWeek[day] = swimming;
    teachingWeek[day] = teaching;
  }
  if (publicWeek.some(day => day === null)) throw new Error("Incomplete Östhammar public swim timetable");
  if (venue.environment === "outdoor" && !publicWeek.some(day => day.length)) {
    return { closure: { text: "Stängt för säsongen", url: source.url }, holidays };
  }
  const mainPool = venue.environment === "outdoor" ? { label: "Utomhusbad", kind: "swim" }
    : { label: "Stora bassängen", kind: "swim", poolKind: "lap", poolLength: 25 };
  const hours = [makeGroup(mainPool, publicWeek, source)];
  if (venue.environment !== "outdoor") {
    hours.push(makeGroup({ label: "Undervisningsbassängen", kind: "swim", poolKind: "teaching" }, teachingWeek, source));
  }
  const mealBreak = $("p").toArray().map(node => normal($(node).text())).find(line => /^Kassa\/Bastu matrast\b/iu.test(line));
  if (mealBreak) hours[0].notes.push(mealBreak);
  return { hours, holidays };
}

function parseKorsavad($, _venue, source, today) {
  const table = $("main table").toArray().find(node => tableRows($, node)[0]?.[1] === "Enbart motionssimning");
  if (!table) throw new Error("Missing Korsavad public swim timetable");
  const familyWeek = emptyWeek();
  const lapWeek = emptyWeek();
  const entryWeek = emptyWeek();
  const trimEnd = (intervals, minutes) => intervals.map(interval => ({ ...interval, end: interval.end - minutes }))
    .filter(interval => interval.start < interval.end);
  for (const [label, exclusive = "", regular = ""] of tableRows($, table).slice(1)) {
    const weekday = weekdays.indexOf(label.toLowerCase());
    if (weekday < 0) continue;
    const family = regular ? clockRanges(regular) : [];
    const lapOnly = exclusive ? clockRanges(exclusive) : [];
    if (!family || !lapOnly) throw new Error("Unrecognized Korsavad hours for " + label);
    const merged = [];
    for (const interval of [...lapOnly, ...family].sort((a, b) => a.start - b.start)) {
      const last = merged.at(-1);
      if (last && last.end >= interval.start) last.end = Math.max(last.end, interval.end);
      else merged.push({ ...interval });
    }
    familyWeek[weekday] = family.map(interval => merged.some(window => window.end === interval.end)
      ? { ...interval, end: interval.end - 30 } : interval).filter(interval => interval.start < interval.end);
    lapWeek[weekday] = trimEnd(merged, 30);
    entryWeek[weekday] = trimEnd(merged, 60);
  }
  const hours = [
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
    makeGroup({ label: "Allmänt bad", kind: "swim", poolKind: "leisure" }, familyWeek, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source),
  ];
  const exceptions = [];
  const addHours = (date, intervals) => hours.forEach(group =>
    addOverride(exceptions, group, date, trimEnd(intervals, group.kind === "entry" ? 60 : 30)));
  const regular = heading($, "^Avvikande öppettider och stängda dagar").nextUntil("h2", "p");
  const named = new Map([
    ["annandag", "annandag jul"], ["nyårsdag", "nyårsdagen"], ["långfredag", "långfredagen"], ["påskdag", "påskdagen"],
  ]);
  const currentYear = Number(today.slice(0, 4));
  for (const year of [currentYear, currentYear + 1]) {
    const dates = holidayDates(year);
    for (const line of lines($, regular)) {
      const [label, ...time] = line.split(": ");
      const key = label.toLowerCase();
      const fixed = label.match(/^\d{1,2} \p{L}+/u)?.[0];
      const date = /kristi himmelfärd/iu.test(label) ? dates["kristi himmelsfärd"]
        : fixed ? dateOf(fixed, today, year) : dates[named.get(key) ?? key];
      const intervals = clockRanges(time.join(": "));
      if (date && intervals) addHours(date, intervals);
    }
  }
  const schoolHolidays = $("main h2,main h3").filter((_, node) =>
    /^Ändrade öppettider.*(?:lov|vecka)/iu.test(normal($(node).text()))).toArray();
  for (const title of schoolHolidays) {
    let year;
    const region = $(title).closest(".sv-script-portlet").next(".env-collapse");
    const rows = lines($, region.find("p"));
    for (const row of rows) {
      const publishedYear = row.match(/^(20\d{2}), vecka /u)?.[1];
      if (publishedYear) year = Number(publishedYear);
      const fixed = row.match(/^\d{1,2}(?: \p{L}+|\/\d{1,2})/u)?.[0];
      const date = fixed && dateOf(fixed, today, year);
      const intervals = clockRanges(row);
      if (date && intervals) addHours(date, intervals);
    }
  }
  const springEnd = normal(heading($, "^Stänger").text()).match(/^Stänger (\d{1,2} \p{L}+) för säsongen/iu)?.[1];
  if (springEnd) {
    const seasonEnd = dateOf(springEnd, today);
    hours.forEach(group => { group.validTo = seasonEnd; });
  }
  return { hours, exceptions };
}

function parseSanktOlofSummer($, _venue, source, today) {
  const rows = lines($, $(".template-text p"));
  const season = rows.map(row => row.match(/öppnar\s+säsong\s+(20\d{2})\s+den\s+(\d{1,2} \p{L}+)\s+och\s+har\s+öppet\s+till\s+den\s+(\d{1,2} \p{L}+)/iu)).find(Boolean);
  if (!season) throw new Error("Missing Sankt Olofsbadet season dates");
  const [, published, first, last] = season;
  const year = Number(published);
  const from = dateOf(first, today, year);
  const to = dateOf(last, today, year);
  const week = parseWeek(rows);
  const result = publishedSummer([{ from, to, week }], year, today, source);
  if (!result.exceptions) return result;
  const laps = rows.find(row => /^Motionssim /iu.test(row));
  const early = laps?.match(/måndag\s*[-–]\s*fredag kl\.?\s+([^.]*)\./iu)?.[1];
  const late = laps?.match(/måndagar och torsdag kvällar kl\.?\s+([^.]*)\./iu)?.[1];
  const weekend = laps?.match(/lördagar och söndagar kl\.?\s+(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu)?.[1];
  const extra = window => window && clockRanges(window.replace(/,/gu, "."));
  const lapWindows = [extra(early), extra(late), extra(weekend)];
  if (lapWindows.every(Boolean)) {
    const lap = makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, emptyWeek(), source);
    result.hours.push(lap);
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const weekday = (new Date(date).getUTCDay() + 6) % 7;
      const extraHours = weekday < 5 ? lapWindows[0] : lapWindows[2];
      const lateHours = weekday === 0 || weekday === 3 ? lapWindows[1] : [];
      addOverride(result.exceptions, lap, date, [...extraHours, ...week[weekday], ...lateHours]);
    }
  }
  if (rows.some(row => /midsommarafton.*stäng[dt]/iu.test(row))) {
    const midsummer = holidayDates(year).midsommarafton;
    if (from <= midsummer && midsummer <= to) result.hours.forEach(group => addOverride(result.exceptions, group, midsummer, []));
  }
  return result;
}

async function fetchServiceGuide(venue, today, fetchOfficial) {
  const calendars = await Promise.all(venue.groups.map(async ({ calendar }) => {
    const params = new URLSearchParams({ functionId: calendar, daysForward: String(serviceGuideDays), date: today });
    return [calendar, await fetchOfficial(`https://microservices.goteborg.se/ua/sdw-service/calendar?${params}`, "json")];
  }));
  return Object.fromEntries(calendars);
}

function parseVattenpalatsetHours($, _venue, source, today) {
  const definitions = [
    { label: "Äventyrsbad", kind: "swim" },
    { label: "Morgonbad", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Vuxenkväll", kind: "swim" },
  ];
  const schedule = id => {
    const portlet = $("#" + id).parent().find(".sv-text-portlet-content").first();
    const weeks = definitions.map(() => weekdays.map(() => []));
    const days = new Set();
    for (const item of portlet.find("li").toArray()) {
      const [label, ...rows] = lines($, item);
      const namedDays = label?.replace(/:$/u, "").toLowerCase().split(/\s*&\s*/u) ?? [];
      for (const name of namedDays) {
        const day = weekdays.indexOf(name);
        if (day < 0 || days.has(day)) throw new Error("Unrecognized Vattenpalatset weekday");
        days.add(day);
        for (const row of rows.filter(row => !/^vattengympa\b/iu.test(row))) {
          const index = /^morgonbad\b/iu.test(row) ? 1 : /^vuxenkväll\b/iu.test(row) ? 2 : 0;
          const intervals = clockRanges(row);
          if (!intervals) throw new Error("Unrecognized Vattenpalatset opening hours: " + row);
          weeks[index][day].push(...intervals.map(interval => index === 2 ? { ...interval, restricted: true, note: "Vuxenkväll" } : interval));
        }
      }
    }
    return { weeks, days, notes: lines($, portlet.children("p")) };
  };
  const regular = schedule("Ordinarieoppettider");
  if (regular.days.size !== 7) throw new Error("Missing Vattenpalatset regular timetable");
  const hours = definitions.map((definition, index) => makeGroup(definition, regular.weeks[index], source));
  const holiday = schedule("Avvikandeoppettider");
  const weekRange = holiday.notes.map(row => row.match(/^vecka (\d{1,2})\s*[-–]\s*(\d{1,2})$/iu)).find(Boolean);
  if (!weekRange) return { hours };
  if (holiday.days.size !== 7) throw new Error("Missing Vattenpalatset holiday timetable");
  const [, first, last] = weekRange.map(Number);
  if (first < 1 || first > 53 || last < 1 || last > 53) throw new Error("Invalid Vattenpalatset holiday weeks");
  const updated = dateOf(normal($("main .page-information dd").first().text()), today) ?? today;
  const year = Number(updated.slice(0, 4)) - (Number(updated.slice(5, 7)) === 1 && first > last ? 1 : 0);
  const isoWeek = (year, week) => {
    const januaryFourth = year + "-01-04";
    return addDays(januaryFourth, (week - 1) * 7 - (new Date(januaryFourth).getUTCDay() + 6) % 7);
  };
  const from = isoWeek(year, first), to = addDays(isoWeek(year + Number(first > last), last), 6);
  const exceptions = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const weekday = (new Date(date).getUTCDay() + 6) % 7;
    hours.forEach((group, index) => addOverride(exceptions, group, date, holiday.weeks[index][weekday]));
  }
  for (const note of holiday.notes) {
    const closure = note.match(/^(.+?) stängt$/iu);
    if (closure) {
      const names = closure[1].toLowerCase().split(/\s*&\s*/u);
      for (const name of names) {
        const date = holidayDates(year)[name];
        const ruling = date >= from ? date : holidayDates(year + 1)[name];
        if (ruling >= from && ruling <= to) hours.forEach(group => addOverride(exceptions, group, ruling, []));
      }
      continue;
    }
    const numeric = note.match(/^(\d{1,2}\/\d{1,2})\b/u)?.[1];
    const name = note.match(/^(\p{L}+)\s+(?=\d)/u)?.[1].toLowerCase();
    const date = numeric ? [dateOf(numeric, today, year), dateOf(numeric, today, year + 1)].find(value => value >= from && value <= to)
      : name ? [holidayDates(year)[name], holidayDates(year + 1)[name]].find(value => value >= from && value <= to) : undefined;
    if (!date) continue;
    const starts = note.match(/öppnar vi kl\.\s*(\d{1,2})(?:[.:](\d{2}))?/iu);
    if (starts) {
      const cutoff = minutes(starts[1], starts[2]);
      const weekday = (new Date(date).getUTCDay() + 6) % 7;
      hours.forEach((group, index) => addOverride(exceptions, group, date, holiday.weeks[index][weekday]
        .map(interval => ({ ...interval, start: Math.max(cutoff, interval.start) })).filter(interval => interval.start < interval.end)));
    } else {
      const intervals = clockRanges(note.replace(/^\d{1,2}\/\d{1,2}/u, ""));
      if (intervals) hours.forEach((group, index) => addOverride(exceptions, group, date, index === 0 ? intervals : []));
    }
  }
  return { hours, exceptions };
}

function parseUrsandSeason($, _venue, source, today) {
  const body = lines($, $("main")).join(" ");
  const reopening = body.match(/poolen är nu stängd för säsongen och öpp(?:nar|arn) igen under ([\p{L}]+) (20\d{2})/iu);
  if (!reopening) return {};
  const month = months.indexOf(reopening[1].toLowerCase().slice(0, 3)) + 1;
  if (!month) throw new Error("Unrecognized Ursand reopening month");
  const earliest = reopening[2] + "-" + String(month).padStart(2, "0") + "-01";
  if (today < earliest) return { closure: { to: addDays(earliest, -1), text: "Stängt för säsongen", url: source.url } };
  return {};
}

function parseOasenHours($, venue, source) {
  const regular = heading($, "^25-metersbassängen$").next("ul").children("li");
  const rehab = heading($, "^Rehabbassängen").nextUntil("h2,h3", "ul").children("li");
  const admission = normal(heading($, "^Simhallens öppettider$").next("p").text());
  const admissionLead = admission.match(/insläpp till simhallen stänger (\d+) timm(?:e|ar)/iu);
  const reception = admission.match(/receptionen öppnar klockan (\d{1,2})(?:[.:](\d{2}))? på ([\p{L}, ]+?)(?= och det|\.)/iu);
  if (!admissionLead || !reception) throw new Error("Unrecognized Oasen admission hours");
  const delayed = new Set(reception[3].replace(/\s+och\s+/iu, ",").split(/\s*,\s*/u)
    .map(day => weekdays.indexOf(day.toLowerCase().replace(/ar$/u, ""))));
  if (!delayed.size || delayed.has(-1)) throw new Error("Unrecognized Oasen reception weekdays");
  const opens = minutes(reception[1], reception[2]);
  const lapWeek = emptyWeek();
  for (const row of lines($, regular)) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const [regular, adults] = row.split(/\s*,?\s*vuxenkväll\s*/iu);
    const intervals = clockRanges(regular);
    const restricted = adults ? clockRanges(adults)?.map(interval => ({ ...interval, restricted: true, note: "Vuxenkväll" })) : [];
    if (!intervals || !restricted) throw new Error("Unrecognized Oasen 25 m timetable");
    lapWeek[day] = [...intervals, ...restricted];
  }
  const rehabWeek = parseWeek(lines($, rehab)).map(intervals => intervals?.map(interval => /endast|vuxenkväll/iu.test(interval.note ?? "")
    ? { ...interval, restricted: true } : interval) ?? null);
  if (lapWeek.some(day => day === null) || rehabWeek.some(day => day === null)) throw new Error("Incomplete Oasen weekly timetable");
  const leisureWeek = lapWeek.map(intervals => intervals.filter(interval => !interval.restricted));
  const purchaseWeek = lapWeek.map((intervals, day) => intervals.length ? [{
    start: delayed.has(day) ? Math.max(intervals[0].start, opens) : intervals[0].start,
    end: intervals.at(-1).end - Number(admissionLead[1]) * 60,
  }].filter(interval => interval.end > interval.start) : []);
  const hours = [
    makeGroup({ label: "25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
    makeGroup({ label: "Lekbassängen", kind: "swim", poolKind: "leisure" }, leisureWeek, source),
    makeGroup({ label: "Lagunen (förbokning)", kind: "swim", poolKind: "teaching" }, rehabWeek, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, purchaseWeek, source),
  ];
  return { hours, visit: venue.visit };
}

function parseKungalvUtebad($, _venue, source, today) {
  const line = normal(heading($, "^Öppettider$").next("p").text());
  const season = line.match(/öppet klockan (.+?),?\s+från (?:\p{L}+ )?(\d{1,2}\/\d{1,2})\s+(?:fram till|till och med|till)\s+(\d{1,2}\/\d{1,2})/iu);
  const year = Number(normal(heading($, "^Kontakt$").next("p").text()).match(/\bsommaren (20\d{2})/iu)?.[1]);
  if (!season || !year) throw new Error("Missing Kungälv Utebadet seasonal timetable");
  const intervals = clockRanges(fullClock(season[1]));
  const from = dateOf(season[2], today, year), to = dateOf(season[3], today, year);
  if (!intervals?.length || !from || !to || from > to) throw new Error("Unrecognized Kungälv Utebadet season");
  const group = makeGroup({ label: "Utomhusbad", kind: "swim" }, weekdays.map(() => intervals), source);
  group.validFrom = from;
  group.validTo = to;
  const exceptions = [];
  const closed = line.match(/\bstängt ([^.]+)/iu)?.[1] ?? "";
  const holidays = holidayDates(year);
  if (/\bmidsommar(?:afton)?\b/iu.test(closed)) addOverride(exceptions, group, holidays.midsommarafton, []);
  if (/\bmidsommardagen\b/iu.test(closed)) addOverride(exceptions, group, holidays.midsommardagen, []);
  const offSeason = today >= year + "-01-01" && today < from ? [year + "-01-01", addDays(from, -1)]
    : today > to && today <= year + "-12-31" ? [addDays(to, 1), year + "-12-31"] : undefined;
  const closure = offSeason && { from: offSeason[0], to: offSeason[1], text: "Stängt för säsongen", url: source.url };
  return { hours: [group], exceptions, closure };
}

function parseKlippanHours($, venue, source, today, holidayPage) {
  const groups = [
    { label: "Allmänt bad", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Varmvattenbassängen", kind: "swim", poolKind: "leisure" },
    { label: "Insläpp", kind: "entry" },
  ];
  const byDay = weekdays.map(day => {
    const panel = heading($, "^" + day + "$").parent();
    if (!panel.length) throw new Error("Missing Klippan hours for " + day);
    const rows = title => lines($, panel.find("p").filter((_, node) =>
      title.test(normal($(node).find("strong").first().text()))));
    const pool = rows(/^Bad(?: NY TID)?$/iu);
    const ordinary = pool.filter(row => /allmänt bad/iu.test(row)).flatMap(row => clockRanges(row) ?? []);
    const adults = pool.filter(row => /relaxkväll/iu.test(row)).flatMap(row => (clockRanges(row) ?? [])
      .map(window => ({ ...window, restricted: true, note: "18-årsgräns" })));
    const shallow = [...rows(/^Varmvattenbassängen$/iu), ...pool.filter(row => /varmvattenbassängen \d/iu.test(row))]
      .filter(row => /^\d{1,2}[.:]\d{2}/u.test(row))
      .flatMap(row => clockRanges(row)?.slice(0, 1) ?? [])
      .map(window => day === "måndag" && window.start >= 960 ? { ...window, restricted: true, note: "Relaxkväll och bebismys" } : window);
    const entry = rows(/^Reception(?:en)?$/iu).flatMap(row => clockRanges(row) ?? []);
    return [[...ordinary, ...adults], shallow, entry];
  });
  const hours = groups.map((group, index) => makeGroup(group, byDay.map(day => day[index]), source));
  const holidayPanel = heading($, "^Avvikande öppettider vid storhelger$").parent();
  const year = Number(today.slice(0, 4));
  const holidays = [];
  const exceptions = [];
  for (const row of lines($, holidayPanel.find("p"))) {
    const times = clockRanges(row);
    const name = gislavedHolidayName(row.split(/\s+(?=\d|stängt)/iu, 1)[0].toLowerCase().replace(/^trettondag jul$/u, "trettondagen")
      .replace(/^lillejulafton$/u, "dag före julafton"));
    if (!name || times === null) continue;
    if (!times.length) holidays.push({ name, kind: "closed" });
    else for (const candidate of [year, year + 1]) {
      const date = holidayDates(candidate)[name];
      if (date && date >= today) hours.forEach(group => addOverride(exceptions, group, date, times));
    }
  }

  if (holidayPage && venue.factsUrl) {
    for (const table of holidayPage("main table").toArray()) {
      if (!/Reception\/Badtid/iu.test(holidayPage(table).find("tr").first().text())) continue;
      for (const [label, period] of tableRows(holidayPage, table).slice(1)) {
        const date = osbyPublishedDate(label, today);
        const times = clockRanges(period ?? "");
        if (!date || date < today || date > addDays(today, 60) || times === null) continue;
        const day = weekdays.indexOf(label.split(/\s/u, 1)[0].toLowerCase());
        const lap = day === 0 ? times.flatMap(({ start, end }) => [
          { start, end: Math.min(end, 960) },
          { start: Math.max(start, 960), end, restricted: true, note: "Endast vuxna" },
        ].filter(window => window.start < window.end)) : times;
        addOverride(exceptions, hours[0], date, combineSwimWindows(lap));
        addOverride(exceptions, hours[1], date, times.length ? null : []);
        addOverride(exceptions, hours[2], date, combineSwimWindows(times));
      }
    }
  }
  return { hours, holidays, exceptions };
}

function parseLjungbyhedSummer($, _venue, source, today) {
  const title = heading($, "^Ljungbyheds friluftbads öppettider sommaren 20[0-9]{2}$");
  const year = Number(normal(title.text()).match(/20\d{2}$/u)?.[0]);
  if (!year) throw new Error("Unknown Ljungbyhed swimming season");
  const rows = title.parent().children("p").toArray();
  const text = normal($("main").text());
  const entryLead = Number(text.match(/Insläpp stänger (\d+) minuter/iu)?.[1]);
  const swimLead = Number(text.match(/Badtiden stänger (\d+) minuter/iu)?.[1]);
  if (!Number.isFinite(entryLead) || !Number.isFinite(swimLead)) throw new Error("Missing Ljungbyhed closing rules");
  const groups = [
    makeGroup({ label: "Allmänt bad", kind: "swim" }, emptyWeek(), source),
    makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source),
  ];
  const daily = new Map();
  for (const node of rows) {
    const [label, ...hours] = lines($, node);
    const week = label?.match(/^Veck(?:a|orna)\s+(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/iu);
    if (!week) continue;
    const intervals = parseWeek(hours.filter(row => weekdayStart.test(row)).map(row => row.replace(/\s+(?:[-–]\s*)?klockan\s*/iu, " ")));
    for (let count = Number(week[1]); count <= Number(week[2] ?? week[1]); count++) {
      const monday = isoWeekStart(year, count);
      intervals.forEach((value, day) => daily.set(addDays(monday, day), value ?? []));
    }
  }
  const dates = [...daily.keys()].sort();
  const first = dates.find(date => daily.get(date).length);
  const last = dates.findLast(date => daily.get(date).length);
  if (!first || !last) throw new Error("Missing weekly Ljungbyhed swimming hours");
  if (Number(today.slice(0, 4)) > year) return { hours: groups };
  const closure = today < first ? { from: today, to: addDays(first, -1) } : today > last
    ? { from: addDays(last, 1), to: year + "-12-31" } : undefined;
  const exceptions = dates.flatMap(date => groups.map((group, index) => ({
    from: date, to: date, label: group.label, kind: group.kind,
    intervals: daily.get(date).map(({ start, end }) => ({ start, end: end - (index ? entryLead : swimLead) }))
      .filter(window => window.start < window.end),
  })));
  return { hours: groups, exceptions, ...(closure && { closure: { ...closure, text: "Stängt för säsongen", url: source.url } }) };
}

function parseHoorSwim($, _venue, source, today) {
  const specs = [
    { heading: "^Simhallen$", label: "Simhallen", kind: "swim", poolKind: "lap", poolLength: 25 },
    { heading: "^Upplevelsedelen$", label: "Upplevelsedelen", kind: "swim", poolKind: "leisure" },
  ];
  const hours = specs.map(spec => {
    const rows = lines($, heading($, spec.heading).nextUntil("h2,h3,h4", "p,ul")).filter(line => weekdayStart.test(line));
    const week = parseWeek(rows).map(day => day?.map(interval => /årsgräns/iu.test(interval.note ?? "")
      ? { ...interval, restricted: true } : interval) ?? null);
    return makeGroup(spec, week, source);
  });
  const special = lines($, heading($, "^Avvikande öppettider$").nextUntil("h2,h3,h4", "p,ul"));
  const updated = normal($("main time").first().text()).replace(",", "");
  const published = dateOf(updated, today) ?? today;
  const exceptions = [];
  for (const line of special) {
    const date = dateOf(line, published);
    if (!date) continue;
    const intervals = clockRanges(line);
    if (!intervals) continue;
    const targets = /upplevelsedelen/iu.test(line) ? [hours[1]]
      : /simhall/iu.test(line) || intervals.length ? [hours[0]] : hours;
    for (const group of targets) addOverride(exceptions, group, date, intervals);
  }
  return { hours, exceptions };
}

function parseArildSummer($, venue, source, today) {
  const text = normal($("main").text());
  const regular = text.match(/ordinarie drift\s*[-–]\s*midsommar\s*[-–]\s*mitten av augusti\s*kl\s*([\d.:]+\s*[-–]\s*[\d.:]+)/iu)?.[1];
  const school = text.match(/under simskoleperioden\s*[-–]\s*de 3 första veckorna i juli\s*kl\s*([\d.:]+\s*[-–]\s*[\d.:]+)/iu)?.[1];
  if (!regular || !school || !clockRanges(regular)?.length || !clockRanges(school)?.length) {
    throw new Error("Missing Arild’s published summer swimming hours");
  }
  const time = value => value.replace(/\./g, ":").replace(/\s*[-–]\s*/u, "–").replace(/^\d:/u, "0$&");
  const visit = { ...venue.visit, notes: [
    `Ordinarie öppettider från midsommar till mitten av augusti är ${time(regular)}.`,
    `Under simskoleperioden de tre första veckorna i juli är bassängen öppen ${time(school)}.`,
    ...(venue.visit?.notes ?? []),
  ] };
  const year = Number(today.slice(0, 4));
  const outsideSeason = today < `${year}-06-01` ? { to: `${year}-05-31` }
    : today > `${year}-08-31` ? { from: `${year}-09-01`, to: `${year + 1}-05-31` } : undefined;
  return { visit, ...(outsideSeason && { closure: { ...outsideSeason, text: "Stängt för säsongen", url: source.url } }) };
}

function parseMolleSummer($, _venue, source, today) {
  const published = lines($, $("main li")).find(line => /^Bassängen som enbart är för barn/iu.test(line));
  const season = published?.match(/öppen alla dagar mellan klockan\s+(\d{1,2})\s*[-–]\s*(\d{1,2})\s+från den\s+(\d{1,2} \p{L}+)\s+(?:och|till)\s+(\d{1,2} \p{L}+)/iu);
  if (!season) throw new Error("Missing Solviken’s published summer swimming hours");
  const [, startHour, endHour, first, last] = season;
  const intervals = clockRanges(`${startHour}.00–${endHour}.00`);
  const year = Number(today.slice(0, 4));
  return publishedSummer([{ from: dateOf(first, today, year), to: dateOf(last, today, year), week: Array(7).fill(intervals) }],
    year, today, source);
}

function parseHoganasHours($, venue, source, today) {
  const table = $("main table").first();
  const specs = [
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Bad för alla", kind: "swim", poolKind: "leisure" },
    { label: "Rehab och bad med bebis", kind: "swim", poolKind: "leisure" },
  ];
  const weeks = specs.map(() => emptyWeek());
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    const schedule = [[], [], []];
    for (const line of lines($, cells.eq(1))) {
      const match = line.match(/^(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s+(.+)/u);
      if (!match) continue;
      const slot = clockRanges(match[1])[0];
      const label = match[2];
      if (/^(?:motionssim|lunchsim)/iu.test(label)) schedule[0].push(slot);
      if (/^bad för alla/iu.test(label)) schedule[1].push(slot);
      if (/^(?:rehab.bad|bad med bebis)/iu.test(label)) schedule[2].push({
        ...slot, restricted: true, note: /bebis/iu.test(label) ? "Rehab och bad med bebis" : "Rehab-bad",
      });
    }
    schedule.forEach((value, index) => { weeks[index][day] = combineSwimWindows(value); });
  }
  if (weeks.some(week => week.includes(null))) throw new Error("Incomplete Höganäs swimming timetable");
  const section = heading($, "^Avvikande öppettider$").parent();
  const list = pattern => section.children("p").filter((_, node) => pattern.test(normal($(node).text()))).first().next("ul").children("li");
  const upcoming = rows => lines($, rows).flatMap(row => {
    const label = row.replace(/(\d{1,2})-(\p{L}+)/u, "$1 $2");
    const publishedYear = label.match(/\((20\d{2})\)/u)?.[1];
    const date = publishedYear ? dateOf(label, today, Number(publishedYear)) : osbyPublishedDate(label, today);
    return date && date >= today ? [date] : [];
  });
  const closed = new Set(upcoming(list(/^Stängda dagar$/iu)));
  const pending = upcoming(list(/^Avvikande öppettider\s*\(Tiderna läggs ut/iu));
  const exceptions = [
    ...[...closed].map(date => ({ from: date, to: date, intervals: [] })),
    ...pending.filter(date => !closed.has(date)).map(date => ({ from: date, to: date, kind: "swim", unconfirmed: true })),
  ];
  const renovating = /under tiden som simhallen renoveras/iu.test(normal($("main").text()));
  const notices = renovating ? [{
    text: "Den äldre delen av simhallen renoveras. Hopptornsbassängen och multibassängen har öppet enligt det tillfälliga schemat.",
    url: venue.visit.links[0].url, ongoing: true,
  }] : [];
  return { hours: specs.map((spec, index) => makeGroup(spec, weeks[index], source)), exceptions, notices };
}

function parseBurlovsbadet($, _venue, source, today) {
  const swimWeek = emptyWeek();
  const entryWeek = emptyWeek();
  const [header, ...rows] = tableRows($, $("main table").first());
  if (header?.[0] !== "Dag" || header[1] !== "Öppettider") throw new Error("Unrecognized Burlövsbadet hours table");
  for (const [label, value] of rows) {
    const day = weekdays.indexOf(label.toLowerCase());
    const [opening, reception] = value?.split(/\breception(?:en)?\b/iu) ?? [];
    if (day < 0 || !opening) continue;
    swimWeek[day] = clockRanges(opening);
    entryWeek[day] = reception ? clockRanges(reception) : swimWeek[day];
  }
  if ([...swimWeek, ...entryWeek].some(day => day === null) || !swimWeek.some(day => day.length)) {
    throw new Error("Incomplete Burlövsbadet opening or reception hours");
  }
  const hours = [
    makeGroup({ label: "Bad", kind: "swim" }, swimWeek, source),
    makeGroup({ label: "Reception", kind: "entry" }, entryWeek, source),
  ];
  const exceptions = [];
  const limited = lines($, heading($, "^Begränsade öppettider$").nextUntil("h1,h2,h3,h4", "p,ul"));
  const holidaysLine = limited.findIndex(line => /^Röda helgdagar\b/iu.test(line));
  if (holidaysLine >= 0) {
    const intervals = clockRanges(limited.slice(holidaysLine, holidaysLine + 2).join(" "));
    if (!intervals) throw new Error("Unrecognized Burlövsbadet holiday hours");
    const year = Number(today.slice(0, 4));
    for (const holidayYear of [year, year + 1]) {
      const dates = holidayDates(holidayYear);
      for (const day of [...publicHolidays, "pingstdagen"]) {
        for (const group of hours) addOverride(exceptions, group, dates[day], intervals);
      }
    }
  }
  const published = $("main time[datetime]").first().attr("datetime")?.slice(0, 10) ?? today;
  for (const line of limited) {
    const date = dateOf(line, published);
    if (!date) continue;
    const intervals = clockRanges(line);
    if (!intervals) throw new Error("Unrecognized Burlövsbadet special hours: " + line);
    for (const group of hours) addOverride(exceptions, group, date, intervals);
  }
  return { hours, exceptions };
}

function osbyPublishedDate(row, today) {
  const match = row.match(/(måndag(?:en)?|tisdag(?:en)?|onsdag(?:en)?|torsdag(?:en)?|fredag(?:en)?|lördag(?:en)?|söndag(?:en)?)\s+(?:den\s+)?(\d{1,2}(?:\/\d{1,2}|\s+\p{L}+)(?:\s+20\d{2})?)/iu);
  if (!match) return;
  const weekday = weekdays.indexOf(match[1].toLowerCase().replace(/en$/u, ""));
  const year = Number(today.slice(0, 4));
  return [year - 1, year, year + 1]
    .map(candidate => dateOf(match[2], today, candidate))
    .filter(date => date && new Date(date).getUTCDay() === (weekday + 1) % 7)
    .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(today)) - Math.abs(Date.parse(b) - Date.parse(today)))[0];
}

function parseOsbySwimmingTabs($, _venue, source, today) {
  const panes = $("main .sv-tab-pane");
  const regular = panes.filter((_, pane) => /Detta är våra ordinarie öppettider/iu.test($(pane).text())).first();
  const ordinary = lines($, regular.find("p"));
  const admissionText = ordinary.find(row => /^Kassan\/insläpp\w*\s+stänger/iu.test(row));
  const lead = admissionText?.match(/(\d+)\s*timm/iu)?.[1];
  if (!lead) throw new Error("Unrecognized Osby admission cutoff");
  const groups = [
    { label: "Allmänbad", kind: "swim", poolKind: "leisure" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Insläpp", kind: "entry" },
  ];
  const byDay = Array.from({ length: 7 }, () => []);
  const weeklyEnd = ordinary.findIndex(row => /^stängt:/iu.test(row));
  let day = -1;
  for (const row of ordinary.slice(0, weeklyEnd < 0 ? undefined : weeklyEnd)) {
    const headingDay = weekdays.indexOf(row.toLowerCase());
    if (headingDay >= 0) day = headingDay;
    else if (day >= 0 && /^\d{1,2}[.:]\d{2}/u.test(row)) byDay[day].push(row);
  }
  if (byDay.filter(rows => rows.length).length < 3) throw new Error("Incomplete Osby swimming timetable");

  const windows = rows => {
    const leisure = [];
    const lap = [];
    for (const row of rows) {
      const startOfRow = row.match(/^\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2}/u)?.[0];
      const interval = clockRanges(startOfRow ?? "")?.[0];
      if (!interval) continue;
      const isLeisure = /allmänbad|extraöppet/iu.test(row);
      if (isLeisure) {
        leisure.push(interval);
        const blocked = clockRanges(row.match(/ingen motionsbana\s+(.+)/iu)?.[1] ?? "")?.[0];
        lap.push(...(blocked ? [
          { start: interval.start, end: Math.min(interval.end, blocked.start) },
          { start: Math.max(interval.start, blocked.end), end: interval.end },
        ].filter(slot => slot.start < slot.end) : [interval]));
      } else if (/morgonsim|motionssim|motion och rehab/iu.test(row)) {
        const note = row.match(/pensionärsbad\/motionssim|motion och rehab/iu)?.[0];
        lap.push({ ...interval, ...(note && { note }) });
      }
    }
    const gate = combineSwimWindows([...leisure, ...lap]).map(({ start, end }) => ({ start, end: end - Number(lead) * 60 }))
      .filter(interval => interval.start < interval.end);
    return [leisure, lap, gate];
  };

  const visits = byDay.map(windows);
  const summerEnd = osbyPublishedDate(ordinary.find(row => /^Sista öppet innan sommaren/iu.test(row)) ?? "", today);
  const hours = groups.map((group, index) => ({
    ...makeGroup(group, visits.map(day => day[index]), source),
    ...(summerEnd && { validTo: summerEnd }),
  }));
  const exceptions = [];
  if (weeklyEnd >= 0) {
    for (const row of ordinary.slice(weeklyEnd + 1).filter(row => /stängt/iu.test(row))) {
      const [start, end] = row.split(/\s+[-–]\s+/u);
      const from = osbyPublishedDate(start, today);
      const to = end ? osbyPublishedDate(end, today) : from;
      if (from && to && from <= to && to >= today && to <= addDays(from, 14)) exceptions.push({ from, to, intervals: [] });
    }
  }
  const lastWeekend = osbyPublishedDate(ordinary.find(row => /^Sista helgöppet/iu.test(row)) ?? "", today);
  for (let date = lastWeekend && addDays(lastWeekend, 1); date && summerEnd && date <= summerEnd && summerEnd <= addDays(lastWeekend, 100); date = addDays(date, 1)) {
    if (date >= today && [0, 6].includes(new Date(date).getUTCDay())) exceptions.push({ from: date, to: date, intervals: [] });
  }

  for (const pane of panes.not(regular).toArray()) {
    const dated = new Map();
    for (const row of lines($, $(pane).find("p"))) {
      const marker = row.match(/^(\p{L}+\s+\d{1,2}\/\d{1,2})(?:\s+20\d{2})?(?:\s+(STÄNGT))?$/iu);
      if (marker) {
        day = osbyPublishedDate(row, today);
        if (day && day >= today && day <= addDays(today, 125)) dated.set(day, { rows: [], closed: Boolean(marker[2]) });
      } else if (dated.has(day) && /^\d{1,2}[.:]\d{2}/u.test(row)) dated.get(day).rows.push(row);
    }
    for (const [date, schedule] of dated) {
      if (!schedule.closed && !schedule.rows.length) continue;
      windows(schedule.rows).forEach((intervals, index) => addOverride(exceptions, hours[index], date, intervals));
    }
  }
  for (const row of lines($, panes.not(regular).find("p"))) {
    const opening = row.match(/skjuta lite på öppningen.*från\s+(\d{1,2})[.:](\d{2})/iu);
    if (!opening) continue;
    const date = osbyPublishedDate(row, today);
    if (!date || date < today || exceptions.some(override => override.from <= date && date <= override.to)) continue;
    const index = (new Date(date).getUTCDay() + 6) % 7;
    const laterOpen = minutes(opening[1], opening[2]);
    for (const group of hours) {
      addOverride(exceptions, group, date, group.week[index].map(window => ({
        ...window, start: Math.max(window.start, laterOpen),
      })).filter(window => window.start < window.end));
    }
  }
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

function parseÖsterlenbadet($, _venue, source, today) {
  const table = $("main table").toArray().find(node => tableRows($, node)[0]?.[1]?.startsWith("25m"));
  if (!table) throw new Error("Missing Österlenbadet weekly timetable");
  const readRanges = row => clockRanges(row.replace(/‑/gu, "-"));
  const extraWeek = title => parseWeek(lines($, heading($, title).closest(".sv-text-portlet").next().find("p")))
    .map(intervals => intervals ?? []);
  const early = extraWeek("^Morgonsim$");
  const exclusive = extraWeek("^Motionssim$");
  const lapWeek = emptyWeek();
  const warmWeek = emptyWeek();
  const entryWeek = emptyWeek();
  for (const [label, lap, warm, reception] of tableRows($, table).slice(1)) {
    const weekday = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
    if (weekday < 0 || !lap || !warm || !reception) continue;
    const pool = readRanges(lap);
    const combo = readRanges(warm.replace(/\d{1,2}[.:]\d{2}\s*[-–‑]\s*\d{1,2}[.:]\d{2}\s*\(motionssim\)\s*,?/iu, ""));
    const desk = readRanges(reception);
    if (!pool || !combo || !desk) throw new Error("Unrecognized Österlenbadet timetable: " + label);
    lapWeek[weekday] = [...early[weekday], ...pool, ...exclusive[weekday]].sort((a, b) => a.start - b.start);
    warmWeek[weekday] = combo;
    entryWeek[weekday] = [...early[weekday], ...desk].map(interval => ({ ...interval, end: interval.end - 30 }))
      .filter(interval => interval.start < interval.end);
  }
  const hours = [
    makeGroup({ label: "25-metersbassäng", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
    makeGroup({ label: "Kombibassäng", kind: "swim", poolKind: "teaching", poolLength: 12.5 }, warmWeek, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source),
  ];
  const warmThrough = $("main").text().match(/kombibassängens tider gäller till och med v\.\s*(\d{1,2})/iu);
  const published = $("meta[name='DC.modified']").attr("content");
  if (warmThrough && /^20\d{2}-\d{2}-\d{2}$/u.test(published ?? "")) {
    const publishedYear = Number(published.slice(0, 4));
    hours[1].validTo = [publishedYear, publishedYear + 1].map(candidate => {
      const jan4 = candidate + "-01-04";
      const weekday = (new Date(jan4).getUTCDay() + 6) % 7;
      return addDays(jan4, Number(warmThrough[1]) * 7 - weekday - 1);
    }).find(date => date >= published);
  }
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const summer = { from: year + "-06-01", to: year + "-08-31" };
  const closure = month >= 6 && month <= 8 && { ...summer, text: "Stängt för sommaren", url: source.url };
  const exceptions = [year, year + 1].flatMap(candidate => {
    const season = [{ from: candidate + "-06-01", to: candidate + "-08-31", intervals: [] }];
    if (/stängt alla söndagar i maj/iu.test($("main").text())) {
      for (let date = candidate + "-05-01"; date <= candidate + "-05-31"; date = addDays(date, 1)) {
        if (new Date(date).getUTCDay() === 0) season.push({ from: date, to: date, intervals: [] });
      }
    }
    return season;
  });
  return { hours, exceptions, closure: closure || undefined };
}

function sjoboPublicationYear($) {
  return Number(normal($("main").text()).match(/senast uppdaterad:\s*\d{1,2}\s+\p{L}+\s+(20\d{2})/iu)?.[1]);
}

function sjoboTrim(intervals, offset) {
  return intervals.map(({ start, end }) => ({ start, end: end - offset })).filter(interval => interval.start < interval.end);
}

function sjoboOutdoorDates(line, today, year) {
  const match = line.match(/^(\d{1,2})(?:\s+(\p{L}+))?\s*[-–]\s*(\d{1,2})\s+(\p{L}+)/u);
  return match && [dateOf(match[1] + " " + (match[2] ?? match[4]), today, year), dateOf(match[3] + " " + match[4], today, year), match[0]];
}

function parseSjoboOutdoor($, venue, source, today, renovation) {
  if (renovation) {
    const section = heading(renovation, "^Friluftsbaden i Frenninge och Lövestad$");
    const text = normal(section.nextUntil("h2", "p").text());
    const reopening = text.match(/ska renoveras och vara klara att öppna inför säsongen (20\d{2})/iu)?.[1];
    if (reopening) return { closure: { text: "Stängt för renovering. Planerad öppning säsongen " + reopening + ".", url: venue.factsUrl } };
  }
  const title = heading($, "^Öppettider");
  const year = Number(normal(title.text()).match(/20\d{2}/u)?.[0] ?? sjoboPublicationYear($));
  const rows = lines($, title.nextUntil("h2", "p,ul"));
  const text = rows.join(" ");
  const admission = Number(text.match(/sista insläpp[^.]*?är (\d+) minuter/iu)?.[1]);
  const swimEnd = Number(text.match(/bassängerna stänger (\d+) minuter/iu)?.[1]);
  if (!year || !admission || !swimEnd) throw new Error("Missing Sjöbo outdoor season or entry cutoffs");
  const blocks = [];
  const exact = [];
  for (const raw of rows) {
    const line = raw.replace(/^\(|\)$/gu, "");
    if (weekdayStart.test(line)) {
      blocks.at(-1)?.rows.push(line.replace(/\s+,/gu, ","));
      continue;
    }
    const dates = sjoboOutdoorDates(line, today, year);
    if (dates?.[0] && dates[1] && dates[2] === line) {
      blocks.push({ from: dates[0], to: dates[1], rows: [] });
      continue;
    }
    const intervals = clockRanges(line);
    if (!intervals) continue;
    const week = line.match(/^v\.\s*(\d{1,2})\s+torsdag\s*[-–]\s*fredag/iu);
    const date = line.match(/^\d{1,2}\s+\p{L}+/u)?.[0];
    const start = week ? addDays(isoWeekStart(year, Number(week[1])), 3) : dates?.[0] ?? dateOf(date ?? "", today, year);
    const end = week ? addDays(start, 1) : dates?.[1] ?? start;
    if (start && end) exact.push({ from: start, to: end, intervals });
  }
  const schedule = blocks.map(({ from, to, rows }) => {
    const week = parseWeek(rows);
    if (!week.some(day => day?.length)) throw new Error("Missing weekly Sjöbo outdoor swim hours");
    return { from, to, week: week.map(day => day ?? []) };
  });
  const result = publishedSummer(schedule, year, today, source);
  if (!result.exceptions) return result;
  result.exceptions.push(...exact.map(override => ({ ...override, label: result.hours[0].label, kind: "swim" })));
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  result.hours.push(entry);
  result.exceptions = result.exceptions.flatMap(override => [
    { ...override, intervals: sjoboTrim(override.intervals, swimEnd) },
    { ...override, label: entry.label, kind: entry.kind, intervals: sjoboTrim(override.intervals, admission) },
  ]);
  return result;
}

function parseSjoboIndoor($, venue, source, today, winter) {
  const year = sjoboPublicationYear($);
  const title = heading($, "^Öppettider och aktiviteter");
  const weekNumber = Number(normal(title.text()).match(/vecka (\d{1,2})/iu)?.[1]);
  const lastDay = weekNumber && year ? addDays(isoWeekStart(year, weekNumber), 6) : undefined;
  const rows = tableRows($, title.nextUntil("h2", "table").first());
  if (!rows.length) throw new Error("Missing Sjöbo indoor public timetable");
  const specs = [
    { label: "Insläpp", kind: "entry", column: 1 },
    { label: "25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25, column: 2 },
    { label: "Multibassängen", kind: "swim", poolKind: "teaching", column: 3 },
    { label: "Barnpoolen", kind: "swim", poolKind: "leisure", column: 4 },
  ];
  const text = normal($("main").text());
  const admission = Number(text.match(/entrén till simanläggningen stänger (\d+) minuter/iu)?.[1]);
  const swimEnd = Number(text.match(/bassänger[^.]*?stänger (\d+) minuter innan/iu)?.[1]);
  if (!admission || !swimEnd) throw new Error("Missing Sjöbo indoor admission or pool cutoff");
  const hours = specs.map(spec => {
    const week = emptyWeek();
    for (const [label, ...cells] of rows.slice(1)) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0) continue;
      const clean = (cells[spec.column - 1] ?? "").split(/årskort/iu)[0]
        .replace(/(\d{1,2}[.:]\d{2})\.(?=\d{1,2}[.:]\d{2})/gu, "$1-");
      const ranges = clockRanges(clean);
      week[day] = ranges && (spec.kind === "entry" ? sjoboTrim(ranges, admission) : ranges);
    }
    return { ...makeGroup(spec, week, source), ...(lastDay && { validTo: lastDay }) };
  });
  const exceptions = [];
  for (const line of lines($, $("main p"))) {
    if (!/stäng[dt] för allmänheten/iu.test(line)) continue;
    const dates = sjoboOutdoorDates(line, today, year);
    if (!dates?.[0] || !dates[1]) continue;
    for (const group of hours) exceptions.push({ from: dates[0], to: dates[1], label: group.label, kind: group.kind, intervals: [] });
  }
  if (winter) {
    const winterYear = Number(normal(winter("title").text()).match(/20\d{2}/u)?.[0]);
    const winterTable = winter("main table").first();
    if (winterYear && winterTable.length) {
      const holidaySource = { ...source, url: venue.factsUrl };
      const holiday = makeGroup({ label: "Lovbad", kind: "swim" }, weekdays.map(() => []), holidaySource);
      hours.push(holiday);
      for (const row of winterTable.find("tr").toArray()) {
        for (const line of lines(winter, winter(row).children("td").eq(1))) {
          const label = line.match(/^(\d{1,2})\/(\d{1,2})/u);
          if (!label) continue;
          const date = dateOf(label[0], today, winterYear + Number(label[2] === "1"));
          const ranges = clockRanges(line);
          if (!date || !ranges) continue;
          addOverride(exceptions, holiday, date, sjoboTrim(ranges, swimEnd));
          for (const group of hours.slice(0, -1)) addOverride(exceptions, group, date,
            group.kind === "entry" ? sjoboTrim(ranges, admission) : []);
        }
      }
    }
  }
  const currentYear = Number(today.slice(0, 4));
  const summer = /säsongsstängt under juni, juli och augusti/iu.test(text) &&
    today >= currentYear + "-06-01" && today <= currentYear + "-08-31";
  const closure = summer ? { from: currentYear + "-06-01", to: currentYear + "-08-31", text: "Stängt för sommaren", url: source.url } : undefined;
  const holidays = /stängd nyårsafton, nyårsdag, julafton, juldagen/iu.test(text)
    ? ["nyårsafton", "nyårsdagen", "julafton", "juldagen"].map(name => ({ name, kind: "closed" })) : [];
  return { hours, exceptions, closure, holidays };
}

function parseSvedalaSummer($, _venue, source, today) {
  const title = heading($, "^Säsong 20[0-9]{2}$");
  const year = Number(normal(title.text()).match(/20\d{2}/u)?.[0]);
  if (!year) throw new Error("Missing Svedala outdoor season year");
  const blocks = [];
  const datedRows = [];
  for (const node of title.nextUntil("h2", "h3").toArray()) {
    const dates = normal($(node).text()).match(/^(\d{1,2}\s+[\p{L}]+)\s*[-–—]\s*(\d{1,2}\s+[\p{L}]+)$/u);
    const rows = lines($, $(node).nextUntil("h2,h3", "ul,ol"));
    if (dates) {
      const from = dateOf(dates[1], today, year);
      const to = dateOf(dates[2], today, year);
      const recurring = rows.filter(line => weekdayStart.test(line)).map(line => {
        const cleaned = line.replace(/\s+kl\.?(?=\s+\d)/iu, "");
        return /morgonsim/iu.test(line) ? cleaned.split(",")[0] + " (Morgonsim)" : cleaned;
      });
      const parsed = parseWeek(recurring);
      if (!parsed.some(day => day?.length) || recurring.some(line => !parseWeek([line]).some(day => day !== null))) {
        throw new Error("Incomplete Svedala outdoor schedule for " + $(node).text());
      }
      blocks.push({ from, to, week: parsed.map(day => day ?? []) });
    }
    datedRows.push(...rows.filter(line => /\b\d{1,2}\s+\p{L}+/u.test(line)));
  }
  const result = publishedSummer(blocks, year, today, source);
  if (!result.exceptions) return result;
  for (const line of datedRows) {
    const date = dateOf(line, today, year);
    if (!date || !blocks.some(({ from, to }) => date >= from && date <= to)) continue;
    const intervals = clockRanges(line.replace(/\.$/u, ""));
    if (!intervals) throw new Error("Unrecognized Svedala date override: " + line);
    addOverride(result.exceptions, result.hours[0], date, intervals);
  }
  return result;
}

function parseTomelillaOutdoor($, venue, source, today) {
  const title = $("main h3").filter((_, node) => normal($(node).text()) === venue.name).first();
  const section = title.closest(".sv-text-portlet");
  const schedule = section.next();
  const season = normal(schedule.find("h3").text()).match(/^Öppettider (\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})$/iu);
  const table = schedule.find("table").first();
  if (!season || !table.length) throw new Error("Missing Tomelilla outdoor timetable for " + venue.name);
  const [, first, last, published] = season;
  const year = Number(published);
  const from = dateOf(first, today, year);
  const to = dateOf(last, today, year);
  const closesPoolEarly = /bassängen stänger 30 minuter före/iu.test(schedule.text());
  const trim = row => closesPoolEarly && row
    ? row.map(interval => ({ ...interval, end: interval.end - 30 })).filter(interval => interval.start < interval.end) : row;
  const [header, ...rows] = tableRows($, table);
  const useMorning = header[2] === "Morgonsim";
  const week = parseWeek(rows.map(([label, range]) => label + " " + range)).map(trim);
  const morning = parseWeek(rows.map(([label, , range = ""]) => label + " " + range));
  const result = publishedSummer([{ from, to, week }], year, today, source);
  if (!result.exceptions) return result;
  const lap = useMorning ? makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, emptyWeek(), source) : undefined;
  if (lap) {
    result.hours[0].poolKind = "leisure";
    result.hours.push(lap);
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const weekday = (new Date(date).getUTCDay() + 6) % 7;
      addOverride(result.exceptions, lap, date, [...(morning[weekday] ?? []), ...week[weekday]]);
    }
  }
  for (const [label, time, early = ""] of rows) {
    for (const name of ["midsommarafton", "midsommardagen"]) {
      const date = holidayDates(year)[name];
      if (!label.toLowerCase().includes(name) || date < from || date > to) continue;
      const intervals = trim(clockRanges(time));
      addOverride(result.exceptions, result.hours[0], date, intervals);
      if (lap && intervals) addOverride(result.exceptions, lap, date, [...(clockRanges(early) ?? []), ...intervals]);
    }
  }
  return result;
}

function parseSunnePark($, venue, source, today, townPage) {
  const [leisure, lap] = venue.groups;
  const published = heading($, "^Våra öppettider och priser (20\\d{2})$").text();
  const year = Number(published.match(/20\d{2}/u)?.[0]);
  if (!year) throw new Error("Missing Sunne Sommarland season year");
  const hours = [];
  const exceptions = [];
  for (const row of lines($, $("strong"))) {
    const period = row.match(/^(\d{1,2})(?:\s+(\p{L}+))?\s*[-–]\s*(\d{1,2})\s+(\p{L}+)\s+kl\.?\s*(.+)$/iu);
    if (period) {
      const [, firstDay, firstMonth, lastDay, lastMonth, time] = period;
      const validFrom = dateOf(firstDay + " " + (firstMonth ?? lastMonth), today, year);
      const validTo = dateOf(lastDay + " " + lastMonth, today, year);
      const intervals = clockRanges(time);
      if (!validFrom || !validTo || validFrom > validTo || !intervals?.length) throw new Error("Invalid Sunne Sommarland season");
      hours.push({ ...makeGroup(leisure, weekdays.map(() => intervals), source), validFrom, validTo });
    }
    if (/^\d{1,2}\s+\p{L}+\s*:\s*stängt$/iu.test(row)) addOverride(exceptions, leisure, dateOf(row, today, year), []);
  }
  if (!hours.length) throw new Error("Missing Sunne Sommarland water park hours");
  if (townPage) {
    const rows = lines(townPage, townPage("body p"));
    const season = rows.map(row => row.match(/Datum för säsongen (20\d{2}):\s*vecka\s*(\d{1,2})\s*[-–]\s*(\d{1,2})/iu)).find(Boolean);
    if (season) {
      const [, lapYear, firstWeek, lastWeek] = season.map(Number);
      const validFrom = isoWeekStart(lapYear, firstWeek);
      const validTo = addDays(isoWeekStart(lapYear, lastWeek), 6);
      const lapRows = rows.filter(row => /^(?:Morgon|Kvälls)sim:/iu.test(row))
        .map(row => row.replace(/^(?:Morgon|Kvälls)sim:\s*/iu, "").replace(/\s+klockan/iu, ""));
      if (validFrom && validTo >= today && lapRows.length) {
        const normalWeek = parseWeek(lapRows).map(day => day ?? []);
        if (normalWeek.some(day => day.length)) hours.push({
          ...makeGroup(lap, normalWeek, { ...source, url: venue.factsUrl }), validFrom, validTo,
        });
      }
    }
  }
  const from = hours.map(group => group.validFrom).sort()[0];
  const to = hours.map(group => group.validTo).sort().at(-1);
  const offSeason = today < from ? [today, addDays(from, -1)]
    : today > to && today <= year + "-12-31" ? [addDays(to, 1), year + "-12-31"] : undefined;
  const closure = offSeason && { from: offSeason[0], to: offSeason[1], text: "Stängt för säsongen", url: source.url };
  return { hours, exceptions, closure };
}

function parseVannasbadet($, _venue, source, today) {
  const title = $("p,h2,h3").filter((_, node) => /^öppettider 20\d{2}$/iu.test(normal($(node).text()))).first();
  const year = Number(title.text().match(/20\d{2}/u)?.[0]);
  if (!year) throw new Error("Missing Vännäsbadet season year");
  const section = title.parent();
  const lapTitle = section.find("h3,h4,h5,h6").filter((_, node) => /^motionssim$/iu.test(normal($(node).text()))).first();
  const definitions = [
    { rows: title.nextUntil("h3,h4,h5,h6"), label: "Allmänt bad", kind: "swim" },
    { rows: lapTitle.nextUntil("h3,h4,h5,h6"), label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 50 },
  ];
  const holidays = holidayDates(year);
  const exceptions = [];
  const openDates = [];
  const hours = [];
  for (const spec of definitions) {
    const group = makeGroup(spec, emptyWeek(), source);
    const blocks = spec.rows.filter((_, node) => /^vecka \d{1,2}(?:\s*[-–]\s*\d{1,2})?$/iu.test(normal($(node).text())));
    if (!blocks.length && spec.poolKind) continue;
    if (!blocks.length) throw new Error("Missing Vännäsbadet public swimming weeks");
    hours.push(group);
    let previousEnd = "";
    blocks.each((_, node) => {
      const [, first, last] = normal($(node).text()).match(/^vecka (\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/iu);
      const from = isoWeekStart(year, Number(first));
      const to = addDays(isoWeekStart(year, Number(last ?? first)), 6);
      if (Number(first) < 1 || Number(last ?? first) > 53 || from > to) throw new Error("Invalid Vännäsbadet swimming week");
      if (!spec.poolKind && from <= previousEnd) throw new Error("Overlapping Vännäsbadet public swimming weeks");
      previousEnd = to;
      const rows = lines($, $(node).next()).map(row => row.replace(/^vardag(?:ar)?\b/iu, "Måndag – fredag").replace(/^helg(?:er)?\b/iu, "Lördag – söndag"));
      const week = parseWeek(rows);
      const overrides = new Map(rows.flatMap(row => {
        const labels = row.split(":")[0].toLowerCase().split(/\s*(?:&|\boch\b)\s*/u);
        return labels.filter(name => holidays[name]).map(name => [holidays[name], clockRanges(row)]);
      }));
      if (!week.some(day => day?.length) && !overrides.size) throw new Error("Missing Vännäsbadet weekly times");
      for (let date = from; date <= to; date = addDays(date, 1)) {
        const day = (new Date(date).getUTCDay() + 6) % 7;
        const windows = overrides.get(date) ?? week[day];
        if (windows === null) continue;
        if (!spec.poolKind || windows.length) addOverride(exceptions, group, date, windows);
        if (!spec.poolKind && windows.length) openDates.push(date);
      }
    });
  }
  if (!openDates.length) throw new Error("Missing Vännäsbadet public swimming days");
  if (Number(today.slice(0, 4)) > year) return { hours };
  const last = openDates.at(-1);
  if (today < openDates[0] || today > last) {
    const dates = today < openDates[0] ? { to: addDays(openDates[0], -1) } : { from: addDays(last, 1), to: year + "-12-31" };
    return { hours, exceptions, closure: { ...dates, text: "Stängt för säsongen", url: source.url } };
  }
  return { hours, exceptions };
}

function parseTosselillaSeason($, _venue, source, today) {
  const rows = $("p").toArray().map(node => lines($, node).join(" "));
  const premiere = rows.map(row => row.match(/^Premiärhelg på Tosselilla\s*(\d{1,2})\s*[-–]\s*\d{1,2} (\p{L}+) (20\d{2})$/iu)).find(Boolean);
  const peak = rows.map(row => row.match(/^Högsäsong\s*\d{1,2} \p{L}+\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})$/iu)).find(Boolean);
  if (!premiere || !peak || premiere[3] !== peak[2]) throw new Error("Missing Tosselilla season bounds");
  const year = Number(peak[2]);
  const from = dateOf(premiere[1] + " " + premiere[2], today, year);
  const to = dateOf(peak[1], today, year);
  if (!from || !to || from > to) throw new Error("Invalid Tosselilla season bounds");
  const offSeason = today < from ? [today, addDays(from, -1)]
    : today > to && today <= year + "-12-31" ? [addDays(to, 1), year + "-12-31"] : undefined;
  const closure = offSeason && { from: offSeason[0], to: offSeason[1], text: "Stängt för säsongen", url: source.url };
  return { hours: [makeGroup({ label: "Vattenlandet", kind: "swim", poolKind: "leisure" }, emptyWeek(), source)], closure };
}

function badrikeWarmPoolHours($, source) {
  const opening = $("main .sv-text-portlet-content p")
    .filter((_, node) => lines($, node)[0] === "Öppettider").first().parent();
  const blocks = opening.children("p").toArray().map(node =>
    lines($, node).filter(line => line !== "Öppettider"));
  return ["Märlan", "Vassen"].flatMap(label => {
    const matches = blocks.filter(([name]) => name === label);
    if (matches.length !== 1) return [];
    const timetable = matches[0].slice(1);
    const week = parseWeek(timetable);
    if (!week.some(day => day?.length) || timetable.some(row => {
      const match = row.match(weekdayStart);
      return !match || !week[weekdays.indexOf(match[0].toLowerCase())];
    })) return [];
    return [makeGroup({ label, kind: "swim", poolKind: "teaching" }, week.map(day => day ?? []), source)];
  });
}

function applyBadrikeWarmPoolHours(venue, page, timetable, prior, checkedAt) {
  const source = { url: venue.hoursCalendarUrl, checkedAt };
  const supplemental = page ? badrikeWarmPoolHours(page, source)
    : prior?.hours.filter(group => group.source.url === source.url) ?? [];
  const wholeBuilding = timetable.exceptions.filter(override => override.label === "Motionssim");
  for (const group of supplemental) {
    timetable.hours.push(group);
    for (const { from, intervals } of wholeBuilding) {
      addOverride(timetable.exceptions, group, from, poolHoursWithin(group.week[weekday(from)] ?? [], intervals));
    }
  }
}

function parseKristianstadBadrike($, _venue, source, today) {
  const readWeek = title => parseWeek(lines($, heading($, title).next("p")).map(line => line.replace(/\s+kl\.\s*/iu, " ")));
  const lapWeek = readWeek("^Motionssim$");
  const familyWeek = readWeek("^Vattenlandet$");
  const receptionWeek = readWeek("^Receptionen$");
  const admissionWeek = lapWeek.map((day, index) => {
    const opening = day?.[0]?.start;
    const closing = receptionWeek[index]?.at(-1)?.end;
    if (opening === undefined || closing === undefined || opening >= closing) return null;
    return [{ start: opening, end: closing }];
  });
  const hours = [
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source),
    makeGroup({ label: "Vattenlandet", kind: "swim", poolKind: "leisure" }, familyWeek, source),
    makeGroup({ label: "Insläpp", kind: "entry" }, admissionWeek, source),
  ];
  const holidayRows = lines($, heading($, "^Avvikande öppettider$").nextUntil("h2", "p"));
  const moving = [
    [/^skärtorsdagen/iu, "skärtorsdag"], [/^långfredagen/iu, "långfredagen"],
    [/^påskafton/iu, "påskafton"], [/^påskdagen/iu, "påskdagen"], [/^annandag påsk/iu, "annandag påsk"],
    [/^kristi himmelfärdsdag/iu, "kristi himmelsfärd"],
    [/^midsommarafton/iu, "midsommarafton"], [/^midsommardagen/iu, "midsommardagen"],
  ];
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  for (const candidate of [year, year + 1]) {
    const dates = holidayDates(candidate);
    for (const row of holidayRows) {
      const fixed = row.match(/^\d{1,2} \p{L}+/u)?.[0];
      const named = moving.find(([pattern]) => pattern.test(row))?.[1];
      const date = fixed ? dateOf(fixed, today, candidate) : dates[named];
      if (!date) continue;
      const intervals = clockRanges(row);
      if (!intervals) throw new Error("Unrecognized Badriket holiday hours: " + row);
      for (const group of hours) addOverride(exceptions, group, date, intervals);
    }
  }
  if (!exceptions.length) throw new Error("No Badriket holiday hours found");
  return { hours, exceptions };
}

function parseKristianstadOutdoor($, venue, source, today) {
  const title = heading($, "^Öppettider(?: 20\\d{2})?$");
  if (!title.length) throw new Error("No outdoor opening hours found");
  const rows = lines($, title.nextUntil("h2,h3", "p"));
  const year = Number(normal(title.text()).match(/20\d{2}/u)?.[0] ??
    $("meta[name='DC.modified']").attr("content")?.slice(0, 4));
  if (!Number.isInteger(year) || year < 2000) throw new Error("Outdoor schedule has no publication year");
  const season = rows.map(row => row.match(/(\d{1,2} \p{L}+)\s*(?:till|[-–—])\s*(\d{1,2} \p{L}+)/iu)).find(Boolean);
  const last = season?.[2] ?? rows.map(row => row.match(/\bstänger (\d{1,2} \p{L}+)/iu)?.[1]).find(Boolean);
  const first = season?.[1] ?? venue.seasonStart?.[year];
  if (!first && last && venue.seasonStart) {
    return { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)] };
  }
  const table = title.nextUntil("h2,h3", "table").first();
  const wholeHours = value => value.replace(/\.$/u, "")
    .replace(/(?<![\d.:])(\d{1,2})\s*([-–—])\s*(\d{1,2})(?![\d.:])/gu, "$1.00$2$3.00");
  const daily = rows.find(row => /måndag\s*[-–—]\s*söndag/iu.test(row)) ??
    rows.find(row => row.match(/\p{L}\s+\d{1,2}[.:]\d{2}\s*[-–—]/u));
  const week = table.length
    ? parseWeek(tableRows($, table).map(([label, range]) => label + " " + (range ?? "")))
    : Array(7).fill(clockRanges(wholeHours(daily ?? "")));
  const blocks = [];
  const openingDay = rows.map(row => row.match(/(?<!\p{L})öppnar (\d{1,2} \p{L}+) .*?öppet (.+)$/iu)).find(Boolean);
  if (openingDay) {
    const date = dateOf(openingDay[1], today, year);
    blocks.push({ from: date, to: date, week: Array(7).fill(clockRanges(wholeHours(openingDay[2]))) });
  }
  blocks.push({ from: dateOf(first ?? "", today, year), to: dateOf(last ?? "", today, year), week });
  const result = publishedSummer(blocks, year, today, source);
  if (!result.exceptions) return result;
  const holidays = holidayDates(year);
  for (const name of ["midsommarafton", "midsommardagen"]) {
    if (rows.some(row => /stäng(?:t|da?)/iu.test(row) && row.toLowerCase().includes(name))) {
      addOverride(result.exceptions, result.hours[0], holidays[name], []);
    }
  }
  const otherClosures = lines($, $("main p")).map(row => row.match(/(?<!\p{L})är stäng[dt] den (\d{1,2} \p{L}+)/iu)).filter(Boolean);
  for (const [, date] of otherClosures) addOverride(result.exceptions, result.hours[0], dateOf(date, today, year), []);
  return result;
}

function parseSavsjoHours($, venue, source, today, babyPage) {
  const tables = $("main table");
  const titleOf = table => normal($(table).closest(".sv-text-portlet").prev().text());
  const timetable = tables.filter((_, table) => /^Ordinarie öppettider$/iu.test(titleOf(table))).first();
  const rows = table => $(table).find("tr").toArray().map(row => {
    const cells = $(row).children("th,td");
    const label = normal(cells.eq(0).text());
    const datedSessions = lines($, cells.eq(1)).map(text => ({ text, windows: clockRanges(text.replace(/\.$/u, "")) }))
      .filter(({ windows }) => windows !== null);
    const sessions = datedSessions.length ? datedSessions.flatMap(({ text, windows }) =>
      windows.map(window => ({
        ...window,
        lapOnly: /endast motionssim/iu.test(text),
        relaxOnly: /relax|bokning krävs/iu.test(text),
      }))) : null;
    return { label, sessions };
  });
  const ranges = (sessions, area) => sessions.filter(session => {
    if (area === "relax") return session.relaxOnly;
    return !session.relaxOnly && (area === "lap" || !session.lapOnly);
  }).map(({ start, end }) => area === "relax"
    ? { start, end, restricted: true, note: "18-årsgräns. Bokning krävs." } : { start, end });
  const week = emptyWeek();
  for (const { label, sessions } of rows(timetable)) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day >= 0) week[day] = sessions;
  }
  if (week.some(value => value === null)) throw new Error("Missing Sävsjö public swimming timetable");
  const groups = [
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25, area: "lap" },
    { label: "Äventyrsbad", kind: "swim", poolKind: "leisure", area: "adventure" },
    { label: "Relax", kind: "swim", area: "relax" },
  ];
  const hours = groups.map(spec => makeGroup(spec, week.map(sessions => ranges(sessions, spec.area)), source));
  const babyText = babyPage ? lines(babyPage, babyPage("main p")) : [];
  const babyTime = babyPage && heading(babyPage, "^Babybad$").length && tableRows(babyPage, babyPage("main table"))
    .find(([label]) => label === "Tid")?.[1]?.match(/^Lördagar klockan (\d{1,2}[.:]\d{2}) till (\d{1,2}[.:]\d{2})\.$/iu);
  const babyEntry = babyText.map(line => line.match(/^Insläpp till babybadet är från klockan (\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})\b/iu)).find(Boolean);
  const dropIn = babyText.some(line => /^Babybad på lördagar är en drop-in-grupp\./iu.test(line));
  let baby;
  if (babyTime && babyEntry && dropIn) {
    const [start, end] = babyTime.slice(1).map(time => minutes(...time.split(/[.:]/u)));
    const [entryStart, entryEnd] = babyEntry.slice(1).map(time => minutes(...time.split(/[.:]/u)));
    if (start <= entryStart && entryStart < entryEnd && entryEnd <= end && end <= 1440) {
      const babyWeek = week.map(() => []);
      const entryTime = babyEntry.slice(1).map(time => time.padStart(5, "0").replace(":", ".")).join("–");
      babyWeek[5] = [{ start, end, restricted: true, note: `Drop-in för bebisar. Insläpp ${entryTime}.` }];
      baby = makeGroup({ label: "Babybad", kind: "swim" }, babyWeek,
        { url: venue.hoursCalendarUrl, checkedAt: source.checkedAt });
      if (/Din baby ska vara minst cirka 12 veckor gammal, frisk och väga över fyra kilo\. Naveln ska vara läkt\. Ni är välkomna till att barnet har blivit 18 månader\./iu.test(babyText.join(" "))) {
        baby.notes.push("Babybad för barn från cirka 12 veckor upp till 18 månader. Barnet ska vara friskt, väga över fyra kilo och ha läkt navel.");
      }
      if (babyText.some(line => /maj till sommaruppehållet finns ingen babysimsinstruktör på plats/iu.test(line))) {
        baby.notes.push("Från maj fram till sommaruppehållet finns ingen instruktör på plats. Datum för sommaruppehållet anges inte här.");
      }
    }
  }
  const exceptions = [];
  for (const table of tables.not(timetable).toArray()) {
    const title = titleOf(table);
    if (!/^Öppettider\b/iu.test(title)) continue;
    const years = [...title.matchAll(/20\d{2}/gu)].map(match => Number(match[0]));
    for (const { label, sessions } of rows(table)) {
      const day = label.match(weekdayStart)?.[0]?.toLowerCase();
      if (!day) continue;
      const date = (years.length ? years : [undefined]).map(year => dateOf(label, today, year))
        .find(value => value && (new Date(value).getUTCDay() + 6) % 7 === weekdays.indexOf(day));
      if (!date) continue;
      if (!sessions) throw new Error("Unrecognized Sävsjö opening hours on " + date);
      for (const [index, group] of hours.entries()) addOverride(exceptions, group, date, ranges(sessions, groups[index].area));
      if (baby && day === "lördag") {
        if (!sessions.length) addOverride(exceptions, baby, date, []);
        else exceptions.push({ from: date, to: date, label: baby.label, kind: baby.kind, unconfirmed: true });
      }
    }
  }
  return { hours: baby ? [...hours, baby] : hours, exceptions };
}

function parsePublicPoolTables($, venue, source, today) {
  const exceptions = [];
  const notices = [];
  const pageDate = $("#content-footer .last-updated time[datetime]").first().attr("datetime");
  const referenceDate = /^\d{4}-\d{2}-\d{2}$/u.test(pageDate) && Number.isFinite(Date.parse(pageDate)) ? pageDate : today;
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
      if (holidayHours) addOverride(exceptions, group, dateOf(holidayHours[1], referenceDate), clockRanges(holidayHours[2]));
      const closure = note.match(/\b(\d{1,2})\s*[-–]\s*(\d{1,2}) (\p{L}+) är bassängen stängd\b[^.]*\.?/iu);
      if (closure) {
        const from = dateOf(closure[1] + " " + closure[3], referenceDate);
        const to = dateOf(closure[2] + " " + closure[3], referenceDate);
        if (from && to && from <= to) {
          exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: [] });
          if (to >= today) {
            const text = closure[0].replace(/\bbassängen\b/iu, group.label.toLocaleLowerCase("sv-SE"));
            notices.push({ from, to, text, url: source.url });
          }
        }
      }
    }
    if (!rows) throw new Error("Empty public pool timetable for " + spec.label);
    return group;
  });
  for (const text of lines($, $("main p.warning"))) {
    const change = text.match(/^Observera att 50-metersbassängen är stängd från \d{1,2}[.:]\d{2} den (\d{1,2} \p{L}+(?: 20\d{2})?)\b/iu);
    if (!change) continue;
    const date = dateOf(change[1], referenceDate);
    if (date && date >= today) notices.push({ from: date, to: date, text, url: source.url });
  }
  return { hours, holidays: publicPoolHolidays($, today), exceptions, notices };
}

function publicPoolHolidays($, today) {
  const section = heading($, "^Avvikande öppettider under helger och röda dagar$").nextUntil("h2");
  const titles = section.filter("h3,h4").add(section.find("h3,h4"));
  const closed = titles.filter((_, node) => /^Stängda dagar$/iu.test(normal($(node).text()))).first();
  const open = titles.filter((_, node) => /^Öppet\s+(?:till\s+)?\d/iu.test(normal($(node).text()))).first();
  if (!closed.length || !open.length) throw new Error("Public pool holiday timetable missing");

  const text = normal(open.text());
  const closingTime = text.match(/^Öppet till (\d{1,2})[.:](\d{2})$/iu);
  const window = text.match(/^Öppet (\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2})$/iu);
  const range = window && clockRanges(window[1])?.[0];
  const end = closingTime ? minutes(closingTime[1], closingTime[2]) : range?.end;
  if (!(end > 0 && end <= 1440)) throw new Error("Invalid public pool holiday hours: " + text);

  const calendar = holidayDates(Number(today.slice(0, 4)));
  const names = header => {
    const days = header.next("ul").children("li").toArray().map(node =>
      normal($(node).text()).toLowerCase().replace(/\.$/u, "").replace(/^kristi himmelsfärdsdag$/u, "kristi himmelsfärd"));
    if (!days.length || days.some(name => !Object.hasOwn(calendar, name))) {
      throw new Error("Missing or unrecognized public pool holiday dates");
    }
    return days;
  };
  return [
    ...names(closed).map(name => ({ name, kind: "closed" })),
    ...names(open).map(name => ({ name, kind: "cap", end, ...(range && { start: range.start }) })),
  ];
}

function parseTranasHours($, venue, source, today) {
  const regular = heading($, "^Ordinarie öppettider$").nextUntil("h2");
  const tableFor = (region, spec) => region.filter("details").filter((_, node) =>
    new RegExp(spec.heading, "iu").test(normal($(node).children("summary").text()))).find("table").first();
  const intervals = (text, spec) => {
    const times = text.replace(/(?<![\d.:])(\d{1,2})\s*[-–]\s*(\d{1,2})(?![\d.:])/gu, "$1.00–$2.00");
    const note = /hinderbana/iu.test(text) ? "Hinderbana" : text.includes("*") ? "Halv eller delad bassäng" : undefined;
    return (clockRanges(times) ?? []).map(window => ({
      ...window, ...(note && { note }), ...(spec.restricted && { restricted: true }),
    }));
  };
  const readRows = table => $(table).find("tr").toArray().slice(1).map(row =>
    $(row).children("td,th").toArray().map(cell => lines($, cell)));
  const hours = venue.groups.map(spec => {
    const table = tableFor(regular, spec);
    if (!table.length) throw new Error("Missing Tranås swimming hours for " + spec.label);
    const week = weekdays.map(() => []);
    for (const [label, times] of readRows(table)) {
      const day = weekdays.indexOf(label.join(" ").toLowerCase());
      if (day >= 0) week[day] = times.flatMap(text => intervals(text, spec));
    }
    return makeGroup(spec, week, source);
  });
  const exceptions = [];
  const deviations = $("main h2").filter((_, node) => /^Öppettider\s+(?:jullov|sportlov|påsklov|höstlov)/iu.test(normal($(node).text())));
  for (const node of deviations.toArray()) {
    const region = $(node).nextUntil("h2");
    const dates = normal(region.filter("p").text()).match(/perioden\s+(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})/iu);
    if (!dates) throw new Error("Missing Tranås holiday timetable dates");
    const season = normal($(node).text()).match(/\b(?:20)?(\d{2})(?:\/(?:20)?(\d{2}))?$/u);
    const year = season ? 2000 + Number(season[1]) : Number(today.slice(0, 4));
    const from = dateOf(dates[1], today, year);
    const to = dateOf(dates[2], today, season?.[2] ? 2000 + Number(season[2]) : year);
    if (!from || !to || from > to || Date.parse(to) - Date.parse(from) > 31 * 86400000) {
      throw new Error("Invalid Tranås holiday timetable period");
    }
    for (const [index, group] of hours.entries()) {
      const spec = venue.groups[index];
      const windows = new Map();
      for (const [, publishedDate, times] of readRows(tableFor(region, spec))) {
        const key = [Number(from.slice(0, 4)), Number(to.slice(0, 4))]
          .map(value => dateOf(publishedDate.join(" "), today, value)).find(date => date && date >= from && date <= to);
        if (key) windows.set(key, times.flatMap(text => intervals(text, spec)));
      }
      for (let date = from; date <= to; date = addDays(date, 1)) addOverride(exceptions, group, date, windows.get(date) ?? []);
    }
  }
  return { hours, exceptions };
}

function parseVarnamoIndoor($, venue, source, today) {
  const tables = $("table").toArray();
  const captions = tables.map(table => normal($(table).children("caption").text()).toLowerCase());
  const hours = venue.groups.map(spec => {
    const week = emptyWeek();
    for (const [index, caption] of captions.entries()) {
      if (!caption.includes(spec.heading.toLowerCase())) continue;
      const label = caption.match(/,\s*(\p{L}+)\.?$/u)?.[1];
      const day = weekdays.indexOf(label?.replace(/ar$/u, ""));
      if (day < 0) continue;
      week[day] = tableRows($, tables[index]).flatMap(([time, note = ""]) =>
        (clockRanges(time) ?? []).map(window => ({
          ...window, ...(note && { note }),
          ...(/medlemstid|endast|från \d+ år/iu.test(note) && { restricted: true }),
        })));
    }
    return makeGroup(spec, week, source);
  });
  const receptionWeek = emptyWeek();
  for (const item of $("h3").filter((_, node) => /^Receptionen$/iu.test(normal($(node).text()))).toArray()) {
    const outer = $(item).closest(".sv-decoration-content").parent();
    const label = normal(outer.prev(".vmo-accordion").text()).match(/^Öppettider\s+(\p{L}+)$/iu)?.[1];
    const day = weekdays.indexOf(label?.toLowerCase().replace(/ar$/u, ""));
    if (day < 0) continue;
    receptionWeek[day] = clockRanges(normal($(item).next("p").text()).replace(/\.$/u, ""));
  }
  const admission = makeGroup({ label: "Insläpp", kind: "entry" }, receptionWeek, source);
  hours.push(admission);

  const changes = tables.find((_, index) => captions[index] === "ändrade öppettider");
  if (!changes) throw new Error("Missing Värnamo exception schedule");
  const changedRows = tableRows($, changes);
  const currentYear = Number(today.slice(0, 4));
  const yearMarkers = [
    [/kristi himmelsfärd/iu, "kristi himmelsfärd"],
    [/midsommar-?afton/iu, "midsommarafton"],
  ];
  const years = [currentYear, currentYear + 1, currentYear - 1];
  const year = years.find(candidate => yearMarkers.some(([pattern, holiday]) =>
    changedRows.some(([label]) => pattern.test(label) && dateOf(label, today, candidate) === holidayDates(candidate)[holiday])))
    ?? currentYear;
  const exceptions = [];
  const notices = [];
  for (const [label, text] of changedRows) {
    const dates = [...label.matchAll(/\d{1,2}\s+\p{L}+(?:\s+20\d{2})?/gu)].map(match => dateOf(match[0], today, year)).filter(Boolean);
    const from = dates[0], to = dates.at(-1);
    if (!from || !to || from > to) continue;
    const closed = /\bsimhallen\b[^.]{0,80}\bstäng(?:d|da|t)\b/iu.test(text);
    const restricted = /^Tjejtid i simhall/iu.test(text);
    const early = /\bstänger kl\./iu.test(text);
    const last = text.match(/receptionen (?:är öppen|stänger) kl\.\s*(\d{1,2}[.:]\d{2}(?:\s*[-–]\s*\d{1,2}[.:]\d{2})?)/iu)?.[1];
    const swim = text.match(/simhallen(?: och bastun)? (?:är öpp(?:na|en)|stänger) kl\.\s*(\d{1,2}[.:]\d{2}(?:\s*[-–]\s*\d{1,2}[.:]\d{2})?)/iu)?.[1];
    for (const group of hours) {
      if (closed) {
        exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: [] });
      } else if (restricted) {
        const windows = clockRanges(text.replace(/\.$/u, ""))?.map(window => ({ ...window, note: "Tjejtid", restricted: true }));
        if (windows?.length) exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: windows });
      } else {
        const published = group === admission ? last : swim;
        if (!published) continue;
        const match = published.match(/^(\d{1,2})[.:](\d{2})/u);
        const windows = clockRanges(published.replace(/\.$/u, ""));
        if (early && match) exceptions.push({ from, to, label: group.label, kind: group.kind, cap: minutes(match[1], match[2]) });
        else if (windows?.length) exceptions.push({ from, to, label: group.label, kind: group.kind, intervals: windows });
      }
    }
    notices.push({ from, to, text, url: source.url });
  }
  for (const text of lines($, $("h2 + p"))) {
    const event = text.match(/^Simhallen och bastun är stängda (\p{L}+) (\d{1,2} \p{L}+(?: 20\d{2})?) på grund av simtävling\b/iu);
    if (!event) continue;
    const date = dateOf(event[2], today);
    if (!date || date < today || weekdays[weekday(date)] !== event[1].toLowerCase()) continue;
    for (const group of hours.filter(group => group.kind === "swim")) addOverride(exceptions, group, date, []);
    notices.push({ from: date, to: date, text, url: source.url });
  }
  return { hours, exceptions, notices };
}

function varnamoNotices(venue, html, today) {
  const $ = load(html);
  if (!$("h1").toArray().some(node => normal($(node).text()) === "Driftmeddelanden")) {
    throw new Error("Missing Värnamo swim disruption list");
  }
  const exceptions = [];
  const notices = [];
  for (const node of $("h2 a").toArray()) {
    const text = normal($(node).text());
    const link = $(node).attr("href");
    const url = link ? new URL(link, venue.exceptionsUrl).href : venue.exceptionsUrl;
    if (/^Simhallen är stängd/iu.test(text)) {
      const date = dateOf(text, today);
      if (!date || date < addDays(today, -7) || date > addDays(today, 60)) continue;
      exceptions.push({ from: date, to: date, intervals: [] });
      notices.push({ from: date, to: date, text, url });
    } else if (/^Jetstreamen är (?:tillfälligt )?ur funktion/iu.test(text)) {
      notices.push({ text, url, ongoing: true });
    }
  }
  return { exceptions, notices };
}

function outdoorClockRanges(text) {
  const normalized = text.replace(/\.$/u, "").replace(/\s+till\s+/iu, "–")
    .replace(/(?<![\d.:])(\d{1,2})\s*([-–])\s*(\d{1,2})(?![\d.:])/gu, "$1.00$2$3.00");
  return clockRanges(normalized);
}

function parseForshedaSeason($, _venue, source, today) {
  const title = heading($, "^Öppettider 20\\d{2}$");
  const year = Number(normal(title.text()).match(/20\d{2}/u)?.[0]);
  const rows = lines($, title.closest(".elementor-widget").next(".elementor-widget-text-editor"));
  const blocks = rows.flatMap(row => {
    const period = row.match(/^(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})\s+vardagar(?:na)? kl\.?\s*(.+?)\s+helg(?:er)? kl\.?\s*(.+)$/iu);
    if (!period) return [];
    const [, first, last, weekdays, weekend] = period;
    const week = Array.from({ length: 7 }, (_, day) => outdoorClockRanges(day < 5 ? weekdays : weekend));
    return [{ from: dateOf(first, today, year), to: dateOf(last, today, year), week }];
  });
  const result = publishedSummer(blocks, year, today, source);
  if (!result.exceptions) return result;
  for (const row of rows) {
    const change = row.match(/^(Midsommarafton|\d{1,2}\s+\p{L}+)\s+kl\.?\s*(.+)$/iu);
    if (!change) continue;
    const date = holidayDates(year)[change[1].toLowerCase()] ?? dateOf(change[1], today, year);
    addOverride(result.exceptions, result.hours[0], date, outdoorClockRanges(change[2]));
  }
  return result;
}

function parseVarnamobadetSeason($, _venue, source, today) {
  const year = Number($("main").attr("data-published-year"));
  const dateRange = /(\d{1,2})(?::[a-z])?\s+(\p{L}+)\s*(?:till|[-–])\s*(\d{1,2}\s+\p{L}+)/iu;
  const toSpan = text => {
    const range = text.match(dateRange);
    return range && { from: dateOf(range[1] + " " + range[2], today, year), to: dateOf(range[3], today, year) };
  };
  const blocks = $("main h3").toArray().flatMap(node => {
    const content = $(node).closest(".wp-block-group");
    const rows = lines($, content.find("p"));
    const text = rows.find(row => /(?:kl\.|klockan).*?(?:\d{1,2}[.:]\d{2}|\d{1,2}-\d{1,2})/iu.test(row) && !row.startsWith("*"));
    const bounds = toSpan(text ?? "") ?? toSpan(normal($(node).text()));
    if (!bounds) return [];
    const start = text?.search(/(?:kl\.|klockan)/iu) ?? -1;
    const windows = start < 0 ? [] : outdoorClockRanges(text.slice(start).replace(/till(?=\s+\d)/iu, "–"));
    const nonPublic = /Ingen bemanning/iu.test(rows.join(" "));
    if (!windows?.length && !nonPublic) return [];
    const week = Array.from({ length: 7 }, (_, day) => nonPublic ? []
      : day < 5 && /vardagar/iu.test(text) ? [windows[0]]
      : day >= 5 ? [windows.at(-1)] : []);
    return [{ ...bounds, week }];
  });
  if (!year) throw new Error("Missing Värnamobadet season publication year");
  const result = publishedSummer(blocks, year, today, source);
  if (!result.exceptions) return result;
  for (const row of lines($, $("main p"))) {
    const change = row.match(/^\p{L}+\s+(\d{1,2}\s+\p{L}+)\s*[-–]\s*kl\.?\s*(.+)$/iu);
    if (change) addOverride(result.exceptions, result.hours[0], dateOf(change[1], today, year), outdoorClockRanges(change[2]));
  }
  return result;
}

function gislavedHolidayName(name) {
  const aliases = {
    "långfredag": "långfredagen",
    "1 maj": "första maj",
    "6 juni": "nationaldagen",
    "nationaldag": "nationaldagen",
    "kristihimmelfärdsdag": "kristi himmelsfärd",
    "pingsafton": "pingstafton",
    "alla helgonsdag": "alla helgons dag",
  };
  const key = name.toLowerCase();
  return aliases[key] ?? key;
}

function gislavedTable($, title) {
  return $("main table").filter((_, node) =>
    title.test(normal($(node).closest(".sv-text-portlet").prev().text()))).first();
}

function parseGisleHours($, venue, source, today) {
  const lead = Number(normal($("main li").text()).match(/insläppet stänger (\d+) minuter/iu)?.[1]);
  if (!lead) throw new Error("Missing Gislebadet admission cutoff");
  const swimming = venue.groups.map(spec => {
    const table = gislavedTable($, new RegExp(spec.heading, "iu"));
    const week = emptyWeek();
    for (const [label, time = ""] of tableRows($, table).slice(1)) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0) continue;
      const intervals = clockRanges(time);
      const note = time.match(/\(([^()]*)\)/u)?.[1];
      const [limit] = note ? clockRanges(note) ?? [] : [];
      week[day] = intervals && limit ? intervals.flatMap(window => {
        const start = Math.max(window.start, limit.start), end = Math.min(window.end, limit.end);
        if (start >= end) return [window];
        const isToddlerSession = /endast småbarnsbad/iu.test(note);
        let activity = isToddlerSession ? "Endast småbarnsbad" : "Begränsat antal motionsbanor";
        if (spec.poolKind === "lap") {
          if (/\bendast 2 banor$/iu.test(note)) activity = "Endast två motionsbanor";
          if (/\b2 banor och 2\s*\*\s*25 m på djupa delen$/iu.test(note)) {
            activity = "Två banor samt två 25-metersbanor i den djupa delen";
          }
        }
        return [
          { start: window.start, end: start },
          { start, end, note: activity, ...(isToddlerSession && { restricted: true }) },
          { start: end, end: window.end },
        ].filter(span => span.start < span.end);
      }) : intervals;
    }
    return makeGroup(spec, week, source);
  });
  const entry = windows => {
    const ranges = [];
    for (const { start, end } of windows.sort((a, b) => a.start - b.start)) {
      const last = ranges.at(-1);
      if (last && last.end >= start) last.end = Math.max(last.end, end);
      else ranges.push({ start, end });
    }
    return ranges.map(({ start, end }) => ({ start, end: end - lead })).filter(window => window.start < window.end);
  };
  const admission = makeGroup({ label: "Insläpp", kind: "entry" },
    weekdays.map((_, day) => entry(swimming.flatMap(group => group.week[day] ?? []))), source);
  const hours = [...swimming, admission];
  const changes = gislavedTable($, /^Öppettider storhelger Gislebadet och Hörsjöbadet$/iu);
  if (!changes.length) throw new Error("Missing Gislebadet holiday hours");
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  for (const [label, time] of tableRows($, changes).slice(1)) {
    const intervals = clockRanges(time);
    if (intervals === null) continue;
    for (const value of [year, year + 1]) {
      const date = holidayDates(value)[gislavedHolidayName(label)];
      for (const group of hours) addOverride(exceptions, group, date, group === admission ? entry(intervals) : intervals);
    }
  }
  return { hours, exceptions };
}

function parseHargePool($, _venue, source, today) {
  const schedule = heading($, "^Öppettider och entré till poolområdet$").nextUntil("h2,h3");
  const rows = lines($, schedule.filter("p").add(schedule.find("p")));
  const season = rows.map(row => row.match(/^Säsong(?:en)? (20\d{2}):\s*(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)$/iu)).find(Boolean);
  const daily = rows.find(row => /^Öppettider:\s*Alla dagar /iu.test(row));
  if (!season || !daily) throw new Error("Missing published Harge outdoor pool season or hours");
  const year = Number(season[1]);
  const from = dateOf(season[2], today, year);
  const to = dateOf(season[3], today, year);
  const intervals = clockRanges(daily);
  if (!intervals?.length) throw new Error("Invalid Harge daily swimming hours");
  return publishedSummer([{ from, to, week: weekdays.map(() => intervals) }], year, today, source);
}

function parseSannabadet($, _venue, source, today) {
  const title = $("p").filter((_, node) => /^Öppettider:?$/iu.test(normal($(node).text()))).first();
  const rows = lines($, title.nextAll("p"));
  const editions = new Set();
  const blocks = [];
  let active;
  for (const row of rows) {
    const dateRange = row.match(/^(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})\s*[-– ]\s*(20\d{2})$/u);
    if (dateRange) {
      const year = Number(dateRange[3]);
      editions.add(year);
      active = { from: dateOf(dateRange[1], today, year), to: dateOf(dateRange[2], today, year), rows: [] };
      blocks.push(active);
    } else {
      active?.rows.push(row);
    }
  }
  if (editions.size !== 1) throw new Error("Missing or mixed Sannabadet seasonal editions");
  const [year] = editions;
  const result = publishedSummer(blocks.map(({ from, to, rows }) => ({ from, to, week: parseWeek(rows) })), year, today, source);
  const midsummer = holidayDates(year).midsommarafton;
  const special = rows.find(row => /^Midsommarafton:/iu.test(row));
  if (special && result.exceptions && blocks.some(block => block.from <= midsummer && midsummer <= block.to)) {
    const hours = clockRanges(special);
    if (!hours) throw new Error("Invalid Sannabadet midsummer opening hours");
    addOverride(result.exceptions, result.hours[0], midsummer, hours);
  }
  return result;
}

function parseHorsjobadet($, _venue, source, today) {
  const table = gislavedTable($, /^Öppettider Hörsjöbadet(?: 20\d{2})?$/iu);
  const rows = tableRows($, table);
  if (!rows.length) throw new Error("Missing Hörsjöbadet seasonal hours");
  const headingText = normal(table.closest(".sv-text-portlet").prev().text());
  const season = rows[0][1].match(/^(\d{1,2}\/\d{1,2})(?:\s*[-–]\s*)(\d{1,2}\/\d{1,2})\s*(20\d{2})?/u);
  const year = Number(season?.[3] ?? headingText.match(/\b20\d{2}\b/u)?.[0]);
  if (season && year) {
    const week = emptyWeek();
    for (const [label, time] of rows.slice(1)) {
      const day = weekdays.indexOf(label.match(weekdayStart)?.[0].toLowerCase());
      if (day < 0 || !time) continue;
      week[day] = clockRanges(time);
      if (/^lördag\s*[-–]\s*söndag/iu.test(label)) week[6] = week[5];
    }
    const from = dateOf(season[1], today, year), to = dateOf(season[2], today, year);
    const result = publishedSummer([{ from, to, week }], year, today, source);
    if (result.exceptions) {
      const changes = gislavedTable($, /^Öppettider storhelger Gislebadet och Hörsjöbadet$/iu);
      for (const [label, , time] of tableRows($, changes).slice(1)) {
        const date = holidayDates(year)[gislavedHolidayName(label)];
        if (date && date >= from && date <= to) addOverride(result.exceptions, result.hours[0], date, clockRanges(time));
      }
    }
    return result;
  }
  const text = normal($("main").text());
  if (!/öppet under sommarperioden/iu.test(text)) throw new Error("Missing Hörsjöbadet season notice");
  const currentYear = Number(today.slice(0, 4));
  const winterYear = today < currentYear + "-06-01" ? currentYear - 1 : currentYear;
  const from = winterYear + "-09-01", to = (winterYear + 1) + "-05-31";
  const closure = today >= from && today <= to ? { from, to, text: "Stängt för säsongen", url: source.url } : undefined;
  return { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)], closure };
}

function parseAnderstorpSwim($, _venue, source, today) {
  const schedule = heading($, "^Öppettider i simhallen$").closest(".et_pb_text_inner");
  const lead = Number(normal(schedule.text()).match(/Kassan stänger (\d+) minuter före/iu)?.[1]);
  if (!lead) throw new Error("Missing Anderstorp admission cutoff");
  const week = emptyWeek();
  for (const row of lines($, schedule.find("p").first())) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const times = row.replace(/(?<![\d.:])(\d{1,2})\s*[-–]\s*(\d{1,2})(?![\d.:])/gu, "$1.00–$2.00");
    week[day] = clockRanges(times);
  }
  const swimming = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  const admission = makeGroup({ label: "Insläpp", kind: "entry" }, week.map(windows =>
    windows?.map(({ start, end }) => ({ start, end: end - lead })).filter(window => window.start < window.end) ?? null), source);
  const body = lines($, $(".et_pb_text_inner p")).join(" ");
  const closures = body.match(/Stängda dagar under året:\s*([^.]+)\./iu)?.[1];
  const dates = holidayDates(Number(today.slice(0, 4)));
  const holidays = (closures ?? "").split(/,\s*|\s+och\s+/u).map(gislavedHolidayName)
    .filter(name => Object.hasOwn(dates, name)).map(name => ({ name, kind: "closed" }));
  return { hours: [swimming, admission], holidays };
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

function brahogsbadetRanges(value) {
  return clockRanges(value.trim().replace(/\.$/u, "").replace(/(?<![\d.:])(\d{1,2})(?![\d.:])/gu, "$1.00"));
}

function brahogsbadetSchoolBreaks(html, group, today, opening) {
  const $ = load(html);
  const fall = Number(group.validFrom.slice(0, 4));
  const spring = Number(group.validTo.slice(0, 4));
  const yearHeading = heading($, "^Läsåret " + fall + "/" + spring + "$");
  if (!yearHeading.length) return [];
  const content = yearHeading.nextUntil("h2");
  const section = pattern => content.filter("h3").filter((_, node) => pattern.test(normal($(node).text()))).first().next();
  const winterFrom = dateOf(lines($, section(/^Höstterminen$/iu))[0]?.split(/\s*[–-]\s*/u).at(-1) ?? "", today, fall);
  const winterEnd = dateOf(lines($, section(/^Vårterminen$/iu))[0] ?? "", today, spring);
  const breaks = winterFrom && winterEnd ? [[addDays(winterFrom, 1), addDays(winterEnd, -1)]] : [];
  for (const line of lines($, section(/^Lovdagar$/iu))) {
    const [first, last] = line.split(/\s*[–-]\s*/u);
    if (!last) continue;
    const dates = [fall, spring].map(year => [dateOf(first, today, year), dateOf(last, today, year)]);
    breaks.push(...dates.filter(([from, to]) => from && to && from >= group.validFrom && to <= group.validTo));
  }
  const exceptions = [];
  for (const [from, to] of breaks) {
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const day = (new Date(date).getUTCDay() + 6) % 7;
      if (day < 1 || day > 4) continue;
      const regular = group.week[day];
      const open = regular.filter(interval => !interval.restricted);
      if (!open.length) continue;
      addOverride(exceptions, group, date, [{ start: opening, end: open.at(-1).end },
        ...regular.filter(interval => interval.restricted)]);
    }
  }
  return exceptions;
}

function parseUgglebadetIndoor($, _venue, source, today) {
  const section = $("#main-content h5").filter((_, node) => /^Höst och Vårsäsong$/iu.test(normal($(node).text())))
    .first().closest(".et_pb_toggle");
  const text = lines($, section.find("p")).join(" ");
  const swimLead = Number(text.match(/Bassängerna stänger (\d+) minuter/iu)?.[1]);
  const entryLead = Number(text.match(/receptionen stänger (\d+) min/iu)?.[1]);
  if (!Number.isFinite(swimLead) || !Number.isFinite(entryLead)) throw new Error("Unrecognized Ugglebadet closing rules");

  const hours = [
    { label: "Allmänbad", kind: "swim", poolKind: "leisure" },
    { label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Insläpp", kind: "entry" },
  ];
  const morning = text.match(/Måndag\s*[-–]\s*Torsdag\s+(.+?)\s+Tisdagar\s+(.+?)\s+Fredag\s+(.+?)\s+utom.+?Lördagar\s+(.+?)\s+Söndagar\s+(.+?)\s+Onsdagar/iu);
  if (!morning) throw new Error("Unrecognized Ugglebadet lap swim schedule");
  const [, weekdaysEarly, tuesdayLate, friday, saturday, sunday] = morning;
  const lapWeek = [weekdaysEarly, weekdaysEarly + " " + tuesdayLate, weekdaysEarly, weekdaysEarly, friday, saturday, sunday]
    .map(value => clockRanges(value));
  const ordinary = emptyWeek();
  const adultHour = text.match(/Onsdagar efter kl\.?\s*(\d{1,2})[.:](\d{2}) endast vuxna/iu);
  const adultStart = adultHour ? minutes(adultHour[1], adultHour[2]) : 1440;
  const prepare = (general, lap, restrictedAfter) => {
    const pool = general.flatMap(({ start, end }) => [
      { start, end: Math.min(end - swimLead, restrictedAfter) },
      { start: Math.max(start, restrictedAfter), end: end - swimLead, restricted: true, note: "Endast vuxna" },
    ].filter(slot => slot.start < slot.end));
    const gate = combineSwimWindows([...lap, ...general.map(({ start, end }) => ({
      start, end: end - (end >= 1080 ? Math.max(swimLead, entryLead) : swimLead),
    })).filter(slot => slot.start < slot.end)]);
    return [pool, lap, gate];
  };
  for (const [label, range] of tableRows($, section.find("table").first())) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    const general = clockRanges(range ?? "");
    if (general === null || lapWeek[day] === null) throw new Error("Invalid Ugglebadet hours for " + label);
    ordinary[day] = prepare(general, lapWeek[day], day === 2 ? adultStart : 1440);
  }
  if (ordinary.some(day => day === null)) throw new Error("Incomplete Ugglebadet weekly hours");
  const groups = hours.map((spec, index) => makeGroup(spec, ordinary.map(day => day[index]), source));
  const pageLines = lines($, $("#main-content p"));
  const holidayLine = pageLines.findIndex(row => /^Följande dagar är hela anläggningen stängd/iu.test(row));
  const holidayText = holidayLine >= 0 ? pageLines[holidayLine + 1] ?? "" : "";
  const holidayNames = holidayText.toLowerCase().replace(/\.$/u, "").split(/,\s*/u);
  const holidays = Object.keys(holidayDates(Number(today.slice(0, 4))))
    .filter(name => holidayNames.some(value => value === name ||
      name === "kristi himmelsfärd" && value === "kristihimmelfärdsdag" ||
      name === "trettondagen" && value === "trettondedagen"))
    .map(name => ({ name, kind: "closed" }));
  const exceptions = [];
  const shortFriday = text.match(/utom (?:vecka )?([\d,\s ochvecka]+)\s+klockan\s+(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  if (shortFriday) {
    for (const week of shortFriday[1].match(/\d+/gu) ?? []) {
      const date = addDays(isoWeekStart(Number(today.slice(0, 4)), Number(week)), 4);
      if (date < today) continue;
      addOverride(exceptions, groups[1], date, clockRanges(shortFriday[2]));
    }
  }

  const modified = $("meta[property='article:modified_time']").attr("content")?.slice(0, 10);
  const christmas = $("#main-content p").filter((_, node) => /^ÖPPETTIDER JUL OCH NYÅR$/iu.test(normal($(node).text()))).first();
  if (modified && christmas.length) {
    const year = Number(modified.slice(0, 4));
    const dated = lines($, christmas.parent().find("p"));
    const resolve = label => dateOf(label, modified, year + (label.endsWith("/1") && modified.slice(5, 7) !== "01" ? 1 : 0));
    const lapHeading = dated.indexOf("Motionssim");
    const holidayLap = dated[lapHeading + 1]?.match(/^Månd-Fred\s+(.+?)\s+\(.*?(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})/iu);
    const lapFrom = holidayLap && resolve(holidayLap[2]);
    const lapTo = holidayLap && resolve(holidayLap[3]);
    const extraLap = holidayLap ? clockRanges(holidayLap[1]) : null;
    const extraTuesday = clockRanges(dated[lapHeading + 2]?.match(/^Tisdag även\s+(.+)/iu)?.[1] ?? "");
    for (const row of dated.slice(1, lapHeading < 0 ? undefined : lapHeading)) {
      const match = row.match(/^(\d{1,2}\/\d{1,2})(?:\s*[-–]\s*(\d{1,2}\/\d{1,2}))?\s+(.+)/u);
      if (!match) continue;
      const from = resolve(match[1]);
      const to = match[2] ? resolve(match[2]) : from;
      if (!from || !to || to < today || to > addDays(from, 10)) continue;
      const general = clockRanges(match[3])?.slice(0, 1);
      if (!general) continue;
      for (let date = from; date <= to; date = addDays(date, 1)) {
        const day = (new Date(date).getUTCDay() + 6) % 7;
        const extended = lapFrom && lapTo && extraLap && date >= lapFrom && date <= lapTo && day < 5;
        const lap = !general.length || /inget motionssim/iu.test(row) ? []
          : extended ? combineSwimWindows([...extraLap, ...(day === 1 ? extraTuesday ?? [] : [])]) : lapWeek[day];
        const restricted = row.match(/Ljuskväll\s+(\d{1,2})(?:[.:](\d{2}))?/iu);
        const adjusted = prepare(general, lap, restricted ? minutes(restricted[1], restricted[2]) : 1440);
        adjusted.forEach((intervals, index) => addOverride(exceptions, groups[index], date, intervals));
      }
    }
  }
  return { hours: groups, exceptions, holidays };
}

function parseBrahogsbadetIndoor($, venue, source, today, school) {
  const season = normal(heading($, "^Tider för inomhussäsongen").text())
    .match(/(\d{1,2}\s+[\p{L}]+\s+20\d{2})\s*[-–]\s*(\d{1,2}\s+[\p{L}]+\s+20\d{2})/u);
  const from = dateOf(season?.[1] ?? "", today);
  const to = dateOf(season?.[2] ?? "", today);
  if (!from || !to || from > to) throw new Error("Missing dated Bråhögsbadet indoor season");
  const week = emptyWeek();
  for (const node of $("main h3").toArray()) {
    const day = weekdays.indexOf(normal($(node).text()).toLowerCase());
    if (day < 0) continue;
    const intervals = [];
    for (const line of lines($, $(node).nextUntil("h2,h3,h4", "p"))) {
      const match = line.match(/^(Morgonsim|Simhall)(?:\s*\(([^)]*)\))?\s*:\s*(.+)$/iu);
      if (!match) continue;
      const ranges = brahogsbadetRanges(match[3]);
      if (!ranges) throw new Error("Invalid Bråhögsbadet public session: " + line);
      const adult = /18 år/iu.test(match[2] ?? "");
      intervals.push(...ranges.map(interval => adult ? { ...interval, restricted: true, note: "18-årsgräns" } : interval));
    }
    week[day] = intervals.length ? intervals : null;
  }
  if (week.some(day => day === null)) throw new Error("Incomplete Bråhögsbadet public swim week");
  const group = { ...makeGroup({ label: "Simhall", kind: "swim" }, week, source), validFrom: from, validTo: to };
  const pageText = normal($("main").text());
  const schoolRule = pageText.match(/under skollov är badet öppet från (\d{1,2})[.:](\d{2}) till stängning/iu);
  const exceptions = school && schoolRule ? brahogsbadetSchoolBreaks(school, group, today, minutes(schoolRule[1], schoolRule[2])) : [];
  const closureHead = heading($, "^Badet har stängt$");
  let year;
  for (const line of lines($, closureHead.nextUntil("h1,h2,h3,h4", "p,ul"))) {
    if (/följande dagar/iu.test(line)) {
      year = Number(line.match(/\b20\d{2}\b/u)?.[0]);
      continue;
    }
    const date = dateOf(line, today, year);
    if (date && date >= from && date <= to) addOverride(exceptions, group, date, []);
  }
  return { hours: [group], exceptions };
}

function parseBrahogsbadetOutdoor($, _venue, source, today) {
  const content = $("main .c-article").first();
  const schedule = lines($, content.find("p"));
  const dates = schedule.find(line => /^Utomhusbadet är öppet/iu.test(line))
    ?.match(/(\d{1,2}\s+[\p{L}]+)\s*[-–]\s*(\d{1,2}\s+[\p{L}]+)\s+(20\d{2})/u);
  if (!dates) throw new Error("Missing dated Bråhögsbadet outdoor season");
  const year = Number(dates[3]);
  const from = dateOf(dates[1], today, year);
  const to = dateOf(dates[2], today, year);
  if (!from || !to || from > to) throw new Error("Invalid Bråhögsbadet outdoor season");
  const gates = schedule.filter(line => /^Kassans öppettider:/iu.test(line))
    .map(line => brahogsbadetRanges(line.split(": ")[1] ?? ""));
  const closingTimes = schedule.filter(line => /^Bada till:/iu.test(line)).map(line => {
    const match = line.match(/(\d{1,2})(?:[.:](\d{2}))?/u);
    return match && minutes(match[1], match[2]);
  });
  if (gates.length !== 2 || closingTimes.length !== 2 || gates.some(day => day?.length !== 1) ||
      closingTimes.some((end, index) => !end || end < gates[index][0].end)) throw new Error("Incomplete Bråhögsbadet outdoor swim week");
  const pool = gates.map(([interval], index) => [{ start: interval.start, end: closingTimes[index] }]);
  const week = (slots) => weekdays.map((_, day) => slots[day < 5 ? 0 : 1]);
  const groups = [
    { ...makeGroup({ label: "Friluftsbad", kind: "swim" }, week(pool), source), validFrom: from, validTo: to },
    { ...makeGroup({ label: "Kassan", kind: "entry" }, week(gates), source), validFrom: from, validTo: to },
  ];
  const closure = today < from ? { to: addDays(from, -1), text: "Stängt för säsongen", url: source.url }
    : today > to ? { from: addDays(to, 1), text: "Stängt för säsongen", url: source.url } : undefined;
  const exceptions = [];
  const closed = content.find("p").filter((_, node) => /^Stängt följande dagar/iu.test(normal($(node).text()))).first()
    .nextUntil("h2,h3,h4", "p,ul");
  for (const line of lines($, closed)) {
    const date = dateOf(line, today, year);
    if (date && date >= from && date <= to) {
      for (const group of groups) addOverride(exceptions, group, date, []);
    }
  }
  return { hours: groups, exceptions, closure };
}

function parseDatedImageSchedule($, venue, source) {
  const { url, from, to, daily } = venue.reviewedSchedule;
  const confirmed = $("a[href]").toArray().some(node => $(node).attr("href") === url);
  const week = confirmed ? parseWeek(daily) : emptyWeek();
  if (confirmed && week.some(day => day === null)) throw new Error("Missing days in reviewed swimming schedule");
  const group = makeGroup({ label: venue.scheduleLabel, kind: "swim" }, week, source);
  return { hours: [{ ...group, validFrom: from, validTo: to }] };
}

function parseOrmobadet($, _venue, source, today) {
  const rows = lines($, $(".box").filter((_, node) =>
    normal($(node).children(".box__heading").text()) === "Örmobadet").children(".customContent"));
  const start = rows.findIndex(row => /^Öppettider 20\d{2}$/iu.test(row));
  const end = rows.findIndex((row, index) => index > start && /^Avgifter$/iu.test(row));
  if (start < 0 || end < 0) throw new Error("Missing Örmobadet summer schedule");
  const year = Number(rows[start].slice(-4));
  const calendar = new Map();
  const specificDates = [];
  let weeks = [];
  for (const row of rows.slice(start + 1, end)) {
    const numbered = row.match(/^vecka\s+(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/iu);
    if (numbered) {
      const first = Number(numbered[1]);
      const last = Number(numbered[2] ?? numbered[1]);
      if (first < 1 || last < first || last > 53) throw new Error("Invalid Örmobadet schedule weeks");
      weeks = Array.from({ length: last - first + 1 }, (_, index) => isoWeekStart(year, first + index));
      continue;
    }
    const dates = row.match(/^(?:midsommarhelgen\s+)?(?:(\d{1,2})(?:\/(\d{1,2}))?\s*[-–]\s*)?(\d{1,2})\/(\d{1,2})\s+(.+)$/iu);
    if (dates) {
      const [, firstDay, firstMonth, lastDay, lastMonth, time] = dates;
      const from = dateOf((firstDay ?? lastDay) + "/" + (firstMonth ?? lastMonth), today, year);
      const to = dateOf(lastDay + "/" + lastMonth, today, year);
      const intervals = clockRanges(time);
      if (!from || !to || from > to || intervals === null) throw new Error("Invalid Örmobadet date or time");
      specificDates.push({ from, to, intervals });
      continue;
    }
    const weekdays = parseWeek([row]);
    if (!weeks.length || weekdays.every(day => day === null)) throw new Error("Invalid Örmobadet weekly hours: " + row);
    for (const monday of weeks) weekdays.forEach((value, day) => {
      if (value !== null) calendar.set(addDays(monday, day), value);
    });
  }
  for (const { from, to, intervals } of specificDates) {
    for (let date = from; date <= to; date = addDays(date, 1)) calendar.set(date, intervals);
  }
  const sorted = [...calendar.keys()].sort();
  const first = sorted[0];
  const last = sorted.at(-1);
  if (!first || !last || ![...calendar.values()].some(day => day.length)) throw new Error("Empty Örmobadet summer schedule");
  if (today < first || today > last) {
    const dates = today < first ? { to: addDays(first, -1) } : { from: addDays(last, 1) };
    return { closure: { ...dates, text: "Stängt för säsongen", url: source.url } };
  }
  const swim = makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source);
  const exceptions = [];
  for (let date = first; date <= last; date = addDays(date, 1)) addOverride(exceptions, swim, date, calendar.get(date) ?? []);
  return { hours: [swim], exceptions };
}

function parseSeason($, venue, source, today) {
  const text = normal($("main").text() || $("body").text());
  if (venue.requiredText && !text.includes(venue.requiredText)) throw new Error("Unrecognized public admission page");
  if (venue.summerHoursPattern) {
    const [, hoursText, lastDay] = text.match(new RegExp(venue.summerHoursPattern, "iu")) ?? [];
    const interval = hoursText && clockRanges(eslovClock(hoursText.replace(/([.:]\d{2}\s*[-–]\s*\d{1,2})-(\d{2})$/u, "$1:$2")))?.[0];
    if (!interval) throw new Error("Missing published summer hours");
    const timeLabel = number => String(Math.floor(number / 60)).padStart(2, "0") + ":" + String(number % 60).padStart(2, "0");
    const publishedHours = `${timeLabel(interval.start)}–${timeLabel(interval.end)}`;
    const visit = { ...venue.visit, notes: [
      lastDay ? `Publicerade sommartider: ${publishedHours} till och med ${lastDay}. Kontrollera säsongsdatumen före besöket.`
        : `Sommarens ordinarie öppettider är ${publishedHours}. Kontrollera säsongsdatumen före besöket.`,
      ...(venue.visit?.notes ?? []),
    ] };
    if (venue.outdoorSummerOnly) return { visit };
    const year = Number(today.slice(0, 4));
    if (today < year + "-05-01") return { visit, closure: { from: year + "-01-01", to: year + "-04-30", text: "Stängt för säsongen", url: source.url } };
    if (today > year + "-09-30") return { visit, closure: { from: year + "-10-01", to: year + 1 + "-04-30", text: "Stängt för säsongen", url: source.url } };
    return { visit };
  }
  if (venue.format === "summer" && /öppnar i juni och stänger i augusti|öppet under sommaren mellan juni och augusti|öppet under juni\s*[-–]\s*augusti|öppet årligen sommartid från början av juni och fram till skolstarten i augusti|utomhuspool på Kraja Camping.{0,240}Vintertid finns även en simhall/iu.test(text)) {
    const year = Number(today.slice(0, 4));
    if (today < year + "-06-01") return { closure: { from: year + "-01-01", to: year + "-05-31", text: "Stängt för säsongen", url: source.url } };
    if (today > year + "-08-31") return { closure: { from: year + "-09-01", to: year + 1 + "-05-31", text: "Stängt för säsongen", url: source.url } };
  }
  const closureText = venue.closedSelector ? normal($(venue.closedSelector).first().text()) : text;
  if (venue.closedMonthsPattern) {
    const period = closureText.match(new RegExp(venue.closedMonthsPattern, "iu"));
    if (period) {
      const [, firstMonth, lastMonth, year] = period;
      const from = dateOf("1 " + firstMonth, today, year);
      const lastMonthStart = dateOf("1 " + lastMonth, today, year);
      if (!from || !lastMonthStart || lastMonthStart < from) throw new Error("Invalid published closure months");
      const nextMonthStart = new Date(Date.UTC(Number(year), Number(lastMonthStart.slice(5, 7)), 1)).toISOString().slice(0, 10);
      const to = addDays(nextMonthStart, -1);
      if (today <= to) return { closure: { from, to, text: venue.closureText, url: source.url } };
    }
  }
  if (venue.closedPattern && new RegExp(venue.closedPattern, "iu").test(closureText)) {
    if (venue.closureNotice) return { notices: [{ text: venue.closureNotice, url: source.url, ongoing: true }] };
    return { closure: { text: venue.closureText ?? "Stängt för säsongen", url: source.url } };
  }
  if (venue.closedOnDatePattern) {
    const date = closureText.match(new RegExp(venue.closedOnDatePattern, "iu"))?.[1];
    if (date && dateOf(date, today) === today) {
      return { closure: { from: today, to: today, text: "Stängt", url: source.url } };
    }
  }
  if (venue.seasonPattern) {
    const season = text.match(new RegExp(venue.seasonPattern, "iu"));
    if (!season) throw new Error("No published outdoor season found");
    const currentYear = Number(today.slice(0, 4));
    const year = Number(season[3] ?? currentYear);
    const opens = dateOf(season[1], today, year);
    const closes = dateOf(season[2], today, year);
    if (!opens || !closes || opens > closes) throw new Error("Invalid outdoor season dates");
    if (today < opens) return { closure: { from: year > currentYear ? today : `${year}-01-01`, to: addDays(opens, -1), text: "Stängt för säsongen", url: source.url } };
    if (today > closes && currentYear === year) return { closure: { from: addDays(closes, 1), to: `${year}-12-31`, text: "Stängt för säsongen", url: source.url } };
  }
  const reservation = venue.reservationEvidence;
  if (reservation) {
    const rule = new RegExp(reservation.pattern, "iu");
    if (!lines($, $(reservation.selector)).some(line => rule.test(line))) return {};
    const url = reservation.url ?? source.url;
    const linked = !reservation.url || $("a[href]").toArray().some(node => {
      const href = $(node).attr("href");
      return URL.canParse(href, source.url) && new URL(href, source.url).href === url;
    });
    return {
      reservationOnly: true,
      booking: linked ? [{ title: reservation.title, url }] : [],
      bookingSource: { ...source },
    };
  }
  return {};
}

function parseSatraBrunnSwim($, venue, source) {
  const title = heading($, "^Allmänbad i Pool & Bubbelpool$");
  const rows = lines($, title.nextUntil("h1,h2,h3,h4", "p"))
    .map(row => row.replace(/\s*&\s*/gu, " och "));
  const week = parseWeek(rows);
  if (!week.some(day => day?.length)) throw new Error("Missing Sätra Brunn public swimming hours");
  return { hours: [makeGroup(venue.groups[0], week.map(day => day ?? []), source)] };
}

function completeSpaWeek(venue, source, rows, spec = venue.groups[0]) {
  const week = parseWeek(rows);
  if (week.some(day => day === null) || !week.some(day => day.length)) {
    throw new Error("Missing public swimming hours for " + venue.name);
  }
  return makeGroup(spec, week, source);
}

function parseMoraHotelSpa($, venue, source) {
  const details = lines($, heading($, "^Information om vår spaavdelning$").nextUntil("h1,h2,h3,h4", "p"));
  const line = details.find(row => /Spat är öppet dagligen kl\./iu.test(row));
  const interval = line && /Spat är öppet dagligen kl\.\s*(\d{1,2}[.:]\d{2})\s+till\s+(\d{1,2}[.:]\d{2})/iu.exec(line);
  if (!interval || !details.some(row => /förbokning av spa är inte möjlig/iu.test(row))) {
    throw new Error("Missing Mora Hotel drop-in spa timetable");
  }
  return { hours: [completeSpaWeek(venue, source, ["Måndag–söndag " + interval[1] + "–" + interval[2]])] };
}

function parseHallstabergetSpa($, venue, source) {
  const details = lines($, $(".jet-toggle__content-inner p"));
  const interval = details.map(row => /^Öppettider,? Spa:\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s+alla dagar året om\b/iu.exec(row)).find(Boolean);
  if (!interval || !details.some(row => /^Entré till spa\b/iu.test(row)) ||
    !details.some(row => /^Fredagar: i mån av plats[.!]?$/iu.test(row))) {
    throw new Error("Missing Hallstaberget spa hours or day-entry terms");
  }
  return { hours: [completeSpaWeek(venue, source, ["Måndag–söndag " + interval[1]])] };
}

function parseStrawberrySpaHours($, venue, source) {
  const items = heading($, "^Öppettider$").parent().next("ul.facility-list").children("li");
  const rows = items.toArray().map(item => lines($, $(item).children("p")).join(" "));
  return { hours: [completeSpaWeek(venue, source, rows)] };
}

function parseArlandaPool($, venue, source) {
  if (!lines($, $("main p")).some(row => /utomhuspoolen och relaxen.{0,180}träningskort för en dag/iu.test(row))) {
    throw new Error("Missing Arlanda pool day pass");
  }
  return parseStrawberrySpaHours($, venue, source);
}

function parseElementsSundsvall($, venue, source, _today, faq) {
  if (!faq || !lines(faq, faq("main p")).some(row => /Vi tar drop in i mån av plats/iu.test(row))) {
    throw new Error("Missing Elements Sundsvall drop-in terms");
  }
  return parseStrawberrySpaHours($, venue, source);
}

function parseHotelSkansenSpa($, venue, source, today) {
  const areas = [
    { title: "^SPA$", text: /^Externa gäster i mån av plats\s*(.+)$/iu },
    { title: "^ROOFTOP$", text: /^Externa gäster\s+måndag\s*[-–]\s*söndag\s+från\s+(.+?)\s+i mån av plats\b/iu },
  ];
  const hours = areas.map(({ title, text }, index) => {
    const regular = heading($, title).nextUntil("h1,h2,h3,h4", "p");
    const rows = index === 0 ? regular.filter((_, node) => /^NEDRE SPA\b/iu.test(normal($(node).text()))) : regular;
    const time = lines($, rows).map(row => text.exec(row)).find(Boolean)?.[1];
    if (!time) throw new Error("Missing Hotel Skansen external admission hours for " + venue.groups[index].label);
    return completeSpaWeek(venue, source, ["Måndag–söndag " + time], venue.groups[index]);
  });
  const closure = lines($, $("main p")).map(row => row.match(
    /Hotellet stänger efter utcheckning den (\d{1,2} december),? och öppnar igen till lunch den (\d{1,2} december) (20\d{2})\./iu)).find(Boolean);
  const exceptions = [];
  if (closure) {
    const from = dateOf(closure[1], today, closure[3]), to = dateOf(closure[2], today, closure[3]);
    if (!from || !to || addDays(from, 1) >= to) throw new Error("Invalid Hotel Skansen Christmas closure");
    exceptions.push({ from, to: from, kind: "swim", unconfirmed: true },
      { from: addDays(from, 1), to: addDays(to, -1), kind: "swim", intervals: [] },
      { from: to, to, kind: "swim", unconfirmed: true });
  }
  return { hours, exceptions };
}

function parseElementsUmea($, venue, source) {
  const title = heading($, "^Öppettider$");
  const regular = title.next("p");
  if (normal(regular.children("strong").first().text()).toLowerCase() !== "ordinarie öppettider" ||
    !lines($, $("main p")).some(row => /vi tar drop in i mån av plats/iu.test(row))) {
    throw new Error("Missing Elements Umeå spa hours or drop-in terms");
  }
  return { hours: [completeSpaWeek(venue, source, lines($, regular))] };
}

function spaChristmasHours($, rows, group, today) {
  const edition = $('meta[property="article:modified_time"]').attr("content")?.match(/^(20\d{2})-(0[1-9]|1[0-2])-\d\d/u);
  if (!edition) throw new Error("Missing date for the published spa holiday timetable");
  const year = Number(edition[1]) - Number(edition[2] === "01");
  const dayHours = new Map(), spill = new Map();
  for (const row of rows) {
    const dated = row.match(/^(\d{1,2})\/(12|1)\s*:\s*(.+)$/u);
    if (!dated) continue;
    const date = dateOf(dated[1] + "/" + dated[2], today, year + Number(dated[2] === "1"));
    if (!date) throw new Error("Invalid date in spa holiday timetable");
    const time = dated[3].match(/^(\d{1,2})[.:](\d\d)\s*[-–—]\s*(\d{1,2})[.:](\d\d)\b/u);
    const start = time && minutes(time[1], time[2]), end = time && minutes(time[3], time[4]);
    if (time && start < 1440 && end < start && end <= 6 * 60) {
      dayHours.set(date, [{ start, end: 1440 }]);
      if (end > 0) spill.set(addDays(date, 1), { start: 0, end });
    } else {
      const intervals = clockRanges(dated[3]);
      if (intervals === null) throw new Error("Invalid spa holiday time on " + date);
      dayHours.set(date, intervals);
    }
  }
  if (!dayHours.size) throw new Error("Missing dated spa holiday hours");
  for (const [date, interval] of spill) {
    const intervals = dayHours.get(date) ?? group.week[weekday(date)];
    dayHours.set(date, [interval, ...intervals]);
  }
  const exceptions = [];
  for (const [date, intervals] of dayHours) addOverride(exceptions, group, date, intervals);
  return exceptions;
}

function parseElementsStockholm($, venue, source, today) {
  const title = heading($, "^Öppettider$");
  if (!/drop in i mån av plats|Har ni drop in tider\?\s*I mån av plats/iu.test(lines($, $("main p")).join(" "))) {
    throw new Error("Missing Elements Stockholm drop-in terms");
  }
  const group = completeSpaWeek(venue, source, lines($, title.next("p")));
  const holiday = title.parent().children("p").filter((_, node) =>
    /^Öppettider jul & nyår:$/iu.test(normal($(node).text()))).first();
  const exceptions = holiday.length ? spaChristmasHours($, lines($, holiday.next("p")), group, today) : [];
  return { hours: [group], exceptions };
}

function parseRonnebyGardenSpa($, venue, source, today) {
  const spa = $(".elementor-widget-container > strong").filter((_, node) => /^Garden Spa$/iu.test(normal($(node).text()))).first();
  const rows = lines($, spa.parent());
  const childTimes = rows.findIndex(row => /^Barntider:/iu.test(row));
  if (childTimes < 0 || !/För ej boende gäster/iu.test($(".elementor-widget-container").text())) {
    throw new Error("Missing Garden Spa public admission hours");
  }
  const regular = rows.slice(0, childTimes).map(row => row.replace(/(?<!\p{L})(mån|tor|fre|lör|sön)(?!\p{L})/giu,
    prefix => weekdays.find(day => day.startsWith(prefix.toLowerCase()))));
  const group = completeSpaWeek(venue, source, regular);
  const holiday = rows.findIndex(row => /^Öppettider i spa under julen:/iu.test(row));
  const exceptions = holiday >= 0 ? spaChristmasHours($, rows.slice(holiday + 1), group, today) : [];
  const booking = rows.map(row =>
    /^Poolen (?:är )?abonnerad (?:på )?tisdagar kl\.?\s*(.*?)\s+(?:(?:mellan|under)\s+)?vecka\s+(\d{1,2})\s*[-–]\s*(\d{1,2})\.?$/iu.exec(row)).find(Boolean);
  if (booking) {
    const year = Number($('meta[property="article:modified_time"]').attr("content")?.slice(0, 4));
    const intervals = clockRanges(booking[1]);
    const first = Number(booking[2]), last = Number(booking[3]);
    if (!year || intervals?.length !== 1 || first < 1 || first > last || last > 53) throw new Error("Invalid Garden Spa pool booking");
    const [{ start, end }] = intervals;
    const publicSwim = poolHoursWithin(group.week[1], [{ start: 0, end: start }, { start: end, end: 1440 }]);
    for (let week = first; week <= last; week++) {
      const date = addDays(isoWeekStart(year, week), 1);
      if (!exceptions.some(override => override.from === date)) addOverride(exceptions, group, date, publicSwim);
    }
  }
  return { hours: [group], exceptions };
}

function ribersborgSeason($, title) {
  const rows = lines($, heading($, title).next(".accordion-item__dropdown").find("p"));
  const week = parseWeek(rows.map(row => row.replace(/^(mån|tis|ons|tors|fre|lör|sön)\b/iu,
    prefix => weekdays.find(day => day.startsWith(prefix.toLowerCase())))));
  const holiday = clockRanges(rows.find(row => /^helgdagar\b/iu.test(row)) ?? "");
  if (week.some(day => day === null) || !holiday?.length) throw new Error("Missing Ribersborg seasonal or holiday hours");
  const morning = rows.find(row => /^OBS!\s*Mix-Morgondopp\b/iu.test(row));
  if (morning) {
    const early = clockRanges(morning);
    if (early?.length !== 1 || early[0].end > week[1][0]?.start) throw new Error("Invalid Ribersborg morning swim");
    week[1] = [...early, ...week[1]];
  }
  return { week, holiday };
}

function ribersborgEvents(html) {
  const $ = load(html ?? "");
  const events = $("article.eventlist-event");
  if (!events.length) throw new Error("Missing Ribersborg event calendar");
  const changes = new Map(), dawn = new Map();
  for (const node of events.toArray()) {
    const event = $(node);
    const title = normal(event.find(".eventlist-title").text());
    const closed = /^(?:julafton|nyårsafton|kallbadhuset)\s*[-–:]\s*stängt$/iu.test(title);
    const morning = /^mix[- ]morgondopp$/iu.test(title);
    if (!closed && !morning && !/^(?:julens öppettider|avvikande öppettider|mix kallis)$/iu.test(title)) continue;
    const date = event.find("time.event-date").attr("datetime");
    const intervals = closed ? [] : clockRanges(event.find(".event-time-localized-start").text() + "–"
      + event.find(".event-time-localized-end").text());
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(date ?? "") || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date || intervals === null || !closed && intervals.length !== 1) {
      throw new Error("Invalid Ribersborg calendar event: " + title);
    }
    if (morning) dawn.set(date, intervals[0]);
    else if (closed || changes.get(date)?.length !== 0) changes.set(date, intervals);
  }
  const announcement = normal($(".sqs-announcement-bar-text-inner").text());
  const trial = /21[:.]00\s+måndag\s*[-–]\s*onsdag\s+året ut/iu.test(announcement);
  const admission = trial && announcement.match(/sista insläpp är (\d{1,2})[:.](\d{2})\b/iu);
  const lastEntry = admission ? minutes(admission[1], admission[2]) : undefined;
  if (trial && !(lastEntry > 9 * 60 && lastEntry < 21 * 60)) throw new Error("Missing Ribersborg trial admission cutoff");
  return { changes, dawn, trial, lastEntry };
}

function parseRibersborgBath($, venue, source, today, calendar) {
  const winter = ribersborgSeason($, "^Öppettider Vintertid \\(1 Okt(?:ober)?\\.? [-–] 31 Mars\\)$");
  const summer = ribersborgSeason($, "^Öppettider Sommartid \\(1 April [-–] 30 Sept(?:ember)?\\.?\\)$");
  const { changes, dawn, trial, lastEntry } = ribersborgEvents(calendar);
  const year = Number(today.slice(0, 4));
  const from = year + "-01-01", to = (year + 1) + "-12-31";
  const holidaySet = new Set([year, year + 1].flatMap(value => {
    const dates = holidayDates(value);
    return publicHolidays.map(name => dates[name]);
  }));
  const monthDay = today.slice(5);
  const season = monthDay < "04-01" || monthDay >= "10-01" ? winter : summer;
  const trialFrom = venue.winterTrialThrough.slice(0, 4) + "-10-01";
  const duringTrial = date => trial && trialFrom <= date && date <= venue.winterTrialThrough;
  const admissionWeek = duringTrial(today)
    ? season.week.map((day, index) => index <= 2 ? capPoolHours(day, lastEntry) : day) : season.week;
  const hours = venue.groups.map((spec, index) => ({
    ...makeGroup(spec, index === 0 ? season.week : admissionWeek, source), validFrom: from, validTo: to,
  }));
  const [swim, entry] = hours;
  const exceptions = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const day = weekday(date);
    const calendarDay = date.slice(5);
    const inWinter = calendarDay < "04-01" || calendarDay >= "10-01";
    const period = inWinter ? winter : summer;
    const published = changes.get(date);
    const holiday = holidaySet.has(date);
    const lateTrial = trial && inWinter && day <= 2;
    if (lateTrial && !published && !holiday && date > venue.winterTrialThrough) {
      exceptions.push({ from: date, to: date, kind: "swim", label: swim.label, unconfirmed: true });
      continue;
    }
    const ordinary = period.week[day];
    let intervals = published ?? (holiday ? period.holiday : ordinary);
    const early = dawn.get(date);
    if (early && intervals.length && early.end <= intervals[0].start) intervals = [early, ...intervals];
    if (JSON.stringify(intervals) !== JSON.stringify(swim.week[day])) addOverride(exceptions, swim, date, intervals);
    const admissions = lateTrial && duringTrial(date) ? capPoolHours(intervals, lastEntry) : intervals;
    if (JSON.stringify(admissions) !== JSON.stringify(entry.week[day])) addOverride(exceptions, entry, date, admissions);
  }
  return { hours, exceptions };
}

function parseSturebadetDayPass($, venue, source) {
  const marker = "window.HOMEPAGE_CONFIG = ";
  const script = $("script").toArray().map(node => $(node).html()?.trim()).find(value => value?.startsWith(marker));
  if (!script) throw new Error("Missing published Sturebadet page data");
  const config = JSON.parse(script.slice(marker.length).replace(/;$/u, ""));
  const page = config.config?.routes?.find(route => route.props?.path === new URL(source.url).pathname)?.props;
  if (page?.name !== "Sturebadsdag" || !page.config) throw new Error("Missing Sturebadet day pass");
  const components = [page.config];
  const content = [];
  while (components.length) {
    const component = components.pop();
    for (const [key, value] of Object.entries(component)) {
      if (value && typeof value === "object") components.push(value);
      if (key === "html" && typeof value === "string") content.push(normal(load(value)("body").text()));
    }
  }
  const pool = content.find(text => text.startsWith("Bassängbad"));
  const measurements = pool?.match(/(\d+(?:[.,]\d+)?) meter långa bassäng.{0,100}temperatur på (\d{2}) grader/iu);
  if (!measurements || !content.some(text => text.includes("din bokade tid"))) {
    throw new Error("Missing Sturebadet day-pass pool evidence");
  }
  const temperature = Number(measurements[2]);
  return { reservationOnly: true, booking: venue.booking,
    pools: [{ name: "Simbassäng", kind: "leisure", length: Number(measurements[1].replace(",", ".")),
      temperature: [temperature, temperature], temperatureSource: { ...source } }] };
}

function parseOasenKungsholmen($, venue, source, _today, schedulePage) {
  const membership = normal($("body").text());
  if (!membership.includes("Gjörwellsgatan 34") || !/Motionssimning ingår enligt bassängschema/iu.test(membership)) {
    throw new Error("Missing Oasen Kungsholmen membership terms at " + source.url);
  }
  const index = venue.hoursCalendarUrl;
  const origin = new URL(index).origin;
  const schedules = new Set((schedulePage?.("a[href]").toArray() ?? []).flatMap(node => {
    if (!/^Bassängschema(?:\s|$)/iu.test(normal(schedulePage(node).text()))) return [];
    const url = URL.parse(schedulePage(node).attr("href"), index);
    return url?.origin === origin && /^\/uploads\/[^/]+\/[^/]+\.pdf$/iu.test(url.pathname) ? [url.href] : [];
  }));
  const [pdf] = schedules;
  return { schedules: [schedules.size === 1
    ? { title: "Bassängschema (PDF)", url: pdf }
    : { title: "Bassängschema", url: index }] };
}

function oasenKungsholmenPools($, source) {
  const text = normal($("body").text());
  const size = text.match(/Storlek:\s*(\d+(?:[.,]\d+)?)\s*m\s*[x×]\s*\d+(?:[.,]\d+)?\s*m/iu);
  const temperature = text.match(/Temperatur:\s*(\d{2})\s*[-–]\s*(\d{2})\s*grader/iu);
  if (!text.includes("Gjörwellsgatan 34") || !size || !temperature || Number(temperature[1]) > Number(temperature[2])) {
    throw new Error("Missing Oasen Kungsholmen pool measurements at " + source.url);
  }
  return [{ name: "Motionsbassäng", kind: "lap", length: Number(size[1].replace(",", ".")),
    temperature: [Number(temperature[1]), Number(temperature[2])], temperatureSource: source }];
}

function parseVisbySummerPools($, _venue, source, today) {
  const edition = heading($, "^Öppettider 20\\d{2}$");
  const year = normal(edition.text()).match(/20\d{2}$/u)?.[0];
  const text = normal($("body").text());
  const [, first, last, start, end] = text.match(/Öppet varje dag mellan (\d{1,2} \p{L}+) och (\d{1,2} \p{L}+) kl\.\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\s*\(Midsommarafton stängt\)/iu) ?? [];
  const from = year && first && dateOf(first, today, year);
  const to = year && last && dateOf(last, today, year);
  const intervals = start && clockRanges(`${start}:00–${end}:00`);
  if (!from || !to || from > to || !intervals?.length ||
      !/Terra Nova \(Terra Nova torg\) och Melonen \(Irisdalsgatan\)/iu.test(text) || !/Endagsbiljett/iu.test(text)) {
    throw new Error("Missing verified Visby outdoor pool season at " + source.url);
  }
  if (today > year + "-12-31") return {};
  const swim = { ...makeGroup({ label: "Bassäng", kind: "swim" }, Array.from({ length: 7 }, () => intervals), source),
    validFrom: from, validTo: to };
  return { hours: [swim], holidays: [{ name: "Midsommarafton", kind: "closed" }],
    ...(today < from || today > to ? { closure: { from: today < from ? today : addDays(to, 1),
      to: today < from ? addDays(from, -1) : year + "-12-31", text: "Stängt för säsongen", url: source.url } } : {}) };
}

function parseFurubodaPublicSwim($, _venue, source) {
  const publicSwim = heading($, "^Öppettider\\s*[-–—]\\s*allmänbad$");
  const rows = lines($, publicSwim.nextUntil("h1,h2,h3,h4"));
  const week = weekdays.map(() => []);
  const publishedDays = new Set();
  for (const row of rows) {
    const day = row.match(weekdayStart)?.[0].toLowerCase();
    if (!day) continue;
    const times = row.slice(day.length).match(/^(?:ar)?\s*:\s*(.+)$/u)?.[1];
    const intervals = times && clockRanges(times);
    if (!intervals || publishedDays.has(day)) throw new Error("Invalid Furuboda public swim hours: " + row);
    publishedDays.add(day);
    week[weekdays.indexOf(day)] = intervals;
  }
  if (!week.some(intervals => intervals.length)) throw new Error("Missing Furuboda public swim hours");
  const holidays = rows.some(row => /stängt på röda dagar/iu.test(row))
    ? publicHolidays.map(name => ({ name, kind: "closed" })) : [];
  return { hours: [makeGroup({ label: "Allmänbad", kind: "swim" }, week, source)], holidays };
}

function parseTjarnhedPool($, _venue, source, today) {
  const rows = lines($, $(".template-text p"));
  const swim = makeGroup({ label: "Utomhusbassäng", kind: "swim" }, emptyWeek(), source);
  if (rows.some(text => /Tjärnhedsbadet har nu stängt för denna säsong/iu.test(text))) {
    return { hours: [swim], closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const start = rows.map(text => text.match(/Tjärnhedsbadet öppnar\s+(\d{1,2}\s+\p{L}+)/iu)).find(Boolean);
  const daily = rows.map(text => text.match(/Öppet alla dagar\s+(.*?)\s+t\.?\s*o\.?\s*m\.?\s+(\d{1,2}\/\d{1,2})\s+(20\d{2})/iu)).find(Boolean);
  if (!start || !daily) return { hours: [swim] };
  const [, time, endDate, year] = daily;
  const windows = clockRanges(eslovClock(time));
  if (!windows?.length) throw new Error("Invalid Tjärnhedsbadet opening hours");
  return publishedSummer([{ from: dateOf(start[1], today, year), to: dateOf(endDate, today, year), week: Array(7).fill(windows) }],
    Number(year), today, source);
}

function laholmTable($, pattern) {
  return $("main table").filter((_, node) => pattern.test(normal($(node).children("caption").text()))).first();
}

function laholmIntervals($, cell) {
  const rows = lines($, cell);
  if (rows.some(row => /^stängt$/iu.test(row))) return [];
  const ranges = rows.filter(row => /^\d{1,2}(?:[.:]\d{2})?\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?\**$/u.test(row));
  if (!ranges.length) throw new Error("Missing Laholm opening times");
  return ranges.flatMap(row => {
    const stars = row.match(/\*+$/u)?.[0];
    const value = row.replace(/\*+$/u, "").replace(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/u, "$1.00–$2.00");
    const note = stars === "**" ? "Relaxkväll för vuxna från 16 år" : "Morgonsim, endast motionssim";
    return clockRanges(value).map(interval => stars ? { ...interval, restricted: true, note } : interval);
  });
}

function parseHarjedalenMunicipal($, venue, source, today) {
  const ordinary = $("table").first();
  const week = Array.from({ length: 7 }, () => []);
  const notes = [];
  for (const [label, raw] of tableRows($, ordinary)) {
    const day = weekdays.indexOf(label?.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    if (/babysim/iu.test(label)) {
      notes.push(label + " " + raw);
      continue;
    }
    const intervals = clockRanges(raw ?? "");
    if (intervals === null) throw new Error("Missing opening times for " + venue.name + ": " + label);
    week[day].push(...intervals.map((interval, index) => {
      if (/candle light/iu.test(label) && index === 1) return { ...interval, restricted: true, note: "Candle light swim (18 år)" };
      if (/morgonsim/iu.test(raw) && index === 0) return { ...interval, note: "Morgonsim" };
      return interval;
    }));
  }
  if (!week.some(intervals => intervals.length)) throw new Error("Missing public opening times for " + venue.name);
  const group = makeGroup({ label: "Allmänbad", kind: "swim" }, week, source);
  const exceptions = [];
  const holidayTable = $("table").filter((_, table) => /öppettider under helgdagar/iu.test($(table).find("caption").text())).first();
  const aliases = { "skärtorsdagen": "skärtorsdag", "sista april": "valborgsmässoafton",
    "kristi himmelfärds dag": "kristi himmelsfärd", "sveriges nationaldag": "nationaldagen", "nyrsdagen": "nyårsdagen" };
  for (const year of [Number(today.slice(0, 4)), Number(today.slice(0, 4)) + 1]) {
    const dates = { ...holidayDates(year), nyårsafton: year + "-12-31" };
    for (const [label, time] of tableRows($, holidayTable).slice(1)) {
      const key = label.toLowerCase();
      const date = dates[aliases[key] ?? key];
      if (date && date >= today) addOverride(exceptions, group, date, clockRanges(time ?? ""));
    }
  }

  const closureRange = lines($, $("main p")).map(row => row.match(
    /håller stängt från och med\s+(\d{1,2})(?::[ea])?\s+(\p{L}+\s+20\d{2}).*öppna igen\s+(\d{1,2})(?::[ea])?\s+(\p{L}+\s+20\d{2})/iu)).find(Boolean);
  const from = closureRange && dateOf(closureRange[1] + " " + closureRange[2], today);
  const opens = closureRange && dateOf(closureRange[3] + " " + closureRange[4], today);
  const closure = from && opens && from < opens ? { from, to: addDays(opens, -1), text: "Stängt för juluppehåll", url: source.url } : undefined;
  const visit = notes.length ? { ...venue.visit, notes: [...(venue.visit?.notes ?? []), ...notes] } : venue.visit;
  return { hours: [group], exceptions, closure, visit };
}

function parseRamundbergetSwim($, _venue, source, today) {
  const title = $("h2").filter((_, node) => /^pool, gym\s*&\s*bastu$/iu.test(normal($(node).text()))).first();
  const scope = title.next("div");
  const season = lines($, scope.find("p")).map(row => row.match(/^gäller\s+(\d{1,2}\s+\p{L}+\.?\s+20\d{2})\s*[–-]\s*(\d{1,2}\s+\p{L}+\.?\s+20\d{2})$/iu)).find(Boolean);
  const validFrom = season && dateOf(season[1], today);
  const validTo = season && dateOf(season[2], today);
  const week = emptyWeek();
  const rows = scope.find("li").toArray().map(node =>
    $(node).find("p").toArray().map(p => normal($(p).text())).join(" "));
  for (const row of rows) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day >= 0) week[day] = clockRanges(row);
  }
  if (!validFrom || !validTo || validFrom > validTo || week.some(day => day === null)) {
    throw new Error("Incomplete Ramundberget pool season");
  }
  const closure = today < validFrom ? { from: today, to: addDays(validFrom, -1), text: "Stängt fram till publicerad säsongsöppning", url: source.url } : undefined;
  const group = makeGroup({ label: "Poolentré", kind: "swim", poolLength: 15 }, week, source);
  const exceptions = [];
  for (const row of rows) {
    if (!/stängt/iu.test(row)) continue;
    for (const year of new Set([Number(validFrom.slice(0, 4)), Number(validTo.slice(0, 4))])) {
      const date = dateOf(row, today, year);
      if (date && validFrom <= date && date <= validTo) addOverride(exceptions, group, date, []);
    }
  }
  return { hours: [{ ...group, validFrom, validTo }], exceptions, closure };
}

function parseVattufjall($, _venue, source, today) {
  const title = heading($, "^säsongen 20\\d{2}/20\\d{2} är");
  const season = normal(title.text()).match(/(20\d{2})\/(20\d{2})\s+är\s+(\d{1,2}\s+\p{L}+)\s*[–-]\s*(\d{1,2}\s+\p{L}+)/iu);
  const validFrom = season && dateOf(season[3], today, Number(season[1]));
  const validTo = season && dateOf(season[4], today, Number(season[2]));
  const week = emptyWeek();
  const exceptions = [];
  const group = makeGroup({ label: "Badentré", kind: "swim" }, week, source);
  for (const [label, day, value] of tableRows($, $("table"))) {
    if (!/^bad och café(?:$|\s)/iu.test(label ?? "") || !day || !value) continue;
    const intervals = clockRanges(value.replace(/[()]/gu, ""));
    if (intervals === null) throw new Error("Unrecognized Vattufjäll opening times");
    if (/avvikande öppettider/iu.test(label)) {
      const date = dateOf(value, today);
      if (date && validFrom && validTo && validFrom <= date && date <= validTo) addOverride(exceptions, group, date, intervals);
      continue;
    }
    const days = day.toLowerCase().split(/\s*[–-]\s*/u).map(name => weekdays.indexOf(name));
    const first = days[0];
    const last = days.at(-1);
    if (first < 0 || last < first) throw new Error("Unrecognized Vattufjäll opening days");
    for (let index = first; index <= last; index++) week[index] = intervals;
  }
  if (!validFrom || !validTo || validTo < validFrom || week.some(day => day === null)) {
    throw new Error("Incomplete Vattufjäll swimming season");
  }
  const closure = today < validFrom ? { from: today, to: addDays(validFrom, -1), text: "Stängt fram till vintersäsongen", url: source.url }
    : today > validTo ? { from: addDays(validTo, 1), text: "Stängt för säsongen", url: source.url } : undefined;
  return { hours: [{ ...group, validFrom, validTo }], exceptions, closure };
}

function parseDoroteaHours($, _venue, source) {
  const title = heading($, "^öppettider från");
  if (!title.length && /simhallen sommarstängt/iu.test(normal($("main").text()))) {
    return { closure: { text: "Stängt för sommaren", url: source.url } };
  }
  const week = emptyWeek();
  for (const row of lines($, title.nextUntil("h2,h3").find("li"))) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day < 0) continue;
    const intervals = row.split(/\s+\/\s+/u).flatMap(part => {
      const times = clockRanges(part);
      if (times === null) throw new Error("Unrecognized Dorotea swimming time");
      const note = part.match(/(?:motionssim|lek och (?:plask|motion))\s*$/iu)?.[0];
      return times.map(interval => note ? { ...interval, note } : interval);
    });
    week[day] = intervals;
  }
  if (week.some(value => value === null)) throw new Error("Incomplete Dorotea swimming schedule");
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, week, source)] };
}

function parseVilhelminaHours($, _venue, source) {
  const section = heading($, "^öppettider simhallen\\s*$").nextUntil("h2,h3");
  const rows = lines($, section);
  const week = emptyWeek();
  for (const row of rows) {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day >= 0) week[day] = clockRanges(row);
  }
  if (week.some(value => value === null)) throw new Error("Unrecognized Vilhelmina swimming schedule");
  const ageRule = rows.join(" ").match(/onsdagar efter kl\.\s*(\d{1,2})[.:](\d{2})\s+inga barn under (\d+) år/iu);
  if (ageRule) {
    const cutoff = minutes(ageRule[1], ageRule[2]);
    week[2] = week[2].flatMap(interval => [
      ...(interval.start < cutoff ? [{ ...interval, end: Math.min(interval.end, cutoff) }] : []),
      ...(cutoff < interval.end ? [{ ...interval, start: Math.max(interval.start, cutoff),
        note: "Från " + ageRule[3] + " år", restricted: true }] : []),
    ]);
  }
  const lapWeek = emptyWeek().map(() => []);
  const morning = lines($, $("main p")).find(row => /^morgonsim:/iu.test(row) && /motionssim i 25\s*meters-bassängen/iu.test(row));
  if (morning) {
    const windows = clockRanges(morning.split(/(?<=\d)\.(?=\s|$)/u)[0]) ?? [];
    for (const [day, name] of weekdays.entries()) {
      if (!morning.toLowerCase().includes(name + "ar")) continue;
      lapWeek[day] = week[day].filter(interval => windows.some(window => window.start === interval.start && window.end === interval.end));
      week[day] = week[day].filter(interval => !lapWeek[day].includes(interval));
    }
  }
  const hours = [makeGroup({ label: "Simhall", kind: "swim" }, week, source)];
  if (lapWeek.some(day => day.length)) hours.push(makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lapWeek, source));
  return { hours };
}

function parseBosonPool($, _venue, source, today) {
  const panel = $("h3").filter((_, node) => normal($(node).text()) === "Öppettider").first().parent();
  const rows = lines($, panel.children("p"));
  const week = parseWeek(rows);
  if (week.some(day => day === null)) throw new Error("Missing Bosön training hall opening hours");
  const updated = $('meta[property="article:modified_time"]').attr("content")?.match(/^20\d{2}-\d{2}-\d{2}/u)?.[0];
  const group = makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 16 }, emptyWeek(), source);
  const exceptions = [];
  if (!updated || !Number.isFinite(Date.parse(updated))) return { hours: [group], exceptions };
  for (const [index, row] of rows.entries()) {
    const listing = row.match(/^(\p{L}+)\s+(\d{1,2}\/\d{1,2})\s+poolen (?:är )?(.+)$/iu);
    if (!listing) continue;
    const date = dateOf(listing[2], updated);
    if (!date || date < today || weekdays[weekday(date)] !== listing[1].toLowerCase()) continue;
    const detail = listing[3];
    const regular = week[weekday(date)];
    if (/^ledig hela dagen[!.]?$/iu.test(detail)) addOverride(exceptions, group, date, regular);
    else if (/^stängd(?: hela dagen)?[!.]?$/iu.test(detail)) addOverride(exceptions, group, date, []);
    else if (/^bokad:/iu.test(detail)) {
      const announced = detail.replace(/^bokad:\s*/iu, "") || rows[index + 1] || "";
      const blocks = clockRanges(announced.replace(/\.$/u, ""));
      if (!blocks?.length) throw new Error("Invalid Bosön pool booking");
      const publicTimes = blocks.reduce((remaining, block) => remaining.flatMap(interval => [
        { start: interval.start, end: Math.min(interval.end, block.start) },
        { start: Math.max(interval.start, block.end), end: interval.end },
      ].filter(({ start, end }) => start < end)), regular);
      addOverride(exceptions, group, date, publicTimes);
    }
  }
  return { hours: [group], exceptions };
}

function parseBreviksbadet($, venue, source, today, factsPage) {
  const rows = lines($, $(".entry-content p"));
  const season = rows.map(row => row.match(/Säsongen\s+(20\d{2}),?\s+håller vi öppet\s+(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})/iu)).find(Boolean);
  const schedule = $("h4,h5,h6").filter((_, node) => normal($(node).text()) === "Pooler och omklädningsrum").first().next("p");
  const poolRows = lines($, schedule);
  const daily = poolRows.find(row => /\balla dagar\b/iu.test(row)) ?? "";
  const windows = clockRanges(daily.replace(/^\d{1,2}\/\d{1,2}\s*[-–]\s*\d{1,2}\/\d{1,2}\s*[-–]\s*/u, ""));
  if (!season || !windows?.length) throw new Error("Missing Breviksbadet pool season");
  const year = Number(season[1]);
  const from = dateOf(season[2], today, year);
  const to = dateOf(season[3], today, year);
  const result = publishedSummer([{ from, to, week: Array(7).fill(windows) }], year, today, source);
  if (poolRows.some(row => /stängt midsommarafton och midsommardagen/iu.test(row))) {
    const { midsommarafton, midsommardagen } = holidayDates(year);
    for (const exception of result.exceptions ?? []) {
      if ([midsommarafton, midsommardagen].includes(exception.from)) exception.intervals = [];
    }
  }
  if (factsPage && !result.closure && result.exceptions?.length) {
    const factsUrl = new URL(venue.factsUrl, venue.url).href;
    const schedule = breviksbadetPublicLanes(factsPage, factsUrl, today, to, result.exceptions, source.checkedAt);
    if (schedule) result.schedules = [schedule];
  }
  return result;
}

function breviksbadetPublicLanes($, url, today, seasonEnd, exceptions, checkedAt) {
  const timeRange = String.raw`(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})`;
  const pattern = new RegExp(String.raw`^Vi har ([1-9]\d?) banor avspärrade för motionssim ${timeRange} och ${timeRange}\. Övrig tid är ([1-9]\d?) ban(?:a|or) tillgänglig(?:a)? för motionssim\b`, "iu");
  const matches = lines($, $(".entry-content p")).map(line => line.match(pattern)).filter(Boolean);
  if (matches.length !== 1) return;
  const reading = matches[0];
  const [, peakCount, firstHour, firstMinute, middayHour, middayMinute,
    eveningHour, eveningMinute, finalHour, finalMinute, otherCount] = reading;
  const morningStart = minutes(firstHour, firstMinute), morningEnd = minutes(middayHour, middayMinute);
  const eveningStart = minutes(eveningHour, eveningMinute), eveningEnd = minutes(finalHour, finalMinute);
  if (!(morningStart < morningEnd && morningEnd <= eveningStart && eveningStart < eveningEnd && eveningEnd <= 1440)) return;
  const shared = /barn leker i bassängen/iu.test(reading.input) ? ["Barn kan leka i bassängen"] : [];
  const allocations = [
    { start: 0, end: morningStart, publicLanes: Number(otherCount), activities: shared },
    { start: morningStart, end: morningEnd, publicLanes: Number(peakCount), activities: [] },
    { start: morningEnd, end: eveningStart, publicLanes: Number(otherCount), activities: shared },
    { start: eveningStart, end: eveningEnd, publicLanes: Number(peakCount), activities: [] },
    { start: eveningEnd, end: 1440, publicLanes: Number(otherCount), activities: shared },
  ];
  const horizon = addDays(today, 6);
  const to = seasonEnd < horizon ? seasonEnd : horizon;
  const windows = exceptions.filter(({ from }) => from >= today && from <= to)
    .flatMap(({ from: date, intervals }) => intervals.flatMap(interval => allocations.flatMap(allocation => {
      const start = Math.max(interval.start, allocation.start), end = Math.min(interval.end, allocation.end);
      return start < end ? [{ ...allocation, date, start, end }] : [];
    })));
  if (windows.length) return { title: "Motionssim och information", url, from: today, to, length: 25, windows, checkedAt };
}

function parseIdreFjallPool($, _venue, source, today) {
  const panel = $(".text-list__inner").filter((_, node) => normal($(node).children("h3").text()) === "Öppettider").first();
  if (!panel.length) throw new Error("Missing Idre Fjäll outdoor pool schedule");
  if (/Stängt för säsongen/iu.test(panel.text())) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const blocks = panel.find(".text-list__item").toArray().flatMap(node => {
    const item = $(node);
    const period = normal(item.find("h4").text()).match(/^(\d{1,2})(?:\s+(\p{L}+))?\s*[-–]\s*(\d{1,2}\s+(\p{L}+))(?:\s+(20\d{2}))?$/u);
    if (!period) return [];
    const year = Number(period[5]) || undefined;
    const from = dateOf(period[1] + " " + (period[2] ?? period[4]), today, year);
    const to = dateOf(period[3], today, year);
    const rows = lines($, item.find(".text-list__item-description p")).map(row => row
      .replace(/^(?:[Bb]adet|[Pp]oolen)(?:\s+är öppet)?:?\s*/u, "")
      .replace(/^Alla dagar/iu, "Måndag–söndag")
      .replace(/\s+kl\.?\s*/iu, " "));
    const week = parseWeek(rows);
    return from && to && week.every(day => day !== null) ? [{ from, to, week }] : [];
  });
  if (!blocks.length) return { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)] };
  return publishedSummer(blocks, Number(blocks[0].from.slice(0, 4)), today, source);
}

function parseLaholmIndoor($, _venue, source, today) {
  const specifications = [
    { label: "Bassänger", kind: "swim", poolKind: "lap", table: /^Bassänger$/iu, column: 1 },
    { label: "Badland och bubbelpool", kind: "swim", poolKind: "leisure", table: /^Bassänger$/iu, column: 2 },
    { label: "Friskvårdsgym", kind: "gym", table: /^Friskvårdsgym$/iu, column: 1 },
  ];
  const hours = specifications.map(spec => {
    const week = emptyWeek();
    const table = laholmTable($, spec.table);
    table.find("tr").each((_, node) => {
      const cells = $(node).children("td");
      const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
      if (day >= 0) week[day] = laholmIntervals($, cells.eq(spec.column));
    });
    return makeGroup(spec, week, source);
  });

  const exceptions = [];
  const holidayTable = laholmTable($, /^Jullovsschema$/iu);
  const season = normal(holidayTable.prev("p").text()).match(/\b(\d{1,2} \p{L}+ 20\d{2})\s*[-–]\s*(\d{1,2} \p{L}+ 20\d{2})\b/u);
  if (season) {
    const start = dateOf(season[1], today);
    const end = dateOf(season[2], today);
    holidayTable.find("tr").each((_, node) => {
      const cells = $(node).children("td");
      const label = normal(cells.first().text());
      const day = label.match(/^\d{1,2}\/(\d{1,2})$/u);
      if (!day) return;
      const year = Number(day[1]) < Number(start.slice(5, 7)) ? end.slice(0, 4) : start.slice(0, 4);
      const date = dateOf(label, today, year);
      const sessions = laholmIntervals($, cells.eq(2));
      addOverride(exceptions, hours[0], date, sessions);
      addOverride(exceptions, hours[1], date, sessions.filter(interval => !interval.restricted));
      addOverride(exceptions, hours[2], date, sessions.map(({ start, end }) => ({ start, end })));
    });
  }
  $("main h2").each((_, node) => {
    const label = normal($(node).text());
    if (!/^\d{1,2} \p{L}+$/u.test(label)) return;
    const date = dateOf(label, today);
    const text = lines($, $(node).nextUntil("h2")).join(" ");
    const morning = text.match(/Endast morgonsim .*? är öppet klockan (.+?)(?:\s|$)/iu);
    const sessions = morning && clockRanges(morning[1]);
    if (!date || !sessions) return;
    addOverride(exceptions, hours[0], date, sessions.map(interval => ({ ...interval, restricted: true, note: "Morgonsim, endast motionssim" })));
    addOverride(exceptions, hours[1], date, []);
    addOverride(exceptions, hours[2], date, sessions);
  });
  return { hours, exceptions };
}

function parseLaholmOutdoors($, venue, source, today) {
  const table = laholmTable($, new RegExp("^" + venue.name + " 20\\d{2}$", "iu"));
  const year = Number(table.children("caption").text().match(/20\d{2}/u)?.[0]);
  const season = normal(table.prev("p").text()).split(/\s+[-–]\s+/u);
  const from = dateOf(season[0], today, year);
  const to = dateOf(season[1] ?? "", today, year);
  const week = parseWeek(tableRows($, table).slice(1).map(([day, time]) => day.replace(/\*$/u, "") + " " + time));
  if (!year) throw new Error("Missing Laholm outdoor pool schedule");
  const result = publishedSummer([{ from, to, week }], year, today, source);
  const holiday = normal(table.nextAll("p").slice(0, 2).text());
  if (/midsommarafton[^.!?]*stängt/iu.test(holiday) && result.exceptions) {
    const date = holidayDates(year).midsommarafton;
    result.exceptions = result.exceptions.filter(exception => exception.from !== date);
    if (date >= from && date <= to) addOverride(result.exceptions, result.hours[0], date, []);
  }
  return result;
}

function tierpCalendarWeekMatches(text, week) {
  const match = text.match(/v(?:eck(?:a|orna))?\.?\s*([\d,\s–-]*\d)(?:\s*\(ej\s*v?\.?\s*(\d+)\))?/iu);
  return !match || Number(match[2]) !== week && [...match[1].matchAll(/(\d+)(?:\s*[-–]\s*(\d+))?/gu)]
    .some(([, from, to]) => week >= Number(from) && week <= Number(to ?? from));
}

function parseTierpHours($, venue, source, today) {
  const group = makeGroup({ label: venue.swimLabel ?? "Bad", kind: "swim" }, emptyWeek(), source);
  const dated = new Map();
  let lastSummerDay;
  let foundTable = false;
  const title = venue.facilityId ? "Vendelbadet" : venue.name;
  for (const header of $("main h2").toArray()) {
    const season = normal($(header).text()).match(/^Öppettider (våren|sommaren|hösten) (20\d{2})$/iu);
    if (!season || !venue.tierpSeasons.includes(season[1])) continue;
    const year = Number(season[2]);
    if (year < Number(today.slice(0, 4)) - 1) continue;
    for (const section of $(header).closest(".lp-decoration-facts").find(".sv-collapsible-content").toArray()) {
      const area = $(section);
      const table = area.find("table").first();
      if (normal(area.find("h3").first().text()) !== title || !table.length) continue;
      const calendar = normal(area.text());
      const dates = calendar.match(/Öppettiderna gäller\s+(?:från\s+)?(\d{1,2}\s+[\p{L}]+)(?:\s*[-–]\s*(\d{1,2}\s+[\p{L}]+))?/iu);
      const from = dateOf(dates?.[1] ?? "", today, year);
      const to = dates?.[2] ? dateOf(dates[2], today, year) : from && year + "-12-31";
      if (!from || !to || from > to) throw new Error("Unrecognized Tierp swimming season dates");
      const cutoff = Number(calendar.match(/Kassan och bassängerna stänger\s+(\d+)\s+min/iu)?.[1]);
      if (!cutoff || cutoff > 60) throw new Error("Unrecognized Tierp pool closing time");
      const rows = table.find("tr").toArray().flatMap(row => {
        const cells = $(row).children("td");
        const label = normal(lines($, cells.eq(0)).join(" "));
        const weekDay = label.match(weekdayStart)?.[0].toLowerCase();
        if (!weekDay || cells.length !== 2) return [];
        const intervals = lines($, cells.eq(1)).flatMap(line => clockRanges(line) ?? []);
        if (!intervals.length) return [];
        const exactDays = [...label.matchAll(/\b\d{1,2}\/\d{1,2}\b/gu)].map(match => dateOf(match[0], today, year));
        return [{ label, weekDay, intervals, exactDays }];
      });
      if (!rows.length) throw new Error("Unrecognized Tierp public swim table");
      foundTable = true;
      if (year < Number(today.slice(0, 4))) continue;
      const specialDays = new Map([...calendar.matchAll(/(\d{1,2}\s+[\p{L}]+)\s+kl\.\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/gu)]
        .map(([, date, range]) => [dateOf(date, today, year), clockRanges(range)]));
      const swimSchool = calendar.match(/Under veck(?:a|orna)\s+([\d–-]+\s*\(ej\s*v?\.?\s*\d+\))[^.]*?reserverad för simskola kl\s*(\d{1,2}[.:]\d{2})[-–](\d{1,2}[.:]\d{2})/iu);
      const springSchool = /under veckorna\s+([\d–-]+\s*\(ej\s*v?\.?\s*\d+\))\s+pågår simundervisning och hela bassängen är reserverad/iu.exec(calendar);
      if (venue.environment === "outdoor" && (!lastSummerDay || to > lastSummerDay)) lastSummerDay = to;
      for (let date = from; date <= to; date = addDays(date, 1)) {
        const weekDay = weekdays[(new Date(date).getUTCDay() + 6) % 7];
        const week = Math.floor((Date.parse(date) - Date.parse(isoWeekStart(year, 1))) / 604800000) + 1;
        const regular = rows.find(row => row.weekDay === weekDay && (!row.exactDays.length || row.exactDays.includes(date)) &&
          tierpCalendarWeekMatches(row.label, week))?.intervals ?? [];
        const hours = specialDays.get(date) ?? regular;
        const open = hours.flatMap((interval, index) => {
          if (venue.id === "aspenbadet" && interval.end === 540) {
            return /under juli månad erbjuder vi inget morgonsim/iu.test(calendar) && date.slice(5, 7) === "07" ? [] : [interval];
          }
          let end = interval.end - (index === hours.length - 1 ? cutoff : 0);
          if (venue.id === "vendelbadet" && weekDay === "tisdag") {
            if (index === 0 && swimSchool && tierpCalendarWeekMatches("vecka " + swimSchool[1], week)) {
              end = Math.min(end, clockRanges(swimSchool[2] + "-" + swimSchool[3])[0].start);
            }
            if (index === 1 && springSchool && tierpCalendarWeekMatches("vecka " + springSchool[1], week)) return [];
          }
          return end > interval.start ? [{ start: interval.start, end }] : [];
        });
        dated.set(date, combineSwimWindows(open));
      }
    }
  }
  if (!foundTable) throw new Error("No recognized Tierp schedule found");
  const exceptions = [];
  for (const [date, intervals] of dated) addOverride(exceptions, group, date, intervals);
  const closure = lastSummerDay && today > lastSummerDay ? {
    from: addDays(lastSummerDay, 1), to: lastSummerDay.slice(0, 4) + "-12-31", text: "Stängt för säsongen", url: source.url,
  } : undefined;
  return { hours: [group], exceptions, closure };
}

function parseRorholmsbadet($, venue, source, today) {
  const text = normal($("main").text());
  if (!text.includes("Priser dagspass")) throw new Error("Unrecognized Rörholmsbadet public admission page");
  const dates = text.match(/Poolen (?:är|håller) öppen från\s+(\d{1,2}\s+[\p{L}]+)\s+(?:till och med|till)\s+(?:den\s+)?(\d{1,2}\s+[\p{L}]+)\s+(20\d{2})/iu);
  const daily = text.match(/Poolen är öppen varje dag kl\.?\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})/iu);
  const intervals = daily && clockRanges(daily[1]);
  const group = makeGroup({ label: "Utomhusbad", kind: "swim" }, emptyWeek(), source);
  if (dates && intervals?.length) {
    const validFrom = dateOf(dates[1], today, Number(dates[3]));
    const validTo = dateOf(dates[2], today, Number(dates[3]));
    if (!validFrom || !validTo || validFrom > validTo) throw new Error("Unrecognized Rörholmsbadet pool season dates");
    return { hours: [{ ...group, validFrom, validTo, week: Array(7).fill(intervals) }] };
  }
  const closingNotice = /Poolen håller öppet till och med den \d{1,2}\s+[\p{L}]+\s+och öppnar igen till nästa sommar/iu.test(text);
  return {
    hours: [group],
    ...(closingNotice && { closure: { text: "Stängt för säsongen", url: source.url } }),
    ...(daily && { visit: { notes: [...venue.visit.notes, "Campingen anger kl. " + daily[1] + " under badsäsongen."] } }),
  };
}

function parseKostaCamping($, _venue, source, today) {
  const heading = $("h2,h3,h4").filter((_, node) => /^Öppettider Säsongen 20\d{2}$/iu.test(normal($(node).text()))).first();
  const year = Number(normal(heading.text()).slice(-4));
  const line = normal(heading.next("p").text());
  const dates = line.match(/^Alla dagar\s*[-–]\s*(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+)\s*[-–]\s*kl\.?\s*(.+)$/iu);
  const intervals = dates && clockRanges(dates[3].replace(/\.$/u, ""));
  if (!year || !intervals?.length) throw new Error("Missing Kosta Bad & Camping summer pool hours");
  const from = dateOf(dates[1], today, year);
  const to = dateOf(dates[2], today, year);
  if (!from || !to || from > to) throw new Error("Invalid Kosta Bad & Camping swimming season");
  if (today > to) return { closure: { from: addDays(to, 1), text: "Stängt för säsongen", url: source.url } };
  return publishedSummer([{ from, to, week: Array(7).fill(intervals) }], year, today, source);
}


function parseGylleneHornetHours($, _venue, source) {
  const section = heading($, "^Öppettider för pool och relax$");
  const daily = lines($, section.nextUntil("h2,h3", "p")).find(row => /^Alla dagar:/iu.test(row));
  const intervals = daily && clockRanges(daily);
  if (!intervals?.length || !heading($, "^Entré till pool och relax för dagsgäster$").length) {
    throw new Error("Missing published public swimming hours for Gyllene Hornet");
  }
  return { hours: [makeGroup({ label: "Inomhuspoolen", kind: "swim", poolKind: "lap", poolLength: 20 },
    weekdays.map(() => intervals), source)] };
}

function parseKostaLodge($, _venue, source, today) {
  const pool = $("p").filter((_, node) => /^Öppettider för pool(?:område|,|$)/iu.test(normal($(node).text()))).first();
  if (!pool.length) throw new Error("Missing Kosta Lodge pool hours section");
  const rows = lines($, pool.parent().children("p"));
  const explicitClosure = rows.some(row => /pool(?:en|erna) (?:är )?stäng[dt]a? för säsongen/iu.test(row));
  const winterOnly = /under vintersäsongen är endast badtunnor och bastu öppna/iu.test(rows.join(" "));
  const winter = ["12", "01", "02"].includes(today.slice(5, 7));
  if (explicitClosure || (winterOnly && winter)) {
    return { closure: { text: "Stängt för säsongen", url: source.url } };
  }
  const opened = rows.some(row => /pool(?:en|erna) är öpp(?:en|na)/iu.test(row));
  const group = makeGroup({ label: "Utomhusbassänger", kind: "swim" }, emptyWeek(), source);
  if (winterOnly && !opened) return { hours: [group] };
  const normalizeDays = rows.map(row => row.replace(/^(\p{L}+)\s*[-–]\s*(\p{L}+)(?=\s+\d)/u, (range, begin, end) => {
    const first = weekdays.findIndex(day => day.startsWith(begin.toLowerCase()));
    const last = weekdays.findIndex(day => day.startsWith(end.toLowerCase()));
    if (first < 0 || last < 0) return range;
    return first <= last ? weekdays[first] + "–" + weekdays[last] : [...weekdays.slice(first), ...weekdays.slice(0, last + 1)].join(" och ");
  }));
  const daily = rows.find(row => /^alla dagar\b/iu.test(row));
  group.week = daily ? Array(7).fill(clockRanges(daily)) : parseWeek(normalizeDays);
  if (group.week.some(day => day === null)) throw new Error("Incomplete Kosta Lodge pool hours");
  return { hours: [group] };
}

function parseVirdaHours($, _venue, source, today) {
  const table = $("main table").filter((_, node) => {
    const header = $(node).find("tr").first().text();
    return /Reception/u.test(header) && /Varmbassäng/u.test(header);
  }).first();
  const specs = [
    { label: "Reception", kind: "entry" },
    { label: "Gym", kind: "gym" },
    { label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Varmbassäng", kind: "swim", poolKind: "teaching" },
  ];
  const week = specs.map(emptyWeek);
  const adultNote = "Endast motionssim för vuxna";
  table.find("tr").each((_, row) => {
    const cells = $(row).children("td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) return;
    for (let column = 0; column < specs.length; column++) {
      const entries = lines($, cells.eq(column + 1));
      const parsed = [];
      let found = false;
      for (const entry of entries) {
        if (/\babonnerad\b/iu.test(entry)) continue;
        const [ordinary, note] = entry.split(/\*+/u);
        const windows = clockRanges(ordinary);
        if (windows === null) continue;
        found = true;
        const restriction = note && clockRanges(note.replace(/\.$/u, ""))?.[0];
        for (const window of windows) {
          if (restriction && restriction.start < window.end && restriction.end > window.start) {
            parsed.push(...[
              { ...window, end: Math.min(window.end, restriction.start) },
              { start: Math.max(window.start, restriction.start), end: Math.min(window.end, restriction.end), restricted: true, note: adultNote },
              { ...window, start: Math.max(window.start, restriction.end) },
            ].filter(value => value.start < value.end));
          } else {
            parsed.push(column === 3 && note !== undefined ? { ...window, restricted: true, note: adultNote } : window);
          }
        }
      }
      if (found) week[column][day] = parsed;
    }
  });
  const hours = specs.map((spec, index) => makeGroup(spec, week[index], source));
  const holidays = [];
  const exceptions = [];
  const notes = lines($, $("main p"));
  const closed = notes.find(line => /^Stängt:/iu.test(line));
  const opened = notes.find(line => /^Öppet \d{1,2}[.:]\d{2}.*(?:trettondagen|påskdagen)/iu.test(line));
  const year = Number(today.slice(0, 4));
  const holidayNames = Object.keys(holidayDates(year));
  for (const name of holidayNames) {
    const officialName = name === "kristi himmelsfärd" ? "kristi himmelsfärdsdag" : name;
    const mentioned = text => new RegExp("(?<!\\p{L})" + officialName + "(?!\\p{L})", "iu").test(text ?? "");
    if (mentioned(closed)) holidays.push({ name, kind: "closed" });
    if (!mentioned(opened)) continue;
    const intervals = clockRanges(opened);
    for (const candidate of [year, year + 1]) {
      const date = holidayDates(candidate)[name];
      hours.forEach(group => addOverride(exceptions, group, date, intervals));
    }
  }
  const notices = [];
  for (const text of lines($, $(".faktaruta p"))) {
    const end = text.match(/stänger både badet och gymmet kl\.\s*(\d{1,2})[.:](\d{2})/iu);
    const closedWindow = text.match(/\((\d{1,2})[- ](\p{L}+)\).*simhallen STÄNGD mellan (.+?)(?:\s*\(|$)/iu);
    if (end) {
      const dates = [...text.matchAll(/\b(\d{1,2} \p{L}+)/gu)].map(match => dateOf(match[1], today)).filter(Boolean);
      for (const date of dates) {
        hours.forEach(group => exceptions.push({ label: group.label, kind: group.kind, from: date, to: date, cap: minutes(end[1], end[2]) }));
      }
      if (dates.length) notices.push({ text, from: dates[0], to: dates.at(-1), url: source.url });
    } else if (closedWindow) {
      const date = dateOf(closedWindow[1] + " " + closedWindow[2], today);
      const interruption = clockRanges(closedWindow[3])?.[0];
      if (!date || !interruption) continue;
      const day = (new Date(date).getUTCDay() + 6) % 7;
      for (const group of hours.filter(group => group.kind === "swim")) {
        const windows = group.week[day]?.flatMap(window => [
          { ...window, end: Math.min(window.end, interruption.start) },
          { ...window, start: Math.max(window.start, interruption.end) },
        ].filter(value => value.start < value.end));
        if (windows) addOverride(exceptions, group, date, windows);
      }
      notices.push({ text, from: date, to: date, url: source.url });
    }
  }
  return { hours, holidays, exceptions, notices };
}

function parseVislandabadet($, _venue, source, today) {
  const closed = heading($, "Vislandabadet.*stängt för (?:i år|säsongen)");
  if (closed.length) return { closure: { text: "Stängt för säsongen", url: source.url } };
  const title = heading($, "^Öppettider(?:$|.*Vislandabadet)");
  const rows = lines($, title.nextUntil("h2,h3").filter("p,ul,table"));
  const season = rows.map(row => row.match(/\b(\d{1,2} \p{L}+)(?: 20\d{2})?\s*(?:[-–]|till)\s*(\d{1,2} \p{L}+)(?: (20\d{2}))?/iu)).find(Boolean);
  const year = Number(season?.[3] ?? today.slice(0, 4));
  const daily = rows.find(row => /^(?:alla dagar|dagligen)/iu.test(row));
  const week = daily ? Array(7).fill(clockRanges(daily)) : parseWeek(rows);
  if (season && week.every(day => day !== null)) return publishedSummer([
    { from: dateOf(season[1], today, year), to: dateOf(season[2], today, year), week },
  ], year, today, source);
  return { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)] };
}

function ljungbyListWeek(rows, sparse = false) {
  const week = parseWeek(rows.map(row => row.replace(/\bkl\.\s*/giu, "").replace(/^(\p{L}+)\.(?=\s)/u, "$1")
    .replace(/(?<![\d.:])(\d{1,2})\s*[-–]\s*(\d{1,2})(?![\d.:])/gu, "$1.00–$2.00")
    .replace(/\.$/u, "")));
  if (!week.some(intervals => intervals?.length)) throw new Error("Missing Ljungby public swimming hours");
  return sparse ? week.map(intervals => intervals ?? []) : week;
}

function parseLjungbySmallPool($, _venue, source) {
  const rows = lines($, heading($, "^Öppettider$").next("ul"));
  return { hours: [makeGroup({ label: "Simhall", kind: "swim" }, ljungbyListWeek(rows, true), source)] };
}

function ljungbyInterruptions(windows, interruptions, note) {
  return interruptions.reduce((intervals, interruption) => intervals.flatMap(window => {
    if (interruption.end <= window.start || interruption.start >= window.end) return [window];
    return [
      { ...window, end: Math.min(window.end, interruption.start) },
      ...(note ? [{ start: Math.max(window.start, interruption.start), end: Math.min(window.end, interruption.end), restricted: true, note }] : []),
      { ...window, start: Math.max(window.start, interruption.end) },
    ].filter(interval => interval.start < interval.end);
  }), windows);
}

function parseLjungbyIndoor($, _venue, source, today) {
  const table = heading($, "^Öppettider$").next("table");
  const specs = [
    { label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 },
    { label: "Äventyrsdel", kind: "swim", poolKind: "leisure" },
  ];
  const rows = tableRows($, table).slice(1);
  const hours = specs.map((spec, index) => makeGroup(spec, weekdays.map(day => {
    const cells = rows.find(row => row[0].toLowerCase() === day);
    const text = cells?.[index + 1]?.replace(/(?<=\d),(?=\d{2}\b)/gu, ".") ?? "";
    const windows = clockRanges(text);
    const relax = text.match(/\((Relaxsim[^()]*)\)/iu)?.[1];
    return windows && relax ? ljungbyInterruptions(windows, clockRanges(relax) ?? [], "Relaxsim från 8 år i vuxens sällskap") : windows;
  }), source));
  const exceptions = [];
  const notices = [];
  const special = heading($, "^Avvikande öppettider").next("ul").children("li");
  for (const published of special.toArray().map(node => lines($, node).join(" "))) {
    const text = published.replace(/\.$/u, "");
    const openingWeeks = text.match(/^(\p{L}+) följande veckor öppnar badet kl\.\s*(\d{1,2})[.:](\d{2}):\s*vecka ([\d, och]+)\s+(20\d{2})$/iu);
    const dated = openingWeeks ? [...openingWeeks[4].matchAll(/\d+/gu)].map(match =>
      addDays(isoWeekStart(Number(openingWeeks[5]), Number(match[0])), weekdays.indexOf(openingWeeks[1].toLowerCase().replace(/ar$/u, ""))))
      : [dateOf(text, today)].filter(Boolean);
    if (!dated.length) continue;
    const end = text.match(/\bstänger.*?kl\.\s*(\d{1,2})[.:](\d{2})/iu);
    const closed = /\bstäng[dt]\b/iu.test(text);
    const closedWindows = closed ? clockRanges(text) : null;
    for (const date of dated) {
      const dayIndex = (new Date(date).getUTCDay() + 6) % 7;
      for (const group of hours) {
        const regular = group.week[dayIndex] ?? [];
        if (openingWeeks) addOverride(exceptions, group, date, regular
          .map(window => ({ ...window, start: Math.max(window.start, minutes(openingWeeks[2], openingWeeks[3])) }))
          .filter(window => window.start < window.end));
        else if (end) addOverride(exceptions, group, date, regular
          .map(window => ({ ...window, end: Math.min(window.end, minutes(end[1], end[2])) }))
          .filter(window => window.start < window.end));
        else if (closed) addOverride(exceptions, group, date, ljungbyInterruptions(regular, closedWindows?.length ? closedWindows : [{ start: 0, end: 1440 }]));
      }
      notices.push({ from: date, to: date, text: published, url: source.url });
    }
  }
  return { hours, exceptions, notices };
}

function parseLjungbyOutdoor($, venue, source, today) {
  const title = heading($, "^" + venue.name + "(?:,| i |$)");
  if (!title.length) throw new Error("Missing municipal outdoor pool section");
  const portlet = title.closest(".sv-text-portlet");
  const content = portlet.length ? portlet.add(portlet.nextUntil(".sv-text-portlet:has(h2)", ".sv-text-portlet")) : title.nextUntil("h2");
  const text = lines($, content.filter("p,h3").add(content.find("p,h3")));
  const end = text.map(line => line.match(/\b(?:till och med|stänger för säsongen)\s+(\d{1,2} \p{L}+ 20\d{2})/iu)?.[1]).find(Boolean);
  const last = end && dateOf(end, today);
  const closed = text.some(line => /är stängt för säsongen\b/iu.test(line));
  if (closed || last && today > last) return { closure: {
    ...(last ? { from: addDays(last, 1) } : {}), text: "Stängt för säsongen", url: source.url,
  } };
  const schedule = lines($, content.filter("ul").find("li").add(content.find("ul li")));
  const week = schedule.length ? ljungbyListWeek(schedule) : emptyWeek();
  const group = makeGroup({ label: "Bassäng", kind: "swim", poolLength: 50, poolKind: "lap" }, week, source);
  const starts = text.map(line => line.match(/öppnar(?: för säsongen)?(?: den)?\s+(\d{1,2} \p{L}+(?: 20\d{2})?)/iu)?.[1]).find(Boolean);
  const opens = starts && dateOf(starts, today, Number(last?.slice(0, 4)) || undefined);
  if (opens) group.validFrom = opens;
  if (last) group.validTo = last;
  return { hours: [group] };
}

function parseSkurupOutdoor($, venue, source, today) {
  const seasonal = parseSeason($, venue, source, today);
  if (seasonal.closure) return seasonal;
  const rows = tableRows($, $("table").first()).map(([label, range = ""]) => label + " " + range);
  const week = parseWeek(rows);
  if (week.some(day => day === null) || !week.some(day => day.length)) {
    throw new Error("Missing Skurup public outdoor timetable");
  }
  return { hours: [makeGroup({ label: "Friluftsbad", kind: "swim" }, week, source)] };
}

function parseMarkarydIndoor($, _venue, source, today) {
  const title = normal($("main h1").first().text());
  const rows = lines($, $("main p"));
  const closed = [title, ...rows.slice(0, 2)].find(row =>
    /^Hannabadet (?:är (?:tillfälligt |för närvarande )?stängt|stängt för)/iu.test(row));
  if (closed) return { closure: { text: closed, url: source.url } };

  const rules = facilityPageText($, "Viktig information");
  const visit = { notes: [
    rules.some(row => /^Medtag eget hänglås\.$/iu.test(row)) && "Ta med eget hänglås.",
    rules.some(row => /^Alla betalar inträde och byter om, även de som inte badar\.$/iu.test(row)) &&
      "Alla besökare betalar inträde och byter om, även de som inte badar.",
    rules.some(row => /^Vuxna till icke simkunniga barn måste vara i vattnet\s*\./iu.test(row)) &&
      "Vuxna som följer med barn som inte kan simma måste vara med i vattnet.",
  ].filter(Boolean) };
  const week = parseWeek(rows);
  const weekdayRange = rows.find(row => /^tisdag\s*[-–]\s*fredag\b/iu.test(row));
  if (weekdayRange) for (const day of [1, 2, 3, 4]) week[day] = clockRanges(weekdayRange);
  if (week.slice(1).some(day => day === null)) throw new Error("Missing Hannabadet public opening hours");
  week[0] ??= [];

  for (const row of rows.filter(row => /^morgonsim\b/iu.test(row))) {
    const windows = clockRanges(row);
    if (!windows) continue;
    for (const [day, name] of weekdays.entries()) {
      if (row.toLowerCase().includes(name)) week[day].unshift(...windows.map(window => ({ ...window, note: "Morgonsim" })));
    }
  }
  for (const row of rows.filter(row => /^(?:simskola|vattengympa)\b.*båda bassängerna/iu.test(row))) {
    const day = weekdays.findIndex(name => row.toLowerCase().includes(name));
    const pause = brahogsbadetRanges(row)?.[0];
    if (day < 0 || !pause) continue;
    week[day] = week[day].flatMap(window => [
      { ...window, end: Math.min(window.end, pause.start) },
      { ...window, start: Math.max(window.start, pause.end) },
    ].filter(span => span.start < span.end));
  }
  const adults = rows.find(row => /endast vuxna efter\s+\d{1,2}[.:]\d{2}/iu.test(row));
  const cutoff = adults?.match(/efter\s+(\d{1,2})[.:](\d{2})/iu);
  if (cutoff) {
    const after = minutes(cutoff[1], cutoff[2]);
    for (const [day, name] of weekdays.entries()) {
      if (!adults.toLowerCase().includes(name)) continue;
      week[day] = week[day].flatMap(window => [
        { ...window, end: Math.min(window.end, after) },
        { start: Math.max(window.start, after), end: window.end, restricted: true, note: "Endast vuxna" },
      ].filter(span => span.start < span.end));
    }
  }

  const group = makeGroup({ label: "Bassäng", kind: "swim" }, week, source);
  const month = title.match(/^Hannabadet\s+(\p{L}+)(?:\s+(20\d{2}))?$/iu);
  if (month && months.includes(month[1].slice(0, 3).toLowerCase())) {
    const updated = lines($, $("span:has(> strong)")).find(row => /^Senast uppdaterad:/iu.test(row));
    const publication = updated && dateOf(updated, today);
    if (!month[2] && !publication) throw new Error("Missing Hannabadet timetable publication date");
    group.validFrom = dateOf("1 " + month[1], publication ?? today, Number(month[2]) || undefined);
    const nextMonth = new Date(group.validFrom);
    nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
    group.validTo = addDays(nextMonth.toISOString().slice(0, 10), -1);
    if (group.validTo < today) return { hours: [group], visit, notices: [{
      text: "De publicerade badtiderna gäller en tidigare period. Kontakta Hannabadet för aktuella tider.", url: source.url,
    }] };
  }
  return { hours: [group], visit };
}

function parseMarkarydOutdoor($, _venue, source, today) {
  const title = normal($("main h1").first().text());
  const published = lines($, $("main p")).find(row => /öppettider.*20\d{2}-\d{2}-\d{2}/iu.test(row));
  const period = published?.match(/(20\d{2}-\d{2}-\d{2}).*till(?: och med)?.*?(20\d{2}-\d{2}-\d{2})/iu);
  const closes = title.match(/stänger för säsongen den (\d{1,2}\/\d{1,2})[-/](\d{2}|\d{4})$/iu);
  const closeYear = closes && Number(closes[2]) + (closes[2].length === 2 ? 2000 : 0);
  const end = period?.[2] ?? (closes && dateOf(closes[1], today, closeYear));
  if ((end && today > end) || /stängt för säsongen/iu.test(title)) {
    return { closure: { ...(end ? { from: addDays(end, 1) } : {}), text: "Stängt för säsongen", url: source.url } };
  }
  const opens = title.match(/öppnar för säsongen(?: den)? (20\d{2}-\d{2}-\d{2}|\d{1,2} \p{L}+(?: 20\d{2})?)/iu)?.[1];
  const start = period?.[1] ?? (opens && (/^20\d{2}-/u.test(opens) ? opens : dateOf(opens, today)));
  if (!start) return { hours: [makeGroup({ label: "Bassäng", kind: "swim" }, emptyWeek(), source)] };
  const rows = $("main table").toArray().map(table => tableRows($, table)).find(table => table[0]?.[0] === "Dag");
  const week = weekdays.map(day => {
    const time = rows?.find(([name]) => name.toLowerCase() === day)?.[1];
    return time ? clockRanges(time.replace(/^(\d{1,2}:\d{2})\s+(\d{1,2}:\d{2})$/u, "$1–$2")) : null;
  });
  if (week.some(value => value === null)) throw new Error("Missing Strömsnäsbadet opening hours");
  const group = makeGroup({ label: "Bassäng", kind: "swim" }, week, source);
  return { hours: [{ ...group, validFrom: start, validTo: end }] };
}

function parseLyckseleHours($, _venue, source, today) {
  const table = $("table").toArray().map(node => tableRows($, node))
    .find(rows => rows.length === 7 && rows.every(([label], day) => label.toLowerCase().startsWith(weekdays[day])));
  if (!table || !/öppettider kassa och bassänger/iu.test($("body").text())) throw new Error("Missing Lycksele swimming schedule");
  const week = table.map(([, time]) => clockRanges(time ?? ""));
  if (week.some(value => value === null)) throw new Error("Unrecognized Lycksele swimming times");
  const swim = makeGroup({ label: "Simhall", kind: "swim" }, week, source);
  const exceptions = [];
  const sunday = table[6][0].match(/\(([^)]+)\)/u)?.[1];
  if (sunday) {
    const dates = sunday.split(/\s*[-–]\s*/u);
    const year = Number(today.slice(0, 4));
    if (dates.length !== 2 || dates.some(date => !dateOf(date, today, year))) throw new Error("Invalid Lycksele Sunday season");
    const intervals = week[6];
    week[6] = [];
    for (const seasonYear of [year - 1, year]) {
      const from = dateOf(dates[0], today, seasonYear);
      let to = dateOf(dates[1], today, seasonYear);
      if (to < from) to = dateOf(dates[1], today, seasonYear + 1);
      for (let date = from > today ? from : today; date <= to && date <= addDays(today, 120); date = addDays(date, 1)) {
        if (new Date(date).getUTCDay() === 0) addOverride(exceptions, swim, date, intervals);
      }
    }
  }
  const children = lines($, $(".paragraph")).find(row => /barnbassängen.*onsdagar.*barn.bad/iu.test(row));
  const hours = [swim];
  if (children) {
    const times = clockRanges(children);
    if (!times?.length) throw new Error("Invalid Lycksele family swim times");
    const family = emptyWeek().fill([]);
    family[2] = times;
    hours.push(makeGroup({ label: "Barnbad", kind: "swim", poolKind: "teaching" }, family, source));
  }
  return { hours, exceptions };
}

function parseKristinebergSeason($, venue, source, today, calendar) {
  const title = normal($("h1").first().text());
  const text = normal($("body").text());
  if (!/kristinebergs simhall/iu.test(title) || !/verksamheten är öppen mellan september och maj/iu.test(text)) {
    throw new Error("Missing Kristineberg municipal season information");
  }
  const year = today.slice(0, 4);
  if (today >= year + "-06-01" && today <= year + "-08-31") {
    return { closure: { from: year + "-06-01", to: year + "-08-31", text: "Sommarstängt", url: source.url } };
  }
  if (!calendar || normal(calendar("h1").text()) !== "Kristinebergs badhus"
    || !calendar('a[href^="tel:"]').toArray().some(node => calendar(node).attr("href").replace(/\D/gu, "") === "095320510")) return {};

  const listing = calendar("div.data:has(> div.days > .day)");
  const attribution = normal(listing.children(".updated").clone().find("a").remove().end().text());
  const days = listing.find("> div.days > .day").toArray();
  // The host credits the facility for its hours and renders four visit dates.
  // Match the explicit dates before interpreting the relative labels.
  if (!/^Öppettiderna är uppdaterade \d{1,2}\/\d{1,2} kl\. \d{1,2}:\d{2} av Kristinebergs badhus$/iu.test(attribution)
    || days.length !== 4) return {};
  const hoursSource = { url: venue.hoursCalendarUrl, checkedAt: source.checkedAt };
  const swim = makeGroup({ label: "Allmänt bad", kind: "swim" }, emptyWeek(), hoursSource);
  const exceptions = [];
  for (const [index, node] of days.entries()) {
    const date = addDays(today, index);
    const expected = index === 0 ? "idag" : index === 1 ? "imorgon"
      : weekdays[weekday(date)] + " " + Number(date.slice(8)) + "/" + Number(date.slice(5, 7));
    const label = normal(calendar(node).children("h3").text()).toLowerCase();
    const range = normal(calendar(node).children(".time").text());
    if (!calendar(node).hasClass("day-" + index) || label !== expected || !/^(?:stängt|\d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2})$/iu.test(range)) return {};
    addOverride(exceptions, swim, date, clockRanges(range));
  }
  return { hours: [swim], exceptions, hoursSource };
}

function parseKalarneTerms($, venue, _source, today, school) {
  const hall = heading($, "^Kälarne$").next("p");
  if (!/^Öppet bad på måndagar och torsdagar under terminstid\b/iu.test(normal(hall.text()))) {
    throw new Error("Missing Kälarne public swim days");
  }
  if (!school) return {};

  const schoolYear = heading(school, "^Läsårsdagar \\d{2}/\\d{2}$");
  const rows = lines(school, schoolYear.next("ul").children("li"));
  const autumn = rows.find(row => /^Hösttermin:/iu.test(row))?.match(/(20\d{2}-\d{2}-\d{2})\s*$/u)?.[1];
  const spring = rows.find(row => /^Vårtermin:/iu.test(row))?.match(/:\s*(20\d{2}-\d{2}-\d{2})\b/u)?.[1];
  if (!autumn || !spring || autumn.slice(5, 7) !== "12" || spring.slice(5, 7) !== "01"
    || Number(spring.slice(0, 4)) !== Number(autumn.slice(0, 4)) + 1
    || ![autumn, spring].every(date => Number.isFinite(Date.parse(date)) && addDays(date, 0) === date)) return {};

  const from = addDays(autumn, 1);
  const to = addDays(spring, -1);
  return to < today || from > to ? {} : { notices: [
    { from, to, text: "Ordinarie öppet bad har uppehåll mellan höst- och vårterminen.", url: venue.hoursCalendarUrl },
  ] };
}

function parseLuftabadet($, _venue, source, today) {
  const page = normal($("main").text() || $("body").text());
  if (!/poolområdet/iu.test(page)) throw new Error("Missing Luftabadet operator page");
  const closedYear = page.match(/hålls (?:tyvärr )?stängt (20\d{2})/iu)?.[1];
  if (closedYear && today <= closedYear + "-12-31") {
    return { closure: { to: closedYear + "-12-31", text: "Stängt enligt operatören under " + closedYear, url: source.url } };
  }
  return { hours: [makeGroup({ label: "Utomhusbad", kind: "swim" }, emptyWeek(), source)] };
}

function parseAnsiaSeason($, _venue, source, today) {
  const year = Number($("h2").toArray().map(node => normal($(node).text()))
    .find(title => /^öppettider 20\d{2}$/iu.test(title))?.match(/\d{4}/u)?.[0]);
  const rows = lines($, $(".paragraph"));
  const periods = rows.flatMap((row, index) => {
    const dates = row.match(/^(?:högsäsong|lågsäsong)\s+(\d{1,2}\s+\p{L}+)\s*[-–]\s*(\d{1,2}\s+\p{L}+)$/iu);
    if (!dates) return [];
    const times = clockRanges(rows[index + 1] ?? "");
    const cutoff = rows[index + 1]?.match(/kassan stänger\s*(\d{1,2})[.:](\d{2})/iu);
    const from = dateOf(dates[1], today, year);
    const to = dateOf(dates[2], today, year);
    if (!from || !to || from > to || !times?.length) throw new Error("Invalid Ansia season dates or hours");
    return [{ from, to, times, cutoff: cutoff && minutes(cutoff[1], cutoff[2]) }];
  });
  if (!year || !periods.length) throw new Error("Missing dated Ansia outdoor schedule");
  periods.sort((a, b) => a.from.localeCompare(b.from));
  const first = periods[0].from;
  const last = periods.at(-1).to;
  if (today < first || today > last) {
    const dates = today < first ? { to: addDays(first, -1) } : { from: addDays(last, 1) };
    return { closure: { ...dates, text: "Stängt för säsongen", url: source.url } };
  }
  const swim = makeGroup({ label: "Utebad", kind: "swim" }, emptyWeek(), source);
  const entry = makeGroup({ label: "Kassan", kind: "entry" }, emptyWeek(), source);
  const hasAdmissionHours = periods.every(period => period.cutoff);
  const exceptions = [];
  for (const period of periods) {
    for (let date = period.from; date <= period.to; date = addDays(date, 1)) {
      addOverride(exceptions, swim, date, period.times);
      if (hasAdmissionHours) {
        const times = period.times.map(interval => ({ ...interval, end: Math.min(interval.end, period.cutoff) }))
          .filter(interval => interval.start < interval.end);
        addOverride(exceptions, entry, date, times);
      }
    }
  }
  return { hours: hasAdmissionHours ? [swim, entry] : [swim], exceptions };
}

function parseLapplandPoolHours($, _venue, source) {
  const block = $("#oppettider");
  const week = emptyWeek();
  for (const node of block.find("div:has(> span + span)").toArray()) {
    const [label, time] = $(node).children("span").toArray().map(part => normal($(part).text()));
    const days = label?.toLowerCase().split(/\s*[-–]\s*/u).map(day => weekdays.indexOf(day));
    if (!days?.length || days.some(day => day < 0)) continue;
    const windows = clockRanges(time ?? "");
    if (windows === null) throw new Error("Invalid Hotell Lappland pool hours");
    for (let day = days[0]; day <= days.at(-1); day += 1) week[day] = windows;
  }
  if (week.some(value => value === null) || !heading($, "^externa gäster$").length) {
    throw new Error("Missing public Hotell Lappland pool schedule");
  }
  const childNote = lines($, block.find("p")).find(row => /^barn är välkomna fram till kl\./iu.test(row));
  const group = makeGroup({ label: "Pool & Relax", kind: "swim", poolKind: "leisure" }, week, source);
  if (childNote) group.notes.push(childNote);
  return { hours: [group] };
}

function parseGustavsvikCalendar($, _venue, source, today) {
  const script = $("script").toArray().map(node => $(node).text())
    .map(text => text.match(/^\s*var calendarData\s*=\s*(\{[^\r\n]+\});?\s*$/mu)?.[1]).find(Boolean);
  if (!script) throw new Error("Missing Gustavsvik opening calendar");
  const calendar = JSON.parse(script).hours;
  const dayKeys = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const definitions = [
    { key: "motionsbad", label: "Motionsbadet", kind: "swim", poolKind: "lap", poolLength: 50 },
    { key: "lostcity", label: "Lost City", kind: "swim", poolKind: "leisure" },
  ];
  const closedDates = new Map();
  const exceptions = [];
  const hours = definitions.map(spec => {
    const schedule = calendar?.[spec.key];
    if (!schedule?.default_hours || !schedule.special_hours) throw new Error("Missing Gustavsvik swimming hours for " + spec.key);
    const group = makeGroup(spec, dayKeys.map(day => clockRanges(schedule.default_hours[day] ?? "")), source);
    if (group.week.some(day => day === null)) throw new Error("Incomplete Gustavsvik weekly swimming hours for " + spec.key);
    for (const [key, value] of Object.entries(schedule.special_hours).sort(([a], [b]) => a.localeCompare(b))) {
      const match = key.match(/^(20\d{2})(\d{2})(\d{2})$/u);
      if (!match) continue;
      const date = match.slice(1).join("-");
      if (date < today) continue;
      const intervals = clockRanges(value || "");
      if (intervals === null && !group.validTo) group.validTo = addDays(date, -1);
      addOverride(exceptions, group, date, intervals);
      if (intervals?.length === 0) closedDates.set(date, (closedDates.get(date) ?? 0) + 1);
    }
    return group;
  });
  const page = normal(($("main").length ? $("main") : $("body")).text());
  const maintenance = /håller Lost City, motionsbadet och Relaxen stängt för ett större underhållsarbete/iu.test(page);
  let to = today;
  while (closedDates.get(to) === hours.length) to = addDays(to, 1);
  const closure = maintenance && to > today ? {
    from: today, to: addDays(to, -1), text: "Stängt för planerat underhåll", url: source.url,
  } : undefined;
  return { hours, exceptions, closure };
}

function parseGustavsvikSummer($, _venue, source, today) {
  const text = lines($, ($("main").length ? $("main") : $("body")).find("p,h2,h3"));
  const season = text.map(line => line.match(/Sommarbadet (?:är öppet|öppnar)(?: från)? (\d{1,2} \p{L}+(?: 20\d{2})?) (?:till och med|till|[-–]) (\d{1,2} \p{L}+ (20\d{2}))/iu)).find(Boolean);
  if (!season) throw new Error("Missing published Gustavsvik Sommarbadet season");
  const from = dateOf(season[1], today, Number(season[3]));
  const to = dateOf(season[2], today);
  if (!from || !to || from > to) throw new Error("Invalid Gustavsvik Sommarbadet season");
  const daily = text.map(line => line.match(/Sommarbadet (?:är öppet|har öppet) alla dagar(?: kl\.?)? (\d{1,2}[:.]\d{2}\s*[-–]\s*\d{1,2}[:.]\d{2})/iu)?.[1]).find(Boolean);
  const week = daily ? weekdays.map(() => clockRanges(daily)) : emptyWeek();
  const group = { ...makeGroup({ label: "Utomhusbad", kind: "swim" }, week, source), validFrom: from, validTo: to };
  const year = season[3];
  const closed = today.startsWith(year) && (today < from || today > to);
  const closure = closed ? {
    from: today < from ? year + "-01-01" : addDays(to, 1),
    to: today < from ? addDays(from, -1) : year + "-12-31",
    text: "Stängt för säsongen", url: source.url,
  } : undefined;
  return { hours: [group], closure };
}

function parseNybroHours($, _venue, source, today) {
  const answer = label => $("main .faq-button").filter((_, node) => normal($(node).text()) === label).first().next(".faq_answer");
  const parseRows = rows => {
    const week = emptyWeek();
    let day = -1;
    for (const row of lines($, rows)) {
      const weekday = row.match(weekdayStart)?.[0];
      if (weekday) {
        day = weekdays.indexOf(weekday.toLowerCase());
        week[day] = clockRanges(row);
        continue;
      }
      if (day < 0 || !/^(?:Badpass\s+\d+\s*:\s*)?\d{1,2}[.:]\d{2}/iu.test(row)) continue;
      const windows = clockRanges(row);
      if (windows) week[day] = [...(week[day] ?? []), ...windows];
    }
    return week;
  };
  const mainPool = answer("Stora bassängen").children("h3");
  const mainGroups = ["Motionssim", "Frisim"].map(label => {
    const rows = mainPool.filter((_, node) => normal($(node).text()) === label).nextUntil("h3,blockquote", "p");
    return makeGroup({ label, kind: "swim", poolKind: "lap", poolLength: 25 }, parseRows(rows), source);
  });
  const hours = [
    makeGroup({ label: "Reception", kind: "entry" }, parseRows(answer("Receptionstider").children("p")), source),
    ...mainGroups,
    makeGroup({ label: "Familjebad", kind: "swim" }, parseRows(answer("Familjebad").children("p")), source),
  ];
  const exceptions = [];
  const cutoff = lines($, $("#mainContent li")).map(row => row.match(/stänger (\d+) minuter innan badet/iu)?.[1]).find(Boolean);
  const holidayRows = lines($, answer("Avvikande tider").children("h2,p"));
  const firstYear = Number(holidayRows.find(row => /^20\d{2}$/u.test(row)));
  const holidaySwim = makeGroup({ label: "Simhallens avvikande tider", kind: "swim" }, weekdays.map(() => []), source);
  const [reception, ...activities] = hours;
  let year;
  for (const row of holidayRows) {
    if (/^20\d{2}$/u.test(row)) {
      year = Number(row);
      continue;
    }
    const label = row.split(":")[0].toLowerCase();
    const detectedDate = dateOf(row, today);
    const month = detectedDate?.slice(5, 7);
    // The Christmas block precedes the new year's dated holiday list.
    const seasonYear = firstYear && (month === "12" ? firstYear - 1 : month === "01" ? firstYear : undefined);
    const date = (year || seasonYear || /\b20\d{2}\b/u.test(row) ? dateOf(row, today, year ?? seasonYear) : undefined)
      ?? (year ? holidayDates(year)[label] : undefined);
    if (!date) continue;
    const intervals = clockRanges(row);
    if (!intervals) throw new Error("Missing Nybro holiday hours for " + row);
    if (!intervals.length) {
      for (const group of hours) addOverride(exceptions, group, date, []);
      continue;
    }
    addOverride(exceptions, holidaySwim, date, intervals);
    if (cutoff) addOverride(exceptions, reception, date, intervals.map(({ start, end }) => ({ start, end: end - Number(cutoff) }))
      .filter(({ start, end }) => start < end));
    else exceptions.push({ from: date, to: date, label: reception.label, kind: reception.kind, unconfirmed: true });
    for (const group of activities) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
  }
  if (exceptions.some(item => item.label === holidaySwim.label && item.from >= addDays(today, -6))) hours.push(holidaySwim);
  return { hours, exceptions };
}


function parseLeksandSwim($, _venue, source, today) {
  const year = Number($("main time[datetime]").first().attr("datetime")?.slice(0, 4));
  const hours = [];
  for (const [prefix, label, poolKind] of [
    ["Stora", "Stora bassängen", "lap"], ["Lilla", "Lilla bassängen", "teaching"],
  ]) {
    const table = $("main table").filter((_, node) => normal($(node).children("caption").text()).startsWith(prefix + " bassängens")).first();
    const dated = normal(table.children("caption").text()).match(/\b(\d{1,2})(?:\s+(\p{L}+))?\s*[-–]\s*(\d{1,2})\s+(\p{L}+)(?:\s+(20\d{2}))?/iu);
    if (!dated || !year) throw new Error("Missing Leksandshallen pool timetable dates");
    const [, firstDay, firstMonth, lastDay, lastMonth, explicitYear] = dated;
    const validFrom = dateOf(firstDay + " " + (firstMonth ?? lastMonth), today, Number(explicitYear ?? year));
    let validTo = dateOf(lastDay + " " + lastMonth, today, Number(explicitYear ?? year));
    if (validFrom && validTo && validTo < validFrom && firstMonth) validTo = dateOf(lastDay + " " + lastMonth, today, year + 1);
    if (!validFrom || !validTo || validTo < validFrom || validTo > addDays(validFrom, 45)) {
      throw new Error("Invalid Leksandshallen pool timetable dates");
    }
    const weekly = emptyWeek(), entry = emptyWeek();
    for (const row of table.find("tr").toArray().slice(1)) {
      const [day, swimCell, receptionCell] = $(row).children("th,td").toArray();
      const index = weekdays.indexOf(normal($(day).text()).toLowerCase());
      if (index < 0) continue;
      const swimText = lines($, swimCell).join(" ");
      const ranges = /\b\d{1,2}[.:]\d\d\s*[-–]\s*\d{1,2}[.:]\d\d(?=\D|$)/gu;
      const times = [...swimText.matchAll(ranges)];
      if (!times.length && !/\bstängt\b/iu.test(swimText)) throw new Error("Missing Leksandshallen daily swim times");
      weekly[index] = times.flatMap((time, position) => {
        const description = normal(swimText.slice(time.index + time[0].length, times[position + 1]?.index)).replace(/^,|,$/gu, "").trim();
        const restricted = /rehab|crawlträning|babybad/iu.test(description);
        return (clockRanges(time[0]) ?? []).map(interval => ({ ...interval,
          ...(description ? { note: description } : {}), ...(restricted ? { restricted: true } : {}) }));
      });
      const reception = clockRanges(lines($, receptionCell).join(" "));
      if (!reception) throw new Error("Missing Leksandshallen reception hours");
      entry[index] = weekly[index].filter(interval => !interval.restricted).flatMap(swim => reception.map(register => ({
        start: Math.max(swim.start, register.start), end: Math.min(swim.end, register.end),
      })).filter(window => window.start < window.end));
    }
    if (weekly.some(day => day === null) || entry.some(day => day === null)) throw new Error("Incomplete Leksandshallen swim timetable");
    hours.push({ ...makeGroup({ label, kind: "swim", poolKind, ...(poolKind === "lap" ? { poolLength: 25 } : {}) }, weekly, source), validFrom, validTo });
    hours.push({ ...makeGroup({ label: "Insläpp " + label.toLowerCase(), kind: "entry" }, entry, source), validFrom, validTo });
  }
  return { hours };
}

function parseLeksandSommarland($, _venue, source, today, factsPage) {
  const summary = heading($, "^Öppettider för sommaren 20\\d{2}$");
  const year = Number(normal(summary.text()).match(/\b20\d{2}\b/u)?.[0]);
  if (!year) {
    if (heading($, "^Stängt för säsongen$").length) return { closure: { text: "Stängt för säsongen", url: source.url } };
    throw new Error("Missing Leksand Sommarland's seasonal timetable");
  }
  const numbers = /^(\d{1,2})(?:\s+(\p{L}+))?(?:\s*[-–]\s*(\d{1,2}))?\s+(\p{L}+)\s*:\s*(\d{1,2}[.:]\d\d\s*[-–]\s*\d{1,2}[.:]\d\d)$/iu;
  const published = summary.parent().find("span p, span div").filter((_, node) => !$(node).children("p,div").length)
    .toArray().map(node => normal($(node).text())).filter(Boolean);
  const known = factsPage && normal(factsPage("main").text() || factsPage("body").text())
    .match(/badet stänger\s+kl\.?\s*(\d{1,2})[.:](\d{2}) under högsäsong/iu);
  const poolEnd = known && minutes(known[1], known[2]);
  const blocks = published.map(row => {
    const period = row.match(numbers);
    if (!period) throw new Error("Invalid Leksand Sommarland season row: " + row);
    const [, first, firstMonth, last = first, lastMonth, time] = period;
    return { from: dateOf(first + " " + (firstMonth ?? lastMonth), today, year),
      to: dateOf(last + " " + lastMonth, today, year), week: weekdays.map(() => clockRanges(time)) };
  });
  const result = publishedSummer(blocks, year, today, source, poolEnd || undefined);
  if (result.closure && result.closure.from > today) result.closure.from = today;
  if (today.startsWith(String(year)) || today < blocks[0].from) {
    for (const [index, block] of blocks.entries()) {
      if (!index) continue;
      for (let date = addDays(blocks[index - 1].to, 1); date < block.from; date = addDays(date, 1)) {
        result.hours.forEach(group => addOverride(result.exceptions, group, date, []));
      }
    }
  }
  return result;
}

function parseTorsbyIndoor($, venue, source, today) {
  const [swim, entry] = venue.groups;
  const text = lines($, $("main p, main li")).join(" ");
  const entryLead = Number(text.match(/Entré, entrékassa och cafeteria stänger (\d+) minuter före badets stängning/iu)?.[1]);
  const restriction = clockRanges(text.match(/Torsdagar mellan ([\d.: –-]+) har vi motionssim\/vuxensim/iu)?.[1] ?? "")?.[0];
  if (!Number.isFinite(entryLead)) throw new Error("Missing TorsbyBadet admission cutoff");
  const hours = [];
  for (const table of $("main table")) {
    const caption = normal($(table).find("caption").text());
    const season = caption.match(/^Öppettider (högsäsong|lågsäsong) simhallen \((\d{1,2} \p{L}+(?: 20\d{2})?)\s*[-–]\s*(\d{1,2} \p{L}+ (20\d{2}))\)$/iu);
    if (!season) continue;
    const [, name, from, to, endYear] = season;
    const validFrom = dateOf(from, today, endYear);
    const validTo = dateOf(to, today, endYear);
    if (!validFrom || !validTo || validFrom > validTo) throw new Error("Invalid TorsbyBadet season");
    const week = emptyWeek();
    for (const [label, time] of tableRows($, table)) {
      const day = weekdays.indexOf(label.toLowerCase());
      if (day < 0) continue;
      const windows = clockRanges(time);
      if (windows === null) continue;
      week[day] = windows.flatMap(window => {
        if (day !== 3 || name !== "högsäsong" || !restriction || restriction.start >= window.end) return [window];
        return [
          ...(window.start < restriction.start ? [{ start: window.start, end: restriction.start }] : []),
          { start: Math.max(window.start, restriction.start), end: window.end, restricted: true, note: "Motionssim från 18 år" },
        ];
      });
    }
    if (week.some(value => value === null)) throw new Error("Incomplete TorsbyBadet season");
    const admission = week.map(windows => {
      const cutoff = windows.at(-1)?.end - entryLead;
      return windows.map(window => ({ ...window, end: Math.min(window.end, cutoff) })).filter(window => window.start < window.end);
    });
    hours.push({ ...makeGroup(swim, week, source), validFrom, validTo },
      { ...makeGroup(entry, admission, source), validFrom, validTo });
  }
  if (!hours.length) throw new Error("Missing TorsbyBadet opening hours");
  return { hours };
}

function parseSysslebacksHours($, venue, source) {
  const table = $("main table").first();
  const text = lines($, $("main p, main li")).join(" ");
  const poolLead = Number(text.match(/Bassängerna stänger (\d+) minuter innan anläggningen stänger/iu)?.[1]);
  if (!Number.isFinite(poolLead)) throw new Error("Missing Sysslebäcksbadet pool closing time");
  const week = emptyWeek();
  const lapWeek = weekdays.map(() => []);
  for (const [label, time] of tableRows($, table)) {
    if (!time) continue;
    const day = weekdays.indexOf(label.toLowerCase().replace(/^söndagar$/u, "söndag"));
    if (day >= 0) {
      week[day] = clockRanges(time)?.map(window => ({ ...window, end: window.end - poolLead }))
        .filter(window => window.start < window.end) ?? null;
    }
    if (/^Motionssimning/iu.test(label)) {
      for (const [index, weekday] of weekdays.entries()) {
        if (!label.toLowerCase().includes(weekday)) continue;
        lapWeek[index] = (clockRanges(time) ?? []).map(window => ({ ...window, restricted: true, note: "Motionssim från 18 år" }));
      }
    }
  }
  const [publicSwim, lap] = venue.groups;
  return {
    hours: [makeGroup(publicSwim, week, source), makeGroup(lap,
      lapWeek.map((windows, day) => [...windows, ...(week[day] ?? [])]), source)],
  };
}

function parseSaffleHours($, venue, source, today) {
  const [leisure, lap25, lap50, entry] = venue.groups;
  const tables = $("table").toArray().map(node => tableRows($, node));
  const regular = tables.find(rows => rows[0]?.[1] === "Reception");
  if (!regular) throw new Error("Missing Säffle reception hours");
  const text = lines($, $("p, li")).join(" ");
  const lateSwim = /Efter att receptionen är stängd får man bada en halvtimme/iu.test(text) ? 30 : 0;
  const week = [emptyWeek(), emptyWeek(), emptyWeek(), emptyWeek()];
  const last50OnTuesday = text.match(/Tisdag erbjuder vi motionssim på 25m och 50m fram till och med kl\s*(\d{1,2})[.:](\d{2})/iu);
  const no50OnWednesday = /Onsdag erbjuder vi motionssim på 25m\./iu.test(text);
  const agePeriods = emptyWeek();
  const swimmerHours = (windows, agePeriod) => windows.flatMap(({ start, end }) => {
    const poolEnd = end + lateSwim;
    if (!agePeriod || agePeriod.start >= poolEnd) return [{ start, end: poolEnd }];
    return [
      ...(start < agePeriod.start ? [{ start, end: agePeriod.start }] : []),
      { start: Math.max(start, agePeriod.start), end: poolEnd, restricted: true, note: "18-årsgräns" },
    ];
  });
  const lap50Hours = (swim, day) => {
    if (day === 2 && no50OnWednesday) return [];
    const lapEnd = day === 1 && last50OnTuesday ? minutes(...last50OnTuesday.slice(1)) : 1440;
    return swim.map(interval => ({ ...interval, end: Math.min(interval.end, lapEnd) }))
      .filter(interval => interval.start < interval.end);
  };
  for (const [label, time] of regular.slice(1)) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    const windows = clockRanges(time);
    if (!windows) continue;
    agePeriods[day] = clockRanges(time.match(/\(18 årsgräns\s+([^)]*)\)/iu)?.[1] ?? "")?.[0];
    week[3][day] = windows;
    const swim = swimmerHours(windows, agePeriods[day]);
    week[0][day] = swim;
    week[1][day] = swim;
    week[2][day] = lap50Hours(swim, day);
  }
  const hours = [leisure, lap25, lap50, entry].map((group, index) => makeGroup(group, week[index], source));
  const exceptions = [];
  const season = Number(text.match(/Gäller från vecka \d{1,2},?\s*(20\d{2})/iu)?.[1]);
  const holiday = tables.find(rows => rows[0]?.[0] === "Datum" && rows[0]?.[2] === "Öppettid");
  for (const [dates, , time] of holiday?.slice(1) ?? []) {
    const intervals = clockRanges(time);
    if (intervals === null) continue;
    const [start, end = start] = dates.replace(/\b(\d{1,2}):[ae](?=\s+\p{L})/giu, "$1").split(/\s+[-–]\s+/u);
    const first = dateOf(start, today);
    if (!first) continue;
    const month = Number(first.slice(5, 7));
    const year = season && (season + (month <= 6 ? 1 : 0));
    const from = dateOf(start, today, year);
    const to = dateOf(end, today, year);
    if (!from || !to || to < from || to > addDays(from, 31)) continue;
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const day = weekday(date);
      const swim = swimmerHours(intervals, agePeriods[day]);
      for (const [index, published] of [swim, swim, lap50Hours(swim, day), intervals].entries()) {
        addOverride(exceptions, hours[index], date, published);
      }
    }
  }
  return { hours, exceptions };
}

function parseFilipstadSwim($, venue, source, today) {
  const rows = $("main h2, main h3, main li, main p").toArray();
  const cutoff = Number(lines($, $("main li")).find(row => /Uppstigning ur bassängerna/iu.test(row))
    ?.match(/(\d+) minuter innan badet stänger/iu)?.[1]);
  if (!Number.isFinite(cutoff)) throw new Error("Missing Spångbergshallen pool cutoff");
  const patterns = [/^Allmänt bad/iu, /^Morgonsim|^Allmänt bad/iu, /^Rehab/iu, /^Knattebad/iu, /^Vuxenbad|^Pensionärsbad/iu];
  const week = venue.groups.map(() => weekdays.map(() => []));
  const days = new Set();
  let weekday = -1;
  for (const node of rows) {
    const text = lines($, node)[0] ?? "";
    if (/^Avvikande öppettider/iu.test(text)) break;
    const day = weekdays.indexOf(text.toLowerCase());
    if (day >= 0) {
      weekday = day;
      days.add(day);
      continue;
    }
    if (weekday < 0 || node.name !== "li") continue;
    const row = text.match(/^([\d.:]+\s*[-–]\s*[\d.:]+)\s+(.+)$/u);
    if (!row) continue;
    const [, time, label] = row;
    const windows = clockRanges(fullClock(time)) ?? [];
    for (const [index, pattern] of patterns.entries()) {
      if (!pattern.test(label)) continue;
      const restriction = index === 4 ? { restricted: true, note: label.split(",")[0] } : {};
      week[index][weekday].push(...windows.map(window => ({ ...window, ...restriction })));
    }
  }
  if (days.size !== 7 || !week[0].some(day => day.length)) throw new Error("Incomplete Spångbergshallen public schedule");
  for (let day = 0; day < weekdays.length; day++) {
    const poolEnd = Math.max(...week.flatMap(group => group[day].map(window => window.end))) - cutoff;
    for (const group of week) group[day] = group[day].map(window => ({ ...window, end: Math.min(window.end, poolEnd) }))
      .filter(window => window.start < window.end);
  }
  const hours = venue.groups.map((group, index) => makeGroup(group, week[index], source));
  const exceptions = [];
  let year;
  for (const node of rows) {
    const text = lines($, node)[0] ?? "";
    if (node.name === "h2") {
      if (year) break;
      year = Number(text.match(/^Avvikande öppettider\s+(20\d{2})/iu)?.[1]);
    }
    if (!year || node.name !== "p") continue;
    const date = /^\d{1,2}\/\d{1,2}/u.test(text) && dateOf(text, today, year);
    if (!date) continue;
    const closes = text.match(/stänger\s*(\d{1,2})[.:](\d{2})/iu);
    const opens = text.match(/öppnar\s*(\d{1,2})[.:](\d{2})/iu);
    if (!/\bstängt\b/iu.test(text) && !closes && !opens) continue;
    const day = (new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7;
    const from = opens ? minutes(...opens.slice(1)) : 0;
    const to = closes ? minutes(...closes.slice(1)) - cutoff : 1440;
    for (const group of hours) {
      const intervals = /\bstängt\b/iu.test(text) ? [] : group.week[day].map(window =>
        ({ ...window, start: Math.max(window.start, from), end: Math.min(window.end, to) })).filter(window => window.start < window.end);
      addOverride(exceptions, group, date, intervals);
    }
  }
  return { hours, exceptions };
}

function parseStorforsSwim($, venue, source, _today, schoolPage) {
  const rows = lines($, $("body p"));
  const term = rows.map(row => row.match(/^(Hösten|Våren) (20\d{2}) bedrivs följande verksamhet/iu)).find(Boolean);
  const time = rows.map(row => row.match(/motionssim för vuxna på torsdagar klockan (\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}).*drop-in/iu)?.[1]).find(Boolean);
  if (!term || !time || !schoolPage) throw new Error("Missing Storfors drop-in season");
  const [, season, year] = term;
  const termName = /^hösten$/iu.test(season) ? "hösttermin" : "vårtermin";
  const termPattern = new RegExp(`^Elevernas ${termName} (${year}-\\d{2}-\\d{2})\\s*[-–]\\s*(${year}-\\d{2}-\\d{2})`, "iu");
  const calendar = lines(schoolPage, schoolPage("body p"));
  const dates = calendar.map(row => row.match(termPattern)).find(Boolean);
  const windows = clockRanges(time);
  if (!dates || !windows?.length) throw new Error("Invalid Storfors drop-in schedule");
  const [, validFrom, validTo] = dates;
  const week = weekdays.map((_, day) => day === 3 ? windows.map(window => ({ ...window, note: "Drop-in för vuxna" })) : []);
  const group = { ...makeGroup(venue.groups[0], week, source), validFrom, validTo };
  const exceptions = [];
  if (rows.some(row => /inga kurser eller motionssim under skolans lov/iu.test(row))) {
    const holidays = termName === "hösttermin" ? ["höstlov"] : ["sportlov", "påsklov"];
    for (const holiday of holidays) {
      const pattern = new RegExp(`^${holiday}\\s+vecka\\s*(\\d{1,2})$`, "iu");
      const number = calendar.map(row => row.match(pattern)).find(Boolean)?.[1];
      if (number) {
        const from = isoWeekStart(Number(year), Number(number));
        if (from && from <= validTo && addDays(from, 6) >= validFrom) {
          exceptions.push({ from, to: addDays(from, 6), label: group.label, kind: group.kind, intervals: [] });
        }
      }
    }
  }
  return { hours: [group], exceptions };
}

function parseFlenSwim($, venue, source) {
  const table = $("table").filter((_, node) => /^Tabell över öppettider simhall$/iu.test(normal($(node).find("caption").text()))).first();
  const lead = Number(lines($, $("p")).find(row => /kassan stänger alltid/iu.test(row))?.match(/(\d+) min/iu)?.[1]);
  if (!table.length || !Number.isFinite(lead)) throw new Error("Missing Flens simhall hours");
  const [leisure, lap, entry] = venue.groups;
  const swimWeek = emptyWeek();
  const leisureWeek = emptyWeek();
  for (const [label, published] of tableRows($, table)) {
    const time = clockRanges(published);
    if (time === null) continue;
    for (const [index, day] of weekdays.entries()) {
      if (!label.toLowerCase().includes(day)) continue;
      swimWeek[index] = time;
      leisureWeek[index] = /endast motionssim/iu.test(label) ? [] : time;
    }
  }
  const entryWeek = swimWeek.map(day => day?.map(window => ({ ...window, end: window.end - lead }))
    .filter(window => window.start < window.end) ?? null);
  return { hours: [makeGroup(leisure, leisureWeek, source), makeGroup(lap, swimWeek, source), makeGroup(entry, entryWeek, source)] };
}

function parseLarslundaSwim($, venue, source) {
  const [leisure, lap, entry] = venue.groups;
  const tables = $("table").toArray().map(node => tableRows($, node));
  const bathing = tables.find(rows => rows[0]?.[1] === "Motionssim" && rows[0]?.[2] === "Allmänbad");
  const reception = tables.flat().find(row => row?.[0] === "Receptionen");
  if (!bathing || !reception) throw new Error("Missing Larslunda swim and reception hours");
  const lapWeek = emptyWeek();
  const leisureWeek = emptyWeek();
  for (const [label, exercise, family] of bathing.slice(1)) {
    const day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    lapWeek[day] = clockRanges(exercise);
    leisureWeek[day] = clockRanges(family);
  }
  const entryWeek = weekdays.map((_, day) => clockRanges(reception[day < 5 ? 1 : 2]));
  return { hours: [makeGroup(leisure, leisureWeek, source), makeGroup(lap, lapWeek, source), makeGroup(entry, entryWeek, source)] };
}

function parseAkersbadetSwim($, venue, source) {
  const text = lines($, $("p, li")).join(" ");
  const lead = Number(text.match(/Entrén\/kassan stänger (\d+) timme/iu)?.[1]) * 60;
  const swimLead = Number(text.match(/uppstigning ur bassängen sker (\d+) min/iu)?.[1]);
  const table = $("table").filter((_, node) => /^Ordinarie öppettider för Åkersbadet$/iu.test(normal($(node).find("caption").text()))).first();
  if (!table.length || !Number.isFinite(lead) || !Number.isFinite(swimLead)) throw new Error("Missing Åkersbadet admission hours");
  const publicWeek = weekdays.map(() => []);
  const lapWeek = weekdays.map(() => []);
  const seen = new Set();
  let day = -1;
  for (const [label, activity, time] of tableRows($, table)) {
    if (label) day = weekdays.indexOf(label.toLowerCase());
    if (day < 0) continue;
    seen.add(day);
    const intervals = clockRanges(time);
    if (!intervals?.length) continue;
    (/^motionssim$/iu.test(activity) ? lapWeek : publicWeek)[day].push(...intervals);
  }
  if (seen.size !== 7) throw new Error("Incomplete Åkersbadet swimming week");
  const opening = weekdays.map((_, index) => combineSwimWindows([...publicWeek[index], ...lapWeek[index]]));
  const endingBefore = (windows, hours, cutoff) => windows.flatMap(window => {
    const containing = hours.find(interval => window.start >= interval.start && window.end <= interval.end);
    const end = Math.min(window.end, containing.end - cutoff);
    return end > window.start ? [{ ...window, end }] : [];
  });
  const [leisure, lap, entry] = venue.groups;
  return { hours: [
    makeGroup(leisure, publicWeek.map((windows, index) => endingBefore(windows, opening[index], swimLead)), source),
    makeGroup(lap, lapWeek.map((windows, index) => endingBefore(windows, opening[index], swimLead)), source),
    makeGroup(entry, opening.map(windows => endingBefore(windows, windows, lead)), source),
  ] };
}

function parseKatrineholmSwim($, venue, source, today) {
  const regular = heading($, "^Ordinarie öppettider i simhallen$");
  const week = parseWeek(lines($, regular.next("ul")).map(row => row.replace(/\s+klockan/iu, "")));
  const text = normal($("main").text());
  const extra = Number(text.match(/När kassan stänger har du ytterligare (\d+) min/iu)?.[1]);
  if (!Number.isFinite(extra)) throw new Error("Missing Katrineholm swimming cutoff");
  const poolHours = intervals => intervals.map(interval => ({ ...interval, end: interval.end + extra }))
    .filter(interval => interval.end <= 1440);
  const hours = venue.groups.map(group => makeGroup(group, week.map(day =>
    group.kind === "entry" || day === null ? day : poolHours(day)), source));
  const christmas = heading($, "^Julens öppettider i simhallen");
  const published = text.match(/Senast uppdaterad:\s*(\d{1,2} \p{L}+ 20\d{2})/iu)?.[1];
  const datedUpdate = published && dateOf(published, today);
  const exceptions = [];
  if (christmas.length && datedUpdate) {
    const updateYear = Number(datedUpdate.slice(0, 4));
    const christmasYear = datedUpdate.slice(5, 7) === "01" ? updateYear - 1 : updateYear;
    for (const row of lines($, christmas.next("ul"))) {
      const holiday = row.match(/^(julafton|juldagen|annandag jul|nyårsafton|nyårsdagen|trettondagsafton|trettondagen)\b/iu)?.[1].toLowerCase();
      const year = /^(nyårsdagen|tretton)/u.test(holiday ?? "") ? christmasYear + 1 : christmasYear;
      const date = holidayDates(year)[holiday];
      const intervals = clockRanges(row);
      if (!date || intervals === null) continue;
      for (const group of hours) addOverride(exceptions, group, date, group.kind === "entry" ? intervals : poolHours(intervals));
    }
  }
  return { hours, exceptions };
}

function gnestaSwimSessions(rows) {
  const all = rows.flatMap(row => /^Öppet för alla:/iu.test(row) ? clockRanges(row) ?? [] : []);
  const training = rows.flatMap(row => /^Motionssim:/iu.test(row) ? clockRanges(row) ?? [] : []);
  return [all, combineSwimWindows([...all, ...training])];
}

function parseGnestaSwim($, venue, source) {
  const rows = $("main h3, main p").toArray();
  const days = new Map();
  let weekday = -1;
  for (const row of rows) {
    if (row.name === "h3") {
      weekday = weekdays.indexOf(normal($(row).text()).toLowerCase());
      if (weekday >= 0) days.set(weekday, []);
      continue;
    }
    if (weekday >= 0) days.get(weekday).push(...lines($, row));
  }
  if (days.size !== 7) throw new Error("Missing Gnesta swimming week");
  const sessions = weekdays.map((_, day) => gnestaSwimSessions(days.get(day)));
  if (sessions.some(([, lap]) => !lap.length)) throw new Error("Incomplete Gnesta swimming week");
  const closed = normal($("main li").text()).toLowerCase();
  const holidays = ["julafton", "juldagen", "annandag jul", "nyårsafton", "nyårsdagen", "långfredagen", "påskafton", "påskdagen",
    "annandag påsk", "nationaldagen", "midsommarafton", "midsommardagen"].filter(name => closed.includes(name) || name === "långfredagen" && closed.includes("långfredag"))
    .map(name => ({ name, kind: "closed" }));
  return { hours: venue.groups.map((group, index) => makeGroup(group, sessions.map(day => day[index]), source)), holidays };
}

function gnestaHolidaySwim(html, today, hours) {
  const $ = load(html);
  const edition = normal($("main h1").text()).match(/jul och nyår (20\d{2})\s*\/\s*(20\d{2})/iu);
  if (!edition) throw new Error("Missing Gnesta Christmas calendar year");
  const [, decemberYear, januaryYear] = edition;
  const exceptions = [];
  let date;
  let sessions = [];
  const addSession = () => {
    if (!date) return;
    gnestaSwimSessions(sessions).forEach((intervals, index) => addOverride(exceptions, hours[index], date, intervals));
  };
  for (const row of $("main h3,main p")) {
    if (row.name === "h3") {
      addSession();
      const month = normal($(row).text()).match(/^\d{1,2}\s+(december|januari)$/iu)?.[1];
      date = month && dateOf($(row).text(), today, month.toLowerCase() === "januari" ? januaryYear : decemberYear);
      sessions = [];
    } else if (date) {
      sessions.push(...lines($, row));
    }
  }
  addSession();
  return { exceptions, notices: [] };
}

function parseVingakerSwim($, venue, source, today) {
  const headingNode = heading($, "^Öppettider$");
  const rows = lines($, headingNode.nextUntil("h2,h3", "p,ul,table"));
  const notice = rows.find(row => /vingåkersbadet är stängt|är vingåkersbadet stängt/iu.test(row));
  if (notice && /renovering/iu.test(notice)) {
    const publishedStart = notice.match(/(\d{1,2} \p{L}+ 20\d{2})/iu)?.[1];
    return { closure: {
      from: publishedStart && dateOf(publishedStart, today), ongoing: true,
      text: "Stängt för renovering", url: source.url,
    } };
  }
  const week = parseWeek(rows.map(row => row.replace(/\s+klockan/iu, "")));
  return { hours: [makeGroup(venue.groups[0], week, source)] };
}


function parseFagerstaHours($, _venue, source) {
  const table = $("main table").filter((_, node) => $(node).find("tr").first().children().toArray()
    .some(cell => /^Simhallen$/iu.test(normal($(cell).text())))).first();
  const swimColumn = table.find("tr").first().children().toArray()
    .findIndex(cell => /^Simhallen$/iu.test(normal($(cell).text())));
  if (swimColumn < 1) throw new Error("Missing Fagerstahallen swim column");
  const regular = emptyWeek(), lap = emptyWeek();
  for (const row of table.find("tr").toArray().slice(1)) {
    const cells = $(row).children("th,td");
    const day = weekdays.indexOf(normal(cells.first().text()).toLowerCase());
    if (day < 0) continue;
    const schedules = lines($, cells.eq(swimColumn));
    if (schedules.length === 0) throw new Error("Missing Fagerstahallen swim hours for " + weekdays[day]);
    regular[day] = schedules.filter(value => !/\*\s*$/u.test(value))
      .flatMap(value => clockRanges(value) ?? []);
    lap[day] = schedules.filter(value => /\*\s*$/u.test(value))
      .flatMap(value => (clockRanges(value) ?? []).map(interval => ({ ...interval, note: "Endast motionssim" })));
    if (!regular[day].length && !lap[day].length && !schedules.some(value => /\bstängt\b/iu.test(value))) {
      throw new Error("Unrecognized Fagerstahallen swim hours for " + weekdays[day]);
    }
  }
  if (regular.some(day => day === null) || !regular.some(day => day.length)) throw new Error("Incomplete Fagerstahallen swimming week");
  return { hours: [
    makeGroup({ label: "Allmänt bad", kind: "swim" }, regular, source),
    makeGroup({ label: "Motionssim", kind: "swim", poolKind: "lap", poolLength: 25 }, lap, source),
  ] };
}

function parseBergPoolHours($, venue, source, today) {
  const title = heading($, "^Öppettider i simhallarna$");
  const table = title.closest(".sv-layout").find("table").first();
  const header = table.find("tr").first().children("th,td");
  const column = header.toArray().findIndex(node => normal($(node).text()) === venue.name);
  if (column < 0) throw new Error("Missing Bergs kommun timetable for " + venue.name);
  const cells = table.find("tr").slice(1).toArray().map(row => $(row).children("th,td").eq(column));
  const published = $("meta[name='rek:moddate']").attr("content")?.slice(0, 10) ?? today;
  const toTimes = line => clockRanges(line.replace(/(?<![\d.:/])(\d{1,2})\s*[-–]\s*(\d{1,2})(?![\d.:/])/gu, "$1:00–$2:00"));
  const week = weekdays.map(() => []);
  let activeDay = -1;
  let validFrom;
  for (const row of cells.flatMap(cell => lines($, cell))) {
    if (/^extra insatt öppettid t\.o\.m\./iu.test(row)) break;
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day >= 0) {
      const times = toTimes(row);
      if (!times?.length) throw new Error("Invalid Bergs kommun pool hours");
      week[day] = times;
      activeDay = day;
      const start = row.match(/fr\.o\.m\.\s*(\d{1,2}\/\d{1,2})/iu);
      if (start) validFrom = dateOf(start[1], published);
    } else if (activeDay >= 0 && /endast motionssim för vuxna/iu.test(row)) {
      const adults = toTimes(row.replace(/^\(|\)$/gu, ""))?.[0];
      const main = week[activeDay].at(-1);
      if (!adults || adults.start < main.start || adults.end !== main.end) throw new Error("Invalid Bergs kommun adult lap session");
      week[activeDay] = [
        ...(adults.start > main.start ? [{ start: main.start, end: adults.start }] : []),
        { ...adults, note: "Motionssim för vuxna" },
      ];
    }
  }
  if (!week.some(day => day.length)) throw new Error("Missing Bergs kommun public swim times");
  const pool = makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 16 }, week, source);
  const statusHeading = heading($, "^Avvikande öppettider$");
  const status = statusHeading.closest("table");
  const notes = lines($, status).filter(line => !/^(?:Avvikande öppettider|Inget avvikande just nu)$/iu.test(line));
  const notices = notes.map(text => ({ text, url: source.url }));
  return { hours: [{ ...pool, ...(validFrom && { validFrom }) }], notices };
}

function parseRatansSeason($, venue, source, today) {
  const rows = lines($, $("body p"));
  const season = rows.find(row => /reception och bad håller öppet från juni fram till mitten av augusti/iu.test(row));
  const hours = rows.find(row => /^Öppettider reception och bad kl/iu.test(row));
  if (!season || !hours) throw new Error("Missing Rätansbadet published seasonal hours");
  const year = Number(today.slice(0, 4));
  const winter = today < year + "-06-01" ? [year + "-01-01", year + "-05-31"]
    : today > year + "-08-31" ? [year + "-09-01", year + 1 + "-05-31"] : null;
  const visit = { ...venue.visit, notes: [season.replace(/^Campingen har öppet året runt, reception och bad/iu, "Badet"), hours] };
  return { visit, ...(winter && { closure: { from: winter[0], to: winter[1], text: "Stängt för säsongen", url: source.url } }) };
}

function parseStorhognaSwim($, _venue, source) {
  const page = normal($("main").text() || $("body").text());
  const regular = page.slice(page.indexOf("Ordinarie öppettider"));
  const time = regular.match(/Pool\s*&\s*Bastu\s*Alla dagar\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s*\(externa gäster\)/iu);
  const windows = time && clockRanges(time[1]);
  if (!windows?.length || !/ej boende gäster/iu.test(regular)) throw new Error("Missing Storhogna public pool schedule");
  const { start, end } = windows[0];
  const nights = regular.match(/Tyst\s*&\s*Lugnt vatten mellan.+?och\s+(\d{1,2})[.:](\d{2})/iu);
  const evening = nights && minutes(nights[1], nights[2]);
  const intervals = evening > start && evening < end
    ? [{ start, end: evening }, { start: evening, end, note: "Kvällsbad med åldersgräns, se bokningen." }]
    : windows;
  return { hours: [makeGroup({ label: "Bad & bastu", kind: "swim", poolKind: "leisure" }, weekdays.map(() => intervals), source)] };
}

function parseLangbrohallen($, _venue, source, today) {
  const rows = lines($, $(".entry-content").first());
  const start = rows.findIndex(row => /^öppettider simhallen allmänhetens bad/iu.test(row));
  const end = rows.findIndex((row, index) => index > start && /^tider gäller för tillgången/iu.test(row));
  if (start < 0 || end < 0) throw new Error("Missing Långbrohallen public swimming section");

  const publicRows = rows.slice(start + 1, end);
  const terms = publicRows.flatMap(row => Array.from(
    row.matchAll(/\b(?:VT|HT)\s+(20\d{2})\s+(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})/giu),
    ([, year, starts, ends]) => {
      const from = dateOf(starts, today, Number(year));
      const to = dateOf(ends, today, Number(year));
      if (!from || !to || from > to) throw new Error("Invalid Långbrohallen term");
      return { from, to };
    }
  ));
  const week = weekdays.map(day => {
    const row = publicRows.find(line => line.toLowerCase().startsWith(day.slice(0, 3) + ":"));
    return row ? clockRanges(row) : [];
  });
  if (!terms.length || week.some(day => day === null) || !week.some(day => day.length)) {
    throw new Error("Incomplete Långbrohallen schedule");
  }

  const pool = makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 25 }, emptyWeek(), source);
  const exceptions = [];
  const first = terms.map(term => term.from).sort()[0];
  const last = terms.map(term => term.to).sort().at(-1);
  for (let date = first; date <= last; date = addDays(date, 1)) {
    const insideTerm = terms.some(term => term.from <= date && date <= term.to);
    const day = (new Date(date).getUTCDay() + 6) % 7;
    addOverride(exceptions, pool, date, insideTerm ? week[day] : []);
  }
  return { hours: [pool], exceptions };
}

function parseLangbrohallenOpenHouse($, source, today) {
  const programme = heading($, "^Veckoprogram för Öppet hus$").closest("section");
  const intro = lines($, programme.prev("section"));
  const term = intro.find(row => /^Tider gäller (?:vår|höst)terminen 20\d{2}\.$/iu.test(row));
  const year = Number(term?.match(/20\d{2}/u)?.[0]);
  const time = intro.find(row => /^Fredagar kl\./iu.test(row));
  const windows = time && clockRanges(time);
  const rows = programme.find("p").toArray().flatMap(node => {
    const week = normal($(node).text()).match(/^Vecka\s+(\d{1,2})$/iu);
    if (!week) return [];
    return [{ week: Number(week[1]), activity: normal($(node).next("p").text()) }];
  });
  if (!year || windows?.length !== 1 || !rows.length || !intro.some(row => /upp till 20 år/iu.test(row))
    || !intro.some(row => /^Gratis, ingen anmälan$/iu.test(row))) {
    throw new Error("Missing Långbrohallen youth open house term or admission information");
  }
  const weekCount = (Date.parse(isoWeekStart(year + 1, 1)) - Date.parse(isoWeekStart(year, 1))) / (7 * 86400000);
  if (rows.some(({ week, activity }) => week < 1 || week > weekCount || !activity)
    || new Set(rows.map(({ week }) => week)).size !== rows.length) {
    throw new Error("Invalid Långbrohallen youth open house weeks");
  }
  const swim = makeGroup({ label: "Öppet hus för barn och unga", kind: "swim", poolKind: "lap", poolLength: 25 },
    weekdays.map(() => []), source);
  const interval = { ...windows[0], restricted: true, note: "Gratis för barn och unga upp till 20 år. Ingen föranmälan." };
  const exceptions = [];
  for (const { week, activity } of rows) {
    if (/inställt|stängt|uppehåll|provträning vuxen/iu.test(activity)) continue;
    addOverride(exceptions, swim, addDays(isoWeekStart(year, week), 4), [interval]);
  }
  return exceptions.some(({ to }) => to >= today) ? { hours: [swim], exceptions } : { hours: [], exceptions: [] };
}

function parseStugunTerms($, _venue, source, today) {
  const period = /^(\d{1,2} \p{L}+)\s+till och med\s+(\d{1,2} \p{L}+) (20\d{2})$/iu;
  const anchor = heading($, "^Inomhusbadet i Stugun$").closest(".sv-text-portlet");
  const contents = anchor.nextUntil(".sv-text-portlet:has(h2)").addBack();
  const rows = lines($, contents.find("p,li"));
  const terms = rows.flatMap(row => {
    const dates = row.match(period);
    if (!dates) return [];
    const year = Number(dates[3]);
    const from = dateOf(dates[1], today, year);
    const to = dateOf(dates[2], today, year);
    if (!from || !to || from > to) throw new Error("Invalid Stugun season dates");
    return [{ from, to, year }];
  });
  const start = day => heading($, "^" + day + "$").closest(".sv-text-portlet");
  const sessionRows = day => {
    const section = start(day);
    return lines($, section.add(section.nextUntil(".sv-text-portlet:has(h2,h3)")).find("p,li"));
  };
  const adultDay = sessionRows("Onsdagar");
  const familyDay = sessionRows("Torsdagar");
  const adultSwim = adultDay.flatMap(row => {
    const times = clockRanges(row);
    if (!times?.length) return [];
    const note = /vuxensim/iu.test(row) ? "Vuxensim och motionssim" : "Bad för simkunniga barn och ungdomar";
    return times.map(interval => ({ ...interval, note }));
  });
  const family = familyDay.find(row => /familjebad/iu.test(row));
  const familyTime = family && clockRanges(family)?.[0];
  const familyEnd = family?.match(/fram till (\d{1,2})[.:](\d{2})/iu);
  const cash = list => list.map(row => row.match(/Kassan stänger klockan (\d{1,2})[.:](\d{2})/iu)).find(Boolean);
  const adultCash = cash(adultDay);
  const familyCash = cash(familyDay);
  if (!terms.length || !familyTime || !familyEnd || !adultSwim.length || !adultCash || !familyCash) {
    throw new Error("Incomplete Stugun public swimming or term schedule");
  }
  const familySwim = [{ ...familyTime, end: minutes(familyEnd[1], familyEnd[2]), note: "Familjebad och en bana för motionssim" }];
  const swimming = makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 16.5 }, emptyWeek(), source);
  const admission = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  const closed = rows.find(row => /^Badet är stängt/iu.test(row)) ?? "";
  const dayOff = closed.match(/skärtorsdagen \d{1,2} \p{L}+/iu);
  const closedWeeks = closed.match(/vecka (\d{1,2})(?:\s*och\s*(\d{1,2}))?/iu)?.slice(1).filter(Boolean).map(Number) ?? [];
  const hours = [swimming, admission];
  const exceptions = [];
  for (const { from, to, year } of terms) {
    const dates = holidayDates(year);
    const holidays = /röda dagar/iu.test(closed) ? publicHolidays.map(name => dates[name]) : [];
    if (dayOff) holidays.push(dateOf(dayOff[0], today, year));
    const weekStart = closedWeeks.map(week => isoWeekStart(year, week));
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const day = new Date(date).getUTCDay();
      const closedForHoliday = holidays.includes(date) || weekStart.some(start => start && start <= date && date <= addDays(start, 6));
      if (day !== 3 && day !== 4 || closedForHoliday) {
        for (const group of hours) addOverride(exceptions, group, date, []);
        continue;
      }
      const windows = day === 3 ? adultSwim : familySwim;
      const cutoff = day === 3 ? adultCash : familyCash;
      addOverride(exceptions, swimming, date, windows);
      addOverride(exceptions, admission, date, [{ start: windows[0].start, end: minutes(cutoff[1], cutoff[2]) }]);
    }
  }
  return { hours, exceptions };
}

function parseBredangsbadet($, venue, source, today) {
  const rows = lines($, $("main p"));
  const swimRow = rows.find(row => /^Vi har badtid i Bredängsbadet/iu.test(row));
  const entryRow = rows.find(row => /^Insläpp/iu.test(row));
  const period = swimRow?.match(/på söndagar\s+(\d{1,2} \p{L}+ 20\d{2})\s*[-–]\s*(\d{1,2} \p{L}+ 20\d{2})/iu);
  const from = period && dateOf(period[1], today);
  const to = period && dateOf(period[2], today);
  const swimming = swimRow && clockRanges(swimRow);
  const admission = entryRow && clockRanges(entryRow.replace(/\.$/u, ""));
  if (!from || !to || from > to || swimming?.length !== 1 || admission?.length !== 1) {
    throw new Error("Missing Bredängsbadet guest swim dates or entry hours");
  }
  const prices = rows.find(row => /^Priser:\s*Eos-medlemmar/iu.test(row));
  const guestPrice = prices?.match(/\bgäster\s+(\d{1,4}):[-–]/iu)?.[1];
  const accompaniedAge = prices?.match(/Barn\/ungdomar under (\d{1,2}) år gratis i målsmans sällskap/iu)?.[1];
  const visit = { ...venue.visit, notes: [
    ...(venue.visit?.notes ?? []),
    ...(guestPrice ? [`Gästbiljett kostar ${guestPrice} kr.`] : []),
    ...(accompaniedAge ? [`Barn och unga under ${accompaniedAge} år badar gratis i målsmans sällskap.`] : []),
  ] };

  const closureText = swimRow.split(/med undantag för/iu)[1] ?? "";
  const years = [...new Set([Number(from.slice(0, 4)), Number(to.slice(0, 4))])];
  const closed = new Set([...closureText.matchAll(/\b\d{1,2}\/\d{1,2}\b/gu)].flatMap(([date]) =>
    years.map(year => dateOf(date, today, year)).filter(day => day && from <= day && day <= to)));
  const pool = makeGroup({ label: "Naturistbad", kind: "swim", poolKind: "lap", poolLength: 25 }, emptyWeek(), source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, emptyWeek(), source);
  if (admission[0].end === swimming[0].start) entry.entryBeforeSwim = true;
  const exceptions = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const open = new Date(date).getUTCDay() === 0 && !closed.has(date);
    addOverride(exceptions, pool, date, open ? swimming : []);
    addOverride(exceptions, entry, date, open ? admission : []);
  }
  return { hours: [pool, entry], exceptions, visit };
}

function parseEnaPoolWeek($, _venue, source) {
  const title = $("h3").filter((_, node) => normal($(node).text()) === "Öppettider").first();
  if (!title.length || !/poolen alltid stänger femton minuter innan stängning/iu.test(normal(title.parent().text()))) {
    throw new Error("Missing Enåbadet timetable or pool closing note");
  }
  const building = lines($, title.nextUntil("h2,h3,div", "p"));
  const sundayNotice = heading($, "söndagar från v").text();
  const sundayWeeks = sundayNotice.match(/från v\.\s*(\d{1,2}) till och med v\.\s*(\d{1,2})/iu);
  const toSwimming = build => build.map(({ start, end, ...notes }) => ({ start, end: end - 15, ...notes }))
    .filter(({ start, end }) => start < end);
  const week = building.reduce((result, row) => {
    const day = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (day >= 0) {
      const hours = clockRanges(row);
      if (hours === null) throw new Error("Invalid Enåbadet opening times for " + row);
      result[day] = hours;
    }
    return result;
  }, emptyWeek());
  if (week.some(value => value === null)) throw new Error("Incomplete Enåbadet week");
  const regularSunday = week[6];
  if (sundayWeeks) week[6] = [];
  const group = makeGroup({ label: "Bassäng", kind: "swim", poolKind: "lap", poolLength: 25 }, week.map(toSwimming), source);
  const exceptions = [];
  const edition = heading($, "^Veckoplanering vecka").parent();
  const editionRows = lines($, edition.find("p"));
  const isoDate = label => {
    const date = editionRows.find(row => row.startsWith(label))?.match(/(20\d{2})-(\d{1,2})-(\d{1,2})/u);
    return date && [date[1], date[2].padStart(2, "0"), date[3].padStart(2, "0")].join("-");
  };
  const from = isoDate("Startdatum:");
  const to = isoDate("Slutdatum:");
  if (!from || !to || addDays(from, 6) !== to) throw new Error("Missing Enåbadet weekly plan dates");
  if (sundayWeeks) {
    for (let weekNumber = Number(sundayWeeks[1]); weekNumber <= Number(sundayWeeks[2]); weekNumber++) {
      addOverride(exceptions, group, addDays(isoWeekStart(Number(from.slice(0, 4)), weekNumber), 6), toSwimming(regularSunday));
    }
  }
  const schedule = emptyWeek();
  let day = -1;
  for (const row of editionRows) {
    const weekday = weekdays.indexOf(row.match(weekdayStart)?.[0].toLowerCase());
    if (weekday >= 0) {
      day = weekday;
      schedule[day] = clockRanges(row);
    } else if (day >= 0 && /abonnerat (?:hela )?hallen|relaxkväll/iu.test(row)) {
      const activity = clockRanges(row)?.[0];
      if (!activity || !schedule[day]) continue;
      schedule[day] = schedule[day].flatMap(interval => {
        if (activity.end <= interval.start || activity.start >= interval.end) return [interval];
        const fragments = [{ ...interval, end: activity.start }];
        if (/relaxkväll/iu.test(row)) fragments.push({
          start: Math.max(interval.start, activity.start), end: Math.min(interval.end, activity.end), note: "Relaxkväll, 13-årsgräns",
        });
        fragments.push({ ...interval, start: activity.end });
        return fragments.filter(({ start, end }) => start < end);
      });
    }
  }
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const intervals = schedule[(new Date(date).getUTCDay() + 6) % 7];
    if (intervals) {
      const closing = intervals.length ? intervals.at(-1).end - 15 : 0;
      const shortened = intervals.map(interval => ({ ...interval, end: Math.min(interval.end, closing) }))
        .filter(({ start, end }) => start < end);
      addOverride(exceptions, group, date, shortened);
    }
  }
  return { hours: [group], exceptions };
}

function parseSkonvikPublicWeek($, _venue, source, today, school) {
  const list = heading($, "^Öppettider bad$").next("ul,ol");
  const rows = lines($, list.find("li"));
  const rules = rows.filter(row => !/mjuksim/iu.test(row)).map(row => row.replace(/\s+kl\.\s*/iu, " "));
  const week = parseWeek(rules);
  if (!week.some(day => day?.length)) throw new Error("Missing Skönvikshallen public opening times");
  const group = makeGroup({ label: "Simhall", kind: "swim", poolKind: "lap", poolLength: 25 }, week.map(day => day ?? []), source);
  const softSwim = rows.find(row => /mjuksim/iu.test(row));
  if (softSwim) group.notes.push(softSwim);
  const exceptions = [];
  if (/bassängen är stängd sommartid, från midsommar till skolstart/iu.test(normal($("main").text()))) {
    group.notes.push("Simhallen är sommarstängd från midsommar till skolstart.");
    if (!school) throw new Error("Missing Säters kommun school dates");
    for (const autumn of school("main h2,main h3").toArray()) {
      const year = Number(normal(school(autumn).text()).match(/^Höstterminen (20\d{2})$/iu)?.[1]);
      if (!year) continue;
      const published = lines(school, school(autumn).nextUntil("h2,h3")).find(row => /elevernas första dag efter sommarlovet/iu.test(row));
      const firstDay = published && dateOf(published, today, year);
      if (firstDay) exceptions.push({ from: holidayDates(year).midsommardagen, to: addDays(firstDay, -1), intervals: [] });
    }
  }
  return { hours: [group], exceptions };
}

function parseSkonvikWarmWeek($, _venue, source, _today, facts) {
  const section = (doc, text) => doc("button").filter((_, node) => normal(doc(node).text()) === text)
    .first().siblings(".c-accordion__content");
  const rows = lines($, section($, "Egen vattenträning i varmbadet").find("li"));
  const swim = rows.find(row => /^Öppettider:/iu.test(row))?.replace(/^Öppettider:\s*/iu, "").replace(/:\s*kl\.\s*/iu, " ");
  const babyRows = facts ? lines(facts, section(facts, "Babybad").find("li")) : [];
  const baby = babyRows.find(row => /^Tid:/iu.test(row))?.replace(/^Tid:\s*/iu, "").replace(/\s+kl\.\s*/iu, " ");
  if (!swim || !baby) throw new Error("Missing Skönviks varmbad opening times");
  const training = parseWeek([swim]);
  const child = parseWeek([baby]);
  if (!training.some(day => day?.length) || !child.some(day => day?.length)) {
    throw new Error("Invalid Skönviks varmbad weekly public hours");
  }
  const hours = [
    makeGroup({ label: "Egen vattenträning", kind: "swim" }, training.map(day => day ?? []), source),
    makeGroup({ label: "Babybad", kind: "swim" }, child.map(day => day ?? []), source),
  ];
  return { hours };
}

function parseRonnebyTable($, venue, source) {
  const place = $("main button").filter((_, node) => normal($(node).text()) === venue.name).first();
  const rows = place.closest(".sv-text-portlet").find("table").toArray().map(table => tableRows($, table))
    .find(table => table[0]?.join("|") === "Dag|Aktivitet|Tid");
  if (!rows || rows.length < 2) throw new Error("Missing Ronneby public swimming timetable");
  const week = Array.from({ length: 7 }, () => []);
  let day = -1;
  for (const [label, activity, time] of rows.slice(1)) {
    if (label) day = weekdays.indexOf(label.toLowerCase().replace(/ar$/u, ""));
    if (day < 0) throw new Error("Unrecognized weekday in Ronneby swimming timetable");
    const senior = /^pensionärsbad$/iu.test(activity);
    if (!senior && !/^(?:motionssim|morgonbad|allmänbad)$/iu.test(activity)) continue;
    const intervals = clockRanges(time);
    if (!intervals?.length) throw new Error("Invalid swimming interval in Ronneby timetable");
    week[day].push(...intervals.map(window => ({ ...window, note: activity, ...(senior && { restricted: true }) })));
  }
  if (!week.some(day => day.length)) throw new Error("No recognized swim sessions in Ronneby timetable");
  return { hours: [makeGroup({ label: venue.swimLabel ?? "Bad", kind: "swim" }, week, source)] };
}

function applyRonnebyAdmission(venue, prices, timetable, prior, checkedAt) {
  const url = venue.hoursCalendarUrl;
  const previous = !prices && prior?.hours.find(group => group.kind === "entry" && group.source.url === url);
  const lines = prices ? facilityPageText(prices, "Entrépris") : previous?.notes ?? [];
  const cutoff = lines.map(line => line.match(/\bKassan stänger ([1-9]\d?) minuter före badets stängningstid\./iu)).find(Boolean);
  if (!cutoff) return;

  const [note, minutes] = cutoff;
  const week = timetable.hours[0].week.map(windows => combineSwimWindows(windows)
    .map(({ start, end, restricted }) => ({ start, end: end - Number(minutes), ...(restricted && { restricted: true }) }))
    .filter(window => window.start < window.end));
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, week, previous?.source ?? { url, checkedAt });
  entry.notes.push(note);
  timetable.hours.push(entry);
}

function parseSoderhamnAquarena($, venue, source, today, schoolPage) {
  const tables = $("table").toArray();
  const byCaption = pattern => tables.find(table => pattern.test(normal($(table).find("caption").text())));
  const regular = tableRows($, byCaption(/^Öppettider Aquarena$/iu));
  const holidayRows = tableRows($, byCaption(/^Öppettider helgdagar/iu));
  const pageText = normal($(".sv-text-portlet-content").text() || $("body").text());
  const admissionLead = Number(pageText.match(/Kassan stänger en timme/iu) ? 60
    : pageText.match(/Kassan stänger (\d+) minuter innan/iu)?.[1]);
  const swimLead = Number(pageText.match(/Bassängerna stänger (\d+) minuter innan/iu)?.[1]);
  if (regular.length !== 8 || holidayRows.length < 2 || !Number.isFinite(admissionLead) || !Number.isFinite(swimLead))
    throw new Error("Missing Aquarena hours, holidays or published closing cutoffs");
  const cap = (windows, lead) => windows.map(({ start, end }) => ({ start, end: end - lead })).filter(row => row.end > row.start);
  const weekly = weekdays.map(day => {
    const row = regular.find(([label]) => label.toLowerCase() === day);
    const spans = row && clockRanges(row[1]);
    if (!spans) throw new Error("Missing Aquarena schedule for " + day);
    return spans;
  });
  const forGroup = (spec, windows, adultDay = false) => {
    const combined = combineSwimWindows(windows);
    const result = cap(combined, spec.kind === "entry" ? admissionLead : swimLead);
    if (!adultDay || windows.length < 2) return result;
    const adultStart = windows[1].start;
    return result.flatMap(({ start, end }) => [
      { start, end: Math.min(end, adultStart) },
      { start: Math.max(start, adultStart), end, note: "Vuxenbad från 18 år." },
    ].filter(span => span.end > span.start));
  };
  const hours = venue.groups.map(spec => makeGroup(spec, weekly.map((windows, day) => forGroup(spec, windows, day === 3)), source));
  const exceptions = [];
  const years = Number(today.slice(0, 4));
  const aliases = { "skärtorsdagen": "skärtorsdag", "kristi himmelfärds dag": "kristi himmelsfärd" };
  const termRows = schoolPage ? lines(schoolPage, schoolPage(".sv-text-portlet-content h3, .sv-text-portlet-content p, .sv-text-portlet-content li")) : [];
  const terms = termRows.flatMap((line, index) => {
    const match = line.match(/^(Höstterminen|Vårterminen) (20\d{2})$/iu);
    if (!match) return [];
    const range = termRows[index + 1]?.split(/\s+[–—-]\s+/u) ?? [];
    const year = Number(match[2]);
    const start = range[0] && dateOf(range[0], today, year);
    const end = range[1] && dateOf(range[1], today, year);
    return start && end ? [{ year, start, end, autumn: /^höst/iu.test(match[1]) }] : [];
  });
  const lastAutumn = Math.max(...terms.filter(term => term.autumn).map(term => term.year));
  if (Number.isFinite(lastAutumn) && /säsong från höstens skolstart till efterföljande midsommar/iu.test(pageText)) {
    const validTo = addDays(holidayDates(lastAutumn + 1).midsommarafton, -1);
    for (const group of hours) group.validTo = validTo;
  }
  const schoolHolidays = termRows.flatMap(line => {
    if (!/\b(?:sportlov|påsklov|höstlov)\b/iu.test(line)) return [];
    const year = terms.find(term => term.autumn === /höstlov/iu.test(line))?.year;
    const [left, right] = line.split(/\s+[–—-]\s+/u);
    const start = dateOf(left, today, year);
    const end = right && dateOf(right, today, year);
    return start && end ? [[start, end]] : [];
  });
  for (const autumn of terms.filter(term => term.autumn)) {
    const spring = terms.find(term => !term.autumn && term.year === autumn.year + 1);
    if (spring) schoolHolidays.push([addDays(autumn.end, 1), addDays(spring.start, -1)]);
  }
  for (const [from, to] of schoolHolidays) {
    for (let date = from; date <= to; date = addDays(date, 1)) {
      if (new Date(date).getUTCDay() === 4 && !Object.values(holidayDates(Number(date.slice(0, 4)))).includes(date)) {
        for (const group of hours) addOverride(exceptions, group, date, forGroup(group, weekly[3]));
      }
    }
  }
  for (const year of [years - 1, years, years + 1]) {
    const holidays = holidayDates(year);
    const summerEnd = terms.find(term => term.autumn && term.year === year)?.start;
    if (summerEnd) for (const group of hours) exceptions.push({ from: holidays.midsommarafton, to: addDays(summerEnd, -1), label: group.label, kind: group.kind, intervals: [] });
    for (const [label, text] of holidayRows.slice(1)) {
      const key = label.toLowerCase().replace(/\s+6:e juni$/u, "");
      const date = holidays[aliases[key] ?? key];
      if (!date) continue;
      const windows = clockRanges(text);
      if (windows === null) throw new Error("Missing Aquarena holiday hours for " + label);
      for (const group of hours) addOverride(exceptions, group, date, forGroup(group, windows));
    }
  }
  return { hours, exceptions };
}

function parseFarilaSwim($, venue, source, today, christmasHtml) {
  const regularHeader = heading($, "^\u200b?Öppettider bad och motionssim$");
  const rows = lines($, regularHeader.closest(".sv-text-portlet").next(".sv-text-portlet").find("p"));
  const text = rows.length ? rows : lines($, $(".sv-text-portlet-content p"));
  const week = emptyWeek();
  const upcomingClosures = [];
  let day = -1;
  for (const row of text) {
    if (/^\*\s*Endast motionssim/iu.test(row)) break;
    const heading = row.match(weekdayStart);
    if (heading) {
      day = weekdays.indexOf(heading[1].toLowerCase());
      if (week[day] !== null) continue;
      week[day] = [];
      const closure = row.match(/\b(\d{1,2}\/\d{1,2})\s+stängt\b/iu);
      if (closure) upcomingClosures.push(dateOf(closure[1], today));
    }
    const windows = clockRanges(row);
    if (day >= 0 && windows?.length) week[day].push(...windows.map(span => ({
      ...span,
      ...(row.endsWith("**") && { note: "Lek i båda bassängerna. Motionssim är inte möjligt." }),
      ...(/[^*]\*$/u.test(row) && { note: "Motionssim i stora bassängen. Barnbad 0–4 år i lilla bassängen." }),
    })));
  }
  if (week.some(day => !day?.length)) throw new Error("Incomplete Färila swimming week");
  const forGroup = (group, windows) => group.poolKind === "lap"
    ? windows.filter(window => !window.note?.startsWith("Lek i")) : windows;
  const hours = venue.groups.map(group => makeGroup(group, week.map(windows => forGroup(group, windows)), source));
  const exceptions = [];
  for (const date of upcomingClosures) for (const group of hours) addOverride(exceptions, group, date, []);
  if (christmasHtml) {
    const christmas = load(christmasHtml);
    const year = Number(heading(christmas, "^Öppettider.*Jullov.*20[0-9]{2}").text().match(/20\d{2}/u)?.[0]);
    for (const element of christmas(".sv-text-portlet-content p").toArray()) {
      const [label, ...schedule] = lines(christmas, element);
      const match = label?.match(/^(?:måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)\s+(\d{1,2}\/\d{1,2})/iu);
      if (!year || !match) continue;
      const date = dateOf(match[1], today, year + (match[1].endsWith("/1") ? 1 : 0));
      const windows = schedule.flatMap(row => (clockRanges(row) ?? []).map(span => ({
        ...span, ...(row.endsWith("**") && { note: "Lek i båda bassängerna. Motionssim är inte möjligt." }),
      })));
      for (const group of hours) addOverride(exceptions, group, date, forGroup(group, windows));
    }
  }
  return { hours, exceptions };
}

function parseOckelboSwim($, venue, source) {
  const table = $("table").filter((_, node) => /^Ordinarie öppettider$/iu.test(normal($(node).find("caption").text()))).first();
  const lead = Number(normal($("body").text()).match(/insläpp och ångbastun stänger (\d+) minuter/iu)?.[1]);
  if (!table.length || !Number.isFinite(lead)) throw new Error("Missing Ockelbo timetable or cutoff");
  const week = weekdays.map(() => []);
  for (const row of table.find("tr").toArray()) {
    const cells = $(row).find("td, th");
    const day = weekdays.indexOf(normal(cells.eq(0).text()).toLowerCase());
    if (day < 0) continue;
    const windows = lines($, cells.eq(1)).flatMap(item => clockRanges(item) ?? []);
    const labels = lines($, cells.eq(2));
    week[day] = windows.map((span, i) => ({ ...span, ...(labels[i] && { note: labels[i] }) }));
  }
  if (!week.some(windows => windows.length)) throw new Error("No Ockelbo swimming hours");
  return { hours: venue.groups.map(spec => makeGroup(spec, week.map(windows => spec.kind === "entry"
    ? combineSwimWindows(windows).map(({ start, end }) => ({ start, end: end - lead })).filter(row => row.start < row.end)
    : windows), source)) };
}

function parseHoforsSwim($, venue, source) {
  const table = $("table").filter((_, node) => /Öppettider Simhallen/iu.test(normal($(node).find("caption").text()))).first();
  if (!table.length) throw new Error("Missing Hofors public timetable");
  const week = emptyWeek();
  let day = -1;
  for (const [label, session] of tableRows($, table)) {
    if (label) {
      day = weekdays.indexOf(label.toLowerCase().replace(/ar$/u, ""));
      if (day >= 0) week[day] = [];
    }
    const match = session?.match(/^(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?\s*(.*)$/u);
    if (day < 0 || !match) continue;
    const start = minutes(match[1], match[2]), end = minutes(match[3], match[4]);
    if (end > start) week[day].push({ start, end, ...(match[5] && { note: match[5] }) });
  }
  if (week.some(value => value === null)) throw new Error("Incomplete Hofors swimming week");
  return { hours: venue.groups.map(spec => makeGroup(spec, week, source)) };
}

function parseEdsbynSwim($, venue, source) {
  const tables = $("table").toArray();
  const regular = tableRows($, tables.find(table => $(table).find("tr").length === 8));
  const morning = tableRows($, tables.find(table => /^Tider för morgonsimning$/iu.test(normal($(table).find("caption").text()))));
  const text = normal($(".sv-text-portlet-content").text() || $("body").text());
  const swimLead = Number(text.match(/Bassängerna stänger (\d+) min/iu)?.[1]);
  const admissionLead = Number(text.match(/Kassan stänger (\d+) min/iu)?.[1]);
  if (regular.length !== 8 || !Number.isFinite(swimLead) || !Number.isFinite(admissionLead)) throw new Error("Missing Edsbyn hours or closing cutoffs");
  const morningWindows = morning[1] && clockRanges(morning[1][1]);
  const adultsOnlyMorning = /morgonsimning för vuxna\b/iu.test(text);
  const hours = venue.groups.map(spec => {
    const week = weekdays.map((day, i) => {
      const row = regular.find(([name]) => name.toLowerCase() === day);
      const spans = row && clockRanges(row[1]);
      if (!spans?.length) throw new Error("Missing Edsbyn hours for " + day);
      const original = spans[0];
      const lead = spec.kind === "entry" ? admissionLead : swimLead;
      const end = original.end - lead;
      const adultStart = /vuxen(?:sim|bad)/iu.test(row[1]) ? spans[1]?.start : undefined;
      const general = adultStart && adultStart < end
        ? [{ start: original.start, end: adultStart }, { start: adultStart, end, restricted: true, note: "Vuxensim" }]
        : [{ start: original.start, end }];
      const morning = i < 5 ? (morningWindows ?? []).map(({ start, end }) => ({
        start, end: end - swimLead,
        ...(adultsOnlyMorning && { restricted: true, note: "Morgonsim för vuxna med årskort, badkupong eller Swish." }),
      })) : [];
      return [...morning, ...general];
    });
    return makeGroup(spec, week, source);
  });
  return { hours };
}

function parseBergsjoSwim($, venue, source, today, schoolPage) {
  const header = heading($, "^Öppettider simhallen");
  const rows = lines($, $(".sv-text-portlet-content h2, .sv-text-portlet-content p"));
  const start = dateOf(normal(header.text()), today);
  const endRow = rows.find(row => /sista baddagen för säsongen/iu.test(row));
  const end = endRow && dateOf(endRow, today, Number(start?.slice(0, 4)));
  if (!start || !end || end < start) return { hours: [] };
  let closure;
  if (schoolPage && end.slice(5, 7) === "12" && rows.some(row => /\bjullov(?:et)? är simhallen stängd\b/iu.test(row))) {
    const year = Number(start.slice(0, 4));
    const schoolYear = new RegExp("^Elevernas läsårstider " + year + "[-–]" + (year + 1) + "$", "iu");
    const table = schoolPage("main table").filter((_, item) => schoolYear.test(normal(schoolPage(item).find("caption").text()))).first();
    const spring = tableRows(schoolPage, table).find(([term]) => term === "Vårterminen " + (year + 1));
    const schoolStarts = spring && dateOf(spring[1], today, year + 1);
    if (schoolStarts && schoolStarts > end && schoolStarts <= addDays(end, 35)) {
      const to = addDays(schoolStarts, -1);
      if (today <= to) closure = { from: addDays(end, 1), to, text: "Stängt under jullovet", url: source.url };
    }
  }
  if (end < today) return { hours: [], closure };
  const week = weekdays.map(() => []);
  for (const row of rows) {
    const day = weekdays.findIndex(day => row.toLowerCase().startsWith(day + "ar "));
    const spans = day >= 0 && clockRanges(row);
    if (spans?.length && !week[day].length) week[day] = spans.map(span => ({
      ...span, ...(/endast för motionssim/iu.test(row) && { note: "Motionssim och aromabastu för simkunniga." }),
    }));
  }
  if (!week.some(spans => spans.length)) throw new Error("Missing Bergsjö public sessions");
  return { hours: venue.groups.map(spec => ({ ...makeGroup(spec, week, source), validFrom: start, validTo: end })), closure };
}

function parseHasselaSwim($, venue, source, today, seasonPage) {
  const season = normal(seasonPage?.("body").text() ?? "").match(/Vintern\s+(20\d{2})[-–](20\d{2})/iu);
  if (!season) return { hours: [] };
  const year = Number(season[1]);
  const hours = venue.groups.map(spec => makeGroup(spec, emptyWeek(), source));
  const exceptions = [];
  const premiere = heading($, "^Skid- och badpremiär$").length > 0;
  const publishedDays = new Set();
  for (const table of $("table").toArray()) {
    const [header, ...rows] = tableRows($, table);
    const weeks = header?.[0]?.match(/^Vecka\s+(\d{1,2})(?:\s*(?:&|och)\s*(\d{1,2}))?/iu);
    if (!weeks) continue;
    const tableWeeks = weeks.slice(1).filter(Boolean).map(Number);
    for (const [kind, days, time] of rows) {
      const swim = /^bad(?:\s+v(?:ecka)?\.?\s*(\d{1,2}))?$/iu.exec(kind);
      if (!swim) continue;
      const spans = clockRanges(time);
      if (spans === null) throw new Error("Missing Hassela pool hours");
      const [left, right] = days.toLowerCase().split(/\s*[-–]\s*/u);
      const first = weekdays.indexOf(left), last = right ? weekdays.indexOf(right) : first;
      if (first < 0 || last < first) continue;
      for (const week of tableWeeks.filter(week => !swim[1] || week === Number(swim[1]))) {
        const start = isoWeekStart(week > 30 ? year : year + 1, week);
        for (let day = first; day <= last; day++) {
          const date = addDays(start, day);
          if (spans.length) publishedDays.add(date);
          for (const group of hours) addOverride(exceptions, group, date, spans);
        }
      }
    }
  }
  const opening = [...publishedDays].sort()[0];
  const closure = premiere && opening > today && opening <= addDays(today, 14)
    ? { from: today, to: addDays(opening, -1), text: "Stängt fram till badpremiären", url: source.url } : undefined;
  return { hours, exceptions, closure };
}

function parseHasselabadetSummer($, venue, source, today) {
  const rows = lines($, $("p,h2,h3,h4"));
  const text = rows.join(" ");
  const season = text.match(/(\d{1,2} \p{L}+)\s*[-–]\s*(\d{1,2} \p{L}+) (20\d{2})/gu)
    ?.map(range => range.match(/(\d{1,2} (?:juni|juli|augusti))\s*[-–]\s*(\d{1,2} (?:juni|juli|augusti)) (20\d{2})/iu))
    .filter(Boolean).at(-1);
  const swimming = text.match(/Poolen:\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s+alla dagar/iu);
  if (!season || !swimming) return { hours: [] };
  const year = Number(season[3]);
  const from = dateOf(season[1], today, year), to = dateOf(season[2], today, year);
  const open = clockRanges(swimming[1]);
  return publishedSummer([{ from, to, week: Array(7).fill(open) }], year, today, source);
}

function parseBoxholmSwim($, venue, source, today, holidayHtml) {
  const table = $("table").toArray().find(node => /Receptionen.*Motionssim/iu.test(normal($(node).text())));
  const rows = tableRows($, table);
  const read = pattern => rows.find(([name]) => pattern.test(name))?.slice(1)
    .map(cell => clockRanges(eslovClock(cell)) ?? []);
  const desk = read(/^Receptionen$/iu), lap = read(/^Motionssim$/iu), gym = read(/^Gymmet med/iu);
  const family = read(/^Lek i halva/iu), teaching = read(/^Lek i lilla/iu);
  if ([desk, lap, gym, family, teaching].some(week => week?.length !== 7)) throw new Error("Missing Boxholm swimming timetable");
  const week = [desk.map((windows, day) => windows.flatMap(gate => combineSwimWindows([...lap[day], ...family[day], ...teaching[day]]).flatMap(swim => {
    const start = Math.max(gate.start, swim.start), end = Math.min(gate.end, swim.end);
    return end > start ? [{ start, end }] : [];
  }))), lap, family, teaching, gym];
  const hours = venue.groups.map((group, i) => makeGroup(group, week[i], source));
  const exceptions = [];
  if (holidayHtml) {
    const holiday = load(holidayHtml);
    for (const row of lines(holiday, holiday(".sv-text-portlet-content p"))) {
      const match = row.match(/^([\d,\s]+(?:och\s+\d+)?)[\s,]+(december|januari)\s+(20\d{2})$/iu);
      if (!match) continue;
      for (const [day] of match[1].matchAll(/\d{1,2}/gu)) {
        const date = dateOf(day + " " + match[2], today, Number(match[3]));
        for (const group of hours.filter(group => group.kind !== "gym")) addOverride(exceptions, group, date, []);
      }
    }
  }
  return { hours, exceptions };
}

function parseVadstenaSwim($, venue, source, today) {
  const rows = lines($, $("h5,p,li"));
  const start = rows.findIndex(row => /^Ordinarie badtider$/iu.test(row));
  const end = rows.findIndex((row, i) => i > start && /Kassan stänger \d+ minuter/iu.test(row));
  if (start < 0 || end < 0) throw new Error("Missing Vadstena public timetable or entry cutoff");
  const lead = Number(rows[end].match(/Kassan stänger (\d+) minuter/iu)[1]);
  const week = Array.from({ length: 3 }, () => weekdays.map(() => []));
  const entryExceptions = [];
  let day = -1;
  let seasonalSaturday = false;
  for (const row of rows.slice(start + 1, end)) {
    const dayLabel = row.match(weekdayStart);
    if (dayLabel) {
      day = weekdays.indexOf(dayLabel[1].toLowerCase());
      if (day === 5 && /stängt maj[-–]aug/iu.test(row)) seasonalSaturday = true;
      const limit = row.match(/(\d{1,2}\/\d{1,2}) stänger kassan (\d{1,2})[.:](\d{2})/iu);
      if (limit) entryExceptions.push({ date: dateOf(limit[1], today), cap: minutes(limit[2], limit[3]) });
    }
    const group = /^Motionssim|^Pensionärer/iu.test(row) ? 0 : /^Lek stora/iu.test(row) ? 1 : /^Lilla\/Mellan/iu.test(row) ? 2 : -1;
    const windows = group >= 0 && clockRanges(row);
    if (day >= 0 && windows?.length) week[group][day].push(...windows.map(span => ({
      ...span, ...(/^Pensionärer/iu.test(row) && { note: "Pensionärsbad" }),
    })));
  }
  if (!week[0].some(day => day.length)) throw new Error("No Vadstena swimming hours");
  const entryWeek = weekdays.map((_, day) => combineSwimWindows(week.flatMap(group => group[day]))
    .map(({ start, end }) => ({ start, end: end - lead })).filter(row => row.end > row.start));
  const hours = venue.groups.map((group, i) => makeGroup(group, [entryWeek, ...week][i], source));
  const exceptions = entryExceptions.filter(item => item.date).map(({ date, cap }) => ({ from: date, to: date, kind: "entry", label: hours[0].label, cap }));
  if (seasonalSaturday) {
    const year = Number(today.slice(0, 4));
    for (const calendar of [year, year + 1]) {
      for (let date = calendar + "-05-01"; date <= calendar + "-08-31"; date = addDays(date, 1)) {
        if (new Date(date).getUTCDay() === 6) for (const group of hours) addOverride(exceptions, group, date, []);
      }
    }
  }
  return { hours, exceptions };
}

function parseGusumSwim($, venue, source, today) {
  const table = $("table").toArray().find(node => /Besöksgrupp/iu.test(normal($(node).text())));
  const week = weekdays.map(() => []);
  for (const [label, time, note] of tableRows($, table)) {
    const day = weekdays.indexOf(label?.split(" ")[0].toLowerCase());
    const windows = day >= 0 && clockRanges(time);
    if (windows?.length) week[day].push(...windows.map(span => ({ ...span, note })));
  }
  if (!week.some(day => day.length)) throw new Error("No Gusum swim times");
  const hours = venue.groups.map(group => makeGroup(group, week, source));
  const exact = normal($("body").text());
  if (!/September: Tisdag.*Oktober till april:.*Maj: Tisdag/iu.test(exact)) throw Error("Missing Gusum season information");
  const exceptions = [];
  const year = Number(today.slice(0, 4));
  for (const calendar of [year, year + 1]) {
    for (const month of ["05", "09"]) for (let date = calendar + "-" + month + "-01"; date.startsWith(calendar + "-" + month); date = addDays(date, 1)) {
      if (new Date(date).getUTCDay() === 6) for (const group of hours) addOverride(exceptions, group, date, []);
    }
    for (const group of hours) exceptions.push({ from: calendar + "-06-01", to: calendar + "-08-31", kind: group.kind, label: group.label, intervals: [] });
  }
  const closure = today.slice(5) >= "06-01" && today.slice(5) <= "08-31"
    ? { from: year + "-06-01", to: year + "-08-31", text: "Stängt för sommaren", url: source.url } : undefined;
  return { hours, exceptions, closure };
}

function parseVallentunaSwim($, venue, source, today) {
  const rows = $("main section.elementor-top-section").toArray().map(row =>
    $(row).find("> .elementor-container > .elementor-column").toArray().map(cell => normal($(cell).text())));
  const days = rows.find(row => row.includes("må-to") && row.includes("fre"));
  const guest = rows.find(row => /^Simhall Badgäst$/iu.test(row[0]));
  const daysOfWeek = ["må-to", "må-to", "må-to", "må-to", "fre", "lör", "sön"];
  const week = days && guest && daysOfWeek.map(label => clockRanges(fullClock(guest[days.indexOf(label)] ?? "")));
  if (!week || week.some(day => day === null)) throw new Error("Missing Vallentuna guest swimming hours");
  const group = makeGroup({ label: "Simhall Badgäst", kind: "swim" }, week, source);
  const exceptions = [];
  const holidayHeader = rows.find(row => row.includes("simhall") && row.some(cell => /reception.*gym/iu.test(cell)));
  const poolColumn = holidayHeader?.indexOf("simhall") ?? -1;
  for (const [label, day, ...rest] of rows) {
    const match = day?.match(/^(\p{L}+) (\d{1,2}\/\d{1,2}) (20\d{2})$/iu);
    if (!match || poolColumn < 2) continue;
    const date = dateOf(match[2], today, Number(match[3]));
    if (!date) continue;
    const holiday = holidayDates(Number(match[3]))[label.toLowerCase().replace(/^långfredag$/u, "långfredagen")];
    const intervals = clockRanges(fullClock(rest[poolColumn - 2] ?? ""));
    if (weekdays[weekday(date)] !== match[1].toLowerCase() || holiday && holiday !== date || intervals === null) {
      // The publisher's Easter 2027 dates disagree with both its weekdays and holiday names.
      for (const disputed of new Set([date, holiday].filter(Boolean))) {
        if (!exceptions.some(item => item.from === disputed && item.unconfirmed)) {
          exceptions.push({ from: disputed, to: disputed, kind: "swim", unconfirmed: true });
        }
      }
    } else addOverride(exceptions, group, date, intervals);
  }
  const maintenance = rows.flat().find(text => /simhallen är stängd för underhåll/iu.test(text))
    ?.match(/underhåll (\d{1,2})\s*[-–]\s*(\d{1,2}) (\p{L}+) varje år/iu);
  if (maintenance) {
    for (const year of [Number(today.slice(0, 4)), Number(today.slice(0, 4)) + 1]) {
      const from = dateOf(maintenance[1] + " " + maintenance[3], today, year);
      const to = dateOf(maintenance[2] + " " + maintenance[3], today, year);
      if (from && to && from <= to) exceptions.push({ from, to, kind: "swim", intervals: [] });
    }
  }
  const schedule = $("a[href]").toArray().flatMap(node => {
    if (normal($(node).text()) !== "Schema simhall") return [];
    const href = $(node).attr("href");
    if (!URL.canParse(href, source.url)) return [];
    const url = new URL(href, source.url);
    return url.origin === new URL(source.url).origin && /^\/wp-content\/uploads\/\d{4}\/\d{2}\/Simhallsschema[^/]+\.(?:jpe?g|png|pdf)$/iu.test(url.pathname)
      ? [{ title: "Schema för motionssim och Plask & Lek", url: url.href }] : [];
  })[0];
  const visit = schedule && { ...venue.visit, links: [...venue.visit?.links ?? [], schedule] };
  return { hours: [group], exceptions, ...(visit && { visit }) };
}

function parseMarieviksbadet($, venue, source, _today, facility) {
  if (!facility || normal(facility("main h1").first().text()) !== venue.name) return { hours: [] };
  const overview = facilityPageText(facility, venue.name);
  const safety = facilityPageText(facility, "Säkerhet");
  const water = facilityPageText(facility, "Badvattenkvalitet");
  const winter = overview.find(text => /^Under vintersäsongen hålls en bassäng fri från is/iu.test(text));
  const notes = [
    overview.includes("Det kostar inget att bada vid Marieviksbadet.") && "Fri entré.",
    overview.some(text => text.endsWith("Badet består av tre bassänger med sjövatten.")) && "Bassängerna innehåller sjövatten.",
    safety.some(text => /^Det är endast tillåtet att bada i bassängerna\./iu.test(text)) && "Bada bara i bassängerna.",
    safety.some(text => /^Badplatsen är obevakad\./iu.test(text)) && "Badplatsen är obevakad.",
    water.includes("Under sommaren tas regelbundet vattenprover för att mäta förekomst av vissa bakterier.") &&
      "Staden tar regelbundet vattenprover på sommaren. Provtemperaturerna gäller provtillfället.",
  ].filter(Boolean);
  const visit = { ...venue.visit, notes };
  const project = $("main p").toArray().map(node => normal($(node).text()));
  if (!overview.some(text => /(?:badet|anläggningen) är (?:öppen|öppet) året om/iu.test(text)) ||
    !project.some(text => /kajbadet/iu.test(text) && /badet är en offentlig plats och (?:kommer vara|är) öppet dygnet runt/iu.test(text)
      && /badet öppnades/iu.test(text))) {
    if (winter) notes.unshift(winter);
    return { hours: [], visit };
  }
  const group = makeGroup({ label: "Kajbad", kind: "swim" }, weekdays.map(() => [{ start: 0, end: 1440 }]), source);
  if (winter) group.notes.push(winter);
  return { hours: [group], visit };
}

const parsers = {
  datedHjortvikenPass: parseHjortvikenPass,
  datedMarieviksbadet: parseMarieviksbadet,
  vallentunaSwim: parseVallentunaSwim,
  boxholmSwim: parseBoxholmSwim,
  vadstenaSwim: parseVadstenaSwim,
  gusumSwim: parseGusumSwim,
  radahallenWeek: parseRadahallenWeek,
  datedVitaSandarsPool: parseVitaSandarsPool,
  backeforsPublicBooking: parseBackeforsPublicBooking,
  datedHasselabadetSummer: parseHasselabadetSummer,
  ockelboSwim: parseOckelboSwim,
  hoforsSwim: parseHoforsSwim,
  edsbynSwim: parseEdsbynSwim,
  datedBergsjoSwim: parseBergsjoSwim,
  datedHasselaSwim: parseHasselaSwim,
  datedKrokomCalendar: parseKrokomCalendar,
  datedNossebroHours: parseNossebroHours,
  herrljungaSportcenter: parseHerrljungaSportcenter,
  datedVargardaWeek: parseVargardaWeek,
  datedTangaSeason: parseTangaSeason,
  skepplandaWeek: parseSkepplandaWeek,
  soderhamnAquarena: parseSoderhamnAquarena,
  farilaSwim: parseFarilaSwim,
  arjangWeek: parseArjang,
  grumsWeek: parseGrums,
  forsnasbadetWeek: parseForsnasbadet,
  hagforsWeek: parseHagfors,
  klaralvsbadetWeek: parseKlaralvsbadet,
  datedHoljebadet: parseHoljebadet,
  datedVictoriabadet: parseVictoriabadet,
  datedHalleviksbadet: parseHalleviksbadet,
  arvikaWeek: parseArvika,
  acticTabs: (page, venue, source, today) => parseActic(page, venue, source, today),
  gallivareSwim: parseGallivareSwim,
  harjedalenMunicipalSwim: parseHarjedalenMunicipal,
  datedRamundbergetSwim: parseRamundbergetSwim,
  oskarshamnSwim: parseOskarshamnSwim,
  salaSwim: parseSalaSwim,
  monsterasHours: parseMonsterasHours,
  ljungandalensHours: parseLjungandalensHours,
  datedMoliden: parseMoliden,
  lunnevibadet: parseLunnevibadet,
  borgholmHours: parseBorgholmHours,
  kramforsPoolHours: parseKramforsPoolHours,
  akerbobadetHours: parseAkerbobadetHours,
  datedAkerbobadetOutdoor: parseAkerbobadetOutdoor,
  datedBodaSand: parseBodaSand,
  datedKapelludden: parseKapelludden,
  datedToreboda: parseToreboda,
  datedArdalabadet: parseArdalabadet,
  datedVilanOutdoor: parseVilanOutdoor,
  datedAmalSimhall: parseAmalSimhall,
  datedUlricehamnSimhall: parseUlricehamnSimhall,
  datedTarnabadet: parseTarnabadet,
  bollnasSwim: parseBollnasSwim,
  hudikSwim: parseHudikSwim,
  datedKarlskronaSwim: parseKarlskronaSwim,
  vaggaIndoor: parseVaggaIndoor,
  summerHalf: parseSummerHalf,
  vastervikSwim: parseVastervikSwim,
  vastervikResort: parseVastervikResort,
  blackstadPool: parseBlackstadPool,
  solvikenPool: parseSolviken,
  datedHagadal: parseHultsfredHours,
  hultsfredWeekly: parseHultsfredHours,
  acticCarousel: (page, venue, source, today) => parseActic(page, venue, source, today),
  zoeziPoolHours: parseZoeziPoolHours,
  billesholmWeek: parseBillesholmWeek,
  landskronaTables: parseLandskronaTables,
  hebyArena: parseHebyArena,
  gavleOpeningLists: parseGavleOpeningLists,
  stenungsundArena: parseStenungsundArena,
  partilleBjorndammen: parsePartilleBjorndammen,
  datedHedensBy: parseHedensBy,
  sundsvallAccordions: parseSundsvallAccordions,
  datedStodeSummer: parseStodeSummer,
  borasWeek: parseBorasWeek,
  valberg: parseValberg,
  sundstabadet: parseSundstabadet,
  sundstaActivity: parseSundstaActivity,
  markKaskad: parseMarkKaskad,
  datedMarkarydIndoor: parseMarkarydIndoor,
  datedMarkarydOutdoor: parseMarkarydOutdoor,
  osmo: (page, _venue, source, today) => parseOsmo(page, source, today),
  abybadetMolndal: parseAbybadetMolndal,
  streteredsbadet: parseStreteredsbadet,
  tranemoSimhall: parseTranemoSimhall,
  torvalla: (page, _venue, source, today) => parseTorvalla(page, source, today),
  tumlaren: parseTumlaren,
  smogensHafvsbad: parseSmogensHafvsbad,
  lidkopingsBadhus: parseLidkopingsBadhus,
  datedFramnasbadet: parseFramnasbadet,
  mariestadsBadhus: parseMariestadsBadhus,
  datedEkudden: parseEkudden,
  sjuntorp: parseSjuntorp,
  arenaAlvhogsborg: parseArenaAlvhogsborg,
  datedKirunaSwim: parseKirunaSwim,
  datedArenaSkovde: parseArenaSkovde,
  odenbadet: parseOdenbadet,
  datedFalkopingOutdoors: parseFalkopingOutdoors,
  headedWeek: parseHeadedWeek,
  stromstadSimhall: parseStromstadSimhall,
  moreHotell: parseMoreHotell,
  stromstadRehab: parseStromstadRehab,
  tanumstrand: parseTanumstrand,
  sollefteaAquarena: parseSollefteaAquarena,
  sollefteaLocalPool: parseSollefteaLocalPool,
  sitevisionPoolWeek: parseSitevisionPoolWeek,
  kungsorPoolHours: parseKungsorPoolHours,
  ekangsbadetHours: parseEkangsbadetHours,
  vallmobadetHours: parseVallmobadetHours,
  datedSkantzoSummer: parseSkantzoSummer,
  hallsbergIndoor: parseHallsbergIndoor,
  datedHallsbergOutdoor: parseHallsbergOutdoor,
  datedTimra: parseTimra,
  eksjoHours: parseEksjoHours,
  strandbadetHours: parseStrandbadetHours,
  iksuHours: parseIksuHours,
  kokpunktenHours: parseKokpunktenHours,
  tillbergaHours: parseTillbergaHours,
  nassjoHours: parseNassjoHours,
  balstaHours: parseBalstaHours,
  tollstorpsHours: parseTollstorpsHours,
  kopingIndoor: parseKopingIndoor,
  kopingMalma: parseKopingIndoor,
  datedKopingOutdoor: parseKopingOutdoor,
  noraHours: parseNoraHours,
  energikallanTables: parseEnergikallan,
  datedBergslagenOutdoor: parseBergslagenOutdoor,
  mullsjoHours: parseMullsjoHours,
  jonkopingHours: parseJönköpingHours,
  halleforsHours: parseHalleforsHours,
  kristinehamnHours: parseKristinehamnHours,
  ornahallenHours: parseOrnahallenHours,
  datedOrnskoldsvik: parseOrnskoldsvik,
  datedParadiset: parseParadiset,
  datedMellanselsbadet: parseMellanselsbadet,
  brahogsbadetIndoor: parseBrahogsbadetIndoor,
  datedBrahogsbadetOutdoor: parseBrahogsbadetOutdoor,
  datedSvedalaSummer: parseSvedalaSummer,
  harnosand: parseHarnosand,
  halledal: parseHalledal,
  arjeplogWeek: parseArjeplogWeek,
  overtorneaWeek: parseOvertorneaWeek,
  overtorneaBooking: parseHedenasetStatus,
  datedPajalaWeeks: parsePajalaWeeks,
  arvidsjaurWeek: parseArvidsjaur,
  datedAlvsbynWeeks: parseAlvsbynWeeks,
  overkalixWeek: parseOverkalixIndoor,
  overkalixSummer: parseOverkalixSummer,
  datedKockumSwim: parseKockumSwim,
  aquasundOpenSwim: parseAquasundOpenSwim,
  malmoHours: parseMalmoHours,
  datedVattufjall: parseVattufjall,
  areMunicipalHours: parseAreMunicipal,
  jarpenSwim: parseJarpen,
  kallSwim: parseKall,
  holidayClubAreSwim: parseHolidayClubAre,
  datedStromsundIndoor: parseStromsundIndoor,
  datedStromsundOutdoor: parseStromsundOutdoor,
  maserhallen: parseMaserhallen,
  hogevallHours: parseHogevall,
  valhallaHours: parseValhalla,
  valhallaFamily: parseValhallaFamily,
  parkbadetTables: parseParkbadetTables,
  kumlaIndoor: parseKumlaIndoor,
  datedKumlaOutdoor: parseKumlaOutdoor,
  pepparrotsbadetLists: parsePepparrotsbadetLists,
  poolScheduleTable: parsePoolScheduleTable,
  vaggerydWeek: parseVaggerydWeek,
  gullmarsborgHours: parseGullmarsborgHours,
  lundbyMjolbyTables: parseLundbyMjolbyTables,
  weekdayAdmission: parseWeekdayAdmission,
  emmabodaHours: parseEmmabodaHours,
  trelleborgBadhusWeek: parseTrelleborgBadhus,
  datedAnderslovSummer: parseAnderslövSummer,
  nolhagaAccordions: parseNolhagaAccordions,
  rimnersbadetHours: parseRimnersbadet,
  datedLandbadet: parseLandbadet,
  datedHafstenPool: parseHafstenPool,
  weekSpans: parseWeekSpans,
  halsansHus: parseHalsansHus,
  clubWeek: parseClub,
  hindasgardenHours: parseHindasgarden,
  botkyrkaTable: (page, _venue, source, today) => parseBotkyrka(page, source, today),
  datedGullringen: parseGullringen,
  datedGrodis: parseGrodis,
  gotlandCalendar: parseGotlandCalendar,
  vetlandaHours: parseVetlandaHours,
  kustparksbadet: parseKustparksbadet,
  datedKneippbyn: parseKneippbyn,
  weeklyTables: parseWeeklyTables,
  avestaPool: parseAvestaPool,
  moraSwim: parseMoraSwim,
  datedSitevisionSwimCalendar: parseSitevisionSwimCalendar,
  malungHours: parseMalungHours,
  datedExperiumPools: parseExperiumPools,
  datedTjarnhedPool: parseTjarnhedPool,
  venjanSwim: parseVenjanSwim,
  storumanHours: parseStorumanHours,
  malaHours: parseMalaHours,
  knivstaWeek: parseWeeklyTables,
  ystadArenaWeek: parseYstadArena,
  datedNybrostrand: parseNybrostrand,
  jokkmokkWeek: parseJokkmokkWeek,
  jokkmokkSummer: parseJokkmokkSummer,
  datedTables: parseDated,
  datedList: parseDated,
  datedMotalaCalendar: parseMotalaCalendar,
  datedFalkenbergCalendar: parseFalkenbergCalendar,
  datedSaxnasSummer: parseSaxnasSummer,
  datedPirateIslandCalendar: parsePirateIslandCalendar,
  datedForshallen: parseForshallen,
  datedTibroWarm: parseTibroWarm,
  datedLimeparkCalendar: parseLimeparkCalendar,
  datedSitevision: parseSitevisionCalendar,
  datedNorsjo: parseNorsjoHours,
  datedServiceGuide: parseServiceGuide,
  datedPublishedWeeks: parsePublishedWeeks,
  vindelnHours: parseVindelnHours,
  datedSeasonWeeks: parseSeasonWeeks,
  datedSjoviken: parseSjoviken,
  datedLedaSummer: parseLedaSummer,
  datedStorviksbadet: parseStorviksbadet,
  datedFjardhundra: parseFjardhundra,
  datedParydSummer: parseParydSummer,
  pilangenHours: parsePilangenHours,
  vattnetsHus: parseVattnetsHus,
  datedLammhultSummer: parseLammhultSummer,
  piteaIndoor: parsePiteaIndoor,
  datedNorrstrand: parseNorrstrand,
  piteHavsbad: parsePiteHavsbad,
  datedPiteOutdoor: parsePiteOutdoor,
  lugnetCalendar: parseLugnet,
  bjursasWeek: parseBjursas,
  luleaIndoor: parseLuleaIndoor,
  datedLuleaSummer: parseLuleaSummer,
  datedSundsvallOutdoors: parseSundsvallOutdoors,
  datedImageSchedule: parseDatedImageSchedule,
  storsjobadet: parseStorsjobadet,
  himlabadet: parseHimlabadet,
  halmstadArena: parseHalmstadArena,
  halmstadOutdoors: parseHalmstadOutdoors,
  datedObbolabadet: parseObbolabadet,
  datedSkultunabadet: parseSkultunabadet,
  datedDrottninghogsbadet: parseDrottninghogsbadet,
  datedSummerSentence: parseSummerSentence,
  datedFirstCampSummer: parseFirstCampSummer,
  ugglebadetIndoor: parseUgglebadetIndoor,
  datedFirstCampMolle: parseFirstCampMolle,
  datedFirstCampPoolCard: parseFirstCampPoolCard,
  datedFirstCampDailyPool: parseFirstCampDailyPool,
  orkelljungaPool: parseOrkelljungaPool,
  angelholmMunicipal: parseAngelholmMunicipal,
  vattnetsHusAngelholm: parseVattnetsHusAngelholm,
  datedEdeforsCalendar: parseEdeforsCalendar,
  nordpoolen: parseNordpoolen,
  datedOutdoorCalendar: parseOutdoorCalendar,
  goingeIndoor: parseGoingeIndoor,
  datedGoingeSummer: parseGoingeSummer,
  poolHoursByHeading: parsePoolHoursByHeading,
  korsavadHours: parseKorsavad,
  horbyIndoor: parseHorbyIndoor,
  bromollaHours: parseBromollaHours,
  osthammarPools: parseOsthammarPools,
  datedSanktOlofSummer: parseSanktOlofSummer,
  osbySwimmingTabs: parseOsbySwimmingTabs,
  facilityHoursList: parseFacilityHoursList,
  osterlenbadetHours: parseÖsterlenbadet,
  datedTomelillaOutdoor: parseTomelillaOutdoor,
  datedSunnePark: parseSunnePark,
  datedTosselillaSeason: parseTosselillaSeason,
  datedVannasbadet: parseVannasbadet,
  oasenHours: parseOasenHours,
  datedKungalvUtebad: parseKungalvUtebad,
  varnamoIndoor: parseVarnamoIndoor,
  tranasHours: parseTranasHours,
  datedForsheda: parseForshedaSeason,
  datedVarnamobadet: parseVarnamobadetSeason,
  kristianstadBadrike: parseKristianstadBadrike,
  datedKristianstadOutdoor: parseKristianstadOutdoor,
  vattenpalatsetHours: parseVattenpalatsetHours,
  ursandSeason: parseUrsandSeason,
  publicPoolTables: parsePublicPoolTables,
  savsjoHours: parseSavsjoHours,
  sorseleHours: parseSorseleHours,
  bjurholmHours: parseBjurholmHours,
  gisleHours: parseGisleHours,
  datedHorsjobadet: parseHorsjobadet,
  datedHargePool: parseHargePool,
  datedSannabadet: parseSannabadet,
  anderstorpSwim: parseAnderstorpSwim,
  poolHoursSentence: parsePoolHoursSentence,
  datedKalixStrandangsbadet: parseKalixStrandangsbadet,
  kalixSportCity: parseKalixSportCity,
  nordmalingHours: parseNordmalingHours,
  haparandaHours: parseHaparandaHours,
  vellingeHours: parseVellingeHours,
  hoganasHours: parseHoganasHours,
  arildSummer: parseArildSummer,
  datedMolleSummer: parseMolleSummer,
  burlovsbadet: parseBurlovsbadet,
  skurupOutdoor: parseSkurupOutdoor,
  sjoboIndoor: parseSjoboIndoor,
  datedSjoboOutdoor: parseSjoboOutdoor,
  karlsrobadet: parseKarlsrobadet,
  datedEslovOutdoor: parseEslovOutdoor,
  klippanHours: parseKlippanHours,
  fagerstaWeek: parseFagerstaHours,
  datedLjungbyhedSummer: parseLjungbyhedSummer,
  hoorSwim: parseHoorSwim,
  arbogaWeek: parseArbogaHours,
  nybroHours: parseNybroHours,
  datedTorsbyIndoor: parseTorsbyIndoor,
  sysslebacksHours: parseSysslebacksHours,
  saffleHours: parseSaffleHours,
  datedLeksandSwim: parseLeksandSwim,
  datedLeksandSommarland: parseLeksandSommarland,
  filipstadSwim: parseFilipstadSwim,
  datedStorforsSwim: parseStorforsSwim,
  flenSwim: parseFlenSwim,
  larslundaSwim: parseLarslundaSwim,
  akersbadetSwim: parseAkersbadetSwim,
  katrineholmSwim: parseKatrineholmSwim,
  gnestaSwim: parseGnestaSwim,
  vingakerSwim: parseVingakerSwim,
  datedVansbroSwim: parseVansbroSwim,
  datedPlasket: parsePlasket,
  bergPoolHours: parseBergPoolHours,
  ratansSeason: parseRatansSeason,
  storhognaSwim: parseStorhognaSwim,
  datedLangbrohallen: parseLangbrohallen,
  datedBredangsbadet: parseBredangsbadet,
  datedStugunTerms: parseStugunTerms,
  enaPoolWeek: parseEnaPoolWeek,
  skonvikPublicWeek: parseSkonvikPublicWeek,
  skonvikWarmWeek: parseSkonvikWarmWeek,
  ronnebyTable: parseRonnebyTable,
  gustavsvikCalendar: parseGustavsvikCalendar,
  datedGustavsvikSummer: parseGustavsvikSummer,
  lyckseleHours: parseLyckseleHours,
  lyckseleKristineberg: parseKristinebergSeason,
  kalarneTerms: parseKalarneTerms,
  datedAnsia: parseAnsiaSeason,
  datedLuftabadet: parseLuftabadet,
  lapplandPoolHours: parseLapplandPoolHours,
  virdaHours: parseVirdaHours,
  datedVislandabadet: parseVislandabadet,
  ljungbyIndoor: parseLjungbyIndoor,
  ljungbySmallPool: parseLjungbySmallPool,
  datedLjungbyOutdoor: parseLjungbyOutdoor,
  laholmIndoor: parseLaholmIndoor,
  vilhelminaHours: parseVilhelminaHours,
  doroteaHours: parseDoroteaHours,
  datedLaholmOutdoors: parseLaholmOutdoors,
  datedTierp: parseTierpHours,
  datedRorholmsbadet: parseRorholmsbadet,
  datedKostaCamping: parseKostaCamping,
  gylleneHornetWeek: parseGylleneHornetHours,
  datedKostaLodge: parseKostaLodge,
  summer: parseSeason,
  datedIdreFjallPool: parseIdreFjallPool,
  datedBosonPool: parseBosonPool,
  datedBreviksbadet: parseBreviksbadet,
  seasonNotice: parseSeason,
  datedOrmobadet: parseOrmobadet,
  osterasbadet: parseOsterasbadet,
  ersbodabadet: parseErsbodabadet,
  furubodaPublicSwim: parseFurubodaPublicSwim,
  oasenKungsholmen: parseOasenKungsholmen,
  sturebadetDayPass: parseSturebadetDayPass,
  satraBrunnSwim: parseSatraBrunnSwim,
  ribersborgBath: parseRibersborgBath,
  moraHotelSpa: parseMoraHotelSpa,
  hallstabergetSpa: parseHallstabergetSpa,
  arlandaPool: parseArlandaPool,
  elementsUmea: parseElementsUmea,
  elementsStockholm: parseElementsStockholm,
  elementsSundsvall: parseElementsSundsvall,
  hotelSkansenSpa: parseHotelSkansenSpa,
  ronnebyGardenSpa: parseRonnebyGardenSpa,
  datedVisbySummerPools: parseVisbySummerPools,
  factsOnly: parseSeason,
};

function publishedCoordinates(latitude, longitude) {
  const number = value => typeof value === "number" || typeof value === "string" && value.trim() ? Number(value) : NaN;
  const lat = number(latitude), lon = number(longitude);
  if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return [lat, lon];
}

function parsedFacts($, venue, url) {
  const region = venue.outdoorHeading ? sundsvallOutdoorBlock($, venue)
    : venue.factsSelector ? $(venue.factsSelector).first() : $("main").length ? $("main") : $("body");
  const structured = $("script[type='application/ld+json']").toArray().flatMap(node => {
    try { return [JSON.parse($(node).text())]; } catch { return []; }
  }).find(entry => entry?.geo && entry.address);
  const maps = region.find("a[href*='google']").toArray().map(node => $(node).attr("href"))
    .map(link => link?.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/u)).find(Boolean);
  const location = publishedCoordinates(structured?.geo.latitude, structured?.geo.longitude)
    ?? publishedCoordinates(maps?.[1], maps?.[2]) ?? venue.location;
  const address = sourceAddress(structured?.address.streetAddress) ?? venue.address;
  const photos = region.find("img[src]").toArray().flatMap(node => {
    const src = $(node).attr("src");
    const alt = normal($(node).attr("alt") ?? "");
    if (!/badhus|bassäng|simhall|simning|sydpool|mörbybad|motionssim|utebad/iu.test(alt)) return [];
    const href = new URL(src, url);
    if (href.protocol !== "https:") return [];
    const preview = advertisedPreview($, node, new URL(url).origin);
    return [{ url: href.href, ...(preview ? { preview } : {}), source: url, caption: alt, publisher: venue.operator }];
  }).slice(0, 5);
  if (venue.contactSourceOnly) return { address, location, photos };
  const foundContact = venue.contactHeading ? municipalReception($, venue.contactHeading, url) : parseContact($, region, url);
  const contact = venue.contact ? {
    phone: foundContact?.phone ?? venue.contact.phone,
    email: foundContact?.email ?? venue.contact.email,
    facebook: foundContact?.facebook ?? venue.contact.facebook,
    source: url,
  } : foundContact;
  return { address, location, contact: venue.id === "varby-simhall" ? varbyReception($, url, contact) : contact, photos };
}

function municipalReception($, heading, source) {
  const lines = facilityPageText($, heading);
  const text = lines.join(" ");
  const phone = text.match(/(?:Telefon\s*:?|Kontakta bokningsansvarig på Fritidsavdelningen på)\s*(0\d{1,3}[- ]\d[\d -]{4,11}\d)/iu)?.[1];
  const email = text.match(/(?:E-post|skicka epost till):\s*([\w.%+-]+@[\w.-]+\.[a-z]{2,})\b/iu)?.[1];
  const sharedSocial = $("main a[href]").filter((_, node) =>
    /^Friluftsbad i Lunds kommun \(Facebook\.com\)$/iu.test(normal($(node).text()))).first().attr("href");
  const facebook = sharedSocial && parseContact($, $([]), source, [sharedSocial])?.facebook;
  return phone || email || facebook ? { phone, email, facebook, source } : undefined;
}

function enrichFyrishovClosure(closure, project, previousClosure, today) {
  const previous = previousClosure?.url === fyrishovRenovationUrl ? previousClosure.text : "";
  let estimate, summer;
  if (project) {
    const $ = load(project);
    if ($("link[rel=canonical]").attr("href") !== fyrishovRenovationUrl) return closure;
    estimate = facilityPageText($, "När kommer planeringen för åtgärderna av Fyrishovs bad att vara klar?")
      .map(line => line.match(/\bVår uppskattning just nu är att badet öppnar igen under första delen av (20\d{2})\./u)?.[1]).find(Boolean);
    summer = facilityPageText($, "Kommer sommarbadet också att vara stängt?")
      .map(line => line.match(/\bkommer att vara stängt för åtgärder sommaren (20\d{2})\./u)?.[1]).find(Boolean);
  } else {
    estimate = previous.match(/Fyrishov bedömer att badet kan öppna tidigt (20\d{2})\./u)?.[1];
    summer = previous.match(/Sommarbadet är stängt sommaren (20\d{2})\./u)?.[1];
  }
  const updates = [
    estimate && today <= estimate + "-06-30" && `Fyrishov bedömer att badet kan öppna tidigt ${estimate}.`,
    summer && today <= summer + "-08-31" && `Sommarbadet är stängt sommaren ${summer}.`,
  ].filter(Boolean);
  return updates.length ? { ...closure, text: [closure.text, ...updates].join(" "), url: fyrishovRenovationUrl } : closure;
}

export function parseRegistered(venue, opening, facts, today, checkedAt, specialHours, previousSection, hoursCalendar) {
  const hoursUrl = new URL(venue.hoursUrl ?? venue.url, venue.url).href;
  const factsUrl = new URL(venue.factsUrl ?? venue.url, venue.url).href;
  const source = { url: hoursUrl, checkedAt };
  const published = ["datedLimeparkCalendar", "datedServiceGuide", "datedFalkenbergCalendar", "datedPirateIslandCalendar"].includes(venue.format) ? opening : load(opening);
  const parsedFactsPage = facts ? load(facts) : undefined;
  const supportingPage = venue.hoursCalendarUrl ? hoursCalendar && load(hoursCalendar)
    : ["datedMarieviksbadet", "datedLandbadet", "sjoboIndoor", "datedSjoboOutdoor", "datedEslovOutdoor", "solvikenPool", "datedGoingeSummer", "klippanHours", "datedSunnePark", "datedHasselaSwim", "arbogaWeek", "datedPlasket", "datedLeksandSommarland", "skonvikWarmWeek", "datedBreviksbadet", "kalixSportCity"].includes(venue.format) ? parsedFactsPage : specialHours;
  const missingOptionalHours = venue.hoursOptional && !opening;
  if (!missingOptionalHours && venue.requiredSourceHeading &&
    (published("link[rel=canonical]").attr("href") !== source.url ||
    normal(published("h1").first().text()) !== venue.requiredSourceHeading)) {
    throw new Error("Unrecognized facility page for " + venue.name);
  }
  const reference = missingOptionalHours && venue.format === "datedKarlskronaSwim" && venue.referenceHours;
  if (reference) {
    source.checkedAt = "";
    source.referenceDate = reference.date;
  }
  const timetable = reference ? karlskronaHours(reference.rows, venue, source, reference.date, reference.admissionOffset)
    : missingOptionalHours ? {} : parsers[venue.format](published, venue, source, today, supportingPage);
  if (venue.format === "kristianstadBadrike" && venue.hoursCalendarUrl) {
    applyBadrikeWarmPoolHours(venue, supportingPage, timetable, previousSection, checkedAt);
  }
  if (venue.format === "ronnebyTable" && venue.hoursCalendarUrl) {
    applyRonnebyAdmission(venue, supportingPage, timetable, previousSection, checkedAt);
  }
  if (venue.format === "lyckseleKristineberg" && !hoursCalendar && !timetable.closure
    && previousSection?.sources.hours.url === venue.hoursCalendarUrl) {
    const dated = previousSection.exceptions.filter(override => override.to >= today);
    if (dated.length) Object.assign(timetable, {
      hours: previousSection.hours, exceptions: dated, hoursSource: previousSection.sources.hours,
    });
  }
  const { hours = [], exceptions = [], holidays = [], notices = [], visit = venue.visit } = timetable;
  const month = Number(today.slice(5, 7));
  const summerOutdoor = venue.environment === "outdoor" && venue.outdoorSummerOnly && (month >= 11 || month <= 3)
    && !hours.some(group => group.kind === "swim") && (venue.outdoorSummerSelector
      ? lines(published, published(venue.outdoorSummerSelector))
      : visitorInfoLines(published)).some(line => line.includes(venue.outdoorSummerOnly));
  const nextWeek = summerOutdoor && addDays(today, 7);
  const closure = timetable.closure ?? (summerOutdoor ? {
    from: today, to: month === 3 && nextWeek.slice(5) > "03-31" ? today.slice(0, 4) + "-03-31" : nextWeek,
    text: "Stängt för säsongen", url: hoursUrl,
  } : undefined);
  const seasonal = ["summer", "seasonNotice", "factsOnly", "ursandSeason", "jokkmokkSummer", "overkalixSummer", "arildSummer", "lyckseleKristineberg", "kalarneTerms", "ratansSeason", "oasenKungsholmen", "sturebadetDayPass"].includes(venue.format);
  const scheduleMayBeUnpublished = ["datedHjortvikenPass", "datedPiteOutdoor", "datedMarieviksbadet", "vastervikResort", "solvikenPool", "blackstadPool", "summerHalf", "datedBergsjoSwim", "datedHasselaSwim", "datedHasselabadetSummer", "datedVargardaWeek", "datedTangaSeason", "datedNossebroHours", "datedVitaSandarsPool", "hindasgardenHours", "datedStodeSummer", "datedObbolabadet", "datedSkultunabadet", "datedDrottninghogsbadet", "datedVisbySummerPools"].includes(venue.format);
  if ((seasonal || scheduleMayBeUnpublished && !hours.length || missingOptionalHours) && !closure) source.checkedAt = "";
  const datedOnly = venue.format.startsWith("dated") || scheduleMayBeUnpublished;
  if (!seasonal && !scheduleMayBeUnpublished && !missingOptionalHours && !closure && (!hours.some(group => group.kind === "swim") ||
    !datedOnly && hours.some(group => group.week.some(value => value === null)))) {
    throw new Error("Incomplete opening hours");
  }
  const irregular = specialHours && !["datedArenaSkovde", "brahogsbadetIndoor", "datedVictoriabadet", "orkelljungaPool", "farilaSwim", "moraSwim", "boxholmSwim", "ribersborgBath"].includes(venue.format)
    ? registeredExceptions(venue, specialHours, today, hours, timetable.admissionLead, checkedAt, published) : { exceptions: [], notices: [] };
  const priorStatus = previousSection?.sources.status;
  const previousStatus = priorStatus?.url === venue.exceptionsUrl ? priorStatus : undefined;
  const factsData = parsedFactsPage ? parsedFacts(parsedFactsPage, venue, factsUrl) : {
    address: previousSection?.address ?? venue.address, location: previousSection?.location ?? venue.location,
    contact: previousSection?.contact, photos: previousSection?.photos,
  };
  const descriptions = !parsedFactsPage ? [] : sharedFactsDocuments.has(factsDocument(venue))
    ? facilityPageText(parsedFactsPage, venue.name) : visitorInfoLines(parsedFactsPage);
  const offers = facts ? publishedFacilityOffers(descriptions) : previousSection?.amenities ?? {};
  const supplementalAmenities = facts ? visitorAmenities(descriptions) : Object.fromEntries(
    visitorAmenityKeys.filter(key => previousSection?.amenities[key]).map(key => [key, previousSection.amenities[key]]));
  // A shared venue page can list adaptations that only apply to its indoor section.
  if (venue.accessibilityGuideOnly) delete supplementalAmenities.accessible;
  const reviewedAmenities = visitorAmenities([
    ...(venue.visit?.notes ?? []), ...(venue.visit?.links ?? []).map(link => link.title),
    ...(venue.pools ?? []).map(pool => pool.name),
  ]);
  const section = {
    id: venue.id, name: venue.name, environment: venue.environment ?? "indoor", website: venue.url,
    district: venue.district, ...factsData, hours: [...hours, ...(irregular.hours ?? [])], exceptions: [...exceptions, ...irregular.exceptions], closure, holidays,
    notices: [...notices, ...irregular.notices], pools: timetable.pools ?? venue.pools ?? [],
    amenities: {
      ...supplementalAmenities, ...reviewedAmenities,
      ...Object.fromEntries(baseAmenityKeys.map(key =>
        [key, { available: venue.amenities?.includes(key) || offers[key]?.available || key === "gym" && hours.some(group => group.kind === "gym") ? true : null }])),
      ...Object.fromEntries(visitorAmenityKeys.filter(key => venue.amenities?.includes(key)).map(key => [key, { available: true }])),
    },
    statusRequired: Boolean(venue.exceptionsUrl) && venue.format !== "datedArenaSkovde",
    ...((timetable.reservationOnly ?? venue.reservationOnly) && { reservationOnly: true }),
    ...(venue.memberSwimming && { memberSwimming: true }),
    schedules: timetable.schedules ?? (venue.schedule ? [{ title: "Bassängschema", url: new URL(venue.schedule, venue.url).href }] : []),
    booking: timetable.booking ?? venue.booking ?? [], sources: { hours: timetable.hoursSource ?? source, facts: facts ? { url: factsUrl, checkedAt } : previousSection?.sources.facts ?? { url: factsUrl, checkedAt: "" },
      ...(timetable.bookingSource && { booking: timetable.bookingSource }),
      ...(specialHours ? { status: { url: venue.exceptionsUrl, checkedAt } } : previousStatus ? { status: previousStatus } : {}) },
    ...(visit && { visit: { notes: visit.notes ?? [], links: visit.links ?? [] } }),
  };
  if (venue.format === "oasenKungsholmen") {
    section.pools = parsedFactsPage
      ? oasenKungsholmenPools(parsedFactsPage, { url: factsUrl, checkedAt })
      : previousSection?.pools ?? section.pools;
  }
  if (venue.format === "datedOrnskoldsvik") {
    const booking = published("main a[href]").filter((_, node) => normal(published(node).text()) === "Boka lokal").first().attr("href");
    if (booking) {
      const url = new URL(booking, hoursUrl);
      if (url.origin === new URL(hoursUrl).origin) section.booking = [{ title: "Lokalbokningen", url: url.href }];
    }
  }
  if (venue.id === "sundbybergs-simhall") {
    if (heading(published, "^Kaféet och receptionens öppettider$").length) section.amenities.cafe = { available: true };
    if (descriptions.some(line => /det finns både torr-\s*och våtbastu/iu.test(line))) section.amenities.sauna = { available: true };
    else if (!facts && previousSection?.amenities.sauna) section.amenities.sauna = previousSection.amenities.sauna;
    if (descriptions.some(line => /entré och entréhall tillgänglig för rullstol/iu.test(line))) section.amenities.accessible = { available: true };
  }
  if (venue.poolDetailsFormat) {
    const details = venue.poolDetailsFormat === "vallentuna" && !venue.hoursUrl ? vallentunaPoolDetails(published, hoursUrl)
      : parsedFactsPage ? factPagePools[venue.poolDetailsFormat](parsedFactsPage, factsUrl, venue, checkedAt) : undefined;
    if (details) {
      section.pools = details.pools.length ? details.pools : venue.pools ?? [];
      if (details.schedules.length || !venue.schedule) section.schedules = details.schedules;
      if (venue.poolDetailsFormat === "ekero") {
        const pageDate = parsedFactsPage("time[datetime]").first().attr("datetime")?.slice(0, 10);
        for (const node of parsedFactsPage("main h2").toArray()) {
          const text = normal(parsedFactsPage(node).text());
          if (!/^\d{4}-\d{2}-\d{2}$/u.test(pageDate) || !Number.isFinite(Date.parse(pageDate))
            || !/^(?:Rekreations|Undervisnings|Multi|Barn)bassängen stängd (?:även )?(?:den )?\d{1,2}\/\d{1,2}\.?$/iu.test(text)) continue;
          const date = dateOf(text, pageDate);
          if (date && date >= today && date >= addDays(pageDate, -1) && date <= addDays(pageDate, 31)) {
            section.notices.push({ text, from: date, to: date, url: factsUrl });
          }
        }
      }
      if (details.notes.length) section.visit = { notes: [...(section.visit?.notes ?? []), ...details.notes], links: section.visit?.links ?? [] };
      for (const key of details.amenities ?? []) {
        section.amenities[key] = { available: true, ...(venue.poolDetailsFormat === "lundOutdoor" && { source: section.sources.facts }) };
      }
      if (details.pools.some(pool => /^bubbelpool/iu.test(pool.name))) section.amenities.hotTub = { available: true };
    } else if (previousSection && (previousSection.sources.facts.url === factsUrl ||
      venue.poolDetailsFormat === "vallentuna" && previousSection.sources.facts.url === venue.contactUrl)) {
      section.pools = previousSection.pools;
      section.schedules = previousSection.schedules;
      section.visit = previousSection.visit;
      if (venue.poolDetailsFormat === "norrahammar" && section.visit) {
        section.visit = { ...section.visit, notes: section.visit.notes.filter(note => !note.startsWith("Relaxavdelning – Åldersgräns")) };
      }
      if (venue.poolDetailsFormat === "ekero") section.notices.push(...previousSection.notices.filter(notice => notice.url === factsUrl && notice.to >= today));
      section.amenities.hotTub = previousSection.amenities.hotTub;
    }
  }
  if (venue.exceptionsUrl && venue.format !== "datedArenaSkovde" && !specialHours && previousStatus) {
    if (venue.format === "knivstaWeek") {
      section.hours.push(...previousSection.hours.filter(group => group.source.url === previousStatus.url));
    }
    // Older catalogues store both sources together, so prefer a newly verified override for the same scope.
    const overrideKey = ({ from, to, kind, label }) => JSON.stringify([from, to, kind, label]);
    const freshOverrides = new Set(section.exceptions.map(overrideKey));
    section.exceptions = [...previousSection.exceptions.filter(override => !freshOverrides.has(overrideKey(override))), ...section.exceptions];
    const noticeKey = ({ from, to, url, text }) => JSON.stringify([from, to, url, text]);
    const freshNotices = new Set(section.notices.map(noticeKey));
    section.notices.push(...previousSection.notices.filter(notice =>
      notice.url !== previousSection.sources.hours.url && !freshNotices.has(noticeKey(notice))));
  }
  if (venue.format === "luleaIndoor" || venue.municipalityCode === "2482" && venue.format === "datedSitevision") {
    applyAccessibilityGuide(section, previousSection, factsUrl, checkedAt, parsedFactsPage && sitevisionAccessibility(parsedFactsPage, venue.name));
  } else if (venue.operator === "Vattenhuset") {
    applyAccessibilityGuide(section, previousSection, factsUrl, checkedAt, parsedFactsPage && vattenhusetAccessibility(parsedFactsPage, factsUrl));
  }
  return {
    id: venue.id, name: venue.name, operator: venue.operator, municipality: municipalityNames.get(venue.municipalityCode),
    municipalityCode: venue.municipalityCode, sections: [section], directory: venue.directory ?? venue.url,
  };
}

function registeredExceptions(venue, html, today, hours, admissionLead, checkedAt, opening) {
  if (venue.id === "navet-umea") return navetWinterHours(venue, html, today, hours, opening);
  if (venue.format === "radahallenWeek") return radahallenHolidayHours(html, today, hours);
  if (venue.format === "borgholmHours") return borgholmNotices(venue, html);
  if (venue.format === "gnestaSwim") return gnestaHolidaySwim(html, today, hours);
  if (venue.format === "hudikSwim") return hudikChristmas(venue, html, today, hours);
  if (venue.format === "grumsWeek") return grumsHolidayHours(venue, html, today, hours);
  if (venue.format === "noraHours") return noraSchoolHolidays(html, today, hours);
  if (venue.format === "abybadetMolndal") return abybadetNotices(venue, html, today, hours);
  if (venue.format === "arjeplogWeek") return arjeplogClosureNews(venue, html, today, hours);
  if (venue.format === "kumlaIndoor") return kumlaHolidayHours(html, today, hours);
  if (venue.format === "balstaHours") return balstaClosureNews(html, venue.exceptionsUrl, today, hours);
  if (venue.format === "knivstaWeek") return knivstaHolidayHours(html, { url: venue.exceptionsUrl, checkedAt }, today, hours);
  if (venue.format === "stenungsundArena") return stenungsundArenaNotices(html, venue.exceptionsUrl, today);
  if (venue.format === "varnamoIndoor") return varnamoNotices(venue, html, today);
  if (venue.format === "nordpoolen") return nordpoolenLapNotices(venue, html, today, hours);
  if (venue.format === "jokkmokkWeek") return jokkmokkBookingNotices(venue, html, today, hours);
  if (venue.format === "piteaIndoor") return piteaHolidayHours(venue, html, today, hours);
  if (venue.format === "overkalixWeek") return overkalixClosureNews(venue, html, today, hours);
  if (venue.format === "lugnetCalendar") return lugnetEventHours(venue, html, today);
  if (venue.format === "bjursasWeek") return bjursasSchoolHolidayHours(venue, html, today, hours);
  if (venue.format === "maserhallen") return maserhallenHolidays(venue, html, today, hours);
  if (venue.format === "borasWeek") return borasSpecialHours(venue, html, today, hours);
  if (venue.format === "himlabadet") return himlabadetCalendar(venue, html, today, hours);
  if (venue.format !== "weekSpans") {
    if (!/avvikande\s+öppettider/iu.test(html)) throw new Error("Unrecognized exception schedule");
    return listedExceptions(html, venue.exceptionsUrl, today, hours, admissionLead);
  }
  const $ = load(html);
  const published = $('meta[name="rek:moddate"]').attr("content")?.slice(0, 10);
  const separatePoolTables = venue.groups.some(spec => spec.tableCaption);
  if (separatePoolTables && (!/^\d{4}-\d{2}-\d{2}$/u.test(published ?? "") || !Number.isFinite(Date.parse(published)))) {
    throw new Error("Missing publication date for temporary pool hours");
  }
  const exceptions = [];
  for (const [index, spec] of venue.groups.entries()) {
    const table = weekSpanTable($, spec);
    if (!table.length) throw new Error("Unrecognized table of temporary opening hours for " + spec.label);
    for (const [label, range] of tableRows($, table).slice(1)) {
      const date = dateOf(label, separatePoolTables ? published : today);
      if (!date) continue;
      const weekday = label.match(weekdayStart)?.[0].toLowerCase();
      if (separatePoolTables && weekday !== weekdays[(new Date(date).getUTCDay() + 6) % 7]) continue;
      const intervals = clockRanges(range ?? "");
      if (separatePoolTables && intervals === null) throw new Error("Invalid temporary pool hours: " + label);
      addOverride(exceptions, hours[index], date, restrictPoolWindows(intervals, spec.restriction));
    }
  }
  return { exceptions, notices: [] };
}

function photoRecord(url, source, venue, caption, preview, publisher) {
  const previewUrl = preview && new URL(preview, source).href;
  return { url: url.href, source, publisher: publisher || venue.operator || new URL(source).hostname,
    caption: caption || venue.name, ...(previewUrl && previewUrl !== url.href ? { preview: previewUrl } : {}) };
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

async function refreshRegisteredContact(venue, section, prior, fetchOfficial, trySource) {
  const url = venue.contactUrl;
  const contact = await trySource(url, async () => {
    if (venue.contactObjectName) return { value: interbookPoolContact(await fetchOfficial(url, "json"), venue) };
    if (venue.contactPdf) {
      const bytes = await fetchOfficial(url, "bytes");
      const { text } = await extractText(bytes.slice(), { mergePages: false });
      return { value: pdfReceptionContact(text[venue.contactPdf.page - 1], venue.contactPdf.pattern, url) };
    }
    const html = await fetchOfficial(url);
    return { value: venue.format === "datedServiceGuide" ? goteborgContact(html, venue.name, url) : receptionContact(html, venue.contactSelector, url, venue.name) };
  });
  if (contact?.value) section.contact = contact.value;
  else if (!contact && prior?.contact?.source === url) section.contact = prior.contact;
  else if (contact && section.contact?.source === url) delete section.contact;
}

async function refreshLundKamratkort(section, prior, venue, fetchOfficial, trySource) {
  const confirmed = await trySource(lundKamratkortUrl, async () => {
    const page = load(await fetchOfficial(lundKamratkortUrl));
    const terms = visitorInfoLines(page).some(line =>
      /^Med Kamratkortet kan du som har en funktionsnedsättning gratis ta med dig en stödperson\b/iu.test(line) &&
      /Kortinnehavaren betalar ordinarie avgift\./iu.test(line));
    const title = (venue.name + " (friluftsbad)").toLocaleLowerCase("sv");
    const heading = page("main h3[id]").filter((_, node) =>
      normal(page(node).text()).toLocaleLowerCase("sv") === title).first();
    const anchor = heading.attr("id");
    return { link: terms && anchor ? { title: "Kamratkortet", url: lundKamratkortUrl + "#" + encodeURIComponent(anchor) } : undefined };
  });
  const link = confirmed ? confirmed.link : prior?.visit?.notes.includes(lundKamratkortNote) &&
    prior.visit.links.find(item => item.url.startsWith(lundKamratkortUrl + "#"));
  const notes = (section.visit?.notes ?? []).filter(note => note !== lundKamratkortNote);
  const links = (section.visit?.links ?? []).filter(item => !item.url.startsWith(lundKamratkortUrl + "#"));
  if (link) {
    notes.push(lundKamratkortNote);
    links.push(link);
  }
  if (section.visit || link) section.visit = { notes, links };
}

const pluspolareUrl = "https://www.jonkoping.se/fritid-kultur--natur/motesplatser-och-fritidsgardar/traffpunkter-och-fritidsaktiviteter-for-dig-med-funktionsnedsattning/pluspolare-ta-med-nagon-som-stod";
const pluspolareLink = { title: "Jönköpings Pluspolarkort", url: pluspolareUrl + "#h-Hargallerdittpluspolarkort" };
const pluspolareNote = "Med Pluspolarkortet går en stödperson in gratis. Kortinnehavaren betalar ordinarie entré.";

async function refreshJonkopingPluspolare(section, prior, name, fetchOfficial, trySource) {
  const confirmed = await trySource(pluspolareUrl, async () => {
    const page = load(await fetchOfficial(pluspolareUrl));
    const terms = visitorInfoLines(page).some(line =>
      /^Med pluspolarkortet får du ta med dig en "Pluspolare" som extra stöd och hjälp\./iu.test(line) &&
      /följer pluspolaren med utan kostnad medan du själv betalar ordinarie pris\./iu.test(line));
    const table = page("main table").filter((_, node) => normal(page(node).find("caption").text()) === "Badanläggningar");
    const listed = table.find("tbody tr").toArray().some(row => {
      const cell = page(row).children("td").first();
      const link = cell.find("a[href]").first();
      const label = link.length ? link.contents().filter((_, node) => node.type === "text").text() : cell.text();
      return normal(label).toLocaleLowerCase("sv") === name.toLocaleLowerCase("sv");
    });
    return terms && listed;
  });
  const included = confirmed ?? (prior?.visit?.notes.includes(pluspolareNote) &&
    prior.visit.links.some(link => link.url === pluspolareLink.url));
  const notes = (section.visit?.notes ?? []).filter(note => note !== pluspolareNote);
  const links = (section.visit?.links ?? []).filter(link => link.url !== pluspolareLink.url);
  if (included) {
    notes.push(pluspolareNote);
    links.push(pluspolareLink);
  }
  if (section.visit || included) section.visit = { notes, links };
}

async function refreshRegisteredVisitPages(section, prior, pages, fetchOfficial, trySource, today) {
  for (const { url, title, rules, selector, requiredText, pdfPage, linkedFrom, validTo } of pages) {
    if (validTo && validTo < today) continue;
    const confirmed = await trySource(url, async () => {
      if (linkedFrom) {
        const index = load(await fetchOfficial(linkedFrom));
        const documentUrl = url.split("#")[0];
        const current = index("a[href]").toArray().some(node => {
          const href = index(node).attr("href");
          return URL.canParse(href, linkedFrom) && new URL(href, linkedFrom).href.split("#")[0] === documentUrl;
        });
        if (!current) return [];
      }
      let page, visible;
      const selectedLines = selection => {
        const content = page(selection).clone();
        content.find("script, style, template, noscript").remove();
        content.find("br").replaceWith("\n");
        return content.toArray().flatMap(node => page(node).text().split("\n").map(normal));
      };
      if (pdfPage) {
        const { text } = await extractText((await fetchOfficial(url, "bytes")).slice(), { mergePages: false });
        visible = (text[pdfPage - 1] ?? "").split("\n").map(normal);
      } else {
        page = load(await fetchOfficial(url));
        visible = selector ? selectedLines(selector) : visitorInfoLines(page);
      }
      if (requiredText && !visible.some(line => new RegExp(requiredText, "iu").test(line))) return [];
      return rules.filter(({ pattern, nextLinePattern, lineCount = 1, heading, selector: ruleSelector }) => {
        const match = new RegExp(pattern, "iu");
        const nextLine = nextLinePattern && new RegExp(nextLinePattern, "iu");
        const lines = page && ruleSelector ? selectedLines(ruleSelector) : page && heading ? facilityPageText(page, heading) : visible;
        return lines.some((line, index) => {
          const text = lineCount === 1 ? line : lines.slice(index, index + lineCount).join(" ");
          return match.test(text) && (!nextLine || nextLine.test(lines[index + lineCount] ?? ""));
        });
      }).map(rule => rule.text);
    });
    const previousNotes = prior?.visit?.links.some(link => link.url === url) ? prior.visit.notes : [];
    const published = confirmed ?? rules.map(rule => rule.text).filter(note => previousNotes.includes(note));
    const reviewed = new Set(rules.map(rule => rule.text));
    const notes = (section.visit?.notes ?? []).filter(note => !reviewed.has(note)).concat(published);
    const links = (section.visit?.links ?? []).filter(link => !(link.title === title && link.url === url));
    if (published.length && !links.some(link => link.url === url)) links.push({ title, url });
    if (section.visit || published.length) section.visit = { notes, links };
  }
}

export async function importRegistered(fetchOfficial, trySource, previous, stamp, today, seed) {
  // Prefer last-published evidence. The verified seed covers venues awaiting their first successful refresh.
  const old = new Map([...seed?.facilities ?? [], ...previous?.facilities ?? []].flatMap(facility => facility.sections.map(section =>
    [section.id, { ...facility, sections: [section] }])));
  const results = [];
  let next = 0;
  // The shared importer still caps concurrent requests to each source host.
  await Promise.all(Array.from({ length: Math.min(venues.length, 16) }, async () => {
    while (next < venues.length) {
      const index = next++;
      const venue = venues[index];
      const amenityPages = [...(venue.amenitiesPage ? [venue.amenitiesPage] : []), ...(venue.amenitiesPages ?? [])];
      let fallback = old.get(venue.id);
      const expiredAmenityPages = amenityPages.filter(page => page.validTo && page.validTo < today);
      if (fallback && expiredAmenityPages.length) {
        const section = fallback.sections[0];
        const amenities = { ...section.amenities };
        const sources = { ...section.sources };
        for (const { url, keys = [] } of expiredAmenityPages) {
          for (const key of keys) {
            if ((amenities[key]?.source ?? sources.amenities)?.url !== url) continue;
            if (baseAmenityKeys.includes(key)) amenities[key] = { available: null };
            else delete amenities[key];
          }
          if (sources.amenities?.url === url) delete sources.amenities;
        }
        fallback = { ...fallback, sections: [{ ...section, amenities, sources }] };
      }
      const previousSection = fallback?.sections[0];
      const previousContactSource = previousSection?.contact?.source;
      if (previousContactSource && (previousContactSource === venue.hoursCalendarUrl
        || venue.contactSourceOnly && previousContactSource !== venue.contactUrl)) {
        fallback = { ...fallback, sections: [{ ...previousSection, contact: undefined }] };
      }
      const verified = await trySource(venue.name, async () => {
        if (!venue.operator || !municipalityNames.has(venue.municipalityCode)) {
          throw new Error("Missing registered operator or municipality: " + venue.id);
        }
        const hours = new URL(venue.hoursUrl ?? venue.url, venue.url).href;
        const facts = new URL(venue.factsUrl ?? venue.url, venue.url).href;
        const serviceGuide = venue.format === "datedServiceGuide";
        const limepark = venue.format === "datedLimeparkCalendar";
        const opening = venue.format === "ersbodabadet" && hours === ersbodabadetHoursUrl ? fetchErsbodabadetHours()
          : venue.format === "datedHjortvikenPass" ? fetchHjortvikenPass(hours, today, fetchOfficial)
          : serviceGuide ? fetchServiceGuide(venue, today, fetchOfficial)
          : limepark ? fetchLimeparkCalendar(venue, hours, today, fetchOfficial)
          : venue.format === "datedFalkenbergCalendar" ? fetchFalkenbergCalendar(venue.calendarUrl, today, fetchOfficial)
          // The undated venue list drops today's sessions once they finish.
          : venue.format === "datedEdeforsCalendar" ? fetchOfficial(new URL("?tribe-bar-date=" + today, hours).href)
          : venue.format === "datedPirateIslandCalendar" ? fetchPirateIslandCalendar(hours, today, fetchOfficial)
          : venue.format === "datedMotalaCalendar" ? fetchMotalaCalendar(venue, hours, fetchOfficial)
          : venue.format === "ystadArenaWeek" ? fetchYstadArenaHours(hours, venue, fetchOfficial, trySource) : venue.hoursWordPress
          ? fetchOfficial(venue.hoursWordPress, "json").then(page => {
            if (page.status !== "publish" || !page.content?.rendered) throw new Error("Missing published WordPress swimming page");
            const year = String(page.modified ?? "").match(/^20\d{2}/u)?.[0] ?? "";
            return '<main data-published-year="' + year + '">' + page.content.rendered + "</main>";
          }).catch(() => fetchOfficial(hours)) : venue.factsPdf
          ? fetchOfficial(hours, "bytes").then(async bytes => {
            const { text } = await extractText(bytes, { mergePages: true });
            return "<main>" + text.replaceAll("&", "&amp;").replaceAll("<", "&lt;") + "</main>";
          }) : venue.hoursOptional ? trySource(hours, () => fetchOfficial(hours)) : fetchOfficial(hours);
        const gymUrl = venue.medleyGymUrl && new URL("oppettider/", venue.medleyGymUrl).href;
        const [openingHtml, factsHtml, hoursCalendar, special, gym] = await Promise.all([opening,
          facts === hours && !serviceGuide ? limepark ? opening.then(pages => pages[0]) : opening : trySource(facts, () => fetchOfficial(facts)),
          venue.hoursCalendarUrl ? trySource(venue.hoursCalendarUrl, () => fetchOfficial(venue.hoursCalendarUrl)) : undefined,
          venue.exceptionsUrl ? trySource(venue.exceptionsUrl, () => fetchRegisteredExceptions(venue, fetchOfficial)) : undefined,
          gymUrl ? trySource(gymUrl, async () => {
            const parsed = medleyHours(load(await fetchOfficial(gymUrl)), { id: venue.id, url: venue.medleyGymUrl }, today, stamp);
            if (!parsed.hours.some(group => group.kind === "gym")) throw new Error("Missing Medley gym opening hours");
            return parsed;
          }) : undefined]);
        const prior = fallback?.sections[0];
        const previouslyFetchedHours = prior?.sources.hours?.url === hours && prior.sources.hours.checkedAt;
        if (!openingHtml && venue.hoursOptional && prior?.hours.length
          && (!venue.referenceHours || previouslyFetchedHours)) return fallback;
        let facility;
        try {
          facility = parseRegistered(venue, openingHtml ?? "", factsHtml, today, stamp, special, prior, hoursCalendar);
        } catch (error) {
          const sources = hours === facts ? hours : `${hours} (facility details: ${facts})`;
          throw new Error(`${sources}: ${error.message}`, { cause: error });
        }
        const section = facility.sections[0];
        if (venue.id === "fyrishov" && section.closure) {
          const project = await trySource(fyrishovRenovationUrl, () => fetchOfficial(fyrishovRenovationUrl));
          section.closure = enrichFyrishovClosure(section.closure, project, prior?.closure, today);
        }
        if (venue.clubHoursUrl) {
          const url = venue.clubHoursUrl;
          const openHouse = await trySource(url, async () =>
            parseLangbrohallenOpenHouse(load(await fetchOfficial(url)), { url, checkedAt: stamp }, today));
          const section = facility.sections[0];
          if (openHouse) {
            section.hours.push(...openHouse.hours);
            section.exceptions.push(...openHouse.exceptions);
          } else {
            const priorGroup = prior?.hours.find(group => group.source.url === url);
            const priorDates = priorGroup && prior.exceptions.filter(override => override.label === priorGroup.label && override.kind === priorGroup.kind);
            if (priorDates?.some(({ to }) => to >= today)) {
              section.hours.push(priorGroup);
              section.exceptions.push(...priorDates);
            }
          }
        }
        if (venue.referralHoursUrl) {
          const url = venue.referralHoursUrl;
          const schedule = await trySource(url, async () =>
            parseValhallaReferral(load(await fetchOfficial(url)), venue, { url, checkedAt: stamp }, today))
            ?? prior?.schedules.find(schedule => schedule.url === url && schedule.to >= today);
          if (schedule) facility.sections[0].schedules.push(schedule);
        }
        if (venue.secondaryPoolHoursUrl) {
          const url = venue.secondaryPoolHoursUrl;
          const parsePool = venue.format === "avestaPool" ? parseAvestaTeachingPool : parseVellingeTeachingPool;
          const verifiedPool = await trySource(url, async () => parsePool(load(await fetchOfficial(url)), { url, checkedAt: stamp }));
          const pool = verifiedPool ?? prior?.hours.find(group => group.source.url === url);
          if (pool) {
            const section = facility.sections[0];
            section.hours.push(pool);
            if (venue.format === "vellingeHours") {
              const label = venue.groups[0].label;
              section.exceptions.push(...section.exceptions.filter(override => override.label === label).map(({ from, to }) =>
                ({ from, to, label: pool.label, kind: pool.kind, unconfirmed: true })));
            }
          }
        }
        if (venue.id === "rimbo-badhus" && venue.holidayEvent?.date >= today) {
          const event = venue.holidayEvent;
          const notice = await trySource(event.url, async () => rimboHolidayNotice(await fetchOfficial(event.url), event))
            ?? prior?.notices.find(item => item.url === event.url && item.from === event.date);
          if (notice) {
            const section = facility.sections[0];
            section.notices = section.notices.filter(item =>
              item.from !== event.date || item.url !== venue.exceptionsUrl || !/information kommer inom kort/iu.test(item.text));
            section.notices.push(notice);
          }
        }
        if (venue.format === "datedStromsundIndoor") {
          const details = await trySource(stromsundBookingUrl, async () => ({
            link: stromsundPoolBooking(await fetchOfficial(stromsundBookingUrl), venue.district),
          }));
          const link = details ? details.link : prior?.visit?.links.find(item => item.url.split("#")[0] === stromsundBookingUrl);
          if (link) facility.sections[0].visit.links.push(link);
        }
        if (venue.contactUrl) {
          await refreshRegisteredContact(venue, facility.sections[0], prior, fetchOfficial, trySource);
        }
        if (venue.poolDetailsFormat === "lundOutdoor") {
          await refreshLundKamratkort(facility.sections[0], prior, venue, fetchOfficial, trySource);
        }
        for (const { url, keys = [], selector, evidence, unavailableEvidence, accessibilityGuide, reviewedMap,
          pdfPage = accessibilityGuide?.pdfPage, validTo } of amenityPages) {
          if (validTo && validTo < today) continue;
          const section = facility.sections[0];
          // A current offer at Mörbybadet takes precedence over Actic's takeover announcement.
          if (venue.id === "morbybadet" && unavailableEvidence?.gym && section.amenities.gym.available) continue;
          const confirmed = await trySource(url, async () => {
            if (reviewedMap) {
              // Keep facts transcribed from a map only while the operator still publishes that exact image.
              const published = typeof openingHtml === "string" && openingHtml.includes(url);
              const unchanged = published && createHash("sha256").update(await fetchOfficial(url, "bytes")).digest("hex") === reviewedMap.sha256;
              return {
                offers: unchanged ? Object.fromEntries(keys.map(key => [key, { available: true }])) : {},
                guide: { description: unchanged ? reviewedMap.accessibility : "" },
              };
            }
            let lines;
            let accessLines;
            if (pdfPage) {
              const bytes = await fetchOfficial(url, "bytes");
              const { text } = await extractText(bytes.slice(), { mergePages: false });
              const pageText = normal(text[pdfPage - 1] ?? "");
              if (!pageText) throw new Error("Missing text on reviewed amenity PDF page");
              lines = pageText.split(/(?<=[.!?])\s+/u);
              accessLines = [pageText];
            } else {
              const page = load(await fetchOfficial(url));
              const scope = selector && page(selector).first();
              if (scope) {
                scope.find("script, style, template, noscript").remove();
                scope.find("br").replaceWith("\n");
              }
              lines = scope ? scope.text().split("\n").map(normal).filter(Boolean) : visitorInfoLines(page);
              const heading = accessibilityGuide?.heading;
              accessLines = heading ? facilityPageText(page, heading) : lines;
            }
            const offers = keys.length ? reviewedAmenityOffers(lines, venue.name, { evidence, unavailableEvidence }) : {};
            if (!accessibilityGuide) return { offers };
            const { pattern, summary } = accessibilityGuide;
            const match = new RegExp(pattern, "iu");
            if (summary) {
              // Keep a reviewed summary only while the facility's page confirms all of its details.
              return { offers, guide: { description: match.test(accessLines.join(" ")) ? summary : "" } };
            }
            const descriptions = accessLines.flatMap(line => {
              const found = match.exec(line);
              if (!found) return [];
              const description = found.groups?.description ?? line;
              return [description.charAt(0).toLocaleUpperCase("sv") + description.slice(1)];
            });
            const description = [...new Set(descriptions)].join(" ");
            return { offers, guide: { description } };
          });
          if (confirmed) {
            const source = { url, checkedAt: stamp };
            for (const key of keys) if (confirmed.offers[key]) section.amenities[key] = { ...confirmed.offers[key], source };
            if (keys.length) section.sources.amenities ??= source;
          } else if (prior) {
            for (const key of keys) {
              const value = prior.amenities[key];
              const source = value?.source ?? prior.sources.amenities;
              const current = section.amenities[key];
              const canRetain = value?.count === undefined ? !current?.available
                : current?.available !== false && current?.count === undefined;
              if (value && value.available !== null && source?.url === url && canRetain) {
                section.amenities[key] = { ...value, source };
                section.sources.amenities ??= source;
              }
            }
          }
          if (accessibilityGuide || reviewedMap?.accessibility) applyAccessibilityGuide(section, prior, url, stamp, confirmed?.guide);
        }
        if (venue.id === "sydpoolen") {
          await collectSydpoolenDetails(facility.sections[0], prior, venue.supplementalPoolsUrl, today, stamp, fetchOfficial, trySource);
        } else if (venue.id === "morbybadet") {
          await collectMorbybadetCalendar(facility.sections[0], prior, venue.contactUrl, today, stamp, fetchOfficial, trySource);
        } else if (venue.format === "datedOrnskoldsvik" && venue.supplementalPoolsUrl) {
          const section = facility.sections[0], url = venue.supplementalPoolsUrl;
          const details = await trySource(url, async () => bookingPoolDetails(venue, await fetchOfficial(url, "json")));
          if (details) {
            section.pools = details.pools;
            if (details.sauna > 0) section.amenities.sauna = { available: true, count: details.sauna };
            else if (details.saunaListed) section.amenities.sauna = { available: true, source: { url, checkedAt: stamp } };
            if (details.phone) section.contact = { phone: details.phone, source: url };
            section.sources.details = { url, checkedAt: stamp };
          } else if (prior?.sources.details?.url === url) {
            section.pools = prior.pools;
            section.amenities.sauna = prior.amenities.sauna;
            if (prior.contact?.source === url) section.contact = prior.contact;
            section.sources.details = prior.sources.details;
          }
          if (venue.reviewedPoolLength) {
            section.pools = section.pools.map(({ length, ...pool }) => length === venue.reviewedPoolLength ? { ...pool, length } : pool);
          }
        } else if (venue.supplementalPoolsUrl) {
          const section = facility.sections[0], url = venue.supplementalPoolsUrl;
          const parsePools = venue.format === "botkyrkaTable" ? botkyrkaPoolDetails : norrtaljePoolDetails;
          const details = await trySource(url, async () => {
            const html = await fetchOfficial(url);
            if (serviceGuide) return goteborgPoolDetails(section, html);
            if (venue.format === "harjedalenMunicipalSwim") return harjedalenPoolDetails(load(html), venue);
            if (venue.id === "varby-simhall") return varbyPoolDetails(load(html));
            if (venue.id === "hylliebadet") return hylliePoolDetails(load(html), section);
            if (venue.id === "oxievangsbadet") return {
              pools: section.pools, amenities: [], notes: [], schedules: oxieLaneSchedule(load(html), section, url, today, stamp),
            };
            return venue.id === "sundbybergs-simhall" ? sundbybergPoolDetails(load(html), url, today, stamp) : parsePools(section, html, factsHtml);
          });
          if (details) {
            section.pools = details.pools;
            if (details.schedules) section.schedules = details.schedules;
            section.sources.details = { url, checkedAt: stamp };
            if (details.notes.length) section.visit = { notes: [...(section.visit?.notes ?? []), ...details.notes], links: section.visit?.links ?? [] };
            for (const key of details.amenities) {
              if (serviceGuide && section.amenities[key]?.source) continue;
              section.amenities[key] = serviceGuide ? { available: true, source: section.sources.details } : { available: true };
            }
          } else if (prior?.sources.details?.url === url) {
            section.pools = prior.pools;
            section.sources.details = prior.sources.details;
            if (venue.id === "hylliebadet") {
              if (prior.visit?.notes.includes(simmetDivision)) section.visit.notes.push(simmetDivision);
            } else if (serviceGuide) {
              const visit = section.visit ?? { notes: [], links: [] };
              const links = new Map((prior.visit?.links ?? []).map(link => [link.url, link]));
              for (const link of visit.links) links.set(link.url, link);
              section.visit = {
                notes: [...new Set([...visit.notes, ...(prior.visit?.notes ?? [])])],
                links: [...links.values()],
              };
            } else if (venue.format !== "harjedalenMunicipalSwim" && venue.id !== "oxievangsbadet") section.visit = prior.visit;
            if (venue.id === "sundbybergs-simhall") section.schedules = prior.schedules;
            else if (venue.id === "oxievangsbadet") {
              const swim = section.hours.find(group => group.kind === "swim");
              section.schedules = prior.schedules.filter(schedule => schedule.url === url && schedule.to >= today)
                .map(schedule => ({ ...schedule, windows: clipLaneWindowsToPublicHours(section, swim,
                  (schedule.windows ?? []).filter(window => window.date >= today)) }));
            } else if (venue.format === "harjedalenMunicipalSwim") {
              if (prior.amenities.sauna?.available) section.amenities.sauna = prior.amenities.sauna;
            } else for (const key of serviceGuide ? ["divingTower", "relaxArea", "hotTub"] : venue.id === "varby-simhall" ? ["sauna", "classes"] : ["cafe", "sauna", "hotTub"]) {
              const previous = prior.amenities[key];
              const current = section.amenities[key];
              if (serviceGuide && (current?.available === false || (previous?.source && previous.source.url !== url))) continue;
              if (previous?.available && !current?.available) section.amenities[key] = previous;
            }
          }
        }
        if (venue.swimSchool) {
          await collectActicPoolTemperature(venue, facility.sections[0], prior, fetchOfficial, trySource, stamp);
        }
        if (venue.reviewedLapPoolLengths) {
          const section = facility.sections[0];
          section.pools = section.pools.map(pool => {
            const length = venue.reviewedLapPoolLengths[pool.name];
            return pool.kind === "lap" && pool.length === undefined && length ? { ...pool, length } : pool;
          });
        }
        if (venue.reviewedLapPoolLaneCounts) {
          const section = facility.sections[0];
          section.pools = section.pools.map(pool => {
            const reading = venue.reviewedLapPoolLaneCounts[pool.name];
            return pool.kind === "lap" && pool.lanes === undefined && reading ? { ...pool, ...reading } : pool;
          });
        }
        for (const [configs, apply] of [
          [venue.poolTemperatures, refreshNamedPoolTemperatures],
          [venue.poolTemperatureMinimums, refreshNamedPoolTemperatureMinimums],
          [venue.poolLaneCounts, refreshNamedPoolLaneCounts],
        ]) {
          if (!configs) continue;
          for (const config of [configs].flat()) {
            const url = new URL(config.url ?? facts).href;
            const html = url === facts ? factsHtml : await trySource(url, () => fetchOfficial(url));
            apply(facility.sections[0], prior, config, html, { url, checkedAt: stamp });
          }
        }
        if (venue.acticLaneCalendar) {
          await collectActicLaneCalendar(facility.sections[0], prior, venue.acticLaneCalendar, today, stamp, fetchOfficial, trySource);
        }
        if (venue.format === "valhallaHours" && venue.schedule) {
          await collectValhallaLanes(facility.sections[0], prior, venue, fetchOfficial, trySource, stamp, today);
        }
        if (gymUrl) {
          const gymSchedule = gym ?? prior;
          const section = facility.sections[0];
          section.hours.push(...gymSchedule?.hours.filter(group => group.kind === "gym") ?? []);
          section.exceptions.push(...gymSchedule?.exceptions.filter(override => override.kind === "gym") ?? []);
        }
        if (!sharedFactsDocuments.has(factsDocument(venue))) {
          await addLinkedVisitorAmenities(facility.sections[0], factsHtml, facts, prior, fetchOfficial, trySource, {
            ignoredLinks: venue.ignoredAmenityLinks,
            skipAccessible: venue.accessibilityGuideOnly,
          });
        }
        const accessSource = facility.sections[0].amenities.accessible?.source?.url;
        if (serviceGuide && !amenityPages.some(page => page.accessibilityGuide && page.url === accessSource)) {
          await collectGoteborgAccessibility(facility.sections[0], prior, venue, fetchOfficial, trySource, stamp);
        }
        if (venue.visitPages) {
          await refreshRegisteredVisitPages(facility.sections[0], prior, venue.visitPages, fetchOfficial, trySource, today);
        }
        if (venue.umeaKompiskortName) {
          await refreshRegisteredVisitPages(facility.sections[0], prior, [{
            url: umeaKompiskortUrl,
            title: "Kompiskortet på Umeås bad",
            requiredText: "^Med Kompiskortet kan du gå två personer till priset av en\\b",
            rules: [{
              selector: "main li:has(> ul):contains('på de kommunala baden i Umeå gäller Kompiskortet på inträde') > ul > li",
              pattern: "^" + venue.umeaKompiskortName + "(?: Länk till annan webbplats, öppnas i nytt fönster\\.)?$",
              text: "Med Kompiskortet betalar du ordinarie badentré och en medföljande vän går in gratis.",
            }],
          }], fetchOfficial, trySource);
        }
        if (venue.pluspolareName) {
          await refreshJonkopingPluspolare(facility.sections[0], prior, venue.pluspolareName, fetchOfficial, trySource);
        }
        return facility;
      });
      if (!verified && fallback && venue.contactUrl && venue.refreshContactWithoutHours) {
        const section = { ...fallback.sections[0] };
        await refreshRegisteredContact(venue, section, previousSection, fetchOfficial, trySource);
        fallback = { ...fallback, sections: [section] };
      }
      let facility = verified ?? fallback;
      if (facility && venue.spaAmenityPages?.length) {
        const section = facility.sections[0];
        const amenities = await refreshSpaAmenities(section, previousSection, venue, fetchOfficial, trySource, stamp);
        facility = { ...facility, sections: [{ ...section, amenities }] };
      }
      results[index] = facility;
      if (facility && venue.photoSources) {
        const photos = await registeredPhotos(venue, previousSection, fetchOfficial, trySource);
        if (photos.length) photos[0] = { ...photos[0], cover: true };
        if (photos.length || !venue.photoSources.length) {
          results[index] = { ...facility, sections: [{ ...facility.sections[0], photos }] };
        }
      }
    }
  }));
  const facilities = new Map();
  for (const [index, facility] of results.entries()) {
    if (!facility) continue;
    const venue = venues[index];
    const id = venue.facilityId ?? venue.id;
    if (facilities.has(id)) facilities.get(id).sections.push(...facility.sections);
    else {
      const grouped = { ...facility, id };
      if (venue.hotel) grouped.hotel = venue.hotel;
      else delete grouped.hotel;
      facilities.set(id, grouped);
    }
  }
  return [...facilities.values()];
}
