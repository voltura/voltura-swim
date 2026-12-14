import test from "node:test";
import assert from "node:assert/strict";
import { collectKilaforsSauna, kilaforsSaunaUrl, parseKilaforsSauna } from "../scripts/kilafors-sauna-hours.mjs";

const days = ["Onsdag","Julafton","Juldagen","Annandag jul","Söndag","Måndag","Tisdag","Onsdag","Nyårsafton","Nyårsdagen","Lördag","Söndag","Måndag","Trettondagsafton","Trettondag jul"];
const open = { 0: "10.00–13.00", 5: "16.00-19.30", 6: "16.00-19.30", 7: "16.00-19.30", 10: "10.00-13.00", 12: "16.00-19.30", 13: "10.00-13.00" };
const fixture = `<link rel="canonical" href="${kilaforsSaunaUrl}"><main><h1>Kilafors simhall</h1>
<table><caption>Öppettider Bastu</caption><tr><td>16.00–19.30</td></tr></table>
<div class="sv-collapsible-content"><h2 id="h-OppettiderbastuJulnyar">Öppettider bastu Jul &amp; nyår</h2>
<table><caption>Simhallens öppettider</caption><tr><th>Dag</th><th>Datum</th><th>Öppet</th></tr>
${days.map((label, index) => `<tr><td>${label}</td><td>${index < 9 ? (23 + index) + "/12" : (index - 8) + "/1"}</td><td>${open[index] ?? "stängt"}</td></tr>`).join("")}</table></div>
<dl><dt>Senast uppdaterad:</dt><dd>9 juli 2026 kl. 07.34</dd></dl></main>`;
const trySource = async (_, run) => { try { return await run(); } catch { return undefined; } };
const section = () => ({ hours: [], exceptions: [], schedules: [], visit: { notes: ["Bassängen är stängd."], links: [] } });
const verifiedAt = "2026-12-13T14:00:00Z";

test("Kilafors sauna holiday rows are separately scoped and never reopen the pool", async () => {
  const s = section();
  await collectKilaforsSauna(s, undefined, "2026-12-13", verifiedAt, async () => fixture, trySource);
  assert.deepEqual(s.hours, []);
  assert.deepEqual(s.exceptions, []);
  assert.equal(s.schedules.length, 1);
  assert.equal(s.schedules[0].to, "2027-01-06");
  assert.equal(s.schedules[0].windows.length, 7);
  assert.deepEqual(s.schedules[0].windows[0], { date: "2026-12-23", start: 600, end: 780, publicLanes: null, activities: ["Bastu"] });
  assert.equal(s.visit.notes[0], "Bassängen är stängd.");
  assert.equal(s.visit.notes[1], "Bastun är stängd: 24/12, 25/12, 26/12, 27/12, 31/12, 1/1, 3/1, 6/1.");
});

test("Kilafors refuses a stale, relabelled, conflicting or partially ambiguous sauna table", async () => {
  assert.equal(parseKilaforsSauna(fixture, "2027-01-07"), null);
  assert.equal(parseKilaforsSauna(fixture, "2027-12-19"), null);
  assert.throws(() => parseKilaforsSauna(fixture.replace("Onsdag", "Torsdag"), "2026-12-13"), /date/);
  assert.throws(() => parseKilaforsSauna(fixture.replace("Öppettider bastu Jul", "Bassängtider Jul"), "2026-12-13"), /edition/);
  assert.throws(() => parseKilaforsSauna(fixture.replace("10.00–13.00", "10.00–13.00 kanske"), "2026-12-13"), /opening/);
  const old = section(), current = section();
  await collectKilaforsSauna(old, undefined, "2026-12-13", verifiedAt, async () => fixture, trySource);
  await collectKilaforsSauna(current, old, "2026-12-14", "2026-12-14T14:00:00Z", async () => { throw Error("offline"); }, trySource);
  assert.deepEqual(current.schedules, old.schedules);
  assert.equal(current.visit.notes[1], old.visit.notes[1]);
});
