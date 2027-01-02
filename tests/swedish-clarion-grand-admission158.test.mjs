import test from "node:test";
import assert from "node:assert/strict";
import {clarionGrandRule158,isClarionGrandRule158,collectClarionGrand158,verifyClarionGrand158} from "../scripts/swedish-clarion-grand-admission158.mjs";
const id="clarion-grand-ostersund-relax";
const en="https://www.strawberryhotels.com/spa/sweden/ostersund/relax-clarion-hotel-grand-ostersund/";
const html=(lang,attrs="")=>lang==="sv"?
 `<html><head><title>Relaxavdelning på Clarion Hotel Grand Östersund | Strawberry</title><link rel="canonical" href="${clarionGrandRule158.url}"></head><body><main><h1>Relax och bad på Clarion Hotel® Grand Östersund</h1><p ${attrs}>Alla hotellgäster har kostnadsfri tillgång till relaxen med pool och bastu. Luften är 26–27 grader.</p></main></body></html>`:
 `<html><head><title>Wellness area at Clarion Hotel Grand Östersund | Strawberry</title><link rel="canonical" href="${en}"></head><body><main><h1>Relax &amp; swim at Clarion Hotel® Grand Östersund</h1><p ${attrs}>All hotel guests are welcome to use the wellness area free of charge during their stay. A pool and sauna are available.</p></main></body></html>`;
test("both current named guest articles support only hotel-guest access, not free external admission or water temperature",async()=>{
 const fetch=async u=>html(u===en?"en":"sv");
 assert.ok(isClarionGrandRule158(id,id,clarionGrandRule158));
 assert.ok(!isClarionGrandRule158(id,"other",clarionGrandRule158));
 const result=await collectClarionGrand158(clarionGrandRule158,fetch,"2027-01-02");
 assert.equal(result.prices.length,1);assert.match(result.prices[0],/^Hotellgäster:/);
 assert.match(result.terms[0],/inte gratis inträde för externa/);
 assert.doesNotMatch(JSON.stringify(result),/26–27/);
 await assert.rejects(collectClarionGrand158(clarionGrandRule158,fetch,"2027-06-01"));
});
test("hidden, wrong identity, unrelated facility and altered guest scope fail closed",()=>{
 for(const lang of ["sv","en"]){
  assert.doesNotThrow(()=>verifyClarionGrand158(html(lang),lang));
  assert.throws(()=>verifyClarionGrand158(html(lang,"hidden"),lang));
  assert.throws(()=>verifyClarionGrand158(html(lang).replace("Östersund","Stockholm"),lang));
  assert.throws(()=>verifyClarionGrand158(html(lang).replace("pool","gym"),lang));
  assert.throws(()=>verifyClarionGrand158(html(lang).replace(lang==="sv"?"Alla hotellgäster":"All hotel guests","All guests"),lang));
 }
});
