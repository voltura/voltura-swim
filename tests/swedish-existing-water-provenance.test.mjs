import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { parseRegistered, importRegistered } from "../scripts/registered.mjs";
import { applyKallanWaterProvenance,applyTreatWaterProvenance,collectHafstenWaterProvenance,collectParkbadetCourseWater,existingWaterProvenanceRoute,verifyExistingWaterProvenance,verifyParkbadetCourseWater } from "../scripts/swedish-existing-water-provenance.mjs";
const stamp="2027-01-01T08:49:00.000Z",later="2027-01-10T08:49:00.000Z";
const hafsten="https://hafsten.se/faciliteter/poolomrade",treat="https://skonhetsfabriken.se/spa",park="https://sandviken.se/parkbadet",course="https://sandviken.se/kulturochfritid/idrotttraningochbad/parkbadet/babysimochminisim.9322.html";
const doc=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const a=doc(hafsten,"Poolområde | Hafsten Resort & Camping","Poolområde",
  "<p>Tre pooler med 28-gradigt vatten för både stora och små, samt en 86 meter lång vattenrutschbana.</p><p>Därför bjuder vi våra incheckade gäster på fri entré till poolområdet som består av en stor pool, en rund barnpool, en liten lekpool för de minsta och en vattenrutschbana med landningspool.</p><p>Vi välkomnar naturligtvis även dagsgäster, som inte bor på anläggningen, till poolområdet.</p>");
const b=doc(treat,"Spa i Göteborg | Skönhetsfabriken","The Treat Spa",
  "<p>Måndag-Torsdag 295 kr/person</p><p>Fredag-Söndag 395 kr/person</p><p>Drop-in i mån av plats.</p><ul><li>Varm källa med<br>35-gradigt vatten</li></ul><p>Adress Stampgatan 4 411 03 Göteborg</p><h2>Öppettider</h2><p>1. måndag - onsdag 08:00 - 19:00</p><p>2. torsdag - fredag 08:00 - 21:00</p><p>3. lördag 09:00 - 21:00</p><p>4. söndag 10:00 - 16:00</p>");
const c=doc(course,"Babysim och minisim - Sandvikens kommun","Babysim och minisim",
  "<h2>Babysim</h2><p>Babysim sker med utbildad babysimsinstruktör i Övningsbassängen där vattnet är behagliga 34 grader och djupet cirka 125 cm.</p><h3>Kursomgång 1 våren 2027</h3><h2>Minisim</h2><p>Minisim sker med utbildade instruktörer i Övningsbassängen som håller behagliga 32 grader och djupet cirka 125 cm.</p><h3>Kursomgång 1 våren 2027</h3>");
const make=(id,name,operator,municipalityCode,website,address,environment,pools)=>({id,name,operator,municipalityCode,sections:[{id,name,website,address,environment,pools,amenities:{sauna:{available:true}},sources:{facts:{url:website,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[{title:"Besöksida",url:website}]}}]});
const h=()=>make("hafstens-poolomrade","Hafstens poolområde","Hafsten Resort","1485",hafsten,"Hafsten 120","outdoor",["Stora poolen","Barnpool","Lekpool"].map(name=>({name,kind:"leisure",temperature:[28,28]})));
const t=()=>make("skonhetsfabriken-the-treat","Skönhetsfabriken – The Treat Spa","Clarion Hotel Post","1480",treat,"Stampgatan 4","indoor",[{name:"Varm källa",kind:"leisure",temperature:[35,35]}]);
const p=()=>make("parkbadet-sandviken","Parkbadet","Sandvikens kommun","2181",park,"Barrsätragatan 38","indoor",[{name:"Simbassäng",kind:"lap",length:25},{name:"Övningsbassäng",kind:"teaching",temperature:[34,34]}]);
const fetch=async u=>u===hafsten?a:u===treat?b:c;
const attempt=async(_u,read)=>{try{return await read()}catch{return undefined}};
test("Hafsten and The Treat stamp only the unchanged existing nominal per-pool values and never a separate landing pool",async()=>{
  const base=h(),v=(await collectHafstenWaterProvenance(base,undefined,stamp,fetch,attempt)).sections[0];
  assert.equal(existingWaterProvenanceRoute(base,base.sections[0]),hafsten);
  assert.equal(v.pools.length,3);
  assert.ok(v.pools.every(p=>p.temperature[0]===28&&p.temperatureSource.url===hafsten&&p.temperatureSource.checkedAt===stamp));
  assert.deepEqual(v.amenities,base.sections[0].amenities);
  const x=t(),y=applyTreatWaterProvenance(x,undefined,stamp,b).sections[0];
  assert.deepEqual(y.pools[0].temperature,[35,35]);
  assert.deepEqual(y.pools[0].temperatureSource,{url:treat,checkedAt:stamp});
});
test("Treat registered parser reuses already-read exact operator page without another request",()=>{
  const venues=JSON.parse(readFileSync(new URL("../data/registered-venues.json",import.meta.url),"utf8"));
  const v=venues.find(x=>x.id==="skonhetsfabriken-the-treat");
  const parsed=parseRegistered(v,b,b,"2027-01-01",stamp).sections[0];
  assert.deepEqual(parsed.pools[0].temperatureSource,{url:treat,checkedAt:stamp});
});
test("unchanged existing water accepts only current exact source, identity and scope",async()=>{
  assert.throws(()=>verifyExistingWaterProvenance("hafstens-poolomrade",a.replace("28-gradigt","27-gradigt")));
  assert.throws(()=>verifyExistingWaterProvenance("hafstens-poolomrade",a.replace("Tre pooler","Fyra pooler")));
  assert.throws(()=>verifyExistingWaterProvenance("skonhetsfabriken-the-treat",b.replace("35-gradigt","36-gradigt")));
  assert.throws(()=>verifyExistingWaterProvenance("skonhetsfabriken-the-treat",b.replace("<li>Varm","<li hidden>Varm")));
  const wrong=h();wrong.operator="Different";
  assert.equal(existingWaterProvenanceRoute(wrong,wrong.sections[0]),undefined);
  const independent=t();independent.sections[0].pools[0].temperatureSource={url:"https://example.org/verified",checkedAt:stamp};
  assert.deepEqual(applyTreatWaterProvenance(independent,undefined,later,b),independent);
});
test("prior provenance survives transport only at old timestamp; changed reading retires owned source without stamping unknown content",async()=>{
  const base=h(),known=await collectHafstenWaterProvenance(base,undefined,stamp,fetch,attempt);
  const offline=async()=>{throw Error("offline")};
  const held=await collectHafstenWaterProvenance(base,known.sections[0],later,offline,attempt);
  assert.deepEqual(held.sections[0].pools[0].temperatureSource,{url:hafsten,checkedAt:stamp});
  const changed=await collectHafstenWaterProvenance(known,undefined,later,async()=>a.replace("28-gradigt","27-gradigt"),attempt);
  assert.equal(changed.sections[0].pools[0].temperatureSource,undefined);
  assert.deepEqual(changed.sections[0].pools[0].temperature,[28,28]);
});
test("Parkbadet removes only unverified blanket 34, keeps conditional course note and does not infer general water temperature",async()=>{
  const base=p(),v=(await collectParkbadetCourseWater(base,undefined,stamp,"2027-01-01",fetch,attempt)).sections[0];
  assert.equal(v.pools[1].temperature,undefined);
  assert.equal(v.pools[1].temperatureSource,undefined);
  assert.ok(v.visit.notes.some(n=>n.includes("34 °C")&&n.includes("32 °C")&&n.includes("Ordinarie badtemperatur är inte bekräftad")));
  assert.deepEqual(v.pools[0],base.sections[0].pools[0]);
  assert.ok(v.visit.links.some(l=>l.url===course));
  assert.throws(()=>verifyParkbadetCourseWater(c.replace("32 grader","34 grader")));
  assert.throws(()=>verifyParkbadetCourseWater(c.replace("våren 2027","hösten 2026")));
  const invalid=await collectParkbadetCourseWater(base,undefined,stamp,"2027-01-01",async()=>c.replace("32 grader","34 grader"),attempt);
  assert.deepEqual(invalid,base);
});
test("Parkbadet preserves current and previous independent source-verified temperature, including a different approximation",async()=>{
  const base=p(),current=p(),prior=p().sections[0];
  current.sections[0].pools[1].temperatureSource={url:"https://example.org/current",checkedAt:stamp};
  const a=await collectParkbadetCourseWater(current,undefined,stamp,"2027-01-01",fetch,attempt);
  assert.deepEqual(a.sections[0].pools[1],current.sections[0].pools[1]);
  delete prior.pools[1].temperature;prior.pools[1].temperatureApproximate=33;
  prior.pools[1].temperatureSource={url:"https://example.org/prior",checkedAt:stamp};
  const b=await collectParkbadetCourseWater(base,prior,later,"2027-01-10",fetch,attempt);
  assert.deepEqual(b.sections[0].pools[1],prior.pools[1]);
  const offline=async()=>{throw Error("offline")};
  const preserved=await collectParkbadetCourseWater(base,prior,later,"2027-01-10",offline,attempt);
  assert.deepEqual(preserved.sections[0].pools[1],prior.pools[1]);
});

test("Källan reused rendered owner page verifies only the same nominal indoor pool; changed or hidden proof is not stamped",async()=>{
 const u="https://kallanhotel.com/relax",id="kallan-hotell-spa";
 const html=doc(u,"Spa i Norsjö - Källan Hotell | Källan Hotell","AVKOPPLING & VÄLBEFINNANDE",
  "<div><h2>37°</h2><p>UPPVÄRMD POOL</p></div><div><h2>90°</h2><p>BASTU</p></div><p>Unna dig avkoppling i vår relaxavdelning med uppvärmd pool, bastu, lounge och omklädningsrum.</p><p>Daggäster är välkomna med förbokning via vår hemsida. Öppettider för daggäster: 13:00-18:00</p>");
 const venues=JSON.parse(readFileSync(new URL("../data/registered-venues.json",import.meta.url),"utf8"));
 const v=venues.find(x=>x.id===id);
 const parsed=parseRegistered(v,html,html,"2027-01-01",stamp);
 assert.deepEqual(parsed.sections[0].pools,[{name:"Uppvärmd inomhuspool",kind:"leisure",temperature:[37,37],temperatureSource:{url:u,checkedAt:stamp}}]);
 // The old JSON-LD street/pin is corrected by the final registered wrapper,
 // but it used to block the earlier ownership guard. Keep expired hours unknown.
 const stale=html.replace("</head>",'<script type="application/ld+json">'+JSON.stringify({geo:{latitude:64.9059,longitude:19.4795},address:{streetAddress:"Kallsjövägen 26"}})+'</script></head>');
 const corrected=parseRegistered(v,stale,stale,"2027-01-01",stamp);
 assert.equal(corrected.sections[0].address,"Åmliden 70");
 assert.deepEqual(corrected.sections[0].location,[65.0273426,19.0249268]);
 assert.deepEqual(corrected.sections[0].pools,parsed.sections[0].pools);
 assert.equal(corrected.sections[0].sources.hours.checkedAt,"");
 const other=stale.replace("Kallsjövägen 26","Other verified address").replace("64.9059","60.123").replace("19.4795","16.123");
 const untouched=parseRegistered(v,other,other,"2027-01-01",stamp);
 assert.equal(untouched.sections[0].address,"Other verified address");
 assert.deepEqual(untouched.sections[0].location,[60.123,16.123]);
 assert.equal(untouched.sections[0].pools[0].temperatureSource,undefined);
 // The real venue wrapper receives the same rendered response once.
 // All other source attempts are offline and cannot refresh its other fields.
 const calls=[];
 const read=async url=>{if(url!==u)throw Error("offline");calls.push(url);return stale;};
 const imported=(await importRegistered(read,async(_,fn)=>{try{return await fn();}catch{return undefined;}},{facilities:[]} ,stamp,"2027-01-01")).find(x=>x.id===id);
 assert.equal(imported.sections[0].address,"Åmliden 70");
 assert.deepEqual(imported.sections[0].pools,parsed.sections[0].pools);
 assert.equal(imported.sections[0].sources.hours.checkedAt,"");
 // The new provenance rule reuses the already-read source and adds no fetch.
 assert.equal(calls.length,2);
 for(const modified of [html.replace("37°","36°"),html.replace("UPPVÄRMD POOL","UTOMHUSJACUZZI"),html.replace("<h2>37°","<h2 hidden>37°")]){
  const changed=applyKallanWaterProvenance(parsed,undefined,later,modified);
  assert.equal(changed.sections[0].pools[0].temperatureSource,undefined);
  assert.deepEqual(changed.sections[0].pools[0].temperature,[37,37]);
 }
 const independent=structuredClone(parsed); independent.sections[0].pools[0].temperatureSource={url:"https://example.org/verified",checkedAt:stamp};
 assert.deepEqual(applyKallanWaterProvenance(independent,undefined,later,html),independent);
 const wrong=structuredClone(parsed);wrong.sections[0].pools[0].name="Utomhusjacuzzi";
 assert.equal(existingWaterProvenanceRoute(wrong,wrong.sections[0]),undefined);
});
