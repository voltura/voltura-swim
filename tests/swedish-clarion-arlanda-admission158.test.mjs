import test from "node:test";
import assert from "node:assert/strict";
import {clarionArlandaRule158,isClarionArlandaRule158,collectClarionArlanda158,verifyClarionArlanda158} from "../scripts/swedish-clarion-arlanda-admission158.mjs";
const id="clarion-arlanda-takpool",en="https://www.strawberryhotels.com/spa/sweden/stockholm/relax-clarion-hotel-arlanda-airport/";
const html=(lang,attrs="")=>lang==="sv"?
 "<html><head><title>Pool och takterrass på Arlanda | Strawberry</title><link rel='canonical' href='"+clarionArlandaRule158.url+"'></head><body><main><h1>Takpool och relax – Clarion Hotel® Arlanda Airport Terminal</h1><p "+attrs+">Det ingår entré till gymmet, utomhuspoolen och relaxen för alla hotellgäster, men du kan även köpa ett träningskort för en dag, en månad eller ett år.</p></main></body></html>":
 "<html><head><title>Pool and roof terrace at Arlanda Airport | Strawberry</title><link rel='canonical' href='"+en+"'></head><body><main><h1>Rooftop pool – Clarion Hotel® Arlanda Airport Terminal</h1><p "+attrs+">Access to the gym, outdoor pool, and relaxation centre is included for all hotel guests; alternatively, one can purchase a fitness pass for a day, month, or year.</p></main></body></html>";
test("two exact current operator articles prove included hotel guest access; fitness pass terms not extrapolated to public free pool",async()=>{
 assert.ok(isClarionArlandaRule158(id,id,clarionArlandaRule158));
 assert.ok(!isClarionArlandaRule158(id,"other",clarionArlandaRule158));
 const result=await collectClarionArlanda158(clarionArlandaRule158,async u=>html(u===en?"en":"sv"),"2027-01-02");
 assert.match(result.prices[0],/^Hotellgäster:.*ingår i vistelsen$/u);
 assert.match(result.terms[0],/inte gratis inträde för externa/);
 assert.match(result.terms[1],/exakt pool-\/relaxtillgång för externa gäster/);
 assert.doesNotMatch(JSON.stringify(result),/195|kr\/person/);
 await assert.rejects(collectClarionArlanda158(clarionArlandaRule158,async()=>html("sv"),"2027-06-01"));
});
test("hidden proof, wrong pool, altered audience or changed property fail closed",()=>{
 for(const lang of ["sv","en"]){
  const h=html(lang);assert.doesNotThrow(()=>verifyClarionArlanda158(h,lang));
  assert.throws(()=>verifyClarionArlanda158(html(lang,"hidden"),lang));
  assert.throws(()=>verifyClarionArlanda158(h.replace("Airport Terminal","Wrong property"),lang));
  assert.throws(()=>verifyClarionArlanda158(h.replace(lang==="sv"?"utomhuspoolen":"outdoor pool","sauna"),lang));
  assert.throws(()=>verifyClarionArlanda158(h.replace(lang==="sv"?"alla hotellgäster":"all hotel guests","all visitors"),lang));
 }
});
