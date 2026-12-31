import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {vantaaWaterSpecs,vantaaWinterWaterPool,vantaaWinterWaterSeed} from "../scripts/fi-vantaa-winter-water-venues.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const now=new Date("2026-12-31T16:20:00Z");
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
test("Vantaa distinct municipal outdoor water sites use exact named service points, not nearby paid sauna",()=>{
  const existing=seed.facilities.find(f=>f.id==="fi-kuusijarven-saunat-vantaa");
  assert.ok(existing);
  for(const spec of vantaaWaterSpecs){
    const f=seed.facilities.find(f=>f.id===spec.id),s=f.sections[0],r=vantaaWinterWaterPool(spec);
    assert.deepEqual(s.location,spec.point);
    assert.equal(r.matches(f,s),true);
    assert.equal(nordicRoute("fi",f,now,false).finnish.id,spec.id);
    assert.equal(f.operator,"Vantaan kaupunki");
    assert.equal(r.matches({...f,operator:"Café Kuusijärvi"},s),false);
    assert.equal(r.matches({...f,sections:[{...s,location:existing.sections[0].location}]},{...s,location:existing.sections[0].location}),false);
  }
  assert.notDeepEqual(existing.sections[0].location,vantaaWaterSpecs[1].point);
});
function current(spec){
  const base=vantaaWinterWaterPool(spec),main="<title>Public winter water</title><article>Reviewed municipal site and warnings</article>";
  const extra='<title>Municipal notice</title><article><a href="'+base.url+'">'+spec.name+'</a></article>';
  const r=vantaaWinterWaterPool(spec,{main:saunaDocument(main).digest,article:saunaDocument(extra).digest});
  const p=r.parse(main,{url:r.url,checkedAt:now.toISOString()},spec.id,extra);
  const f=vantaaWinterWaterSeed(spec,now.toISOString(),p),s=f.sections[0];
  assert.equal(isCatalogue({version:1,directories:[],facilities:[f],generatedAt:now.toISOString()}),true);
  assert.ok(r.ownsPrevious(s,p,now));
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:now.toISOString()},spec.id,extra.replace(spec.name,"Other")));
  assert.throws(()=>r.parse(main+"<p>New closure</p>",{url:r.url,checkedAt:now.toISOString()},spec.id,extra));
  r.applyDetails(f,s,p);assert.equal(s.notices.length,1);assert.equal(s.admission.length,1);
  return s;
}
test("Vetokannas January changing pass does not imply actual water or changing-room clock",()=>{
  const s=current(vantaaWaterSpecs[0]),[water,changing]=s.hours;
  assert.equal(hoursFor(s,water,"2027-01-02","fi"),null);
  assert.equal(hoursFor(s,changing,"2027-01-02","fi"),null);
  assert.equal(changing.facilityOnly,true);
  assert.equal(s.closure,undefined);
  assert.match(s.notices[0].text,/Avantopumppu ja lämmitysmatot epäkunnossa/);
  assert.match(s.admission[0].terms[0],/mahdollista käyttökatkoa ei hyvitetä/);
});
test("Kuusijärvi city winter water 24h through May15, not Karhunpesä changing or private sauna times",()=>{
  const s=current(vantaaWaterSpecs[1]),[water,changing]=s.hours;
  assert.deepEqual(hoursFor(s,water,"2027-01-06","fi"),[{start:0,end:1440}]);
  assert.ok(plannedSwimWindows(s,water,now,{date:"2027-01-06",minute:300,duration:20}).length);
  assert.equal(hoursFor(s,changing,"2027-01-06","fi"),null);
  assert.equal(water.validTo,"2027-05-15");
  assert.match(s.notices[0].text,/tilapäisesti rajoittamaan/);
  assert.match(s.admission[0].title,/Karhunpesän lämmin pukutila/);
});
