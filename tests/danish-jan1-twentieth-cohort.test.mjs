import test from "node:test";
import assert from "node:assert/strict";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews,recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";

const at="2027-01-01T08:48:00Z";
const cases=[
  ["dk-loekken-klit-badeland","accessible","https://loekkenklit.dk/praktisk/praktisk-information/",/Handicapbadeværelse.*ikke optimalt indrettet.*via bistroen.*kontakt receptionen.*Ingen bekræftet kørestolsadgang til vandet/u],
  ["dk-badeanstalten-spanien","accessible","https://vigirbyenpuls.dk/svoemmehaller/badeanstalten-spanien/praktisk-info/tilgaengelighed-i-svoemmebadet",/syns- og hørehandicap.*udviklingshandicap.*Kørestolsbrugere.*ikke blandt de certificerede grupper/u],
  ["dk-gudhjem-svoemmehal","relaxArea","https://gudhjemmuseum.dk/sport-og-motion/",/sidde- og hvilepladser.*eksisterende svømmehal.*ikke bekræftet åbnet/u],
  ["dk-faxe-svoemmehal","accessible","https://lof.dk/faxe/kurser/motion-bevaegelse/hensyntagende-bevaegelse-i-vand/vandgymnastik-hensyntagende-id-271618/",/skrå trappe med gelænder.*rollatorer til lån.*ingen aktuel liftgaranti/u],
];
for(const [id,key,url,scope] of cases){
  test("Jan1 twentieth independent Danish article "+id+" retains scoped "+key,()=>{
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



const links=[
 ["dk-landal-ronbjerg","classes","https://www.aeldresagen.dk/aktiviteter-og-kurser/kommune/vesthimmerland/loegstoer/827404538-sport-frit-valg-i-roenbjerg",/selvvalgt motion.*særskilt 2027-tilmelding/u],
 ["dk-klosterbakken-svoemmehal","relaxArea","https://odense-idraetspark.dk/arrangementer",/Helseaften på Relax-balkonen, særskilt booking/u],
];
for(const [id,key,url,scope] of links) test("Jan1 twentieth scoped event link "+id+" leaves amenity unchanged",()=>{
  const r=nordicVisitorReviews.get(id).find(q=>q.url===url&&q.visitProof);
  assert.ok(r);
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=r.destination;
  const source={url:"https://existing.example/source",checkedAt:"2026-12-30T00:00:00Z"};
  const s={id,name:sectionName,address,environment,reservationOnly,website:r.website,
    amenities:{[key]:{available:id==="dk-klosterbakken-svoemmehal"?true:null,source}},visit:{notes:["Prior guidance"],links:[]},sources:{visit:source},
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
});
