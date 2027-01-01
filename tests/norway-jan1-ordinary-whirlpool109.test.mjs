import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const ids=["no-senjahopen-svommehall","no-husoy-svommebasseng","no-vangsvik-svommebasseng","no-gibostad-svommebasseng","no-ortun","no-dalebadet","no-elvetangenbadet","no-tastahallen"];
const rules=ids.map(id=>[norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id),"hotTub"]);
rules.push([nordicVisitorReviews.get("no-ortun").find(r=>r.amenities?.gym),"gym"]);
const at="2027-01-01T17:19:26.241Z",before="2027-01-01T17:05:50.162Z",src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c){
 applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
 const b=await collectionHealth(c,new Date(at));
 const prior=Object.fromEntries(ids.map(id=>[id,structuredClone(c.facilities.find(f=>f.id===id).sections[0])]));
 for(const [r,key] of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0];
  assert.equal(s.amenities[key].available,null,r.sectionId+" "+key);
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)));
  assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(r)));
  const mutations=[x=>x.address="Other address",x=>x.environment="outdoor",x=>x.reservationOnly=!x.reservationOnly,x=>x.website="https://invalid.example/"];
  if(key==="hotTub")mutations.push(x=>x.pools.pop(),x=>x.pools.push({name:"New hot tub",temperature:36}),x=>x.pools[0].length=99,x=>x.pools[0].temperatureSource={url:"https://invalid.example/",checkedAt:at},x=>x.sources.poolMeasurements.url="https://invalid.example/");
  for(const mut of mutations){const x=structuredClone(s);mut(x);assert.equal(recordNordicVisitorFacts(x,r,src(r)),false,r.sectionId);}
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.until}),false);
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},src(r)),false);
 }
 applyReviewedSections(c,catalogue,at);
 for(const [r,key] of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],old=prior[r.sectionId];
  old.amenities[key]={available:false,source:src(r),validTo:"2027-06-30",guidance:r.amenityGuidance[key]};
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("no",f,r.until,true).some(p=>p.rules.includes(r)));
 }
 for(const id of ids)assert.deepEqual(c.facilities.find(f=>f.id===id).sections[0],prior[id],id);
 // Explicit mixed independent provenance, restricted access and precision.
 const ortun=c.facilities.find(f=>f.id==="no-ortun").sections[0],tasta=c.facilities.find(f=>f.id==="no-tastahallen").sections[0];
 assert.equal(ortun.pools[1].temperatureMinimum,30);assert.ok(ortun.pools[1].temperatureMinimumSource);assert.equal(ortun.pools[1].temperature,undefined);
 assert.ok(tasta.pools[1].restricted);assert.equal(tasta.pools[1].temperatureApproximate,33);assert.ok(tasta.pools[1].temperatureSource);
 for(const [id,mut] of [["no-ortun",s=>delete s.pools[1].temperatureMinimumSource],["no-tastahallen",s=>s.pools[1].restricted=false],["no-dalebadet",s=>s.pools[0].width=10],["no-elvetangenbadet",s=>s.pools[1].width=10]]){
   const r=rules.find(([r,key])=>r.sectionId===id&&key==="hotTub")[0],x=structuredClone(c.facilities.find(f=>f.id===id).sections[0]);
   x.amenities.hotTub={available:null};mut(x);assert.equal(recordNordicVisitorFacts(x,r,src(r)),false,id);
 }
 const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
 assert.deepEqual([...bk].filter(x=>!ak.has(x)).sort(),rules.map(([r,k])=>r.sectionId+"|"+k).sort());
 assert.deepEqual([...ak].filter(x=>!bk.has(x)),[]);
 validateMarketCatalogue("no",c,true);
}
test("Nine exact ordinary scope reviews preserve all physical and independent visitor evidence",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact nine unknown fields only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
