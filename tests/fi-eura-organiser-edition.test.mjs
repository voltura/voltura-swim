import test from "node:test";
import assert from "node:assert/strict";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";

const rule=swimOrganiserReviews.find(r=>r.sectionId==="fi-euran-uimahalli"&&r.key==="babysim");
const old=rule.reviewedPredecessor;
const expected={available:true,source:{url:rule.url,checkedAt:rule.checkedAt},validTo:rule.validTo};
function setup(value=old, replacement=rule){
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,
    amenities:{babysim:structuredClone(value),classes:{available:null}},
    admission:[{title:"Independent ordinary admission",prices:["Aikuiset 7 €"],terms:[],url:rule.website,checkedAt:old.source.checkedAt}]};
  const sibling={...structuredClone(section),id:"unrelated-sibling"};
  const facility={id:rule.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const candidate={market:"fi",facilities:[facility]};
  const reviewedSeed=structuredClone(candidate);
  const api=swimOrganiserCollector([replacement]);
  const run=(checkedAt,read,canStartSource=()=>false,report=()=>{})=>api.refreshNordicSwimOrganisers(
    {candidate,reviewedSeed,checkedAt,canStartSource,sharedDownload:read,report});
  return {section,sibling,facility,candidate,reviewedSeed,run};
}
const noRequest=async()=>assert.fail("Unexpected course fetch");

test("exact Eura prior owner migrates only to the independently observed successor stamp",async()=>{
  const {section,sibling,candidate,run}=setup();
  const prior=structuredClone(candidate);
  assert.equal(await run("2026-12-31T19:54:44.302Z",noRequest),false);
  assert.deepEqual(candidate,prior);
  assert.equal(await run("2026-12-31T21:15:44Z",noRequest),true);
  assert.deepEqual(section.amenities.babysim,expected);
  assert.deepEqual(section.admission,prior.facilities[0].sections[0].admission);
  assert.deepEqual(section.amenities.classes,prior.facilities[0].sections[0].amenities.classes);
  assert.deepEqual(sibling,prior.facilities[0].sections[1]);
  assert.equal(await run("2026-12-31T21:46:00Z",noRequest),false);
  assert.deepEqual(section.amenities.babysim,expected);
});

test("independent owner, altered marker, changed scope and wrong identity are not migrated",async()=>{
  for(const value of [
    {...old,source:{...old.source,url:"https://other.example/"}},
    {...old,source:{...old.source,checkedAt:"2026-12-30T06:00:00Z"}},
    {...old,validTo:"2027-06-15"},
    {...old,available:false},
    {...old,guidance:"independent visitor statement"},
  ]){
    const {section,run}=setup(value);
    assert.equal(await run("2026-12-31T21:15:44Z",noRequest),false);
    assert.deepEqual(section.amenities.babysim,value);
  }
  for(const change of [{name:"Wrong pool"},{website:"https://other.example/"},{address:"Other location"},{environment:"outdoor"}]){
    const {section,run}=setup();
    Object.assign(section,change);
    assert.equal(await run("2026-12-31T21:15:44Z",noRequest),false);
    assert.deepEqual(section.amenities.babysim,old);
  }
});

test("later failed or changed article cannot restamp; only exact successful recheck renews",async()=>{
  // Synthetic HTML is used for deterministic reader testing, not as evidence.
  const html='<title>Eura course</title><link rel="canonical" href="'+rule.url+'"><main><h1>Eura</h1><p>'+rule.proof+'</p></main>';
  const replacement={...rule,digest:swimOrganiserArticle(html,rule.url).digest};
  const {section,run}=setup(old,replacement);
  const due="2027-01-07T00:08:00Z";
  const problems=[];
  let reads=0;
  assert.equal(await run(due,async()=>{reads++;throw Error("Unavailable");},()=>true,x=>problems.push(x)),true);
  assert.deepEqual(section.amenities.babysim,expected);
  assert.equal(reads,1);
  assert.equal(await run(due,async()=>{reads++;return html.replace("Eura course","Changed course");},()=>true,x=>problems.push(x)),false);
  assert.deepEqual(section.amenities.babysim,expected);
  assert.equal(problems.length,2);
  assert.equal(await run(due,async source=>{reads++;assert.equal(source,rule.url);return html;},()=>true),true);
  assert.deepEqual(section.amenities.babysim,{...expected,source:{...expected.source,checkedAt:due}});
  assert.equal(reads,3);
  assert.equal(await run(due,noRequest,()=>true),false);
});
