import test from "node:test";
import assert from "node:assert/strict";
import {firstCampAccessPolicy154,firstCampMapTargets154,firstCampMapReviews154,verifyFirstCampMap154,verifyFirstCampMapBytes154,readFirstCampMap154,refreshFirstCampMap154} from "../scripts/swedish-firstcamp-map154.mjs";
const html=(url,title,body)=>`<!doctype html><html><head><title>${title}</title><link rel="canonical" href="${url}"></head><body><main>${body}</main></body></html>`;
function sample(r){
 const node={title:r.label,acfDestination:{destinationCampingmap:{sourceUrl:r.mapUrl}}};
 const json=JSON.stringify({props:{pageProps:{post:{parent:{node},ancestors:{nodes:[node]}}}}});
 const camp=html(r.url,r.title,`<button>Områdeskarta</button><p>${r.proof}</p><p>${r.additionalProof??""}</p><script id="__NEXT_DATA__" type="application/json">${json}</script>`);
 const pool=html(r.poolUrl??r.website,r.poolTitle,`<p>${r.poolProofs.join(" ")}</p>`);
 const policy=html(firstCampAccessPolicy154,"Tillgänglighet på våra destinationer - First Camp","<p>Ledsagare eller personliga assistenter har fri entré till våra poolområden. Detta gäller både för boende och icke-boende gäster.</p>");
 const independent=html(r.independent,r.independentTitle,`<p>${r.independentProof}</p>`);
 return [camp,pool,policy,independent];
}
for(const r of firstCampMapTargets154)test(r.id+" binds two named map metadata keys, public button, exact pool and independent context",()=>{
 const [camp,pool,policy,independent]=sample(r);
 assert.ok(verifyFirstCampMap154(r,camp,pool,policy,independent).includes(r.proof));
 assert.throws(()=>verifyFirstCampMap154(r,camp.replace("<button","<button hidden"),pool,policy,independent),/disclosure/);
 assert.throws(()=>verifyFirstCampMap154(r,camp.replace(r.mapUrl,"https://wrong.test/map.jpg"),pool,policy,independent),/identity/);
 assert.throws(()=>verifyFirstCampMap154(r,camp,pool.replace(r.poolProofs[0],"Wrong pool"),policy,independent),/identity/);
 assert.throws(()=>verifyFirstCampMap154(r,camp,pool,policy.replace("fri entré","betald entré"),independent),/identity/);
 assert.throws(()=>verifyFirstCampMap154(r,camp,pool,policy,independent.replace(r.independentProof,"Wrong site")),/identity/);
 assert.throws(()=>verifyFirstCampMapBytes154(r,new Uint8Array(r.bytes)),/Changed/);
});
const stamp="2027-01-02T12:30:00Z",today="2027-01-02",safe=async()=>undefined;
function facility(r){
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 return {id:r.id,name,operator,municipalityCode,sections:[{id:r.id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{babysim:{available:true}},hours:[],pools:[{name:"Bassäng"}],visit:{notes:[],links:[]},sources:{}}]};
}
for(const r of firstCampMapTargets154)test(r.id+" preserves all unrelated answers, limits receipt to exact destination and season",async()=>{
 const f=facility(r),s=f.sections[0],before=structuredClone(f);
 const facts=firstCampMapReviews154.filter(x=>x.facilityId===r.id);
 await refreshFirstCampMap154([f],new Map(),assert.fail,safe,stamp,today);
 for(const x of facts){assert.equal(s.amenities[x.key].available,x.available);assert.ok(x.guidance.includes("Kontrollera")||x.guidance.includes("Fråga")||x.key!=="accessible");delete s.amenities[x.key];}
 assert.deepEqual(f,before);
 await refreshFirstCampMap154([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 for(const x of facts)s.amenities[x.key]={available:!x.available,source:{url:"https://other.test",checkedAt:stamp}};
 const conflict=structuredClone(f);await refreshFirstCampMap154([f],new Map(),assert.fail,safe,stamp,today);assert.deepEqual(f,conflict);
 const wrong=structuredClone(before);wrong.sections[0].address="Annan plats";await refreshFirstCampMap154([wrong],new Map(),assert.fail,safe,stamp,today);assert.deepEqual(wrong.sections[0].amenities,before.sections[0].amenities);
});
test("Do not read unknown map URL",async()=>assert.rejects(readFirstCampMap154("https://wrong.test/",assert.fail),/Wrong/));
