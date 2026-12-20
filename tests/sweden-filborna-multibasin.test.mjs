import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");
import { hoursFor, swimProgrammeKey } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";
import { filbornaMultibasinLabels } from "../scripts/filborna-multibasin-se.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(v => v.id === "filborna-arena");
const scope = ["06:15 - 07:30 (motionssim)", "06:15 - 07:30 (motionssim)", "Stängt",
  "06:15 - 07:30 (motionssim)", "06:15 - 07:30 (motionssim)", "Stängt", "10:00 - 14:30 (allmänt bad)"];
const text = html => ({ component: "zoezi-text-next", props: { html } });
const open = rows => ({ component: "zoezi-open-hours",
  props: Object.fromEntries(rows.map((line, i) => ["day" + (i + 1), line])) });
function fixture(rows = scope) {
  const ordinary = venue.groups.flatMap(({ label }) => [text("<h3>" + label + "</h3>"),
    open(label.startsWith("Multibassäng,") ? rows : scope.map(() => "14:00 - 16:00"))]);
  const routes = [{ path: "/oppettider", config: ordinary }, { path: "/avvikande-oppettider", config: [
    text("<h3>Avvikande öppettider 2026</h3><p>Julafton - 09:00-12:00 (simhall stängd)</p><p>Juldagen - Stängt</p>" +
      "<h3>Avvikande öppettider 2027</h3><p>Nyårsdagen - Stängt</p>"),
  ] }];
  return "<script>window.HOMEPAGE_CONFIG = " + JSON.stringify({ config: { routes } }) + ";</script>";
}
const stamp = "2026-12-13T19:55:00Z";
const parse = (rows, entry = venue) => parseRegistered(entry, fixture(rows), undefined, "2026-12-13", stamp);

test("Filborna binds lap and general bathing separately to the 12.5 m multibasin", () => {
  const [section] = parse().sections;
  const [lap, family] = filbornaMultibasinLabels.map(label => section.hours.find(group => group.label === label));
  for (const group of [lap, family]) {
    assert.equal(group.poolName, "Multibassängen");
    assert.equal(group.poolLength, 12.5);
    assert.deepEqual(hoursFor(section, group, "2026-12-24"), []);
    assert.deepEqual(hoursFor(section, group, "2026-12-25"), []);
    assert.deepEqual(hoursFor(section, group, "2027-01-01"), []);
  }
  for (const date of ["2026-12-14", "2026-12-15", "2026-12-17", "2026-12-18"]) {
    assert.deepEqual(hoursFor(section, lap, date), [{ start: 375, end: 450 }]);
    assert.deepEqual(hoursFor(section, family, date), []);
  }
  assert.deepEqual(hoursFor(section, lap, "2026-12-20"), []);
  assert.deepEqual(hoursFor(section, family, "2026-12-20"), [{ start: 600, end: 870 }]);
  assert.equal(section.pools.filter(pool => pool.name === "Multibassängen").length, 1);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-14"), [{ start: 840, end: 960 }]);
});

test("Filborna 12.5 m lap and Sunday general programmes cannot supply a 25 m Planner match", () => {
  const facility = parse();
  const testPlan = (label, date, minute, length) => {
    const group = facility.sections[0].hours.find(row => row.label === label);
    return findFacilities([facility], { ...initialFilters(), length,
      plan: { date, minute, duration: 15, programme: swimProgrammeKey(group) } },
      "availability", undefined, new Date(stamp), true);
  };
  assert.equal(testPlan(filbornaMultibasinLabels[0], "2026-12-14", 400, 12.5).length, 1);
  assert.equal(testPlan(filbornaMultibasinLabels[0], "2026-12-14", 400, 25).length, 0);
  assert.equal(testPlan(filbornaMultibasinLabels[1], "2026-12-20", 660, 12.5).length, 1);
  assert.equal(testPlan(filbornaMultibasinLabels[1], "2026-12-20", 660, 25).length, 0);
});

test("Filborna rejects unknown audience or wrong source identity without changing generic Zoezi", () => {
  const ambiguous = scope.slice();
  ambiguous[0] = "06:15 - 07:30";
  assert.throws(() => parse(ambiguous), /Unrecognized Filborna/);
  const closed = scope.slice();
  closed[2] = " 	 ";
  assert.throws(() => parse(closed), /Missing Filborna/);
  assert.throws(() => parse(scope, { ...venue, url: "https://example.com/oppettider" }), /Missing exact Filborna/);
  const [other] = parse(ambiguous, { ...venue, id: "another-venue" }).sections;
  assert.equal(other.hours.filter(group => group.label.startsWith("Multibassäng,")).length, 1);
});

test("Filborna closes only the multibasin for dated service and retains previously verified ordinary hours", () => {
  const previous = parse().sections[0];
  const closed = scope.map((row,i)=>i<3?"STÄNGD FÖR SERVICE 21-23/12":row);
  const html = fixture(closed)
    .replace("Multibassäng, Motionssim & Allmänt bad</h3>","Multibassäng, Motionssim & Allmänt bad</h3><p>OBS - stängd för service 21-23/12</p>")
    .replace("Avvikande öppettider 2026</h3>","Avvikande öppettider 2026</h3><p>Motionssim följer gymmets öppettider, med undantag för de röda dagar då simhallen är stängd.</p>");
  const check=(prior=previous)=>parseRegistered(venue,html,undefined,"2026-12-20","2026-12-20T12:45:00Z",undefined,prior).sections[0];
  const s = check();
  const [lap,family]=filbornaMultibasinLabels.map(label=>s.hours.find(group=>group.label===label));
  for(const date of ["2026-12-21","2026-12-22","2026-12-23"]){
    for(const g of [lap,family]) assert.deepEqual(hoursFor(s,g,date),[]);
    assert.deepEqual(hoursFor(s,s.hours[0],date),[{start:840,end:960}]);
  }
  assert.deepEqual(hoursFor(s,lap,"2026-12-28"),[{start:375,end:450}]);
  assert.equal(lap.source.checkedAt, stamp);
  const fresh=check(null);
  assert.equal(hoursFor(fresh,fresh.hours.find(group=>group.label===lap.label),"2026-12-28"),null);
  assert.throws(()=>parseRegistered(venue,html.replace("OBS - stängd för service 21-23/12","OBS - stängd för service 24-25/12"),
    undefined,"2026-12-20","2026-12-20T12:45:00Z",undefined,previous),/Unrecognized Filborna/u);
});

test("Filborna rejects a partial HTTP 200 that omits an active verified holiday or service closure", () => {
  const closed = scope.map((row, i) => i < 3 ? "STÄNGD FÖR SERVICE 21-23/12" : row);
  const ordinary = fixture();
  const duringService = fixture(closed)
    .replace("Multibassäng, Motionssim & Allmänt bad</h3>", "Multibassäng, Motionssim & Allmänt bad</h3><p>OBS - stängd för service 21-23/12</p>");
  const day = "2026-12-20", checkedAt = day + "T13:00:00Z";
  const prior = parseRegistered(venue, duringService, undefined, day, checkedAt).sections[0];
  const parseNext = html => parseRegistered(venue, html, undefined, day, day + "T14:00:00Z", undefined, prior);
  assert.throws(() => parseNext(ordinary), /previously verified Filborna multibasin/u);
  assert.throws(() => parseNext(duringService.replace("<p>Juldagen - Stängt</p>", "")), /previously verified Filborna holiday/u);
  assert.equal(parseNext(duringService).sections[0].sources.hours.checkedAt, day + "T14:00:00Z");
});
