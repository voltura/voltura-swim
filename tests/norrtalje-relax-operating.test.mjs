import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {parseNorrtaljeWarmPoolNotice,collectNorrtaljeWarmPoolNotice} from "../scripts/norrtalje-relax-operating.mjs";
import sample from "./fixtures/norrtalje-relax-operating-2026-12-31/facility.json" with {type:"json"};
const fixtures=name=>read(new URL("./fixtures/norrtalje-relax-operating-2026-12-31/"+name+".html",import.meta.url),"utf8");
const landing=fixtures("landing"),article=fixtures("news"),now="2026-12-31T05:55:00.000Z";
const f=()=>structuredClone(sample),run=async(_,fn)=>fn();
const fetcher=async url=>url.endsWith("/norrtalje-badhus/")?landing:article;
test("Norrtälje active partial closure adds a dated notice, preserving other notices and hot tubs",async()=>{
  const venue=f(),section=venue.sections[0],before=structuredClone(section),notice=parseNorrtaljeWarmPoolNotice(landing,article);
  assert.equal(notice.from,"2026-12-30");assert.equal(notice.ongoing,true);
  await collectNorrtaljeWarmPoolNotice(venue,undefined,"2026-12-31",fetcher,run);
  assert.deepEqual(section.notices,[...before.notices,notice]);
  assert.deepEqual({...section,notices:before.notices},before);
  assert.ok(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[venue]}));
  await collectNorrtaljeWarmPoolNotice(venue,before,"2026-12-31",fetcher,run);
  assert.deepEqual(section.notices,[...before.notices,notice]);
});
test("A changed, hidden, withdrawn or future reopening announcement fails closed",async()=>{
  for(const [a,b] of [[landing.replace("<a href=","<a hidden href="),article],[landing.replace("varmbassangen-i-relaxavdelningen-stangd-tills-vidare","something-else"),article],
    [landing.replace("</main>","<a href='/reopen'>Varmbassängen har öppnat igen</a></main>"),article],
    [landing,article.replace("ingen prognos","en prognos")]])assert.throws(()=>parseNorrtaljeWarmPoolNotice(a,b),/review|changed/i);
  const venue=f(),section=venue.sections[0],before=structuredClone(section),prior={...before,notices:[...before.notices,parseNorrtaljeWarmPoolNotice(landing,article)]};
  let failures=0;
  await collectNorrtaljeWarmPoolNotice(venue,prior,"2027-01-01",async()=>landing.replace("<a href=","<a hidden href="),async(_,fn)=>{await assert.rejects(fn);failures++;});
  assert.equal(failures,1);assert.deepEqual(section.notices,prior.notices);
  assert.deepEqual({...section,notices:before.notices},before);
  const other=f();other.sections[0].address="annat";let calls=0;
  await collectNorrtaljeWarmPoolNotice(other,prior,"2027-01-01",async()=>{calls++;return article;},run);
  assert.equal(calls,0);
});
