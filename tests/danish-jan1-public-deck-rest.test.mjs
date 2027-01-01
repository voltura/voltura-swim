import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2027-01-01T10:48:00Z";
for(const [id,scope] of [["dk-odense-havnebad","solbadning på dækket ikke er tilladt"],["dk-sluseholmen","solbadning og pauser om sommeren"]]){
  test(id+" rest evidence is outdoor public seating, not wellness or live access",()=>{
    const rule=nordicVisitorReviews.get(id).find(r=>r.amenityGuidance?.relaxArea?.includes(scope));
    const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
    const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:["Current notice remains"],links:[]},amenities:{relaxArea:{available:null},sauna:{available:null}},hours:[],exceptions:[],pools:[],admission:[]};
    const page=nordicReviewedArticles("dk",{id,name,operator,municipalityCode,sections:[s]},at,true).find(p=>p.url===rule.url);
    assert.ok(page.rules.includes(rule));
    const before=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed deck</body></html>",at));
    assert.deepEqual(s,before);
    assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    assert.equal(s.amenities.relaxArea.available,true);
    assert.ok(s.amenities.relaxArea.guidance?.includes(scope));
    assert.equal(s.amenities.sauna.available,null);
    assert.deepEqual(s.hours,[]);
    assert.deepEqual(s.visit.notes,["Current notice remains"]);
  });
}
