import test from "node:test";
import assert from "node:assert/strict";
import {secondaryOutdoorRoute,applySecondaryOutdoorClosure,secondaryOutdoorSpecs} from "../scripts/fi-secondary-outdoor-closures.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
const checkedAt="2026-12-31T15:50:00Z";
const html=(s)=>"<title>"+s.title+"</title>"+(s.noCanonical?"":'<link rel="canonical" href="'+s.url+'">')+"<main><p>"+s.evidence.join("</p><p>")+"</p></main>";
for(const s of secondaryOutdoorSpecs)test(s.name+" explicit closure never changes the independent indoor timetable",()=>{
  const inner={id:s.host,environment:"indoor",hours:[{label:"Indoor public swimming",kind:"swim",week:[[{start:360,end:1200}]]}]};
  const p={id:s.id,name:s.name,address:s.address,location:s.point,website:s.website,environment:"outdoor",sources:{facts:{url:s.facts},hours:{url:s.website,checkedAt:""}},
    hours:[],exceptions:[],holidays:[],closure:s.old,pools:s.coldException?[{length:50,kind:"lap"}]:[]};
  const f={id:s.host,name:s.hostName,operator:s.operator,municipalityCode:s.code,sections:[inner,p]};
  const before=structuredClone(inner),page=html(s),proof=winterDocument(page).digest;
  assert.equal(secondaryOutdoorRoute(f,new Date(checkedAt)).id,s.id);
  assert.equal(applySecondaryOutdoorClosure(f,page,checkedAt,proof),true);
  assert.deepEqual(f.sections[0],before);
  assert.ok(p.hours[0].week.every(day=>Array.isArray(day)&&day.length===0));
  assert.equal(p.closure.to,s.through);
  if(s.coldException){
    assert.equal(p.hours[0].label,"50 m ulkoallas");
    assert.match(p.hours[0].notes[0],/ulkokylmäallasta/u);
  }
  assert.equal(applySecondaryOutdoorClosure(f,page,checkedAt,proof),true);
  assert.throws(()=>applySecondaryOutdoorClosure(f,page.replace(s.evidence[0],"Reopened"),checkedAt,proof));
  assert.throws(()=>applySecondaryOutdoorClosure(f,page,"2028-01-01T10:00:00Z",proof));
  p.hours.push({kind:"entry",label:"Unrelated entry"});
  assert.throws(()=>applySecondaryOutdoorClosure(f,page,checkedAt,proof));
});

test("dry collector plan addresses all three secondary outdoor sections separately",async()=>{
  const {refreshNordicCatalogue}=await import("../scripts/prepare-nordic-catalogue.mjs");
  const {readFileSync}=await import("node:fs");
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
  seed.facilities=seed.facilities.filter(f=>secondaryOutdoorSpecs.some(s=>s.host===f.id));
  // The actual live section identifies only the 50 m pool. The older seed
  // also contains the diving pool, so it must not receive the 50 m closure.
  const hyvinkaa=seed.facilities.find(f=>f.id==="fi-hyvinkaan-sveitsin-uimala");
  assert.equal(secondaryOutdoorRoute(hyvinkaa,new Date(checkedAt)),undefined);
  hyvinkaa.sections[1].pools=hyvinkaa.sections[1].pools.filter(p=>p.length===50);
  const planned=[];
  await refreshNordicCatalogue(seed,{now:new Date(checkedAt),plan:(...args)=>planned.push(args),download:()=>{throw Error("Dry plan must not request sources");}});
  for(const s of secondaryOutdoorSpecs)assert.ok(planned.some(p=>p[0]===s.id&&p[1]==="hours"&&p[3]===s.url&&p[5]===s.through));
});
