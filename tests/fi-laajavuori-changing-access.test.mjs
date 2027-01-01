import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-kylpyla-scandic-laajavuori",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T13:47:00Z";
function seed(){
 const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 c.facilities=c.facilities.filter(f=>f.id===id);const f=c.facilities[0],s=f.sections.find(s=>s.id===id);
 return {c,f,s};
}
const page=f=>finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
const secondary='<html><head><title>'+r.secondaryTitle+'</title><link rel="canonical" href="'+r.supplement+'"></head><body><main><h1>'+r.secondaryHeading+'</h1><p>'+r.evidence[0]+'</p></main></body></html>';
const data={primary:r.primaryDigest,secondary};
test("Laajavuori completed 2025 access improvements scope only to changing-room passage",()=>{
 const {c,s}=seed();assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(c,"2027-01-01T13:22:00Z");const before=structuredClone(s);
 assert.equal(s.amenities.accessible?.available??null,null);applyFinnishVisitorFacts(c,"2027-01-01T13:40:33.676Z");
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.match(s.amenities.accessible.note,/pukuhuoneita parannettiin/u);
 assert.match(s.amenities.accessible.note,/ei esteetöntä pääsyä altaisiin/u);
 assert.deepEqual(s.amenities,{...before.amenities,accessible:s.amenities.accessible});
 for(const k of ["pools","admission","hours","closure"]) assert.deepEqual(s[k],before[k]);assert.ok(isCatalogue(c));
 // Independent current operator inventory was verified after the access
 // review; all five earlier measured basins and all other facts stay exact.
 const afterAccess=structuredClone(s);
 assert.equal(afterAccess.pools.length,5);
 applyFinnishVisitorFacts(c,at);
 afterAccess.pools.push({name:"Poreallas",kind:"leisure",temperature:[34,34],
   temperatureSource:{url:"https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",checkedAt:"2027-01-01T13:40:33.677Z"}});
 assert.deepEqual(s,afterAccess);assert.ok(isCatalogue(c));
});
test("whole dated signed minutes text digest and current named operator spa required",()=>{
 const {f,s}=seed(),p=page(f),before=structuredClone(s);assert.ok(p);
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
 for(const bad of [{...data,primary:"0".repeat(64)},{...data,secondary:secondary.replace("<p>","<p hidden>")},{...data,secondary:secondary.replace("800 m2","500 m2")},{...data,secondary:secondary.replace(r.secondaryHeading,"Another spa")}]) {
  assert.throws(()=>applyFinnishVisitorPage(p,s,bad,at));assert.deepEqual(s,before);
 }
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.closure={from:"2027-01-01",ongoing:true,text:"Construction"};}]) {
  const t=seed();mutate(t.f,t.s);assert.ok(!page(t.f));applyFinnishVisitorFacts(t.c,at);assert.equal(t.s.amenities.accessible?.available??null,null);
 }
 applyFinnishVisitorPage(p,s,data,at);assert.equal(s.amenities.accessible.source.checkedAt,at);
});
test("exact public municipal and operator paths; reject invalid PDF before fetching another site",async()=>{
 const requests=[],fake=async url=>{
  requests.push(String(url));const res=new Response("not a PDF",{status:200,headers:{"content-type":"application/pdf"}});Object.defineProperty(res,"url",{value:String(url)});return res;
 };
 await assert.rejects(readAdaptedAccessPair(id,r.url,fake),/Unexpected adapted venue access document/);
 assert.deepEqual(requests,[r.url]);await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid",fake));assert.deepEqual(requests,[r.url]);
});
test("bounded live signed minutes and current spa match full normalized text proof",{skip:process.env.VOLTURA_LIVE_FI_LAAJAVUORI_ACCESS!=="1"},async()=>{
 const proof=await readAdaptedAccessPair(id,r.url);assert.equal(adaptedAccessPairFingerprint(id,r.url,proof),entry.digest);
});
