import assert from "node:assert/strict";
import test from "node:test";
import { assertNordicCoverage, fetchNordicSource, tryNordicSource } from "../scripts/nordic-source-resilience.mjs";

const okResponse = (text, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: () => null },
  text: async () => text,
});
const errorResponse = (status, retryAfter = null) => ({
  ok: false,
  status,
  headers: { get: name => name.toLowerCase() === "retry-after" ? retryAfter : null },
  text: async () => "",
});

test("fetchNordicSource retries a 429 then succeeds", async () => {
  const calls = [];
  const fetchImpl = async url => {
    calls.push(url);
    return calls.length === 1 ? errorResponse(429) : okResponse("<main>ok</main>");
  };
  const slept = [];
  const text = await fetchNordicSource("https://example.test/429", {
    fetchImpl, sleep: async ms => { slept.push(ms); },
  });
  assert.equal(text, "<main>ok</main>");
  assert.equal(calls.length, 2);
  assert.deepEqual(slept, [2000]);
});

test("fetchNordicSource honours Retry-After and caps the backoff at 15 s", async () => {
  const fetchImpl = async () => errorResponse(429, "30");
  const slept = [];
  await assert.rejects(() => fetchNordicSource("https://example.test/retry-after", {
    fetchImpl, sleep: async ms => { slept.push(ms); },
  }), /HTTP 429/u);
  // Retry-After 30 s exceeds the 15 s cap, so no retry happens.
  assert.deepEqual(slept, []);
});

test("fetchNordicSource does not retry a 404", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return errorResponse(404); };
  await assert.rejects(() => fetchNordicSource("https://example.test/404", {
    fetchImpl, sleep: async () => {},
  }), /HTTP 404/u);
  assert.equal(calls, 1);
});

test("fetchNordicSource retries a transient network error, then succeeds", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    if (calls === 1) {
      const error = new Error("socket hang up");
      error.cause = { code: "ECONNRESET" };
      throw error;
    }
    return okResponse("recovered");
  };
  const text = await fetchNordicSource("https://example.test/reset", {
    fetchImpl, sleep: async () => {},
  });
  assert.equal(text, "recovered");
  assert.equal(calls, 2);
});

test("fetchNordicSource gives up after 3 attempts on a 500", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return errorResponse(500); };
  await assert.rejects(() => fetchNordicSource("https://example.test/500", {
    fetchImpl, sleep: async () => {},
  }), /HTTP 500/u);
  assert.equal(calls, 3);
});

test("fetchNordicSource times out a hanging fetch", async () => {
  const fetchImpl = async (_url, { signal } = {}) => new Promise((_, reject) => {
    signal?.addEventListener("abort", () => {
      const error = new Error("The operation timed out.");
      error.name = "TimeoutError";
      reject(error);
    });
  });
  await assert.rejects(() => fetchNordicSource("https://example.test/hang", {
    fetchImpl, timeoutMs: 50, sleep: async () => {},
  }), /timed out/u);
});

test("tryNordicSource returns the value on success and undefined + a log + a failure record on throw", async () => {
  const reports = [];
  const failures = new Map();
  assert.equal(await tryNordicSource("venue · https://example.test/a", async () => "ok", { report: msg => reports.push(msg), failures }), "ok");
  assert.equal(reports.length, 0);
  assert.equal(failures.size, 0);
  assert.equal(await tryNordicSource("venue · https://example.test/b", async () => { throw new Error("boom"); }, { report: msg => reports.push(msg), failures }), undefined);
  assert.equal(reports.length, 1);
  assert.match(reports[0], /venue · https:\/\/example\.test\/b · boom · \d{4}-\d{2}-\d{2}T/u);
  assert.equal(failures.get("venue · https://example.test/b"), "boom");
});

test("assertNordicCoverage refuses to publish when failures exist and fresh coverage is below 75% of baseline", () => {
  assert.throws(() => assertNordicCoverage(7, 1, 10), /only 7 venues/u);
  assert.throws(() => assertNordicCoverage(0, 3, 4), /only 0 venues/u);
  assert.doesNotThrow(() => assertNordicCoverage(8, 1, 10));
  assert.doesNotThrow(() => assertNordicCoverage(0, 0, 10));
  assert.doesNotThrow(() => assertNordicCoverage(7, 0, 10));
});
