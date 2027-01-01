import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {danishScopedPhysical118Reviews as reviews,danishScopedPhysical118Readers as readers,scopedPhysical118Tuples,taarnbyFacilities118Fingerprint} from "../scripts/danish-scoped-physical118.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T20:30:00Z";
test("Physical source readers reject wrong routes and fabricated matching snippets",async()=>{
 assert.equal(new Set(reviews.map(r=>r.url)).size,reviews.length,"Composite sources must not share a cache key");
 for(const r of reviews){
  const read=readers.get(r.sectionId);
  await assert.rejects(read("https://other.invalid/",()=>assert.fail("Wrong source must not fetch")));
  let calls=0;
  await assert.rejects(read(r.url,async()=>{calls++;return new Response("<main>Pool 25 meters. No gym or tower.</main>",{status:200})}));
  assert.ok(calls>=1&&calls<=2);
 }
});
test("Eleven scoped physical absences only resolve exact section slots and expire",async()=>{
 for(const r of reviews){
  const after=r.danishScopedPhysical118ValidTo==="2027-04-30"?"2027-05-01T12:00:00Z":"2027-07-01T12:00:00Z";
  const retained=seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId)),f=structuredClone(retained),s=f.sections.find(s=>s.id===r.sectionId);
  const entry={facility:retained,section:retained.sections.find(s=>s.id===r.sectionId)},source={url:r.url,checkedAt:r.checkedAt};
  for(const key of r.absent)s.amenities[key]={available:null};
  const baseline=structuredClone(f);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readers.get(r.sectionId));
  assert.deepEqual(page.rules,[r],"Composite source must not replace an independent existing reader");
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("changed"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  assert.equal(recordNordicVisitorFacts({...s,address:"Other address"},r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,website:"https://other.invalid"},r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,id:"dk-kai-vandkulturhuset-papiroeen-other"},r,source),false);
  const protectedSection=structuredClone(s);
  for(const key of r.absent)protectedSection.amenities[key]={available:true,source:{url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"}};
  assert.equal(recordNordicVisitorFacts(protectedSection,r,source),false);
  for(const key of r.absent)protectedSection.amenities[key]={available:null,source:{url:"https://other.invalid",checkedAt:"2026-12-30T08:40:11.287Z"}};
  assert.equal(recordNordicVisitorFacts(protectedSection,r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,pools:[...s.pools,{name:"Other basin"}]},r,source),false);
  const b=Buffer.from(JSON.stringify(scopedPhysical118Tuples[r.sectionId]));
  assert.equal(createHash("sha256").update(b).digest("hex"),r.digest);
  applyNordicReviewedArticle(page,s,b,at);
  for(const key of r.absent){
   assert.deepEqual(s.amenities[key],{available:false,source,validTo:r.danishScopedPhysical118ValidTo,guidance:r.amenityGuidance[key]});
   baseline.sections.find(x=>x.id===s.id).amenities[key]=structuredClone(s.amenities[key]);
   assert.equal(documentedAmenity(s,key,r.danishScopedPhysical118ValidTo).available,false);
   assert.equal(documentedAmenity(s,key,after.slice(0,10)).available,null);
  }
  assert.deepEqual(f,baseline);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
  const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
  for(const key of r.absent){
   assert.ok(health.queue.some(q=>q.section===s.id&&q.field===key));
   s.amenities[key]={available:null};
  }
  applyNordicVisitorReview("dk",f,s,entry,after);
  for(const key of r.absent)assert.equal(s.amenities[key].available,null);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after}),false);
 }
});

test("Vestbad outdoor negative cannot affect any separate indoor or wellness section",()=>{
 const r=reviews.find(x=>x.sectionId==="dk-vestbad-friluftsbad");
 const f=structuredClone(seed.facilities.find(x=>x.id===r.facilityId)),outdoor=f.sections.find(x=>x.id===r.sectionId);
 const peers=f.sections.filter(x=>x.id!==r.sectionId),before=structuredClone(peers),source={url:r.url,checkedAt:r.checkedAt};
 assert.equal(peers.length,2);
 for(const peer of peers)assert.equal(recordNordicVisitorFacts(peer,r,source),false);
 outdoor.amenities.hotTub={available:null};
 assert.equal(recordNordicVisitorFacts(outdoor,r,source),true);
 assert.equal(outdoor.amenities.hotTub.available,false);
 assert.deepEqual(peers,before);
});

test("Tårnby facility articles bind exact visible public model, venue, route and article text",()=>{
 const root="https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/svommehaller/";
 const v="vestamager-svommehal/",url=root+v+"faciliteter/",path=new URL(url).pathname;
 const good={Headline:"Faciliteter",Id:16185,CurrentPageId:16185,
   Breadcrumb:[{Url:path.slice(0,-"faciliteter/".length),Name:"Vestamager Svømmehal"},{Url:path,Name:"Faciliteter"}],
   MainContent:"<p>Vi tilbyder</p> <p>Banebassin med 10 baner på 25 meter og 4 baner på 50 meter Morskabsbassin Klatrevæg Platforme på 1 og 3 meter Rutsjebane Varmtvandsbassin Sauna.</p>"};
 const fixture=(m,extra="")=>"<html><head><title>Faciliteter</title></head><body><main><div "+extra+" class='js-gridcontentpage' data-model='"+JSON.stringify(m).replaceAll("'","&#39;")+"'></div></main></body></html>";
 assert.equal(taarnbyFacilities118Fingerprint(fixture(good),url).digest,"0de93cce95342dc72cdcf2f566b4c4cb5e2141265159e1768b4d8b4534f1b660");
 assert.throws(()=>taarnbyFacilities118Fingerprint(fixture(good),root+"kastrup-svommehal/faciliteter/"));
 assert.throws(()=>taarnbyFacilities118Fingerprint(fixture({...good,Id:16178}),url));
 assert.throws(()=>taarnbyFacilities118Fingerprint(fixture(good,"hidden"),url));
 assert.throws(()=>taarnbyFacilities118Fingerprint(fixture({...good,MainContent:'<p style="display:none">Vi tilbyder</p>'}),url));
});
