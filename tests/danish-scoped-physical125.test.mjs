import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {danishScopedPhysical125Reviews as reviews,danishScopedPhysical125Readers as readers,scopedPhysical125Tuples,exactPhysical125PhotoLink,odsherred125FacilitiesDigest} from "../scripts/danish-scoped-physical125.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {matchesReviewWebsite,isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T00:30:00Z";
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
test("One scoped physical answer only resolve exact section slots and expire",async()=>{
 for(const r of reviews){
  const after=r.danishScopedPhysical125ValidTo==="2027-05-31"?"2027-06-01T12:00:00Z":"2027-07-01T12:00:00Z";
  const retained=seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId)),f=structuredClone(retained),s=f.sections.find(s=>s.id===r.sectionId);
  const entry={facility:retained,section:retained.sections.find(s=>s.id===r.sectionId)},source={url:r.url,checkedAt:r.checkedAt};
  for(const key of Object.keys(r.amenities))s.amenities[key]={available:null};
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
  for(const key of Object.keys(r.amenities))protectedSection.amenities[key]={available:true,source:{url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"}};
  assert.equal(recordNordicVisitorFacts(protectedSection,r,source),false);
  for(const key of Object.keys(r.amenities))protectedSection.amenities[key]={available:null,source:{url:"https://other.invalid",checkedAt:"2026-12-30T08:40:11.287Z"}};
  assert.equal(recordNordicVisitorFacts(protectedSection,r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,pools:[...s.pools,{name:"Other basin"}]},r,source),false);
  const b=Buffer.from(JSON.stringify(scopedPhysical125Tuples[r.sectionId]));
  assert.equal(createHash("sha256").update(b).digest("hex"),r.digest);
  applyNordicReviewedArticle(page,s,b,at);
  for(const key of Object.keys(r.amenities)){
   assert.deepEqual(s.amenities[key],{available:!r.absent.includes(key),source,validTo:r.danishScopedPhysical125ValidTo,guidance:r.amenityGuidance[key]});
   baseline.sections.find(x=>x.id===s.id).amenities[key]=structuredClone(s.amenities[key]);
   assert.equal(documentedAmenity(s,key,r.danishScopedPhysical125ValidTo).available,!r.absent.includes(key));
   assert.equal(documentedAmenity(s,key,after.slice(0,10)).available,null);
  }
  assert.deepEqual(f,baseline);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
  const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
  for(const key of Object.keys(r.amenities)){
   assert.ok(health.queue.some(q=>q.section===s.id&&q.field===key));
   s.amenities[key]={available:null};
  }
  applyNordicVisitorReview("dk",f,s,entry,after);
  for(const key of Object.keys(r.amenities))assert.equal(s.amenities[key].available,null);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after}),false);
 }
});


test("Bound relative public photo links require the reviewed exact representation",()=>{
 const owner="https://photos.invalid/pool/hall";
 const url="https://photos.invalid/media/hall.jpg?rxy=0.1,0.2&width=500";
 assert.equal(exactPhysical125PhotoLink('<img src="/media/hall.jpg?rxy=0.1,0.2&amp;width=500">',owner,url),true);
 assert.equal(exactPhysical125PhotoLink('<source data-srcset="/media/hall.jpg?rxy=0.1,0.2&amp;width=500) 1x">',owner,url),true);
 assert.equal(exactPhysical125PhotoLink('<img src="/media/hall.jpg?rxy=0.1,0.2&amp;width=800">',owner,url),false);
 assert.equal(exactPhysical125PhotoLink('<img src="https://other.invalid/media/hall.jpg?rxy=0.1,0.2&amp;width=500">',owner,url),false);
 assert.equal(exactPhysical125PhotoLink('<div data-src="/media/hall.jpg?rxy=0.1,0.2&amp;width=500"></div>',owner,url),false);
});

test("Exact public Odsherred facilities panels guard heading, identity and complete panel text",()=>{
 const url="https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/vig/",heading="Vig Svømmehal",panel="panel-b12e64cf-12c6-41a9-9529-ded4715d525d",content="25 meter multibassin og varmtvandsbassin";
 const html='<main><h1>'+heading+'</h1><div class="c-accordion-group"><button class="c-accordion-header" aria-controls="'+panel+'">Faciliteter</button><div class="c-accordion-panel" id="'+panel+'">'+content+'</div></div></main>';
 assert.equal(odsherred125FacilitiesDigest(html,url,heading,panel),createHash("sha256").update(content).digest("hex"));
 assert.throws(()=>odsherred125FacilitiesDigest(html,url.replace("/vig/","/asnaes/"),heading,panel));
 assert.throws(()=>odsherred125FacilitiesDigest(html.replace(heading,"Other hall"),url,heading,panel));
 assert.throws(()=>odsherred125FacilitiesDigest(html.replace("aria-controls","data-controls"),url,heading,panel));
 assert.throws(()=>odsherred125FacilitiesDigest(html.replace("</main>",'<div id="'+panel+'">Duplicate</div></main>'),url,heading,panel));
 assert.notEqual(odsherred125FacilitiesDigest(html.replace(content,content+" og boblebad"),url,heading,panel),createHash("sha256").update(content).digest("hex"));
});

test("Vig exact observed municipal route migration retains the same live and seed identity only",()=>{
 const r=reviews.find(x=>x.sectionId==="dk-vig-svoemmehal"),original=seed.facilities.find(f=>f.id===r.sectionId),draft=structuredClone(original),s=draft.sections.find(s=>s.id===r.sectionId),old=r.website,current="https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/vig/";
 const former=original.sections.find(s=>s.id===r.sectionId);
 assert.equal(former.website,old);s.website=current;s.amenities.hotTub={available:null};
 assert.ok(matchesReviewWebsite(s,old));assert.ok(matchesReviewWebsite(former,current));
 for(const mismatch of [{id:"dk-other"},{name:"Other"},{address:"Other address"},{environment:"outdoor"},{reservationOnly:true},{website:"https://other.invalid"}])assert.equal(matchesReviewWebsite({...s,...mismatch},old),false);
 assert.ok(isNordicReviewDestination("dk",draft,s,{facility:original,section:former},r,at));
 assert.ok(nordicReviewedArticles("dk",draft,at,true).some(p=>p.rules.includes(r)));
 const before=structuredClone(s),source={url:r.url,checkedAt:r.checkedAt};
 assert.equal(recordNordicVisitorFacts(s,r,source),true);
 before.amenities.hotTub={available:false,source,validTo:r.danishScopedPhysical125ValidTo,guidance:r.amenityGuidance.hotTub};assert.deepEqual(s,before);
});
