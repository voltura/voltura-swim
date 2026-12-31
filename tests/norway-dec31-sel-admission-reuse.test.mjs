import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { selPoolsUrl } from "../scripts/norwegian-sel-pool-hours.mjs";
import { fetchedAdmissionChanges } from "../scripts/nordic-fetched-admission.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { admissionVisible } from "../src/model.ts";
import { readSourceResponse } from "../scripts/source-response.mjs";

const ids=["no-heidal-svommehall","no-otta-svommehall"];
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T19:30:00.177Z", prior="2026-12-30T14:16:03.399Z";
const fOf=(c,id)=>c.facilities.find(f=>f.id===id);
const ruleOf=f=>nordicReviewedArticles("no",f,at,true).find(p=>p.url===selPoolsUrl).rules.find(r=>r.offer);
const base=()=>{
  const c=structuredClone(seed);c.facilities=c.facilities.filter(f=>ids.includes(f.id));delete c.cardThumbnails;
  for(const f of c.facilities)f.sections[0].admission=[{...ruleOf(f).offer,url:selPoolsUrl,checkedAt:prior}];
  return c;
};
test("Sel stale prices outside the normal slot still require the exact reviewed shared source",()=>{
  for(const f of base().facilities){
    assert.ok(!admissionVisible(f.sections[0].admission[0],new Date(at)));
    assert.ok(!nordicReviewedArticles("no",f,at).some(p=>p.url===selPoolsUrl));
    assert.deepEqual(fetchedAdmissionChanges("no",f,selPoolsUrl,"<p>New rates</p>",at),[]);
  }
});

test("Sel normal shared hours fetch also restores both exact prior admission offers", {skip:process.env.VOLTURA_LIVE_NORWAY!=="1"},async()=>{
  const r=await fetch(selPoolsUrl,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{accept:"text/html"}});
  assert.equal(r.status,200);assert.equal(r.url,selPoolsUrl);
  const html=await readSourceResponse(r,"html");
  let c=base(),full;
  if(process.env.VOLTURA_NORWAY_SNAPSHOT){
    full=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
    c={...structuredClone(full),facilities:full.facilities.filter(f=>ids.includes(f.id)),cardThumbnails:undefined};
  }
  const old=structuredClone(c),calls=[];
  const result=await refreshNordicCatalogue(c,{now:new Date(at),report:()=>{},download:async()=>"",norwegianBrowser:async()=>undefined,
    fetchImpl:async url=>{
      if(String(url)!==selPoolsUrl)return new Response("",{status:404});
      calls.push(String(url));return new Response(html,{headers:{"content-type":"text/html"}});
    }});
  validateMarketCatalogue("no",result);
  assert.deepEqual(calls,[selPoolsUrl]);
  for(const id of ids){
    const original=fOf(old,id).sections[0],updated=fOf(result,id).sections[0],expected={...ruleOf(fOf(c,id)).offer,url:selPoolsUrl,checkedAt:at};
    assert.ok(!admissionVisible(original.admission[0],new Date(at)));
    assert.deepEqual(updated.admission,[expected]);
    assert.ok(admissionVisible(updated.admission[0],new Date(at)));
    assert.equal(updated.sources.hours.checkedAt,at);
    for(const key of ["photos","pools","amenities","schedules","booking"])assert.deepEqual(updated[key],original[key]);
    assert.deepEqual(fetchedAdmissionChanges("no",fOf(result,id),selPoolsUrl,html,new Date(Date.parse(at)+30*60000).toISOString()),[]);
    assert.deepEqual(fetchedAdmissionChanges("no",fOf(c,id),selPoolsUrl,html.replace(/<\/article>/u,"<p>New prices require review.</p></article>"),at),[]);
    if(full)fOf(full,id).sections[0].admission=[expected];
  }
  if(full)validateMarketCatalogue("no",full,true);
});
