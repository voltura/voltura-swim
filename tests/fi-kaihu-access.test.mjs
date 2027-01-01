import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {adaptedAccessSpecs,adaptedAccessReviews,adaptedAccessPairFingerprint,readAdaptedAccessPair} from "../scripts/fi-adapted-venue-source.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="fi-saunaravintola-kaihu-mikkeli",r=adaptedAccessSpecs[id],entry=adaptedAccessReviews.find(x=>x.section===id).entries[0],at="2027-01-01T09:05:00Z";
function fresh(){
 const cat=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url))),f=cat.facilities.find(f=>f.id===id),s=f.sections[0];
 s.amenities.accessible={available:null};
 return {cat,f,s};
}
const primary='<title>'+r.primaryTitle+'</title><link rel="canonical" href="'+r.url+'"><main><h1>'+r.primaryHeading+'</h1><p>'+r.primaryEvidence.join(" ")+'</p><h2>Suur-Savon Leipomo Lounaskahvila</h2><p>Unrelated restaurant</p></main>';
const secondary='<title>Saunaravintola KAIHU | Mikkelipuisto</title><link rel="canonical" href="'+r.supplement+'"><main><p>'+r.evidence.join(" ")+'</p><a href="'+r.operatorLink+'">Täältä</a></main>';
const data={primary,secondary};
test("Kaihu operator adaptation applies only exact sauna and retains rooftop and water limitations",()=>{
 const {cat,f,s}=fresh();
 applyFinnishVisitorFacts(cat,"2027-01-01T08:57:00Z");
 const before=structuredClone(s);
 assert.deepEqual(s.amenities.accessible,{available:null});
 assert.ok(applyFinnishVisitorFacts(cat,at));
 assert.deepEqual(s.amenities.accessible,{available:true,note:r.note,guidance:r.note,source:{url:r.url,checkedAt:entry.checkedAt}});
 assert.deepEqual({...s.amenities,accessible:before.amenities.accessible},before.amenities);
 assert.match(s.amenities.accessible.note,/Toiseen saunaan pääsee pyörätuolilla lattiatasolle/u);
 assert.match(s.amenities.accessible.note,/Rooftop-terassi on portaiden takana/u);
 assert.match(s.amenities.accessible.note,/Altaaseen tai avantoon siirtymistä.*ei ole vahvistettu/u);
 assert.ok(isCatalogue(cat));
 applyFinnishVisitorFacts(cat,"2027-01-02T09:00:00Z");
 assert.equal(s.amenities.accessible.source.checkedAt,entry.checkedAt);
 for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.closure={reason:"Closed"};},(f)=>{f.operator="Other";}]) {
  const x=fresh();mutate(x.f,x.s);
  assert.ok(!finnishVisitorPages("fi",x.f,at,true).some(p=>p.entry.adaptedAccessPair===id));
 }
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry.adaptedAccessPair===id));
});
test("Kaihu adaptation must occur within exact article subsection and current operator link",async()=>{
 const {f,s}=fresh(),p=finnishVisitorPages("fi",f,at,true).find(p=>p.entry.adaptedAccessPair===id);
 assert.deepEqual(p.keys,["accessible"]);
 const verified={...p,entry:{...p.entry,digest:adaptedAccessPairFingerprint(id,r.url,data)}};
 for(const changed of [{...data,primary:primary.replace("Toiseen saunaan mahtuu myös pyörätuolilla lattiatasolle.","Other accessibility")},{...data,primary:primary.replace("Saunaravintola Kaihu Myös Mikkelipuistossa","Different venue")},{...data,primary:primary.replace("<p>","<p hidden>")},
  {...data,secondary:secondary.replace(r.operatorLink,"https://example.invalid/other")}])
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
