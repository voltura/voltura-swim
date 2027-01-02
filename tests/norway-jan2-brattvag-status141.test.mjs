import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyBrattvagStatus141,brattvagClosure141,brattvagStatusEvidence141,brattvagStatusRoute141,brattvagStatusObserved141,parseBrattvagStatus141} from "../scripts/norwegian-brattvag-status141.mjs";
import {brattvagWinterRoute} from "../scripts/norwegian-brattvag-winter.mjs";
import {nordicRoute,planNordicSections} from "../scripts/nordic-routes.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-brattvag-svommehall",at="2027-01-02T09:00:00Z",url=brattvagClosure141.url;
const origin=seed.facilities.find(f=>f.id===id),entry={facility:origin,section:origin.sections[0]};
const fixture=()=>structuredClone(origin),source={url,checkedAt:at};
const heading="Endeleg fyller vi vatn i bassenget ved Brattvåg ungdomsskule";
const evidence={title:heading+" - Haram kommune",headings:[heading],digest:"8125237cfc358576c5edbd09a2d630a16ec779605e276483d7fdee889426c29d",
  text:"Etter ein omfattande rehabiliteringsperiode er vi endeleg i gang med å fylle vatn i bassenget i Brattvåg. Før bassenget kan takast i bruk igjen, må vatnet varmast opp til rett temperatur, og klorverdiane må stabiliserast på riktig nivå. Vi tar sikte på å opne for bading i andre halvdel av januar 2027. Sist endra 11.12.2026 13.20"};
test("Brattvåg ongoing municipal renovation status retains independently published ordinary hours",()=>{
  const f=fixture(),s=f.sections[0],before=structuredClone(s);
  assert.equal(applyBrattvagStatus141("no",f,s,entry,at),true);
  assert.deepEqual(s.closure,brattvagClosure141);assert.equal(s.closure.to,undefined);
  assert.equal(s.sources.status.checkedAt,brattvagStatusObserved141);
  assert.deepEqual({...s,closure:undefined,sources:before.sources},{...before,closure:undefined});
  assert.equal(applyBrattvagStatus141("no",f,s,entry,at),false);
  for(const [name,mutate,time] of [
    ["wrong site",x=>{x.location=[0,0];},at],
    ["independent status",x=>{x.sources.status={url:"https://example.org/",checkedAt:at};},at],
    ["independent closure",x=>{x.closure={from:"2027-01-01",ongoing:true,text:"Other status",url:"https://example.org/"};},at],
    ["early",()=>{},"2027-01-02T05:00:00Z"],["expired",()=>{},"2027-02-01T10:00:00Z"]]){
    const f=fixture(),s=f.sections[0];mutate(s);const before=structuredClone(s);
    assert.equal(applyBrattvagStatus141("no",f,s,entry,time),false,name);assert.deepEqual(s,before);
  }
});
test("status-only route has exact municipal source and yields on newer independent status",()=>{
  const f=fixture(),s=f.sections[0],route=brattvagStatusRoute141(f,new Date(at));
  assert.equal(route.statusOnly,true);assert.equal(route.matches(f,s),true);
  assert.deepEqual(brattvagStatusEvidence141(evidence,source,id),{hours:[],closure:brattvagClosure141});
  assert.throws(()=>brattvagStatusEvidence141({...evidence,digest:"changed"},source,id));
  assert.throws(()=>brattvagStatusEvidence141({...evidence,text:"Ope"},source,id));
  assert.throws(()=>parseBrattvagStatus141("<title>Brattvåg</title><p>Ope</p>",source,id));
  assert.equal(brattvagStatusRoute141(f,new Date("2027-01-02T05:00:00Z")),undefined);
  const plans=[];planNordicSections({norwegian:route,url},f,(...p)=>plans.push(p));
  assert.deepEqual(plans,[[id,"status","norwegian",url,undefined,"2027-01-31"]]);
  applyBrattvagStatus141("no",f,s,entry,at);
  assert.equal(nordicRoute("no",f,new Date(at),false).norwegian.parse,parseBrattvagStatus141);
  assert.equal(route.matches(f,s),true);
  delete s.closure;s.sources.status={url:"https://example.org/",checkedAt:at};
  assert.equal(brattvagStatusRoute141(f,new Date(at)),undefined);assert.equal(route.matches(f,s),false);
  assert.equal(applyBrattvagStatus141("no",f,s,entry,at),false);
  assert.equal(brattvagWinterRoute(f,new Date(at)).statusOnly,undefined);
});
test("whole actual seed review retains ordinary data and publishes closure with its status receipt",async()=>{
  const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
  validateMarketCatalogue("no",actual,true);
  const s=actual.facilities.find(f=>f.id===id).sections[0];
  assert.deepEqual(s.closure,brattvagClosure141);assert.equal(s.sources.status.checkedAt,brattvagStatusObserved141);
  assert.ok(s.hours.length);assert.equal(s.amenities.sauna.available,null);assert.equal(s.amenities.cafe.available,true);
});
