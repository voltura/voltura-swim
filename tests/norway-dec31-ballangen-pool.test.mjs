import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { extractText } from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";

const id="no-ballangen-svommehall",at="2026-12-31T15:08:43.000Z";
function fixture(){
  const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0];
  s.hours=[];
  s.closure={from:"2026-12-15",url:s.website,text:"Ballangen svømmehall er stengt inntil videre."};
  const rule=nordicPoolReviews.get(id)[0];
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  return {f,s,rule,page};
}
function verify(s,original,rule){
  assert.deepEqual(s.pools,[{name:"Svømmebasseng",kind:"lap",length:25,width:8.5}]);
  assert.equal(s.sources.poolMeasurements.url,rule.url);
  for(const key of ["closure","hours","amenities","exceptions","admission","visit"])assert.deepEqual(s[key],original[key]);
}
test("Ballangen completed basin dimensions do not reopen the closed public programme",()=>{
  const {f,s,rule,page}=fixture(),original=structuredClone(s);
  assert.ok(page.readDocument);assert.deepEqual(page.keys,["dimensions"]);
  const bytes=Buffer.from(rule.pools[0].proof),synthetic={...page,rules:[{...rule,digest:createHash("sha256").update(bytes).digest("hex")}]};
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,Buffer.from("Other basin"),at),/Operator article changed/u);
  assert.deepEqual(s,original);
  applyNordicReviewedArticle(synthetic,s,bytes,at);
  verify(s,original,rule);
  const wrong=structuredClone(f);wrong.sections[0].address="Other facility";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
});
test("Ballangen official document page contains the reviewed built-basin row",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const {s,rule,page}=fixture(),original=structuredClone(s);
  const bytes=await page.readDocument(page.url,fetch);
  const {text}=await extractText(bytes.slice(),{mergePages:false});
  assert.ok(text[rule.pdfPage-1].replace(/\s+/gu," ").includes(rule.pools[0].proof));
  applyNordicReviewedArticle(page,s,bytes,at);
  verify(s,original,rule);
});
