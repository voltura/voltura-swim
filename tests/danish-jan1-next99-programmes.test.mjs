import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {swimOrganiserArticle} from "../scripts/swim-organisers-source.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const ids=["dk-friluftsbadet-badesoeen","dk-kurbad-limfjorden"];
const rules=swimOrganiserReviews.filter(r=>ids.includes(r.sectionId)&&r.checkedAt.startsWith("2027-01-01T12:"));
assert.equal(rules.length,3);
const baby=rules.find(r=>r.key==="babysim");
const {refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector(rules);
const at="2027-01-01T12:48:00Z";
const noFetch=()=>assert.fail("Reviewed seed should not make a network request");
const section=(c,id)=>c.facilities.find(f=>f.id===id).sections[0];
function candidate(){
  const c=structuredClone(seed);
  for(const id of ids)section(c,id).amenities.classes={available:null};
  section(c,baby.sectionId).amenities.babysim=structuredClone(baby.reviewedPredecessor);
  return c;
}
const run=(c,checkedAt=at)=>refresh({candidate:c,reviewedSeed:seed,checkedAt,canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});

test("Badesøen private tuition and separately booked Kurbad classes do not alter public opening or admission",async()=>{
  const c=candidate(),prior=structuredClone(c);
  assert.equal(await run(c,"2027-01-01T12:00:00Z"),false);
  assert.deepEqual(c,prior);
  assert.equal(await run(c),true);
  assert.ok(isCatalogue(c));
  for(const rule of rules){
    const s=section(c,rule.sectionId);
    assert.deepEqual(s.amenities[rule.key],{available:true,source:{url:rule.url,checkedAt:rule.checkedAt},validTo:rule.validTo,guidance:rule.guidance});
    s.amenities[rule.key]=section(prior,rule.sectionId).amenities[rule.key];
  }
  assert.deepEqual(c,prior);
});

test("only the exact obsolete general-age negative can be corrected; independently sourced negatives stay intact",async()=>{
  const c=candidate(),s=section(c,baby.sectionId);
  const negative={available:false,source:{url:"https://example.com/independent-cancellation",checkedAt:"2027-01-01T11:00:00Z"}};
  s.amenities.babysim=negative;
  await run(c);
  assert.deepEqual(s.amenities.babysim,negative);
  const exact=candidate();await run(exact);
  assert.equal(section(exact,baby.sectionId).amenities.babysim.available,true);
  await run(exact,"2027-07-01T12:00:00Z");
  assert.deepEqual(section(exact,baby.sectionId).amenities.babysim,{available:null});
  const wrong=candidate();section(wrong,baby.sectionId).address="Other facility";
  await run(wrong);
  assert.deepEqual(section(wrong,baby.sectionId).amenities.babysim,baby.reviewedPredecessor);
});

test("source fingerprint rejects hidden or materially changed programme without relying on title alone",()=>{
  for(const rule of rules){
    const html=`<title>Official programme</title><link rel="canonical" href="${rule.url}"><main><h1>Lessons</h1><p>${rule.proof}</p><p>Registration required</p></main>`;
    const initial=swimOrganiserArticle(html,rule.url);
    assert.ok(initial.text.includes(rule.proof));
    const changed=swimOrganiserArticle(html.replace("Registration required","Cancelled"),rule.url);
    assert.notEqual(changed.digest,initial.digest);
    const hidden=swimOrganiserArticle(html.replace("<p>","<p hidden>"),rule.url);
    assert.ok(!hidden.text.includes(rule.proof));
  }
});
import {danishPoolReviews} from '../scripts/danish-pool-reviews.mjs';
import {applyNordicPoolReview,recordNordicPoolReview} from '../scripts/nordic-reviewed-pools.mjs';
import {reviewedArticleFingerprint} from '../scripts/nordic-review-article-source.mjs';

const snedsted=danishPoolReviews.find(r=>r.sectionId==='dk-snedsted-hallen'&&r.url==='https://thyfys.dk/bassin/');
assert.ok(snedsted);
const snedstedSeed=seed.facilities.find(f=>f.id===snedsted.sectionId);
function snedstedFixture(){
  const f=structuredClone(snedstedSeed),s=f.sections[0];
  s.pools=[{name:'25 meter bassin',kind:'lap',length:25,lanes:6},{name:'Varmtvandsbassin'}];
  return {f,s};
}
const applySnedsted=(f,s,when=at)=>applyNordicPoolReview('dk',f,s,{facility:snedstedSeed,section:snedstedSeed.sections[0]},when);

test('Snedsted independently established shared warm basin receives 34°C only; public hours and lap inventory remain independent',()=>{
  const {f,s}=snedstedFixture(),before=structuredClone(s);
  assert.equal(applySnedsted(f,s,'2027-01-01T12:15:00Z'),false);
  assert.deepEqual(s,before);
  assert.equal(applySnedsted(f,s),true);
  assert.deepEqual(s.pools[1],{name:'Varmtvandsbassin',temperature:[34,34],temperatureSource:{url:snedsted.url,checkedAt:snedsted.checkedAt}});
  s.pools[1]=before.pools[1];assert.deepEqual(s,before);
});

test('Snedsted same-basin guard rejects duplicate, renamed, restricted, independently known and wrong destination evidence',()=>{
  for(const change of [s=>s.pools.push({name:'Varmtvandsbassin'}),s=>s.pools[1].name='Other basin',s=>s.pools[1].restricted=true,s=>{s.pools[1].temperature=[33,33];s.pools[1].temperatureSource={url:'https://example.com/independent',checkedAt:at};},s=>s.address='Other address']){
    const {f,s}=snedstedFixture();change(s);const before=structuredClone(s);assert.equal(applySnedsted(f,s),false);assert.deepEqual(s,before);
  }
  const {s}=snedstedFixture();const first={url:snedsted.url,checkedAt:snedsted.checkedAt};assert.ok(recordNordicPoolReview(s,snedsted,first));
  assert.ok(recordNordicPoolReview(s,snedsted,{url:snedsted.url,checkedAt:at},true));
  assert.deepEqual(s.pools[1].temperatureSource,{url:snedsted.url,checkedAt:at});
  const html=`<title>Warm pool</title><link rel="canonical" href="${snedsted.url}"><main><p>${snedsted.pools[0].proof}</p></main>`;
  const valid=reviewedArticleFingerprint(html,snedsted.url);const changed=reviewedArticleFingerprint(html.replace('34','33'),snedsted.url);
  assert.notEqual(valid.digest,changed.digest);
});
