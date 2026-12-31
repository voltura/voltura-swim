import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { sectionAmenity,documentedAmenity,facilityAmenity } from "../src/model.ts";
import { parseCopenhagenPool } from "../scripts/copenhagen-pool.mjs";
import { readCopenhagenOperatingNotice, applyCopenhagenOperatingNotice } from "../scripts/copenhagen-operating-notices.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import facilities from "./fixtures/copenhagen-operating-notices-2026-12-31/facilities.json" with {type:"json"};
const fixtures=f=>read(new URL("./fixtures/copenhagen-operating-notices-2026-12-31/"+f+".html",import.meta.url),"utf8");
const get=id=>structuredClone(facilities.find(f=>f.id===id));
const now="2026-12-31T05:03:00Z";
const valid=f=>isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]});
test("Sundby exact ongoing pest closure overrides generic weekly table without rechecking stale hours",()=>{
  const f=get("dk-sundby-bad"),s=f.sections[0],source={url:s.website,checkedAt:now},html=fixtures("sundby"),prior=structuredClone(s);
  const state=readCopenhagenOperatingNotice(html,source,f,s);assert.equal(state.closed,true);
  applyCopenhagenOperatingNotice(s,state);
  assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.sources.hours,prior.sources.hours);
  assert.equal(s.closure.ongoing,true);assert.equal(s.closure.to,undefined);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-03","dk"),[]);
  assert.equal(valid(f),true);
  const later={...source,checkedAt:"2027-01-02T05:03:00Z"};
  applyCopenhagenOperatingNotice(s,readCopenhagenOperatingNotice(html,later,f,s));
  assert.equal(s.closure.from,"2026-12-31");
  const explicitNormal=html.replace(/<div class="field--name-text">.*?<\/div>/u,'<div class="field--name-text"><p>Normal drift</p></div>');
  const normal=readCopenhagenOperatingNotice(explicitNormal,later,f,s);
  applyCopenhagenOperatingNotice(s,normal,false);assert.ok(s.closure);
  assert.ok(parseCopenhagenPool(explicitNormal,later).length);
  applyCopenhagenOperatingNotice(s,normal,true);assert.equal(s.closure,undefined);
  s.closure={text:"Independent status",url:"https://example.com/",ongoing:true};
  assert.throws(()=>applyCopenhagenOperatingNotice(s,readCopenhagenOperatingNotice(html,later,f,s)),/independent Sundby closure/u);
});
test("Sundby blocks changed identity, hidden notices or unsupported status",()=>{
  const f=get("dk-sundby-bad"),s=f.sections[0],source={url:s.website,checkedAt:now},html=fixtures("sundby");
  for(const a of [html.replace("Sundby Bad | SvømKBH","Another Pool | SvømKBH"),html.replace('class="field--name-text"','class="field--name-text" hidden'),html.replace("Sundby bad er lukket grundet skadedyr","Midlertidigt ændret drift"),html.replace("</main>","<h2>Driftsinfo</h2></main>")]) {
    assert.throws(()=>readCopenhagenOperatingNotice(a,source,f,s),/needs review/u);
  }
  assert.equal(s.closure,undefined);
});
test("Øbro operational notices are local: baby pool and tower safety closure, not the Kurbad or all swimming",()=>{
  const f=get("dk-oebro-hallen"),s=f.sections[0],spa=structuredClone(f.sections[1]),source={url:s.website,checkedAt:now},html=fixtures("oebro");
  const old=structuredClone(s.amenities),state=readCopenhagenOperatingNotice(html,source,f,s);
  applyCopenhagenOperatingNotice(s,state,true);assert.equal(s.notices.length,2);
  assert.equal(s.closure,undefined);assert.deepEqual(s.amenities,old);assert.deepEqual(f.sections[1],spa);
  assert.ok(s.notices.some(n=>n.unavailableAmenities?.includes("divingTower")&&n.text.includes("1- og 3 m-vipperne")));
  assert.ok(s.notices.some(n=>n.text.includes("Babybassinet")&&n.unavailableAmenities?.includes("babysim")));
  assert.equal(sectionAmenity(s,"babysim","2026-12-31").available,false);
  assert.equal(facilityAmenity(f,"babysim","2026-12-31").available===true,false);
  assert.equal(valid(f),true);
  const normal=html.replace("Babybassinet er desværre ude af drift.","Normal drift")
    .replace("1 og 3m vipper, (5 og 10m springtårn lukket pga. afventende sikkerhedsgodkendelse)","1 og 3m vipper");
  applyCopenhagenOperatingNotice(s,readCopenhagenOperatingNotice(normal,source,f,s),true);
  assert.equal(s.notices.length,1);assert.ok(s.notices[0].unavailableAmenities.includes("divingTower"));
});
test("Collector keeps Sundby closed when an ordinary weekly table is present",async()=>{
  const venue=get("dk-sundby-bad"),s=venue.sections[0],prior=structuredClone(s.hours),source=s.website;
  const snapshot={market:"dk",version:1,generatedAt:now,directories:[],facilities:[venue]};
  const candidate=await refreshNordicCatalogue(snapshot,{now:new Date(now),fetchImpl:async url=>{
    const response=new Response(url===source?fixtures("sundby"):"Not available",{status:url===source?200:404,headers:{"content-type":"text/html"}});
    Object.defineProperty(response,"url",{value:url});return response;
  },report(){}});
  const result=candidate.facilities.find(f=>f.id===venue.id).sections[0];
  assert.ok(result.closure?.ongoing);
  assert.deepEqual(result.hours,prior);
  assert.equal(result.sources.status.checkedAt,new Date(now).toISOString());
});

test("Øbro baby-pool outage masks only the known self-service offering and retains facts until explicit restoration",()=>{
  const f=get("dk-oebro-hallen"),s=f.sections[0],source={url:s.website,checkedAt:now},html=fixtures("oebro"),state=readCopenhagenOperatingNotice(html,source,f,s);
  const fact={available:true,source:{url:"https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oebro-hallen/babybassin",checkedAt:now}};
  s.amenities.babysim=fact;const hours=structuredClone(s.hours);
  applyCopenhagenOperatingNotice(s,state,true);
  assert.deepEqual(documentedAmenity(s,"babysim","2026-12-31"),fact);
  assert.equal(sectionAmenity(s,"babysim","2027-01-03").available,false);
  assert.equal(s.notices.find(n=>n.text.includes("Babybassinet")).to,undefined);
  assert.deepEqual(s.hours,hours);assert.equal(s.closure,undefined);
  // Independently verified baby lesson at a different pool is still valid.
  const independent={available:true,source:{url:"https://example.test/other-pool-baby-course",checkedAt:now},validTo:"2027-01-10"};
  s.amenities.babysim=independent;applyCopenhagenOperatingNotice(s,state,true);
  assert.equal(sectionAmenity(s,"babysim","2027-01-03").available,true);
  assert.equal(s.notices.find(n=>n.text.includes("Babybassinet")).unavailableAmenities,undefined);
  s.amenities.babysim=fact;applyCopenhagenOperatingNotice(s,state,true);
  const later={...source,checkedAt:"2027-01-03T05:03:00Z"};
  const normal=readCopenhagenOperatingNotice(html.replace("Babybassinet er desværre ude af drift.","Normal drift"),later,f,s);
  applyCopenhagenOperatingNotice(s,normal,false);assert.equal(sectionAmenity(s,"babysim","2027-01-03").available,false);
  applyCopenhagenOperatingNotice(s,normal,true);assert.equal(sectionAmenity(s,"babysim","2027-01-03").available,true);
  assert.ok(valid(f));
});
