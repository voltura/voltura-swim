import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { collectionHealth, marketClock } from "../scripts/collection-health.mjs";
import { history, storeRun } from "../scripts/collection-history.mjs";
import { proposeCursor, readCursor, resumeCursor } from "../scripts/refresh-cursor.mjs";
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
  assert.equal(registry.filter(row => row.sources.some(r => r.adapter === "finnishPoolFilters")).length, 393); // cycle-4 catalogue 531 facilities 2026-12-13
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
