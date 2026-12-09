import assert from "node:assert/strict";
import test from "node:test";
import {
  assertNordicCoverage, fetchNordicSource, nordicFailureSummary,
  refreshNordicBatch, tryNordicSource,
} from "../scripts/nordic-source-resilience.mjs";
import { parseTromsobadetPool, parseJessheimbadetPool } from "../scripts/norwegian-municipal-pool-hours.mjs";

const tromsoHtml = `<main><h2>Ordinære åpningstider</h2>
<table><thead><tr><th>Dag</th><th>Tromsøbadet</th><th>Puls treningssenter</th></tr></thead><tbody>
<tr><td>Mandag–torsdag</td><td>06:15–21:00</td><td>06:15–22:00</td></tr>
<tr><td>Fredag</td><td>06:15–21:00</td><td>06:15–21:00</td></tr>
<tr><td>Lørdag</td><td>09:00–18:00</td><td>09:00–20:00</td></tr>
<tr><td>Søndag</td><td>09:00–18:00</td><td>09:00–21:00</td></tr>
</tbody></table></main>`;
const jessheimHtml = `<main><h2>Jessheimbadet</h2><p>Mandag - onsdag 06.00–20.30<br>Torsdag 10.00–21.30<br>Fredag 06.00–20.30<br>Lørdag - søndag 09.00–16.30</p></main>`;
const stamp = new Date("2026-12-08T17:00:00Z");

// Minimal fetch Response stub: ok/status/headers/text().
const response = ({ ok = true, status = 200, text = "", retryAfter } = {}) => ({
  ok,
  status,
  headers: { get: name => (name.toLowerCase() === "retry-after" ? retryAfter ?? null : null) },
  text: async () => text,
});

test("tryNordicSource returns the value on success and undefined plus a log entry on failure", async () => {
  const failures = new Map();
  const logs = [];
  assert.equal(await tryNordicSource("Tromsøbadet · https://example.test/tromso", async () => 42, failures, message => logs.push(message)), 42);
  assert.equal(failures.size, 0);
  assert.equal(await tryNordicSource("Jessheimbadet · https://example.test/jessheim", async () => { throw new Error("boom"); }, failures, message => logs.push(message)), undefined);
  assert.equal(failures.size, 1);
  assert.equal(failures.get("Jessheimbadet · https://example.test/jessheim").reason, "boom");
  assert.match(logs[0], /^Jessheimbadet · https:\/\/example\.test\/jessheim · boom · \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u);
});

test("fetchNordicSource returns text on the first success and throws the HTTP error when the status is not retryable", async () => {
  const calls = [];
  const fetchImpl = async url => { calls.push(url); return response({ text: tromsoHtml }); };
  assert.equal(await fetchNordicSource("https://example.test/tromso", { fetchImpl, sleepImpl: async () => {} }), tromsoHtml);
  assert.deepEqual(calls, ["https://example.test/tromso"]);
  const failing = async () => response({ ok: false, status: 404 });
  await assert.rejects(() => fetchNordicSource("https://example.test/missing", { fetchImpl: failing, sleepImpl: async () => {} }), /HTTP 404/u);
});

test("fetchNordicSource retries a 429 then succeeds, honouring Retry-After", async () => {
  const delays = [];
  let attempts = 0;
  const fetchImpl = async () => {
    attempts += 1;
    if (attempts < 3) return response({ ok: false, status: 429, retryAfter: "2" });
    return response({ text: jessheimHtml });
  };
  const text = await fetchNordicSource("https://example.test/jessheim", {
    fetchImpl,
    sleepImpl: async ms => { delays.push(ms); },
  });
  assert.equal(text, jessheimHtml);
  assert.equal(attempts, 3);
  // Retry-After: 2 s beats the 429 base backoff, capped at 15 s.
  assert.deepEqual(delays, [2000, 2000]);
});

test("fetchNordicSource retries transient network errors and gives up after three attempts", async () => {
  let attempts = 0;
  const fetchImpl = async () => {
    attempts += 1;
    const error = new Error("connect ECONNRESET");
    error.cause = { code: "ECONNRESET" };
    throw error;
  };
  await assert.rejects(() => fetchNordicSource("https://example.test/down", { fetchImpl, sleepImpl: async () => {} }), /ECONNRESET/u);
  assert.equal(attempts, 3);
  // A 429 that never recovers also stops after three attempts.
  let rateAttempts = 0;
  const rateLimited = async () => {
    rateAttempts += 1;
    return response({ ok: false, status: 429 });
  };
  await assert.rejects(() => fetchNordicSource("https://example.test/ratelimited", { fetchImpl: rateLimited, sleepImpl: async () => {} }), /HTTP 429/u);
  assert.equal(rateAttempts, 3);
});

test("refreshNordicBatch: one venue's fetch failure does not stop the other venues", async () => {
  const logs = [];
  const fetchImpl = async url => {
    if (url.includes("jessheim")) throw new Error("fetch failed");
    return response({ text: tromsoHtml });
  };
  const priorJessheim = {
    id: "no-jessheimbadet",
    hours: [{ label: "old", kind: "swim", week: [], validFrom: "2026-12-01", validTo: "2026-12-07", source: { url: "https://example.test/jessheim", checkedAt: "2026-12-01T10:00:00Z" }, notes: [] }],
    exceptions: [],
    sources: { hours: { url: "https://example.test/jessheim", checkedAt: "2026-12-01T10:00:00Z" } },
  };
  const { results, failures } = await refreshNordicBatch([
    { id: "no-tromsobadet", name: "Tromsøbadet", url: "https://example.test/tromso", parse: parseTromsobadetPool, prior: undefined },
    { id: "no-jessheimbadet", name: "Jessheimbadet", url: "https://example.test/jessheim", parse: parseJessheimbadetPool, prior: priorJessheim },
  ], { fetchImpl, report: message => logs.push(message), now: stamp });
  assert.equal(results.length, 2);
  assert.equal(results[0].refreshed, true);
  assert.equal(results[0].section.hours[0].week[0][0].start, 375);
  assert.equal(results[0].section.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  // The failed venue keeps its prior section verbatim, old checkedAt untouched.
  assert.equal(results[1].refreshed, false);
  assert.equal(results[1].section, priorJessheim);
  assert.equal(results[1].section.sources.hours.checkedAt, "2026-12-01T10:00:00Z");
  assert.equal(failures.size, 1);
  assert.ok(failures.has("Jessheimbadet · https://example.test/jessheim"));
  assert.equal(logs.length, 1);
  assert.match(logs[0], /Jessheimbadet · https:\/\/example\.test\/jessheim · fetch failed · /u);
});

test("refreshNordicBatch: a parser throw keeps the prior section and a venue with no prior gets null, not invented hours", async () => {
  const fetchImpl = async () => response({ text: "<main><h2>Tromsøbadet</h2><p>Mandag 06.15–21.00</p></main>" });
  const prior = {
    id: "no-tromsobadet",
    hours: [{ label: "old", kind: "swim", week: [[{ start: 375, end: 1260 }]], validFrom: "2026-12-01", validTo: "2026-12-07", source: { url: "https://example.test/tromso", checkedAt: "2026-12-01T10:00:00Z" }, notes: [] }],
    exceptions: [],
    sources: { hours: { url: "https://example.test/tromso", checkedAt: "2026-12-01T10:00:00Z" } },
  };
  const { results } = await refreshNordicBatch([
    { id: "no-tromsobadet", name: "Tromsøbadet", url: "https://example.test/tromso", parse: parseTromsobadetPool, prior },
    { id: "no-jessheimbadet", name: "Jessheimbadet", url: "https://example.test/jessheim", parse: parseJessheimbadetPool, prior: undefined },
  ], { fetchImpl, report: () => {}, now: stamp });
  // Both fixtures are incomplete weeks, so both parsers throw; both priors stand.
  assert.equal(results[0].section, prior);
  assert.equal(results[1].section, null);
  assert.equal(results[1].refreshed, false);
});

test("assertNordicCoverage refuses to publish below 75% with failures, and passes otherwise", () => {
  assert.throws(() => assertNordicCoverage(7, 3, 10), /refusing to publish/u);
  assert.throws(() => assertNordicCoverage(0, 1, 4), /refusing to publish/u);
  assert.doesNotThrow(() => assertNordicCoverage(8, 2, 10));
  assert.doesNotThrow(() => assertNordicCoverage(1, 0, 10));
  assert.doesNotThrow(() => assertNordicCoverage(0, 0, 0));
});

test("nordicFailureSummary counts failures for the run report", () => {
  assert.equal(nordicFailureSummary(new Map()), "Nordic refresh: no source failures.");
  const failures = new Map([["Tromsøbadet · https://example.test/tromso", { reason: "HTTP 500", at: "2026-12-08T17:00:00.000Z" }]]);
  assert.match(nordicFailureSummary(failures), /Nordic refresh: 1 source failure\(s\):\n- Tromsøbadet · https:\/\/example\.test\/tromso: HTTP 500 \(2026-12-08T17:00:00\.000Z\)/u);
});

test("tryNordicSource also accepts the Danish options-object shape { report, failures }", async () => {
  const reports = [];
  const failures = new Map();
  assert.equal(await tryNordicSource("venue · https://example.test/a", async () => "ok", { report: msg => reports.push(msg), failures }), "ok");
  assert.equal(reports.length, 0);
  assert.equal(failures.size, 0);
  assert.equal(await tryNordicSource("venue · https://example.test/b", async () => { throw new Error("boom"); }, { report: msg => reports.push(msg), failures }), undefined);
  assert.equal(reports.length, 1);
  assert.match(reports[0], /venue · https:\/\/example\.test\/b · boom · \d{4}-\d{2}-\d{2}T/u);
  assert.equal(failures.get("venue · https://example.test/b").reason, "boom");
});

test("fetchNordicSource accepts the Danish option spellings sleep and maxDelayMs", async () => {
  const delays = [];
  let attempts = 0;
  const fetchImpl = async () => {
    attempts += 1;
    if (attempts < 2) return response({ ok: false, status: 429, retryAfter: "2" });
    return response({ text: jessheimHtml });
  };
  const text = await fetchNordicSource("https://example.test/jessheim", {
    fetchImpl,
    maxDelayMs: 15000,
    sleep: async ms => { delays.push(ms); },
  });
  assert.equal(text, jessheimHtml);
  assert.equal(attempts, 2);
  assert.deepEqual(delays, [2000]);
});
