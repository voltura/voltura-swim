import assert from "node:assert/strict";
import test from "node:test";
import { acquireLocation, readLocationFix, refineLocation } from "../src/location.ts";

const reading = (timestamp = Date.now()) => ({ coords: { latitude: 59.32, longitude: 18.07, accuracy: 10 }, timestamp });
const denied = { code: 1 };

test("location fixes with microsecond timestamps use the same freshness checks", () => {
  const now = Date.parse("2026-12-07T10:00:00Z");
  assert.equal(readLocationFix(reading(now * 1000), now)?.timestamp, now);
  assert.equal(readLocationFix(reading((now - 60_000) * 1000), now), undefined);
  assert.equal(readLocationFix(reading((now + 10_000) * 1000), now), undefined);
});

test("the first native refusal retries once before surfacing a location error", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const attempts = [];
  const fixes = [];
  const errors = [];
  const stop = acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
    fix => fixes.push(fix), error => errors.push(error));
  attempts[0][1](denied);
  assert.equal(attempts.length, 1);
  assert.deepEqual(errors, []);
  t.mock.timers.tick(1000);
  assert.equal(attempts.length, 2);
  assert.equal(attempts[1][2].maximumAge, 0);
  attempts[1][0](reading());
  assert.deepEqual(fixes[0].point, [59.32, 18.07]);
  assert.deepEqual(errors, []);
  stop();
});

test("a stale cached position gets one fresh lookup and a second refusal ends the request", () => {
  const attempts = [];
  const errors = [];
  const stop = acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
    () => assert.fail("A stale position must not be used"), error => errors.push(error));
  attempts[0][0](reading(Date.now() - 60_000));
  assert.equal(attempts.length, 2);
  assert.equal(attempts[1][2].enableHighAccuracy, true);
  attempts[1][1](denied);
  assert.deepEqual(errors, [denied]);
  assert.equal(attempts.length, 2);
  stop();
});

test("stopping an acquisition cancels a pending permission retry", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const attempts = [];
  const stop = acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
    () => assert.fail("Cancelled location must not be used"), () => assert.fail("Cancelled request must stay silent"));
  attempts[0][1](denied);
  stop();
  t.mock.timers.tick(1000);
  assert.equal(attempts.length, 1);
});

test("a first location request can recover while permission status still reports prompt", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const attempts = [];
  const fixes = [];
  const errors = [];
  acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
    fix => fixes.push(fix), error => errors.push(error), () => "prompt");
  attempts[0][1](denied);
  t.mock.timers.tick(1000);
  attempts[1][1](denied);
  assert.deepEqual(errors, []);
  t.mock.timers.tick(2000);
  attempts[2][0](reading());
  assert.deepEqual(fixes[0].point, [59.32, 18.07]);
  assert.deepEqual(errors, []);
});

test("an explicit denial ends a first location request without another lookup", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const attempts = [];
  const errors = [];
  let permission = "prompt";
  acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
    () => assert.fail("A denied request must not get a position"), error => errors.push(error), () => permission);
  attempts[0][1](denied);
  permission = "denied";
  t.mock.timers.tick(1000);
  assert.deepEqual(errors, [denied]);
  assert.equal(attempts.length, 1);
});

test("an unreadable cached position requests a fresh fix instead of leaving the map pending", () => {
  for (const bad of [null, {}, { get coords() { throw new Error("No sensor"); } }]) {
    const attempts = [], fixes = [];
    acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
      fix => fixes.push(fix), () => assert.fail("Should recover"));
    attempts[0][0](bad);
    assert.equal(attempts[1][2].maximumAge, 0);
    attempts[1][0](reading());
    assert.equal(fixes.length, 1);
  }
  const now = Date.now();
  assert.equal(readLocationFix(reading(String(now * 1000)), now), undefined);
});

test("revoked permission beats delayed fixes and pending permission retries", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  for (const outcome of ["success", "retry"]) {
    const attempts = [], fixes = [], errors = [];
    let state = "prompt";
    acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
      fix => fixes.push(fix), error => errors.push(error), () => state);
    if (outcome === "retry") attempts[0][1](denied);
    state = "denied";
    attempts[0][0](reading());
    t.mock.timers.tick(1000);
    assert.equal(fixes.length, 0);
    assert.equal(errors.length, 1);
    assert.equal(attempts.length, 1);
  }
});

test("a stale callback cannot bypass the retry limit or displace a fresh location", () => {
  const attempts = [], fixes = [], errors = [];
  acquireLocation({ getCurrentPosition: (...args) => attempts.push(args) },
    fix => fixes.push(fix), error => errors.push(error));
  attempts[0][1]({ code: 2 });
  attempts[0][0](reading());
  attempts[0][1](denied);
  attempts[1][0]({ ...reading(), coords: { ...reading().coords, latitude: 60 } });
  assert.equal(attempts.length, 2);
  assert.deepEqual(errors, []);
  assert.deepEqual(fixes.map(fix => fix.point), [[60, 18.07]]);
});

const coarseFix = () => readLocationFix({ ...reading(), coords: { ...reading().coords, accuracy: 80 } });

test("optional position tracking can be inaccessible after a usable initial fix", () => {
  let finished = 0;
  refineLocation({ get watchPosition() { throw new Error("Watch unavailable"); } },
    coarseFix(), () => assert.fail("No watch"), () => finished++);
  assert.equal(finished, 1);
});

test("location refinement finishes once when a browser refuses to clear an existing watch", () => {
  let finished = 0, send, reject;
  const fixes = [];
  const stop = refineLocation({
    watchPosition(next, fail) { send = next; reject = fail; return 0; },
    clearWatch() { throw new Error("Watch inaccessible"); },
  }, coarseFix(), fix => fixes.push(fix), () => finished++);
  reject(denied);
  send(reading());
  stop();
  assert.equal(finished, 1);
  assert.deepEqual(fixes, []);
});

