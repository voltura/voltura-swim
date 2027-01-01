import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {helsinkiWinterSpecs,helsinkiWinterWaterPool,helsinkiWinterWaterSeed} from "../scripts/fi-helsinki-public-winter-venues.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const now=new Date("2026-12-31T16:40:00Z");
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const main="<title>Public visitor programme</title><article>Reviewed operator season offer</article>";
function result(spec){
  const city='<title>Municipal day swim</title><div><h2>Talviuintia kertamaksulla</h2><div>Talvella 2026–2027 pääset uimaan kertamaksulla <a href="'+spec.cityLink+'">'+spec.cityLabel+'</a></div></div>';
  const r=helsinkiWinterWaterPool(spec,{main:saunaDocument(main).digest,city:saunaDocument(city).digest});
  const p=r.parse(main,{url:r.url,checkedAt:now.toISOString()},spec.id,city);
  const f=helsinkiWinterWaterSeed(spec,now.toISOString(),p),s=f.sections[0];
  assert.ok(r.ownsPrevious(s,p,now));
  assert.equal(isCatalogue({version:1,directories:[],facilities:[f],generatedAt:now.toISOString()}),true);
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:now.toISOString()},spec.id,city.replace(spec.cityLink,"https://other.invalid")));
  assert.throws(()=>r.parse(main+"<p>New closure</p>",{url:r.url,checkedAt:now.toISOString()},spec.id,city));
  assert.equal(hoursFor(s,s.hours[0],"2027-01-06","fi"),null);
  assert.match(s.hours[0].notes[0],/kertavuoron kellonaikaa tai hintaa ei ole vahvistettu/);
  r.applyDetails(f,s,p);assert.equal(s.admission.length,1);
  return s;
}
test("Three distinct city-listed public waters use exact current operator and official point, no conflicting member-only venue",()=>{
  assert.equal(helsinkiWinterSpecs.length,3);
  assert.equal(helsinkiWinterSpecs.some(s=>s.id.includes("kruunuvuoren")),false);
  for(const spec of helsinkiWinterSpecs){
    const f=seed.facilities.find(f=>f.id===spec.id),s=f.sections[0],r=helsinkiWinterWaterPool(spec);
    assert.deepEqual(s.location,spec.point);
    assert.equal(r.matches(f,s),true);
    assert.equal(nordicRoute("fi",f,now,false).finnish.id,spec.id);
    assert.equal(r.matches({...f,operator:"Other"},s),false);
  }
  for(const id of ["fi-sannan-sauna-helsinki","fi-rastilan-talviuintipaikka-helsinki","fi-uunisaaren-sauna-helsinki"])assert.ok(seed.facilities.some(f=>f.id===id));
});
test("Aurinkolahti operator activation delay is not water opening hours, season 55€ and refundable deposit distinct",()=>{
  const s=result(helsinkiWinterSpecs[0]);assert.equal(hoursFor(s,s.hours[1],"2027-01-06","fi"),null);
  assert.match(s.hours[1].notes[0],/Aktivointiaika ei ole uintiaika/);
  assert.deepEqual(s.admission[0].prices,["Kausimaksu 55 €","Rannekepantti 5 €"]);
});
test("Munkkiniemi member admission updated, public day price and hours still unknown",()=>{
  const s=result(helsinkiWinterSpecs[1]);assert.equal(s.amenities.sauna.available,false);
  assert.equal(s.hours[0].validTo,"2027-05-27");
  assert.deepEqual(s.admission[0].prices,["Kausimaksu 100 €","Liittymismaksu 90 € (sisältää rannekkeen 10 €)"]);
});
test("Vartiokylä season changing-room clock is restricted and never treated as public swim clock",()=>{
  const s=result(helsinkiWinterSpecs[2]),changing=s.hours[1];
  assert.equal(changing.facilityOnly,true);
  assert.deepEqual(hoursFor(s,changing,"2027-01-06","fi"),[{start:360,end:1260,restricted:true,note:"Kausirannekkeella"}]);
  assert.deepEqual(s.admission[0].prices,["Kausimaksu 55 € (sisältää rannekkeen)"]);
});

test("Vartiokylä independently observed current edition never accepts historical or changed tariff after review",()=>{
  const base=helsinkiWinterSpecs[2],latest="<title>Public visitor programme</title><article>Current season reviewed</article>";
  const spec={...base,proof:saunaDocument(main).digest,currentProof:{...base.currentProof,digest:saunaDocument(latest).digest}};
  const city='<title>Municipal day swim</title><div><h2>Talviuintia kertamaksulla</h2><div>Talvella 2026–2027 pääset uimaan kertamaksulla <a href="'+spec.cityLink+'">'+spec.cityLabel+'</a></div></div>';
  const r=helsinkiWinterWaterPool(spec,{city:saunaDocument(city).digest});
  const old={url:r.url,checkedAt:now.toISOString()},current={url:r.url,checkedAt:"2027-01-02T01:00:00Z"};
  const a=r.parse(main,old,spec.id,city),b=r.parse(latest,current,spec.id,city);
  assert.deepEqual(a.admission.prices,b.admission.prices);
  assert.equal(b.hours[1].facilityOnly,true);
  assert.equal(b.hours[0].week[0],null);
  assert.throws(()=>r.parse(main,current,spec.id,city));
  assert.throws(()=>r.parse(latest,old,spec.id,city));
  assert.throws(()=>r.parse(latest+"<p>New fee</p>",current,spec.id,city));
  assert.throws(()=>r.parse(latest,current,spec.id,city.replace(spec.cityLink,"https://other.invalid")));
});
