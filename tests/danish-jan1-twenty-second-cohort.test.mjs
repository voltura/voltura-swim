import test from "node:test";
import assert from "node:assert/strict";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews,recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";

const at="2027-01-01T09:48:00Z";
const cases=[
  ["dk-erritsoe-idraetscenter","relaxArea","https://eic.dk/svoemmehal-2/",/borde og stole.*gæster kan slappe af.*placeringen forskelligt.*almindelige siddepladser.*ikke dokumentation for spa/u],
  ["dk-fjordgaarden","hotTub","https://www.odendo.dk/kurbad-burgerro-paa-fjordgaarden-kaaret-til-danmarks-bedste-kurbad",/voucherudbyder.*varm udendørs jacuzzi.*særskilt fra tagpoolen.*samme kurbadsfaciliteter.*aktuelle drift.*vandtemperaturen er ikke angivet/u],
];
for(const [id,key,url,scope] of cases){
  test("Jan1 twenty-second independent Danish article "+id+" retains scoped "+key,()=>{
    const r=nordicVisitorReviews.get(id).find(q=>q.url===url&&q.amenities?.[key]);
    assert.ok(r);
    const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=r.destination;
    const source={url:"https://existing.example/source",checkedAt:"2026-12-30T00:00:00Z"};
    const s={id,name:sectionName,address,environment,reservationOnly,website:r.website,
      amenities:{[key]:{available:null},babysim:{available:false,source}},visit:{notes:["Prior guidance"],links:[]},sources:{visit:source},
      pools:[{name:"Prior pool",kind:"leisure"}],admission:[{title:"Prior admission"}]};
    const f={id,name,operator,municipalityCode,sections:[s]};
    const prior=structuredClone(s);
    const find=()=>nordicReviewedArticles("dk",f,at,true).find(p=>p.url===url&&p.sectionId===id);
    assert.ok(find()?.rules.includes(r));
    assert.throws(()=>applyNordicReviewedArticle(find(),s,"<html><body>Changed wording</body></html>",at));
    assert.deepEqual(s,prior);
    assert.ok(recordNordicVisitorFacts(s,r,{url,checkedAt:r.checkedAt}));
    assert.equal(s.amenities[key].available,true);
    assert.match(s.amenities[key].guidance,scope);
    assert.deepEqual(s.amenities.babysim,prior.amenities.babysim);
    for(const field of ["pools","admission","sources"])assert.deepEqual(s[field],prior[field]);
    assert.deepEqual(s.visit.notes,prior.visit.notes);
    s.address="Different address";assert.equal(find(),undefined);
    s.address=address;s.website="https://different.example/source";assert.equal(find(),undefined);
  });
}
