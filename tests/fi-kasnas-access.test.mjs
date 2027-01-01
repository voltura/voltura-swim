import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync as read} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="fi-saaristokylpyla-kasnas",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T09:00:00Z";
function fresh(){
 const cat=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url))),f=cat.facilities.find(f=>f.id===id),s=f.sections[0];
 s.amenities.accessible={available:null};
 return {cat,f,s};
}
const secondary='<title>Anpassad motion - Kimitoön</title><link rel="canonical" href="'+r.supplement+'"><main><h1>Anpassad motion</h1><p>'+r.evidence.join(" ")+'</p></main>';
const operator='<title>Kasnäs</title><main><p>'+r.operatorEvidence[0]+'</p></main>';
const data={primary:r.primaryDigest,secondary,operator};

test("Kasnäs standing mobility adaptations are explicitly scoped, dated and not inferred wheelchair pool entry",()=>{
 const {cat,f,s}=fresh(),before=structuredClone(s);
 applyFinnishVisitorFacts(cat,"2027-01-01T08:51:00Z");
 assert.deepEqual(s.amenities.accessible,{available:null});
 assert.ok(applyFinnishVisitorFacts(cat,at));
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.deepEqual({...s.amenities,accessible:before.amenities.accessible},before.amenities);
 assert.match(s.amenities.accessible.note,/vuoden 2023.*kaiteellinen porras/u);
 assert.match(s.amenities.accessible.note,/Ei vahvistettua allasnostinta/u);
 assert.ok(isCatalogue(cat));
 applyFinnishVisitorFacts(cat,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.source.checkedAt,entry.checkedAt);
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.closure={reason:"Closed"};},(f)=>{f.operator="Other";}]) {
  const x=fresh();mutate(x.f,x.s);
  assert.ok(!finnishVisitorPages("fi",x.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
});
test("Kasnäs three-source evidence rejects altered municipal report, current adaptation or spa identity",()=>{
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 assert.deepEqual(p.keys,["accessible"]);
 const verified={...p,entry:{...p.entry,digest:adaptedAccessPairFingerprint(id,r.url,data)}};
 for(const changed of [{...data,primary:"0".repeat(64)},{...data,secondary:secondary.replace(r.evidence[1],"Different programme")},
                       {...data,operator:operator.replace("Kasnäsin kylpylä","Other pool")},
                       {...data,operator:operator.replace("<main>","<main hidden>")}]) assert.throws(()=>applyFinnishVisitorPage(verified,s,changed,at));
 applyFinnishVisitorPage(verified,s,data,at);
 assert.equal(s.amenities.accessible.source.checkedAt,at);
 s.amenities.accessible={available:false,source:{url:"https://example.invalid/new",checkedAt:at}};
 applyFinnishVisitorPage(verified,s,data,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.available,false);
});
test("exact public three-source fetch returns PDF digest only, refuses non-PDF content and unapproved URL",async()=>{
 const urls=[r.url,r.supplement,r.website],seen=[];
 const bytes=Buffer.from("%PDF-1.6 fake fixture only");
 const fake=async(url)=>{
  const u=String(url),i=urls.indexOf(u);assert.ok(i>=0);seen.push(u);
  const response=new Response([bytes,secondary,operator][i],{status:200,headers:{"content-type":i===0?"application/pdf":"text/html"}});
  Object.defineProperty(response,"url",{value:u});return response;
 };
 const got=await readAdaptedAccessPair(id,r.url,fake);
 assert.deepEqual(seen,urls);
 assert.deepEqual(got,{primary:createHash("sha256").update(bytes).digest("hex"),secondary,operator});
 assert.throws(()=>adaptedAccessPairFingerprint(id,r.url,got));
 await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid",fake));
 const bad=async(url)=>{const res=new Response("not a PDF",{status:200,headers:{"content-type":"application/pdf"}});Object.defineProperty(res,"url",{value:String(url)});return res;};
 await assert.rejects(readAdaptedAccessPair(id,r.url,bad),/Unexpected Kasnäs access document/);
});
