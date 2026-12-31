import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import {recoverReviewedArticles, reviewedRecoveryGroups, REVIEWED_RECOVERY_LIMIT} from "../scripts/nordic-reviewed-recovery.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import fixture from "./fixtures/naeroysund-tickets-current-2026-12-31/facilities.json" with {type:"json"};
const start="2026-12-31T04:58:00Z";
const html=k=>read(new URL("./fixtures/naeroysund-tickets-current-2026-12-31/"+k+".html",import.meta.url),"utf8");
const catalogue=f=>({version:1,market:"no",generatedAt:start,directories:[],facilities:[f]});
function target(i) {
  const f=structuredClone(fixture[i]);
  const s=f.sections[0],url=s.website;
  s.admission[0].checkedAt="2026-12-29T04:00:00Z";
  const c=catalogue(f);
  for(let n=0;n<24;n++){
    const at=new Date(Date.parse(start)+n*1_800_000).toISOString();
    if(reviewedRecoveryGroups(c,at).some(g=>g.url===url))return {c,s,url,at};
  }
  throw Error("No eligible bounded recovery slot");
}
const options=(at,overrides={})=>({checkedAt:at,canStartSource:()=>true,sourceDeadline:Infinity,fetchImpl:()=>{throw Error("unexpected fetch");},priorPage:async()=>undefined,report:()=>{},...overrides});
test("Missing exact admissions get at most one extra slot, not a new general refresh schedule",()=>{
  for(let i=0;i<fixture.length;i++){
    const {c,s,url,at}=target(i);
    const group=reviewedRecoveryGroups(c,at).find(g=>g.url===url);
    assert.deepEqual(group.entries[0].fields,["admission"]);
    assert.equal(nordicReviewedArticles("no",c.facilities[0],at).some(p=>p.url===url),false);
    assert.ok(reviewedRecoveryGroups(c,at,1000).length<=REVIEWED_RECOVERY_LIMIT);
    assert.deepEqual(reviewedRecoveryGroups(c,"2026-12-29T04:58:00Z"),[]);
    s.admission[0].checkedAt=at;
    assert.ok(!reviewedRecoveryGroups(c,at).some(g=>g.url===url));
    s.admission[0].checkedAt="2026-12-29T04:00:00Z";
    s.admission[0].prices=["Independent offer"];
    assert.ok(!reviewedRecoveryGroups(c,at).some(g=>g.url===url));
    s.admission[0].url="https://example.org/independent";
    assert.ok(!reviewedRecoveryGroups(c,at).some(g=>g.url===url));
  }
});
test("A current exact article restores a hidden tariff with one request and preserves all other facts",async()=>{
  for(const [i] of fixture.entries()){
    const {c,s,url,at}=target(i),previous=structuredClone(s),calls=[];
    const result=await recoverReviewedArticles(c,options(at,{readPage:async(address,timeout)=>{calls.push(address);assert.ok(timeout>0&&timeout<=4000);return html(i===0?"k":"r");}}));
    assert.equal(result,1);assert.deepEqual(calls,[url]);
    const updated=c.facilities[0].sections[0];
    assert.equal(updated.admission[0].checkedAt,at);assert.equal(c.generatedAt,at);
    for(const k of ["hours","pools","amenities","sources"])assert.deepEqual(updated[k],previous[k],k);
    assert.equal(await recoverReviewedArticles(c,options(at,{readPage:()=>{throw Error("fresh source repeated");}})),0);
  }
});
test("Cached success means zero new requests; changed/wrong documents and expired budgets preserve the old record",async()=>{
  const {c,url,at}=target(0);
  for(const body of [html("r"),html("k").replace("116,-","117,-")]){
    const before=structuredClone(c);
    assert.equal(await recoverReviewedArticles(c,options(at,{readPage:async()=>body})),0);
    assert.deepEqual(c,before);
  }
  const before=structuredClone(c);
  assert.equal(await recoverReviewedArticles(c,options(at,{canStartSource:()=>false,readPage:()=>{throw Error("budget");}})),0);
  assert.equal(await recoverReviewedArticles(c,options(at,{sourceDeadline:0,readPage:()=>{throw Error("budget");}})),0);
  assert.deepEqual(c,before);
  assert.equal(await recoverReviewedArticles(c,options(at,{priorPage:async()=>{throw Error("Earlier source failed");},readPage:()=>{throw Error("unexpected retry");}})),0);
  assert.deepEqual(c,before);
  assert.equal(await recoverReviewedArticles(c,options(at,{priorPage:async(address)=>{assert.equal(address,url);return html("k")},readPage:()=>{throw Error("cache miss");}})),1);
});
