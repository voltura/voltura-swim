import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {espooWinterSpecs,espooWinterWaterPool,espooWinterWaterSeed} from "../scripts/fi-espoo-winter-water-venues.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const now=new Date("2026-12-31T16:30:00Z");
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const main="<title>Public winter water</title><article>Reviewed municipal site and separate changing conditions</article>";
const links=[...espooWinterSpecs.map(s=>[s.unit,s.name]),[76883,"Hanikan talviuintipaikka (Suinonsalmi)"]].map(([unit,name])=>'<li><a href="/fi/toimipisteet/'+unit+'">'+name+'</a></li>').join("");
const directory='<title>Municipal water list</title><div><h3><button id="accordion-control-toimipisteet-service-units" aria-controls="toimipisteet-service-units" aria-expanded="false">Toimipisteet</button></h3><div id="toimipisteet-service-units" role="region" aria-labelledby="accordion-control-toimipisteet-service-units" aria-hidden="true"><ul>'+links+'</ul></div></div><article>Reviewed municipal changing wristband terms</article>';
function current(spec){
  const r=espooWinterWaterPool(spec,{main:saunaDocument(main).digest,directory:saunaDocument(directory).digest});
  const p=r.parse(main,{url:r.url,checkedAt:now.toISOString()},spec.id,directory),f=espooWinterWaterSeed(spec,now.toISOString(),p),s=f.sections[0];
  assert.ok(r.ownsPrevious(s,p,now));
  assert.equal(isCatalogue({version:1,directories:[],facilities:[f],generatedAt:now.toISOString()}),true);
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:now.toISOString()},spec.id,directory.replace('aria-expanded="false"','aria-expanded="true"')));
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:now.toISOString()},spec.id,directory.replace('toimipisteet/'+spec.unit,'toimipisteet/12345')));
  return s;
}
test("11 distinct municipal winter water destinations, one Hanikka identity, independent of private saunas",()=>{
  assert.equal(espooWinterSpecs.length,11);
  assert.equal(new Set(espooWinterSpecs.map(s=>s.unit)).size,11);
  assert.equal(espooWinterSpecs.filter(s=>s.slug==="hanikan").length,1);
  for(const spec of espooWinterSpecs){
    const f=seed.facilities.find(f=>f.id===spec.id),s=f.sections[0],r=espooWinterWaterPool(spec);
    assert.deepEqual(s.location,spec.point);
    assert.equal(r.matches(f,s),true);
    assert.equal(nordicRoute("fi",f,now,false).finnish.id,spec.id);
    assert.equal(f.operator,"Espoon kaupunki");
    assert.equal(r.matches({...f,operator:"Löylykontti"},s),false);
  }
  for(const id of ["fi-loylykontti-espoo","fi-loylykontti-laaksolahti","fi-loylykontti-matinkyla-espoo","fi-oittaan-saunat"])assert.ok(seed.facilities.some(f=>f.id===id));
});
test("eight municipal wristband changing schedules are restricted 05–24, not water hours",()=>{
  for(const spec of espooWinterSpecs.filter(s=>s.municipal)){
    const s=current(spec),[water,changing]=s.hours;
    assert.equal(hoursFor(s,water,"2027-01-03","fi"),null);
    assert.equal(changing.facilityOnly,true);
    assert.deepEqual(hoursFor(s,changing,"2027-01-03","fi"),[{start:300,end:1440,restricted:true,note:"Talviuintiranneke"}]);
    assert.match(s.admission[0].prices[0],/30 €/);
    assert.equal(s.closure,undefined);
    assert.match(water.notes[0],/vapaassa käytössä/);
  }
});
test("association changing services never borrow municipal wristband prices or door hours",()=>{
  for(const spec of espooWinterSpecs.filter(s=>!s.municipal)){
    const s=current(spec),[water,changing]=s.hours;
    assert.equal(hoursFor(s,water,"2027-01-03","fi"),null);
    assert.equal(hoursFor(s,changing,"2027-01-03","fi"),null);
    assert.equal(changing.facilityOnly,true);
    if(spec.slug==="laajalahden"){
      assert.equal(water.validTo,"2027-04-30");
      assert.match(s.admission[0].prices[0],/10 €/);
      assert.match(s.admission[0].terms[0],/seuraavaa jakopäivää ei ole ilmoitettu/);
    }else assert.equal(s.admission.length,0);
  }
});
