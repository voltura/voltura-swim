import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshAdmission } from "../scripts/admission.mjs";
import { importRegistered } from "../scripts/registered.mjs";

const data = async file => JSON.parse(await readFile(new URL("../data/" + file, import.meta.url), "utf8"));
const all = await data("admission-sources.json");
const id = "tibro-badhus";
const url = all[id][0].url;
const day = "2026-12-20";
const oldStamp = day + "T12:00:00Z";
const newStamp = day + "T13:00:00Z";
const rental = `<main><h1>Badhuset</h1><div class="article-editor"><p>Badhuset är öppet för bokning.</p>
<h2>Bokningar</h2><p>Badhuset är öppet för bokningar under perioden 28 september 2026 till och med den 1 juni 2027.</p>
<p>Kostnad bidragsberättigade föreningar från Tibro kommun: 105 kr/timma.<br>Kostnad privatpersoner, idrottsförbund och föreningar från andra kommuner: 315 kr/timma.</p>
<p>Bokning sker via <a href="https://tibro.rbok.se/#/KommunBokaResurser">Rbok</a>. Bokning godkänns tidigast 5 dagar innan bokning. Nyckel och passerkort kvitteras ut på Tibro Bibliotek tidigast 5 dagar innan din bokade tid. Medtag giltig legitimation, bud visar bådas legitimation.</p>
<p>Passerkort och nyckel återlämnas inom en vecka efter bokad tid.</p></div></main>`;
const scoped = label => label === url || label.startsWith("Tibro badhus");

test("Tibro uses two verified whole-pool rental rates, never general swim admission", async () => {
  const trySource = async (label, run) => scoped(label) ? run() : undefined;
  const fetchOfficial = async input => {
    assert.equal(input, url);
    return rental;
  };
  const raw = await importRegistered(fetchOfficial, trySource, { facilities: [] }, oldStamp, day);
  const facility = raw.find(item => item.id === id);
  const [section] = facility.sections;
  assert.deepEqual(section.hours, []);
  assert.equal(section.reservationOnly, true);
  assert.match(section.visit.notes.join("\n"), /fem dagar före bokningen/u);
  assert.match(section.visit.notes.join("\n"), /återlämnas|Lämna tillbaka passerkort/u);
  await refreshAdmission([facility], { [id]: all[id] }, new Map(), fetchOfficial, trySource, oldStamp, day);
  assert.equal(section.admission[0].title, "Timpriser för att hyra hela badhuset");
  assert.deepEqual(section.admission[0].prices, [
    "Kostnad bidragsberättigade föreningar från Tibro kommun: 105 kr/timma.",
    "Kostnad privatpersoner, idrottsförbund och föreningar från andra kommuner: 315 kr/timma.",
  ]);
  assert.equal(section.admission[0].checkedAt, oldStamp);
  assert.equal(section.booking[0].url, "https://tibro.rbok.se/#/KommunBokaResurser");
});

test("Tibro does not wipe the rent or entry instructions on transport or partial page failure", async () => {
  const trySource = async (label, run) => {
    if (!scoped(label)) return;
    try { return await run(); } catch { return undefined; }
  };
  const priorData = await importRegistered(async () => rental, trySource, { facilities: [] }, oldStamp, day);
  const prior = priorData.find(item => item.id === id);
  await refreshAdmission([prior], { [id]: all[id] }, new Map(), async () => rental, trySource, oldStamp, day);
  const previous = prior.sections[0];
  const partial = rental.replace(/<br>Kostnad privatpersoner[^<]+/u, "")
    .replace(/<p>Passerkort och nyckel återlämnas[^<]+<\/p>/u, "");
  for (const fetchOfficial of [async () => { throw new Error("HTTP 503"); }, async () => partial]) {
    const next = await importRegistered(fetchOfficial, trySource, { facilities: [prior] }, newStamp, day);
    const facility = next.find(item => item.id === id);
    assert.deepEqual(facility.sections[0].visit.notes, previous.visit.notes);
    await refreshAdmission([facility], { [id]: all[id] }, new Map([[id, previous]]),fetchOfficial,trySource,newStamp,day);
    assert.deepEqual(facility.sections[0].admission, previous.admission);
    assert.equal(facility.sections[0].admission[0].checkedAt, oldStamp);
  }
});
