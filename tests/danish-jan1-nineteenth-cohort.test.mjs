import test from "node:test";
import assert from "node:assert/strict";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews,recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";

const at="2027-01-01T08:18:00Z";
const cases=[
  ["dk-jesperhus","accessible","https://www.jesperhus.dk/planlaeg-besoeg/gaester-med-saerlige-behov-eller-handicap/",/kørestole kan køre direkte ind.*handicaptoilet.*ledsager fra 18 år.*bassinlift er ikke bekræftet/iu],
  ["dk-brolokke","accessible","https://www.visitdenmark.dk/danmark/explore/broloekke-spa-eksklusivt-wellnessophold-paa-langeland-gdk1155504",/adgangsforhold for kørestolsbrugere.*ingen bestemt lift/u],
  ["dk-lyngby-svoemmehal","accessible","https://www.lsk.dk/page/hold-for-boern-med-saerlige-behov",/handicapvenlig familieomklædning.*liften.*Baunehøj/u],
  ["dk-friluftsbadet-badesoeen","relaxArea","https://vildmed.albertslund.dk/",/udlejning i badesæsonen.*vinterlukket/u],
];
for(const [id,key,url,scope] of cases){
  test("Jan1 nineteenth independent Danish article "+id+" retains scoped "+key,()=>{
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

const scopedLinks=[
  ["dk-rundforbi-svoemmehal","gym","https://rudersdal.dk/kultur-og-fritid/idraetsanlaeg/rundforbi-idraetsanlaeg",/spørg om adgang/u],
  ["dk-lubker","classes","https://www.lubker.com/spa-wellness/fitness-holdtraening/",/ikke almindelig spaentré.*særskilt tilmelding/u],
  ["dk-spektrum-odder-svoemmehal","accessible","https://lavia-odder.dk/svomning/",/særskilte parasvømningshold/u],
];
for (const [id,key,url,scope] of scopedLinks) {
  test("Jan1 nineteenth independent Danish article "+id+" records only scoped separate visitor access",()=>{
    const r=nordicVisitorReviews.get(id).find(q=>q.url===url&&q.visitProof);
    assert.ok(r);
    const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=r.destination;
    const source={url:"https://existing.example/source",checkedAt:"2026-12-30T00:00:00Z"};
    const s={id,name:sectionName,address,environment,reservationOnly,website:r.website,
      amenities:{[key]:{available:null}},visit:{notes:["Prior guidance"],links:[]},sources:{visit:source},
      pools:[{name:"Prior pool",kind:"leisure"}],admission:[{title:"Prior admission"}]};
    const f={id,name,operator,municipalityCode,sections:[s]},prior=structuredClone(s);
    const find=()=>nordicReviewedArticles("dk",f,at,true).find(p=>p.url===url&&p.sectionId===id);
    assert.ok(find()?.rules.includes(r));
    assert.throws(()=>applyNordicReviewedArticle(find(),s,"<html><body>Changed wording</body></html>",at));
    assert.deepEqual(s,prior);
    assert.ok(recordNordicVisitorFacts(s,r,{url,checkedAt:r.checkedAt}));
    assert.deepEqual(s.amenities,prior.amenities);
    assert.equal(s.visit.links.length,1);
    assert.equal(s.visit.links[0].url,url);
    assert.match(s.visit.links[0].title,scope);
    for(const field of ["pools","admission","sources"])assert.deepEqual(s[field],prior[field]);
    assert.deepEqual(s.visit.notes,prior.visit.notes);
    s.address="Different address";assert.equal(find(),undefined);
    s.address=address;s.website="https://different.example/source";assert.equal(find(),undefined);
  });
}
