import test from "node:test";
import assert from "node:assert/strict";
import {oelgodPermitReview as rule} from "../scripts/danish-oelgod-permit.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
const id=rule.sectionId,at="2027-01-01T11:18:00Z";
const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
const heat={url:"https://www.oelgod-hallerne.dk/svm/nr-du-har-baby-med-i-svmmehallen",checkedAt:"2026-12-30T04:56:05.901Z"};
const make=()=>({id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{poolMeasurements:{url:"https://www.oelgod-hallerne.dk/svm/bningstider1",checkedAt:"2026-12-11T09:00:00.000Z"}},
  pools:[{name:"25m konkurrencebassin",kind:"lap",length:25,lanes:6},{name:"Børne-/opvarmet bassin",kind:"leisure",temperatureApproximate:33,temperatureSource:structuredClone(heat)}]});
const source={url:rule.url,checkedAt:rule.checkedAt};

test("Ølgod current technical permit enriches exact two footprints without transferring independent temperature or lanes",()=>{
  const s=make(),prior=structuredClone(s);
  assert.ok(recordNordicPoolReview(s,rule,source));
  assert.deepEqual(s.pools[0],{...prior.pools[0],width:12.5,depth:[1.1,2],lanesSource:{url:"https://svomning.dk/haller/hallerne.php",checkedAt:rule.checkedAt}});
  assert.deepEqual(s.pools[1],{...prior.pools[1],length:12.5,width:6,depth:[0.65,0.8]});
  assert.equal(s.pools[1].swimLength,undefined);
  assert.deepEqual(s.sources.poolMeasurements,source);
  const oldLane=structuredClone(s.pools[0].lanesSource);
  assert.ok(recordNordicPoolReview(s,rule,{url:rule.url,checkedAt:at},true));
  assert.deepEqual(s.pools[0].lanesSource,oldLane);
  const tempRule=nordicPoolReviews.get(id).find(r=>r.url===heat.url);
  assert.ok(recordNordicPoolReview(s,tempRule,{url:heat.url,checkedAt:at},true));
  assert.deepEqual(s.pools[1].temperatureSource,{url:heat.url,checkedAt:at});
  assert.equal(s.sources.poolMeasurements.url,rule.url);
  const changed=make();changed.pools[0].lanes=5;
  assert.equal(recordNordicPoolReview(changed,rule,source),false);
  assert.equal(changed.pools[0].lanes,5);
});

test("Ølgod exact named PDF route rejects changed bytes and different destination",()=>{
  const s=make(),f={id,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.equal(typeof page.readDocument,"function");
  const prior=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("%PDF-1.7 replacement"),at),/changed/);
  assert.deepEqual(s,prior);
  assert.equal(nordicReviewedArticles("dk",{...f,name:"Other pool"},at,true).some(p=>p.url===rule.url),false);
});
