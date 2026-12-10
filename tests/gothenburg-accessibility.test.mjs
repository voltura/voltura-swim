import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";

const checkedAt = "2026-12-10T12:00:00Z";

const rules = JSON.parse(await readFile(new URL("../data/accessibility-sources.json", import.meta.url), "utf8"));

const pages = {
  "lundbybadet": "<main><h2>Omklädning och bastu</h2>"
    + "<p>Ett könsneutralt omklädningsrum eller ett omklädningsrum med utrymme för rullstol och duschbrits finns kombiomklädningsrummet.</p>"
    + "<p>Vi tillhandahåller en mobil lift invid varmbassängen.</p>"
    + "<p>Du som ledsagare ansvarar för att hantera liften, personal finns tillgänglig vid frågor.</p></main>",
  "angered-arena": "<main><h2>Tillgänglighet</h2>"
    + "<p>Två flexomklädningsrum. Dessa är till för personer med funktionsnedsättning och deras ledsagare.</p>"
    + "<p>Undervisnings- och rehabbassängen har höj- och sänkbar botten.</p>"
    + "<p>En höj- och sänkbar hiss till bassängen.</p>"
    + "<p>En lift i simhallen, som hanteras av personalen, för att hjälpa besökaren upp och ner i vattnet.</p></main>",
  "askims-simhall": "<main>"
    + "<p>Det finns inget eget omklädningsrum för personer med funktionsnedsättning.</p>"
    + "<p>Det finns ingen ramp eller lift ner i vattnet.</p>"
    + "<p>Toaletter anpassade för personer med funktionsnedsättning finns i omklädningsrummen för dam samt herr och ute vid receptionen.</p>"
    + "<p>I duschrummen finns duschstolar.</p></main>",
  "karra-simhall": "<main>"
    + "<p>Det finns inget eget omklädningsrum för personer med funktionsnedsättning.</p>"
    + "<p>Det finns en ramp ned i 25-metersbassängen och undervisningsbassängen. Lift saknas.</p>"
    + "<p>Toaletter anpassade för personer med funktionsnedsättning finns i anslutning till varje omklädningsrum och i foajén.</p></main>",
};

const expected = {
  "lundbybadet": { available: true, summary: rules["lundbybadet"].summary },
  "angered-arena": { available: true, summary: rules["angered-arena"].summary },
  "askims-simhall": { available: false, summary: rules["askims-simhall"].summary },
  "karra-simhall": { available: true, summary: rules["karra-simhall"].summary },
};

test("Göteborg reviewed accessibility rules carry verified lift, ramp and changing-room facts", async () => {
  const facilities = Object.keys(pages).map(id => ({
    name: id,
    sections: [{ id, amenities: {}, visit: { notes: [], links: [] } }],
  }));
  facilities.push({ name: "Untouched", sections: [{ id: "elsewhere", amenities: {}, visit: { notes: [], links: [] } }] });
  const fetchOfficial = async url => {
    const id = Object.keys(pages).find(key => rules[key].url === url);
    assert.ok(id, `unexpected fetch ${url}`);
    return pages[id];
  };
  const trySource = async (_label, read) => {
    try { return await read(); } catch { return undefined; }
  };
  await refreshReviewedAccessibility(facilities, rules, new Map(), fetchOfficial, trySource, checkedAt);
  for (const facility of facilities.slice(0, -1)) {
    const section = facility.sections[0];
    const want = expected[facility.name];
    assert.deepEqual(section.amenities.accessible,
      { available: want.available, source: { url: rules[facility.name].url, checkedAt } }, facility.name);
    assert.ok(section.visit.notes.includes("Tillgänglighet – " + want.summary), facility.name);
    assert.ok(section.visit.links.some(link => link.url === rules[facility.name].url), facility.name);
  }
  assert.deepEqual(facilities.at(-1).sections[0].amenities, {});
  assert.deepEqual(facilities.at(-1).sections[0].visit, { notes: [], links: [] });

  // A source outage retains the reviewed facts with their original date.
  const verified = facilities.slice(0, -1).map(facility => structuredClone(facility.sections[0]));
  const previousSections = new Map(verified.map(section => [section.id, structuredClone(section)]));
  const outage = async () => { throw new Error("Unavailable"); };
  await refreshReviewedAccessibility(facilities, rules, previousSections, outage, trySource, "2026-12-11T12:00:00Z");
  facilities.slice(0, -1).forEach((facility, index) => {
    assert.deepEqual(facility.sections[0], verified[index], facility.name);
  });
});

test("Valhallabadet main-hall inventory rule uses the mapped Tillgänglighetsdatabasen record", async () => {
  const rule = rules["valhallabadet"];
  assert.equal(rule.url, "https://www.t-d.se/sv/TD3/Avtal/Goteborgs-stad/Valhallabadet/");
  assert.ok(rule.inventory.some(check => check.path.includes("Allmän information")));
  assert.ok(rule.inventory.some(check => check.path.join(" ").includes("Två ramper med vilplan")));
  assert.match(rule.summary, /Inventeringen omfattar inte bassängrummet/);
  const source = await readFile(new URL("../scripts/td-accessibility-source.mjs", import.meta.url), "utf8");
  assert.ok(source.includes('"/sv/TD3/Avtal/Goteborgs-stad/Valhallabadet/"'));
  assert.ok(source.includes('"1003/10276"'));
});
