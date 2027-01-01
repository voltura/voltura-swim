import test from "node:test";
import assert from "node:assert/strict";
import {
  collectVarbergColdBath, varbergColdBathEdition, varbergColdBathOwner as owner,
  varbergColdBathPdf as pdf, varbergColdBathProject as project,
} from "../scripts/varberg-kallbadhus.mjs";

const source = { url: pdf, checkedAt: "2026-12-13T10:00:00Z" };
const fixture = (url, heading, body) =>
  "<link rel=\"canonical\" href=\"" + url + "\"><main><h1>" + heading + "</h1>" + body + "</main>";
const ownerPage = fixture(owner, "Kallbadhuset", "<a href=\"" + pdf + "\">PDF</a>");
const closurePage = fixture(project, "Renovering och underhåll - Kallbadhuset",
  "<p>badhuset att hålla stängt under perioden 1 januari–31 mars</p><p>Januari - Mars 2027</p>");
const soft = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };
const example = () => ({ ...varbergColdBathEdition(source), sources: { hours: source }, visit: { notes: [], links: [] } });
const clock = "2026-12-14T10:00:00Z";

test("Varberg cold bath uses separate last entry and Christmas hours with an edition limit", () => {
  const { hours, exceptions } = varbergColdBathEdition(source);
  const [swim, entry] = hours;
  assert.equal(swim.validTo, "2026-12-31");
  assert.equal(entry.validTo, "2026-12-31");
  assert.deepEqual(swim.week[2], [{ start: 780, end: 1200 }]);
  assert.deepEqual(entry.week[2], [{ start: 780, end: 1140 }]);
  assert.deepEqual(exceptions.find(x => x.from === "2026-12-23" && x.kind === "swim").intervals, [{ start: 660, end: 1020 }]);
  assert.deepEqual(exceptions.find(x => x.from === "2026-12-23" && x.kind === "entry").intervals, [{ start: 660, end: 960 }]);
  for (const date of ["2026-12-24", "2026-12-31"]) {
    assert.equal(exceptions.filter(x => x.from === date && x.intervals.length === 0).length, 2);
  }
});

test("Varberg retains the exact prior edition on outage, but never uses an unreviewed replacement PDF", async () => {
  const section = example();
  const prior = structuredClone(section);
  const outage = async () => { throw Error("offline"); };
  await collectVarbergColdBath(section, prior, outage, soft, clock, "2026-12-14");
  assert.deepEqual(section.hours, prior.hours);
  assert.deepEqual(section.sources.hours, source);
  const replaced = async url => url === owner ? ownerPage : url === project ? closurePage : new TextEncoder().encode("%PDF-other-edition");
  await collectVarbergColdBath(section, prior, replaced, soft, clock, "2026-12-14");
  assert.deepEqual(section.hours, []);
  assert(!section.visit.notes.some(x => x.includes("110 kr")));
  assert.equal(section.closure?.from, "2027-01-01");
});

test("Varberg's renovation is separate from the old tariff, and April does not inherit old hours", async () => {
  const section = example(), prior = structuredClone(section);
  const calls = [];
  const reader = async url => { calls.push(url); if (url === project) return closurePage; throw Error("outage"); };
  await collectVarbergColdBath(section, prior, reader, soft, clock, "2027-01-03");
  assert.deepEqual(calls, [project]);
  assert.deepEqual(section.hours, []);
  assert.equal(section.closure?.to, "2027-03-31");
  assert.deepEqual(section.sources.hours, { url: owner, checkedAt: "" });
  assert.deepEqual(section.sources.status, { url: project, checkedAt: clock });
  const last = structuredClone(section);
  await collectVarbergColdBath(section, last, async () => { throw Error("offline"); }, soft, "2027-01-04T10:00:00Z", "2027-01-04");
  assert.deepEqual(section.sources.status, last.sources.status);
  await collectVarbergColdBath(section, section, reader, soft, clock, "2027-04-01");
  assert.deepEqual(calls, [project]);
  assert.deepEqual(section.hours, []);
  assert.equal(section.closure, undefined);
  assert.equal(section.sources.status, undefined);
});
