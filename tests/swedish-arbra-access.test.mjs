import assert from "node:assert/strict";
import { test } from "node:test";
import { arbraAccessRoute, arbraAccessSource, verifyArbraAccessOwner, verifyArbraRegionalAccess, verifyArbraSupplierAccess, collectArbraAccess } from "../scripts/swedish-arbra-access.mjs";
const id="arbra-simhall",name="Arbrå simhall",owner="https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/arbra-simhall",supplier="https://public.steelpool.se/projects/1/";
const stamp="2027-01-01T10:00:00.000Z",later="2027-01-03T10:00:00.000Z",today="2027-01-01";
const html=(title,body,url)=>'<html><head><title>'+title+'</title>'+(url?'<link rel="canonical" href="'+url+'">':"")+'</head><body>'+body+'</body></html>';
const pages={
  [owner]:html("Arbrå simhall | Bollnäs kommun",'<main><h1>Arbrå simhall</h1><p>I den nyrenoverade simhallen i Arbrå finns en bassäng som mäter 16.67 x 8.5 m, samt en barnbassäng som är 7 x 4.6 m stor.</p><p>Besöksadress Elevvägen 5</p></main>',owner),
  [arbraAccessSource]:html("Lista aktiviteter - Region Gävleborg",'<h2>Bollnäs</h2><h3>F står för God fysisk tillgänglighet och innebär att:</h3><ul><li>Det finns inga trappor eller trösklar (i så fall finns ramp eller hiss)</li> <li>Det finns tillgänglighetsanpassad toalett och omklädningsrum inklusive dusch</li> <li>Det är god framkomlighet för rollator och rullstol</li></ul><table><tr><td>Sporthallarna i Bollnäs kommun</td><td>Arbrå Sporthall Se vårt utbud och tider på www.sporthallen.nu</td><td>Elevvägen 5 820 10 Arbrå</td><td>F,S,E ?</td><td>Ja ?</td><td>FaR</td><td>/aug 2026</td></tr></table>'),
  [supplier]:html("Projekt - Steelpool Public",'<main><div><h2>Arbrå simhall</h2><p>Simhallen renoverades och moderniserades under 2020 med stålbeklädnad av de befintliga bassängerna.</p><details><summary>Mer info</summary> Typ av bassäng: Simbassäng Mått: 16,7 x 8.5 x 1.2–3.4 m Tillbehör: Trappa för bättre tillgänglighet, handledare för simträning. Typ av bassäng: Varmbassäng Mått: 7 x 4,6 x 0,7–1,1 m Tillbehör: Trappa för bättre tillgänglighet, handledare för simträning. Plats: Arbrå, Sverige Byggår: 2020 Kund: Bollnäs kommun</details></div></main>'),
};
const create=()=>({id,name,operator:"Bollnäs kommun",municipalityCode:"2183",sections:[{id,name,environment:"indoor",address:"Elevvägen 5",website:owner,pools:[{name:"Stora bassängen",length:16.67,width:8.5},{name:"Barnbassängen",length:7,width:4.6,depth:[0.6,0.9]}],amenities:{gym:{available:true}},visit:{notes:["Annan uppgift"],links:[]},hours:[{label:"Badhuset"}]}]});
const attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined}};
const read=async u=>pages[u];
test("Arbrå exact owner/facility physical region category and two completed accessible basin stairs; no hidden or wrong site",()=>{
  assert.equal(verifyArbraAccessOwner(pages[owner]),true);
  assert.equal(verifyArbraRegionalAccess(pages[arbraAccessSource]),true);
  assert.equal(verifyArbraSupplierAccess(pages[supplier]),true);
  assert.equal(verifyArbraRegionalAccess(pages[arbraAccessSource].replace("F,S,E ?","S,E ?")),false);
  assert.equal(verifyArbraRegionalAccess(pages[arbraAccessSource].replace("Elevvägen 5","Elevvägen 7")),false);
  assert.equal(verifyArbraRegionalAccess(pages[arbraAccessSource].replace("<tr>","<tr hidden>")),false);
  assert.equal(verifyArbraSupplierAccess(pages[supplier].replace("Trappa för bättre tillgänglighet","Stege")),false);
  assert.equal(verifyArbraSupplierAccess(pages[supplier].replace("Kund: Bollnäs kommun","Kund: Other")),false);
});
test("Arbrå access scope preserves contradictory shallow depth, temperatures, hours and other facts",async()=>{
  const f=create(),urls=[],r=await collectArbraAccess(f,undefined,stamp,today,async u=>{urls.push(u);return read(u)},attempt),s=r.sections[0];
  assert.deepEqual(urls,[owner,arbraAccessSource,supplier]);
  assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(s.amenities.accessible.source,{url:arbraAccessSource,checkedAt:stamp});
  assert.match(s.amenities.accessible.guidance,/Bassänglift eller möjlighet att rulla ned i vattnet är inte bekräftad/);
  assert.deepEqual(s.pools,f.sections[0].pools);
  assert.deepEqual(s.hours,f.sections[0].hours);
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.equal(s.visit.notes[0],"Annan uppgift");
  assert.equal(arbraAccessRoute(f,f.sections[0],today),arbraAccessSource);
  assert.equal(arbraAccessRoute(f,f.sections[0],"2027-09-01"),undefined);
  const wrong=create();wrong.sections[0].address="Other";assert.equal(arbraAccessRoute(wrong,wrong.sections[0],today),undefined);
});
test("Arbrå physical category changed retires own proof, old evidence preserved on source failure, historical supplier not fetched daily",async()=>{
  const f=create(),r=await collectArbraAccess(f,undefined,stamp,today,read,attempt);
  const urls=[],fresh=await collectArbraAccess(f,r.sections[0],later,"2027-01-03",async u=>{urls.push(u);return read(u)},attempt);
  assert.deepEqual(urls,[owner,arbraAccessSource]);assert.equal(fresh.sections[0].amenities.accessible.source.checkedAt,later);
  const offline=await collectArbraAccess(f,r.sections[0],later,"2027-01-03",()=>{throw Error("HTTP failure")},attempt);
  assert.equal(offline.sections[0].amenities.accessible.source.checkedAt,stamp);
  const gone=await collectArbraAccess(r,r.sections[0],later,"2027-01-03",async u=>u===arbraAccessSource?pages[u].replace("F,S,E ?","S,E ?"):read(u),attempt);
  assert.equal(gone.sections[0].amenities.accessible.available,null);
  assert.deepEqual(gone.sections[0].visit.notes,["Annan uppgift"]);
  const independent=create();independent.sections[0].amenities.accessible={available:true,source:{url:owner,checkedAt:stamp}};
  assert.deepEqual(await collectArbraAccess(f,independent.sections[0],later,"2027-01-03",read,attempt),independent);
});
