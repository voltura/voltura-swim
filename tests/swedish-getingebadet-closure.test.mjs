import test from "node:test";
import assert from "node:assert/strict";
import {refreshGetingeClosure,getingeRenovationSource,verifyGetingeClosure} from "../scripts/swedish-getingebadet-closure.mjs";
import {refreshSwedishAmenities} from "../scripts/swedish-amenity-article.mjs";
const site="https://www.halmstad.se/upplevaochgora/idrottmotionochfriluftsliv/friluftslivochmotion/badplatserstranderochaventyrsbad/tempereradeutomhusbad/getingebadet.n1182.html";
const stamp="2027-01-01T13:18:00Z";
const checked="2027-01-01T13:06:55.173Z";
const make=()=>{
  const section={id:"getingebadet",name:"Getingebadet",address:"Ågatan",environment:"outdoor",website:site,hours:[],amenities:{divingTower:{available:true}},closure:{text:"Stängt för säsongen",url:site},sources:{hours:{url:site,checkedAt:stamp}},notices:[]};
  const sibling={...structuredClone(section),id:"simstadion-brottet",name:"Simstadion Brottet"};
  return {section,sibling,facility:{id:"getingebadet",name:"Getingebadet",operator:"Halmstads kommun",municipalityCode:"1380",sections:[section,sibling]}};
};
test("Getingebadet's confirmed summer 2027 closure reaches production wrapper without suggesting a precise reopening",async()=>{
  const {section,sibling,facility}=make();
  await refreshSwedishAmenities([facility],new Map(),assert.fail,async()=>undefined,stamp,stamp.slice(0,10));
  assert.deepEqual(section.closure,{from:"2026-12-29",to:"2027-12-31",text:"Stängt för renovering hela sommarsäsongen 2027. Kommunen planerar öppning sommaren 2028; inget exakt datum är bekräftat.",url:getingeRenovationSource});
  assert.deepEqual(section.sources.status,{url:getingeRenovationSource,checkedAt:checked});
  assert.deepEqual(section.sources.hours,{url:site,checkedAt:stamp});
  assert.deepEqual(section.amenities.divingTower,{available:true});
  assert.deepEqual(sibling.closure,{text:"Stängt för säsongen",url:site});
});
test("Getingebadet closure does not transfer to a changed identity, new schedule or conflicting official status",async()=>{
  for(const mutate of [s=>s.address="Other address",s=>s.hours=[{label:"New confirmed programme"}],s=>s.closure={text:"Other current closure",url:site,from:"2027-01-01",to:"2027-02-01"},s=>delete s.closure]){
    const {section,facility}=make();mutate(section);const before=structuredClone(section);
    assert.equal(await refreshGetingeClosure([facility],new Map(),assert.fail,assert.fail,stamp,stamp.slice(0,10)),false);
    assert.deepEqual(section,before);
  }
  const {section,facility}=make(), old=structuredClone(section);
  assert.equal(await refreshGetingeClosure([facility],new Map(),assert.fail,assert.fail,"2028-01-01T00:00:00Z","2028-01-01"),false);
  assert.deepEqual(section,old);
  assert.throws(()=>verifyGetingeClosure("<title>Getingebadet</title><main><h1>Getingebadet</h1><p>Changed schedule</p></main>"));
});
test("Getingebadet keeps original verified time during failed recheck and does not invent an expiry-day reopening",async()=>{
  const {section,facility}=make();
  await refreshGetingeClosure([facility],new Map(),assert.fail,async()=>undefined,stamp,stamp.slice(0,10));
  const prior=structuredClone(section);
  const retry=make();
  let at=Date.parse(stamp)+1800000;
  while(Math.floor(at/1800000)%336!==0)at+=1800000;
  const nextStamp=new Date(at).toISOString();
  let attempted=0;
  await refreshGetingeClosure([retry.facility],new Map([["getingebadet",prior]]),assert.fail,async()=>{attempted++;return undefined;},nextStamp,nextStamp.slice(0,10));
  assert.equal(attempted,1);
  assert.deepEqual(retry.section.closure,prior.closure);
  assert.equal(retry.section.sources.status.checkedAt,checked);
});
