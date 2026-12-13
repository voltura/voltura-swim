import assert from "node:assert/strict";
import test from "node:test";
import { collectTinnerbacksbadetVisitorRules as collect } from "../scripts/tinnerbacksbadet-visitor-rules.mjs";

const base = "https://www.medley.se/tinnerbacksbadet/";
const page = (path, title, body) => '<link rel="canonical" href="' + base + path + '"><main><h1>' + title + "</h1>" + body + "</main>";
const rules = page("infor-besoket/", "Inför besöket på Tinnerbäcksbadet",
  "<p>Från och med måndag 30 november 2026 gäller Foto- och skärmförbud i omklädningsrum, duschrum, alla bassängområden och relaxavdelningen. Undantag gäller vid köp i serveringen och av medicinska skäl.</p>" +
  "<p>I relaxen tillämpar vi 18 årsgräns, bortsett från familjedag söndagar kl 10.00-15.00.</p>" +
  "<p>Under familjetiden i relaxen får endast blöjfria barn från 3 år vistas.</p>");
const fareRow = (label, amount) => '<li class="price-item"><div class="price-label">Familjedag sön 10-15 ' + label +
  '</div><div class="price-value">' + amount + "</div></li>";
const fares = page("priser/", "Priser Tinnerbäcksbadet",
  '<div class="toggle-wrapper"><h3>Tilläggsavgift utöver entréavgift simhall</h3><ul>' +
  fareRow("fr 18 år", "80 kr") + fareRow("ungdom (12-17 år)", "60 kr") + fareRow("barn (3-11 år)", "60 kr") + "</ul></div>");
const safe = async (_url, fn) => { try { return await fn(); } catch { return undefined; } };
const fresh = () => ({ id: "medley-tinnerbacksbadet", hours: ["unchanged"], admission: ["unchanged"], visit: { notes: [], links: [] } });
const sources = async url => url.endsWith("priser/") ? fares : rules;

test("Tinnerbäcksbadet restates verified family-relax terms without changing entrance fees or pool hours", async () => {
  const section = fresh();
  await collect(section, null, "2026-12-14", sources, safe);
  assert.equal(section.visit.notes.length, 3);
  assert.deepEqual(section.hours, ["unchanged"]);
  assert.deepEqual(section.admission, ["unchanged"]);
  assert.ok(section.visit.notes.some(note => note.endsWith("utöver simhallsentrén.")));
  const outage = fresh();
  await collect(outage, section, "2026-12-14", async () => { throw Error("offline"); }, safe);
  assert.deepEqual(outage, section);
  const changed = fresh();
  await collect(changed, section, "2026-12-14", async url => url.endsWith("priser/")
    ? fares.replace("Tilläggsavgift utöver entréavgift simhall", "Entréavgift") : rules, safe);
  assert.equal(changed.visit.notes.length, 2);
});

test("photo rules are not backdated and hidden fares are not public evidence", async () => {
  const section = fresh();
  await collect(section, null, "2026-11-29", async url => url.endsWith("priser/")
    ? fares.replace('class="toggle-wrapper"', 'class="toggle-wrapper" hidden') : rules, safe);
  assert.equal(section.visit.notes.length, 1);
  assert.ok(section.visit.notes[0].includes("familjetid"));
});
