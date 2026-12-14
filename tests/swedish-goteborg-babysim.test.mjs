import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

const today = "2026-12-13";
const firstCheck = today + "T05:10:00Z";
const laterCheck = today + "T05:40:00Z";
const facts = {
  "angered-arena": ["Angered Arena", "I Angered Arenas simhall finns&nbsp;möjlighet att gå på simskola för barn och vuxna, babysim och simträning."],
  "askims-simhall": ["Askims simhall", "I Askims simhall finns möjlighet att gå på simskola för barn och vuxna, babysim och simträning."],
  "karra-simhall": ["Kärra simhall", "Här i simhallen finns simskola för barn och vuxna, babysim och annan simträning."],
  hammarbadet: ["Hammarbadet", "Här i simhallen finns möjlighet att gå på simskola för barn och vuxna, babysim och simträning."],
  lundbybadet: ["Lundbybadet", "Här i simhallen finns möjlighet att gå på simskola för barn och vuxna, babysim och simträning."],
};
const scope = venues.filter(v => Object.hasOwn(facts, v.id));
const titles = new Set(scope.map(v => v.name));
const source = id => scope.find(v => v.id === id).amenitiesPages.find(p => p.keys.includes("babysim")).url;
const entries = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-12-${13 + index}`,
  entries: [{ type: "function", visit: { open: true, times: [{ start: "09:00", end: "17:00" }] } }],
}));
const makePage = (title, intro) => `<title>Simskola och simundervisning - ${title} - Göteborgs Stad</title>` +
  `<main><h1>Simskola och simundervisning</h1><div class="c-text--intro">Det är roligt att bada och viktigt att kunna simma. ${intro}</div>` +
  `<p>När ditt barn går på babysim gäller vissa besöksregler.</p></main>`;
const refresh = (at, pages, previous) => importRegistered(async (url, format) => {
  if (format === "json" && new URL(url).hostname === "microservices.goteborg.se") return { entries };
  if (pages.has(url)) return pages.get(url);
  throw Error("HTTP 503");
}, async (label, read) => {
  if (!titles.has(label) && !pages.has(label)) return;
  try { return await read(); } catch { return undefined; }
}, previous && { facilities: previous }, at, today);
const section = (rows, id) => rows.find(v => v.id === id).sections[0];

test("Göteborg babysim requires explicit facility-scoped intro evidence and does not change public hours", async () => {
  const pages = new Map(Object.entries(facts).map(([id, [title, intro]]) => [source(id), makePage(title, intro)]));
  const first = await refresh(firstCheck, pages);
  assert.equal(first.filter(v => Object.hasOwn(facts, v.id)).length, 5);
  for (const id of Object.keys(facts)) {
    const row = section(first, id);
    assert.deepEqual(row.amenities.babysim, { available: true, source: { url: source(id), checkedAt: firstCheck } });
    assert.ok(row.hours.some(v => v.kind === "swim"));
    assert.ok(row.exceptions.every(v => !v.intervals.some(i => i.restricted || i.publicBookable)));
  }
  const sibling = new Map(pages);
  sibling.set(source("lundbybadet"), pages.get(source("hammarbadet")));
  sibling.set(source("askims-simhall"), makePage(facts["askims-simhall"][0], "Simskola för barn och vuxna."));
  const fresh = await refresh(laterCheck, sibling);
  for (const id of ["askims-simhall", "lundbybadet"]) assert.notEqual(section(fresh, id).amenities.babysim?.available, true);
  const failed = await refresh(laterCheck, new Map(), first);
  for (const id of Object.keys(facts)) {
    assert.deepEqual(section(failed, id).amenities.babysim, section(first, id).amenities.babysim);
    assert.deepEqual(section(failed, id).photos, section(first, id).photos);
  }
});
