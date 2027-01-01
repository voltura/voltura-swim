import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {getDocumentProxy} from "unpdf";
import {createHash} from "node:crypto";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {readNordicVisitorDocument} from "../scripts/nordic-visitor-document.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-montebello-bad-og-trim",at="2027-01-01T06:47:00Z",rule=nordicPoolReviews.get(id).find(r=>r.pdfPage===8),source={url:rule.url,checkedAt:rule.checkedAt};
test("Municipal existing-pool nominal 17×9 does not replace newer temperature or independent geometry",async()=>{
 const c=structuredClone(catalogue),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
 s.pools[0].temperatureApproximate=29;s.pools[0].temperatureSource={url:"https://www.svommeakademiet.no/praktisk-info/bassengene/",checkedAt:"2026-12-31T13:40:31.509Z"};
 const before=structuredClone(s),route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(route);
 assert.equal(recordNordicPoolReview(s,rule,source),true);
 assert.deepEqual(s.pools,[{...before.pools[0],length:17,width:9}]);assert.deepEqual(s.sources.poolMeasurements,source);assert.deepEqual(s.amenities,before.amenities);validateMarketCatalogue("no",c,true);
 assert.throws(()=>applyNordicReviewedArticle(route,structuredClone(before),new TextEncoder().encode("synthetic 17 × 9"),at));
 before.sources.poolMeasurements={url:"https://independent.invalid",checkedAt:at};before.pools[0].length=16;
 assert.equal(recordNordicPoolReview(before,rule,source),false);assert.equal(before.pools[0].length,16);
 if(process.env.VOLTURA_LIVE_NORWAY){const bytes=await readNordicVisitorDocument(rule.url);assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
   const doc=await getDocumentProxy(Uint8Array.from(bytes));try{const p=await doc.getPage(rule.pdfPage);const text=(await p.getTextContent()).items.map(x=>x.str).join(" ").replace(/\s+/gu," ");assert.ok(text.includes(rule.pools[0].proof));}finally{await doc.loadingTask.destroy();}}
});
