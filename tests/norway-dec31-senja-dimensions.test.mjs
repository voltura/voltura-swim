import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNordicPoolReview,nordicPoolReviews} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";

const ids=["no-senjahopen-svommehall","no-husoy-svommebasseng","no-vangsvik-svommebasseng","no-stonglandseidet-svommebasseng","no-gibostad-svommebasseng","no-medby-svommehall","no-fjordgard-svommebasseng"];
const checkedAt="2026-12-31T19:00:07.940Z",nextYear="2027-01-01T10:00:00.000Z";
const fixture=(id,catalogue=seed)=>{
  const f=catalogue.facilities.find(f=>f.id===id),s=f.sections[0],rule=nordicPoolReviews.get(id)[0];
  const page=nordicReviewedArticles("no",f,nextYear,true).find(p=>p.rules.includes(rule));
  assert.equal(rule.pdfPage,11);assert.ok(page.readDocument);assert.deepEqual(page.keys,["dimensions"]);
  return {f,s,rule,page};
};
function verify(s,before,rule,at){
  assert.deepEqual(s,{...before,pools:[{name:"Svømmebasseng",length:12.5}],
    sources:{...before.sources,poolMeasurements:{url:rule.url,checkedAt:at}}});
}
test("Seven currently identified Senja basins gain only the durable 12.5m dimension",()=>{
  const catalogue=structuredClone(seed);
  const links=new Set();
  for(const id of ids){
    const {f,s,rule,page}=fixture(id,catalogue),before=structuredClone(s);
    assert.deepEqual(s.pools,[]);assert.equal(s.sources.poolMeasurements,undefined);
    links.add(page.url);
    const entry={facility:structuredClone(f),section:structuredClone(s)};
    assert.equal(applyNordicPoolReview("no",f,s,entry,"2026-12-31T19:00:07.939Z"),false);
    assert.equal(applyNordicPoolReview("no",f,s,entry,nextYear),true);
    verify(s,before,rule,checkedAt);
    assert.equal(applyNordicPoolReview("no",f,s,entry,nextYear),false);
    const wrong=structuredClone(entry.facility);wrong.sections[0].address="Other street";
    assert.equal(applyNordicPoolReview("no",wrong,wrong.sections[0],{facility:wrong,section:wrong.sections[0]},nextYear),false);
    const conflicting=structuredClone(entry.facility);
    conflicting.sections[0].pools=[{name:"Svømmebasseng",length:17}];
    assert.equal(applyNordicPoolReview("no",conflicting,conflicting.sections[0],entry,nextYear),false);
    assert.equal(conflicting.sections[0].pools[0].length,17);
    const bytes=Buffer.from(rule.pools[0].proof),synthetic={...page,rules:[{...rule,digest:createHash("sha256").update(bytes).digest("hex")}]};
    const clone=structuredClone(before);
    assert.throws(()=>applyNordicReviewedArticle(synthetic,clone,Buffer.from("changed source"),nextYear),/Operator article changed/u);
    assert.deepEqual(clone,before);
    applyNordicReviewedArticle(synthetic,clone,bytes,nextYear);
    verify(clone,before,rule,nextYear);
  }
  assert.equal(links.size,1);validateMarketCatalogue("no",catalogue,true);
  assert.deepEqual(catalogue.facilities.find(f=>f.id==="no-finnsnes-folkebad").sections[0].pools,
    seed.facilities.find(f=>f.id==="no-finnsnes-folkebad").sections[0].pools);
});
test("Senja official plan names the seven existing basins in its 12.5m inventory",{
  skip:!process.env.VOLTURA_LIVE_NORWAY,
},async()=>{
  const {page,rule}=fixture(ids[0]);
  const bytes=await page.readDocument(page.url,fetch);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  const {text}=await extractText(bytes.slice(),{mergePages:false});
  assert.ok(text[rule.pdfPage-1].replace(/\s+/gu," ").includes(rule.pools[0].proof));
  for(const id of ids){
    const item=fixture(id),section=structuredClone(item.s);
    assert.ok(text[item.rule.pdfPage-1].replace(/\s+/gu," ").includes(item.rule.pools[0].proof));
    applyNordicReviewedArticle(item.page,section,bytes,checkedAt);
    verify(section,item.s,item.rule,checkedAt);
  }
});
