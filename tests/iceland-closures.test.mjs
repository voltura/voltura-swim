import assert from "node:assert/strict";
import test from "node:test";
import { icelandClosures, isIcelandClosure, validateIcelandClosures } from "../scripts/iceland-closures.mjs";

test("Iceland closures: Bjórböðin and Reykholtslaug are recorded as closed with sources", () => {
  assert.equal(icelandClosures.length, 2);
  const bjorbodin = icelandClosures.find(record => record.slug === "bjorbodin");
  assert.equal(bjorbodin.status, "closed");
  assert.equal(bjorbodin.reopening, null);
  assert.match(bjorbodin.reason, /stale pre-sale content/);
  assert.ok(bjorbodin.sources.length >= 2);
  assert.ok(bjorbodin.sources.every(source => source.url.startsWith("https://")));
  const reykholtslaug = icelandClosures.find(record => record.slug === "reykholtslaug");
  assert.equal(reykholtslaug.status, "closed");
  assert.match(reykholtslaug.reason, /renovation/);
  assert.ok(isIcelandClosure("bjorbodin"));
  assert.ok(isIcelandClosure("reykholtslaug"));
  assert.ok(!isIcelandClosure("sundlaug-akureyrar"));
});

test("Iceland closures: validation rejects a reopening claim, a missing source and a duplicate slug", () => {
  assert.doesNotThrow(() => validateIcelandClosures(icelandClosures, "2026-12-08"));
  assert.throws(() => validateIcelandClosures([{ ...icelandClosures[0], reopening: "2027-06-01" }]), /reopening date/);
  assert.throws(() => validateIcelandClosures([{ ...icelandClosures[0], sources: [] }]), /no sources/);
  assert.throws(() => validateIcelandClosures([icelandClosures[0], icelandClosures[0]]), /Duplicate/);
  assert.throws(() => validateIcelandClosures([{ ...icelandClosures[0], status: "open" }]), /status open/);
});

test("Iceland closures: every record has a reviewBy date and validation throws once it passes", () => {
  for (const record of icelandClosures) assert.equal(record.reviewBy, "2027-01-31");
  assert.throws(
    () => validateIcelandClosures(icelandClosures, "2027-02-01"),
    /past its reviewBy date/,
  );
  assert.throws(
    () => validateIcelandClosures([{ ...icelandClosures[0], reviewBy: undefined }]),
    /no reviewBy date/,
  );
});
