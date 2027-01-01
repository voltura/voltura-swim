import assert from "node:assert/strict";
import {test} from "node:test";
import {collectMossebergWater,mossebergWaterRoute,verifiedMossebergWater} from "../scripts/swedish-dated-spa-water.mjs";
const info="https://mossebergskurort.se/hotell/hotellinformation",spa="https://mossebergskurort.se/spa/oppettider",site="https://mossebergskurort.se/spa/dagspa";
const stamp="2027-01-01T08:16:00.000Z";
const f=()=>({id:"mossebergs-kurort-spa",name:"Mössebergs Kurort",operator:"Mössebergs Kurort",municipalityCode:"1499",sections:[{
  id:"mossebergs-kurort-spa",name:"Mössebergs Kurort",address:"Mössebergsparken",website:site,environment:"mixed",
  pools:["Stora Blå, varmbassäng","Utomhuspooler","Det Grunda, varmpool","Det Djupa, varmpool"].map(name=>({name,kind:"leisure"})),
  visit:{notes:["Dagspa"],links:[{title:"Besöksinfo",url:spa}]},amenities:{sauna:{available:true}},sources:{hours:{url:spa,checkedAt:stamp}}
}]});
const doc=(title,body)=>'<html><head><title>'+title+'</title></head><body><main>'+body+'</main></body></html>';
const a=doc("Hotellinformation / Mössebergs Kurort",'<h1>HOTELLINFORMATION</h1><p>SPA: 32-gradig varmvattenbassäng, gym, torrbastu, ångbastu, två relaxrum, fotbad, varma källor både inomhus och utomhus.</p>');
const b=doc("VÅRT SPA / Mössebergs Kurort",'<h1>Öppettider</h1><p>Övriga tider är poolen öppen för våra boende och daggäster.</p><h1>KLIV IN I VÅR LUGNA VÄRLD</h1><p>Det Grunda, varmpool Det Djupa, varmpool Bergskällorna, varma utomhuskällor Stora Blå*, varmvattenbassäng</p>');
const retrieve=async u=>u===info?a:b;
const attempt=async(_u,read)=>{try{return await read();}catch{return undefined;}};
test("Mösseberg official hotel information and current public spa page identify only Stora Blå",async()=>{
  assert.equal(verifiedMossebergWater(a,b),32);
  const base=f(),out=await collectMossebergWater(base,undefined,stamp,retrieve,attempt);
  assert.equal(mossebergWaterRoute(base,base.sections[0]),info);
  const s=out.sections[0],original=base.sections[0];
  assert.equal(s.pools[0].temperatureApproximate,32);
  assert.deepEqual(s.pools[0].temperatureSource,{url:info,checkedAt:stamp});
  assert.equal(s.pools[0].temperature,undefined);
  assert.deepEqual(s.pools.slice(1),original.pools.slice(1));
  assert.equal(s.sources,original.sources);assert.equal(s.amenities,original.amenities);
  assert.match(s.visit.notes.at(-1),/inte en aktuell temperaturmätning/);
});
test("Mösseberg requires visible exact primary numeric proof and day-visitor scope",()=>{
  for(const x of [a.replace("32-gradig","35-gradig"),a.replace("<p>","<p hidden>"),a.replace("<head>","<head><link rel=canonical href=https://example.org>")])
    assert.throws(()=>verifiedMossebergWater(x,b));
  for(const x of [b.replace("boende och daggäster","boendegäster"),b.replace("Stora Blå*, varmvattenbassäng","Annan pool, varmvattenbassäng"),b.replace("Det Grunda, varmpool","Det Grunda, varmvattenbassäng")])
    assert.throws(()=>verifiedMossebergWater(a,x));
});
test("Mösseberg preserves independent proof and prior stamp on outage; changed exact source retires only owned value",async()=>{
  const base=f();base.sections[0].pools[0].temperature=[33,33];
  const no=async()=>{throw Error("offline");};
  assert.deepEqual(await collectMossebergWater(base,undefined,stamp,no,attempt),base);
  const initial=await collectMossebergWater(f(),undefined,stamp,retrieve,attempt),prior=initial.sections[0];
  const later="2027-01-10T08:16:00Z";
  const offline=await collectMossebergWater(f(),prior,later,no,attempt);
  assert.equal(offline.sections[0].pools[0].temperatureSource.checkedAt,stamp);
  const changed=await collectMossebergWater(initial,prior,later,async u=>u===info?a.replace("32-gradig","35-gradig"):b,attempt);
  assert.equal(changed.sections[0].pools[0].temperatureSource,undefined);
  assert.deepEqual(changed.sections[0].pools.slice(1),prior.pools.slice(1));
  assert.deepEqual(changed.sections[0].visit.notes,["Dagspa"]);
});
