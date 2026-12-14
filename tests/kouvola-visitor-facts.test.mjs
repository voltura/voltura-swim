import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const selected = ["fi-inkeroisten-uimahalli", "fi-kuusankosken-uimahalli", "fi-valkealatalon-uimahalli", "fi-urheilupuiston-uimahalli"];
const proof = "2026-12-11T08:05:28.471Z";
const now = new Date("2026-12-11T12:00:00Z");
const review = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
review.facilities = review.facilities.filter(f => selected.includes(f.id));
delete review.cardThumbnails;
const read = (from,id) => from.facilities.find(candidate => candidate.id === id).sections[0];
const collect = old => refreshNordicCatalogue(old, { now, reviewedSeed:review, canStartSource:() => false,
  fetchImpl: async () => assert.fail("Visitor facts must not fetch hours"), report() {} });

function prior() {
  const initial = structuredClone(review);
  for (const id of selected.slice(0,3)) {
    const s = read(initial,id);
    s.visit.notes = ["Vanha kävijätieto."];
    delete s.sources.visit;
    s.hours = [{ label:"Olemassa oleva yleisöuinti", kind:"swim", source:{url:s.website,checkedAt:now.toISOString()}, notes:[],
      week:Array(7).fill([{start:600,end:900}]) }];
    s.exceptions = [{from:"2026-12-24",to:"2026-12-24",kind:"swim",intervals:[]}];
    for (const key of Object.keys(s.amenities)) if (s.amenities[key].source?.checkedAt === proof) s.amenities[key] = {available:null};
  }
  return initial;
}

test("Kouvola reviewed facts preserve pool records, holiday hours, source timestamps, photos and unopened hall", async () => {
  const initial = prior(), out = await collect(initial);
  assert.equal(out.facilities.length,4);
  for (const id of selected.slice(0,3)) {
    const next = read(out,id), prev = read(initial,id);
    for (const key of ["hours","holidays","exceptions","schedules","pools","poolCount","photos","admission","environment","closure","booking"]) assert.deepEqual(next[key],prev[key],`${id}: ${key}`);
    assert.deepEqual(next.sources.hours,prev.sources.hours);
    assert.deepEqual(next.sources.poolMeasurements,prev.sources.poolMeasurements);
    assert.equal(next.sources.visit.checkedAt,proof);
    assert.equal(next.visit.notes.length,id === selected[2] ? 6 : 7); // existing + reviewed notes
    assert.ok(next.visit.notes.includes("Vanha kävijätieto."));
    assert.ok(next.visit.links.some(x => x.url.endsWith(`${id.slice(3)}/`)));
    assert.ok(next.visit.links.some(x => x.url.endsWith("/uimahallien-hinnasto/")));
    assert.equal(next.amenities.gym.available,true);
    assert.deepEqual(next.amenities.accessible,prev.amenities.accessible);
  }
  assert.equal(read(out,selected[0]).amenities.hotTub.available,true);
  assert.match(read(out,selected[1]).visit.notes.join(" "), /pääaltaassa.*allashissi/u);
  assert.match(read(out,selected[1]).visit.notes.join(" "), /22 € hallimaksun lisäksi/u);
  assert.match(read(out,selected[1]).visit.notes.join(" "), /sulkeutuu uuden Urheilupuiston uimahallin avautuessa/u);
  const val = read(out,selected[2]);
  assert.equal(val.amenities.sauna.available,true);
  assert.equal(val.amenities.hotTub.available,null);
  assert.match(val.visit.notes.join(" "), /Rantasaunan tiedot eivät ole sisäuimahallin aukioloaikoja/u);
  assert.deepEqual(read(out,selected[3]),read(initial,selected[3]));
});

test("newer reviewed visitor notes and negative amenity findings retain precedence", async () => {
  const initial = prior(), s = read(initial,selected[1]);
  s.sources.visit = {url:s.website,checkedAt:now.toISOString()};
  s.amenities.hotTub = {available:false,source:s.sources.visit};
  const result = await collect(initial), current = read(result,selected[1]);
  assert.deepEqual(current.visit,s.visit);
  assert.deepEqual(current.amenities.hotTub,s.amenities.hotTub);
  assert.deepEqual((await collect(result)).facilities,result.facilities);
});

test("same-ID replacements cannot inherit any Kouvola visitor-source data", async () => {
  const replace = [
    (f,s) => { f.operator = "New operator"; s.website = "https://example.test/inkeroisten"; },
    (_f,s) => { s.address = "New location, 45700 Kuusankoski"; },
    (_f,s) => { s.pools = [{ name:"Pääallas", length:50, kind:"lap" }]; },
    (f,_s) => { f.municipality = "Another city"; },
    (_f,s) => { s.name = "Replacement facility"; },
  ];
  for (const change of replace) {
    const initial = prior();
    for (const id of selected.slice(0,3)) {
      const venue = initial.facilities.find(candidate => candidate.id === id);
      change(venue,venue.sections[0]);
    }
    const result = await collect(initial);
    assert.deepEqual(result.facilities,initial.facilities);
  }
  const initial = prior();
  const inkeroisten = read(initial,selected[0]);
  // The actual published hub URL and its exact facility URL refer to the same current hall.
  inkeroisten.website = "https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/inkeroisten-uimahalli/";
  assert.equal(read(await collect(initial),selected[0]).amenities.hotTub.available,true);
});
