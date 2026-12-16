import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";
import { plannedSwimWindows } from "../src/availability.ts";

const read = async file => JSON.parse(await readFile(new URL(file, import.meta.url), "utf8"));
const registry = await read("../data/registered-venues.json");
const ids = ["oxievangsbadet", "simhallsbadet-malmo"];
const [oxie, malmo] = ids.map(id => registry.find(f => f.id === id));
const seed = await read("../public/data/catalog.v1.json");
seed.facilities = seed.facilities.filter(f => ids.includes(f.id));
const oxieBody = `<main><h1>Badets olika delar</h1><h2>Undervisningsbassängen</h2>
<p>Undervisningsbassäng: 54 kvm, djup: 60–90 cm, lufttemperatur: 34 grader, vattentemperatur: 32 grader.</p>
<h2>Plaskbassängen</h2><p>Plaskbassängen: 6x2,5 m, djup: 45 cm, lufttemperatur: 34 grader, vattentemperatur: 32 grader.</p></main>`;
const closure = "Observera att hoppbassängen är stängd tills vidare på grund av renovering.";
const malmoBody = `<main><h1>Bassänger</h1><h2>50-metersbassäng</h2><ul><li>Vattentemperatur: 26–27 grader.</li></ul><p>På Simhallsbadet finns det en 50-metersbassäng, en undervisningsbassäng och en hoppbassäng.</p>
<h2>Undervisningsbassäng</h2><ul><li>Storlek: 12,45 x 10 meter.</li><li>Djup: 0,9 meter.</li><li>Vattentemperatur: 29–30 grader.</li></ul>
<h2>Hoppbassäng</h2><p>${closure}</p><ul><li>Storlek: 11,8 x 13,5 meter.</li><li>Djup: 4,3 meter.</li><li>Vattentemperatur: 26,5–27,5 grader.</li></ul></main>`;
const opt = [oxie.visitPages.find(page => page.title === "Badets olika delar"),
  malmo.visitPages.find(page => page.title === "Bassänger och mått")];
const day = "2026-12-11";
const now = new Date(day + "T10:00:00Z");
const get = (snapshot, id) => snapshot.facilities.find(f => f.id === id).sections[0];

async function replay(previous, bodies) {
  const sources = new Map([
    [oxie.hoursUrl, "<main><h2>Ordinarie öppettider</h2><p>Måndag-söndag: 09.00-20.00</p><p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december.</p><h2>Avvikande öppettider</h2><p>Stängt: Julafton.</p><p>60 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: bassänger stänger.</p></main>"],
    [oxie.url, "<main><p>Under vissa tider används två av fyra banor i stora bassängen för skolsim.</p></main>"],
    [malmo.url, "<main><p>Motionssim för privatpersoner mellan klockan 09.00–13.00 på vardagar. Receptionen stänger klockan 12.30.</p></main>"],
    ...opt.map(({ url }, i) => [url, bodies[i]]),
  ]);
  let calls = new Set();
  const result = await importRegistered(async url => {
    const body = sources.get(url);
    if (!body) throw new Error("Missing " + url);
    calls.add(url);
    return body;
  }, async (_label, run) => { try { return await run(); } catch { return undefined; } }, previous, now.toISOString(), day);
  return { facilities: result, calls };
}

test("Malmö physical basin notices never add timed pools or alter the planner", async () => {
  const baseline = await replay(seed, [undefined, "<main><h1>Bassänger</h1><h2>50-metersbassäng</h2><ul><li>Vattentemperatur: 26–27 grader.</li></ul></main>"]);
  const live = await replay(seed, [oxieBody, malmoBody]);
  for (const [i, id] of ids.entries()) {
    assert.ok(live.calls.has(opt[i].url));
    const a = get(live, id), b = get(baseline, id);
    for (const key of ["pools", "hours", "exceptions", "holidays", "schedules", "closure"]) assert.deepEqual(a[key], b[key], key);
    const plan = section => section.hours.flatMap(h => plannedSwimWindows(section, h, now,
      { date: day, minute: 660, duration: 30 }));
    assert.ok(plan(b).length > 0);
    assert.deepEqual(plan(a), plan(b));
    for (const { text } of opt[i].rules) assert.equal(a.visit.notes.filter(note => note === text).length, 1);
    assert.equal(a.visit.links.filter(link => link.url === opt[i].url).length, 1);
  }
  const outage = await replay(live, [undefined, undefined]);
  for (const id of ids) assert.deepEqual(get(outage, id).visit, get(live, id).visit);
  const reopened = await replay(live, [oxieBody, malmoBody.replace(closure, "Hoppbassängen renoverades.")]);
  assert.ok(get(reopened, malmo.id).visit.notes.includes(opt[1].rules[1].text));
  assert.ok(!get(reopened, malmo.id).visit.notes.includes(opt[1].rules[2].text));
});
