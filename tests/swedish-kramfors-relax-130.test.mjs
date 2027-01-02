
import test from "node:test";import assert from "node:assert/strict";
import {kramforsRelaxReview as r,kramforsRelaxPhoto as photo,verifyKramforsRelaxPages,refreshSwedishPhotoAmenities,swedishPhotoAmenityPages} from "../scripts/swedish-amenity-photo.mjs";
const own='<html><head><title>Kramforsviken</title></head><body><div><div><h2>Bastu - Hyr året runt</h2></div><div><img src="'+photo+'"></div></div></body></html>';
const hire='<html><head><title>Kramforsviken</title><link rel="canonical" href="'+r.website+'"></head><body><p>Vedeldad bastu, 3 timmar</p><p>Bastun är lämplig för upp till 8 personer.</p></body></html>';
const independent='<html><head><title>Kramforsvikens bastu</title></head><body><h1>Kramforsvikens bastu</h1><p>Platser 8</p><p>Extra rum Relax med stolar</p></body></html>';
test("Named Kramfors sauna current exact photo binding and independent sitting room",()=>{
 assert.match(verifyKramforsRelaxPages(own,hire,independent),/Bastu - Hyr året runt/);
 assert.throws(()=>verifyKramforsRelaxPages(own.replace('<img','<img hidden'),hire,independent));
 assert.throws(()=>verifyKramforsRelaxPages(own.replace('<div><img','</div><div><img'),hire,independent));
 assert.throws(()=>verifyKramforsRelaxPages(own,hire.replace("8 personer","4 personer"),independent));
 assert.throws(()=>verifyKramforsRelaxPages(own,hire,independent.replace("Relax med stolar","Omklädningsbänk")));
});
test("Reviewed exact sitting nook seed, no separate spa or other field changes",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination,id=r.sectionId,at="2027-01-02T03:30:00Z";
 const section={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true}},pools:[],hours:[],sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[section]},original=structuredClone(section);
 assert.equal(swedishPhotoAmenityPages(f,section,"2027-01-02").length,1);assert.deepEqual(swedishPhotoAmenityPages(f,{...section,address:"other"},"2027-01-02"),[]);
 await refreshSwedishPhotoAmenities([f],new Map(),assert.fail,async(_,fn)=>fn(),at,"2027-01-02");
 assert.equal(section.amenities.relaxArea.available,true);assert.equal(section.amenities.relaxArea.source.checkedAt,r.checkedAt);
 delete section.amenities.relaxArea;assert.deepEqual(section,original);
});
