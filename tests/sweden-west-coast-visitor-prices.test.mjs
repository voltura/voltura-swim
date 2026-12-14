import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

const varberg = venues.find(v => v.id === "varbergs-kallbadhus");
const rehab = venues.find(v => v.id === "stromstads-rehabbassang");
const project = varberg.visitPages.at(-1);
const price = rehab.visitPages.at(-1);
const initialSources = new Map([
  [varberg.url, "<main><h1>Kallbadhuset</h1><p>Kallbadhuset i Varberg. Förutom bastu och kalla havsbad.</p></main>"],
  [project.url, "<main><h1>Renovering och underhåll - Kallbadhuset</h1><p>Vi förlänger också alla årskort och klippkort som är giltiga under renoveringen, så att de kan utnyttjas fullt ut.</p></main>"],
  [rehab.url, `<h1>Rehabbassäng</h1><div class="page_container_inner">
    <h3>Välkommen till Rehabbassängen!</h3>
    <p>Bassängen är tillgänglig för dig med särskilda behov av vattenträning och rehabilitering.</p>
    <p><strong>Öppettider:</strong></p><p>Måndag 08.00 – 11.00</p><p>Tisdag 15.00 – 18.00</p><p>Onsdag 08.00 – 11.00</p>
    <p>Torsdag 13.00 – 16.00</p><p>Fredag 08.00 – 11.00</p>
    <p><strong>Entrépriser: Klippkort 10 ggr:</strong></p><p>Pensionär 60 kr 450 kr</p><p>Vuxen 75 kr 595 kr</p>
    <p>Ungdom 7-19 år 50 kr 350 kr</p><p>Barn 2-6 år 40 kr 300 kr</p><p>Vattengympa 89 kr 695 kr</p>
    </div>`],
]);
const ids = new Set([varberg.id, rehab.id]);
async function collect(sources, previous) {
  const result = await importRegistered(async url => {
    if (!sources.has(url)) throw Error("No fixture for " + url);
    return sources.get(url);
  }, async (_, run) => { try { return await run(); } catch { return undefined; } },
  previous ? { facilities: previous } : undefined, "2026-12-14T04:31:01.102Z", "2026-12-14");
  return result.filter(facility => ids.has(facility.id));
}
const section = (facilities, venue) => facilities.find(facility => facility.id === venue.id).sections[0];

test("Varberg pass extensions and Strömstad rehab single prices require their exact operator evidence", async () => {
  const prior = await collect(initialSources);
  const passNote = project.rules[0].text;
  const priceNote = price.rules[0].text;
  assert.ok(section(prior, varberg).visit.notes.includes(passNote));
  assert.ok(section(prior, rehab).visit.notes.includes(priceNote));
  assert.doesNotMatch(priceNote, /595|450|350|300|89/);

  const outdated = new Map(initialSources);
  outdated.set(project.url, outdated.get(project.url).replace(/Renovering och underhåll - Kallbadhuset/, "Annan anläggning"));
  outdated.set(rehab.url, outdated.get(rehab.url).replace("Vuxen 75 kr 595 kr", "Vuxen 80 kr 595 kr"));
  const changed = await collect(outdated, prior);
  assert.ok(!section(changed, varberg).visit.notes.includes(passNote));
  assert.ok(!section(changed, rehab).visit.notes.includes(priceNote));
  assert.deepEqual(section(changed, rehab).hours, section(prior, rehab).hours);

  const outage = await collect(new Map(), prior);
  assert.ok(section(outage, varberg).visit.notes.includes(passNote));
  assert.ok(section(outage, rehab).visit.notes.includes(priceNote));
});
