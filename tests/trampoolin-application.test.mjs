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
  assert.deepEqual(available("2026-12-13",610),{kind:"booking",start:660,end:720,date:"2026-12-13",today:[{start:540,end:600},{start:660,end:720}]});
  assert.deepEqual(available("2026-12-14",610),{kind:"booking",start:735,end:795,date:"2026-12-16",today:[]});
  assert.deepEqual(plan(target,section,now,"2026-12-13",550),[]);
  assert.equal(available("2026-12-25",610).kind,"unconfirmed");
  const ctx={t:(key,values)=>translate("sv",key,values),locale:"sv",now,online:true,units:"metric"};
  const detail=facilityDetail(target,data,"hours",ctx,undefined,false,undefined,undefined,"/");
  assert.equal([...detail.matchAll(/class="hours-group"/gu)].length,1);
  assert.match(detail,/Boka familjesim/u);
  const [result]=findFacilities([target],initialFilters(),"name",undefined,now,true);
  assert.equal(result.status.kind,"booking");
  const card=facilityCard(result,ctx,new Map(),new Set(),{compact:true,expanded:false,favorite:false,reorderable:false,index:0,failedThumbnails:new Map()});
  assert.match(card,/Bokning krävs.+09:00–10:00/u);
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
