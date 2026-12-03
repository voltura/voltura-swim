import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { familyPoolTemperatures, collectFamilyPoolTemperatures } from "../scripts/medley-family-temperatures.mjs";

const venue = { id: "centralbadet", url: "https://www.medley.se/centralbadet/" };
const url = venue.url + "bad/familjebad/";
const section = () => ({ pools: [{ name: "25 m", kind: "lap", length: 25 }, { name: "Barnbassäng", kind: "leisure" }], sources: {} });
const page = text => '<link rel="canonical" href="' + url + '"><main><article>' + text + '</article></main>';
const stamp = "2026-12-03T12:00:00Z";
const paired = "<p>I stora bassängen och äventyret är vattentemperaturen ca 28ºC, i undervisningsbassängen och Croco Island ca 30ºC.</p>";
const fetch = content => async () => content;
const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };

test("Medley family-bath temperatures are attributed to the named basins; withdrawal and outage remain distinguishable", async () => {
  const first = section();
  await collectFamilyPoolTemperatures(venue, first, undefined, "<main/>", fetch(page(paired)), trySource, stamp);
  assert.deepEqual(first.pools.map(p=>[p.name,p.temperature]), [["25 m",[28,28]],["Croco Island",[30,30]],["Äventyrsbad",[28,28]],["Undervisningsbassäng",[30,30]]]);
  assert.equal(first.pools[0].length,25);
  assert.deepEqual(first.sources.details,{url,checkedAt:stamp});
  const outage = section(), later = "2026-12-03T13:00:00Z";
  await collectFamilyPoolTemperatures(venue, outage, first, "<main/>", fetch("<main>Redirected</main>"), trySource, later);
  assert.deepEqual(outage, first);
  const updated = section();
  await collectFamilyPoolTemperatures(venue, updated, first, "<main/>", fetch(page("<p>Vattentemperatur 28-30 °C</p>")), trySource, later);
  assert.deepEqual(updated, section());
});

test("Medley family-bath prose skips conflicting, generic and activity-specific figures", () => {
  const p = content => load(page(content));
  const two = "<p>Här finns två multibassänger med 32-33 graders värme.</p>";
  const injection = "<p>Tidigare fanns två multibassänger med 35-36 graders värme.</p><p>Vattentemperatur 27-36°C</p>";
  assert.deepEqual(familyPoolTemperatures(p(two + injection)), [{name:"Multibassäng",kind:"teaching",temperature:[32,33],quantity:2}]);
  assert.deepEqual(familyPoolTemperatures(p(two + "<p>Multibassängen är grund. Temperaturen är 35 grader.</p>")), []);
  const split = "<p>Den största simbassängen har olympiska mått, dvs 50x25 meter. Bassängen är delbar på mitten till 25x25 och 23,5x25 meter och håller 28 graders temperatur.</p>";
  assert.deepEqual(familyPoolTemperatures(p(split)), [{name:"Simbassäng",kind:"lap",temperature:[28,28]}]);
});

test("Täby's family fact box gives three named depths alongside the separate adult hot-tub reading", async () => {
  const taby = { id: "taby-simhall", url: "https://www.medley.se/taby-simhall/" };
  const familyUrl = taby.url + "bad/familjebad/";
  const contents = '<ul class="fact-box"><li>Vattentemperatur 30-34° (vuxenbubbelpool 36)</li><li>Barnplask, djup 0,2 meter</li>'
    + "<li>Bassäng med strömkanal och vattenfall 1,2 meter djup</li><li>Barnbubbelpool 0,5 meter</li><li>Vuxenbubbelpool 36°</li></ul>";
  const refresh = async (facts, prior) => {
    const updated = section();
    await collectFamilyPoolTemperatures(taby, updated, prior, "<main/>", fetch(facts), trySource, stamp);
    return updated;
  };
  const first = await refresh(page(contents).replace(url, familyUrl));
  assert.deepEqual(first.visit.notes, ["Barnplasket är 0,2 meter djupt.", "Bassängen med strömkanal och vattenfall är 1,2 meter djup.",
    "Barnbubbelpoolen är 0,5 meter djup."]);
  assert.equal(first.visit.links[0].url, familyUrl);
  assert.deepEqual(first.pools.filter(pool => pool.temperature).map(pool => [pool.name, pool.temperature]), [["Vuxenbubbelpool", [36, 36]]]);
  assert.deepEqual(await refresh("", first), first);
  assert.deepEqual(await refresh(page("<p>Vattentemperatur 30–34 °C.</p>").replace(url, familyUrl), first), section());
});
