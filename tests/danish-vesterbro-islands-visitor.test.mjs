import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
test("Vesterbro's separately registered adult class is current and cannot become public swimming time",async()=>{
 const c=structuredClone(seed),f=c.facilities.find(f=>f.id==="dk-vesterbro"),s=f.sections[0],r=swimOrganiserReviews.find(r=>r.sectionId===s.id&&r.key==="classes");
 const api=swimOrganiserCollector([r]);assert.equal(api.swimOrganiserPages(f,s,"2027-06-21").length,1);assert.equal(api.swimOrganiserPages(f,s,"2027-06-22").length,0);
 const oldHours=structuredClone(s.hours),candidate={market:"dk",facilities:[f]};
 assert.equal(await api.refreshNordicSwimOrganisers({candidate,reviewedSeed:structuredClone(candidate),checkedAt:"2026-12-31T15:50:00Z",sharedDownload:async()=>{throw Error("offline");},report:()=>{},canStartSource:()=>false}),true);
 assert.deepEqual(s.hours,oldHours);assert.equal(s.amenities.classes.validTo,"2027-06-21");assert.match(s.amenities.classes.guidance,/ikke offentlig åbningstid/);
 assert.ok(isCatalogue(c));
});
test("Islands Brygge mobility barriers are documented without claiming every visitor is inaccessible",()=>{
 const c=structuredClone(seed),f=c.facilities.find(f=>f.id==="dk-islands-brygge"),s=f.sections[0],r=nordicVisitorReviews.get(s.id).find(r=>r.url.includes("godadgang"));
 const source={url:r.url,checkedAt:r.checkedAt};
 assert.equal(recordNordicVisitorFacts(s,r,source,true),true);
 assert.equal(s.amenities.accessible,undefined);assert.match(s.visit.links.find(l=>l.url===source.url).title,/stiger/);assert.ok(isCatalogue(c));
 const other={available:true,source:{url:"https://example.test/",checkedAt:"2026-12-30T00:00:00Z"}};s.amenities.accessible=other;
 recordNordicVisitorFacts(s,r,source,true);assert.deepEqual(s.amenities.accessible,other);
});
