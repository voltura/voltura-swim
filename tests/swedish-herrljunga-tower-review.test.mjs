import test from "node:test";
import assert from "node:assert/strict";
import { swedishAmenityPages,refreshSwedishAmenities } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";

const r=swedishAmenityReviews.find(row=>row.sectionId==="herrljunga-sportcenter"&&row.key==="divingTower");
const fixture=()=> {
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
  const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]};
  return [f,s];
};
const stamp="2027-01-01T11:00:00.000Z";
const read=async()=>{throw Error("offline")};
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
test("Herrljunga reviewed former tower remains unavailable only within a finite evidence horizon",async()=>{
  const [f,s]=fixture();
  assert.ok(swedishAmenityPages(f,s,"2027-01-01").some(x=>x.url===r.url&&x.keys.includes("divingTower")));
  assert.ok(!swedishAmenityPages(f,s,"2027-04-01").some(x=>x.url===r.url&&x.keys.includes("divingTower")));
  await refreshSwedishAmenities([f],new Map(),read,safe,stamp,"2027-01-01");
  assert.deepEqual(s.amenities.divingTower,{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance});
  const prior=new Map([[s.id,structuredClone(s)]]);
  await refreshSwedishAmenities([f],prior,read,safe,"2027-04-01T11:00:00.000Z","2027-04-01");
  assert.deepEqual(s.amenities.divingTower,{available:null});
});
test("Herrljunga does not overwrite new independent positive evidence or another section",async()=>{
 const positive={available:true,source:{url:"https://example.test/installed",checkedAt:stamp}};
 for(const field of ["current","prior","section"]){
   const [f,s]=fixture();const prior=new Map();
   if(field==="current")s.amenities.divingTower=positive;
   if(field==="prior")prior.set(s.id,{amenities:{divingTower:positive}});
   if(field==="section")s.environment="outdoor";
   await refreshSwedishAmenities([f],prior,read,safe,stamp,"2027-01-01");
   assert.notEqual(s.amenities.divingTower?.available,false);
   if(field==="current")assert.deepEqual(s.amenities.divingTower,positive);
 }
});
