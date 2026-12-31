import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {parseVollaEvent,vollaEventUrl,vollaHolidayRoute} from "../scripts/norwegian-volla-holiday.mjs";

const id="no-volla-svommehall",checkedAt="2026-12-31T16:31:00Z";
const source={url:vollaEventUrl,checkedAt};
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Volla holiday event route is pinned to the distinct public pool and expires",()=>{
  const f=get(),s=f.sections[0],now=new Date(checkedAt);
  assert.equal(nordicRoute("no",f,now).url,vollaEventUrl);
  const wrong=get();wrong.sections[0].address="Skjettenveien 78, 2013 Skjetten";
  assert.equal(nordicRoute("no",wrong,now).filtersOnly,true);
  assert.equal(nordicRoute("no",f,new Date("2027-01-03T00:00:00Z")).filtersOnly,true);
  s.closure={ongoing:true};assert.equal(vollaHolidayRoute(f,now).matches(f,s),false);
  assert.throws(()=>parseVollaEvent("<h1>Another event</h1>",source,id),/changed|identity/u);
  assert.throws(()=>parseVollaEvent("",{...source,checkedAt:"2027-01-03T00:00:00Z"},id),/expired/u);
});
test("Municipal current named family event proves only 2 January 12–18",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const r=await fetch(vollaEventUrl);assert.equal(r.url,vollaEventUrl);assert.equal(r.status,200);
  const html=await r.text(),programme=parseVollaEvent(html,source,id);
  assert.equal(programme.hours.length,2);
  assert.ok(programme.hours.every(h=>h.week.every(v=>v===null)&&h.validTo==="2027-01-02"));
  assert.equal(programme.hours[0].facilityOnly,true);
  assert.deepEqual(programme.exceptions,[{kind:"swim",label:"Moro i vann med vannhinderløype",from:"2027-01-02",to:"2027-01-02",intervals:[{start:720,end:1080}],source}]);
  const f=get(),s=f.sections[0];Object.assign(s,programme);s.sources.hours=source;
  assert.equal(vollaHolidayRoute(f,new Date(checkedAt)).matches(f,s),true);
  const catalogue=structuredClone(seed);catalogue.facilities[catalogue.facilities.findIndex(f=>f.id===id)]=f;validateMarketCatalogue("no",catalogue,true);
  s.exceptions[0].intervals[0].end=1200;
  assert.equal(vollaHolidayRoute(f,new Date(checkedAt)).matches(f,s),false);
  assert.throws(()=>parseVollaEvent(html.replace("Gratis inngang","Avlyst"),source,id),/changed|identity/u);
});
