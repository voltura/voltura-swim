import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {hitraNamedGeometry121,romskogNamedPartial121} from "../scripts/norwegian-hitra-romskog-physical121.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now="2027-01-01T22:30:00Z",get=r=>structuredClone(seed.facilities.find(f=>f.id===r.sectionId));
const source=r=>({url:r.url,checkedAt:now});

test("Hitrahallen current named three basin dimensions add width/depth without restamping prior measured temperature",()=>{
 const r=hitraNamedGeometry121,f=get(r),s=f.sections[0],original=structuredClone(s);
 const pages=nordicReviewedArticles("no",f,now,true),page=pages.find(p=>p.url===r.url&&p.rules.includes(r));
 assert.ok(page?.keys.includes("dimensions"));
 assert.equal(recordNordicPoolReview(s,r,source(r),true),true);
 assert.deepEqual(s.pools,[
  {...original.pools[0],width:10,depth:[0.85,3.45]},
  {...original.pools[1],width:3,depth:[0.45,0.45]},
  {...original.pools[2],width:8,depth:[0.85,1.45]}
 ]);
 assert.deepEqual(s.sources.poolMeasurements,source(r));
 const stripped=structuredClone(s);
 stripped.pools=original.pools;stripped.sources.poolMeasurements=original.sources.poolMeasurements;
 assert.deepEqual(stripped,original);
 const other=get(r);other.sections[0].address="Other street";
 assert.ok(!nordicReviewedArticles("no",other,now,true).some(p=>p.rules.includes(r)));
 const conflict=structuredClone(original);conflict.pools[1].length=3;
 assert.equal(recordNordicPoolReview(conflict,r,source(r),true),false);
 const existing=structuredClone(original);existing.pools[0].width=11;
 assert.equal(recordNordicPoolReview(existing,r,source(r),true),false);
 assert.equal(recordNordicPoolReview(s,r,source(r),true),true);
 assert.deepEqual(s.pools.map(p=>p.temperatureSource),original.pools.map(p=>p.temperatureSource));
 assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Other source</title><p>16.6 × 10</p>",now));
 validateMarketCatalogue("no",{...seed,facilities:[f],cardThumbnails:undefined});
});

test("Rømskog partial current named pool inventory never invents count of the other indoor warm and cold tubs",()=>{
 const r=romskogNamedPartial121,f=get(r),s=f.sections[0],original=structuredClone(s);
 const page=nordicReviewedArticles("no",f,now,true).find(p=>p.url===r.url&&p.rules.includes(r));
 assert.ok(page?.keys.includes("visitor"));
 assert.equal(recordNordicPoolReview(s,r,source(r),true),true);
 assert.deepEqual(s.pools,[{name:"Innendørs svømmebasseng",kind:"leisure"},{name:"Utendørs jacuzzi",kind:"leisure"},{name:"Utendørs varmkulp",kind:"leisure"}]);
 assert.equal(s.poolCount,undefined);
 assert.ok(s.visit.notes.includes(r.note));
 assert.ok(original.visit.notes.every(n=>s.visit.notes.includes(n)));
 assert.ok(original.visit.links.every(l=>s.visit.links.some(x=>x.url===l.url&&x.title===l.title)));
 assert.deepEqual(s.sources.visit,original.sources.visit);
 const stripped=structuredClone(s);stripped.pools=original.pools;stripped.visit=original.visit;delete stripped.sources.poolMeasurements;
 assert.deepEqual(stripped,original);
 for(const wrong of [{...original,address:"Another street"},{...original,reservationOnly:false},{...original,pools:[{name:"Independent basin",kind:"leisure",length:20}]},{...original,poolCount:4}]){
  const before=structuredClone(wrong);assert.equal(recordNordicPoolReview(wrong,r,source(r),true),false);assert.deepEqual(wrong,before);
 }
 assert.equal(recordNordicPoolReview(s,r,source(r),true),true);
 assert.equal(s.visit.notes.filter(n=>n===r.note).length,1);
 const independent=structuredClone(s);independent.pools[0].length=15;const before=structuredClone(independent);
 assert.equal(recordNordicPoolReview(independent,r,source(r),true),false);assert.deepEqual(independent,before);
 assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Other source</title><p>Pool and sauna</p>",now));
 validateMarketCatalogue("no",{...seed,facilities:[f],cardThumbnails:undefined});
});
