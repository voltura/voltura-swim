import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { applyTrampoolinSessions } from "../scripts/trampoolin-application.mjs";
registerHooks({
  resolve(specifier,context,next) {
    return next(context.parentURL?.includes("/src/")&&/^\.\/[a-z0-9-]+$/u.test(specifier)?specifier+".ts":specifier,context);
  },
  load(url,context,next) {
    if(/\.(?:svg|png|jpe?g|webp)(?:\?.*)?$/iu.test(url))return {format:"module",source:"export default '';",shortCircuit:true};
    if(url.endsWith("/src/live-catalogue.ts"))return {format:"module",source:"export async function sourceDictionary(){return {};}",shortCircuit:true};
    return next(url,context);
  },
});
const {availability,hoursFor,plannedSwimWindows}=await import("../src/availability.ts");
const {facilityDetail,facilityCard}=await import("../src/views.ts");
const {findFacilities,initialFilters}=await import("../src/directory.ts");
const {translate}=await import("../src/i18n.ts");
const seed=JSON.parse(await readFile(new URL("../public/data/catalog.v1.json",import.meta.url),"utf8"));
const all=["trampoolin-kungsholmstorg","trampoolin-parkmollan","trampoolin-rosenlundsbadet","ekero-badhus","bro-simhall"];
const base=()=>structuredClone(seed.facilities.filter(f=>all.includes(f.id)));
const f=(facilities,place="kungsholmstorg")=>facilities.find(x=>x.id==="trampoolin-"+place);
const s=(facilities,place)=>f(facilities,place).sections[0];
const later=(stamp,minutes)=>new Date(Date.parse(stamp)+minutes*60000).toISOString();
const stamp="2026-12-11T12:00:00.000Z";
const url=id=>"https://trampoolin.on-courze.app/sv/schedule?facilities="+id;
const entry=(no,sessions)=>[no,{sourceUrl:url(no),sessions}];
const slot=(id,date,start)=>({id,date,start,end:start+60,kind:"family",label:"Familjesim",restricted:true,publicBookable:true});
const response=(n=1)=>new Map([entry(120,[slot(100,"2026-12-13",540),slot(101,"2026-12-13",660),slot(111,"2026-12-16",720+n*15)]),
  entry(49,[slot(200,"2026-12-16",960)]),entry(38,[slot(300,"2026-12-13",600)]),entry(163,[slot(501,"2026-12-16",720)])]);
const plan=(facility,section,now,date,minute)=>plannedSwimWindows(section,section.hours[0],now,{date,minute,duration:20});

test("publish only the two exact booking-only venues, valid schema and all non-programme data untouched",()=>{
  const existing=base(), input=structuredClone(existing);
  assert.deepEqual(applyTrampoolinSessions(input,[],response(),stamp),{updated:2,retained:0});
  assert.ok(isCatalogue({...seed,cardThumbnails:undefined,facilities:input}));
  for(const id of all){
    const sameId=rows=>rows.find(f=>f.id===id);
    const before=sameId(existing),out=sameId(input);
    if(!["trampoolin-kungsholmstorg","trampoolin-parkmollan"].includes(id))assert.deepEqual(out,before);
    else {
      const strip=x=>({...x,sections:x.sections.map(({hours: _hours,sources:{hours: _proof,...rest},...section})=>({...section,sources:rest}))});
      assert.deepEqual(strip(out),strip(before));
      assert.ok(out.sections[0].hours.every(h=>h.validFrom===h.validTo&&h.facilityOnly&&h.label==="Familjesim"));
    }
  }
  for(const mutation of [
    (f,s)=>{s.reservationOnly=false;},
    (f,s)=>{s.address="Friisgatan 49";},
    (f,s)=>{s.location=[59,18];},
    (f,s)=>{s.website="https://trampoolin.com/bassanger-stockholm/";},
    f=>{f.operator="Malmö stad";},
  ]){
    const moved=base(), facility=f(moved,"parkmollan");
    mutation(facility,facility.sections[0]);
    const old=structuredClone(facility);
    applyTrampoolinSessions(moved,[],response(),stamp);
    assert.deepEqual(f(moved,"parkmollan"),old);
  }
});

test("actual booking availability crosses exact gaps without walk-in or duplicated detail panels",()=>{
  const data=base(), applied=later(stamp,0);
  applyTrampoolinSessions(data,[],response(),applied);
  const target=f(data), section=s(data), now=new Date(applied);
  const available=(date,minute)=>availability(target,now,true,[section],{date,minute,duration:20});
  const program=section.hours[0], intervals=hoursFor(section,program,"2026-12-13");
  assert.deepEqual(intervals,[{start:540,end:600,restricted:true,publicBookable:true},{start:660,end:720,restricted:true,publicBookable:true}]);
  assert.equal(hoursFor(section,program,"2026-12-14"),null);
  assert.deepEqual(available("2026-12-13",610),{kind:"booking",start:660,end:720,date:"2026-12-13",today:[{start:540,end:600},{start:660,end:720}],bookingSlots:[{start:540,end:600},{start:660,end:720}]});
  assert.deepEqual(available("2026-12-14",610),{kind:"booking",start:735,end:795,date:"2026-12-16",today:[],bookingSlots:[{start:735,end:795}]});
  assert.deepEqual(plan(target,section,now,"2026-12-13",550),[]);
  assert.equal(available("2026-12-25",610).kind,"unconfirmed");
  const ctx={t:(key,values)=>translate("sv",key,values),locale:"sv",now,online:true,units:"metric"};
  const detail=facilityDetail(target,data,"hours",ctx,undefined,false,undefined,undefined,"/");
  assert.equal([...detail.matchAll(/class="hours-group"/gu)].length,1);
  assert.match(detail,/Boka familjesim/u);
  const [result]=findFacilities([target],initialFilters(),"name",undefined,now,true);
  assert.equal(result.status.kind,"booking");
  const card=facilityCard(result,ctx,new Map(),new Set(),{compact:true,expanded:false,favorite:false,reorderable:false,index:0,failedThumbnails:new Map()});
  assert.match(card,/09:00–10:00, 11:00–12:00/u);
  assert.doesNotMatch(card,/Bokning krävs/u);
  assert.match(detail,/09:00–10:00, 11:00–12:00 · Bokning krävs/u);
  assert.doesNotMatch(card,/Öppet nu/u);
});

test("valid half-hour replacement, malformed/failed exact last-good, authoritative empty and independent evidence",()=>{
  const previous=base();
  applyTrampoolinSessions(previous,[],response(),stamp);
  const next=base(), laterStamp=later(stamp,30);
  const changed=new Map([entry(120,[slot(130,"2026-12-16",780)]),entry(49,[])]);
  applyTrampoolinSessions(next,previous,changed,laterStamp);
  assert.equal(s(next).sources.hours.checkedAt,laterStamp);
  assert.deepEqual(s(next).hours.map(h=>h.validFrom),["2026-12-16"]);
  assert.deepEqual(hoursFor(s(next),s(next).hours[0],"2026-12-16"),[{start:780,end:840,restricted:true,publicBookable:true}]);
  assert.deepEqual(s(next,"parkmollan").hours,[]);
  assert.equal(s(next,"parkmollan").sources.hours.checkedAt,laterStamp);
  for(const input of [undefined,{},new Map([entry(120,[{...slot(100,"2026-12-13",700),end:720}]),
    [49,{sourceUrl:url(38),sessions:[]}]])]){
    const degraded=base();
    assert.deepEqual(applyTrampoolinSessions(degraded,previous,input,laterStamp),{updated:0,retained:2});
    for(const place of ["kungsholmstorg","parkmollan"]){
      assert.deepEqual(s(degraded,place).hours,s(previous,place).hours);
      assert.deepEqual(s(degraded,place).sources.hours,s(previous,place).sources.hours);
      const old=new Date(later(stamp,240));
      assert.equal(availability(f(degraded,place),old,true,[s(degraded,place)],{date:"2026-12-13",minute:540,duration:20}).kind,"unconfirmed");
    }
  }
  const independent=base(), section=s(independent);
  section.sources.hours={url:"https://trampoolin.com/",checkedAt:stamp};
  section.hours=[{kind:"entry",label:"Egen uppgift",source:section.sources.hours,week:Array(7).fill(null),notes:[]}];
  const expect=structuredClone(section);
  applyTrampoolinSessions(independent,previous,changed,laterStamp);
  assert.deepEqual(section,expect);
});

test("adjacent live slots render separately on both cards today and on the next bookable date",()=>{
  for (const [runNow, future] of [["2026-12-11T12:05:00Z", true], ["2026-12-15T13:15:00Z", false]]) {
    const now=new Date(runNow), data=base(), day="2026-12-15";
    applyTrampoolinSessions(data,[],new Map([entry(120,[slot(556,day,900),slot(555,day,840),slot(557,day,900)])]),now.toISOString());
    const target=f(data);
    const [result]=findFacilities([target],initialFilters(),"name",undefined,now,true);
    assert.equal(result.status.kind,"booking");
    assert.equal(result.status.end,900);
    assert.deepEqual(result.status.bookingSlots,[{start:840,end:900},{start:900,end:960}]);
    const ctx={t:(key,values)=>translate("en",key,values),locale:"en",now,online:true,units:"metric"};
    for (const compact of [false,true]) {
      const card=facilityCard(result,ctx,new Map(),new Set(),{compact,expanded:false,favorite:false,reorderable:false,index:0,failedThumbnails:new Map()});
      assert.equal((card.match(/14:00–15:00, 15:00–16:00/gu)??[]).length,1);
      assert.equal(card.includes("Tue, Dec 15"),future);
      assert.doesNotMatch(card,/Booking required|14:00–16:00|Open now/u);
    }
    const detail=facilityDetail(target,data,"hours",ctx,undefined,false,undefined,undefined,"/");
    assert.equal((detail.match(/14:00–15:00, 15:00–16:00 · Booking required/gu)??[]).length,1);
  }
});

test("an ordinary verified booking on the same day is not hidden by discrete slots",()=>{
  const data=base(), now=new Date("2026-12-15T12:15:00Z"), date="2026-12-15";
  applyTrampoolinSessions(data,[],new Map([entry(120,[slot(555,date,840),slot(556,date,900)])]),now.toISOString());
  const section=s(data), [timed]=section.hours;
  section.hours.push({...timed, bookingSlots:undefined,label:"Independent public booking",
    week:[null,[{start:1020,end:1080,restricted:true,publicBookable:true}],null,null,null,null,null]});
  const target=f(data);
  const [result]=findFacilities([target],initialFilters(),"name",undefined,now,true);
  assert.deepEqual(result.status.bookingSlots,[{start:840,end:900},{start:900,end:960},{start:1020,end:1080}]);
});

test("Parkmöllan lap groups keep their own stamp when family data refreshes",()=>{
  const first=base(), r=response();
  const offer={...slot(90895,"2026-12-19",900),kind:"lap",label:"Motionssim"};
  r.get(49).lapSessions=[offer];r.get(120).lapSessions=[offer];
  applyTrampoolinSessions(first,[],r,stamp);
  const family=s(first,"parkmollan").hours.find(h=>h.label==="Familjesim");
  const lap=s(first,"parkmollan").hours.find(h=>h.label==="Motionssim");
  assert(lap);assert(family);assert.ok(s(first).hours.every(h=>h.label==="Familjesim"));
  assert.equal(lap.validFrom,"2026-12-19");assert.equal(lap.validTo,"2026-12-19");
  assert.deepEqual(hoursFor(s(first,"parkmollan"),lap,"2026-12-19"),[{start:900,end:960,restricted:true,publicBookable:true}]);
  const freshFamily=base(), stamp2=later(stamp,30);
  applyTrampoolinSessions(freshFamily,first,response(),stamp2);
  assert.equal(s(freshFamily,"parkmollan").sources.hours.checkedAt,stamp2);
  assert.deepEqual(s(freshFamily,"parkmollan").hours.find(h=>h.label==="Motionssim"),lap);
  assert.equal(s(freshFamily,"parkmollan").hours.find(h=>h.label==="Familjesim").source.checkedAt,stamp2);
  const offline=base();
  applyTrampoolinSessions(offline,freshFamily,undefined,later(stamp2,30));
  assert.deepEqual(s(offline,"parkmollan").hours,s(freshFamily,"parkmollan").hours);
  const cutoff=base();
  applyTrampoolinSessions(cutoff,freshFamily,undefined,"2026-12-18T23:00:00.000Z");
  assert.ok(s(cutoff,"parkmollan").hours.every(h=>h.label!=="Motionssim"));
  const empty=base(), refreshed=response();
  refreshed.get(49).lapSessions=[];
  applyTrampoolinSessions(empty,freshFamily,refreshed,later(stamp2,90));
  assert.ok(s(empty,"parkmollan").hours.every(h=>h.label==="Familjesim"));
});
