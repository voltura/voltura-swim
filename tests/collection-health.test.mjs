import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { collectionHealth, marketClock } from "../scripts/collection-health.mjs";
import { history, storeRun } from "../scripts/collection-history.mjs";
import { proposeCursor, readCursor, resumeCursor } from "../scripts/refresh-cursor.mjs";
import { sectionAmenity, facilityAmenity } from "../src/model.ts";
import { marketCountLoader } from "../src/market-count-loader.ts";
import fixture from "./fixtures/booking-parity.json" with { type: "json" };

const now = new Date(fixture.now);
const sample = { facilities: [{ id: "fixture", name: "Test", sections: [fixture.section] }], generatedAt: fixture.now };
async function temporary(t) {
  const dir = await mkdtemp(join(tmpdir(), "swim-monitor-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test("booking stays distinct from walk-ins, and before and after use the same local clock", async () => {
  const prior = structuredClone(sample);
  prior.facilities[0].sections[0].hours = [];
  const report = await collectionHealth(sample, now, prior);
  assert.equal(report.registry[0].status, fixture.web);
  assert.deepEqual(report.summary.gained, ["fixture"]);
  const reverse = await collectionHealth(prior, now, sample);
  assert.deepEqual(reverse.summary.lost, ["fixture"]);
  assert.equal(reverse.registry[0].reason, "missing-programme");
  assert.equal(marketClock("fi", new Date("2026-12-11T22:30Z")).date, "2026-12-12");
  assert.equal(marketClock("is", new Date("2026-12-11T22:30Z")).date, "2026-12-11");
});

test("collector plans use actual Finnish filter routing without downloads or seed mutation", async () => {
  const c = JSON.parse(await readFile("public/pilots/fi/catalog.v1.json"));
  const before = structuredClone(c);
  const { registry } = await collectionHealth(c, now);
  const planned = registry.filter(row => row.sources.some(r => r.adapter === "finnishPoolFilters"));
  // BASE now has an exact legacy booking migration, so planning can
  // include its independently scoped filter source. The other three
  // historical identities must remain unwired. Panorama is a distinct
  // sauna: the former Savotta alias no longer admits that source.
  assert.equal(planned.length, 390);
  const laine = planned.find(row => row.section === "fi-lainesauna");
  assert.deepEqual(laine.sources.filter(r => r.adapter === "finnishPoolFilters"), [{
    field:"filters", adapter:"finnishPoolFilters", url:"https://www.lainesauna.fi/yleinen-sauna/",
    keys:["sauna","hotTub","cafe"],
  }]);
  const base = planned.find(row => row.section === "fi-base-eat-heat-kuusamo");
  assert.deepEqual(base.sources.filter(r => r.adapter === "finnishPoolFilters"), [{
    field:"filters", adapter:"finnishPoolFilters", url:"https://www.baseeatheat.fi/sauna-x-heat",
    keys:["sauna","cafe","relaxArea","babysim"],
  }]);
  for (const id of ["fi-kesan-sauna-oulu", "fi-lauteet-hameenlinna",
    "fi-solvallan-rantasaunat", "fi-panoraamasauna-kolari"]) {
    assert.ok(!planned.some(row => row.section === id), id);
  }
  assert.deepEqual(c, before);
});

test("private history deduplicates diagnostics per run and expires old rows", async t => {
  const path = join(await temporary(t), "history.sqlite");
  const report = await collectionHealth(sample, now);
  for (const days of [-35, -1, 0]) {
    report.summary.at = new Date(+now + days * 86400000).toISOString();
    storeRun(path, report, ["duplicate", "duplicate"]);
  }
  const saved = history(path);
  assert.equal(saved.runs.length, 2);
  assert.equal(saved.repeated[0].runs, 2);
  assert.equal(saved.registry[0].status, "booking");
});

test("cursor advances only after the matching snapshot becomes active and can be cleared or recovered", async t => {
  const path = join(await temporary(t), "cursor");
  const snapshot = { market: "fi", generatedAt: fixture.now, facilities: [] };
  assert.equal(resumeCursor("fi-start\n", snapshot, ""), "fi-start");
  await proposeCursor(path, snapshot, "old", "fi-start", "fi-next");
  assert.equal(await readCursor(path, snapshot, "old"), "fi-start");
  assert.equal(await readCursor(path, { ...snapshot, generatedAt: "different" }, "new"), undefined);
  assert.equal(await readCursor(path, { ...snapshot, cardThumbnails: [] }, "new"), "fi-next");
  await proposeCursor(path, snapshot, "new", "fi-next", undefined);
  assert.equal(await readCursor(path, snapshot, "new"), "fi-next");
  assert.equal(await readCursor(path, snapshot, "final"), undefined);
});

test("chooser deduplicates calls, limits concurrency and retries a throttled count on the next render", async () => {
  let clock = 0, active = 0, maximum = 0, calls = 0;
  const count = marketCountLoader(async market => {
    calls++;
    maximum = Math.max(maximum, ++active);
    await new Promise(resolve => setImmediate(resolve));
    active--;
    if (market === "fi" && !clock) throw Error("HTTP 429");
    return 42;
  }, () => clock);
  assert.deepEqual(await Promise.all(["fi","fi","se","dk","no"].map(count)), [undefined,undefined,42,42,42]);
  assert.equal(maximum, 2);
  assert.equal(calls, 4);
  assert.equal(await count("fi"), undefined);
  clock = 60_001;
  assert.equal(await count("fi"), 42);
  assert.equal(await count("se"), 42);
  assert.equal(calls, 5);
});

test("failed downloads are counted per run, redacted, and reset after recovery", async t => {
  const { fetchSourceResponse, sourceChecks } = await import("../scripts/source-response.mjs");
  const path = join(await temporary(t), "history.sqlite");
  const report = await collectionHealth(sample, now);
  const outcomes = new Map();
  const observe = ({ key, ...result }) => outcomes.set(key, { ...result, at: fixture.now });
  sourceChecks.subscribe(observe);
  t.after(() => sourceChecks.unsubscribe(observe));
  for (const status of [429, 503, 200]) {
    await fetchSourceResponse("https://example.org/hours?private=ignored#section", {}, async () => new Response("", { status }));
    storeRun(path, report, [], outcomes);
    const [download] = history(path).downloads;
    assert.equal(download.url, "https://example.org/hours");
    assert.equal(download.consecutive_failures, status === 429 ? 1 : status === 503 ? 2 : 0);
    assert.equal(download.last_ok, status === 200 ? fixture.now : null);
  }
});

test("a new unassigned swim programme remains visible in CI even with stale fixture times", async () => {
  const old = structuredClone(sample);
  old.facilities[0].sections[0].hours = [];
  const report = await collectionHealth(sample, new Date("2026-12-20T12:00Z"), old);
  assert.deepEqual(report.summary.newHoursWithoutRoute, [fixture.section.id]);
  assert.equal(report.queue[0].priority, 2);
  assert.equal(report.registry[0].evidence.hours.mode, "unclassified");
});

test("shared Danish programmes, closures and secondary sections have independent assignments", async () => {
  const c = JSON.parse(await readFile("public/pilots/dk/catalog.v1.json"));
  const { registry } = await collectionHealth(c, now);
  const section = id => registry.find(row => row.section === id);
  for (const id of ["dk-frederiksberg-svoemmehal-kurbad", "dk-flintholm-svoemmehal-kurbad",
    "dk-kai-vandkulturhuset-papiroeen-varmtvand", "dk-oebro-hallen-kurbad"]) {
    assert.equal(section(id).evidence.hours.mode, "scheduled", id);
  }
  assert.equal(section("dk-kai-vandkulturhuset-papiroeen-wellness").evidence.hours.mode, "unclassified");
  assert.equal(section("dk-bramming-svoemmehal").evidence.hours.mode, "manual");
  for (const id of ["dk-vestbad","dk-vestbad-friluftsbad"]) {
    const sources = section(id).sources;
    assert.ok(sources.some(r=>r.field==="hours" && r.url.endsWith("?side=14")));
    assert.ok(sources.some(r=>r.field==="status" && r.url.endsWith("?side=25")));
  }
});

test("status-only Swedish formats stay distinct from public family swimming and prices", async () => {
  const c = JSON.parse(await readFile("public/data/catalog.v1.json"));
  const { registry } = await collectionHealth(c, now);
  const section = id => registry.find(row => row.section === id);
  assert.equal(section("trampoolin-kungsholmstorg").evidence.hours.adapter, "trampoolin");
  assert.equal(section("nasakers-badhus").evidence.admission.adapter, "admission");
  const aquarena = section("solleftea-aquarena").sources;
  for (const [field,path] of [["admission","priser"],["facts","bad"],["venue","oppettider"]]) {
    assert.ok(aquarena.some(r => r.field === field && r.url.endsWith("/solleftea-aquarena/"+path)));
  }
  assert.ok(registry.some(row => row.sources.some(r => r.adapter === "seasonNotice") &&
    row.evidence.status.mode === "scheduled" && row.evidence.hours.mode !== "scheduled"));
});

test("receipts describe committed database runs, recoveries and matched public paths without raw diagnostics", async t => {
  const { receiptPrefix, parseReceipts, matchReceipts } = await import("../scripts/collection-receipts.mjs");
  const path = join(await temporary(t), "history.sqlite");
  const report = await collectionHealth(sample, now);
  const url = "https://example.org/hours";
  const checks = new Map([[url, { status: 503, ok: false, at: fixture.now }]]);
  report.registry[0].sources.push({ field: "hours", adapter: "fixture", url });
  const first = storeRun(path, report, ["private message"], checks);
  const second = storeRun(path, report, [], checks);
  assert.equal(first.failed, 1);
  assert.equal(second.run, 2);
  assert.equal(second.held[0][2], 2);
  const line = receiptPrefix + JSON.stringify(second);
  assert.ok(!line.includes(url) && !line.includes("private message"));
  const rows = parseReceipts(["invalid", receiptPrefix + "{}", line, line].join("\n"));
  const { journalReceipts, pathId } = await import("../scripts/collection-receipts.mjs");
  const journal = (message, id="a") => JSON.stringify({_SYSTEMD_INVOCATION_ID:id.repeat(32),MESSAGE:message});
  const diagnostics = journalReceipts([journal(line),journal("Venue · https://example.org/hours?private=yes · Christmas changed"),
    journal("Source refresh: https://example.org/bad: redirect loop"),journal("Venue · https://example.org/other · timeout","b")].join("\n"));
  assert.deepEqual(diagnostics[0].issues,[[pathId(url),"notice"],[pathId("https://example.org/bad"),"redirect"]]);
  assert.ok(!JSON.stringify(diagnostics).includes("private"));
  assert.equal(rows.length, 1);
  matchReceipts(report, rows);
  assert.equal(report.summary.matchedRun, 2);
  assert.equal(report.queue[0].download.streak, 2);
  checks.set(url, { status: 200, ok: true, at: fixture.now });
  const third = storeRun(path, report, [], checks);
  assert.equal(third.recovered, 1);
  assert.deepEqual(third.held, []);
});

test("maintenance window uses the final programme or an earlier source review", async () => {
  const { reviewWindow } = await import("../scripts/collection-health.mjs");
  const check = (dates,reviewBy) => reviewWindow(dates.map(validTo=>({kind:"swim",validTo})), {reviewBy}, "2026-12-11");
  assert.equal(check(["2026-12-12","2027-01-11"]),undefined);
  assert.equal(check(["2026-12-12",undefined]),undefined);
  assert.equal(check(["2026-12-10"]),undefined);
  assert.equal(check(["2027-01-10"]).date,"2027-01-10");
  assert.deepEqual(check(["2027-05-01"],"2027-01-02"),{date:"2027-01-02",reason:"Source review"});
});

test("coverage uses current facility programmes only when they identify a single section", async () => {
  const cat = structuredClone(sample);
  const f = cat.facilities[0];
  const evidence = {url:"https://example.org/baby", checkedAt:fixture.now, validTo:"2026-12-11"};
  f.babysim = evidence;
  f.classes = {date:"2026-12-11", sessions:[{name:"Aqua",start:780,end:810}],source:{url:"https://example.org/classes",checkedAt:fixture.now}};
  const report = await collectionHealth(cat, now);
  const record = report.registry[0].evidence;
  assert.equal(record.babysim.url, evidence.url);
  assert.equal(record.babysim.checkedAt, fixture.now);
  assert.equal(record.classes.url, f.classes.source.url);
  for (const key of ["babysim","classes"]) {
    assert.equal(record[key].available, true);
    assert.equal(report.summary.filters[key].yes, 1);
    assert.ok(!report.queue.some(t => t.field === key));
    assert.equal((await collectionHealth(cat, new Date("2026-12-12T00:01Z"))).summary.filters[key].unknown, 1);
  }
  f.sections.push({...structuredClone(f.sections[0]),id:"other"});
  const multi = await collectionHealth(cat, now);
  for (const key of ["babysim","classes"]) assert.equal(multi.summary.filters[key].unknown, 2);
});

test("filter evidence and change counts agree on derived answers, including a diving tower pool", async () => {
  const cat = structuredClone(sample);
  const f = cat.facilities[0], s = f.sections[0];
  f.babysim = {url:"https://example.org/baby",checkedAt:fixture.now};
  s.pools.push({name:"Hopptornsbassängen"});
  s.sources.facts = {url:"https://example.org/pools",checkedAt:fixture.now};
  s.amenities.sauna = { available:true };
  s.notices.push({text:"Temporary closure",from:"2026-12-11",to:"2026-12-11",unavailableAmenities:["sauna"]});
  const same = await collectionHealth(cat, now, cat);
  assert.equal(same.registry[0].evidence.divingTower.url, s.sources.facts.url);
  assert.equal(same.summary.filters.sauna.yes, 1);
  const added = await collectionHealth(cat, now, sample);
  const removed = await collectionHealth(sample, now, cat);
  for (const key of ["divingTower","babysim"]) {
    assert.equal(same.summary.filters[key].yes, 1);
    assert.equal(same.summary.filters[key].gained, 0);
    assert.equal(added.summary.filters[key].gained, 1);
    assert.equal(removed.summary.filters[key].lost, 1);
  }
  s.amenities.divingTower = {available:false};
  assert.equal((await collectionHealth(cat, now)).summary.filters.divingTower.no, 1);
});

test("spa and accessibility coverage keep their actual sources without borrowing a timestamp", async () => {
  const cat = structuredClone(sample), s = cat.facilities[0].sections[0];
  s.spaSource = "https://example.org/spa";
  s.amenities.accessible = { available:true };
  s.sources.accessibility = { url:"https://example.org/access", checkedAt:fixture.now };
  s.sources.amenities = { url:"https://example.org/amenities", checkedAt:fixture.now };
  const entry = (await collectionHealth(cat, now)).registry[0].evidence;
  assert.equal(entry.spa.url,s.spaSource);
  assert.equal(entry.spa.checkedAt, undefined);
  assert.equal(entry.accessible.url,s.sources.accessibility.url);
  assert.equal(entry.accessible.checkedAt,fixture.now);
});

test("admission evidence distinguishes stored prices from ones visible to visitors", async () => {
  const draft = structuredClone(sample);
  const section = draft.facilities[0].sections[0];
  const offer = (path, age) => ({ url: "https://example.org/" + path,
    title: "Day ticket", prices: ["Adult 10 €"], terms: [], checkedAt: new Date(+now - age).toISOString() });
  const day = 86_400_000;
  section.admission = [offer("stale", day + 1), offer("future", -1)];
  const stale = await collectionHealth(draft, now);
  const admission = stale.registry[0].evidence.admission;
  assert.equal(admission.known, true);
  assert.equal(admission.visible, false);
  assert.deepEqual(stale.queue.filter(q => q.field === "admission").map(q => [q.action,q.url]),
    [["stale-evidence","https://example.org/stale"]]);
  section.admission.push(offer("valid", day));
  const recent = await collectionHealth(draft, now);
  assert.equal(recent.registry[0].evidence.admission.visible, true);
  assert.equal(recent.registry[0].evidence.admission.url, "https://example.org/valid");
  assert.equal(recent.queue.some(q => q.field === "admission"), false);
  section.admission = [{ ...offer("conditions", 0), prices: [], terms: ["Call to book"] }];
  const terms = await collectionHealth(draft, now);
  assert.deepEqual(terms.queue.filter(q => q.field === "admission").map(q => q.action), ["research"]);
});

test("dated section activities expire after the last local day, even for cached catalogues", async () => {
  const cat = structuredClone(sample);
  const f = cat.facilities[0], s = f.sections[0];
  const source = {url:"https://example.org/courses",checkedAt:fixture.now};
  s.amenities.babysim = {available:true,source,validTo:"2026-12-11"};
  assert.equal(facilityAmenity(f,"babysim","2026-12-11").available, true);
  assert.equal(sectionAmenity(s,"babysim","2026-12-12").available, null);
  assert.equal(facilityAmenity(f,"babysim","2026-12-12").available, null);
  assert.equal((await collectionHealth(cat,new Date("2026-12-11T22:59Z"))).summary.filters.babysim.yes, 1);
  assert.equal((await collectionHealth(cat,new Date("2026-12-11T23:00Z"))).summary.filters.babysim.unknown, 1);
});

test("Swedish dedicated booking and fixed-edition collectors are routed without inventing walk-in hours",async()=>{
 const seed=JSON.parse(await readFile("public/data/catalog.v1.json"));
 const facilities=structuredClone(seed.facilities.filter(f=>["copperhill-level-spa","hotell-ostersund-cloud-spa","varbergs-kallbadhus"].includes(f.id)));
 const t="2026-12-31T12:00:00Z";
 if(!facilities.some(f=>f.id==="varbergs-kallbadhus")){
   const fixture=structuredClone(facilities[0]);
   fixture.id="varbergs-kallbadhus";fixture.name="Kallbadhuset i Varberg";
   fixture.sections=[{...fixture.sections[0],id:fixture.id,hours:[],sources:{...fixture.sections[0].sources,
     hours:{url:"https://www.framtidsfonster.se/wp-content/uploads/2026/06/Kallbadhuset-i-Varberg.pdf",checkedAt:t}}}];
   facilities.push(fixture);
 }
 const copper=facilities.find(f=>f.id==="copperhill-level-spa").sections[0];
 const uri="https://copperhill.try.be/offerings/categories/68edf6f40912bba08b034b28/spa-entrance";
 copper.hours=[{label:"Scoped adult offer",kind:"swim",facilityOnly:true,week:[null,null,null,[{start:780,end:900,restricted:true,publicBookable:true}],null,null,null],
  source:{url:uri,checkedAt:t},validFrom:"2026-12-31",validTo:"2026-12-31",notes:[]}];
 copper.sources.hours.checkedAt="";
 const {registry,queue}=await collectionHealth({...seed,facilities},new Date(t));
 const get=id=>registry.find(row=>row.section===id);
 assert.equal(get("copperhill-level-spa").status,"unconfirmed");
 assert.equal(get("copperhill-level-spa").reason,"review-access-and-exceptions");
 assert.equal(get("copperhill-level-spa").evidence.hours.url,uri);
 assert.equal(get("copperhill-level-spa").evidence.hours.mode,"scheduled");
 assert.equal(get("hotell-ostersund-cloud-spa").evidence.hours.adapter,"cloudSpaDatedSessions");
 assert.ok(get("varbergs-kallbadhus").sources.some(r=>r.field==="hours"&&r.adapter==="varbergColdBathEdition"));
 assert.ok(get("varbergs-kallbadhus").sources.some(r=>r.field==="status"&&r.adapter==="varbergColdBathEdition"));
 assert.equal(queue.find(q=>q.section==="copperhill-level-spa"&&q.field==="hours").priority,3);
 assert.equal(copper.sources.hours.checkedAt,"");
});
