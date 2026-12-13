import assert from "node:assert/strict";
import test from "node:test";
import { collectVannMaintenance, vannMaintenance, vannTerms } from "../scripts/vann-maintenance.mjs";

const current = "Måndag 14/12 – Tisdag 22/12 är spa stängt för årligt underhållsarbete. Våra varma utomhuspooler, VANN Trädgård samt Fjordbastun är under denna period öppna som vanligt.";
const proof = `<link rel="canonical" href="${vannTerms}"><meta property="article:modified_time" content="2026-10-26T12:32:56+02:00">` +
  ["spavillkor", "barntider"].map(id => `<div id="${id}"><div class="wpb_text_column"><div class="wpb_wrapper"><p>${current}</p></div></div></div>`).join("");
const safe = async (_label, run) => { try { return await run(); } catch { return undefined; } };

test("VANN verifies the December maintenance edition without closing outdoor facilities", async () => {
  const notice = vannMaintenance(proof, "2026-12-13");
  assert.deepEqual([notice.from, notice.to, notice.url], ["2026-12-14", "2026-12-22", vannTerms]);
  assert.match(notice.text, /^Inomhusspa stängt.*utomhuspooler.*Fjordbastun är öppna/u);
  for (const bad of [proof.replace("2026-10-26T", "2027-10-26T"), proof.replace('id="barntider"', 'id="wrong"'),
    proof.replace("Måndag", "Tisdag"), proof.replace(vannTerms, "https://example.test/")]) {
    assert.throws(() => vannMaintenance(bad, "2026-12-13"), /VANN maintenance/u);
  }
  assert.equal(vannMaintenance(proof, "2026-12-23"), null);
  const previous = { notices: [notice] }, today = { notices: [], hours: [], amenities: {} };
  const unavailable = async () => { throw Error("HTTP 503"); };
  await collectVannMaintenance(today, previous, "2026-12-15", unavailable, safe);
  assert.deepEqual(today.notices, [notice]);
  assert.deepEqual(today.hours, []);
  assert.equal(today.closure, undefined);
  const later = { notices: [] };
  await collectVannMaintenance(later, previous, "2026-12-23", unavailable, safe);
  assert.deepEqual(later.notices, []);
});

test("VANN repeated outages neither duplicate active notices nor retain expired ones", async () => {
  const unrelated = { url: vannTerms, text: "Other visitor notice" };
  const existing = vannMaintenance(proof, "2026-12-13");
  const section = { notices: [existing, unrelated, existing], hours: [], reservationOnly: true };
  const unavailable = async () => { throw Error("HTTP 503"); };
  for (const date of ["2026-12-15", "2026-12-22"]) {
    await collectVannMaintenance(section, section, date, unavailable, safe);
    assert.deepEqual(section.notices, [unrelated, existing]);
  }
  await collectVannMaintenance(section, section, "2026-12-23", unavailable, safe);
  assert.deepEqual(section.notices, [unrelated]);
  assert.deepEqual(section.hours, []);
  assert.equal(section.reservationOnly, true);
});
