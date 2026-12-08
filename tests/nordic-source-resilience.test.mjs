import assert from "node:assert/strict";
import test from "node:test";
import {
  assertNordicCoverage, COVERAGE_FRACTION, fetchNordicSource,
  refreshNordicVenues, retryAfterMs, tryNordicSource,
} from "../scripts/nordic-source-resilience.mjs";

const htmlResponse = (text, { status = 200, retryAfter = null } = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: name => name.toLowerCase() === "retry-after" ? retryAfter : null },
  text: async () => text,
});

test("retryAfterMs parses seconds, HTTP dates and garbage", () => {
  assert.equal(retryAfterMs("2"), 2000);
  assert.equal(retryAfterMs("0"), 0);
  assert.equal(retryAfterMs(null), null);
  assert.equal(retryAfterMs("not a date"), null);
  const future = retryAfterMs(new Date(Date.now() + 5000).toUTCString());
  assert.ok(future > 3000 && future <= 5000);
});

test("fetchNordicSource returns text on first success", async () => {
  let calls = 0;
  const text = await fetchNordicSource("https://example.is/", {
    fetchImpl: async () => { calls++; return htmlResponse("<p>ok</p>"); },
    sleepImpl: async () => {},
  });
  assert.equal(text, "<p>ok</p>");
  assert.equal(calls, 1);
});

test("fetchNordicSource retries 429 then succeeds", async () => {
  const calls = [];
  const text = await fetchNordicSource("https://example.is/", {
    fetchImpl: async () => {
      calls.push(Date.now());
      return calls.length === 1
        ? htmlResponse("rate limited", { status: 429, retryAfter: "0" })
        : htmlResponse("<p>ok</p>");
    },
    sleepImpl: async () => {},
  });
  assert.equal(text, "<p>ok</p>");
  assert.equal(calls.length, 2);
});

test("fetchNordicSource retries a transient network error then succeeds", async () => {
  let calls = 0;
  const text = await fetchNordicSource("https://example.is/", {
    fetchImpl: async () => {
      calls++;
      if (calls === 1) { const error = new Error("socket hang up"); error.cause = { code: "ECONNRESET" }; throw error; }
      return htmlResponse("<p>ok</p>");
    },
    sleepImpl: async () => {},
  });
  assert.equal(text, "<p>ok</p>");
  assert.equal(calls, 2);
});

test("fetchNordicSource does not retry 404 or a non-transient error", async () => {
  let calls = 0;
  await assert.rejects(fetchNordicSource("https://example.is/missing", {
    fetchImpl: async () => { calls++; return htmlResponse("nope", { status: 404 }); },
    sleepImpl: async () => {},
  }), /HTTP 404/);
  assert.equal(calls, 1);
  calls = 0;
  await assert.rejects(fetchNordicSource("https://example.is/", {
    fetchImpl: async () => { calls++; throw new Error("bad url"); },
    sleepImpl: async () => {},
  }), /bad url/);
  assert.equal(calls, 1);
});

test("fetchNordicSource gives up after 3 attempts on 503", async () => {
  let calls = 0;
  await assert.rejects(fetchNordicSource("https://example.is/", {
    fetchImpl: async () => { calls++; return htmlResponse("down", { status: 503 }); },
    sleepImpl: async () => {},
  }), /HTTP 503/);
  assert.equal(calls, 3);
});

test("tryNordicSource logs venue, error and time, and returns undefined", async () => {
  const logs = [];
  const result = await tryNordicSource("slug · https://example.is/", async () => { throw new Error("boom"); }, message => logs.push(message));
  assert.equal(result, undefined);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /^slug · https:\/\/example\.is\/ · boom · \d{4}-\d{2}-\d{2}T/);
});

test("assertNordicCoverage refuses to publish below 75% with failures", () => {
  assert.equal(COVERAGE_FRACTION, 0.75);
  assert.throws(() => assertNordicCoverage(7, 1, 10), /only 7 venues/);
  assert.doesNotThrow(() => assertNordicCoverage(8, 1, 10));
  assert.doesNotThrow(() => assertNordicCoverage(0, 0, 10));
});

const venue = (slug, parse) => ({ slug, url: `https://example.is/${slug}`, parse });
const okParse = html => ({ hours: [{ label: "parsed", kind: "swim", week: [], validFrom: "2026-12-08", validTo: "2027-01-31", source: null, notes: [] }], exceptions: [] });

test("refreshNordicVenues: a fetch throw in one venue must not stop the others", async () => {
  const logs = [];
  const venues = [
    venue("a", okParse),
    venue("b", okParse),
    venue("c", okParse),
  ];
  const result = await refreshNordicVenues(venues, {
    download: async url => {
      if (url.endsWith("/b")) throw new Error("HTTP 500 for https://example.is/b");
      return "<p>ok</p>";
    },
    report: message => logs.push(message),
    now: new Date("2026-12-08T10:00:00Z"),
    baseline: 2,
    enforceCoverage: false,
  });
  assert.equal(result.refreshed, 2);
  assert.equal(result.failed, 1);
  assert.ok(result.sections.has("a") && result.sections.has("c"));
  assert.ok(!result.sections.has("b"));
  assert.equal(logs.length, 1);
  assert.match(logs[0], /b · https:\/\/example\.is\/b · HTTP 500/);
});

test("refreshNordicVenues: a failed fetch leaves the prior section untouched", async () => {
  const priorSection = {
    hours: [{ label: "old", kind: "swim", week: [], validFrom: "2026-12-08", validTo: "2027-01-31", source: null, notes: [] }],
    exceptions: [],
    sources: { hours: { url: "https://example.is/a", checkedAt: "2026-12-08T07:00:00Z" } },
  };
  const result = await refreshNordicVenues([venue("a", okParse)], {
    download: async () => { throw new Error("timeout"); },
    prior: new Map([["a", priorSection]]),
    now: new Date("2026-12-08T10:30:00Z"),
    baseline: 1,
    enforceCoverage: false,
  });
  assert.equal(result.refreshed, 0);
  assert.equal(result.failed, 1);
  // Verbatim: same object, old checkedAt, NOT the new run time.
  assert.equal(result.sections.get("a"), priorSection);
  assert.equal(result.sections.get("a").sources.hours.checkedAt, "2026-12-08T07:00:00Z");
});

test("refreshNordicVenues: a venue with no prior data stays absent on failure", async () => {
  const result = await refreshNordicVenues([venue("new", okParse)], {
    download: async () => { throw new Error("HTTP 404"); },
    now: new Date("2026-12-08T10:00:00Z"),
    enforceCoverage: false,
  });
  assert.equal(result.sections.size, 0);
  assert.equal(result.failed, 1);
});

test("refreshNordicVenues: success stamps checkedAt from the run time", async () => {
  const result = await refreshNordicVenues([venue("a", okParse)], {
    download: async () => "<p>ok</p>",
    now: new Date("2026-12-08T10:00:00Z"),
    enforceCoverage: false,
  });
  assert.equal(result.sections.get("a").sources.hours.checkedAt, "2026-12-08T10:00:00.000Z");
});

test("refreshNordicVenues: the 75% guard throws and the caller must not publish", async () => {
  await assert.rejects(refreshNordicVenues(
    [venue("a", okParse), venue("b", okParse), venue("c", okParse), venue("d", okParse)],
    {
      download: async url => { if (url.endsWith("/b") || url.endsWith("/c")) throw new Error("down"); return "<p>ok</p>"; },
      baseline: 4,
    },
  ), /only 2 venues/);
});
