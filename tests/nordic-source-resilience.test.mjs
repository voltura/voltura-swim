import assert from "node:assert/strict";
import test from "node:test";
import {
  nordicStaleMs, isFreshNordicHours,
  nordicSourceFailures, resetNordicSourceFailures, nordicFailureCount,
  tryNordicSource, fetchNordicSource, assertNordicCoverage,
} from "../scripts/nordic-source-resilience.mjs";
import { refreshFinnishBatch2Pool, refreshFinnishBatch2 } from "../scripts/finnish-pool-hours-2.mjs";

// Fixture: the Valkeakoski page lines captured 2026-12-08 (same text as the
// U–Ö parser test). Used here as the one venue whose fetch succeeds while
// its batch neighbour fails.
const valkeakoskiHtml = `<main>
<p>Uimahallissa tehdään huoltotöitä joka kuukauden 1. maanantai. Uimahalli on suljettuna huoltopäivinä klo 8-12 välisen ajan.</p>
<p>Avoinna elokuun toisesta maanantaista – 15.6. saakka. Kesäkuun viikonloput suljettu.</p><ul>
<li>ma, ke, pe klo 8 – 20.30 Yleisövuoro</li><li>ti, to klo 6 – 20.30 Yleisövuoro</li>
<li>la klo 12 – 17 Yleisövuoro</li><li>su klo 9 – 17 Yleisövuoro.</li></ul>
<p>Lippukassa suljetaan 1 h ennen yleisövuoron päättymistä. Altailta on poistuttava 15 min ennen vuoron päättymistä.</p>
<p>Uimahalli on suljettu uudenvuodenpäivänä, loppiaisena, pitkäperjantaina, I ja II pääsiäispäivinä, vapunpäivänä, äitienpäivänä, helatorstaina, pyhäinpäivänä, itsenäisyyspäivänä, jouluaattona, joulupäivänä ja tapaninpäivänä sekä kesäkuun lauantait ja sunnuntait. Vappuaaton, jouluaatonaaton sekä uudenvuodenaaton ollessa arkena halli suljetaan klo 18. Viikonloppuisin ja muiden pyhäpäivien aattoina halli on avoinna normaalien aikataulujen mukaisesti.</p></main>`;

const ok = body => ({ ok: true, status: 200, text: async () => body, headers: { get: () => null } });
const fail = (status, retryAfter = null) => ({
  ok: false, status, text: async () => "", headers: { get: () => retryAfter },
});

test("tryNordicSource passes success through and on failure logs venue · url · error · time, records the failure and returns undefined", async () => {
  resetNordicSourceFailures();
  assert.equal(await tryNordicSource("Test Venue", "https://example.test/x", async () => 42), 42);
  const reports = [];
  assert.equal(await tryNordicSource("Test Venue", "https://example.test/x", async () => {
    throw new Error("boom");
  }, message => reports.push(message)), undefined);
  assert.equal(reports.length, 1);
  assert.match(reports[0], /^Source refresh: Test Venue · https:\/\/example\.test\/x · boom · \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u);
  assert.equal(nordicSourceFailures.get("https://example.test/x"), "boom");
  assert.equal(nordicFailureCount(), 1);
  resetNordicSourceFailures();
});

test("fetchNordicSource retries 429 honouring Retry-After, then succeeds", async () => {
  const calls = [];
  const delays = [];
  const responses = [fail(429, "0"), ok("<p>ok</p>")];
  const body = await fetchNordicSource("https://example.test/429", {
    fetchImpl: async url => { calls.push(url); return responses.shift(); },
    sleepImpl: async ms => { delays.push(ms); },
  });
  assert.equal(body, "<p>ok</p>");
  assert.equal(calls.length, 2);
  assert.deepEqual(delays, [0]);
});

test("fetchNordicSource retries 500 twice with Sweden backoff, then succeeds", async () => {
  const calls = [];
  const delays = [];
  const responses = [fail(500), fail(500), ok("done")];
  const body = await fetchNordicSource("https://example.test/500", {
    fetchImpl: async () => { calls.push(1); return responses.shift(); },
    sleepImpl: async ms => { delays.push(ms); },
  });
  assert.equal(body, "done");
  assert.equal(calls.length, 3);
  assert.deepEqual(delays, [500, 1000]);
});

test("fetchNordicSource throws after three attempts on persistent 503, and immediately on 404", async () => {
  let calls = 0;
  await assert.rejects(fetchNordicSource("https://example.test/503", {
    fetchImpl: async () => { calls += 1; return fail(503); },
    sleepImpl: async () => {},
  }), /HTTP 503/u);
  assert.equal(calls, 3);
  calls = 0;
  await assert.rejects(fetchNordicSource("https://example.test/404", {
    fetchImpl: async () => { calls += 1; return fail(404); },
    sleepImpl: async () => {},
  }), /HTTP 404/u);
  assert.equal(calls, 1);
});

test("fetchNordicSource retries a transient ECONNRESET, then succeeds, and does not retry a plain error", async () => {
  const delays = [];
  let calls = 0;
  const reset = new Error("read ECONNRESET");
  reset.cause = { code: "ECONNRESET" };
  const body = await fetchNordicSource("https://example.test/reset", {
    fetchImpl: async () => { calls += 1; if (calls === 1) throw reset; return ok("recovered"); },
    sleepImpl: async ms => { delays.push(ms); },
  });
  assert.equal(body, "recovered");
  assert.deepEqual(delays, [500]);
  calls = 0;
  await assert.rejects(fetchNordicSource("https://example.test/plain", {
    fetchImpl: async () => { calls += 1; throw new TypeError("fetch failed"); },
    sleepImpl: async () => {},
  }), /fetch failed/u);
  assert.equal(calls, 1);
});

test("isFreshNordicHours trusts checkedAt within 3h with a 5 min skew allowance, and nothing else", () => {
  const now = new Date("2026-12-08T12:00:00Z");
  assert.equal(isFreshNordicHours({ checkedAt: "2026-12-08T11:00:00Z" }, now), true);
  assert.equal(isFreshNordicHours({ checkedAt: "2026-12-08T09:00:00Z" }, now), true);
  assert.equal(isFreshNordicHours({ checkedAt: "2026-12-08T08:59:59Z" }, now), false);
  assert.equal(isFreshNordicHours({ checkedAt: "2026-12-08T12:04:00Z" }, now), true);
  assert.equal(isFreshNordicHours({ checkedAt: "2026-12-08T12:06:00Z" }, now), false);
  assert.equal(isFreshNordicHours({}, now), false);
  assert.equal(isFreshNordicHours(null, now), false);
  assert.equal(nordicStaleMs, 3 * 60 * 60 * 1000);
});

test("assertNordicCoverage refuses to publish only when a failure exists and fresh coverage is below 75% of baseline", () => {
  assert.throws(() => assertNordicCoverage(7, 1, 10), /only 7 venues/u);
  assert.throws(() => assertNordicCoverage(0, 2, 10), /not written/u);
  assert.doesNotThrow(() => assertNordicCoverage(8, 1, 10));
  assert.doesNotThrow(() => assertNordicCoverage(75, 3, 100));
  assert.doesNotThrow(() => assertNordicCoverage(0, 0, 10));
});

test("a venue whose fetch throws keeps its prior section verbatim with the old checkedAt", async () => {
  resetNordicSourceFailures();
  const prior = {
    hours: [{ kind: "swim", week: [[{ start: 360, end: 1230 }]] }],
    exceptions: [],
    source: { url: "https://www.tuusula.fi/uimahalli", checkedAt: "2026-12-08T10:00:00Z" },
  };
  const result = await refreshFinnishBatch2Pool({
    id: "fi-tuusulan-uimahalli",
    prior,
    checkedAt: "2026-12-08T12:00:00Z",
    fetchText: async () => { throw new Error("connection refused"); },
  });
  assert.equal(result, prior);
  assert.equal(result.source.checkedAt, "2026-12-08T10:00:00Z");
  assert.equal(nordicFailureCount(), 1);
  resetNordicSourceFailures();
});

test("one venue's fetch failure does not stop the batch, and the good venue is refreshed with the new checkedAt", async () => {
  resetNordicSourceFailures();
  const tuusulaPrior = {
    hours: [{ kind: "swim", week: [[{ start: 360, end: 1230 }]] }],
    exceptions: [],
    source: { url: "https://www.tuusula.fi/uimahalli", checkedAt: "2026-12-08T10:00:00Z" },
  };
  const valkeakoskiPrior = {
    hours: [{ kind: "swim", week: [[{ start: 0, end: 1 }]] }],
    exceptions: [],
    source: { url: "https://www.valkeakoski.fi/uimahalli", checkedAt: "2026-12-08T10:00:00Z" },
  };
  const { results, refreshed, failed } = await refreshFinnishBatch2({
    ids: ["fi-tuusulan-uimahalli", "fi-valkeakosken-uimahalli"],
    priorsById: new Map([
      ["fi-tuusulan-uimahalli", tuusulaPrior],
      ["fi-valkeakosken-uimahalli", valkeakoskiPrior],
    ]),
    checkedAt: "2026-12-08T12:00:00Z",
    fetchText: async url => {
      if (url.includes("tuusula")) throw new Error("connection refused");
      return valkeakoskiHtml;
    },
  });
  assert.equal(results.get("fi-tuusulan-uimahalli"), tuusulaPrior);
  const fresh = results.get("fi-valkeakosken-uimahalli");
  assert.notEqual(fresh, valkeakoskiPrior);
  assert.equal(fresh.source.checkedAt, "2026-12-08T12:00:00Z");
  assert.deepEqual(fresh.hours[0].week[1], [{ start: 360, end: 1215 }]);
  assert.equal(refreshed, 1);
  assert.equal(failed, 1);
  resetNordicSourceFailures();
});
