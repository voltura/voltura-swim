import test from "node:test";
import assert from "node:assert/strict";
import {refreshSwedishPdfAmenities,swedishPdfAmenityPages,stockholmWinterCafeReviews,verifyStockholmWinterCafeText} from "../scripts/swedish-amenity-pdf.mjs";
const now="2027-01-02T13:00:00Z";
const noFetch=async()=>undefined;
for(const r of stockholmWinterCafeReviews)test("winter café exact section "+r.sectionId,async()=>{
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng",length:25}],visit:{notes:[],links:[]},sources:{}};
  const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
  assert.ok(swedishPdfAmenityPages(f,s,"2027-01-02").some(p=>p.url===r.url));
  assert.equal(swedishPdfAmenityPages(f,s,"2027-04-01").some(p=>p.url===r.url),false);
  await refreshSwedishPdfAmenities([f],new Map(),assert.fail,noFetch,now,"2027-01-02");
  assert.equal(s.amenities.cafe.available,false);assert.equal(s.amenities.cafe.validTo,"2027-03-31");
  assert.equal(s.amenities.cafe.source.checkedAt,r.checkedAt);
  delete s.amenities.cafe;assert.deepEqual(f,before);
  for(const [prop,value] of [["id","sibling"],["address","other"],["environment","outdoor"],["website","https://example.test/other"]]){
    const altered={...structuredClone(s),[prop]:value},other={...f,sections:[altered]};
    await refreshSwedishPdfAmenities([other],new Map(),assert.fail,noFetch,now,"2027-01-02");
    assert.equal(altered.amenities.cafe,undefined);
  }
  await refreshSwedishPdfAmenities([f],new Map(),assert.fail,noFetch,"2027-04-01T04:30:00Z","2027-04-01");
  assert.deepEqual(f,before);
  const own={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
  s.amenities.cafe=own;await refreshSwedishPdfAmenities([f],new Map(),assert.fail,noFetch,now,"2027-01-02");
  assert.deepEqual(s.amenities.cafe,own);
});
test("Kioskvältaren PDF exact pages, City officer and closure are required",()=>{
  const first=stockholmWinterCafeReviews[0],last=stockholmWinterCafeReviews.at(-1),pages=Array(31).fill("");
  pages[0]="PROJEKTET KIOSK- VÄLTAREN";
  pages[10]=first.proof;
  pages[11]="Mathias Uhrner, Kundförvaltare för idrottsfastigheter på Fastighetskontoret på Stockholms stad hyreskontrakten som staden har med sina tre simhallscaféer";
  pages[13]=last.proof;
  assert.equal(verifyStockholmWinterCafeText(pages,first.url),first.proof);
  assert.equal(verifyStockholmWinterCafeText(pages,last.url),last.proof);
  assert.throws(()=>verifyStockholmWinterCafeText(pages,"https://example.test"));
  for (const p of [0,10,11,13]) { const changed=pages.slice();changed[p]="Changed";assert.throws(()=>verifyStockholmWinterCafeText(changed,first.url)); }
});
