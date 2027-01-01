import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-runnin-kylpyla",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T10:24:00Z";
function fresh(){
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id);return {cat,f,s};
}
test("Runni step-free spa floor preserves pool stairs and unknown water entry, no early proof",()=>{
 const {cat,f,s}=fresh();assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(cat,"2027-01-01T10:22:00Z");assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.accessible.available,true);
 assert.ok(isCatalogue(cat));assert.deepEqual(s.amenities.accessible.source,{url:r.url,checkedAt:entry.checkedAt});
 assert.match(s.amenities.accessible.note,/neljää leveää porrasta/u);
 assert.match(s.amenities.accessible.note,/itsenäistä pyörätuolilla veteen pääsyä ei ole vahvistettu/u);
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 for(const mutate of [(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.reservationOnly=true;}]){
   const t=fresh();mutate(t.f,t.s);applyFinnishVisitorFacts(t.cat,at);
   assert.equal(t.s.amenities.accessible?.available??null,null);assert.ok(!finnishVisitorPages("fi",t.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
});
test("Runni rejects missing exact stair and handrail proof, wrong product link, or different operator",()=>{
 const html=(url,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main>'+body+'</main></body></html>';
 const data={primary:html(r.url,r.primaryTitle,"<h1>"+r.primaryHeading+"</h1>"+r.primaryEvidence.map(x=>"<p>"+x+"</p>").join("")+'<a href="'+r.providerLink+'">Operated hotel</a>'),secondary:html(r.supplement,r.secondaryTitle,"<h1>Operator</h1><p>"+r.evidence.join(" ")+"</p>")};
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
 for(const bad of [{...data,primary:data.primary.replace(r.primaryEvidence[1],"Different access statement")},{...data,primary:data.primary.replace(r.primaryEvidence[2],"Different features")},{...data,primary:data.primary.replace(r.providerLink,"https://other.invalid")},{...data,secondary:data.secondary.replace(r.secondaryTitle,"Other spa")}])
   assert.throws(()=>adaptedAccessPairFingerprint(id,r.url,bad));
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 applyFinnishVisitorPage(p,s,data,at);assert.equal(s.amenities.accessible.available,true);
});
test("live Runni exact regional operator listing and current owner spa",{
 skip:process.env.VOLTURA_LIVE_FI_RUNNI!=="1"
},async()=>{
 const data=await readAdaptedAccessPair(id,r.url);
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
});
