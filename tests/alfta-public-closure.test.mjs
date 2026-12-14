import test from "node:test";
import assert from "node:assert/strict";
import { alftaClosureDecision, collectAlftaClosure, reviewedAlftaClosure } from "../scripts/alfta-public-closure.mjs";

test("Alfta uses the adopted January closure, not the April proposal", () => {
  const agenda = "Sammanträdesdatum 2026-11-26 \u00a7 58 Dnr KS 2026/00907 Fortsatt besparingsåtgärd Alfta simhall Kultur- och fritidsnämndens beslut Att besluta om en förlängning av den tillfälliga stängningen av Alfta simhall för allmänheten till och med 31 januari 2027. Protokollsanteckning Förslag: till och med 30 april 2027.";
  assert.equal(reviewedAlftaClosure(agenda).to, "2027-01-31");
  assert.equal(reviewedAlftaClosure(agenda).url, alftaClosureDecision + "#page=8");
  assert.throws(() => reviewedAlftaClosure(agenda.replace("31 januari 2027", "30 april 2027")), /Missing adopted/);
  assert.throws(() => reviewedAlftaClosure(agenda.replace("Alfta simhall", "Edsbyns simhall")), /Missing adopted/);
});

test("Alfta retains verified decision through its exact end date on a source outage", async () => {
  const previous = { closure: { from: "2026-09-01", to: "2027-01-31", url: alftaClosureDecision + "#page=8" } };
  previous.sources = { status: { url: previous.closure.url, checkedAt: "2026-12-12T10:00:00Z" } };
  const failed = async () => undefined;
  const section = {};
  await collectAlftaClosure(section, previous, "2027-01-31", "2026-12-13T10:00:00Z", failed, failed);
  assert.deepEqual(section.closure, {...previous.closure, unavailableAmenities:["sauna","accessible"]});
  assert.deepEqual(section.sources.status, previous.sources.status);
  const next = {};
  await collectAlftaClosure(next, previous, "2027-02-01", "2026-12-13T10:00:00Z", failed, failed);
  assert.equal(next.closure, undefined);
});
