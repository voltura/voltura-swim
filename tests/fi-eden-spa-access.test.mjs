import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-nokian-kylpylahotelli-eden",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T10:25:00Z";
function fresh(){
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id);return {cat,f,s};
}
test("Eden access to the named spa is specific, dated limitations do not promise every pool or change prices",()=>{
 const {cat,f,s}=fresh();assert.equal(s.amenities.accessible?.available??null,null);
 applyFinnishVisitorFacts(cat,"2027-01-01T10:24:00Z");assert.equal(s.amenities.accessible?.available??null,null);
 const admission=structuredClone(s.admission);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.accessible.available,true);
 assert.ok(isCatalogue(cat));assert.deepEqual(s.amenities.accessible.source,{url:r.url,checkedAt:entry.checkedAt});
 assert.match(s.amenities.accessible.note,/Helmikuun 2021/u);
 assert.match(s.amenities.accessible.note,/muihin altaisiin ei ollut esteetöntä kulkua/u);
 assert.deepEqual(s.admission,admission);
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 for(const mutate of [(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.environment="outdoor";}]){
   const t=fresh();mutate(t.f,t.s);applyFinnishVisitorFacts(t.cat,at);
   assert.equal(t.s.amenities.accessible?.available??null,null);assert.ok(!finnishVisitorPages("fi",t.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
});
test("Eden exact city confirmation, historical first-person limitations and current operator are all required",async()=>{
 const html=(url,title,body,date)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'">'+(date?'<meta property="article:published_time" content="'+date+'">':'')+'</head><body><main>'+body+'</main></body></html>';
 const data={primary:html(r.url,r.primaryTitle,"<h1>"+r.primaryHeading+"</h1>"+r.primaryEvidence.map(x=>"<p>"+x+"</p>").join("")+'<a href="'+r.providerLink+'">Operated spa</a>',r.primaryPublished),
 secondary:html(r.supplement,r.secondaryTitle,"<h1>Historical experience</h1><p>"+r.evidence.join(" ")+"</p>",r.secondaryPublished),
 operator:html(r.website,r.operatorTitle,"<h1>Operator</h1><p>"+r.operatorEvidence.join(" ")+"</p>")};
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
 for(const bad of [{...data,primary:data.primary.replace(r.primaryEvidence[1],"Different access statement")},{...data,secondary:data.secondary.replace(r.evidence[2],"Different features")},{...data,primary:data.primary.replace(r.providerLink,"https://other.invalid")},{...data,secondary:data.secondary.replace(r.secondaryPublished,"2027-01-01T10:24:24.000Z")},{...data,operator:data.operator.replace(r.operatorTitle,"Other spa")}])
   assert.throws(()=>adaptedAccessPairFingerprint(id,r.url,bad));
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 applyFinnishVisitorPage(p,s,data,at);assert.equal(s.amenities.accessible.available,true);
 const urls=[];
 const fetchImpl=async(url)=>{const u=String(url);urls.push(u);const res=new Response(u===r.url?data.primary:u===r.supplement?data.secondary:data.operator,{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(res,"url",{value:u});return res;};
 assert.deepEqual(await readAdaptedAccessPair(id,r.url,fetchImpl),data);
 assert.deepEqual(urls,[r.url,r.supplement,r.website]);
});
test("live Eden exact city, dated physical observations and current operator",{
 skip:process.env.VOLTURA_LIVE_FI_EDEN!=="1"
},async()=>{
 const data=await readAdaptedAccessPair(id,r.url);
 assert.equal(adaptedAccessPairFingerprint(id,r.url,data),entry.digest);
});
