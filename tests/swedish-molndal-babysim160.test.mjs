import test from "node:test";
import assert from "node:assert/strict";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";

const rows=swedishAmenityReviews.filter(r=>["streteredsbadet","abybadet-molndal","aquasund-malmo","badhuset-vastra-ingelstad","vattenhuset-sickla","uppsala-simarena","beckomberga-simhall"].includes(r.sectionId)&&r.key==="babysim");
const {pages,refreshSweden}=reviewedFilterArticles(rows,swedishAmenityArticle,"swedishAmenities");
const setup=r=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const section={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:{available:true}}};
 return {section,facility:{id:r.facilityId,name,operator,municipalityCode,sections:[section]}};
};
test("Babysim groups use exact named destinations and not the Norrköping Åbybadet",async()=>{
 assert.equal(rows.length,7);
 for(const r of rows){
  const {section,facility}=setup(r);
  assert.ok(pages(facility,section,"2027-01-02").some(p=>p.url===r.url));
  assert.deepEqual(pages(facility,{...section,address:"Hultvägen 6"},"2027-01-02"),[]);
  assert.deepEqual(pages(facility,{...section,reservationOnly:!section.reservationOnly},"2027-01-02"),[]);
  const stamp="2027-01-02T14:12:00.000Z";
  await refreshSweden([facility],new Map(),assert.fail,async()=>undefined,stamp,"2027-01-02");
  assert.deepEqual(section.amenities.babysim,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance});
  assert.deepEqual(section.amenities.gym,{available:true});
  await refreshSweden([facility],new Map(),assert.fail,async()=>undefined,"2027-07-01T12:00:00Z","2027-07-01");
  assert.deepEqual(section.amenities.babysim,{available:null});
 }
});
