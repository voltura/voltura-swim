import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const id="no-fyresdal-symjehall", edition=norwayAuditPools.find(p=>p.id===id);
const url=edition.url(id);
const source={url,checkedAt:"2026-12-31T20:19:45.825Z"};
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const venue=seed.facilities.find(f=>f.id===id);
test("Fyresdal still pins its venue and winter season without inventing holiday hours",()=>{
  assert.ok(edition.matches(venue,venue.sections[0]));
  assert.equal(edition.matches({...venue,municipalityCode:"9999"},venue.sections[0]),false);
  assert.throws(()=>edition.parse("<title>Symjehall - FYRESDAL KOMMUNE</title><main>New timetable</main>",source,id),/needs review/u);
  assert.deepEqual(edition.schedule().week,[[],[],[{start:1020,end:1260}],[],[{start:1020,end:1260}],[{start:660,end:900}],[]]);
  assert.deepEqual(edition.schedule().exceptions,[{from:"2026-12-21",to:"2027-01-03",unconfirmed:true}]);
});

test("current exact Fyresdal related-article reorder cannot change the whole winter proof", {skip:process.env.VOLTURA_LIVE_NORWAY!=="1"},async()=>{
  const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{accept:"text/html"}});
  assert.equal(r.status,200);assert.equal(r.url,url);
  const html=await readSourceResponse(r,"html");
  const checkedAt=new Date().toISOString();
  const actualSource={url,checkedAt};
  const expected=edition.parse(html,actualSource,id);
  const $=load(html);
  const lists=$(".sv-marketplace-sitevision-nkm-categories-list ul.normal");
  assert.equal(lists.length,2);
  assert.equal($(lists[1]).children("li").length,12);
  const items=$(lists[1]).children("li").toArray();
  $(lists[1]).append(items.reverse());
  assert.deepEqual(edition.parse($.html(),actualSource,id),expected);
  // Keep the actual labels, not just the list shape, in the proof.
  const changed=load($.html());
  changed(".sv-marketplace-sitevision-nkm-categories-list ul.normal").eq(1).children("li").first().append("changed label");
  assert.throws(()=>edition.parse(changed.html(),actualSource,id),/needs review/u);
  assert.throws(()=>edition.parse($.html().replace("17.00-21.00","18.00-21.00"),actualSource,id),/needs review/u);
  assert.throws(()=>edition.parse($.html(),{...actualSource,url:url+"/other"},id),/needs review/u);
  assert.throws(()=>edition.parse($.html(),{...actualSource,checkedAt:"2027-02-01T10:00:00Z"},id),/needs review/u);
  assert.throws(()=>edition.parse($.html(),actualSource,"no-unrelated"),/needs review/u);
  assert.deepEqual(expected.exceptions,[{from:"2026-12-21",to:"2027-01-03",unconfirmed:true}]);
  const full=process.env.VOLTURA_NORWAY_SNAPSHOT?JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")):seed;
  const snapshot={...structuredClone(full),facilities:full.facilities.filter(f=>f.id===id),cardThumbnails:undefined};
  const calls=[];
  const result=await refreshNordicCatalogue(snapshot,{now:new Date(checkedAt),report:()=>{},download:async u=>{
    if(u===url){calls.push(u);return $.html();}
    return "";
  },norwegianBrowser:async()=>undefined,fetchImpl:async u=>{
    if(String(u)===url){calls.push(String(u));return new Response($.html(),{headers:{"content-type":"text/html"}});}
    return new Response("",{status:404});
  }});
  validateMarketCatalogue("no",result);
  const updated=result.facilities[0].sections[0];
  assert.equal(calls.length,2); // Existing hours and independent admission routes.
  assert.equal(updated.sources.hours.checkedAt,checkedAt);
  assert.deepEqual(updated.hours,expected.hours);
  assert.deepEqual(updated.exceptions,expected.exceptions);
  for(const name of ["pools","booking","photos","reservationOnly"])assert.deepEqual(updated[name],snapshot.facilities[0].sections[0][name]);
  if(process.env.VOLTURA_NORWAY_SNAPSHOT){
    const cloned=structuredClone(full);cloned.facilities[cloned.facilities.findIndex(f=>f.id===id)]=result.facilities[0];
    validateMarketCatalogue("no",cloned,true);
  }
});
