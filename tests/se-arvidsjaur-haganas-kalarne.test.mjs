import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { addDays, hoursFor } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with { type: "json" };
import { almhultNextWeek } from "../scripts/almhult-limepark.mjs";
import { arvidsjaurHoliday } from "../scripts/arvidsjaur-holiday.mjs";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";

const stamp = "2026-12-12T02:00:00Z";
const today = "2026-12-12";
const find = id => venues.find(venue => venue.id === id);
const walk = (n, start) => Array.from({ length: n }, (_, i) => addDays(start, i));

test("Arvidsjaur anchors New Year public swim to the exact holiday table and protects the last verified edition", () => {
  const venue = find("sparbanken-nord-sport-och-simhall");
  const source = { url: venue.url, checkedAt: stamp };
  const morning = { start: 540, end: 660 }, midday = { start: 720, end: 960 };
  const banner = '<main><p>Öppettiderna för perioden från 31.12.2026 till 02.01.2027 sammanfattas på en samlat sida: '
    + '<a href="' + venue.hoursCalendarUrl + '">julschema</a> Nedanstående öppettider gäller inte under denna period.</p></main>';
  const holiday = '<link rel="canonical" href="' + venue.hoursCalendarUrl + '"><main><table>'
    + '<caption><h2>Sparbanken Nord Simhall</h2></caption><thead><tr><th>Datum</th><th>Tider för fribad</th>'
    + '<th>Tider avsatt för Vattenträning i multibassäng och motionssim i simbassäng</th></tr></thead><tbody>'
    + '<tr><td>31 december</td><td>Stängt</td><td></td></tr><tr><td>1 januari</td><td>Stängt</td><td></td></tr>'
    + '<tr><td>2 januari</td><td>12.00-16.00</td><td>09.00-11.00</td></tr></tbody></table></main>';
  const week = Array.from({ length: 7 }, () => [{ start: 1020, end: 1200 }]);
  const ordinary = venue.groups.map(group => ({ ...group, source, week, notes: [] }));
  const read = (opening, page, prior, date = today) =>
    arvidsjaurHoliday(load(opening), venue, source, date, page && load(page), prior, ordinary);
  const result = read(banner, holiday);
  const section = { ...result, holidays: [] };
  assert.deepEqual(result.hours.map(group => hoursFor(section, group, "2027-01-01")), [[], [], [], []]);
  assert.deepEqual(result.hours.map(group => hoursFor(section, group, "2027-01-02")), [[], [morning], [], [midday]]);
  assert.equal(result.hours[3].facilityOnly, true);
  assert.deepEqual(result.hoursSource, { url: venue.hoursCalendarUrl, checkedAt: stamp });
  assert.deepEqual(read(banner, null).exceptions, [{ from: "2026-12-31", to: "2027-01-02", kind: "swim", unconfirmed: true }]);
  const prior = { sources: { hours: result.hoursSource }, notices: result.notices };
  assert.throws(() => read(banner, null, prior), /Could not reverify/u);
  assert.throws(() => read(banner, holiday.replace("Sparbanken Nord Simhall", "Ishallen"), prior), /Could not reverify/u);
  assert.throws(() => read(banner, holiday.replace("09.00-11.00", "09.00-17.00"), prior), /Could not reverify/u);
  assert.throws(() => read(banner.replace("sammanfattas på en samlat sida", "visas här"), holiday, prior), /Unrecognized/u);
  assert.deepEqual(read(banner, null, prior, "2027-01-03"), { hours: ordinary });
});

test("Haganäsbadet accepts the announced next ISO week only when all six exact feeds and clocks validate", async () => {
  const venue = find("haganasbadet");
  const url = venue.hoursUrl;
  const upcoming = walk(7, "2026-12-14");
  const token = id => "date" + id.replace(".", "_");
  const page = venue.groups.map(({ calendarId }) => "<script>AppRegistry.registerInitialState('" + calendarId + "',"
    + JSON.stringify({ route: "/", dateParameter: token(calendarId), useNavigation: true, disableNext: false,
      navigation: { next: { date: "51-2026" } }, daysInCurrentWeek: walk(7, "2026-12-07") }) + ");</script>").join("");
  const fetcher = async (target, type, options) => {
    const endpoint = new URL(target);
    const id = endpoint.searchParams.get("sv.target");
    const spec = venue.groups.find(v => v.calendarId === id);
    const parameter = token(id);
    assert.equal(endpoint.origin + endpoint.pathname, url);
    assert.equal(endpoint.searchParams.get("sv." + id + ".route"), "/");
    assert.equal(endpoint.searchParams.get(parameter), "51-2026");
    assert.equal(endpoint.searchParams.get("svAjaxReqParam"), "ajax");
    assert.equal(type, "json");
    assert.equal(options.headers["X-Requested-With"], "XMLHttpRequest");
    return { dateParameter: parameter, daysInCurrentWeek: upcoming, daysMap: Object.fromEntries([...upcoming].reverse().map(day =>
      [day, { items: [{ name: spec.calendar, currentRule: { isOpen: true, opens: ["09:00", "13:00"], closes: ["11:00", "19:00"] } }] }])) };
  };
  const good = await almhultNextWeek(page, venue, url, today, fetcher);
  assert.equal(good.length, 2);
  assert.equal(load(good[1])("script").length, 6);
  assert.deepEqual(good, await almhultNextWeek(page, venue, url, today, fetcher));
  const prior = { sources: { hours: { url, checkedAt: stamp } }, exceptions: [{ from: upcoming[0], to: upcoming[0] }] };
  for (const change of [
    item => { item.currentRule.opens[1] = "broken"; },
    item => { item.currentRule.isOpen = false; },
    item => { item.name = "Skolbad"; },
  ]) {
    const invalid = async (...args) => {
      const data = await fetcher(...args);
      change(data.daysMap[upcoming[1]].items[0]);
      return data;
    };
    assert.deepEqual(await almhultNextWeek(page, venue, url, today, invalid), [page]);
    await assert.rejects(almhultNextWeek(page, venue, url, today, invalid, prior), /Could not reverify/u);
  }
  const stale = async (...args) => ({ ...await fetcher(...args), daysInCurrentWeek: walk(7, "2026-12-07") });
  assert.deepEqual(await almhultNextWeek(page, venue, url, today, stale), [page]);
  await assert.rejects(almhultNextWeek(page, venue, url, today, async () => { throw Error("offline"); }, prior), /Could not reverify/u);
});

test("Kälarne retains the exact school break through partial outage and expires it without marking the hall closed", () => {
  const venue = find("kalarne-simhall");
  const main = "<main><h2>Kälarne</h2><p>Öppet bad på måndagar och torsdagar under terminstid.</p></main>";
  const school = '<main><h2>Läsårsdagar 26/27</h2><ul><li>Hösttermin: 2026-08-20–2026-12-18</li>'
    + '<li>Vårtermin: 2027-01-12–2027-06-10</li></ul></main>';
  const read = (schoolPage, prior, day=today, html=main) =>
    parseRegistered(venue, html, html, day, stamp, undefined, prior, schoolPage).sections[0];
  const base = read(school);
  assert.deepEqual(base.notices.map(n => [n.from, n.to, n.url]), [["2026-12-19", "2027-01-11", venue.hoursCalendarUrl]]);
  for (const bad of [undefined, "<main>Malformed</main>", school.replaceAll("2026", "2025").replaceAll("2027", "2026")]) {
    const next = read(bad, base);
    assert.deepEqual(next.notices, base.notices);
    assert.deepEqual(next.hours, []);
    assert.equal(next.closure, undefined);
    assert.equal(next.sources.hours.checkedAt, "");
  }
  assert.deepEqual(read(undefined, base, "2027-01-12").notices, []);
  assert.throws(() => read(undefined, base, today, main.replace("Kälarne", "Gällö")), /Missing Kälarne/u);
});


test("Haganäsbadet independently recovers the next holiday week from exact dated daily programmes", async () => {
  const venue = find("haganasbadet");
  const url = venue.hoursUrl;
  const day = "2026-12-14";
  const firstDates = walk(7, day);
  const nextDates = walk(7, "2026-12-21");
  const id = "12.498bd3ca1841889c0a141b57";
  const parameter = "date12_498bd3ca1841889c0a141b57";
  const codes = ["eb93e0c0-9a24-11ec-8c76-3cecef0e24c0", "3c394d90-a140-11ec-912d-3cecef5f2400",
    "ebaa27e0-9a24-11ec-8c76-3cecef0e24c0", "eb24f250-9a24-11ec-8c76-3cecef0e24c0",
    "eb5fd870-9a24-11ec-8c76-3cecef0e24c0", "eb88e440-9a24-11ec-8c76-3cecef0e24c0"];
  const script = (key, json) => "<script>AppRegistry.registerInitialState('" + key + "'," +
    JSON.stringify(json) + ");</script>";
  const first = venue.groups.map(({ calendarId, calendar }) => script(calendarId, {
    route: "/", dateParameter: "date" + calendarId.replace(".", "_"), useNavigation: true, disableNext: false,
    navigation: { next: { date: "52-2026" } }, daysInCurrentWeek: firstDates,
    daysMap: Object.fromEntries(firstDates.map(date => [date, { items: [
      { name: calendar, isToday: date === day, currentRule: { isOpen: false, opens: [], closes: [] } },
    ] }])),
  })).join("");
  const daily = date => ({
    dateParameter: parameter, scheduleIds: codes, onlyShowOpen: null, route: "/", useNavigation: true, disableNext: false,
    schedules: venue.groups.map(({ calendar, label }, index) => {
      const open = date === nextDates[1] && ["Lunchsim", "Multibassängen, 130 cm"].includes(label);
      return { dsid: codes[index], name: calendar, currentRule: {
        date: addDays(date, -1) + "T23:00:00.000Z", openType: "time", opensFreeText: "", isOpen: open, isClosed: !open,
        opens: open ? ["12.00"] : [], closes: open ? ["13.00"] : [],
        openhours: open ? [{ opens: date + "T11:00:00.000Z", closes: date + "T12:00:00.000Z" }] : [],
        nextState: { isOpen: true, date: addDays(date, 1), opens: ["00.00"], closes: ["23.59"] },
      } };
    }),
  });
  const calls = [];
  const fetcher = async (target, type, options) => {
    const endpoint = new URL(target);
    if (!endpoint.search && target === venue.url) return script(id, daily(day));
    const requested = endpoint.searchParams.get("sv.target");
    assert.equal(type, "json");
    assert.equal(options.headers["X-Requested-With"], "XMLHttpRequest");
    assert.equal(endpoint.searchParams.get("svAjaxReqParam"), "ajax");
    if (requested !== id) return { daysInCurrentWeek: firstDates };
    assert.equal(endpoint.origin + endpoint.pathname, venue.url);
    assert.equal(endpoint.searchParams.get("sv." + id + ".route"), "/");
    const date = endpoint.searchParams.get(parameter);
    calls.push(date);
    return daily(date);
  };
  const collected = await almhultNextWeek(first, venue, url, day, fetcher);
  assert.deepEqual(calls, nextDates);
  assert.equal(collected.length, 2);
  assert.equal(load(collected[1])("script").length, 6);
  assert.deepEqual(collected, await almhultNextWeek(first, venue, url, day, fetcher));
  const [section] = parseRegistered(venue, collected, undefined, day, stamp).sections;
  const lookup = (label, date) => hoursFor(section, section.hours.find(group => group.label === label), date);
  assert.deepEqual(lookup("Lunchsim", "2026-12-22"), [{ start: 720, end: 780, note: "Endast en bana" }]);
  assert.deepEqual(lookup("Multibassängen, 130 cm", "2026-12-22"),
    [{ start: 720, end: 780, note: "Endast för vuxna", restricted: true }]);
  assert.ok(section.hours.every(group => hoursFor(section, group, "2026-12-24").length === 0));
  assert.equal(lookup("Lunchsim", "2026-12-28"), null);
  assert.deepEqual(section.schedules[0].windows.map(({ date, publicLanes }) => ({ date, publicLanes })),
    [{ date: "2026-12-22", publicLanes: 1 }]);

  const prior = { sources: { hours: { url, checkedAt: stamp } },
    exceptions: [{ from: "2026-12-22", to: "2026-12-22" }] };
  for (const corrupt of [
    data => { data.schedules[0].currentRule.date = "2026-12-22T23:00:00.000Z"; },
    data => { data.schedules[1].currentRule.openhours[0].opens = "2026-12-22T12:00:00.000Z"; },
    data => { data.schedules[1].currentRule.isClosed = true; },
    data => { data.schedules[1].currentRule.opens[0] = "12.90"; },
    data => { data.schedules[0].name = "Skolbad"; },
    data => { data.schedules[1].dsid = data.schedules[0].dsid; },
    data => { data.schedules.pop(); },
    () => { throw new Error("daily widget offline"); },
  ]) {
    const failing = async (...args) => {
      const data = await fetcher(...args);
      if (new URL(args[0]).searchParams.get(parameter) === "2026-12-22") corrupt(data);
      return data;
    };
    assert.deepEqual(await almhultNextWeek(first, venue, url, day, failing), [first]);
    await assert.rejects(almhultNextWeek(first, venue, url, day, failing, prior), /Could not reverify/u);
  }
  assert.equal(prior.sources.hours.checkedAt, stamp);
});

test("Haganäsbadet collects the new primary daily timetable including the current day", async () => {
  const venue = venues.find(v => v.id === "haganasbadet");
  const url = venue.hoursUrl, day = "2026-12-20", stamp = day + "T08:30:00Z";
  const id = "12.72983aaa19bfbeb147016b50", parameter = "date12_72983aaa19bfbeb147016b50";
  const codes = ["eb93e0c0-9a24-11ec-8c76-3cecef0e24c0", "3c394d90-a140-11ec-912d-3cecef5f2400",
    "ebaa27e0-9a24-11ec-8c76-3cecef0e24c0", "eb24f250-9a24-11ec-8c76-3cecef0e24c0",
    "eb5fd870-9a24-11ec-8c76-3cecef0e24c0", "eb88e440-9a24-11ec-8c76-3cecef0e24c0"];
  const data = (date, inline = false) => ({
    dateParameter: parameter, scheduleIds: codes, onlyShowOpen: null, route: "/", useNavigation: true, disableNext: false,
    navigation: { next: { date: addDays(date, 1) } },
    schedules: venue.groups.map(({ calendar, label }, index) => {
      const hour = date === day && label === "Allmänt bad" ? 13
        : date === "2026-12-22" && ["Lunchsim", "Multibassängen, 130 cm"].includes(label) ? 12 : 0;
      return { dsid: codes[index], name: calendar, currentRule: {
        date: inline ? date + "T14:07:22.143Z" : addDays(date, -1) + "T23:00:00.000Z",
        openType: "time", opensFreeText: "", isOpen: Boolean(hour), isClosed: !hour,
        opens: hour ? [hour + ".00"] : [], closes: hour ? [(hour + 1) + ".00"] : [],
        openhours: hour ? [{ opens: date + "T" + (hour - 1) + ":00:00.000Z", closes: date + "T" + hour + ":00:00.000Z" }] : [],
      } };
    }),
  });
  const primary = '<link rel="canonical" href="' + url + '"><main><h1>Öppettider och våra bassänger</h1></main>' +
    "<script>AppRegistry.registerInitialState('" + id + "'," + JSON.stringify(data(day, true)) + ");</script>";
  const calls = [];
  const fetcher = async (target, format, options) => {
    const endpoint = new URL(target);
    assert.equal(endpoint.origin + endpoint.pathname, url);
    assert.equal(endpoint.searchParams.get("sv.target"), id);
    assert.equal(endpoint.searchParams.get("sv." + id + ".route"), "/");
    assert.equal(format, "json");
    assert.equal(options.headers["X-Requested-With"], "XMLHttpRequest");
    const date = endpoint.searchParams.get(parameter);
    calls.push(date);
    return data(date);
  };
  const collected = await almhultNextWeek(primary, venue, url, day, fetcher);
  assert.deepEqual(calls, Array.from({ length: 8 }, (_, i) => addDays(day, i)));
  const facility = parseRegistered(venue, collected, undefined, day, stamp);
  const [section] = facility.sections;
  assert.equal(section.exceptions.length, 48);
  const lookup = (label, date) => hoursFor(section, section.hours.find(group => group.label === label), date);
  assert.deepEqual(lookup("Allmänt bad", day), [{ start: 780, end: 840 }]);
  assert.deepEqual(lookup("Lunchsim", "2026-12-22"), [{ start: 720, end: 780, note: "Endast en bana" }]);
  assert.deepEqual(lookup("Multibassängen, 130 cm", "2026-12-22"),
    [{ start: 720, end: 780, note: "Endast för vuxna", restricted: true }]);
  assert.deepEqual(lookup("Allmänt bad", "2026-12-24"), []);
  assert.equal(lookup("Allmänt bad", "2026-12-28"), null);

  await assert.rejects(almhultNextWeek(primary.replace(url, venue.url), venue, url, day, fetcher), /Unrecognized Haganäsbadet/u);
  const trySource = async (label, read) => {
    if (label !== url && !label.startsWith(venue.name)) return;
    try { return await read(); } catch { return undefined; }
  };
  for (const fail of ["partial", "offline"]) {
    const importFetch = async (target, ...args) => {
      if (target === url) return primary;
      const date = new URL(target).searchParams.get(parameter);
      if (!date) throw new Error("Offline");
      const json = await fetcher(target, ...args);
      if (date === "2026-12-22") {
        if (fail === "offline") throw Error("HTTP 503");
        json.schedules.pop();
      }
      return json;
    };
    const census = await importRegistered(importFetch, trySource, { facilities: [facility] }, day + "T09:30:00Z", day);
    const [retained] = census.find(f => f.id === venue.id).sections;
    assert.deepEqual(retained.hours, section.hours);
    assert.deepEqual(retained.exceptions, section.exceptions);
    assert.deepEqual(retained.sources.hours, section.sources.hours);
  }
});
