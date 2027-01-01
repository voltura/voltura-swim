import test from "node:test";
import assert from "node:assert/strict";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews,recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";

const at="2027-01-01T09:18:00Z";
const cases=[
  ["dk-greve-svoemmehal","relaxArea","https://gsh.dk/om-os/greve-svoemmehal",/babylounge i forhallen.*babyer og deres familier.*medbragt mad.*ikke en dokumenteret.*café med salg/u],
  ["dk-kastrup-svoemmehal","accessible","https://www.taarnby.dk/kultur-og-fritid/kultur-og-oplevelser/solsikkeprogrammet/",/usynlige handicap.*Gratis Solsikkesnor.*træning af medarbejderne.*ikke dokumentation.*hjælp i vandet/u],
  ["dk-vestamager-svoemmehal","accessible","https://www.taarnby.dk/kultur-og-fritid/kultur-og-oplevelser/solsikkeprogrammet/",/usynlige handicap.*Gratis Solsikkesnor.*træning af medarbejderne.*ikke dokumentation.*hjælp i vandet/u],
  ["dk-laeso","relaxArea","https://www.visitdenmark.dk/danmark/explore/laesoe-kur-gdk598424",/afslapningsområde.*genåbningen i 2025.*solterrasse.*vinterlukket.*Ingen garanti/u],
  ["dk-tangsoe-idraetscenter-svoemmehal","accessible","https://www.visitnordvestkysten.dk/nordvestkysten/inspiration/handicapvenlig/handicapvenlige-udflugtsmaal-i-lemvig-og-omegn",/niveaufri adgang.*loftlift.*liftens aktuelle tilgængelighed.*ingen garanti/u],
];
for(const [id,key,url,scope] of cases){
  test("Jan1 twenty-first independent Danish article "+id+" retains scoped "+key,()=>{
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

import {greatNorthernGeometryReview as gn} from "../scripts/danish-great-northern-geometry.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";

test("Great Northern provider-reported nominal Infinity Pool length keeps separate operator temperatures",()=>{
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=gn.destination;
  const priorSource={url:gn.website,checkedAt:"2027-01-01T03:17:00.712Z"};
  const pools=[["Infinity Pool",32],["Isbad",6],["Varmt bad",40]].map(([name,t])=>({name,kind:"leisure",temperature:[t,t],temperatureSource:structuredClone(priorSource)}));
  const section={id:gn.sectionId,name:sectionName,address,environment,reservationOnly,website:gn.website,pools:structuredClone(pools),
    sources:{poolMeasurements:priorSource},visit:{notes:["Existing"],links:[]}};
  const facility={id:gn.sectionId,name,operator,municipalityCode,sections:[section]};
  const find=()=>nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===gn.url);
  assert.ok(find()?.rules.includes(gn));
  const old=structuredClone(section);
  assert.throws(()=>applyNordicReviewedArticle(find(),section,"<html><body>Changed provider statement</body></html>",at));
  assert.deepEqual(section,old);
  assert.ok(recordNordicPoolReview(section,gn,{url:gn.url,checkedAt:gn.checkedAt}));
  assert.deepEqual(section.pools,[{...pools[0],length:20},...pools.slice(1)]);
  assert.deepEqual(section.sources.poolMeasurements,{url:gn.url,checkedAt:gn.checkedAt});
  const tReview=nordicPoolReviews.get(gn.sectionId).find(r=>r.url===gn.website);
  assert.ok(recordNordicPoolReview(section,tReview,{url:gn.website,checkedAt:at},true));
  assert.deepEqual(section.sources.poolMeasurements,{url:gn.url,checkedAt:gn.checkedAt});
  assert.equal(section.pools[0].length,20);
  assert.ok(section.pools.every(p=>p.temperatureSource.checkedAt===at&&p.temperatureSource.url===gn.website));
  const changed=structuredClone(old);
  changed.pools[0].length=19;
  assert.equal(recordNordicPoolReview(changed,gn,{url:gn.url,checkedAt:gn.checkedAt}),false);
  section.address="Different address";assert.equal(find(),undefined);
});
import {taarnbySunflowerFingerprint,taarnbySunflowerUrl,taarnbySunflowerLaunch} from "../scripts/danish-taarnby-sunflower-source.mjs";

test("Tårnby Sunflower public Vue article pins exact programme title, breadcrumb, venues and training launch",()=>{
  function fake(url,changes={}){
    const current=url===taarnbySunflowerUrl;
    const title=current?"Solsikkeprogrammet":"Solsikkesnor på idrætsanlæg og kulturinstitutioner";
    const model={Headline:title,Breadcrumb:[{Name:current?title:"Solsikkesnoren",Id:current?16128:16627,Url:new URL(url).pathname}],
      MainContent:"<p>Solsikkesnoren udleveres gratis</p><p>Kastrup Svømmehal</p><p>Vestamager Svømmehal</p><p>Alle, der har behov for Solsikken, kan få udleveret snoren uden spørgsmål.</p>"+(!current?"<p>medarbejderne bliver trænet</p>":""),...changes};
    const encoded=JSON.stringify(model).replace(/&/g,"&amp;").replace(/'/g,"&#39;");
    return "<html><head><title>"+title+"</title></head><body><main><div class='js-gridcontentpage' data-model='"+encoded+"'></div></main></body></html>";
  }
  assert.match(taarnbySunflowerFingerprint(fake(taarnbySunflowerUrl),taarnbySunflowerUrl).text,/Kastrup Svømmehal Vestamager Svømmehal/);
  assert.match(taarnbySunflowerFingerprint(fake(taarnbySunflowerLaunch),taarnbySunflowerLaunch).text,/medarbejderne bliver trænet/);
  assert.throws(()=>taarnbySunflowerFingerprint(fake(taarnbySunflowerUrl,{MainContent:"<p>Solsikkesnoren udleveres gratis Kastrup Svømmehal</p>"}),taarnbySunflowerUrl));
  assert.throws(()=>taarnbySunflowerFingerprint(fake(taarnbySunflowerUrl,{Breadcrumb:[{Name:"Solsikkeprogrammet",Id:999,Url:new URL(taarnbySunflowerUrl).pathname}]}),taarnbySunflowerUrl));
  assert.throws(()=>taarnbySunflowerFingerprint(fake(taarnbySunflowerUrl).replace("class='js-gridcontentpage'","hidden class='js-gridcontentpage'"),taarnbySunflowerUrl));
});
