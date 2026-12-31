import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {fetchedAdmissionChanges,icelandFetchedAdmissionEligible} from "../scripts/nordic-fetched-admission.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const before="2026-12-31T23:59:59.999Z",after="2027-01-01T00:16:54Z";
const ids=["is-asvallalaug","is-sudurbaejarlaug","is-sundholl-hafnarfjardar","is-lagafellslaug","is-varmarlaug"];
const entries=ids.map(id=>{
 const facility=seed.facilities.find(f=>f.id===id);
 const url=nordicRoute("is",facility,new Date(after)).url;
 return {facility,url};
});
test("Iceland raw tariff reuse is five exact venues after Iceland midnight only",()=>{
 for(const {facility,url} of entries){
  assert.equal(icelandFetchedAdmissionEligible(facility,url,before),false);
  assert.equal(icelandFetchedAdmissionEligible(facility,url,after),true);
  assert.equal(icelandFetchedAdmissionEligible(facility,url+"?wrong",after),false);
  assert.equal(icelandFetchedAdmissionEligible(facility,url,"invalid"),false);
  assert.equal(icelandFetchedAdmissionEligible({...facility,id:"wrong"},url,after),false);
  assert.equal(icelandFetchedAdmissionEligible({...facility,sections:[...facility.sections,...facility.sections]},url,after),false);
  assert.ok(!nordicReviewedArticles("is",facility,before,true).some(p=>p.url===url&&p.keys.includes("admission")));
  assert.ok(nordicReviewedArticles("is",facility,after,true).some(p=>p.url===url&&p.keys.includes("admission")));
  assert.ok(!nordicReviewedArticles("is",facility,after).some(p=>p.url===url&&p.keys.includes("admission")));
 }
});
test("Live articles recover exact Jan1 tariff through ordinary timetable without an additional GET",{skip:process.env.IS_NEW_YEAR_RAW_LIVE!=="1"},async()=>{
 const raw=new Map();
 for(const {url} of entries){
  if(raw.has(url))continue;
  const r=await fetch(url,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
  assert.equal(r.status,200);assert.equal(r.headers.has("refresh"),false);
  raw.set(url,await r.text());
 }
 for(const {facility,url} of entries){
  const html=raw.get(url),original=facility.sections[0];
  assert.deepEqual(fetchedAdmissionChanges("is",facility,url,html,before),[]);
  const changes=fetchedAdmissionChanges("is",facility,url,html,after);
  assert.equal(changes.length,1);
  assert.deepEqual(changes[0].amenities,original.amenities);
  assert.deepEqual(changes[0].hours,original.hours);
  assert.deepEqual(changes[0].pools,original.pools);
  assert.deepEqual(fetchedAdmissionChanges("is",facility,url,"<main>unrelated</main>",after),[]);
  const calls=[];
  const base={version:1,market:"is",generatedAt:before,directories:[],facilities:[facility]};
  const result=await refreshNordicCatalogue(base,{now:new Date(after),report:()=>{},download:async input=>{
   calls.push(String(input));if(String(input)===url)return html;throw Error("Unavailable unrelated page");
  },fetchImpl:async input=>{
   calls.push(String(input));return String(input)===url?new Response(html,{headers:{"content-type":"text/html"}}):new Response("",{status:404});
  }});
  const updated=result.facilities[0].sections[0];
  assert.equal(updated.admission[0].checkedAt,new Date(after).toISOString());
  assert.equal(updated.admission[0].url,url);
  // Ordinary facility facts may be renewed by their independent adapter.
  // The pure admission helper above must not mutate any of those fields.
  // Lágafellslaug already independently fetches this page for facts and
  // hours; the tariff reuse must not add another request to either route.
  assert.equal(calls.filter(s=>s===url).length,facility.id==="is-lagafellslaug"?2:1,facility.id+" must not add a tariff GET");
 }
});
