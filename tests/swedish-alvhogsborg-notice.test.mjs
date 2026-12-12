import test from "node:test";
import assert from "node:assert/strict";
import { alvhogsborgFamilyRelaxNotice, collectAlvhogsborgFamilyRelax } from "../scripts/arena-alvhogsborg-notices.mjs";

const url = "https://arenaalvhogsborg.se/event/jullov-i-badet/";
const page = '<link rel="canonical" href="' + url + '"><main><h1>Jullov i badet</h1>' +
  '<div class="event-meta"><div class="event-date"><span class="value">23 december, 2026 - 10 januari, 2027</span></div></div>' +
  "<h2>Jullovslyx – 6/1</h2><p>Avsluta jullovet med en mysig stund för hela familjen! " +
  "Onsdagen den 6 januari öppnar vi upp Relaxen för barnfamiljer mellan kl. 10.00 och 16.00.</p>" +
  "<p>Barn ska vistas i Relaxen i vuxet sällskap.</p></main>";
const day = "2027-01-06";

test("Arena Älvhögsborg's Relax notice requires its precise public family event", () => {
  const valid = alvhogsborgFamilyRelaxNotice(page);
  assert.deepEqual([valid.url, valid.from, valid.to], [url, day, day]);
  assert.match(valid.text, /Relaxen.*barnfamiljer.*10.00–16.00.*vuxet sällskap/u);
  for (const html of [
    page.replace("10 januari, 2027", "10 januari, 2028"),
    page.replace("6/1", "7/1"),
    page.replace("för barnfamiljer", "för vuxna"),
    page.replace("i vuxet sällskap", "utan vuxen"),
    page.replace("<h2>", "<h2 hidden>"),
    page.replace("</main>", "<p>Evenemanget är inställt.</p></main>"),
  ]) assert.equal(alvhogsborgFamilyRelaxNotice(html), null);
  assert.throws(() => alvhogsborgFamilyRelaxNotice(page.replace(url, url + "annan/")), /Unrecognized/);
});

test("Arena Älvhögsborg's notice preserves valid outage carryover, withdraws, and expires without touching hours", async () => {
  const section = { hours: [{ label: "Simhall" }], exceptions: [{ label: "Julafton" }], notices: [{ url, from: "2027-01-04" }] };
  const safe = async (_label, read) => {
    try { return await read(); } catch { return undefined; }
  };
  const good = async received => { assert.equal(received, url); return page; };
  const first = await collectAlvhogsborgFamilyRelax(section, undefined, "2026-12-12", good, safe);
  assert.deepEqual(first.notices, [...section.notices, alvhogsborgFamilyRelaxNotice(page)]);
  assert.deepEqual(first.hours, section.hours);
  assert.deepEqual(first.exceptions, section.exceptions);
  assert.deepEqual(await collectAlvhogsborgFamilyRelax(first, first, day, async () => { throw Error("offline"); }, safe), first);
  const removed = await collectAlvhogsborgFamilyRelax(first, first, day, async () => page.replace("6/1", "7/1"), safe);
  assert.deepEqual(removed, section);
  let downloads = 0;
  const expired = await collectAlvhogsborgFamilyRelax(first, first, "2027-01-07", async () => { downloads++; return page; }, safe);
  assert.deepEqual(expired, section);
  assert.equal(downloads, 0);
});
