import assert from "node:assert/strict";
import test from "node:test";
import { city, parseSection } from "../scripts/stockholm.mjs";

const checkedAt = "2026-12-03T19:58:00Z";

function parsePoolPage(id, facts, image) {
  const path = id === "nalstabadet" ? "/trana-gymma-simma/" : "/hitta-utomhusbassang/utomhusbassang/";
  const url = `${city}${path}${id}/`;
  const html = `<main><h1>${id}</h1>${image ? `<img src="${image}">` : ""}
    <p>Anläggningen är stängd för säsongen.</p>
    <h2>Fakta om anläggningen</h2><ul>${facts.map(fact => `<li>${fact}</li>`).join("")}</ul></main>`;
  return parseSection(html, { id, url, name: id, environment: "outdoor" }, checkedAt);
}

test("Nälstabadet’s official photograph corroborates eight lengthwise lanes in its 50-metre pool", () => {
  const photo = "/siteassets/motionera-simma-och-trana/simhallar/nalstabadet/nalstabadet.jpg";
  const facts = ["Året-runt-öppen 50-metersbassäng med tält över sig.<br>Djup 1,1–1,8 meter, temperatur 27 grader.",
    "Undervisningsbassäng utomhus (bara öppen under sommaren)"];
  const { pools, visit } = parsePoolPage("nalstabadet", facts, `/optimized/c2x1_medium${photo}?format=jpeg`);
  assert.equal(pools[0].lanes, 8);
  assert.equal(pools[0].lanesSource.url, city + photo);
  assert.deepEqual(pools[0].temperature, [27, 27]);
  assert.ok(visit.notes.includes("50-metersbassängen har tält över sig. Djup 1,1–1,8 meter."));
  assert.equal(pools[1].lanes, undefined);
  assert.equal(parsePoolPage("nalstabadet", facts).pools[0].lanes, undefined);
  assert.equal(parsePoolPage("nalstabadet", ["50-metersbassäng med 6 simbanor."], photo).pools[0].lanes, 6);
});

test("Vanadisbadet keeps the contractor’s 10-metre basin separate from the splash pool", () => {
  const lap = "25-meters bassäng, djup 0,9–1,9 meter";
  const child = "Barnbassäng, djup 0,6–1,15 meter";
  const splash = "Plaskbassäng för de minsta";
  const { pools, visit } = parsePoolPage("vanadisbadet", [lap, child, splash]);
  assert.deepEqual(pools.map(pool => pool.length), [25, 10, undefined]);
  assert.deepEqual(visit.notes, ["25-meters bassäng. Djup 0,9–1,9 meter.", "Barnbassäng. Djup 0,6–1,15 meter."]);
  assert.ok(visit.links.some(link => link.url.endsWith("/arcona-rustar-upp-vanadisbadet-970259")));
  assert.equal(parsePoolPage("vanadisbadet", [lap, child]).pools[1].length, undefined);
  assert.equal(parsePoolPage("vanadisbadet", [lap, "Barnbassäng, 11 meter lång", splash]).pools[1].length, 11);
});

test("Stockholm reads outdoor depths from named basin facts rather than visitor guidance", () => {
  const cases = [
    ["eriksdalsbadets-utomhusbassanger", ["50-metersbassäng avsedd för motionssim och lek, djup 190 cm",
      "25-metersbassäng, djup 150 cm", "undervisningsbassäng, 17 meter lång, djup 75 cm", "plaskdamm, djup 25 cm"],
    ["50-metersbassäng. Djup 190 cm.", "25-metersbassäng. Djup 150 cm.", "Undervisningsbassäng. Djup 75 cm.", "Plaskdamm. Djup 25 cm."]],
    ["nytorpsbadet", ["25-metersbassäng, djup 0,9–1,3 meter.", "Plaskdamm."], ["25-metersbassäng. Djup 0,9–1,3 meter."]],
    ["kampementsbadet", ["25-metersbassäng, djup 0,90–1,40 meter.", "Plaskdamm."], ["25-metersbassäng. Djup 0,90–1,40 meter."]],
  ];
  for (const [id, facts, expected] of cases) assert.deepEqual(parsePoolPage(id, facts).visit.notes, expected);

  const id = "nytorpsbadet", url = `${city}/hitta-utomhusbassang/utomhusbassang/${id}/`;
  const html = `<main><h1>Nytorpsbadet</h1><p>Anläggningen är stängd för säsongen.</p>
    <h2>Fakta om anläggningen</h2><ul><li>25-metersbassäng</li></ul>
    <h2>Bra att veta</h2><ul><li>25-metersbassäng, djup 1,9 meter.</li></ul></main>`;
  assert.deepEqual(parseSection(html, { id, url, name: id, environment: "outdoor" }, checkedAt).visit.notes, []);
});

test("Reviewed city photographs establish outdoor lane counts for the pictured basin", () => {
  const sections = [
    parsePoolPage("eriksdalsbadets-utomhusbassanger", [
      "50-metersbassäng avsedd för motionssim och lek, djup 190 cm",
      "25-metersbassäng, djup 120 cm",
    ]),
    parsePoolPage("vanadisbadet", ["25-meters bassäng, djup 0,9–1,9 meter", "Barnbassäng, djup 0,6–1,15 meter"]),
  ];
  assert.deepEqual(sections.map(section => section.pools.map(pool => pool.lanes)), [[8, undefined], [4, undefined]]);
  assert.ok(sections[0].pools[0].lanesSource.url.endsWith("eriksdalsbadet-reviderat-inriktningsbeslutpdf?downloadMode=open#page=4"));
  assert.ok(sections[1].pools[0].lanesSource.url.endsWith("projektdirektiv-vanadisbadet2226501-0pdf?downloadMode=open#page=4"));
  assert.ok(sections.every(section => section.closure && !section.schedules.some(schedule => schedule.windows?.length)));
  assert.equal(parsePoolPage("eriksdalsbadets-utomhusbassanger", ["25-metersbassäng"]).pools[0].lanes, undefined);
  assert.equal(parsePoolPage("vanadisbadet", ["25-meters bassäng med 5 simbanor"]).pools[0].lanes, 5);
});

test("Hägerstensbadet reports its large pool dimensions and diving rule together", () => {
  const largePool = "Stora bassängen är 25 meter lång och 12,5 meter bred. Bottendjupet är endast 1–1,40 meter, vilket innebär att dykförbud gäller på Hägerstensbadet.";
  const { pools, visit, amenities } = parsePoolPage("hagerstensbadet", [largePool, "Plaskdamm."]);
  assert.deepEqual(pools.map(pool => pool.length), [25, undefined]);
  assert.ok(visit.notes.includes(largePool));
  assert.ok(pools.every(pool => pool.temperature === undefined));
  assert.deepEqual(amenities.divingTower, {
    available: false,
    source: { url: city + "/hitta-utomhusbassang/utomhusbassang/hagerstensbadet/", checkedAt },
  });
  const poolOnlyRule = largePool.replace("på Hägerstensbadet", "i stora bassängen");
  assert.equal(parsePoolPage("hagerstensbadet", [poolOnlyRule, "Plaskdamm."]).amenities.divingTower, undefined);
  assert.equal(parsePoolPage("nytorpsbadet", [largePool, "Plaskdamm."]).amenities.divingTower, undefined);
});

test("Stockholm outdoor visit notes distinguish lifesaving-trained staff from active pool supervision", () => {
  const rules = {
    hagerstensbadet: "Ingen badbevakning förekommer, men livräddningskunnig personal finns på området under öppettiderna.",
    nytorpsbadet: "Ingen badbevakning förekommer men livräddningskunnig personal finns på området under ovanstående öppettider.",
  };
  for (const [id, rule] of Object.entries(rules)) {
    const url = `${city}/hitta-utomhusbassang/utomhusbassang/${id}/`;
    const section = parseSection(`<main><h1>Utomhusbad</h1><p>Anläggningen är stängd för säsongen.</p>
      <h2>Bra att veta</h2><ul><li>${rule}</li></ul></main>`, { id, url, name: id, environment: "outdoor" }, checkedAt);
    assert.ok(section.visit.notes.includes(rule));
    assert.equal(section.sources.facts.url, url);
    assert.ok(section.closure);
  }
});
