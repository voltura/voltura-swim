import test from "node:test";
import assert from "node:assert/strict";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { removeObsoleteMartenslundHours } from "../scripts/swedish-spa-season.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(v => v.id === "piggelins-martenslund");
const date = "2026-12-14";
const stamp = date + "T12:10:00Z";
const now = new Date(stamp);
const notice = '<p>Badet har nu julstängt och öppnar igen vecka 3, 2026. God jul och gott nytt år!</p>';
const page = (extra = "") => '<link rel="canonical" href="' + venue.url + '"><main><h1>Bad för pensionärer i Lund</h1>' +
  extra + '<p>För dig som är pensionär boende i Lunds kommun finns det möjlighet att bada i vår varmvattenbassäng på Mårtenslunds äldreboende.</p>' +
  '<p><strong>Öppettider hösten 2026</strong><br>Måndag: 12:30-16:00<br>Tisdag-torsdag: 11:00-16:00</p></main>';
const parse = (html, day = date) => parseRegistered(venue, html, undefined, day, stamp);
const plan = { date, minute: 790 };
const position = { date, localToday: date, minute: plan.minute };
const legacy = valid => {
  const section = valid.sections[0];
  const entry = section.hours[0];
  return { ...valid, sections: [{ ...section,
    hours: [{ ...entry, week: entry.week.map(day => day?.map(({ start, end }) => ({ start, end })) ?? null) }],
  }] };
};

test("Mårtenslund conflict supplies no active hours and no invented closure or reopening", () => {
  const current = parse(page(notice));
  assert.equal(availability(current, now, true, undefined, position).kind, "unconfirmed");
  assert.deepEqual(current.sections[0].hours, []);
  assert.equal(current.sections[0].closure, undefined);
  assert(current.sections[0].notices.some(n => n.url === venue.url && /inget bekräftat återöppningsdatum/.test(n.text)));
  for (const boundary of ["2026-12-18", "2027-01-18"]) {
    assert.deepEqual(parse(page(notice), boundary).sections[0].hours, []);
    assert.deepEqual(parse(page(), boundary).sections[0].hours, []);
  }
});

test("Mårtenslund conflict-free edition retains restricted autumn detail but no general Planner access", () => {
  const eligible = parse(page('<div hidden>' + notice + '</div>'));
  const [section] = eligible.sections;
  const [group] = section.hours;
  assert.equal(group.validTo, "2026-12-17");
  assert.deepEqual(hoursFor(section, group, date), [{ start: 750, end: 960, restricted: true, note: "Endast pensionärer bosatta i Lunds kommun." }]);
  assert.deepEqual(plannedSwimWindows(section, group, now, plan), []);
  assert.notEqual(availability(eligible, now, true, undefined, position).kind, "open");
  assert.throws(() => parse(page().replace("boende i Lunds kommun", "boende i Malmö kommun")), /Missing exact/);
});

test("Mårtenslund first source outage cannot restore obsolete public hours or erase other facts", async () => {
  const valid = parse(page());
  const old = legacy(valid);
  assert.equal(availability(old, now, true, undefined, position).kind, "open");
  const [fallback] = await importRegistered(async () => { throw Error("offline"); }, async () => undefined,
    { facilities: [old] }, stamp, date);
  const oldSection = old.sections[0];
  const theSection = fallback.sections[0];
  assert.deepEqual(theSection.hours, []);
  assert.equal(theSection.sources.hours.checkedAt, "");
  assert.deepEqual(theSection.pools, oldSection.pools);
  assert.deepEqual(theSection.visit, oldSection.visit);
  assert.deepEqual(theSection.sources.facts, oldSection.sources.facts);
  assert.equal(removeObsoleteMartenslundHours(valid), valid);
  assert.equal(availability(fallback, now, true, undefined, position).kind, "unconfirmed");
});

