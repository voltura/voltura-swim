import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="fi-saunaravintola-kaarna-kaarina",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T09:10:00Z";
function fresh(){
 const cat=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url))),f=cat.facilities.find(f=>f.id===id),s=f.sections[0];
 s.amenities.accessible={available:null};
 return {cat,f,s};
}
const page=(url,title,heading,parts)=>'<title>'+title+'</title><link rel="canonical" href="'+url+'"><main><h1>'+heading+'</h1><p>'+parts.join(" ")+'</p></main>';
const primary=page(r.url,r.primaryTitle,r.primaryHeading,r.primaryEvidence);
const secondary=page(r.supplement,"Kaarina-päivää juhlistettiin perinteisin menoin | Kaarina","Kaarina-päivää juhlistettiin perinteisin menoin",r.evidence);
const operator=page(r.website,"Sauna | Saunaravintola Kaarna","Rentouttavat löylyt Saunaravintola Kaarnassa",r.operatorEvidence);
const data={primary,secondary,operator};
test("Kaarna official municipal award supports exact sauna and pier mobility adaptations, not water entry or adjacent club",()=>{
 const {cat,f,s}=fresh();
 applyFinnishVisitorFacts(cat,"2027-01-01T09:01:00Z");
 const before=structuredClone(s);
 assert.deepEqual(s.amenities.accessible,{available:null});
 assert.ok(applyFinnishVisitorFacts(cat,at));
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.deepEqual({...s.amenities,accessible:before.amenities.accessible},before.amenities);
 assert.match(s.amenities.accessible.note,/esteettömät kulkuväylät pysäköintialueelta, sauna ja laituri/u);
 assert.match(s.amenities.accessible.note,/veteen siirtymistä ei ole erikseen vahvistettu/u);
 assert.match(s.amenities.accessible.note,/ei erillistä uimaseuran/u);
 assert.ok(isCatalogue(cat));
 applyFinnishVisitorFacts(cat,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.source.checkedAt,entry.checkedAt);
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.closure={reason:"Closed"};},(f)=>{f.operator="Other";}]) {
  const x=fresh();mutate(x.f,x.s);
  assert.ok(!finnishVisitorPages("fi",x.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
});
test("Kaarna published municipal accessibility award wording, completed award and exact sauna must all be verified",async()=>{
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 assert.deepEqual(p.keys,["accessible"]);
 const verified={...p,entry:{...p.entry,digest:adaptedAccessPairFingerprint(id,r.url,data)}};
 for(const changed of [{...data,primary:primary.replace(r.primaryEvidence[2],"Other venue")},{...data,secondary:secondary.replace(r.evidence[2],"Different award")},{...data,primary:primary.replace("<p>","<p hidden>")},
  {...data,operator:operator.replace("Hovirinnan rannalla","Other address")}])
  assert.throws(()=>applyFinnishVisitorPage(verified,s,changed,at));
 applyFinnishVisitorPage(verified,s,data,at);
 assert.equal(s.amenities.accessible.source.checkedAt,at);
 s.amenities.accessible={available:false,source:{url:"https://example.invalid/new",checkedAt:at}};
 applyFinnishVisitorPage(verified,s,data,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.available,false);
 const seen=[],urls=[r.url,r.supplement,r.website],fake=async(url)=>{const u=String(url),i=urls.indexOf(u);assert.ok(i>=0);seen.push(u);const res=new Response([primary,secondary,operator][i],{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(res,"url",{value:u});return res;};
 assert.deepEqual(await readAdaptedAccessPair(id,r.url,fake),data);
 assert.deepEqual(seen,urls);
 await assert.rejects(readAdaptedAccessPair(id,"https://example.invalid",fake));
});
