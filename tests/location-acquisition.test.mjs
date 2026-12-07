import assert from "node:assert/strict";
import test from "node:test";
import { acquireLocation, readLocationFix } from "../src/location.ts";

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
