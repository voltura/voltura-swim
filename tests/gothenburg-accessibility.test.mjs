import assert from "node:assert/strict";
import test from "node:test";
import { collectGoteborgAccessibility } from "../scripts/goteborg-pools.mjs";
import { readFile } from "node:fs/promises";
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";

const checkedAt = "2026-12-10T12:00:00Z";

const rules = JSON.parse(await readFile(new URL("../data/accessibility-sources.json", import.meta.url), "utf8"));

const pages = {
  "lundbybadet": "<main><h2>Omklädning och bastu</h2>"
    + "<p>Ett könsneutralt omklädningsrum eller ett omklädningsrum med utrymme för rullstol och duschbrits finns kombiomklädningsrummet.</p>"
    + "<p>Vi tillhandahåller en mobil lift invid varmbassängen.</p>"
    + "<p>Du som ledsagare ansvarar för att hantera liften, personal finns tillgänglig vid frågor.</p><p>För tillgång till kombirummet prata med oss i receptionen så hjälper vi dig.</p></main>",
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
  "askims-simhall": { available: true, summary: rules["askims-simhall"].summary },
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

test("Valhallabadet main-hall adaptations stay unasserted until the TD panels can be replayed", () => {
  assert.equal(rules.valhallabadet, undefined);
  assert.ok(Object.entries(rules).some(([id, rule]) => id !== "valhallabadet" && /valhallabadet.*varmbadet/iu.test(rule.url)));
});

test("ordered Göteborg collectors keep independently sourced Lundby facts and a stable Askim flag", async () => {
  const facilities = [["lundbybadet", "Lundbybadet"], ["askims-simhall", "Askims simhall"]].map(([id, name]) => ({
    name, sections: [{ id, amenities: {}, visit: { notes: [], links: [] } }],
  }));
  const trySource = async (_label, read) => { try { return await read(); } catch { return undefined; } };
  const failed = async () => { throw new Error("Unavailable"); };
  const prior = new Map();
  const [lundby, askim] = facilities;
  const municipal = async (f, fetchPage) => {
    const [section] = f.sections;
    await collectGoteborgAccessibility(section, prior.get(section.id), { name: f.name,
      contactUrl: "https://goteborg.se/wps/portal/enheter/" + section.id + "/" }, fetchPage, trySource, checkedAt);
  };
  const body = (name, facts) => '<title>' + name + ' - Göteborgs Stad</title><main><h2>Tillgänglighet</h2>' + facts + '</main>';
  const l = () => body(lundby.name, '<p>Toaletter anpassade för personer med funktionsnedsättning finns i varje omklädningsrum.</p><p>I duschrummen finns duschstolar.</p>');
  const a = () => body(askim.name, pages["askims-simhall"].replace("<main>", "").replace("</main>", ""));
  const verify = fetchPage => refreshReviewedAccessibility(facilities, rules, prior, fetchPage, trySource, checkedAt);
  await municipal(lundby, l);
  await municipal(askim, a);
  await verify(async url => url === rules.lundbybadet.url ? pages.lundbybadet : pages["askims-simhall"]);
  const [ls] = lundby.sections, [as] = askim.sections;
  assert.match(ls.visit.notes.join(" "), /Varmbassängen har en mobil lift/u);
  assert.match(ls.visit.notes.join(" "), /i varje omklädningsrum.*duschstolar/u);
  assert.ok(ls.visit.links.some(({ url }) => url.endsWith("/sa-funkar-det-hos-oss")));
  assert.ok(ls.visit.links.some(({ url }) => url === rules.lundbybadet.url));
  assert.equal(as.amenities.accessible.available, true);
  assert.match(as.visit.notes.join(" "), /ingen ramp eller lift ner i vattnet/);
  for (const section of [ls, as]) prior.set(section.id, structuredClone(section));
  await municipal(lundby, failed);
  await municipal(askim, a);
  await verify(failed);
  assert.deepEqual(new Set(ls.visit.notes), new Set(prior.get(ls.id).visit.notes));
  assert.deepEqual(new Set(ls.visit.links.map(link => link.url)), new Set(prior.get(ls.id).visit.links.map(link => link.url)));
  assert.equal(as.amenities.accessible.available, true);
  assert.match(as.visit.notes.join(" "), /ingen ramp eller lift ner i vattnet/);
});
