import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-riihimaen-maauimala",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T13:18:00Z";
function seed(){
 const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 c.facilities=c.facilities.filter(f=>f.id===id);const f=c.facilities[0],s=f.sections.find(s=>s.id===id);
 s.closure=structuredClone(r.seasonalClosure);return {c,f,s};
}
const page=f=>finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
const html=(title,body,head)=>'<html><head><title>'+title+'</title>'+head+'</head><body><main>'+body+'</main></body></html>';
const heading=h=>'<h1>'+h+'</h1>';
const paragraphs=a=>a.map(x=>'<p>'+x+'</p>').join("");
const canonical=u=>'<link rel="canonical" href="'+u+'">';
const primary=html(r.primaryTitle,heading(r.primaryHeading)+paragraphs(r.primaryEvidence),canonical(r.url)+'<meta property="article:published_time" content="'+r.primaryPublished+'">');
const secondary=html(r.secondaryTitle,heading(r.secondaryHeading)+paragraphs(r.evidence),canonical(r.supplement));
const data={primary,secondary};
test("dated completed lift establishes only the physical route to the outdoor pool level",()=>{
 const {c,s}=seed();assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(c,"2027-01-01T13:07:00Z");const before=structuredClone(s);
 assert.equal(s.amenities.accessible?.available??null,null);applyFinnishVisitorFacts(c,at);
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.match(s.amenities.accessible.note,/ei ulkoaltaisiin siirtymistä/u);
 assert.deepEqual(s.amenities,{...before.amenities,accessible:s.amenities.accessible});
 for(const k of ["pools","admission","hours","closure"]) assert.deepEqual(s[k],before[k]);assert.ok(isCatalogue(c));
});
test("exact dated physical evidence and current municipal authored identity are necessary",()=>{
 const {f,s}=seed(),p=page(f),before=structuredClone(s);assert.ok(p);
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
 for(const bad of [{...data,primary:primary.replace(r.primaryPublished,"2024-01-23T17:08:55+02:00")},{...data,primary:primary.replace("<p>","<p hidden>")},{...data,primary:primary.replace("hissillä pääsee","hissillä ei pääse")},{...data,secondary:secondary.replace("1.6.2026","1.6.2024")},{...data,secondary:secondary.replace("Salpausseläntie 16","Other address")}]) {
  assert.throws(()=>applyFinnishVisitorPage(p,s,bad,at));assert.deepEqual(s,before);
 }
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.closure.text="Construction ongoing at outdoor level";}]) {
  const t=seed();mutate(t.f,t.s);assert.ok(!page(t.f));applyFinnishVisitorFacts(t.c,at);assert.equal(t.s.amenities.accessible?.available??null,null);
 }
 applyFinnishVisitorPage(p,s,data,at);assert.equal(s.amenities.accessible.source.checkedAt,at);
});
test("bounded live source proof matches exact dated route evidence",{skip:process.env.VOLTURA_LIVE_FI_RIIHIMAKI_OUTDOOR!=="1"},async()=>{
 const proof=await readAdaptedAccessPair(id,r.url);assert.equal(adaptedAccessPairFingerprint(id,r.url,proof),entry.digest);
});
