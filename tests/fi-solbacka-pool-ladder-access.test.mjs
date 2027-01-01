import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-solbackan-uima-allas",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T13:47:00Z";
function seed(){const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));c.facilities=c.facilities.filter(f=>f.id===id);const f=c.facilities[0],s=f.sections.find(s=>s.id===id);return {c,f,s};}
const page=(f,t=at)=>finnishVisitorPages("fi",f,t,true).find(p=>p.entry.adaptedAccessPair===id);
const html=(u,t,b)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body><main>'+b+'</main></body></html>';
const data={primary:html(r.url,r.primaryTitle,'<h1>'+r.primaryHeading+'</h1><p>'+r.primaryEvidence[1]+'</p><h4>'+r.poolHeading+'</h4><p>'+r.primaryEvidence[0]+'</p>'),secondary:html(r.supplement,r.secondaryTitle,r.evidence.map(x=>'<p>'+x+'</p>').join(""))};
test("Solbacka exact pool ladder limitation has fixed spring review and never alters other facilities",()=>{
 const {c,s,f}=seed();assert.equal(s.amenities.accessible?.available??null,null);applyFinnishVisitorFacts(c,"2027-01-01T13:34:00Z");const before=structuredClone(s);
 assert.equal(s.amenities.accessible?.available??null,null);applyFinnishVisitorFacts(c,at);
 assert.deepEqual(s.amenities.accessible,{available:false,note:r.note,guidance:r.note,validTo:"2027-04-02",source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.deepEqual(s.amenities,{...before.amenities,accessible:s.amenities.accessible});
 for(const k of ["pools","admission","hours","reservationOnly","closure"])assert.deepEqual(s[k],before[k]);assert.ok(isCatalogue(c));
 assert.ok(!page(f,"2027-04-03T00:00:00Z"));const fresh=seed();applyFinnishVisitorFacts(fresh.c,"2027-04-03T00:00:00Z");assert.equal(fresh.s.amenities.accessible?.available??null,null);
 applyFinnishVisitorPage(page(f),s,data,"2027-02-01T08:00:00Z");assert.equal(s.amenities.accessible.source.checkedAt,entry.checkedAt);
});
test("Solbacka exact ladder adjacent to named pool, current owner and programme season required",()=>{
 const {s,f}=seed(),before=structuredClone(s),p=page(f);assert.ok(p);assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
 for(const bad of [{...data,primary:data.primary.replace(r.poolHeading,"Other pool")},{...data,primary:data.primary.replace("<p>"+r.primaryEvidence[0],"<p hidden>"+r.primaryEvidence[0])},{...data,primary:data.primary.replace("2.4.2027","2.4.2028")},{...data,primary:data.primary.replace("Jyrkät tikkaat","Loivat portaat")},{...data,secondary:data.secondary.replace("4,8x20","4,8x25")}]){assert.throws(()=>applyFinnishVisitorPage(p,s,bad,at));assert.deepEqual(s,before);}
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.reservationOnly=false;}]){const t=seed();mutate(t.f,t.s);assert.ok(!page(t.f));applyFinnishVisitorFacts(t.c,at);assert.equal(t.s.amenities.accessible?.available??null,null);}
 recordFinnishVisitorFacts(s,{...entry,digest:"0".repeat(64)},at);assert.equal(s.amenities.accessible?.available??null,null);
 recordFinnishVisitorFacts(s,{...entry,negativeProofThrough:"2028-04-02"},at);assert.equal(s.amenities.accessible?.available??null,null);
});
test("bounded exact public reads only and reject another route",async()=>{const requests=[],fake=async url=>{const u=String(url);requests.push(u);const res=new Response(u===r.url?data.primary:data.secondary,{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(res,"url",{value:u});return res;};assert.deepEqual(await readAdaptedAccessPair(id,r.url,fake),data);assert.deepEqual(requests,[r.url,r.supplement]);await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid",fake));assert.deepEqual(requests,[r.url,r.supplement]);});
