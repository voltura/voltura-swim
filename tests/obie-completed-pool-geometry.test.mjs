import assert from "node:assert/strict";
import {test} from "node:test";
import {collectSwedishProjectGeometry, obieGeometryRoute, verifiedObieDimensions} from "../scripts/swedish-reviewed-project-geometry.mjs";
const url="https://www.berndorf-baederbau.com/en/referenzen/2351", site="https://obiespa.se/om-oss";
const stamp="2027-01-01T07:50:00.000Z";
const f=()=>({id:"obie-spa-goteborg",name:"Obie Spa",operator:"Clarion Hotel Draken",municipalityCode:"1480",sections:[{
  id:"obie-spa-goteborg",name:"Obie Spa",address:"Olof Palmes plats 2",website:site,environment:"indoor",
  pools:[{name:"Tre varma källor",kind:"leisure"}],amenities:{sauna:{available:true}},
  sources:{facts:{url:site,checkedAt:stamp},hours:{url:site,checkedAt:stamp}},visit:{notes:["Dagspa"],links:[]}
}]});
const doc=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const card=(size,area)=>'<div class="grid">'+[
  ["Pool types","Warmsprudelbecken"],["Water surface",area],["Construction","New construction"],
  ["Dimensions",size],["Year of completion","2023"],["Construction time","- Month(s)"]
].map(([k,v])=>'<div class="border"><span>'+k+'</span><span>'+v+'</span></div>').join("")+'</div>';
const project=doc(url,"Hotel Draken Spa | Berndorf Bäderbau","Hotel Draken Spa",
  '<p>., 41300, Göteborg, Schweden</p><section>'+card("3,7 x 3,2 m","12 m²")+card("3 x 3,2 m","10 m²")+card("4,5 x 2,9 m","13 m²")+'</section>');
const operator=doc(site,"Om oss - Obie Spa","Om oss",
  '<p>Obie Spa ligger i Göteborg, Clarion Hotel Draken och är öppet både för dig som bor på hotellet och för dig som endast vill besöka Obie.</p>'+
  '<p>Det finns tre varma källor i spat och ett tvagningsutrymme där man kan göra en sparitual för ansikte och händer.</p>');
const fetch=async u=>u===url?project:operator;
const attempt=async(_u,read)=>{try{return await read()}catch{return undefined}};
test("Obie exact completed set of three unnamed warm pools closes geometry without invented attribution",async()=>{
  const base=f(), result=await collectSwedishProjectGeometry(base,undefined,stamp,fetch,attempt);
  assert.equal(obieGeometryRoute(base,base.sections[0]),url);
  const a=result.sections[0];
  assert.deepEqual(a.pools.map(p=>[p.length,p.width]),[[3.7,3.2],[3.2,3],[4.5,2.9]]);
  assert.ok(a.pools.every(p=>p.kind==="leisure"&&!p.temperatureSource&&!p.temperature));
  assert.deepEqual(a.sources.poolMeasurements,{url,checkedAt:stamp});
  assert.deepEqual(a.sources.hours,base.sections[0].sources.hours);
  assert.deepEqual(a.amenities,base.sections[0].amenities);
  assert.deepEqual(a.visit.notes,base.sections[0].visit.notes);
  assert.equal(base.sections[0].pools.length,1);
});
test("Obie rejects ambiguous changed builder cards, facility identity and positive grouped facts",async()=>{
  assert.throws(()=>verifiedObieDimensions(project.replace("4,5 x 2,9 m","4,4 x 2,9 m")));
  assert.throws(()=>verifiedObieDimensions(project.replace("3 x 3,2 m","3,7 x 3,2 m")));
  assert.throws(()=>verifiedObieDimensions(project.replace("</section>",card("5 x 3 m","15 m²")+"</section>")));
  const wrong=f();wrong.operator="Different hotel";
  const offline=async()=>{throw Error("must not request")};
  assert.deepEqual(await collectSwedishProjectGeometry(wrong,undefined,stamp,offline,attempt),wrong);
  const conflict=f();conflict.sections[0].pools[0].temperature=[35,35];
  assert.deepEqual(await collectSwedishProjectGeometry(conflict,undefined,stamp,offline,attempt),conflict);
  const separate=f().sections[0];separate.sources.poolMeasurements={url:"https://example.org/verified",checkedAt:stamp};
  assert.deepEqual(await collectSwedishProjectGeometry(f(),separate,stamp,offline,attempt),f());
});
test("Obie prior independent fields and timestamp survive only exact transport fallback, changed public count does not populate",async()=>{
  const known=(await collectSwedishProjectGeometry(f(),undefined,stamp,fetch,attempt)).sections[0];
  known.pools[1].temperature=[35,35];
  const later="2027-01-10T07:50:00.000Z";
  const offline=await collectSwedishProjectGeometry(f(),known,later,async()=>{throw Error("offline")},attempt);
  assert.deepEqual(offline.sections[0].sources.poolMeasurements,{url,checkedAt:stamp});
  assert.deepEqual(offline.sections[0].pools[1].temperature,[35,35]);
  const changed=await collectSwedishProjectGeometry(f(),known,later,
    async u=>u===url?project:operator.replace("tre varma källor","två varma källor"),attempt);
  assert.deepEqual(changed,f());
});
