import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-aurajarvi-sastamala",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T14:17:00Z";
function seed(){
 const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 c.facilities=c.facilities.filter(f=>f.id===id);const f=c.facilities[0],s=f.sections.find(s=>s.id===id);
 return {c,f,s};
}
const page=f=>finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
const html=(u,t,b)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body><main>'+b+'</main></body></html>';
const paragraphs=a=>a.map(x=>'<p>'+x+'</p>').join("");
const data={primary:html(r.url,r.primaryTitle,'<h2>'+r.primaryHeading+'</h2>'+paragraphs(r.primaryEvidence)),
 secondary:html(r.supplement,r.secondaryTitle,'<h1>'+r.secondaryHeading+'</h1><article class="projects status-publish hanke_hanketilanne-paattynyt"><div id="step10" class="project-loppuraportti">'+paragraphs(r.evidence)+'</div></article>')};
test("completed Aurajärvi men's doors and rails are structured without broad whole-site claim or note replacement",()=>{
 for(const owner of [r.owner,""]){
  const {c,f,s}=seed();f.operator=owner;assert.equal(s.amenities.accessible?.available??null,null);
  applyFinnishVisitorFacts(c,"2027-01-01T14:04:30Z");const before=structuredClone(s);
  assert.equal(s.amenities.accessible?.available??null,null);applyFinnishVisitorFacts(c,at);
  assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
  assert.match(s.amenities.accessible.note,/Miesten saunaosaston/u);assert.match(s.amenities.accessible.note,/naisten tilojen/u);
  assert.deepEqual(s.amenities,{...before.amenities,accessible:s.amenities.accessible});
  for(const k of ["visit","pools","admission","hours","closure"]) assert.deepEqual(s[k],before[k]);assert.ok(isCatalogue(c));
 }
});
test("completed public report and exact current club confirmation required",()=>{
 const {f,s}=seed(),p=page(f),before=structuredClone(s);assert.ok(p);
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
 for(const bad of [{...data,secondary:data.secondary.replace("hanke_hanketilanne-paattynyt","hanke_hanketilanne-kaynnissa")},{...data,secondary:data.secondary.replace("ovet esteettömiksi","ovet")},{...data,primary:data.primary.replace("<p>","<p hidden>")},{...data,primary:data.primary.replace("miesten puolen","naisten puolen")},{...data,secondary:data.secondary.replace("<p>","<p hidden>")}]) {
  assert.throws(()=>applyFinnishVisitorPage(p,s,bad,at));assert.deepEqual(s,before);
 }
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{f.operator="";s.sources.facts.url="https://invalid.example";},(f,s)=>{s.closure={from:"2027-01-01",ongoing:true,text:"Construction"};}]) {
  const t=seed();mutate(t.f,t.s);assert.ok(!page(t.f));applyFinnishVisitorFacts(t.c,at);assert.equal(t.s.amenities.accessible?.available??null,null);
 }
 applyFinnishVisitorPage(p,s,data,at);assert.equal(s.amenities.accessible.source.checkedAt,at);
});
test("bounded reads exact canonical current club URL and report",async()=>{
 const requests=[],fake=async url=>{
  const u=String(url);requests.push(u);const res=new Response(u===r.url?data.primary:data.secondary,{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(res,"url",{value:u});return res;
 };
 assert.deepEqual(await readAdaptedAccessPair(id,r.url,fake),data);assert.deepEqual(requests,[r.url,r.supplement]);
 await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid",fake));assert.deepEqual(requests,[r.url,r.supplement]);
});
test("live final report and current scope proofs",{skip:process.env.VOLTURA_LIVE_FI_AURAJARVI_ACCESS!=="1"},async()=>{
 const proof=await readAdaptedAccessPair(id,r.url);assert.equal(adaptedAccessPairFingerprint(id,r.url,proof),entry.digest);
});
