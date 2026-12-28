import assert from "node:assert/strict";
import test from "node:test";
import { fetchPoolRatings, myPoolRating, savePoolRating } from "../src/ratings.ts";

const voter = "voltura-swim-rating-voter";
const key = (id = "pool") => "voltura-swim-rating:" + id;
function fixture(t, response) {
  const values = new Map([[voter, "a".repeat(64)]]);
  const writes = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: {
      getItem: k => values.get(k) ?? null,
      setItem: (k, v) => values.set(k, v),
      removeItem: k => values.delete(k),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    if (init.body) writes.push(JSON.parse(init.body));
    return Response.json(typeof response === "function" ? await response() : response);
  });
  return { values, writes };
}

test("a broken aggregate stays distinguishable from a pool with no ratings", async t => {
  const valid = { count: 2, average: 3.5 };
  fixture(t, { ratings: { good: valid, bad: { count: 1, average: null } } });
  const result = await fetchPoolRatings();
  assert.deepEqual(result.ratings, new Map([["good", valid]]));
  assert.deepEqual([...result.unavailable], ["bad"]);
});

test("an acknowledgement that cannot contain the submitted vote keeps the prior selection", async t => {
  const responses = [{ count: 0, average: 0 }, { count: 1, average: 1 }, { count: 2, average: 5 }];
  const { values } = fixture(t, () => responses.shift());
  values.set(key(), "2");
  for (const stars of [5, 5, 1]) {
    await assert.rejects(savePoolRating("pool", stars), /rating/i);
    assert.equal(myPoolRating("pool"), 2);
  }
});

test("a lost voter ID does not turn a removal into a fresh anonymous vote request", async t => {
  const { values, writes } = fixture(t, { count: 0, average: 0 });
  for (const id of ["", "broken"]) {
    values.set(voter, id);
    values.set(key(), "4");
    assert.equal(myPoolRating("pool"), null);
    await assert.rejects(savePoolRating("pool", null));
    assert.equal(values.get(voter), id);
  }
  assert.deepEqual(writes, []);
});

test("clearing site storage while a vote is saving does not restore the personal record", async t => {
  const { values } = fixture(t, () => {
    values.clear();
    return { count: 1, average: 4 };
  });
  await savePoolRating("pool", 4);
  assert.equal(values.has(key()), false);
  assert.equal(myPoolRating("pool"), null);
});

test("a saved vote is still editable in the current tab if its local receipt cannot be stored", async t => {
  const fixtureId = "quota-pool";
  const results = [{ count: 1, average: 3 }, { count: 0, average: 0 }];
  const { values, writes } = fixture(t, () => results.shift());
  values.set(key(fixtureId), "1");
  const unavailable = () => { throw new DOMException("Full", "QuotaExceededError"); };
  localStorage.setItem = unavailable;
  localStorage.removeItem = unavailable;
  await savePoolRating(fixtureId, 3);
  assert.equal(myPoolRating(fixtureId), 3);
  await savePoolRating(fixtureId, null);
  assert.equal(myPoolRating(fixtureId), null);
  assert.deepEqual(writes.map(item => item.stars), [3, null]);
  values.clear();
  assert.equal(myPoolRating(fixtureId), null);
});

test("rating averages must add up to whole stars even if they fall within the displayed range", async t => {
  const valid = { count: 11, average: 49 / 11 };
  const broken = { count: 2, average: 3.25 };
  const messages = [{ ratings: { good: valid, broken } }, broken, valid];
  fixture(t, () => messages.shift());
  const result = await fetchPoolRatings();
  assert.deepEqual(result.ratings, new Map([["good", valid]]));
  assert.deepEqual([...result.unavailable], ["broken"]);
  await assert.rejects(savePoolRating("pool", 4), /rating/i);
  assert.deepEqual(await savePoolRating("pool", 5), valid);
});
