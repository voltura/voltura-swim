import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {getDocumentProxy} from "unpdf";
import {createHash} from "node:crypto";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {readNordicVisitorDocument} from "../scripts/nordic-visitor-document.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-krakstad-svommehall",at="2027-01-01T07:15:00Z",rule=nordicPoolReviews.get(id).find(r=>r.pdfPage===46),source={url:rule.url,checkedAt:rule.checkedAt};
test("Municipal existing Kråkstad pool is 12.5 by 8.5 nominal metres; no new temperature or operating claim",async()=>{
 const c=structuredClone(catalogue),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(route);
 assert.equal(recordNordicPoolReview(s,rule,source),true);
 assert.deepEqual(s.pools,[{name:"Svømmebasseng",kind:"teaching",length:12.5,width:8.5}]);
 assert.deepEqual(s.sources.poolMeasurements,source);assert.deepEqual(s.amenities,before.amenities);
 for(const key of ["hours","exceptions","notices","admission","visit","poolCount"])assert.deepEqual(s[key],before[key]);
 validateMarketCatalogue("no",c,true);
 assert.throws(()=>applyNordicReviewedArticle(route,structuredClone(before),new TextEncoder().encode("Kråkstad 12.5 x 8.5"),at));
 before.sources.poolMeasurements={url:"https://independent.invalid",checkedAt:at};before.pools=[{name:"Svømmebasseng",kind:"teaching",length:16}];
 assert.equal(recordNordicPoolReview(before,rule,source),false);assert.equal(before.pools[0].length,16);
 const wrong=structuredClone(f);wrong.sections[0].address="Another school";
 assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
 if(process.env.VOLTURA_LIVE_NORWAY){const bytes=await readNordicVisitorDocument(rule.url);assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  const doc=await getDocumentProxy(Uint8Array.from(bytes));try{const p=await doc.getPage(rule.pdfPage);const text=(await p.getTextContent()).items.map(x=>x.str).join(" ").replace(/\s+/gu," ");assert.ok(text.includes(rule.pools[0].proof));}finally{await doc.loadingTask.destroy();}}
});
