import test from "node:test";
import assert from "node:assert/strict";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };

// Collector-cap vs seed validTo alignment (worker-d-1117-r7 audit).
// Seed programmes extended to 2027-02-28 this cycle must not be
// shortened by a collector edition ending earlier, and seed
// programmes running past a collector cap must block refresh
// (preserve last-good) instead of being silently truncated.
const now = new Date("2026-12-12T12:00:00Z");
const facility = id => seed.facilities.find(f => f.id === id);
const entry = id => finnishPools.find(e => e.id === id);
// Collector-shaped output: seed week/kinds/exceptions, collector cap.
const simulated = (id, validTo) => {
  const section = facility(id).sections[0];
  return { hours: section.hours.map(h => ({ ...h, validTo,
             source: { url: entry(id).url, checkedAt: now.toISOString() } })),
           exceptions: section.exceptions };
};

test("2027-02-28 seed venues: collector cap aligned, ownsPrevious accepts", () => {
  for (const id of ["fi-savitaipaleen-uimahalli", "fi-tammisaaren-uimahalli",
                    "fi-kaupinojan-sauna-tampere", "fi-kulttuurisauna-helsinki",
                    "fi-sataman-viilu-sauna-jyvaskyla"]) {
    const route = entry(id), section = facility(id).sections[0];
    assert.ok(section.hours.every(h => h.validTo === "2027-02-28"), id);
    if (route.through) assert.equal(route.through, "2027-02-28", id);
    else assert.throws(() => route.parse("", { url: route.url,
      checkedAt: "2027-03-01T09:00:00Z" }, id), /needs review/u, id);
    assert.equal(route.ownsPrevious(section, simulated(id, "2027-02-28"), now), true, id);
    assert.equal(route.ownsPrevious(section, simulated(id, "2027-01-31"), now), false, id);
  }
  for (const id of ["fi-kaupinojan-sauna-tampere", "fi-kulttuurisauna-helsinki"])
    assert.equal(entry(id).matches(facility(id), facility(id).sections[0]), true, id);
});

test("Olosauna seed on sibling operator pages routes and owns", () => {
  const route = entry("fi-olosauna"), section = facility("fi-olosauna").sections[0];
  assert.equal(route.through, "2027-02-28");
  assert.equal(route.matches(facility("fi-olosauna"), section), true);
  assert.equal(route.matches(facility("fi-olosauna"),
    { ...section, sources: { hours: { url: "https://example.com/",
      checkedAt: section.sources.hours.checkedAt } } }), false);
  const source = { url: route.url, checkedAt: now.toISOString() };
  const home = '<title>Olosauna | Moderni kyläsauna</title><link rel="canonical" href="' + route.url +
    '"><body>Katso aukioloajat Olosauna on ympärivuotisesti lämmin. Tilavuokra Yksityisvarauksia saa täältä' +
    '<footer><h4>Avoinna</h4><p>MA-TO <span>14-21</span><br>PE <span>14-22<br></span>LA <span>12-22</span><br>SU 12–18</p></footer></body>';
  const xmas = '<title>Joulun aukioloajat - Olosauna</title><link rel="canonical" href="' + route.extraUrl + '"><body>' +
    "Jouluaatto to 24.12. Avoinna klo 9–17 Aikuiset 32 €, lapset 28 €, hintaan sisältyy glögitarjoilu " +
    "Joulupäivä pe 25.12. Avoinna klo 10–15 Aikuiset 32 €, lapset 28 €, hintaan sisältyy glögitarjoilu " +
    "Tapaninpäivä la 26.12. Avoinna klo 12–22 Normaalihinnat: aikuiset 28 €, lapset 22 € Luitko jo nämä? Poikkeusaikataulu 2.12.</body>";
  const parsed = route.parse(home, source, route.id, xmas);
  assert.equal(parsed.hours[0].validTo, "2027-02-28");
  assert.equal(route.ownsPrevious(section, parsed, now), true);
  // Exactness: a mutated seed note or a shorter edition still blocks.
  const mutated = { ...section, hours: section.hours.map(h =>
    ({ ...h, notes: [...h.notes, "extra"] })) };
  assert.equal(route.ownsPrevious(mutated, parsed, now), false);
  assert.equal(route.ownsPrevious(section,
    { ...parsed, hours: parsed.hours.map(h => ({ ...h, validTo: "2027-01-31" })) }, now), false);
});

test("seed past collector cap blocks refresh instead of shortening", () => {
  // [id, collector cap, seed max validTo]
  for (const [id, cap, seedMax] of [
    ["fi-pietarsaaren-uimahalli", "2027-01-31", "2027-05-31"],
    ["fi-porin-keskustan-uimahalli", "2027-01-31", "2027-06-03"],
    ["fi-meri-porin-uimahalli", "2027-01-31", "2027-04-29"],
    ["fi-vaasan-uimahalli", "2027-01-31", "2027-05-31"],
    ["fi-hervannan-uimahalli", "2026-12-31", "2027-01-31"],

  ]) {
    const route = entry(id), section = facility(id).sections[0];
    assert.equal(section.hours.map(h => h.validTo).sort().at(-1), seedMax, id);
    assert.equal(route.ownsPrevious(section, simulated(id, cap), now), false, id);
    // Coverage-only guard: extending the collector to the seed proof
    // (same kinds, exceptions retained) unblocks refresh.
    assert.equal(route.ownsPrevious(section, simulated(id, seedMax), now), true, id);
  }
  // Orimattila only publishes a 2026 timetable. Simulate a later
  // independently verified programme to ensure the guard still protects it.
  const id = "fi-orimattilan-uimahalli";
  const current = facility(id).sections[0];
  const december = simulated(id, "2026-12-31");
  assert.deepEqual(current.hours.map(h=>h.validTo), ["2026-12-31"]);
  assert.equal(entry(id).ownsPrevious(current, december, now), true);
  const extended = {...current, hours:[...current.hours,
    {...current.hours[0], validFrom:"2027-01-01",validTo:"2027-01-31"}]};
  assert.equal(entry(id).ownsPrevious(extended, december, now), false);
  // Pietarsaari collector is swim-only; dropping the seed entry
  // programme blocks even at full validity.
  const pietarsaari = simulated("fi-pietarsaaren-uimahalli", "2027-05-31");
  pietarsaari.hours = pietarsaari.hours.filter(h => h.kind === "swim");
  assert.equal(entry("fi-pietarsaaren-uimahalli")
    .ownsPrevious(facility("fi-pietarsaaren-uimahalli").sections[0], pietarsaari, now), false);
});
