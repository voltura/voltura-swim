import assert from "node:assert/strict";
import {test} from "node:test";
import {collectVitaNetworkWater,verifiedVitaNetworkTemperature,vitaNetworkWaterRoute} from "../scripts/swedish-pool-network-water.mjs";
const network="https://swecamp.se/destinationer/vita-sandars-camping/";
const operator="https://vitasandarscamping.se/aktiviteter/poolomrade/";
const stamp="2027-01-01T08:03:00.000Z";
const f=()=>({id:"vita-sandars-poolbad",name:"Vita Sandars poolbad",operator:"Vita Sandars Camping AB",municipalityCode:"1461",sections:[{
  id:"vita-sandars-poolbad",name:"Vita Sandars poolbad",website:operator,address:"Vita Sannar Campingen 1",environment:"outdoor",
  pools:[{name:"Stora utomhusbassängen",kind:"leisure"},{name:"Barnpool med rutschkanor",kind:"leisure"}],
  visit:{notes:["Säsongsöppet."],links:[{title:"Badet",url:operator}]},
  amenities:{sauna:{available:true}},sources:{hours:{url:operator,checkedAt:stamp}}}]});
const doc=(u,title,heading,body,foot="")=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+heading+'</h1>'+body+'</main>'+foot+'</body></html>';
const qa='<div class="faq__item"><div class="faq__title"><div class="faq__question">Är poolen uppvärmd?</div></div><div class="faq__answer"><p>Ja! Poolen håller en temperatur mellan 24-27°C.</p></div></div>';
const n=doc(network,"Vita Sandar I Camping I Swecamp","Vita Sandars Camping: Ett familjeparadis vid Vänern",
  '<p>Välkommen till Vita Sandars Camping, en underbar familjevänlig plats belägen i Mellerud, längs en av Vänerns bästa stränder.</p><a href="https://vitasandarscamping.se">Gå till Vita Sandars Camping</a>'+qa);
const o=doc(operator,"Poolområde I Aktiviteter I Vita Sandars Camping","Poolområde",
  '<p>Poolen ligger centralt på campingområdet och är ett populärt samlingsställe för gäster som vill bada, leka eller koppla av i solen.</p>'+
  '<p>Här finns pool och barnpool med vattenrutschbanor där de yngre gästerna kan leka tryggt i vattnet. Entré till poolområdet kostar 50 kr per person och dag, då kan man gå in och ut som man vill under hela dagen (barn 0–3 år går in gratis)!</p>',
  '<footer>Vita Sandars Camping AB Vita Sannar Campingen 1 <a href="https://www.swecamp.se/">En del av</a></footer>');
const retrieve=async u=>u===network?n:o;
const attempt=async(_u,read)=>{try{return await read();}catch{return undefined;}};
test("Vita Sandar's reciprocal member listing verifies the advertised main-pool range only",async()=>{
  assert.deepEqual(verifiedVitaNetworkTemperature(n,o),[24,27]);
  const base=f(), result=await collectVitaNetworkWater(base,undefined,stamp,retrieve,attempt);
  assert.equal(vitaNetworkWaterRoute(base,base.sections[0]),network);
  const a=result.sections[0], b=base.sections[0];
  assert.deepEqual(a.pools[0].temperatureRangeApproximate,[24,27]);
  assert.deepEqual(a.pools[0].temperatureSource,{url:network,checkedAt:stamp});
  assert.equal(a.pools[0].temperature,undefined);
  assert.deepEqual(a.pools[1],b.pools[1]);
  assert.equal(a.sources,b.sources);assert.equal(a.amenities,b.amenities);
  assert.match(a.visit.notes.at(-1),/inte en aktuell mätning/);
});
test("Vita Sandar rejects hidden, repeated, changed or wrong member evidence and ambiguous child scope",()=>{
  for(const altered of [n.replace(qa,qa+qa),n.replace('class="faq__answer"','class="faq__answer" hidden'),n.replace("24-27","25-27"),n.replace("https://vitasandarscamping.se","https://example.org")])
    assert.throws(()=>verifiedVitaNetworkTemperature(altered,o));
  for(const altered of [o.replace("pool och barnpool","två pooler"),o.replace("En del av","Annat nätverk"),o.replace("Campingen 1","Campingen 8")])
    assert.throws(()=>verifiedVitaNetworkTemperature(n,altered));
});
test("Vita Sandar keeps independent water, source identity and existing data",async()=>{
  const base=f();base.sections[0].pools[0].temperature=[25,25];
  const no=async()=>{throw Error("must not fetch");};
  assert.deepEqual(await collectVitaNetworkWater(base,undefined,stamp,no,attempt),base);
  const wrong=f();wrong.operator="Wrong Camping";
  assert.deepEqual(await collectVitaNetworkWater(wrong,undefined,stamp,no,attempt),wrong);
  const last=f().sections[0];last.pools[0].temperatureSource={url:"https://example.org/pool",checkedAt:stamp};last.pools[0].temperature=[26,26];
  const newBase=f();assert.deepEqual(await collectVitaNetworkWater(newBase,last,stamp,no,attempt),newBase);
});
test("Vita Sandar leaves the prior stamp on transport and retires only owned stale evidence after a changed source",async()=>{
  const initial=await collectVitaNetworkWater(f(),undefined,stamp,retrieve,attempt);
  const later="2027-01-10T08:03:00.000Z";
  const prior=initial.sections[0];
  const offline=await collectVitaNetworkWater(f(),prior,later,async()=>{throw Error("offline")},attempt);
  assert.equal(offline.sections[0].pools[0].temperatureSource.checkedAt,stamp);
  const changed=await collectVitaNetworkWater(initial,prior,later,async u=>u===network?n.replace("24-27","25-28"):o,attempt);
  assert.equal(changed.sections[0].pools[0].temperatureSource,undefined);
  assert.deepEqual(changed.sections[0].pools[1],initial.sections[0].pools[1]);
  assert.deepEqual(changed.sections[0].visit.notes,["Säsongsöppet."]);
  assert.deepEqual(await collectVitaNetworkWater(f(),prior,later,async u=>u===network?n.replace("24-27","25-28"):o,attempt),f());
});
