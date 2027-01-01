import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-villa-vihta-ikaalinen",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T13:18:00Z";
function seed(){
 const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 c.facilities=c.facilities.filter(f=>f.id===id);const f=c.facilities[0],s=f.sections.find(s=>s.id===id);
 // The current collected section has no explicit street address (the seed
 // predates this identity normalization); retain its exact existing point.
 delete s.address;return {c,f,s};
}
const page=f=>finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
const html=(title,body)=>`<html><head><title>${title}</title></head><body><main>${body}</main></body></html>`;
const primary=html(r.primaryTitle,`<h1>${r.primaryHeading}</h1>${r.primaryEvidence.map(x=>`<p>${x}</p>`).join("")}`);
const secondary=html(r.secondaryTitle,`<h1>${r.secondaryHeading}</h1><p>${r.evidence[1]}</p>`);
const data={primary,secondary};
test("Villa Vihta entry publishes only its post-rebuild accessible WC, without promising sauna or bathing access",()=>{
 const {c,s}=seed();
 assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(c,"2027-01-01T13:03:00Z");
 const before=structuredClone(s);
 assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(c,at);
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.match(s.amenities.accessible.note,/inva-WC/u);assert.match(s.amenities.accessible.note,/veteen ei ole vahvistettu/u);
 assert.deepEqual(s.amenities,{...before.amenities,accessible:s.amenities.accessible});
 assert.deepEqual(s.pools,before.pools);assert.deepEqual(s.admission,before.admission);assert.ok(isCatalogue(c));
 const other=seed();other.s.amenities.accessible={available:false,source:{url:"https://example.invalid/current",checkedAt:at}};
 applyFinnishVisitorFacts(other.c,at);assert.equal(other.s.amenities.accessible.available,false);
});
test("exact same current public sauna, complete visible post-fire adaptation and unchanged ownership are required",()=>{
 const {f,s}=seed(),p=page(f),before=structuredClone(s);assert.ok(p);
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
 for(const bad of [{...data,primary:primary.replace("inva-wc","wc")},{...data,primary:primary.replace("<p>"+r.primaryEvidence[2],"<p hidden>"+r.primaryEvidence[2])},{...data,primary:primary.replace("19.7.2024","19.7.2021")},{...data,secondary:secondary.replace(r.secondaryHeading,"Other venue")},{...data,secondary:secondary.replace("<h1>","<h1 hidden>")}]){
  assert.throws(()=>applyFinnishVisitorPage(p,s,bad,at));assert.deepEqual(s,before);
 }
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.nonPublicAccess=true;}]){
  const t=seed();mutate(t.f,t.s);assert.ok(!page(t.f));applyFinnishVisitorFacts(t.c,at);assert.equal(t.s.amenities.accessible?.available??null,null);
 }
 applyFinnishVisitorPage(p,s,data,at);assert.equal(s.amenities.accessible.source.checkedAt,at);
});
test("live bounded reads independently match the exact history and current public programme",{skip:process.env.VOLTURA_LIVE_FI_VIHTA!=="1"},async()=>{
 const proof=await readAdaptedAccessPair(id,r.url);assert.equal(adaptedAccessPairFingerprint(id,r.url,proof),entry.digest);
});
