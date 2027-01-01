import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-viola-kodin-uima-allas",rule=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T10:07:00Z";
function fresh(){
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id);
 return {cat,f,s};
}
test("Viola-koti access adaptation is for the exact reserved pool, not walk-in",()=>{
 const {cat,f,s}=fresh();assert.equal(s.reservationOnly,true);assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(cat,"2027-01-01T10:05:00Z");
 assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.accessible.available,true);
 assert.equal(s.reservationOnly,true);assert.ok(isCatalogue(cat));assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:entry.checkedAt});
 assert.match(s.amenities.accessible.note,/6\.11\.2025/u);assert.match(s.amenities.accessible.note,/varattavilla vuoroilla/u);
 for(const mutate of [(f,s)=>{s.reservationOnly=false;},(f,s)=>{s.nonPublicAccess=true;},(f,s)=>{s.address="Other address";},f=>{f.operator="Other";}]){
   const t=fresh();mutate(t.f,t.s);applyFinnishVisitorFacts(t.cat,at);
   assert.equal(t.s.amenities.accessible?.available??null,null);
   assert.ok(!finnishVisitorPages("fi",t.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
 const t=fresh();t.s.amenities.accessible={available:false,source:{url:"https://other.invalid",checkedAt:at}};
 applyFinnishVisitorFacts(t.cat,at);assert.equal(t.s.amenities.accessible.available,false);
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
});
test("Viola-koti pair must contain exact dated pool accessibility and one current pool",()=>{
 const primary=('<html><head><title>'+rule.primaryTitle+'</title><link rel="canonical" href="'+rule.url+'"></head><body><main><h1>'+rule.primaryHeading+'</h1><time datetime="'+rule.primaryPublished+'">6.11.2025</time><p>'+rule.primaryEvidence.join(" ")+'</p></main></body></html>');
 const secondary=('<html><head><title>'+rule.secondaryTitle+'</title><link rel="canonical" href="'+rule.supplement+'"></head><body><main><h1>Uintipaikat</h1><p>'+rule.evidence.join(" ")+'</p></main></body></html>');
 const data={primary,secondary},digest=adaptedAccessPairFingerprint(id,rule.url,data);
 assert.match(digest,/^[0-9a-f]{64}$/u);
 for(const bad of [{...data,primary:primary.replace("allashissi","portaat")},{...data,primary:primary.replace(rule.primaryPublished,"2024-06-01T12:00:00Z")},{...data,secondary:secondary.replace("yksi uima-allas","kaksi allasta")}])
   assert.throws(()=>adaptedAccessPairFingerprint(id,rule.url,bad));
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 assert.ok(p);assert.deepEqual(p.keys,["accessible"]);
 assert.throws(()=>applyFinnishVisitorPage(p,s,data,at));assert.equal(s.amenities.accessible?.available??null,null);
});
test("live exact club programme and current one-pool venue evidence",{skip:process.env.VOLTURA_LIVE_FI_VIOLA!=="1"},async()=>{
 const data=await readAdaptedAccessPair(id,rule.url);assert.equal(adaptedAccessPairFingerprint(id,rule.url,data),entry.digest);
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 applyFinnishVisitorPage(p,s,data,at);assert.equal(s.amenities.accessible.available,true);assert.equal(s.reservationOnly,true);
});
