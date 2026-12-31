import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import test from "node:test";
import { load } from "cheerio";

if (process.env.SWIM_CARD_TEST_MARKET) globalThis.location = { pathname: "/"+process.env.SWIM_CARD_TEST_MARKET+"/" };

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
  // views.ts reaches operator logos (.svg) through operator-branding.ts, and
  // the live catalogue dictionary through source-text.ts; Vite inlines the
  // former at build time and provides import.meta.env for the latter, so
  // stub both here. The stubbed dictionary is only used for source-text
  // lookups, which the label assertions below never touch.
  load(url, context, next) {
    if (/\.(?:svg|png|jpe?g|webp)(?:\?.*)?$/iu.test(url)) {
      return { format: "module", source: "export default \"\";", shortCircuit: true };
    }
    if (url.endsWith("/src/live-catalogue.ts")) {
      return { format: "module", source: "export async function sourceDictionary() { return {}; }", shortCircuit: true };
    }
    return next(url, context);
  },
});

const { availability, hoursFor, plannedSwimWindows, publicHoursFor, timetableHoursFor } = await import("../src/availability.ts");
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const { languages, translate } = await import("../src/i18n.ts");
const { statusText, facilityCard, facilityDetail, mapAvailabilitySummary } = await import("../src/views.ts");
const { poolAccessSummary, statusTimetables } = await import("../src/status-timetable.ts");

const stamp = date => ({ url: "https://example.com/spa/", checkedAt: date.toISOString() });

// A day spa with a published 10:00–18:00 swim programme, verified one hour
// before `now`, that only admits booked guests. Stockholm dates throughout:
// 2026-12-11 is a Friday, 09:00 local is 08:00Z.
function bookingVenue(date, { restricted = false } = {}) {
  const source = stamp(date);
  const week = Array.from({ length: 7 }, () => [{
    start: 600, end: 1080, restricted: true, publicBookable: true,
    ...(restricted ? { note: "Förbokning krävs för allmänheten" } : {}),
  }]);
  return {
    id: "booking-spa", name: "Booking Spa", municipality: "Stockholm", operator: "Spa AB",
    sections: [{
      id: "booking-spa", name: "Booking Spa", environment: "indoor", address: "Gatan 1",
      hours: [{ label: "Spa", kind: "swim", notes: [], week, source }],
      holidays: [], exceptions: [], notices: [],
      pools: [{ name: "Pool", kind: "lap", length: 25 }],
      amenities: {}, schedules: [],
      booking: [{ title: "Book", url: "https://example.com/book" }],
      reservationOnly: true, sources: { hours: source, facts: source },
    }],
  };
}

const viewContext = (locale, now) => ({
  t: (key, values) => translate(locale, key, values), locale, now, online: true, units: "metric",
});

const spaTime = new Date("2026-12-11T09:45:00Z");
function publishedSpaVenue() {
  const f = bookingVenue(new Date("2026-12-11T09:38:00Z")), [s] = f.sections;
  s.spaSource = s.website = s.sources.hours.url;
  s.pools = [{ name: "Spa pool", kind: "leisure" }];
  s.hours[0].week = Array.from({ length: 7 }, () => [{ start: 390, end: 1320 }]);
  return f;
}

function assertPublishedSpa(f, now = spaTime) {
  const [section] = f.sections, status = availability(f, now, true);
  assert.deepEqual(status, { kind: "unconfirmed", today: [] });
  const plan = { date: "2026-12-11", minute: 645, duration: 30 };
  const directory = filters => findFacilities([f], { ...initialFilters(), ...filters }, "name", undefined, now, true);
  const [result] = directory({});
  assert.deepEqual(result.status, status);
  assert.deepEqual(directory({ open: true }), []);
  assert.deepEqual(directory({ plan }), []);
  for (const [locale, label, cardLabel] of [["sv", "Spa 06:30–22:00 · Bokning krävs", "06:30–22:00"],
    ["en", "Spa 06:30–22:00 · Booking required", "06:30–22:00"]]) {
    const ctx = viewContext(locale, now);
    assert.deepEqual(mapAvailabilitySummary(result, section, ctx), { kind:"unconfirmed",label,hours:"" });
    for (const compact of [false, true]) {
      const card = facilityCard(result, ctx, new Map(), new Set(),
        { compact, expanded: false, favorite: false, reorderable: false, index: 0, failedThumbnails: new Map() });
      assert.match(card, new RegExp(cardLabel + "</span>", "u"), locale);
      assert.doesNotMatch(card, /(?:Published hours|Publicerade öppettider|Check booking|Se bokning)/u);
      assert.ok(!card.includes("status-clock"));
    }
    const details = facilityDetail(f, [f], "hours", ctx, undefined, false, plan, undefined, "/");
    const $ = load(details);
    assert.equal($(".detail-action .badge").text(), label);
    assert.equal($("section.panel > .panel-title .badge").length, 0);
    assert.equal($("section.panel .hours-group .hours-grid .interval").length, 7);
    for (const link of section.booking) assert.ok($("section.panel .links a").toArray().some(a => $(a).attr("href") === link.url));
    assert.ok(!details.includes("status-clock"));
    assert.ok(!details.includes(ctx.t("plannedEntry")));
  }
}

test("directory card uses the market calendar date without changing access wording", () => {
  const market = process.env.SWIM_CARD_TEST_MARKET;
  if (!market) {
    for (const route of ["fi", "is"]) {
      const env = { ...process.env, SWIM_CARD_TEST_MARKET: route };
      delete env.NODE_TEST_CONTEXT;
      const child = execFileSync(process.execPath, ["--test", "--test-name-pattern", "directory card uses the market calendar date",
        fileURLToPath(import.meta.url)], { env, encoding: "utf8" });
      assert.match(child, /tests 1\b/u, route);
    }
  }
  // 22:30 UTC is already midnight+ in Finland and is still Dec 10 in Iceland.
  // Stockholm's midnight is 23:00 UTC. The check is recent in all three zones.
  const now = new Date(market ? "2026-12-10T22:30:00Z" : "2026-12-10T23:15:00Z");
  const checkedAt = new Date(market ? "2026-12-10T21:59:00Z" : "2026-12-10T22:59:00Z");
  const cardOptions = { compact: true, expanded: false, favorite: false, reorderable: false, index: 0, failedThumbnails: new Map() };
  const display = (facility, at, locale = "en") => {
    const ctx = viewContext(locale, at);
    const [result] = findFacilities([facility], initialFilters(), "name", undefined, at, true);
    return { html: facilityCard(result, ctx, new Map(), new Set(), cardOptions), result, ctx };
  };
  const setStamp = (facility, at) => {
    const [area] = facility.sections, source = stamp(at);
    area.sources.hours = source;
    for (const group of area.hours) group.source = source;
    return facility;
  };
  const get = at => setStamp(publishedSpaVenue(), at);
  const recent = display(get(checkedAt), now);
  const localPrevious = market !== "is";
  assert.match(recent.html, localPrevious ? /06:30–22:00 · Checked Dec 10<\/span>/u : /06:30–22:00<\/span>/u);
  const same = display(get(now), now);
  assert.match(same.html, /06:30–22:00<\/span>/u);
  assert.doesNotMatch(same.html, /status-clock|Opens in/u);
  assert.equal(mapAvailabilitySummary(same.result, same.result.facility.sections[0], same.ctx).label,
    "Spa 06:30–22:00 · Booking required");
  const older = display(get(new Date("2026-12-08T11:00:00Z")), now);
  assert.match(older.html, /06:30–22:00 · Checked Dec 8<\/span>/u);
  if (!market) {
    assert.match(display(get(checkedAt), now, "sv").html, /06:30–22:00 · Kontrollerad 10 dec\.<\/span>/u);
    const verifiedBooking = display(bookingVenue(now), now);
    assert.equal(verifiedBooking.result.status.kind, "booking");
    assert.match(verifiedBooking.html, /10:00–18:00<\/span>/u);
    assert.doesNotMatch(verifiedBooking.html, /Booking required/u);
    assert.doesNotMatch(verifiedBooking.html, /status-clock|· Checked/u);
    const multi = bookingVenue(now);
    multi.sections[0].hours[0].week = weekOf([
      { start: 600, end: 660, restricted: true, publicBookable: true },
      { start: 720, end: 780, restricted: true, publicBookable: true },
    ]);
    const multiCard = display(multi, now).html;
    assert.match(multiCard, /10:00–11:00, 12:00–13:00<\/span>/u);
    assert.doesNotMatch(multiCard, /Booking required/u);
    const two = get(now), [area] = two.sections;
    area.hours.push({ ...area.hours[0], label:"Quiet swim", week:weekOf([{start:660,end:720}]) });
    assert.match(display(two,now).html, /See programme details/u);
  }
});

test("details retain distinct Indoor/Outdoor statuses, booking links and weekly schedules", () => {
  const venue = publishedSpaVenue(), [indoor] = venue.sections;
  indoor.sources.hours = { ...indoor.sources.hours, referenceDate: "2026-12-10" };
  const ctx = viewContext("en", spaTime);
  const render = (tab = "hours", id) => load(facilityDetail(venue, [venue], tab, ctx, id, false, undefined, undefined, "/"));
  let $ = render();
  assert.equal($(".detail-action .badge").text(), "Spa 06:30–22:00 · Booking required");
  assert.equal($("section.panel > .panel-title .badge").length, 0);
  assert.match($("section.panel .hours-source").text(), /Checked Dec 10, 2026/u);
  assert.equal($("section.panel .hours-group .hours-grid .interval").length, 7);
  assert.equal($("section.panel .links a").attr("href"), indoor.booking[0].url);
  const regular = gatedVenue({
    swimGroups: [swimGroup("Public Swim", [{ start: 540, end: 780 }])],
    entry: entryGroup([{ start: 540, end: 750 }]),
  });
  const outdoor = { ...regular.sections[0], id: "outdoor", name: "Outdoor", environment: "outdoor" };
  venue.sections.push(outdoor);
  for (const id of [undefined, indoor.id, outdoor.id]) {
    $ = render("hours", id);
    const panels = Object.fromEntries($("section.panel > .panel-title").toArray()
      .map(node => [$(node).find("h2").text(), $(node).find(".badge").text()]));
    assert.match(panels.Indoor, /06:30–22:00 · Booking required/u);
    assert.ok(panels.Outdoor);
    assert.notEqual(panels.Outdoor, panels.Indoor);
  }
  $ = render("pools");
  assert.equal($("section.panel > .panel-title .badge").length, 1);
});

test("details show matching last-entry, bookable and unconfirmed statuses once", () => {
  const ordinary = gatedVenue({
    swimGroups: [swimGroup("Public Swim", [{ start: 420, end: 660 }])],
    entry: entryGroup([{ start: 420, end: 630 }]),
  });
  const booked = bookingVenue(fixFresh);
  const ctx = viewContext("en", fixNow);
  for (const [venue, kind, expected] of [[ordinary, "open", /Last entry/i], [booked, "booking", /Booking required/u]]) {
    const status = availability(venue, fixNow, true);
    assert.equal(status.kind, kind);
    if (kind === "open") assert.equal(status.lastEntry, true);
    for (const tab of ["hours", "pools"]) {
      const $ = load(facilityDetail(venue, [venue], tab, ctx, undefined, false, undefined, undefined, "/"));
      assert.match($(".detail-action .badge").text(), expected);
      assert.equal($("section.panel > .panel-title .badge").length, 0);
    }
  }
  const uncertain = publishedSpaVenue();
  uncertain.sections[0].hours = [];
  const $ = load(facilityDetail(uncertain, [uncertain], "hours", ctx, undefined, false, undefined, undefined, "/"));
  assert.equal($(".detail-action .badge").length, 0);
  assert.equal($("section.panel .links a").attr("href"), uncertain.sections[0].booking[0].url);
  assert.equal($("section.panel > .panel-title .badge").length, 0);
  uncertain.sections[0].booking = [];
  const withoutLink = load(facilityDetail(uncertain, [uncertain], "hours", ctx, undefined, false, undefined, undefined, "/"));
  assert.equal(withoutLink(".detail-action .badge").text(), ctx.t("unconfirmed"));
});

test("Arndal Spa keeps its official hours and booking links without a missing-hours warning", async () => {
  const dk = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const spa = dk.facilities.find(f => f.id === "dk-arndal-spa");
  const ctx = viewContext("en", new Date("2026-12-14T10:00:00Z"));
  const $ = load(facilityDetail(spa, [spa], "hours", ctx, undefined, false, undefined, undefined, "/"));
  assert.equal($(".detail-action .badge, .panel-title .badge").length, 0);
  assert.equal($(".hours-source a").attr("href"), "https://arndalspa.dk/");
  assert.equal($(".links a").first().attr("href"), "https://arndalspa.dk/spa/");
});

test("KAI Wellness points to booking without a missing-hours warning or borrowed pool hours", async () => {
  const dk = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const kai = dk.facilities.find(f => f.id === "dk-kai-vandkulturhuset-papiroeen");
  const ctx = viewContext("en", new Date("2026-12-14T10:00:00Z"));
  const $ = load(facilityDetail(kai, [kai], "hours", ctx, undefined, false, undefined, undefined, "/"));
  const wellness = $("section.panel").has('a[href*="organizers=103829"]');
  assert.equal(wellness.length, 1);
  assert.ok(!wellness.text().includes(ctx.t("unconfirmed")));
  assert.equal(wellness.find(".hours-grid, .interval").length, 0);
});

test("status labels share a local check date across programmes and retain distinct dates", () => {
  const row = (scope, checkedAt, start) => ({
    scope, checkedAt, stale: true, needsScope: true, access: "unconfirmed", windows: [{ start, end: 1230 }],
  });
  const lap = row("Lap pool", "2026-12-08T23:45:00Z", 360);
  const teaching = row("Teaching pool", "2026-12-09T12:15:00Z", 420);
  const earlier = row("Spa", "2026-12-08T21:15:00Z", 480);
  const render = (timetables, locale = "en") => statusText({ kind: "unconfirmed" }, viewContext(locale, spaTime), { timetables });
  assert.equal(render([lap, teaching]), "Lap pool 06:00–20:30 / Teaching pool 07:00–20:30 · Checked Dec 9");
  assert.equal(render([lap, earlier, teaching]), render([lap, teaching]) + " | " + render([earlier]));
  assert.equal(render([lap, teaching], "sv"), "Lap pool 06:00–20:30 / " + render([teaching], "sv"));
});

test("detail groups matching published windows once and keeps distinct hours and access separate", () => {
  const f = publishedSpaVenue();
  const [first] = f.sections;
  first.name = "Indoor";
  first.hours[0].label = "Lap pool";
  const second = structuredClone(first);
  second.id = "outdoor";
  second.name = "Outdoor";
  second.hours[0].label = "Cascade";
  f.sections.push(second);
  const render = () => load(facilityDetail(f, [f], "hours", { ...viewContext("en", spaTime), online: false },
    undefined, false, undefined, undefined, "/"));
  let $ = render();
  const summary = $(".detail-action .programme-summary");
  assert.equal(summary.length, 1);
  assert.equal(summary.text().match(/06:30–22:00/g)?.length, 1);
  assert.equal(summary.text().match(/Checked/g)?.length, 1);
  assert.match(summary.text(), /Lap pool.*Outdoor.*Cascade/s);
  assert.equal($(".panel-title .programme-summary").length, 0);
  second.reservationOnly = false;
  $ = render();
  assert.equal($(".programme-group").length, 2);
  assert.doesNotMatch($(".programme-summary").text(), /Entry information not available/);
  assert.match($(".programme-group").first().text(), /Booking required/);
  second.reservationOnly = true;
  second.hours[0].week = Array.from({ length: 7 }, () => [{ start: 600, end: 720 }]);
  $ = render();
  assert.equal($(".programme-group").length, 2);
  assert.match($(".programme-group").last().text(), /10:00–12:00/);
  assert.doesNotMatch($(".programme-summary summary").text(), /06:30|10:00/);
  const third = structuredClone(first);
  third.id = "third";
  third.name = "Third";
  third.sources.hours.checkedAt = "2026-12-10T09:38:00Z";
  f.sections.push(third);
  $ = render();
  assert.equal($(".detail-action .programme-summary").text().match(/Checked/g)?.length, 2);
});

test("source and admission lists share check dates but keep both links and times", () => {
  const f = publishedSpaVenue();
  f.sections[0].admission = ["09", "11"].map(hour => ({
    url: "https://example.com/" + hour, title: "Admission " + hour, prices: [], terms: [],
    checkedAt: "2026-12-11T" + hour + ":15:00Z",
  }));
  const $ = load(facilityDetail(f, [f], "hours", viewContext("sv", spaTime), undefined, false, undefined, undefined, "/"));
  const lists = $('a[href="https://example.com/09"]').closest("ul.links");
  assert.equal(lists.length, 2);
  lists.each((_, list) => {
    assert.equal($(list).prev("small").length, 1);
    assert.match($(list).text(), /10:15.*12:15/s);
    assert.equal($(list).find('a[href="https://example.com/11"]').length, 1);
  });
});

test("fresh general spa hours are visible in Swedish and English without announcing timed access", () => {
  assertPublishedSpa(publishedSpaVenue());
});

function assertBasinScope(venue, now = spaTime) {
  const ctx = viewContext("sv",now);
  const summary = (f,s) => mapAvailabilitySummary(findFacilities([f],initialFilters(),"name",undefined,now,true)[0],s,ctx);
  const original = structuredClone(venue), [section] = original.sections;
  const [basin] = section.pools;
  section.hours[0].poolName = basin.name;
  section.hours[0].label = "Familjesim";
  const label = summary(original,section).label;
  assert.ok(label.includes(`Familjesim / ${basin.name} 06:30–22:00`));
  assert.doesNotMatch(label,/Information om inpassering saknas| · $/u);
  assert.doesNotMatch(label,/Se bokning/u);
  for (const [name,mutate] of [
    ["restricted basin",s=>{s.pools[0].restricted=true;}],
    ["ambiguous duplicate",s=>{s.pools.push({...s.pools[0]});}],
    ["ambiguous quantity",s=>{s.pools[0].quantity=2;}],
    ["missing basin",s=>{s.hours[0].poolName="Another basin";}],
    ["conflicting bounds",s=>{s.hours[0].poolLength=50;}],
    ["audience restricted",s=>{s.hours[0].label="Hotellgäster";}],
    ["English restricted audience",s=>{s.hours[0].label="Hotel guests";}],
  ]){
    const f=structuredClone(original), [s]=f.sections;
    mutate(s);
    assert.deepEqual(summary(f,s),{kind:"unconfirmed",label:"Se programdetaljer",hours:""},name);
  }
}

test("basin-scoped summaries require a unique unrestricted basin and retain the programme label", () => {
  assertBasinScope(publishedSpaVenue());
});

// A single real facility from the 31 December published Swedish catalogue.
// Do not require an external release file or freeze the total venue count.
test("published Vana Saltsjöqvarn hours identify a bookable spa, never walk-in or Planner access", async()=>{
  const vana=JSON.parse(await readFile(new URL("./fixtures/vana-saltsjoqvarn-dec31.json",import.meta.url),"utf8"));
  const [area]=vana.sections,programme=area.hours[0];
  const clock=new Date(Date.parse(area.sources.hours.checkedAt)+7*60_000);
  const localDate="2026-12-31",plan={date:localDate,minute:645,duration:30};
  assert.equal(vana.id,"vana-spa-saltsjoqvarn");
  assert.equal(area.reservationOnly,true);
  assert.equal(programme.facilityOnly,true);
  assert.deepEqual(hoursFor(area,programme,localDate),[{start:390,end:1320,restricted:true,publicBookable:true}]);
  const result=availability(vana,clock,true);
  assert.equal(result.kind,"booking");
  assert.equal(availability(vana,clock,true,vana.sections,{date:localDate,minute:645}).kind,"booking");
  for(const filter of [{open:true},{plan},{booking:"hideBookingOnly"}])
    assert.deepEqual(findFacilities([vana],{...initialFilters(),...filter},"name",undefined,clock,true),[]);
  assert.equal(findFacilities([vana],{...initialFilters(),booking:"bookingRequired"},"name",undefined,clock,true).length,1);
  const [listing]=findFacilities([vana],initialFilters(),"name",undefined,clock,true);
  for(const locale of ["sv","en"]){
    const ctx=viewContext(locale,clock),summary=mapAvailabilitySummary(listing,area,ctx);
    assert.equal(summary.kind,"booking");
    assert.match(summary.label,locale==="sv"?/Bokning krävs/u:/Booking required/u);
    const card=facilityCard(listing,ctx,new Map(),new Set(),{compact:false,expanded:false,favorite:false,reorderable:false,index:0,failedThumbnails:new Map()});
    const details=load(facilityDetail(vana,[vana],"hours",ctx,undefined,false,plan,undefined,"/"));
    assert.match(card,/06:30–22:00|06:30-22:00/u);
    assert.ok(!card.includes("status-clock"));
    assert.ok(!details.html().includes(ctx.t("plannedEntry")));
    assert.ok(details('a[href="'+area.booking[0].url+'"]').length>0);
  }
  // An eligibility-restricted source cannot imply an individual public
  // booking window: the collector must remove its publicBookable evidence.
  for(const note of ["Endast hotellgäster","Kan ej bokas av allmänheten","Stängt för allmänheten","Guests staying at the hotel only","Endast för kvinnor"]){
    const f=structuredClone(vana),[s]=f.sections;
    s.hours[0].notes=[note];
    s.hours[0].week.forEach(day=>day?.forEach(slot=>delete slot.publicBookable));
    const ctx=viewContext("sv",clock),[listing]=findFacilities([f],initialFilters(),"name",undefined,clock,true);
    assert.deepEqual(mapAvailabilitySummary(listing,s,ctx),{kind:"unconfirmed",label:"Se programdetaljer",hours:""},note);
    const details=facilityDetail(f,[f],"hours",ctx,undefined,false,undefined,undefined,"/");
    assert.ok(details.includes(note),note);
    assert.doesNotMatch(details,/Se bokning|Publicerade öppettider/u,note);
  }
});

test("today's displayed timetable follows the active FI, AX and IS route across midnight", () => {
  // The market is initialized from the browser route at import time. Use
  // a fresh module process for each route, not a Swedish default plus a locale swap.
  for (const [market, instant, localDate, count] of [
    ["fi", "2026-12-23T22:30:00Z", "2026-12-24", 0],
    ["ax", "2026-12-23T22:30:00Z", "2026-12-24", 0],
    ["is", "2026-12-23T23:30:00Z", "2026-12-23", 1],
  ]) {
    const script = `
      import assert from "node:assert/strict";
      globalThis.location = { pathname: "/${market}/" };
      const { activeMarket, marketInfo } = await import(${JSON.stringify(new URL("../src/markets.ts", import.meta.url).href)});
      const { localClock, zone } = await import(${JSON.stringify(new URL("../src/availability.ts", import.meta.url).href)});
      const { poolAccessSummary, statusTimetables } = await import(${JSON.stringify(new URL("../src/status-timetable.ts", import.meta.url).href)});
      const now = new Date("${instant}");
      assert.equal(activeMarket, "${market}");
      assert.equal(zone, marketInfo.zone);
      assert.equal(localClock(now).date, "${localDate}");
      const source = {url:"https://example.com/swim",checkedAt:now.toISOString()};
      const swim = {kind:"swim",label:"Public swim",notes:[],source,week:Array.from({length:7},()=>[{start:480,end:1020}])};
      const f = {sections:[{hours:[swim], sources:{hours:source}, holidays:[],
        exceptions:[{from:"2026-12-24",to:"2026-12-24",intervals:[]}]}]};
      const displayed = statusTimetables(f,f.sections,now,true);
      assert.equal(displayed.length,${count});
      if (displayed.length) assert.deepEqual(displayed[0].windows,[{start:480,end:1020}]);
    `;
    execFileSync(process.execPath, ["--input-type=module", "-e", script]);
  }
});

test("verified booking-required hours count toward confirmed coverage without ever reading as walk-in open", () => {
  const now = new Date("2026-12-11T08:00Z");
  const venue = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000));
  // Before today's window: the next bookable window is known, so confirmed.
  assert.deepEqual(availability(venue, now, true),
    { kind: "booking", start: 600, end: 1080, date: "2026-12-11", today: [{ start: 600, end: 1080 }] });
  // Inside the window: still "booking", never "open" or "opens".
  const inside = availability(venue, now, true, venue.sections, { date: "2026-12-11", minute: 720 });
  assert.equal(inside.kind, "booking");
  assert.deepEqual(inside, { kind: "booking", start: 600, end: 1080, date: "2026-12-11", today: [{ start: 600, end: 1080 }] });
  // After today's window: tomorrow's bookable window is the next one.
  const late = availability(venue, now, true, venue.sections, { date: "2026-12-11", minute: 1100 });
  assert.deepEqual(late, { kind: "booking", start: 600, end: 1080, date: "2026-12-12", today: [{ start: 600, end: 1080 }] });

  // The hours must actually be verified: a stale source stays unconfirmed,
  // as does an offline check and a section with no swim programme.
  const stale = bookingVenue(new Date(now.getTime() - 4 * 60 * 60 * 1000));
  assert.equal(availability(stale, now, true).kind, "unconfirmed");
  assert.equal(availability(venue, now, false).kind, "unconfirmed");
  const noProgramme = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000));
  noProgramme.sections[0].hours = [];
  assert.equal(availability(noProgramme, now, true).kind, "unconfirmed");
  // A programme whose every interval is restricted yields no walk-in
  // window, so a drop-in venue with the same programme reads "closed" —
  // the existing treatment. For a booking-only venue those restricted
  // sessions are the bookable hours ("Förbokning krävs"), so it reads
  // "booking" instead: the hours are known and entry is by booking.
  const restricted = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000), { restricted: true });
  assert.deepEqual(availability(restricted, now, true),
    { kind: "booking", start: 600, end: 1080, date: "2026-12-11", today: [{ start: 600, end: 1080 }] });
  const walkInRestricted = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000), { restricted: true });
  delete walkInRestricted.sections[0].reservationOnly;
  assert.equal(availability(walkInRestricted, now, true).kind, "closed");
});

test("booking-required venues stay flagged as booking-required and are excluded from walk-in search", () => {
  const now = new Date("2026-12-11T08:00Z");
  const venue = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000));
  const status = availability(venue, now, true);
  assert.equal(status.kind, "booking");
  assert.equal(statusText(status, viewContext("en", now), { reservationOnly: true }), "Booking required");
  assert.equal(statusText(status, viewContext("sv", now), { reservationOnly: true }), "Bokning krävs");
  // The label does not depend on the caller passing the flag: the kind
  // itself carries it, so a mixed facility's aggregate status is labelled
  // the same way.
  assert.equal(statusText(status, viewContext("en", now)), "Booking required");

  // Never offered as walk-in open, and never as a planned swim: no slot is
  // implied. The booking filter still finds it, and hiding booking-only
  // venues still hides it.
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), open: true }, "name", undefined, now, true), []);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), plan: { date: "2026-12-11", minute: 720 } },
    "name", undefined, now, true), []);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), booking: "bookingRequired" }, "name", undefined, now, true)
    .flatMap(result => result.sections.map(section => section.id)), ["booking-spa"]);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), booking: "hideBookingOnly" }, "name", undefined, now, true), []);
});

test("booking-required venues sort after walk-in openings and before unconfirmed venues", () => {
  const now = new Date("2026-12-11T08:00Z");
  const fresh = new Date(now.getTime() - 60 * 60 * 1000);
  const dropIn = bookingVenue(fresh);
  delete dropIn.sections[0].reservationOnly;
  dropIn.sections[0].hours[0].week = weekOf([{ start: 600, end: 1080 }]);
  dropIn.id = "drop-in-spa";
  dropIn.sections[0].id = "drop-in-spa";
  const booking = bookingVenue(fresh);
  const stale = bookingVenue(new Date(now.getTime() - 4 * 60 * 60 * 1000));
  stale.id = "stale-spa";
  stale.sections[0].id = "stale-spa";
  const ordered = findFacilities([stale, booking, dropIn], initialFilters(), "availability", undefined, now, true)
    .map(result => result.facility.id);
  assert.deepEqual(ordered, ["drop-in-spa", "booking-spa", "stale-spa"]);
});

test("a mixed facility stays walk-in open from its drop-in section while the booking-only section reads as booking", () => {
  const now = new Date("2026-12-11T11:00Z");
  const fresh = new Date(now.getTime() - 60 * 60 * 1000);
  const dropIn = bookingVenue(fresh);
  delete dropIn.sections[0].reservationOnly;
  dropIn.sections[0].hours[0].week = weekOf([{ start: 600, end: 1080 }]);
  dropIn.sections[0].id = "drop-in";
  const [bookingSection] = bookingVenue(fresh).sections;
  bookingSection.id = "booking-only";
  const venue = { ...dropIn, id: "mixed-spa", sections: [dropIn.sections[0], bookingSection] };
  assert.equal(availability(venue, now, true).kind, "open");
  assert.equal(availability(venue, now, true, [bookingSection]).kind, "booking");
  assert.equal(availability(venue, now, true, [dropIn.sections[0]]).kind, "open");
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), booking: "bookingRequired" }, "name", undefined, now, true)
    .flatMap(result => result.sections.map(section => section.id)), ["booking-only"]);
});

// --- PR #87 fix round: Isaac cases 1a, 1b, 2, 3a, 3b ---
// Stockholm dates throughout: 2026-12-11 is a Friday, 09:00 local is 08:00Z.
const fixNow = new Date("2026-12-11T08:00Z");
const fixFresh = new Date(fixNow.getTime() - 60 * 60 * 1000);
const fixStale = new Date(fixNow.getTime() - 4 * 60 * 60 * 1000);
const fixDate = "2026-12-11";
const weekOf = intervals => Array.from({ length: 7 }, () => intervals);
const swimGroup = (label, intervals, sourceDate = fixFresh) =>
  ({ label, kind: "swim", notes: [], week: weekOf(intervals), source: stamp(sourceDate) });
const entryGroup = (intervals, sourceDate = fixFresh) =>
  ({ label: "Reception", kind: "entry", notes: [], week: weekOf(intervals), source: stamp(sourceDate) });
const publicBooking = (start = 600, end = 1080) => ({ start, end, restricted: true, publicBookable: true });
const unknownEntryGroup = () =>
  ({ label: "Reception", kind: "entry", notes: [], week: Array.from({ length: 7 }, () => null), source: stamp(fixFresh) });
function gatedVenue({ swimGroups, entry, reservationOnly = false, exceptions = [] }) {
  const source = stamp(fixFresh);
  return {
    id: "gated", name: "Gated", municipality: "Stockholm", operator: "Gated AB",
    sections: [{
      id: "gated", name: "Gated", environment: "indoor", address: "Gatan 1",
      hours: [...swimGroups, ...(entry ? [entry] : [])],
      holidays: [], exceptions, notices: [],
      pools: [{ name: "Pool", kind: "lap", length: 25 }],
      amenities: {}, schedules: [], booking: [{ title: "Book", url: "https://example.com/book" }],
      ...(reservationOnly ? { reservationOnly: true } : {}),
      sources: { hours: source, facts: source },
    }],
  };
}

test("in-window unknown gate keeps multiple named dates and windows distinct, not Planner or open-now", () => {
  const f = gatedVenue({entry:unknownEntryGroup(),swimGroups:[
    swimGroup("25 m",[{start:420,end:660},{start:720,end:840}]),
    swimGroup("Children's pool",[{start:600,end:780}]),
    {...swimGroup("Gym",[{start:540,end:1080}]),kind:"gym"},
    swimGroup("Rehab only",[{start:540,end:1080}]),
  ]});
  const [s]=f.sections;
  Object.assign(f,{id:"dk-example",municipality:"København",municipalityCode:"101"});
  const directory = filters => findFacilities([f],{...initialFilters(),...filters},"name",undefined,fixNow,true);
  const [result]=directory({});
  assert.notEqual(result.status.kind,"open");
  const marker=mapAvailabilitySummary(result,s,viewContext("da",fixNow));
  assert.match(marker.label,/25 m 07:00–11:00, 12:00–14:00/u);
  assert.match(marker.label,/Children's pool 10:00–13:00/u);
  assert.doesNotMatch(marker.label,/Gym|Rehab|Ingen oplysninger om adgang/u);
  assert.equal(marker.hours,"");
  assert.deepEqual(directory({open:true}),[]);
  assert.deepEqual(directory({plan:{date:fixDate,minute:540,duration:20}}),[]);
  assert.doesNotMatch(mapAvailabilitySummary(directory({length:25})[0],s,viewContext("da",fixNow)).label,/07:00–11:00/u);
  s.hours = [s.hours[0],s.hours.at(-1)];
  s.hours[0].week=weekOf([{start:420,end:660}]);
  assert.equal(availability(f,fixNow,true).kind,"unconfirmed");
  assert.match(mapAvailabilitySummary(directory({})[0],s,viewContext("da",fixNow)).label,/07:00–11:00/u);
});

test("previously checked hours keep their dates without claiming current opening", () => {
  const f=gatedVenue({entry:unknownEntryGroup(),swimGroups:[swimGroup("Pool",[{start:420,end:660}],fixStale)]});
  const [s]=f.sections, ctx=viewContext("en",fixNow);
  const show = online => mapAvailabilitySummary(findFacilities([f],initialFilters(),"name",undefined,fixNow,online)[0],s,{...ctx,online});
  const initial=show(true);
  assert.equal(initial.kind,"unconfirmed");
  assert.equal(initial.label, "Pool 07:00–11:00 · Checked Dec 11");
  const [result] = findFacilities([f], initialFilters(), "name", undefined, fixNow, true);
  const card = facilityCard(result, ctx, new Map(), new Set(),
    { compact: false, expanded: false, favorite: false, reorderable: false, index: 0, failedThumbnails: new Map() });
  assert.match(card, /07:00–11:00<\/span>/u);
  assert.doesNotMatch(card, /Saved hours|Hours may change|Pool 07:00|Open until/u);
  assert.equal(initial.hours,"");
  s.hours[0].source=stamp(fixFresh);
  assert.equal(show(false).label, "Pool 07:00–11:00 · Checked Dec 11");
  for(const [name,change] of [
    ["unconfirmed override",s=>s.exceptions.push({from:fixDate,to:fixDate,unconfirmed:true})],
    ["closed override",s=>s.exceptions.push({from:fixDate,to:fixDate,intervals:[]})],
    ["conflicting overrides",s=>s.exceptions.push({from:fixDate,to:fixDate,intervals:[]},{from:fixDate,to:fixDate,intervals:[{start:420,end:650}]})],
    ["explicit closure",s=>s.closure={from:fixDate,to:fixDate,text:"Closed",url:s.sources.hours.url}],
    ["members-only section",s=>s.memberSwimming=true],
    ["restricted interval",s=>s.hours[0].week[4]=[{start:420,end:660,restricted:true}]],
    ["expired",s=>s.hours[0].validTo="2026-12-10"],
    ["unsupported future stamp",s=>s.hours[0].source=stamp(new Date(fixNow.getTime()+60_000))],
    ["overlapping same programme",s=>s.hours.push({...s.hours[0],week:weekOf([{start:500,end:600}])})],
  ]){
    const copy=structuredClone(f);
    change(copy.sections[0]);
    assert.deepEqual(statusTimetables(copy,copy.sections,fixNow,true),[],name);
  }
  s.hours[1]=entryGroup([{start:420,end:660}]);
  assert.equal(show(true).kind,"open");
  assert.equal(show(true).label,"Open until 11:00");
  const proven=gatedVenue({reservationOnly:true,swimGroups:[swimGroup("Pool",[publicBooking(420,660)])]});
  const [booked]=findFacilities([proven],initialFilters(),"name",undefined,fixNow,true);
  assert.equal(mapAvailabilitySummary(booked,proven.sections[0],ctx).label,"Booking required");
});

test("case 1 (round 2): an unverified arrival gate renders different wording from verified walk-in", () => {
  const venue = gatedVenue({ swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])], entry: unknownEntryGroup() });
  const status = availability(venue, fixNow, true);
  assert.equal(status.kind, "opens");
  assert.equal(status.entryUnknown, true);
  // The label itself, in both languages — the swim time is known, entry
  // at that time is not, so the wording must not promise entry.
  assert.equal(statusText(status, viewContext("en", fixNow)), "Swimming from 10:00");
  assert.equal(statusText(status, viewContext("sv", fixNow)), "Bad från kl. 10:00");
  // The rendered card badge carries that wording, not the ordinary
  // opening countdown ("Opens in …") that would promise entry.
  const [result] = findFacilities([venue], initialFilters(), "name", undefined, fixNow, true);
  const card = facilityCard(result, viewContext("en", fixNow), new Map(), new Set(),
    { compact: true, expanded: false, favorite: false, reorderable: false, index: 0, failedThumbnails: new Map() });
  assert.match(card, /10:00–18:00<\/span>/u);
  assert.ok(!card.includes("Opens in"));
  assert.ok(!card.includes("Opens at 10:00"));
  // Control: the same venue with a verified gate renders the ordinary opening.
  const verified = gatedVenue({ swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])],
    entry: entryGroup([{ start: 600, end: 1080 }]) });
  assert.equal(statusText(availability(verified, fixNow, true), viewContext("en", fixNow)), "Opens at 10:00");
  const [verifiedResult] = findFacilities([verified], initialFilters(), "name", undefined, fixNow, true);
  const countdown = facilityCard(verifiedResult, viewContext("en", fixNow), new Map(), new Set(),
    { compact: true, expanded: false, favorite: false, reorderable: false, index: 0, failedThumbnails: new Map() });
  assert.match(countdown, /title="Opens at 10:00".*Opens in 1 hr/u);
});

test("case 2 (round 2): the open branch keeps the full water timetable with its separate gate", () => {
  const venue = gatedVenue({ swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])],
    entry: entryGroup([{ start: 600, end: 960 }]) });
  // Inside confirmed admission at 12:00: the walk-in window still ends at
  // the 16:00 gate, but the today swim timetable is the full 10:00–18:00.
  const inside = availability(venue, fixNow, true, venue.sections, { date: fixDate, minute: 720 });
  assert.deepEqual(inside,
    { kind: "open", start: 600, end: 960, lastEntry: true, today: [{ start: 600, end: 1080 }] });
  // Rendered: the card shows the full water hours with the gate as a
  // separate "Last entry" label, never a clipped swim day. (11:00 local:
  // inside the window, and the fixture stamps are still fresh.)
  const now = new Date("2026-12-11T09:00Z");
  const [result] = findFacilities([venue], initialFilters(), "name", undefined, now, true);
  const card = facilityCard(result, viewContext("en", now), new Map(), new Set(),
    { compact: false, expanded: false, favorite: false, reorderable: false, index: 0, failedThumbnails: new Map() });
  assert.ok(card.includes("Last entry at 16:00"));
  assert.ok(card.includes("10:00–18:00"));
  assert.ok(!card.includes("10:00–16:00"));
  assert.ok(card.includes("Today’s opening hours"));
  const labels = {
    en:"Today’s opening hours", sv:"Dagens öppettider", da:"Åbningstider i dag", de:"Öffnungszeiten heute",
    es:"Horario de hoy", fr:"Horaires du jour", is:"Opnunartími í dag", it:"Orari di oggi", ja:"本日の営業時間",
    nl:"Openingstijden vandaag", nb:"Åpningstider i dag", pl:"Godziny otwarcia dzisiaj", fi:"Aukioloajat tänään",
    "pt-BR":"Horário de hoje", "pt-PT":"Horário de hoje", "zh-TW":"今日開放時間",
  };
  for (const locale of Object.keys(languages)) {
    const ctx = viewContext(locale, now);
    const $ = load(facilityDetail(venue, [venue], "hours", ctx, undefined, false, undefined, undefined, "/"));
    assert.equal($(".section-today strong").text(), labels[locale], locale);
    assert.ok($(".section-today").text().includes("10:00–18:00"),locale);
    assert.ok($("details.entry").text().includes("10:00–16:00"),locale);
    assert.ok(translate(locale,"plannedHours",{day:"12"}).includes("12"),locale);
  }
});

test("case 1a: an unknown arrival gate does not erase fresh timetable evidence", () => {
  const venue = gatedVenue({ swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])], entry: unknownEntryGroup() });
  const [section] = venue.sections;
  const [swim] = section.hours;
  // The swim evidence itself is intact at the hoursFor level.
  assert.deepEqual(hoursFor(section, swim, fixDate), [{ start: 600, end: 1080 }]);
  // The walk-up function still reads the unknown gate as unknown…
  assert.equal(publicHoursFor(section, swim, fixDate), null);
  // …but the timetable accessor keeps the published programme, so the
  // unknown gate does not erase the timetable evidence.
  assert.deepEqual(timetableHoursFor(section, swim, fixDate), [{ start: 600, end: 1080 }]);
  // The venue reads "opens" at the next verified swim window — never
  // "unconfirmed" for its timetable, and never walk-in "open" while entry
  // is unknown. The unknown gate is flagged on the status.
  assert.deepEqual(availability(venue, fixNow, true),
    { kind: "opens", start: 600, date: fixDate, entryUnknown: true, today: [{ start: 600, end: 1080 }] });
  // Inside the swim window it still cannot read as walk-in open — and with
  // no verified window left today, the unresolved gate keeps the status
  // "unconfirmed" rather than promising tomorrow's opening (the same
  // treatment as Gigantium's unknown gate at 20:20, or Lauritsala's
  // unknown cashier hours inside swim hours).
  const inside = availability(venue, fixNow, true, venue.sections, { date: fixDate, minute: 720 });
  assert.notEqual(inside.kind, "open");
  assert.equal(inside.kind, "unconfirmed");
});

test("case 1a-booking: a booking-only venue with an unknown arrival gate still reads as booking", () => {
  const venue = gatedVenue({ swimGroups: [swimGroup("Pool", [publicBooking()])],
    entry: unknownEntryGroup(), reservationOnly: true });
  assert.deepEqual(availability(venue, fixNow, true),
    { kind: "booking", start: 600, end: 1080, date: fixDate, today: [{ start: 600, end: 1080 }] });
});

test("case 1b: a reception cutoff is an entry fact, not a timetable fact", () => {
  const venue = gatedVenue({ swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])],
    entry: entryGroup([{ start: 600, end: 960 }]) });
  const [section] = venue.sections;
  const [swim] = section.hours;
  assert.deepEqual(hoursFor(section, swim, fixDate), [{ start: 600, end: 1080 }]);
  // The today line shows the full swim programme…
  assert.deepEqual(availability(venue, fixNow, true).today, [{ start: 600, end: 1080 }]);
  // …while the walk-up status keeps the cutoff exactly as before.
  const inside = availability(venue, fixNow, true, venue.sections, { date: fixDate, minute: 720 });
  assert.equal(inside.kind, "open");
  assert.equal(inside.end, 960);
  assert.equal(inside.lastEntry, true);
});

test("case 1b-booking: a booking window is the swim programme, not the reception cutoff", () => {
  const venue = gatedVenue({ swimGroups: [swimGroup("Pool", [publicBooking()])],
    entry: entryGroup([{ start: 600, end: 960 }]), reservationOnly: true });
  assert.deepEqual(availability(venue, fixNow, true),
    { kind: "booking", start: 600, end: 1080, date: fixDate, today: [{ start: 600, end: 1080 }] });
});

test("case 3a: a stale programme must not contribute windows the fresh section stamp certifies", () => {
  // Lap pool: fresh, but no window today. Teaching pool: 12:00–15:00, stale.
  const venue = gatedVenue({ swimGroups: [
    swimGroup("Lap", [], fixFresh),
    swimGroup("Teaching", [{ start: 720, end: 900 }], fixStale),
  ] });
  // Before the stale window: no verified window exists, so not "opens".
  assert.equal(availability(venue, fixNow, true).kind, "unconfirmed");
  // Inside the stale window: must not read as walk-in "open".
  assert.notEqual(availability(venue, fixNow, true, venue.sections, { date: fixDate, minute: 780 }).kind, "open");
  // Control: the same fixture with the teaching source fresh reads "opens"
  // at 12:00 — the fix is about the stamp, not the programme.
  const freshVenue = gatedVenue({ swimGroups: [
    swimGroup("Lap", [], fixFresh),
    swimGroup("Teaching", [{ start: 720, end: 900 }], fixFresh),
  ] });
  assert.deepEqual(availability(freshVenue, fixNow, true),
    { kind: "opens", start: 720, date: fixDate, today: [{ start: 720, end: 900 }] });
});

test("case 3b: an unresolved sibling must not erase a verified programme's next window", () => {
  // Lap: fresh 10:00–18:00. Teaching: timetable unpublished (week null).
  const unresolved = { label: "Teaching", kind: "swim", notes: [],
    week: Array.from({ length: 7 }, () => null), source: stamp(fixFresh) };
  const venue = gatedVenue({ swimGroups: [swimGroup("Lap", [{ start: 600, end: 1080 }]), unresolved] });
  const [section] = venue.sections;
  // The verified programme is intact at the per-group level…
  assert.deepEqual(publicHoursFor(section, section.hours[0], fixDate), [{ start: 600, end: 1080 }]);
  // …and its future window survives the unresolved sibling.
  assert.equal(availability(venue, fixNow, true, venue.sections, { date: fixDate, minute: 720 }).kind, "open");
  const status = availability(venue, fixNow, true);
  assert.equal(status.kind, "opens");
  assert.equal(status.start, 600);
  assert.equal(status.date, fixDate);
  // Control: with the lap programme unresolved too, the guard still fires.
  const bothUnresolved = gatedVenue({ swimGroups: [
    { label: "Lap", kind: "swim", notes: [], week: Array.from({ length: 7 }, () => null), source: stamp(fixFresh) },
    unresolved,
  ] });
  assert.equal(availability(bothUnresolved, fixNow, true).kind, "unconfirmed");
});

test("case 3b-booking: an unresolved sibling must not erase a verified booking window", () => {
  const unresolved = { label: "Teaching", kind: "swim", notes: [],
    week: Array.from({ length: 7 }, () => null), source: stamp(fixFresh) };
  const venue = gatedVenue({ swimGroups: [swimGroup("Lap", [publicBooking()]), unresolved],
    reservationOnly: true });
  assert.deepEqual(availability(venue, fixNow, true),
    { kind: "booking", start: 600, end: 1080, date: fixDate, today: [{ start: 600, end: 1080 }] });
});

// Case 2: Streteredsbadet miniature — public swim is bookable by email,
// rehab is eligibility-restricted (and, per the official Mölndals stad
// page, drop-in welcome). The parser note for rehab is now
// "Rehabbad — behov av rehabilitering eller anpassat bad" (the false
// "Förbokning" half was dropped); the checked-in catalogue still carries
// the old conflated note until the next import, and the filter keys on the
// eligibility words, so both notes are excluded below.
function streteredsbadet({ groups = ["public", "rehab"], rehabNote = "Rehabbad — behov av rehabilitering eller anpassat bad" } = {}) {
  const source = stamp(fixFresh);
  const emptyWeek = () => Array.from({ length: 7 }, () => []);
  const hours = [];
  if (groups.includes("public")) {
    const week = emptyWeek();
    week[6] = [{ ...publicBooking(840, 1020), note: "Förbokning krävs" }];
    hours.push({ label: "Allmänhetens bad", kind: "swim", notes: [], week, source });
  }
  if (groups.includes("rehab")) {
    const week = emptyWeek();
    week[4] = [{ start: 600, end: 780, restricted: true, note: rehabNote }];
    week[6] = [
      { start: 780, end: 840, restricted: true, note: rehabNote },
      { start: 1020, end: 1080, restricted: true, note: rehabNote },
    ];
    hours.push({ label: "Rehabbad", kind: "swim", notes: [], week, source });
  }
  return {
    id: "streteredsbadet", name: "Streteredsbadet", municipality: "Mölndal", operator: "Mölndals stad",
    sections: [{
      id: "streteredsbadet", name: "Streteredsbadet", environment: "indoor", address: "Ängbackevägen 7B",
      hours, holidays: [], exceptions: [], notices: [],
      pools: [{ name: "Varmvattenbassäng", kind: "teaching", length: 12 }],
      amenities: {}, schedules: [],
      booking: [{ title: "Förboka bad", url: "https://www.molndal.se/uppleva-och-gora/idrott-motion-och-friluftsliv/hallar-och-idrottsanlaggningar/simhallar-och-badhus/streteredsbadet/rehab-och-allmanhetens-bad" }],
      reservationOnly: true, sources: { hours: source, facts: source },
    }],
  };
}

test("case 2: a rehab-only window must not be the next generally bookable window", () => {
  // Friday 09:00 local. The next genuinely public bookable window is
  // Sunday 14:00–17:00; the Friday 10:00–13:00 window is rehab-only.
  const status = availability(streteredsbadet(), fixNow, true);
  assert.deepEqual(status,
    { kind: "booking", start: 840, end: 1020, date: "2026-12-13", today: [] });
});

test("case 2: a rehab-only venue must not read as generally bookable", () => {
  // Old conflated note, as still carried by the checked-in catalogue.
  const venue = streteredsbadet({ groups: ["rehab"],
    rehabNote: "Förbokning och behov av rehabilitering eller anpassat bad" });
  const status = availability(venue, fixNow, true);
  assert.notEqual(status.kind, "booking");
  assert.equal(status.kind, "unconfirmed");
});

test("case 2: a members-only venue must not read as generally bookable", () => {
  const venue = streteredsbadet({ groups: ["rehab"], rehabNote: "Medlemstid" });
  const status = availability(venue, fixNow, true);
  assert.notEqual(status.kind, "booking");
  assert.equal(status.kind, "unconfirmed");
  assert.notEqual(statusText(status, viewContext("en", fixNow), { reservationOnly: true }), "Booking required");
});

// Round-2 case 3: a booking keyword alone must not certify public
// bookability. Each of Isaac's three notes mentions booking and none is
// bookable by the general public — and none may yield the "booking" kind
// or a "Booking required" label. The scoped fact itself stays in the
// timetable: hoursFor/timetableHoursFor still carry the interval with its
// note, so the weekly timetable (which renders from hoursFor) keeps
// showing the restriction; only the bookable status is withheld.
for (const note of ["Endast för skolklasser; bokning krävs", "Bokning endast för föreningar", "Kan ej bokas av allmänheten",
  "Allmänheten får inte boka denna tid.", "Kan inte förbokas av allmänheten.",
  "Privat bokning. Stängt för allmänheten.", "Bokas endast av föreningar"]) {
  test(`round-2 case 3: "${note}" is not generally bookable`, () => {
    const venue = gatedVenue({ swimGroups: [swimGroup("Allmänhetens bad", [{ start: 600, end: 1080, restricted: true, note }])],
      reservationOnly: true });
    const [section] = venue.sections;
    const [swim] = section.hours;
    // The scoped fact is retained in the timetable, note included.
    assert.deepEqual(hoursFor(section, swim, fixDate), [{ start: 600, end: 1080, restricted: true, note }]);
    assert.deepEqual(timetableHoursFor(section, swim, fixDate), [{ start: 600, end: 1080, restricted: true, note }]);
    // …but it is not a bookable window for the general public.
    const status = availability(venue, fixNow, true);
    assert.notEqual(status.kind, "booking");
    assert.equal(status.kind, "unconfirmed");
    assert.deepEqual(status.today, []);
    assert.notEqual(statusText(status, viewContext("en", fixNow), { reservationOnly: true }), "Booking required");
  });
}

test("source proof, not prose, label, link or an old unrestricted window, decides public booking", () => {
  const cases = [
    { ...publicBooking(), note: "Förbokning krävs för allmänheten" },
    { start: 600, end: 1080, restricted: true, note: "Förbokning krävs för allmänheten" },
    { start: 600, end: 1080 },
  ];
  for (const [i, interval] of cases.entries()) {
    const venue = gatedVenue({ swimGroups: [swimGroup("Bokningsbart bad", [interval])], reservationOnly: true });
    venue.sections[0].booking = [{ title: "Boka dagspa", url: "https://example.com/book" }];
    assert.equal(availability(venue, fixNow, true).kind, i === 0 ? "booking" : "unconfirmed");
  }
});

test("catalogue accepts positive booking proof only on restrictive swim windows", () => {
  const venue = gatedVenue({ swimGroups: [swimGroup("Public booking", [publicBooking()])], reservationOnly: true });
  venue.sections[0].amenities = Object.fromEntries(["sauna", "hotTub", "gym", "classes"].map(key => [key, { available: null }]));
  const catalogue = { version: 1, directories: [], generatedAt: fixNow.toISOString(), facilities: [venue] };
  assert.equal(isCatalogue(catalogue), true);
  const witness = structuredClone(catalogue);
  witness.facilities[0].sections[0].hours[0].kind = "entry";
  assert.equal(isCatalogue(witness), false);
  const invalidWindow = structuredClone(catalogue);
  invalidWindow.facilities[0].sections[0].hours[0].week[0][0].restricted = false;
  assert.equal(isCatalogue(invalidWindow), false);
  const override = { from: fixDate, to: fixDate, kind: "swim", intervals: [publicBooking()] };
  venue.sections[0].exceptions = [override];
  assert.equal(isCatalogue(catalogue), true);
  override.kind = "gym";
  assert.equal(isCatalogue(catalogue), false);
});

test("unknown today can surface a separately dated verified public booking on its own date", () => {
  const future = { ...swimGroup("Upcoming verified public booking", [publicBooking()]),
    validFrom: "2026-12-12", validTo: "2026-12-19" };
  const stale = swimGroup("Earlier uncertain booking", [publicBooking()], fixStale);
  const venue = gatedVenue({ swimGroups: [stale, future], reservationOnly: true });
  const result = availability(venue, fixNow, true);
  assert.equal(result.kind, "booking");
  assert.equal(result.date, "2026-12-12");
  assert.equal(result.start, 600);
  assert.match(statusText(result, viewContext("en", fixNow)), /Booking required.+10:00–18:00/u);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), plan: { date: "2026-12-12", minute: 660 } },
    "name", undefined, fixNow, true), []);
  const unmarked = { ...future, week: weekOf([{ start: 600, end: 1080, restricted: true, note: "Public bookings" }]) };
  assert.equal(availability(gatedVenue({ swimGroups: [stale, unmarked], reservationOnly: true }), fixNow, true).kind, "unconfirmed");
});

// --- PR #87 fix round 2: Isaac case 4 ---
test("case 4a: a stale admission source must not verify walk-in access", () => {
  // Fresh 10:00–18:00 water, but the reception gate was last checked four
  // hours ago — past the three-hour staleness limit.
  const venue = gatedVenue({ swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])],
    entry: entryGroup([{ start: 600, end: 1080 }], fixStale) });
  const [section] = venue.sections;
  const [swim] = section.hours;
  // The water itself stays known and displayable…
  assert.deepEqual(hoursFor(section, swim, fixDate), [{ start: 600, end: 1080 }]);
  assert.deepEqual(availability(venue, fixNow, true).today, [{ start: 600, end: 1080 }]);
  // …but it must never read as walk-in "open" while admission is stale.
  const inside = availability(venue, fixNow, true, venue.sections, { date: fixDate, minute: 660 });
  assert.notEqual(inside.kind, "open");
  assert.equal(inside.kind, "unconfirmed");
  // Before the window it reads "opens" only with the entry-unknown flag —
  // never a plain verified opening.
  assert.deepEqual(availability(venue, fixNow, true),
    { kind: "opens", start: 600, date: fixDate, entryUnknown: true, today: [{ start: 600, end: 1080 }] });
  // And no Planner match is generated from the stale gate: no slot is
  // implied while admission is unverified.
  assert.deepEqual(plannedSwimWindows(section, swim, fixNow, { date: fixDate, minute: 660 }), []);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), open: true }, "name", undefined, fixNow, true), []);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), plan: { date: fixDate, minute: 660 } },
    "name", undefined, fixNow, true), []);
  // Control: the same fixture with the entry source fresh reads "open"
  // inside the window — the fix is about the stamp, not the gate.
  const freshVenue = gatedVenue({ swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])],
    entry: entryGroup([{ start: 600, end: 1080 }], fixFresh) });
  assert.equal(availability(freshVenue, fixNow, true, freshVenue.sections, { date: fixDate, minute: 660 }).kind, "open");
});

test("case 4b: an unconfirmed today must not mask a confirmed future dated opening", () => {
  // Today is unconfirmed (an unresolved exception), but a dated programme
  // starting tomorrow is verified: the known next opening is tomorrow's.
  const dated = { label: "Winter", kind: "swim", notes: [],
    week: weekOf([{ start: 600, end: 1080 }]), validFrom: "2026-12-12", validTo: "2026-12-19", source: stamp(fixFresh) };
  const venue = gatedVenue({
    swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }]), dated],
    exceptions: [{ from: fixDate, to: fixDate, kind: "swim", label: "Pool", unconfirmed: true }],
  });
  const status = availability(venue, fixNow, true);
  assert.deepEqual(status, { kind: "opens", start: 600, date: "2026-12-12", today: [] });
  assert.notEqual(status.date, fixDate);
  // A dated exception on the same programme is not a separate alternative:
  // tomorrow's dated hours must not paper over today's uncertainty
  // (Vesihiisi's 22 December, Alsik's Christmas Eve).
  const exceptionVenue = gatedVenue({
    swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])],
    exceptions: [
      { from: fixDate, to: fixDate, kind: "swim", label: "Pool", unconfirmed: true },
      { from: "2026-12-12", to: "2026-12-12", kind: "swim", label: "Pool", intervals: [{ start: 600, end: 1080 }] },
    ],
  });
  assert.equal(availability(exceptionVenue, fixNow, true).kind, "unconfirmed");
  // Control: with no dated alternative, the unconfirmed today stays
  // "unconfirmed" — a later weekly window must not paper over it.
  const noDated = gatedVenue({
    swimGroups: [swimGroup("Pool", [{ start: 600, end: 1080 }])],
    exceptions: [{ from: fixDate, to: fixDate, kind: "swim", label: "Pool", unconfirmed: true }],
  });
  assert.equal(availability(noDated, fixNow, true).kind, "unconfirmed");
  // A programme whose validity span merely covers today is not a separate
  // dated alternative either (Thyregod: dated 2026-12-10–2027-01-10, yet
  // its school-holiday days stay unconfirmed) — only a programme that
  // begins after today qualifies.
  const spanning = { label: "Pool", kind: "swim", notes: [],
    week: weekOf([{ start: 600, end: 1080 }]), validFrom: "2026-12-01", validTo: "2026-12-31", source: stamp(fixFresh) };
  const spanningVenue = gatedVenue({
    swimGroups: [spanning],
    exceptions: [{ from: fixDate, to: fixDate, kind: "swim", label: "Pool", unconfirmed: true }],
  });
  assert.equal(availability(spanningVenue, fixNow, true).kind, "unconfirmed");
});

test("availability wording separates no applicable data, known limited programmes, and saved data in all languages", () => {
  const unknown = publishedSpaVenue();
  unknown.sections[0].hours = [];
  const outOfDate = publishedSpaVenue();
  outOfDate.sections[0].hours[0].validTo = "2026-12-10";
  const unresolvedDate = publishedSpaVenue();
  unresolvedDate.sections[0].exceptions = [{ kind: "swim", from: "2026-12-11", to: "2026-12-11", unconfirmed: true }];
  const limited = publishedSpaVenue();
  limited.sections[0].hours[0].notes = ["Hotel guests only"];
  const saved = structuredClone(limited);
  const old = "2026-12-11T05:10:00.000Z";
  saved.sections[0].hours[0].source.checkedAt = old;
  saved.sections[0].sources.hours.checkedAt = old;
  for (const locale of Object.keys(languages)) {
    const ctx = viewContext(locale, spaTime);
    const summary = venue => {
      const [result] = findFacilities([venue], initialFilters(), "name", undefined, spaTime, true);
      return mapAvailabilitySummary(result, venue.sections[0], ctx);
    };
    for (const f of [unknown, outOfDate, unresolvedDate]) {
      assert.deepEqual(summary(f), { kind: "unconfirmed", label: ctx.t("unconfirmed"), hours: "" }, locale);
    }
    const l = summary(limited), a = summary(saved);
    assert.deepEqual(l, { kind: "unconfirmed", label: ctx.t("timetableDetails"), hours: "" }, locale);
    assert.ok(a.label.includes(ctx.t("timetableDetails")), locale);
    assert.match(a.label, / · /u, locale);
    assert.doesNotMatch(a.label, /06:30|22:00/u, locale);
    assert.notEqual(ctx.t("timetableNoMatch"), ctx.t("unconfirmed"), locale);
    assert.doesNotMatch(ctx.t("unconfirmed"), /unconfirmed|obekräftad/iu, locale);
    if (locale !== "en") for (const key of ["unconfirmed","swimFrom","timetableDetails","timetableNoMatch"]) {
      assert.notEqual(ctx.t(key), translate("en", key), locale + ":" + key);
    }
  }
  const en = viewContext("en", spaTime);
  const mixed = structuredClone(limited);
  mixed.sections[0].hours.push({ ...saved.sections[0].hours[0], label: "Rehab", notes: ["Rehab only"] });
  const [mixedResult] = findFacilities([mixed], initialFilters(), "name", undefined, spaTime, true);
  assert.equal(mapAvailabilitySummary(mixedResult, mixed.sections[0], en).label, "See programme details");
  const filteredFixture = publishedSpaVenue();
  filteredFixture.sections[0].pools = [{ name: "Lap pool", kind: "lap", length: 25, temperature: [28, 28] }];
  for (const filter of [{ length: 25 }, { temperature: 28 }]) {
    const [filtered] = findFacilities([filteredFixture], { ...initialFilters(), ...filter }, "name", undefined, spaTime, true);
    assert.ok(filtered);
    assert.deepEqual(mapAvailabilitySummary(filtered, filteredFixture.sections[0], en), {
      kind: "unconfirmed", label: "No matching hours available", hours: "",
    });
  }
  assert.equal(en.t("unconfirmed"), "Hours not verified");
  const plan = { date: "2026-12-11", minute: 645, duration: 30 };
  const without = facilityDetail(unknown, [unknown], "hours", en, undefined, false, plan, undefined, "/");
  const withProgramme = facilityDetail(limited, [limited], "hours", en, undefined, false, plan, undefined, "/");
  assert.match(without, /planned-summary[\s\S]*Hours not verified/u);
  assert.match(withProgramme, /planned-summary[\s\S]*See programme details/u);
  assert.match(withProgramme, /Hotel guests only/u);
  const scopedPlan = facilityDetail(limited, [limited], "hours", en, undefined, false, { ...plan, length: 50 }, undefined, "/");
  assert.match(scopedPlan, /planned-summary[\s\S]*No matching hours available/u);
});

test("confirmed access labels appear on cards, map and details without changing walk-in search", () => {
  const ui = viewContext("en", fixNow);
  const variants = [
    [{ nonPublicAccess: "privateHire", reservationOnly: true }, "privateHire"],
    [{ nonPublicAccess: "schoolClubOnly" }, "schoolClubOnly"],
    [{ memberSwimming: true }, "memberSwimming"],
    [{ nonPublicAccess: "bookingRequired", reservationOnly: true }, "bookingRequired"],
  ];
  for (const [extra, message] of variants) {
    const f = gatedVenue({ swimGroups: [] });
    const [s] = f.sections;
    Object.assign(s, extra);
    const search = filters => findFacilities([f], { ...initialFilters(), ...filters }, "name", undefined, fixNow, true);
    const [result] = search({});
    const badge = mapAvailabilitySummary(result,s,ui);
    assert.deepEqual(badge, { kind:"unconfirmed", label:ui.t(message), hours:"" });
    assert.ok(facilityCard(result,ui,new Map(),new Set(),{ compact:false, popular:false }).includes(ui.t(message)));
    assert.ok(facilityDetail(f,[f],"hours",ui,undefined,false,undefined,undefined,"/").includes(ui.t(message)));
    assert.equal(availability(f,fixNow,true).kind,"unconfirmed");
    assert.deepEqual(search({open:true}),[]);
    assert.deepEqual(search({plan:{date:"2026-12-11",minute:600}}),[]);
  }

  const f=gatedVenue({swimGroups:[]});
  Object.assign(f.sections[0],{nonPublicAccess:"privateHire",reservationOnly:true});
  f.sections.push({...f.sections[0],id:"other",name:"Public pool",nonPublicAccess:undefined,reservationOnly:false});
  assert.equal(poolAccessSummary(f,f.sections,fixNow,true),undefined);
});

test("a dated public swim can be displayed without turning an unknown today into an opening", () => {
  const today="2026-12-11", tomorrow="2026-12-12";
  const f=gatedVenue({swimGroups:[swimGroup("Public Swim",[{start:600,end:900}])],exceptions:[
    {kind:"swim",from:today,to:today,unconfirmed:true},
    {kind:"swim",from:tomorrow,to:tomorrow,intervals:[{start:660,end:900}]},
  ]});
  const [s]=f.sections;
  const [result]=findFacilities([f],initialFilters(),"name",undefined,fixNow,true);
  assert.equal(result.status.kind,"unconfirmed");
  assert.deepEqual(poolAccessSummary(f,[s],fixNow,true),{kind:"publishedFutureSwim",date:tomorrow,start:660});
  assert.equal(poolAccessSummary(f,[s],fixNow,false),undefined);
  assert.match(mapAvailabilitySummary(result,s,viewContext("sv",fixNow)).label,/Nästa publicerade badtid:.*11:00/u);
  assert.deepEqual(findFacilities([f],{...initialFilters(),open:true},"name",undefined,fixNow,true),[]);
  const qualified=structuredClone(f);
  qualified.sections[0].exceptions[1].intervals[0].restricted=true;
  assert.equal(poolAccessSummary(qualified,qualified.sections,fixNow,true),undefined);
  const stale=structuredClone(f);
  stale.sections[0].hours[0].source={...stale.sections[0].hours[0].source,checkedAt:"2026-12-11T00:00:00Z"};
  assert.equal(poolAccessSummary(stale,stale.sections,fixNow,true),undefined);
  const noDate=structuredClone(f);
  noDate.sections[0].exceptions.pop();
  assert.equal(poolAccessSummary(noDate,noDate.sections,fixNow,true),undefined);
  for (const language of Object.keys(languages)) if (language!=="en") {
    for (const key of ["privateHire","schoolClubOnly","publishedFutureSwim"]) {
      assert.notEqual(translate(language,key,{day:"D",time:"11:00"}),translate("en",key,{day:"D",time:"11:00"}),language);
    }
  }
});

test("an inactive outdoor sibling does not hide a separately published indoor swim", () => {
  const today="2026-12-11", tomorrow="2026-12-12";
  const f=gatedVenue({swimGroups:[swimGroup("Public Swim",[{start:600,end:900}])],exceptions:[
    {kind:"swim",from:today,to:today,unconfirmed:true},
    {kind:"swim",from:tomorrow,to:tomorrow,intervals:[{start:660,end:900}]},
  ]});
  f.sections.push({...f.sections[0],id:"outside",name:"Outdoor pool",environment:"outdoor",
    closure:{from:today,to:"2027-01-01",text:"Closed for season",url:"https://example.com/spa/"}});
  assert.deepEqual(poolAccessSummary(f,f.sections,fixNow,true),{kind:"publishedFutureSwim",date:tomorrow,start:660});
  assert.equal(poolAccessSummary(f,[f.sections[1]],fixNow,true),undefined);
});
