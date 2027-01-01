import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="fi-uusi-sauna-helsinki",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T09:00:00Z";
function fresh(){
 const cat=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url))),f=cat.facilities.find(f=>f.id===id),s=f.sections[0];
 s.amenities.accessible={available:null};
 return {cat,f,s};
}
const primary='<title>'+r.primaryTitle+'</title><link rel="canonical" href="'+r.url+'"><meta property="article:published_time" content="'+r.primaryPublished+'"><main><h1>'+r.primaryHeading+'</h1><p>'+r.primaryEvidence.join(" ")+'</p></main>';
const secondary='<title>Uusi Sauna Helsingin Jätkäsaaressa</title><main><p>'+r.evidence.join(" ")+'</p></main>';
const data={primary,secondary};
test("Uusi Sauna provider interview confirms floor-level room access, never bench or universal wheelchair access",()=>{
 const {cat,f,s}=fresh(),before=structuredClone(s);
 applyFinnishVisitorFacts(cat,"2027-01-01T08:54:00Z");
 assert.deepEqual(s.amenities.accessible,{available:null});
 assert.ok(applyFinnishVisitorFacts(cat,at));
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.deepEqual({...s.amenities,accessible:before.amenities.accessible},before.amenities);
 assert.match(s.amenities.accessible.note,/2\.8\.2024/u);
 assert.match(s.amenities.accessible.note,/Lauteille ei ole esteetöntä siirtymisratkaisua/u);
 assert.ok(isCatalogue(cat));
 applyFinnishVisitorFacts(cat,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.source.checkedAt,entry.checkedAt);
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.closure={reason:"Closed"};},(f)=>{f.operator="Other";}]) {
  const x=fresh();mutate(x.f,x.s);
  assert.ok(!finnishVisitorPages("fi",x.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
});
test("Uusi Sauna exact interview date, operator limitation and current same venue are all required",async()=>{
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 assert.deepEqual(p.keys,["accessible"]);
 const verified={...p,entry:{...p.entry,digest:adaptedAccessPairFingerprint(id,r.url,data)}};
 for(const changed of [{...data,primary:primary.replace(r.primaryPublished,"2027-01-01")},
  {...data,primary:primary.replace("mutta vain lattiatasoon","ja lauteille asti")},
  {...data,primary:primary.replace("<p>","<p hidden>")},
  {...data,secondary:secondary.replace("Välimerenkatu 10","Other address")}])
   assert.throws(()=>applyFinnishVisitorPage(verified,s,changed,at));
 applyFinnishVisitorPage(verified,s,data,at);
 assert.equal(s.amenities.accessible.source.checkedAt,at);
 s.amenities.accessible={available:false,source:{url:"https://example.invalid/new",checkedAt:at}};
 applyFinnishVisitorPage(verified,s,data,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.available,false);
 const seen=[],fake=async(url)=>{const u=String(url);seen.push(u);const res=new Response(u===r.url?primary:secondary,{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(res,"url",{value:u});return res;};
 assert.deepEqual(await readAdaptedAccessPair(id,r.url,fake),data);
 assert.deepEqual(seen,[r.url,r.supplement]);
 await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid",fake));
});
