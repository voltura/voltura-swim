import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { buildReviewedSkagenWeek, buildReviewedSkagenChristmas, skagenChristmasPosterUrl, fetchFrederikshavnChristmas, frederikshavnChristmasExceptions, frederikshavnChristmasPosterUrl,
  frederikshavnHoursUrl, parseFrederikshavnPublishedHours, helsingoerStatusUrl, parseFrederikshavnPool, parseHelsingoerStatus,
  parseSkagenPool, skagenHoursUrl, skagenPosterUrl } from "../scripts/danish-north-coast-hours.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const now = new Date("2026-12-10T12:00:00Z");
const at = now.toISOString();
const days = ["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const season = (name, end) => `<div><div class="elementor-widget"><p>${name}</p></div>${days.map((day,i)=>
  `<div><p>${day}</p><p>${i===6?"09.00":i===5?"08.00":"06.00"} – ${i>=5?"17.00":end}</p></div>`).join("")}</div>`;
const frederik = `<main><h1>Åbningstider i Frederikshavn Svømmehal</h1>${season("Sommer | 1. juni – 31. august","18.00")}
  ${season("Vinter | 1. september – 31. maj","21.00")}<p>Billetsalget lukker <b>1 time før lukketid</b></p></main>`;
const helsing = "<h1>Helsingør Svømmearena</h1><h1>Helsingør Svømmearena</h1><section><h3>DRIFTSINFORMATION</h3>" +
  "<p>Svømmearenaen har desværre lukket på grund af udfordringer med ventilationen.</p></section>";

test("Frederikshavn publishes separate seasons and last admission, not inferred Christmas hours",()=>{
  const parsed = parseFrederikshavnPool(frederik,{url:frederikshavnHoursUrl,checkedAt:at});
  const [winter,children,entry,summer] = parsed.hours;
  assert.equal(winter.poolName,"Morskabsbassin");
  assert.equal(children.poolName,"Børnebassin");
  assert.equal(winter.validTo,"2027-05-31");
  assert.deepEqual(winter.week[0],[{start:360,end:1260}]);
  assert.deepEqual(entry.week[0],[{start:360,end:1200}]);
  assert.deepEqual(summer.week[0],[{start:360,end:1080}]);
  assert.equal(parsed.exceptions.find(e=>e.from==="2026-12-24"&&e.kind==="swim").unconfirmed,true);
  assert.throws(()=>parseFrederikshavnPool(frederik.replace("1 time før","2 timer før"),{checkedAt:at}),/last admission/);
});
test("Helsingør verifies a closure only on the date checked, refuses to guess at reopening",()=>{
  const parsed=parseHelsingoerStatus(helsing,{url:helsingoerStatusUrl,checkedAt:at});
  assert.equal(parsed.closure.from,"2026-12-10");
  assert.equal(parsed.closure.to,"2026-12-10");
  assert.throws(()=>parseHelsingoerStatus(helsing.replace("lukket","åbent"),{checkedAt:at}),/closure notice changed/);
});
test("Skagen does not refresh its timestamp for changed bytes at the same poster URL",()=>{
  assert.throws(()=>parseSkagenPool(`<div class="fusion-imageframe"><img src="${skagenPosterUrl}"></div>`,{url:skagenHoursUrl,checkedAt:at},
    "dk-skagen-kultur-og-fritidscenter",{poster:Buffer.from("new poster")}), /poster changed/);
});
test("Nordic refresh preserves a last-good timetable and distinguishes the confirmed closure",async()=>{
  const catalogue=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  catalogue.facilities=catalogue.facilities.filter(f=>["dk-frederikshavn-svoemmehal","dk-helsingoer-svoemmearena"].includes(f.id));
  const refreshNow = new Date("2026-11-19T12:00:00Z");
  const result=await refreshNordicCatalogue(catalogue,{now:refreshNow,report:()=>{},fetchImpl:u=>new Response(u===frederikshavnHoursUrl?frederik:helsing)});
  const [f,h]=["dk-frederikshavn-svoemmehal","dk-helsingoer-svoemmearena"].map(id=>result.facilities.find(f=>f.id===id));
  const clock={date:"2026-11-19",minute:780};
  assert.equal(availability(f,refreshNow,true,f.sections,clock).kind,"open");
  const plan={date:"2026-11-19",minute:960,duration:30};
  assert.equal(findFacilities([f],{...initialFilters(),plan},"name",undefined,refreshNow,true).length,1);
  assert.equal(findFacilities([f],{...initialFilters(),length:25,plan},"name",undefined,refreshNow,true).length,0);
  assert.equal(findFacilities([f],{...initialFilters(),length:16.67,plan},"name",undefined,refreshNow,true).length,0);
  assert.equal(findFacilities([f],{...initialFilters(),length:25},"name",undefined,refreshNow,true).length,1);
  assert.equal(availability(h,refreshNow,true,h.sections,clock).kind,"closed");
  assert.equal(availability(h,new Date("2026-11-19T17:00:00Z"),true,h.sections,clock).kind,"unconfirmed");
  const failed=await refreshNordicCatalogue(result,{now:new Date("2026-11-19T12:30:00Z"),report:()=>{},fetchImpl:()=>new Response("changed")});
  assert.deepEqual(failed.facilities,result.facilities);
});


test("Nordic reviewed visitor facts apply without replacing last-good hours or unrelated links",async()=>{
  const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  seed.facilities=seed.facilities.filter(f=>f.id==="dk-frederikshavn-svoemmehal");
  const snapshot=structuredClone(seed), previous=snapshot.facilities[0].sections[0];
  delete previous.sources.visit;
  previous.visit={notes:["Prior note"],links:[{title:"Prior link",url:"https://example.com/retained"}]};
  const result=await refreshNordicCatalogue(snapshot,{reviewedSeed:seed,now,canStartSource:()=>false,report:()=>{}});
  const section=result.facilities[0].sections[0];
  assert.deepEqual(section.hours,previous.hours);
  assert.ok(section.visit.notes.includes("Prior note"));
  assert.ok(section.visit.links.some(l=>l.url==="https://example.com/retained"));
  assert.ok(section.visit.links.some(l=>l.url.endsWith("/kalender/")));
  assert.equal(section.sources.visit.url,seed.facilities[0].sections[0].sources.visit.url);
});

test("Skagen uses the poster’s dated weekday rows and separate water-exit and ticket cutoffs", () => {
  const validatedAt = new Date("2026-12-10T12:00:00Z");
  const parsed = buildReviewedSkagenWeek({ url: skagenHoursUrl, checkedAt: validatedAt.toISOString() });
  const catalogueSection = { ...parsed, holidays: [] };
  const [swim, entry] = parsed.hours;
  // Independently transcribed wall-clock values for all dates, not the parser’s
  // minute pairs. These dates must exercise the app’s actual Monday-first week.
  const actual = [
    ["2026-12-14", [["19:00", "21:00"]]],
    ["2026-12-15", [["06:00", "08:00"]]],
    ["2026-12-16", [["10:00", "12:00"]]],
    ["2026-12-17", [["06:00", "08:00"], ["19:00", "21:00"]]],
    ["2026-12-18", [["14:00", "17:00"]]],
    ["2026-12-19", [["10:00", "13:00"]]],
    ["2026-12-20", [["10:00", "13:00"]]],
  ];
  const minute = value => { const [h, m] = value.split(":").map(Number); return h * 60 + m; };
  for (const [date, spans] of actual) {
    assert.deepEqual(hoursFor(catalogueSection, swim, date), spans.map(([start, end]) =>
      ({ start: minute(start), end: minute(end) - 15 })), date);
    assert.deepEqual(hoursFor(catalogueSection, entry, date), spans.map(([start, end]) =>
      ({ start: minute(start), end: minute(end) - 45 })), date);
    for (const [start, end] of spans) {
      const first = minute(start), rawClose = minute(end);
      assert.deepEqual(plannedSwimWindows(catalogueSection, swim, validatedAt, { date, minute: first, duration: 30 }),
        [{ start: first, end: rawClose - 15, swimFrom: first, lastEntry: rawClose - 45 }], date);
      assert.deepEqual(plannedSwimWindows(catalogueSection, swim, validatedAt, { date, minute: rawClose - 45, duration: 20 }), [], date);
    }
  }
  for (const [date, at] of [["2026-12-15", "10:30"], ["2026-12-16", "15:30"], ["2026-12-18", "18:00"]]) {
    assert.deepEqual(plannedSwimWindows(catalogueSection, swim, validatedAt, { date, minute: minute(at) }), [], date);
  }
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.equal(hoursFor(catalogueSection, swim, date), null);
    assert.deepEqual(plannedSwimWindows(catalogueSection, swim, validatedAt, { date, minute: 660 }), []);
  }
});

test("Skagen holiday poster covers exact dates and applies entry and water-exit cutoffs", () => {
  const checkAt = "2026-12-31T06:36:00Z";
  const source = {url:skagenHoursUrl, checkedAt:checkAt};
  const result = {...buildReviewedSkagenChristmas(source),holidays:[]};
  const [swim,entry] = result.hours;
  for (const date of ["2026-12-20","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
    assert.deepEqual(hoursFor(result,swim,date),[],date);
    assert.deepEqual(hoursFor(result,entry,date),[],date);
  }
  for(const date of ["2026-12-22","2026-12-24","2026-12-30","2027-01-02","2027-01-03"]) {
    assert.deepEqual(hoursFor(result,swim,date),[{start:600,end:765}],date);
    assert.deepEqual(hoursFor(result,entry,date),[{start:600,end:735}],date);
  }
  assert.deepEqual(hoursFor(result,swim,"2026-12-21"),[{start:600,end:765},{start:1140,end:1245}]);
  assert.deepEqual(hoursFor(result,entry,"2026-12-21"),[{start:600,end:735},{start:1140,end:1215}]);
  assert.equal(hoursFor(result,swim,"2027-01-04"),null);
  assert.equal(swim.source.url,skagenChristmasPosterUrl);
  assert.throws(()=>buildReviewedSkagenChristmas({...source,checkedAt:"2027-01-04T06:00:00Z"}),/timetable/);
  assert.throws(()=>parseSkagenPool(`<div class="fusion-imageframe"><img src="${skagenChristmasPosterUrl}"></div>`,source,
    "dk-skagen-kultur-og-fritidscenter",{poster:Buffer.from("changed")}),/poster changed/);
});

test("Skagen refresh keeps confirmed data and original check time if current poster bytes change", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  seed.facilities = seed.facilities.filter(f => f.id === "dk-skagen-kultur-og-fritidscenter");
  const section = seed.facilities[0].sections[0];
  const source = { url: skagenHoursUrl, checkedAt: at };
  Object.assign(section, buildReviewedSkagenWeek(source));
  section.sources.hours = source;
  const reports = [];
  const refreshed = await refreshNordicCatalogue(seed, {
    now: new Date("2026-12-10T12:30:00Z"),
    report: report => reports.push(report),
    fetchImpl: async url => new Response(url === skagenPosterUrl ? Buffer.from("changed") :
      `<div class="fusion-imageframe"><img src="${skagenPosterUrl}"></div>`,
    { headers: { "content-type": url === skagenPosterUrl ? "image/jpeg" : "text/html" } }),
  });
  assert.equal(reports.filter(report => /poster changed or is missing/u.test(report)).length, 1);
  assert.deepEqual(refreshed, seed);
});

const frederikId = "dk-frederikshavn-svoemmehal";
const christmasSource = { url: frederikshavnHoursUrl, checkedAt: at };
const frederikPopup = '<div class="hustle-popup"><div class="hustle-image"><img data-lazy-src="' +
  frederikshavnChristmasPosterUrl + '"></div></div>';

test("Frederikshavn keeps holiday dates, staffed ticket cutoff and guaranteed leisure scope distinct", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const venue = snapshot.facilities.find(f => f.id === frederikId);
  const section = venue.sections[0];
  Object.assign(section, parseFrederikshavnPool(frederik, christmasSource), { exceptions: frederikshavnChristmasExceptions() });
  section.sources.hours = christmasSource;
  const [leisure, children, entry] = section.hours;
  assert.equal(section.exceptions.length, 28);
  assert.deepEqual(section.hours.filter(g => g.kind === "swim").map(g => g.poolName),
    ["Morskabsbassin", "Børnebassin", "Morskabsbassin", "Børnebassin"]);
  for (const date of ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25",
    "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(hoursFor(section, leisure, date), [], date);
    assert.deepEqual(hoursFor(section, children, date), [], date);
    assert.deepEqual(hoursFor(section, entry, date), [], date);
  }
  for (const date of ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30"]) {
    assert.deepEqual(hoursFor(section, leisure, date), [{ start: 540, end: 1020 }]);
    assert.deepEqual(hoursFor(section, children, date), [{ start: 540, end: 1020 }]);
    assert.deepEqual(hoursFor(section, entry, date), [{ start: 540, end: 960 }]);
    assert.equal(hoursFor(section, section.hours[5], date), null, "holiday must not activate summer admission");
    assert.deepEqual(plannedSwimWindows(section, leisure, now, { date, minute: 950, duration: 30 }),
      [{ start: 540, end: 1020, swimFrom: 950, lastEntry: 960 }]);
    assert.deepEqual(plannedSwimWindows(section, leisure, now, { date, minute: 960, duration: 30 }), []);
    const plan = { date, minute: 600, duration: 30 };
    assert.equal(findFacilities([venue], { ...initialFilters(), plan }, "name", undefined, now, true).length, 1);
    assert.equal(findFacilities([venue], { ...initialFilters(), length: 25, plan }, "name", undefined, now, true).length, 0);
  }
  assert.deepEqual(hoursFor(section, leisure, "2026-12-18"), [{ start: 360, end: 1260 }]);
  assert.deepEqual(hoursFor(section, leisure, "2027-01-02"), [{ start: 480, end: 1020 }]);
});

test("Frederikshavn requires the reviewed mounted notice during its edition and skips expired images", async () => {
  const expired = { ...christmasSource, checkedAt: "2027-01-01T23:00:00Z" };
  assert.equal(await fetchFrederikshavnChristmas({ source: expired, html: frederik,
    fetchImpl: async () => assert.fail("Fetched an expired poster") }), undefined);
  assert.equal(parseFrederikshavnPublishedHours(frederik, expired, frederikId).hours.length, 6);
  assert.throws(() => parseFrederikshavnPublishedHours(frederik, christmasSource, frederikId), /poster link changed/u);
  assert.throws(() => parseFrederikshavnPublishedHours(frederik + frederikPopup, christmasSource,
    frederikId, Buffer.from("modified")), /poster changed/u);
  const editionFinalMinute = { ...christmasSource, checkedAt: "2027-01-01T22:59:00Z" };
  await assert.rejects(() => fetchFrederikshavnChristmas({ source: editionFinalMinute, html: frederik,
    fetchImpl: async () => assert.fail("Missing link must fail before fetch") }), /poster link changed/u);
});

test("Frederikshavn production refresh retains the last complete release when holiday or rule evidence fails", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  snapshot.facilities = snapshot.facilities.filter(f => f.id === frederikId);
  const section = snapshot.facilities[0].sections[0];
  Object.assign(section, parseFrederikshavnPool(frederik, christmasSource), { exceptions: frederikshavnChristmasExceptions() });
  Object.assign(section.sources, { hours: christmasSource,
    hoursSupplement: { ...christmasSource, url: frederikshavnChristmasPosterUrl } });
  for (const issue of ["gone", "missing", "bytes", "cutoff"]) {
    const reports = [];
    const updated = await refreshNordicCatalogue(snapshot, { now: new Date("2026-12-10T12:30:00Z"),
      report: line => reports.push(line),
      fetchImpl: async url => {
        if (url === frederikshavnHoursUrl) return new Response(
          (issue === "cutoff" ? frederik.replace("1 time før", "2 timer før") : frederik) +
          (issue === "gone" ? "" : frederikPopup), { headers: { "content-type": "text/html" } });
        assert.equal(url, frederikshavnChristmasPosterUrl);
        return new Response("changed", { status: issue === "missing" ? 404 : 200, headers: { "content-type": "image/png" } });
      },
    });
    const expected = { gone: /poster link changed/u, missing: /poster unavailable/u, bytes: /poster changed/u, cutoff: /last admission rule changed/u };
    assert.equal(reports.length, 1, issue);
    assert.match(reports[0], expected[issue]);
    assert.deepEqual(updated, snapshot, issue);
  }
});
