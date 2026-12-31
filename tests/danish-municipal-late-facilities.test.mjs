import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
const find=(c,id)=>c.facilities.flatMap(f=>f.sections).find(s=>s.id===id);
const src=r=>({url:r.url,checkedAt:r.checkedAt});
for(const id of ["dk-slagelse-svoemmehal","dk-korsoer-svoemmehal"])test(id+" exact municipal tower evidence, distinct venue",()=>{
 const c=structuredClone(seed),s=find(c,id),r=nordicVisitorReviews.get(id).find(r=>r.amenities?.divingTower);
 assert.ok(recordNordicVisitorFacts(s,r,src(r),true));
 assert.deepEqual(s.amenities.divingTower,{available:true,source:src(r)});
 assert.match(s.visit.links.find(l=>l.url===r.url).title,/5-meter platform/);
 const independent={available:false,source:{url:"https://example.test/",checkedAt:"2026-12-30T00:00:00Z"}};
 s.amenities.divingTower=independent;recordNordicVisitorFacts(s,r,src(r),true);assert.deepEqual(s.amenities.divingTower,independent);
 assert.ok(isCatalogue(c));
});
test("Slagelse has three lift-equipped pools according to organiser; confirm operation with hall",()=>{
 const c=structuredClone(seed),s=find(c,"dk-slagelse-svoemmehal"),r=nordicVisitorReviews.get(s.id).find(r=>r.amenities?.accessible);
 assert.ok(recordNordicVisitorFacts(s,r,src(r),true));assert.ok(s.amenities.accessible.available);assert.match(s.visit.links.find(l=>l.url===r.url).title,/aftal brug ved offentlig svømning/);
 const visit=nordicVisitorReviews.get(s.id).find(r=>r.note?.startsWith("Tag en hængelås"));
 assert.ok(recordNordicVisitorFacts(s,visit,src(visit),true));assert.match(s.visit.notes.join(" "),/hængelås/);
 assert.ok(isCatalogue(c));
});
for(const name of ["flintholm","frederiksberg"])test(name+" kurbad temperatures preserve independently documented restricted basin",()=>{
 const c=structuredClone(seed),id="dk-"+name+"-svoemmehal-kurbad",s=find(c,id),r=nordicPoolReviews.get(id).find(r=>r.url.endsWith(name+"-kurbad"));
 if(name==="frederiksberg"){const other={url:"https://example.test/",checkedAt:"2026-12-30T00:00:00Z"};Object.assign(s.pools[1],{temperature:[33,34],temperatureSource:other});}
 assert.ok(recordNordicPoolReview(s,r,src(r),true));
 if(name==="flintholm"){assert.deepEqual(s.pools[0].temperature,[36,36]);assert.equal(s.pools[1].temperatureApproximate,33);assert.deepEqual(s.pools[1].temperatureSource,src(r));}
 else{assert.equal(s.pools[0].temperatureApproximate,38);assert.equal(s.pools[1].temperatureSource.url,"https://example.test/");assert.deepEqual(s.pools.at(-1).temperature,[13,15]);}
 assert.equal(s.pools[1].restricted,true);
 assert.ok(isCatalogue(c));
});
test("Børkop club class is term-limited and independent of public opening hours; lap temperature approximate",async()=>{
 const c=structuredClone(seed),f=c.facilities.find(f=>f.id==="dk-boerkop-svoemmehal"),s=f.sections[0],r=swimOrganiserReviews.find(r=>r.sectionId===s.id&&r.url.endsWith("/751"));
 const api=swimOrganiserCollector([r]);assert.equal(api.swimOrganiserPages(f,s,"2027-04-08").length,1);assert.equal(api.swimOrganiserPages(f,s,"2027-04-09").length,0);
 const oldHours=structuredClone(s.hours);const candidate={market:"dk",facilities:[f]};
 await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:"2026-12-31T15:46:00Z",sharedDownload:async()=>{throw Error("offline");},report:()=>{},canStartSource:()=>false});
 assert.deepEqual(s.hours,oldHours);assert.equal(s.amenities.classes.validTo,"2027-04-08");
 s.pools=[{name:"25 m bassin",kind:"lap",length:25}];
 const pool=nordicPoolReviews.get(s.id).find(r=>r.url.endsWith("/751"));assert.ok(recordNordicPoolReview(s,pool,src(pool),true));assert.equal(s.pools[0].temperatureApproximate,28);
 assert.ok(isCatalogue(c));
});
