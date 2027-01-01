import test from "node:test";
import assert from "node:assert/strict";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {grimseyCurrentRoute,grimseyCurrentProof,grimseyCurrentUrl,grimseyInventoryUrl,applyReviewedGrimseyProgramme} from "../scripts/iceland-grimsey-current-hours.mjs";
import {icelandPools} from "../scripts/iceland-pool-hours-registry.mjs";
const id="is-sundlaugin-i-grimsey",name="Sundlaugin í Grímsey",old="https://www.akureyri.is/grimsey/afthreying/sundlaug",at=grimseyCurrentProof.checkedAt;
const html="<title>Sundlaugin í Grímsey - Akureyrarbær</title><main><h1>Sundlaugin í Grímsey</h1><p>Vallargötu 611 Grímsey</p><p>Opnunartími:</p><p>Alla virka daga 17.00-18.15 Lokað um helgar</p></main>";
const inventory="<title>Íþróttamannvirki - Akureyrarbær</title><main><h1>Íþróttamannvirki</h1><p>Sundlaug Grímseyjar (1989) Sundlaugin er 12,5x6 metrar innanhús laug, með heitum potti. Notkun: Skólasund og almenningur.</p><p>Síðast uppfært 15. desember 2026</p></main>";
function fixture(){const s={id,name,website:old,environment:"indoor",location:[66.5374414,-18.00951],address:"Vallargötu, 611 Grímsey",hours:[],exceptions:[],sources:{hours:{url:old,checkedAt:""},facts:{url:"https://laug.is/laug/sundlaugin-i-grimsey",checkedAt:"2026-12-07T16:58:48.450Z"}},visit:{notes:["Independent facts"]}};const f={id,name,operator:"",municipalityCode:"6000",sections:[s]};return {s,f,c:{market:"is",facilities:[f]}};}
test("Grímsey actual current proof supplies previously missing ordinary winter hours, not New Year opening",()=>{
 const{s,f,c}=fixture(),prior=structuredClone(s);
 assert.equal(applyReviewedGrimseyProgramme(c,new Date(Date.parse(at)-1).toISOString()),false);
 assert.equal(applyReviewedGrimseyProgramme(c,at),true);assert.equal(s.sources.hours.checkedAt,at);assert.equal(s.sources.hours.url,grimseyCurrentUrl);
 assert.ok(s.hours[0].week.slice(0,5).every(d=>d[0].start===1020&&d[0].end===1095));assert.deepEqual(s.hours[0].week.slice(5),[[],[]]);assert.equal(s.hours[0].validTo,"2027-01-31");assert.deepEqual(s.exceptions,[{from:"2027-01-01",to:"2027-01-01",kind:"swim",unconfirmed:true}]);assert.deepEqual(s.visit,prior.visit);
 assert.equal(applyReviewedGrimseyProgramme(c,at),false);const route=icelandPools.find(x=>x.id===id);assert.equal(route.destination(f,s),true);assert.equal(route.owns(s,{url:grimseyCurrentUrl,checkedAt:at}),true);
 const other=fixture();other.s.sources.hours.checkedAt=at;assert.equal(applyReviewedGrimseyProgramme(other.c,at),false);other.s.sources.hours.checkedAt="";other.s.closure={reason:"New closure"};assert.equal(applyReviewedGrimseyProgramme(other.c,at),false);
});
test("Grímsey live route protects exact current municipal source, public inventory, destination and dates",()=>{
 const proofs={main:nordicPageFingerprint(html,grimseyCurrentUrl).digest,inventory:nordicPageFingerprint(inventory,grimseyInventoryUrl).digest};const route=grimseyCurrentRoute(proofs),source={url:grimseyCurrentUrl,checkedAt:at};
 const r=route.parse(html,source,route.slug,inventory);assert.equal(r.hours.length,1);assert.equal(r.exceptions[0].unconfirmed,true);
 assert.throws(()=>route.parse(html.replace("17.00-18.15","17.00-18.30"),source,route.slug,inventory));assert.throws(()=>route.parse(html,source,route.slug,inventory.replace("almenningur","starfsmenn")));
 assert.throws(()=>route.parse(html,{...source,checkedAt:"2026-12-31T12:00:00Z"},route.slug,inventory));assert.throws(()=>route.parse(html,{...source,url:old},route.slug,inventory));assert.throws(()=>route.parse(html,{...source,checkedAt:"2027-02-01T12:00:00Z"},route.slug,inventory));
 const{s,f}=fixture();assert.equal(route.destination(f,{...s,address:"Other"}),false);
});

test("Grímsey historical municipal seed is accepted only by the exact reviewed overlay",async()=>{
 const {matchesReviewedIcelandDestination}=await import("../scripts/nordic-reviewed-sections.mjs");
 const route=icelandPools.find(x=>x.id===id);
 const live=fixture(),seed=fixture();seed.s.sources.facts={url:grimseyCurrentUrl,checkedAt:"2026-12-08T00:00:00.000Z"};
 assert.equal(route.destination(live.f,live.s),true);assert.equal(route.destination(seed.f,seed.s),false);
 assert.equal(matchesReviewedIcelandDestination(route,live.f,live.s,seed.f,seed.s),true);
 assert.equal(matchesReviewedIcelandDestination(route,seed.f,seed.s,seed.f,seed.s),true);
 seed.s.sources.facts.url="https://example.org/";assert.equal(matchesReviewedIcelandDestination(route,live.f,live.s,seed.f,seed.s),false);
 seed.s.sources.facts.url=grimseyCurrentUrl;seed.s.sources.facts.checkedAt=at;assert.equal(matchesReviewedIcelandDestination(route,live.f,live.s,seed.f,seed.s),false);
 seed.s.sources.facts.checkedAt="2026-12-08T00:00:00.000Z";seed.s.location=[66.53744,-18.00951];assert.equal(matchesReviewedIcelandDestination(route,live.f,live.s,seed.f,seed.s),false);
});
