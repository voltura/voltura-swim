import assert from "node:assert/strict";
import { test } from "node:test";
import { collectDaftoMainGeometry, daftoMainGeometryRoute, verifyDaftoGeometry } from "../scripts/swedish-dafto-main-geometry.mjs";
const project="https://www.nibe.eu/sv-se/nibe-fastighet/projekt/aktivitet-och-avkoppling-i-varma-pooler",site="https://www.dafto.se/gora/poolomrade",en="https://www.dafto.se/en/activities/pool-area";
const stamp="2027-01-01T08:40:00.000Z",later="2027-01-10T08:40:00.000Z";
const doc=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const a=doc(project,"Daftö resorts varma pooler | NIBE","Aktivitet och avkoppling i varma pooler",
  "<p>På Daftö Resort finns tre pooler. Den största är 12,5 × 25,5 meter, med 330 kubikmeter vatten som värms till 27 grader. De andra två barnpoolerna innehåller tillsam-mans cirka 80 kubikmeter vatten.</p><p>Installationen startade i mars 2018 och tog cirka två månader. Anläggningen kunde testas i början av maj och i god tid till säsongsöppning av poolerna kunde den nya, energieffektiva värmen slås på.</p>");
const b=doc(site,"Camping med pool på Västkusten | Strömstad | Daftö","Poolområdet på Daftö",
  "<p>Poolområdet är öppet mellan 21 maj till 5 september 2027. Barnpoolen öppnar i juni.</p><p>Ett begränsat antal entrébiljetter finns tillgängliga för dagsbesökare.</p><p>Här finns tre pooler med piratskepp, vattenfall, vattenkanoner, rutschkana och utkikstorn. Borda ett piratskepp i äventyrspoolen, skvätt ner kompisar.</p><img alt=\"Children's splash pool featuring a pirate ship water slide play structure and a water-spouting sea monster sculpture.\"><p>Poolen är uppvärmd och förväntas hålla ca 25 grader.</p>");
const c=doc(en,"Pool area | Daftö Resort | Strömstad | Daftö","Pool area at Daftö",
  "<p>The pool area is open from May 21 to September 5, 2027. The children’s pool opens in June.</p><p>A limited number of entrance tickets are available for day visitors.</p><p>Here you will find three pools with a pirate ship, waterfalls, water cannons, a slide, and a lookout tower. Board a pirate ship in the adventure pool, splash your friends.</p><img alt=\"Children's water park play area with a pirate ship slide and sea monster water feature under a clear blue sky.\">");
const f=()=>({id:"dafto-resort-poolomrade",name:"Daftö Resorts poolområde",operator:"Daftö Resort",municipalityCode:"1486",sections:[{id:"dafto-resort-poolomrade",name:"Daftö Resorts poolområde",website:site,address:"Dafter 1",environment:"outdoor",pools:[{name:"Äventyrsbassäng med piratskepp",kind:"leisure"},{name:"Barnbassäng",kind:"leisure"},{name:"Utomhusbassäng",kind:"leisure"}],amenities:{cafe:{available:true}},sources:{facts:{url:site,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[{title:"Besöksida",url:site}]}}]});
const fetch=async u=>u===project?a:u===site?b:c;
const attempt=async(_u,read)=>{try{return await read()}catch{return undefined}};
test("Daftö documents only the largest non-child pool size from commissioned work and current public three-pool identity",async()=>{
  const base=f(),v=(await collectDaftoMainGeometry(base,undefined,stamp,fetch,attempt)).sections[0];
  assert.equal(daftoMainGeometryRoute(base,base.sections[0]),project);
  assert.deepEqual(v.pools.slice(0,2),base.sections[0].pools.slice(0,2));
  assert.deepEqual(v.pools[2],{name:"Utomhusbassäng",kind:"leisure",length:25.5,width:12.5});
  assert.ok(v.pools.every(p=>!p.temperature&&!p.temperatureApproximate&&!p.lanes&&!p.swimLength));
  assert.ok(v.visit.notes.some(n=>n.includes("Största utomhusbassängen: 25,5 × 12,5 m")));
  assert.deepEqual(v.sources.poolMeasurements,{url:project,checkedAt:stamp});
  assert.deepEqual(v.amenities,base.sections[0].amenities);
});
test("reject changed project measurements, uncommissioned or non-public pool, hidden/changed child identity, and foreign catalogue",async()=>{
  assert.throws(()=>verifyDaftoGeometry(a.replace("12,5 × 25,5","12,5 × 25"),b,c));
  assert.throws(()=>verifyDaftoGeometry(a.replace("mars 2018","mars 2027"),b,c));
  assert.throws(()=>verifyDaftoGeometry(a,b.replace("dagsbesökare","hotellgäster"),c));
  assert.throws(()=>verifyDaftoGeometry(a,b.replace("<img","<img hidden"),c));
  assert.throws(()=>verifyDaftoGeometry(a,b,c.replace("Children's water park","Adults' water park")));
  const wrong=f();wrong.operator="Different";
  assert.equal(daftoMainGeometryRoute(wrong,wrong.sections[0]),undefined);
  const independent=f();independent.sections[0].pools[2].length=24;
  assert.deepEqual(await collectDaftoMainGeometry(independent,undefined,stamp,fetch,attempt),independent);
});
test("bounded transport fallback retains earlier checkedAt; a changed current inventory retires only owned measurements",async()=>{
  const base=f(),known=await collectDaftoMainGeometry(base,undefined,stamp,fetch,attempt);
  const offline=async()=>{throw Error("offline")};
  const held=await collectDaftoMainGeometry(base,known.sections[0],later,offline,attempt);
  assert.deepEqual(held.sections[0].sources.poolMeasurements,{url:project,checkedAt:stamp});
  const changed=async u=>u===site?b.replace("tre pooler","fyra pooler"):fetch(u);
  assert.deepEqual(await collectDaftoMainGeometry(base,known.sections[0],later,changed,attempt),base);
  known.sections[0].pools[2].temperatureApproximate=26;
  const retired=await collectDaftoMainGeometry(known,undefined,later,changed,attempt);
  assert.equal(retired.sections[0].pools[2].length,undefined);
  assert.equal(retired.sections[0].pools[2].temperatureApproximate,26);
  assert.equal(retired.sections[0].sources.poolMeasurements,undefined);
  assert.deepEqual(retired.sections[0].visit.notes,base.sections[0].visit.notes);
});
