import test from "node:test";
import assert from "node:assert/strict";
import {saebyProgrammeArticle,saebyProgrammeNames,saebyProgrammeUrl,readSaebyProgramme} from "../scripts/danish-saeby-programme-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const directory="https://www-static.saebysvoemmebad.dk/wp-content/uploads/2026/12/";
const html='<head><title>Åbningstider – Sæby Svømmebad &amp; Wellness</title><link rel="canonical" href="'+saebyProgrammeUrl+'"></head><body><article><h1>Åbningstider</h1><p>Normale åbningstider gælder i uge 34–22. I sommerferien (uge 23–33) og i skolernes ferier gælder sommeråbningstiderne.</p>'+
  saebyProgrammeNames.map((name,i)=>'<img src="'+directory+name+'.png" alt="'+name+'"'+(i?' srcset="'+[".png 2037w","-1280x1810.png 1280w","-980x1386.png 980w","-480x679.png 480w"].map(s=>directory+name+s).join(", ")+'"':"")+'>').join("")+'</article></body>';
test("Sæby 2027 programme requires both exact current poster links and edition",()=>{
  assert.match(saebyProgrammeArticle(html),/^[a-f0-9]{64}$/u);
  assert.throws(()=>saebyProgrammeArticle(html.replace("23–33","24–33")),/article changed/);
  assert.throws(()=>saebyProgrammeArticle(html.replace("2027_1_Normal","2026_1_Normal")),/poster link changed/);
  assert.throws(()=>saebyProgrammeArticle(html.replace("<img ","<img hidden ")),/poster link changed/);
  assert.throws(()=>saebyProgrammeArticle(html.replace("2027_2_Sommer_og_ferier-480x679","old-poster")),/poster link changed/);
});
test("Sæby 2027 exact two reviewed programme images retain both seasons but do not assert hours",()=>{
  const id="dk-saeby-svoemmebad",at="2027-01-01T09:48:00Z";
  const rule=nordicVisitorReviews.get(id).find(r=>r.saebyProgrammePosters);
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{visit:rule.supplementalVisit.prior},
    visit:{notes:[...rule.supplementalVisit.priorNotes],links:[]},hours:null,amenities:{},admission:[]};
  const f={id,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===saebyProgrammeUrl);
  assert.equal(page.readDocument,readSaebyProgramme);
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("changed"),at),/article changed/);
  assert.deepEqual(s,before);
  const evidence=Buffer.from(JSON.stringify(["33f63751046d5c105a96de449dd686989d1dbf36afdc0c202304209d970f3c3a","ed52dd5f6dcd17253a2202c018144009182419d51f6e6fbfc7984d400c1c29ba","8963a13b4ed480d3c92f293d6f7412d3c0fe79e289062b19800f1358f629d86c"]));
  applyNordicReviewedArticle(page,s,evidence,at);
  assert.equal(s.visit.notes[0],before.visit.notes[0]);
  assert.match(s.visit.notes[1],/33–25\/26–32 mod 34–22\/23–33/u);
  assert.match(s.visit.notes[1],/ikke en bekræftelse af programmet på en konkret dato/u);
  assert.match(s.visit.notes[1],/14–18 og skoleferiefredage 11–18/u);
  assert.deepEqual(s.sources,before.sources);
  assert.equal(s.hours,null);
  assert.deepEqual(s.amenities,before.amenities);
  assert.deepEqual(s.admission,before.admission);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
});
test("East Kilbride exact sauna adaptation and relaxation are scoped to the connected sauna",()=>{
  const id="dk-east-kilbride-badet",at="2027-01-01T09:48:00Z";
  const rule=nordicVisitorReviews.get(id).find(r=>r.url.endsWith("/saunagus-i-east-kilbride/"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{accessible:{available:null},relaxArea:{available:null}},hours:null,pools:[],admission:[]};
  const f={id,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed wording</body></html>",at));
  assert.deepEqual(s,before);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/kørestolsplads.*tilpasning i saunaen.*ikke en bekræftelse af tilgængelige omklædningsrum.*hjælp i bassinerne/u);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/opholdsrum og en terrasse.*saunagus.*særskilt online.*kræves også entré/u);
  for(const key of ["hours","pools","admission","sources","visit"])assert.deepEqual(s[key],before[key]);
  s.address="Wrong facility";assert.equal(nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url),undefined);
});
