import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import { danishMidnightRecovery } from "../scripts/danish-midnight-recovery.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedRecoveryGroups, recoverReviewedArticles, REVIEWED_RECOVERY_LIMIT } from "../scripts/nordic-reviewed-recovery.mjs";
const at = "2026-12-31T23:15:00Z";
const ids = ["dk-herfoelge-svoemmehal", "dk-sydthy"];
const seed = () => JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const pages = (c,id) => {
  const facility = c.facilities.find(f=>f.id===id);
  const section = facility.sections.find(s=>s.id===id);
  return {section,page:nordicReviewedArticles("dk",facility,at,true).find(p=>p.rules.some(r=>r.from==="2026-12-31T23:00:00Z"&&r.offer))};
};
test("Danish midnight gives only the two exact missing tariff articles first-run eligibility",()=>{
  const c=seed();
  for(const id of ids){
    const {section,page}=pages(c,id);
    assert.ok(danishMidnightRecovery("dk",section,page,at));
    assert.equal(danishMidnightRecovery("dk",section,page,"2026-12-31T22:59:59Z"),false);
    assert.equal(danishMidnightRecovery("dk",section,page,"2026-12-31T23:30:00Z"),false);
    assert.equal(danishMidnightRecovery("no",section,page,at),false);
    assert.equal(danishMidnightRecovery("dk",section,{...page,url:page.url+"?other"},at),false);
    assert.equal(danishMidnightRecovery("dk",section,{...page,readDocument:()=>{}},at),false);
    assert.equal(danishMidnightRecovery("dk",{...section,admission:[{prices:["independent tariff"]}]},page,at),false);
  }
  const {section,page}=pages(c,"dk-friluftsbadet-badesoeen");
  assert.equal(danishMidnightRecovery("dk",section,page,at),false);
  const candidates=reviewedRecoveryGroups(c,at,1000);
  assert.ok(candidates.length<=REVIEWED_RECOVERY_LIMIT);
  assert.deepEqual(new Set(candidates.slice(0,2).flatMap(g=>g.entries.map(e=>e.page.sectionId))),new Set(ids));
});
test("Danish midnight stays inside recovery budget and changed source cannot publish",async()=>{
  const c=seed();c.facilities=c.facilities.filter(f=>ids.includes(f.id));
  const original=structuredClone(c),calls=[];
  const options={checkedAt:at,canStartSource:()=>true,sourceDeadline:Infinity,fetchImpl:()=>{throw Error("unexpected fetch")},
    priorPage:async()=>undefined,report:()=>{},readPage:async(url,timeout)=>{calls.push(url);assert.ok(timeout>0&&timeout<=4000);return "<html><title>Changed ticket article</title></html>";}};
  assert.equal(await recoverReviewedArticles(c,options),0);assert.equal(calls.length,2);assert.deepEqual(c,original);
  calls.length=0;assert.equal(await recoverReviewedArticles(c,{...options,sourceDeadline:0}),0);assert.deepEqual(calls,[]);
});
