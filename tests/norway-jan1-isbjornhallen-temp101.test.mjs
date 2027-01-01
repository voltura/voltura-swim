import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const id="no-isbjornhallen",at="2027-01-01T13:48:00Z";
const r=nordicPoolReviews.get(id).find(r=>r.pdfPage===1&&r.url.includes("IsbjOrnsvOmI.pdf"));
async function verify(c){
 const f=c.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id),o={facility:f,section:s};
 const prior=structuredClone(s),before=await collectionHealth(c,new Date(at));
 assert.deepEqual(s.pools.map(p=>p.name),["Stor-bassenget","Mellom-bassenget","Lillebassenget"]);
 assert.equal(s.pools[0].length,25);
 assert.equal(s.pools[0].temperature,undefined);
 assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)&&p.readDocument));
 assert.ok(applyNordicVisitorReview("no",f,s,o,at));
 prior.pools[0].temperatureApproximate=27;prior.pools[0].temperatureSource={url:r.url,checkedAt:r.checkedAt};
 assert.deepEqual(s,prior);
 assert.ok(before.queue.some(q=>q.section===id&&q.field==="temperature"));
 assert.ok(!(await collectionHealth(c,new Date(at))).queue.some(q=>q.section===id&&q.field==="temperature"));
 validateMarketCatalogue("no",c,true);
}
test("Isbjørnhallen exact dated approximate nominal main pool only",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual main pool temperature newly answered",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
