import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { addDays, hoursFor } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with { type: "json" };
import { almhultNextWeek } from "../scripts/almhult-limepark.mjs";
import { arvidsjaurHoliday } from "../scripts/arvidsjaur-holiday.mjs";
import { parseRegistered } from "../scripts/registered.mjs";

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

