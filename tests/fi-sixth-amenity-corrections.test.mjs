import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
const now="2027-01-01T02:25:00Z";
for(const [id,key,pattern] of [["fi-suolahden-uimahalli","classes",/12\.1.*13\.15–13\.45.*18–18\.30/u],
  ["fi-tervon-avantouintipaikka","sauna",/kesäkaudella.*Avantouintikauden käyttöä ei ole vahvistettu/u]]){
  test(id+": amend exact obsolete amenity proof only and keep independent facts",()=>{
    const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.priorAmenities?.[key]);
    const section={id,name:review.name,website:review.website,environment:review.environment,address:review.address,
      amenities:{[key]:structuredClone(entry.priorAmenities[key]),hotTub:{available:true}},hours:[],exceptions:[],pools:[],
      admission:[{title:"Independent ticket"}],sources:{},notices:[],visit:{notes:["Independent scope"],links:[]}};
    const facility={id,municipalityCode:review.code,sections:[section]};const before=structuredClone(section);
    assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T01:00:00Z"));assert.deepEqual(section,before);
    const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);assert(page);assert.deepEqual(page.keys,[key]);
    assert.throws(()=>applyFinnishVisitorPage(page,section,"<title>Different edition</title>",now));assert.deepEqual(section,before);
    const synthetic="<title>Current programme</title><article>Specific seasonal condition</article>";
    const proof={...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}};
    applyFinnishVisitorPage(proof,section,synthetic,now);
    assert.deepEqual(section.amenities[key].source,{url:entry.url,checkedAt:now});assert.equal(section.amenities[key].available,true);
    assert.match(section.amenities[key].note,pattern);assert.match(section.amenities[key].guidance,pattern);
    applyFinnishVisitorPage(proof,section,synthetic,"2027-01-01T02:26:00Z");assert.equal(section.amenities[key].source.checkedAt,"2027-01-01T02:26:00Z");
    section.amenities[key]=before.amenities[key];assert.deepEqual(section,before);
    for(const independent of [{...entry.priorAmenities[key],note:"New scoped observation"},{...entry.priorAmenities[key],source:{url:review.website,checkedAt:now}},
      {...entry.priorAmenities[key],available:false}]){
      section.amenities[key]=independent;const preserved=structuredClone(section);
      applyFinnishVisitorPage(proof,section,synthetic,now);assert.deepEqual(section,preserved);
    }
  });
}
