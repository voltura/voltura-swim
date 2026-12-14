import assert from "node:assert/strict";
import test from "node:test";
import { parseMedley } from "../scripts/medley.mjs";
import { collectStockholmMedleyPoolFacts, retainStockholmMedleyPoolNotes } from "../scripts/medley-stockholm-pool-facts.mjs";

test("Solskiftesbadet scopes depth to the warm 12 m basin and keeps it through an outage", async () => {
  const venue={ id:"solskiftesbadet",url:"https://www.medley.se/solskiftesbadet/" };
  const url=venue.url+"tillganglighetsinformation-solskiftesbadet/";
  const body=text=>'<link rel="canonical" href="'+url+'"><main><h2>Simhallen</h2><p>'+text+"</p></main>";
  const proof="Här finns en 12-metersbassäng vars djup är mellan 90 cm till 1,5 m. I simhallen finns även en bubbelpool.";
  const priorStamp="2026-12-14T01:28:00Z", next="2026-12-14T02:00:00Z";
  const blank=()=>({ pools:[{kind:"teaching",name:"Varmbassängen"},{kind:"leisure",name:"Bubbelpoolen"}],
    sources:{}, visit:{notes:[], links:[]} });
  const safe=async(_,read)=>{try{return await read();}catch{return;}};
  const exact=blank();
  await collectStockholmMedleyPoolFacts(venue,exact,undefined,async()=>body(proof),safe,priorStamp);
  assert.deepEqual(exact.visit.notes,["12-metersbassängen är 0,9–1,5 m djup."]);
  assert.equal(exact.pools[0].length,12);
  assert.equal(exact.pools[1].length,undefined);
  assert.equal(exact.visit.links[0].url,url);
  const outage=blank();
  await collectStockholmMedleyPoolFacts(venue,outage,exact,async()=>{throw Error("offline");},safe,next);
  assert.deepEqual(outage,exact);
  const wrong=blank();
  await collectStockholmMedleyPoolFacts(venue,wrong,exact,async()=>body(proof.replace("12-metersbassäng","13-metersbassäng")),safe,next);
  assert.deepEqual(wrong.visit.notes,[]);
});

const today = "2026-12-03";
const checkedAt = today + "T19:00:00Z";
const home = '<script type="application/ld+json">{"geo":{"latitude":59.4,"longitude":18.1},"address":{"streetAddress":"Gatan 1"}}</script>';
const publicWeek = '<table><tbody><tr><td>Simhall</td>' + '<td class="closed">Stängt</td>'.repeat(7) + '</tr></tbody></table>';
const venue = id => ({ id, name: id, url: `https://www.medley.se/${id}/`, environment: "indoor" });
const page = (url, article) => `<link rel="canonical" href="${url}"><main><article>${article}</article></main>`;

test("Medley reads basin-specific teaching lengths and keeps Myrsjö's basins planned", () => {
  const solna = venue("solna-simhall");
  const facts = "<p>Nya Solna simhall invigdes i september 2022. I familjevänliga Solna simhall finns gott om plats i den stora 25 metersbassängen med 12 banor som håller 27 grader (djup 1,2-1,8 meter). Undervisningsbassängen som är 12x7,5 meter med 0,9 meters djup håller 29 grader. Simhallen har också en flexibel multibassäng med höj- och sänkbar botten. Den är 10x5 meter med 2 meters djup och håller 33 graders värme.</p>";
  const section = parseMedley(solna, home, publicWeek, page(solna.url + "bad/", facts), today, checkedAt).sections[0];
  assert.deepEqual(section.pools.map(pool => [pool.kind, pool.length, pool.temperature]), [
    ["lap", 25, [27, 27]], ["teaching", 12, [29, 29]], ["teaching", 10, [33, 33]],
  ]);
  assert.equal(section.pools[0].lanes, 12);
  assert.deepEqual(section.visit.notes, [
    "25-metersbassängen är 1,2–1,8 meter djup.",
    "Undervisningsbassängen är 12 × 7,5 meter och 0,9 meter djup.",
    "Multibassängen är 10 × 5 meter och har höj- och sänkbar botten. Maxdjupet är 2 meter.",
  ]);
  assert.equal(section.visit.links[0].url, solna.url + "bad/");

  const myrsjo = venue("myrsjo-badhus");
  const planned = "<p>1 motions- och träningsbassäng om 25 x 20 meter</p>"
    + "<p>12,5 meter multibassäng med höj- och sänkbar botten</p>"
    + "<p>1 familjebad med barnbassäng för de minsta och en undervisningsbassäng</p>"
    + "<p>8–10 simbanor</p><p>Vattnet håller härliga 28 - 34 °C grader.</p>";
  const facility = parseMedley(myrsjo, home + "<main><h1>Snart öppnar Myrsjö badhus</h1></main>", "",
    page(myrsjo.url + "bad/", planned), today, checkedAt);
  assert.equal(facility.upcoming, true);
  assert.deepEqual(facility.sections[0].pools.find(pool => pool.name === "Multibassäng"),
    { name: "Multibassäng", kind: "teaching", length: 12.5 });
  assert.equal(facility.sections[0].pools.some(pool => pool.lanes || pool.temperature), false);
});

test("Medley records named Söra depths and checks current Täby inventory before using built dimensions", () => {
  const sora = venue("sora-simhall");
  const taby = venue("taby-simhall");
  const parse = (facility, facts, url = facility.url + "bad/") =>
    parseMedley(facility, home, publicWeek, page(url, facts), today, checkedAt).sections[0].visit;
  const soraFacts = "<h3>Bassänger</h3><div><p>Vi har en stor bassäng på 25x12,4 meter med ett djup på 1,90 m och en undervisningsbassäng på 9x6 meter med ett djup på 70-80 cm.</p></div>"
    + "<h3>Barnplask</h3><div><p>Plaskbassängen är cirka 30 cm djup.</p></div>";
  const soraVisit = parse(sora, soraFacts);
  assert.deepEqual(soraVisit.notes, [
    "25-metersbassängen är 25 × 12,4 meter och 1,90 meter djup.",
    "Undervisningsbassängen är 9 × 6 meter och 70–80 centimeter djup.",
    "Barnplasket är cirka 30 centimeter djupt.",
  ]);
  assert.deepEqual(parse(sora, soraFacts, taby.url + "bad/").notes, []);
  const restored = { notes: [], links: [] };
  retainStockholmMedleyPoolNotes(sora, restored, soraVisit);
  assert.deepEqual(restored, soraVisit);
  const tabyFacts = "<h3>Bassänger</h3><div><p>Vi har 4 bassänger. Bland annat en 50x25 meter delbar simbassäng med 10 banor och två varma multibassänger med höj- och sänkbar botten</p></div>";
  const tabyVisit = parse(taby, tabyFacts);
  assert.equal(tabyVisit.notes.length, 2);
  assert.match(tabyVisit.links[0].url, /bilaga-1-referensprojektpdf/u);
  assert.deepEqual(parse(taby, tabyFacts.replace("två varma multibassänger", "en undervisningsbassäng")).notes, []);
});

test("Medley keeps the operator's weather-dependent readings approximate", async () => {
  const huvudsta = venue("huvudstabadet");
  const url = huvudsta.url + "bassangschema/";
  const blank = () => ({ sources: {}, pools: [
    { name: "barnbassäng", kind: "leisure" }, { name: "50-metersbassäng", kind: "lap", length: 50, lanes: 8 },
  ] });
  const refresh = async (html, prior, time) => {
    const section = blank();
    await collectStockholmMedleyPoolFacts(huvudsta, section, prior,
      async requested => { assert.equal(requested, url); return html; },
      async (_url, read) => html === undefined ? undefined : read(), time);
    return section;
  };
  const first = await refresh(page(url, "<h4>Fakta</h4><ul><li>Barnplask: Djup 15-34 cm, cirka 25 grader beroende på väderlek</li>"
    + "<li>50-metersbassäng: Undervisningsdel: Djup 60 cm, Bana 1-8 : Djup 120-180cm. Vattentemp cirka 25 grader beroende på väderlek.</li></ul>"),
  undefined, checkedAt);
  assert.deepEqual(first.pools.map(pool => [pool.temperature, pool.temperatureApproximate, pool.temperatureSource?.checkedAt]),
    [[undefined, 25, checkedAt], [undefined, 25, checkedAt]]);
  assert.equal(first.pools[1].lanes, 8);
  assert.deepEqual(await refresh(undefined, first, today + "T20:00:00Z"), first);
  assert.deepEqual(await refresh(page(url, "<h4>Fakta</h4><p>Vattentemperatur 25 grader</p>"), first, checkedAt), blank());
});

test("Nacka simhall refreshes both named pool depths and retains them only during source failures", async () => {
  const nacka = venue("nacka-simhall");
  const url = "https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/";
  const refresh = async (facts, prior, time) => {
    const section = { sources: {}, pools: [], visit: { notes: [], links: [] } };
    await collectStockholmMedleyPoolFacts(nacka, section, prior,
      async requested => { assert.equal(requested, url); return page(url, `<h2>Fakta</h2>${facts}`); },
      async (_url, read) => facts === undefined ? undefined : read(), time);
    return section;
  };
  const first = await refresh("<ul><li>6 simbanor, 25 meter, med bassängdjup 1,10 - 1,65 meter</li>"
    + "<li>Undervisningsbassäng med bassängdjup 0,60 - 1,00 meter</li><li>Vattentemperatur 27 - 29 grader</li></ul>",
  undefined, checkedAt);
  assert.deepEqual(first.visit.notes, ["25-metersbassängen är 1,10–1,65 meter djup.", "Undervisningsbassängen är 0,60–1,00 meter djup."]);
  assert.deepEqual(first.sources.poolMeasurements, { url, checkedAt });
  assert.deepEqual(await refresh(undefined, first, today + "T20:00:00Z"), first);
  const changed = await refresh("<p>Vattentemperatur 27 - 29 grader</p>", first, checkedAt);
  assert.deepEqual(changed.visit.notes, []);
  assert.equal(changed.sources.poolMeasurements, undefined);
});

test("Näckenbadet refreshes only the uniquely named municipal teaching pool temperature", async () => {
  const nack = venue("nackenbadet");
  const url = "https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/";
  const school = "https://www.nacka.se/uppleva--gora/simhallar/simskola_ansok/";
  const title = "Näckenbadet ligger vid Saltsjöbadens Idrottsplats, Neglingevägen 2 i Saltsjöbaden.";
  const exact = title + " Temperaturen i undervisningsbassängen är 27,5°C.";
  const other = "Nacka simhall ligger vid Nacka Sportcentrum. Temperaturen i undervisningsbassängen är 31°C.";
  const refresh = async (texts, prior, time) => {
    const section = { sources: {}, pools: [{ name: "Motionsbassäng", kind: "lap", temperature: [28, 28] }], visit: { notes: [], links: [] } };
    await collectStockholmMedleyPoolFacts(nack, section, prior, async request => {
      if (request === url) return page(url, "<h2>Anläggning</h2><p>Näckenbadet har tre bassänger: en motions- och träningsbassäng, en separat undervisningsbassäng med höj- och sänkbar botten samt en småbarnspool.</p>");
      assert.equal(request, school);
      if (!texts) throw Error("offline");
      return page(school, "<h2>Om simhallarna</h2>" + texts.map(text => "<p>" + text + "</p>").join(""));
    }, async (_url, read) => { try { return await read(); } catch { return undefined; } }, time);
    return section;
  };
  const first = await refresh([other, exact], undefined, checkedAt);
  assert.deepEqual(first.pools[0].temperature, [28, 28]);
  assert.deepEqual(first.pools[1].temperature, [27.5, 27.5]);
  assert.deepEqual(first.pools[1].temperatureSource, { url: school, checkedAt });
  assert.equal(first.pools[2].temperature, undefined);
  const old = await refresh(undefined, first, today + "T20:00:00Z");
  assert.deepEqual(old.pools[1], first.pools[1]);
  assert.equal((await refresh([other, exact, exact.replace("27,5", "29")], first, checkedAt)).pools[1].temperature, undefined);
});
