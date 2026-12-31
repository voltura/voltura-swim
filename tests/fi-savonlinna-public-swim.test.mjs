import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { fetchSuomisportSwimEvent, savonlinnaPublicEvent, suomisportSwimArticle } from "../scripts/suomisport-public-swim.mjs";
import { reviewSlot } from "../scripts/nordic-review-slots.mjs";

const row=swimOrganiserReviews.find(r=>r.url===savonlinnaPublicEvent);
const fixture=read(new URL("./fixtures/fi-savonlinna-public-swim-2027/event.projected.json",import.meta.url),"utf8");
function response(body,url,type="application/json",status=200,headers={}){
 const result=new Response(body,{status,headers:{"content-type":type,...headers}});
 Object.defineProperty(result,"url",{value:String(url)});
 return result;
}
test("approved public event reader uses only the visible event proof and a single exact GET",async()=>{
 const requests=[];
 const projected=suomisportSwimArticle(fixture,savonlinnaPublicEvent);
 assert.equal(projected.digest,row.digest);
 assert.ok(projected.text.includes(row.proof));
 assert.equal(Object.keys(JSON.parse(fixture)).sort().join(","),"description,end,eventKind,location,name,organizer,start,status,uuid,visibility");
 const irrelevant={...JSON.parse(fixture),currentAttendeeCount:42,isRegistrationAvailable:false,unrelatedField:"Not part of public programme proof"};
 assert.deepEqual(suomisportSwimArticle(JSON.stringify(irrelevant),savonlinnaPublicEvent),projected);
 const actual=await fetchSuomisportSwimEvent(savonlinnaPublicEvent,async(url,opts)=>{
   requests.push([url,opts]);return response(fixture,url);
 });
 assert.deepEqual(actual,projected);
 assert.equal(requests.length,1);
 assert.equal(requests[0][0],"https://www.suomisport.fi/api/v1/event/uuid/b041c848-a294-4c68-8061-747b2bc9df90");
 assert.equal(requests[0][1].redirect,"error");
 assert.deepEqual(requests[0][1].headers,{accept:"application/json"});
 await assert.rejects(fetchSuomisportSwimEvent(savonlinnaPublicEvent+"/other",async()=>assert.fail("unapproved request")),/Unknown/);
 for(const [body,type,status,headers] of [[fixture,"text/html",200,{}],[fixture,"application/json",404,{}],[fixture,"application/json",200,{"content-length":"65537"}],["x".repeat(65537),"application/json",200,{}]]){
  await assert.rejects(fetchSuomisportSwimEvent(savonlinnaPublicEvent,async url=>response(body,url,type,status,headers)));
 }
 for(const changes of [{visibility:"PRIVATE"},{status:"CANCELLED"},{uuid:"other"},{location:{address:"Other pool"}}]){
  assert.throws(()=>suomisportSwimArticle(JSON.stringify({...JSON.parse(fixture),...changes}),savonlinnaPublicEvent),/changed/);
 }
});
test("PikkuSaimaa babysim is exact and term-limited, rechecks fail closed on changes",async()=>{
 const [name,operator,municipalityCode,pool,address,environment,reservationOnly]=row.destination;
 const section={id:row.sectionId,name:pool,website:row.website,address,environment,reservationOnly,amenities:{classes:{available:true}}};
 const f={id:row.facilityId,name,operator,municipalityCode,sections:[section]};
 const candidate={market:"fi",facilities:[f]},reviewedSeed=structuredClone(candidate);
 const collector=swimOrganiserCollector([row]),at="2026-12-31T10:13:00.000Z";
 const options={candidate,reviewedSeed,checkedAt:at,canStartSource:()=>true,sharedDownload:async()=>fixture,report:assert.fail};
 assert.equal(collector.swimOrganiserPages(f,{...section,address:"Wrong pool"},"2026-12-31").length,0);
 assert.equal(await collector.refreshNordicSwimOrganisers(options),true);
 assert.equal(section.amenities.babysim.available,true);
 assert.equal(section.amenities.babysim.validTo,"2027-03-14");
 let t=Math.floor(Date.parse(at)/1_800_000)*1_800_000+1_800_000;
 while(reviewSlot(new Date(t).toISOString())!==0)t+=1_800_000;
 const due=new Date(t).toISOString(),reports=[];
 const prior=structuredClone(section.amenities);
 assert.equal(await collector.refreshNordicSwimOrganisers({...options,checkedAt:due,ordinaryDownload:true,
  fetchImpl:async url=>response(fixture.replace('"PUBLISHED"','"CANCELLED"'),url),report:x=>reports.push(x)}),false);
 assert.equal(reports.length,1);
 assert.deepEqual(section.amenities,prior);
 assert.equal(await collector.refreshNordicSwimOrganisers({...options,checkedAt:due,ordinaryDownload:true,
  fetchImpl:async url=>response(fixture,url),sharedDownload:async()=>assert.fail("raw JSON must bypass cache")}),true);
 assert.equal(section.amenities.babysim.source.checkedAt,due);
 assert.deepEqual(section.amenities.classes,{available:true});
 assert.equal(await collector.refreshNordicSwimOrganisers({...options,checkedAt:"2027-03-15T12:00:00Z"}),true);
 assert.deepEqual(section.amenities.babysim,{available:null});
});
