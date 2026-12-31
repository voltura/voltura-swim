import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { gladsaxeIndoorPools } from "../scripts/gladsaxe-indoor-hours.mjs";
import { applyGladsaxeVisitorFacts } from "../scripts/gladsaxe-visitor-facts.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const gladsaxe = "dk-gladsaxe-svoemmehal", bagsvaerd = "dk-bagsvaerd-svoemmehal", unrelated = "dk-vadum-svoemmehal";
const ids = [gladsaxe, bagsvaerd, unrelated];
const now = new Date("2026-12-11T10:30:00Z");
const beforeReview = new Date("2026-12-11T09:28:59Z");
const venue = (snapshot, id) => snapshot.facilities.find(f => f.id === id);
const section = (snapshot, id) => venue(snapshot,id).sections[0];
const fixture = raw => ({ ...raw, cardThumbnails: undefined, facilities: raw.facilities.filter(f => ids.includes(f.id)) });
const seed = fixture(JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url), "utf8")));

function checkChanges(before, after) {
  validateMarketCatalogue("dk",after);
  for (const id of [gladsaxe,bagsvaerd]) {
    const prior = section(before,id), next = section(after,id);
    assert.deepEqual({ ...venue(after,id), sections:[] }, { ...venue(before,id), sections:[] });
    for (const key of Object.keys(prior).filter(k => !["amenities","visit","sources"].includes(k))) {
      assert.deepEqual(next[key],prior[key],`${id}.${key}`);
    }
    assert.deepEqual({...next.sources,visit:undefined},{...prior.sources,visit:undefined});
    assert.equal(next.pools.length,0);
    assert.equal(next.amenities.sauna.available,true);
    assert.match(next.visit.notes.join(" "),/fra 16 år: 52 kr\..*ikke et særskilt armbåndsgebyr/u);
    assert.equal(next.visit.links.filter(l=>l.title.includes("bassiner og billeder")).length,1);
  }
  const g=section(after,gladsaxe), b=section(after,bagsvaerd);
  assert.match(g.visit.notes[0],/Ét fysisk 50-meterbassin.*normalt delt til 25-meterbaner/u);
  assert.equal(g.amenities.classes.available,true);
  assert.notEqual(g.amenities.divingTower?.available,true);
  assert.match(g.visit.notes[2],/springvipper på 1 og 3 m/u);
  assert.equal(g.amenities.accessible,undefined);
  assert.match(b.visit.notes[1],/Strandbredden.*separate varmvandsbassin/u);
  assert.match(b.visit.notes[2],/stolslift.*ikke hvilket bassin eller hvem der betjener/u);
  assert.equal(b.amenities.accessible.available,true);
  assert.equal(b.amenities.cafe.available,true);
  assert.equal(b.amenities.classes.available,null);
  assert.deepEqual(venue(before,gladsaxe).sections[1],venue(after,gladsaxe).sections[1]);
  assert.deepEqual(venue(before,unrelated),venue(after,unrelated));
}

test("Gladsaxe and Bagsværd get indoor visitor facts only, with unchanged water access and sibling records", async () => {
  assert.equal(seed.facilities.length,3);
  const direct = structuredClone(seed);
  assert.equal(applyGladsaxeVisitorFacts(direct,beforeReview),false);
  assert.deepEqual(seed,direct);
  assert.equal(applyGladsaxeVisitorFacts(direct,now),true);
  checkChanges(seed,direct);
  const first = structuredClone(direct);
  assert.equal(applyGladsaxeVisitorFacts(direct,now),false);
  assert.deepEqual(direct,first);
  const collected = await refreshNordicCatalogue(seed,{ now,report() {},fetchImpl:async()=>new Response("unavailable",{status:503}) });
  checkChanges(seed,collected);
});

test("newer, explicitly absent or ambiguous destination evidence is preserved", () => {
  const d=structuredClone(seed), g=section(d,gladsaxe), b=section(d,bagsvaerd);
  b.address="Different address";
  g.amenities.sauna={available:false,source:{url:g.website,checkedAt:now.toISOString()}};
  g.visit={notes:["Newer reviewed facts"],links:[]};
  g.sources.visit={url:g.website,checkedAt:now.toISOString()};
  const before=structuredClone(d);
  applyGladsaxeVisitorFacts(d,now);
  assert.deepEqual(section(d,bagsvaerd),section(before,bagsvaerd));
  assert.deepEqual(g.amenities.sauna,section(before,gladsaxe).amenities.sauna);
  assert.deepEqual(g.visit,section(before,gladsaxe).visit);
  assert.deepEqual(g.sources.visit,section(before,gladsaxe).sources.visit);
});

// These are direct, reviewed municipal source captures. Test the current
// hours adapter with reproducible inputs, not an external historical checkout.
test("current Gladsaxe hours and visitor evidence commute on the reviewed migration fixture",async()=>{
  const html=new Map();
  for(const p of gladsaxeIndoorPools)html.set(p.url,await readFile(new URL("./fixtures/"+p.id+"-hours-dec31.html",import.meta.url),"utf8"));
  const evidence=JSON.parse(await readFile(new URL("./fixtures/gladsaxe-visitor-link-evidence-dec31.json",import.meta.url),"utf8"));
  assert.equal(evidence.length,9);
  const applyHours=(catalogue,stamp)=>{
    for(const p of gladsaxeIndoorPools){
      const facility=venue(catalogue,p.id),target=facility.sections[0],source={url:p.url,checkedAt:stamp.toISOString()};
      const verified=p.extra({html:html.get(p.url),facility,section:target,source});
      const {hours,exceptions}=p.parse(html.get(p.url),source,p.id,verified);
      Object.assign(target,{hours,exceptions,sources:{...target.sources,hours:source}});
    }
    return catalogue;
  };
  const full=structuredClone(seed),reviewed=structuredClone(full);
  assert.ok(applyGladsaxeVisitorFacts(reviewed,now));
  checkChanges(full,reviewed);
  // The actual official link text is captured locally, so the factual
  // assertions run without relying on website access or a prior release count.
  for(const id of [gladsaxe,bagsvaerd]){
    const before=section(full,id),after=section(reviewed,id);
    for(const link of after.visit.links.filter(l=>!before.visit.links.some(p=>p.url===l.url))){
      const captured=evidence.find(e=>e.id===id&&e.url===link.url&&e.title===link.title);
      assert.ok(captured,link.url);
      const body=captured.proof;
      if(link.title.includes("bassiner og billeder"))assert.match(body,id===gladsaxe?/50 meter bassin.*26,5 til 27 grader/u:/25 meter bassin.*120 centimeter til 140 centimeter.*28 grader/u);
      if(link.title.includes("Varmtvandsbassin"))assert.match(body,/33 grader/u);
      if(link.title.includes("Dagsbillet"))assert.match(body,/Dagsbillet Voksen \(fra 16 år\) 52 kr\./u);
      if(link.title.includes("Regler"))assert.match(body,/Børn under 7 år.*betalende person over 16 år/u);
      if(link.title.includes("stolslift"))assert.match(body,/lift med en stol til nedsænkning direkte i bassin/u);
    }
  }
  for(const stamp of [now,new Date("2026-12-31T02:50:00Z")]){
    const factsThenHours=applyHours(structuredClone(reviewed),stamp);
    const hoursThenFacts=applyHours(structuredClone(full),stamp);
    assert.ok(applyGladsaxeVisitorFacts(hoursThenFacts,stamp));
    assert.deepEqual(factsThenHours,hoursThenFacts);
    assert.deepEqual(venue(factsThenHours,gladsaxe).sections[1],venue(full,gladsaxe).sections[1]);
    assert.deepEqual(venue(factsThenHours,unrelated),venue(full,unrelated));
    for(const id of [gladsaxe,bagsvaerd]){
      assert.equal(section(factsThenHours,id).sources.hours.checkedAt,stamp.toISOString(),id);
      assert.equal(section(factsThenHours,id).pools.length,0);
    }
    // Actual current collector with the same direct source snapshots. Its
    // December 31 path may independently add newer measured pools; it must
    // preserve the same verified timetable and not alter the sibling section.
    const collected=await refreshNordicCatalogue(full,{now:stamp,report(){},
      fetchImpl:async url=>html.has(String(url))?new Response(html.get(String(url))):new Response("unavailable",{status:404})});
    for(const id of [gladsaxe,bagsvaerd]){
      const actual=section(collected,id),expected=section(factsThenHours,id);
      assert.deepEqual(actual.hours,expected.hours);
      assert.deepEqual(actual.exceptions,expected.exceptions);
      assert.deepEqual(actual.sources.hours,expected.sources.hours);
    }
    assert.deepEqual(venue(collected,gladsaxe).sections[1],venue(full,gladsaxe).sections[1]);
  }
});
