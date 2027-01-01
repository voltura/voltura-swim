import test from "node:test";
import assert from "node:assert/strict";
import {collectHarslovMainGeometry,harslovMainGeometryRoute,harslovPlanPage,readHarslovPlanPage,verifyHarslovCurrent,verifyHarslovPlanPage} from "../scripts/swedish-harslov-main-geometry.mjs";
const site="https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/harslovsbadet/",operator=site.replace("www.","");
const html='<link rel="canonical" href="'+operator+'"><title>Härslövsbadet |</title><main><h1>Välkommen till Landskrona</h1><h1>Härslövsbadet</h1><p>Badet är ett utomhusbad och är endast öppet sommartid. Här finns en badbassäng, en undervisningsbassäng, en plaskbassäng samt bastu.</p><p>Verksamheten under säsongen drivs av föreningen Landskrona simsällskap.</p><p>Besöksadress Mejerivägen 20, 261 65 Härslöv</p></main>';
const proof="I anslutning till Härslövs skola ligger Härslövsbadet, ett friluftsbad med 25 meters bassäng, undervisningsbassäng och plaskbassäng.";
const f=()=>({id:"harslovsbadet",name:"Härslövsbadet",operator:"Landskrona Simsällskap",municipalityCode:"1282",sections:[{id:"harslovsbadet",name:"Härslövsbadet",website:site,address:"Mejerivägen 20",environment:"outdoor",pools:[{name:"Badbassäng",kind:"leisure"},{name:"Undervisningsbassäng",kind:"teaching"},{name:"Plaskbassäng",kind:"leisure"}],sources:{facts:{url:site,checkedAt:"2026-12-29T00:00:00Z"}},visit:{notes:["Current seasonal closure"],links:[]}}]});
const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const stamp="2027-01-01T10:00:00Z";
test("exact existing physical geometry and current three-pool identity",()=>{
  assert.equal(verifyHarslovPlanPage(proof,250),25);
  assert.throws(()=>verifyHarslovPlanPage(proof,249));
  assert.throws(()=>verifyHarslovPlanPage(proof.replace("25 meters","50 meters"),250));
  assert.throws(()=>verifyHarslovPlanPage("Planeras en ny bassäng",250));
  assert.equal(verifyHarslovCurrent(html),true);
  assert.throws(()=>verifyHarslovCurrent(html.replace("en plaskbassäng","två plaskbassänger")));
  assert.throws(()=>verifyHarslovCurrent(html.replaceAll("Härslövsbadet","Other pool")));
  const base=f();assert.equal(harslovMainGeometryRoute(base,base.sections[0]),harslovPlanPage);
  assert.equal(harslovMainGeometryRoute(base,{...base.sections[0],address:"Mejerivägen 1"}),undefined);
});
test("rejects full PDF or mismatched public range without consuming document",async()=>{
  for(const status of [200,206]){
    let called=0,canceled=0;
    await assert.rejects(readHarslovPlanPage(async(url,opts)=>{
      called++;assert.equal(url,harslovPlanPage.split("#")[0]);assert.equal(opts.headers.Range,"bytes=0-65535");assert.equal(opts.redirect,"error");
      return {status,url,headers:new Map([["content-range","bytes 0-65535/999"],["content-length","65536"]]),
        body:{cancel:async()=>{canceled++},getReader:()=>{throw Error("Must not consume")}}};
    }),/Changed exact Härslöv PDF range response/);
    assert.equal(called,1);assert.equal(canceled,1);
  }
});
test("only main length, no lane/width, independent evidence preserved and historical PDF never repeatedly fetched",async()=>{
  const base=f(),initial=await collectHarslovMainGeometry(base,undefined,stamp,async()=>html,attempt,async()=>25);
  assert.equal(initial.sections[0].pools[0].length,25);
  assert.equal(initial.sections[0].pools[0].width,undefined);assert.equal(initial.sections[0].pools[0].lanes,undefined);
  assert.deepEqual(initial.sections[0].pools.slice(1),base.sections[0].pools.slice(1));
  assert.equal(initial.sections[0].sources.poolMeasurements.url,harslovPlanPage);
  const old=initial.sections[0],fail=async()=>{throw Error("Unexpected read")};
  const cached=await collectHarslovMainGeometry(f(),old,"2027-01-02T10:00:00Z",fail,async(_,fn)=>fn(),fail);
  assert.equal(cached.sections[0].sources.poolMeasurements.checkedAt,stamp);
  const refreshed=await collectHarslovMainGeometry(f(),old,"2027-01-10T10:00:00Z",async()=>html,async(_,fn)=>fn(),fail);
  assert.equal(refreshed.sections[0].sources.poolMeasurements.checkedAt,"2027-01-10T10:00:00Z");
  const transport=await collectHarslovMainGeometry(f(),old,"2027-01-10T10:00:00Z",fail,attempt,fail);
  assert.equal(transport.sections[0].sources.poolMeasurements.checkedAt,stamp);
  const changed=await collectHarslovMainGeometry(initial,old,"2027-01-10T10:00:00Z",async()=>html.replace("en plaskbassäng","två plaskbassänger"),attempt,fail);
  assert.equal(changed.sections[0].pools[0].length,undefined);
  assert.deepEqual(changed.sections[0].visit.notes,["Current seasonal closure"]);
  const independent=f();independent.sections[0].pools[0].length=30;
  assert.equal(await collectHarslovMainGeometry(independent,undefined,stamp,fail,attempt,fail),independent);
});
