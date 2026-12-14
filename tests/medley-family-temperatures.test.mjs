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

test("Lögarängsbadet applies each indoor measurement to its named pool", async () => {
  const loga = { id: "logarangsbadet", url: "https://www.medley.se/logarangsbadet/" };
  const familyUrl = loga.url + "bad/familjebad/";
  const contents = "<p>Den stora bassängen passar utmärkt för motionssimning och crawl. Bassängen är 50 x 25 meter och har ett djup på 23an på 1,2 - 2m och 25an på 2m. Denna bassäng har en temperatur på 27 grader.</p>"
    + "<p>Multibassängen är 11,5x12,5 meter med ett djup på 0-1,8 meter och höj- och sänkbar botten. Temperaturen håller 30 grader.</p>"
    + "<p>Hoppbassängen är 12,5x12,5 meter med ett djup på 3,8 meter och höj- och sänkbar botten. Temperaturen är 30 grader.</p>"
    + "<p>Undervisningsbassängen är 9x17meter med ett djup på 0 -1,8 meter och med höj- och sänkbar botten. Temperaturen i undervisningsbassängen är 33 grader.</p>"
    + "<p>Och för de allra minsta finns ett leklandskap, 0-40 cm, för vattenlek. Här har vattnet en temperatur på 32 grader.</p>";
  const refresh = async (facts, prior) => {
    const updated = { pools: [{ name: "50 m", kind: "lap", length: 50 }], sources: {} };
    await collectFamilyPoolTemperatures(loga, updated, prior, "<main/>", fetch(facts), trySource, stamp);
    return updated;
  };
  const first = await refresh(page(contents).replace(url, familyUrl));
  assert.deepEqual(first.pools.map(pool => [pool.name, pool.length]), [
    ["50 m", 50], ["Multibassäng", 12.5], ["Hoppbassäng", 12.5], ["Undervisningsbassäng", 17],
  ]);
  assert.equal(first.visit.notes.length, 5);
  assert.match(first.visit.notes[0], /1,2–2 meter i 23-metersdelen och 2 meter i 25-metersdelen/u);
  assert.equal(first.visit.links[0].url, familyUrl);
  assert.deepEqual(await refresh("", first), first);
  assert.equal((await refresh(page("<p>Temperaturen är 33 grader.</p>").replace(url, familyUrl), first)).visit, undefined);
});
test("Järfällabadet verifies exact pool measurements without changing opening hours", async () => {
  const local = { id: "jarfallabadet", url: "https://www.medley.se/jarfallabadet/" };
  const familyUrl = local.url + "bad/familjebad/";
  const contents = '<h1>Familjebad i Järfälla</h1><h3>Bassänger för lek och motion</h3>' +
    '<p>Den största simbassängen har olympiska mått, dvs 50x25 meter, och har plats för motionssim.</p>' +
    '<div class="fact-box"><h4>Fakta</h4><ul><li>Vattendjup 1.20-3.80 i stora bassängen</li>' +
    '<li>Multibassäng 0-2 m djup</li><li>Barnplask, djup 0-40 cm</li></ul></div>';
  const html = page(contents).replace(url, familyUrl);
  const hours = [{ label: "Motionssim", week: [] }];
  const refresh = async (input, prior, overview = "<main/>", checkedAt = stamp) => {
    const updated = { ...section(), hours };
    updated.pools[0].length = 50;
    await collectFamilyPoolTemperatures(local, updated, prior, overview, fetch(input), trySource, checkedAt);
    assert.deepEqual(updated.hours, hours);
    return updated;
  };
  const reviewed = await refresh(html);
  assert.equal(reviewed.visit.notes.length, 3);
  assert.equal(reviewed.pools[0].width, 25);
  assert.deepEqual(reviewed.pools[0].depth, [1.2, 3.8]);
  assert.deepEqual(reviewed.sources.poolMeasurements, { url: familyUrl, checkedAt: stamp });
  assert.equal(reviewed.visit.links[0].url, familyUrl);
  const later = "2026-12-03T13:00:00Z";
  assert.deepEqual(await refresh("", reviewed, "<main/>", later), reviewed);
  assert.deepEqual(await refresh(html, reviewed, null, later), reviewed);
  const conflict = html.replace("</ul>", "<li>Vattendjup 1.10-3.00 i stora bassängen</li></ul>");
  assert.deepEqual(await refresh(conflict, reviewed, "<main/>", later), reviewed);
  assert.equal((await refresh(conflict)).visit, undefined);
  assert.equal((await refresh(html.replace("Familjebad i Järfälla", "Familjebad i Täby"))).visit, undefined);
});
