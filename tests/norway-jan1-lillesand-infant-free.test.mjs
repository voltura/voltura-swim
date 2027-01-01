import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-lillesand-svommehall",rule=nordicTicketReviews.get(id).find(r=>r.offer.title==="Publisert aldersregel – fri adgang 0–2 år"),at="2027-01-01T10:00:00Z";
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
test("Only infant free admission reuses the already-reviewed Lillesand shared generic article proof",()=>{
  const f=seed(),s=f.sections[0],before=structuredClone(s);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  assert.equal(page.readDocument,undefined);
  assert.ok(page.rules.some(r=>r.pools?.length===2&&r.digest===rule.digest));
  assert.ok(page.rules.some(r=>r.amenities?.sauna&&r.note.includes("Barn 0–2 år gratis")&&r.digest===rule.digest));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.admission[0].prices,["Barn 0–2 år gratis"]);
  assert.match(s.admission[0].terms.join(" "),/fra 3 til 15 år.*fra 16 år.*2026.*ikke bekreftet/);
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  s.address="Annet basseng";assert.ok(!isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Lillesand current partial structured infant fare preserves all other data",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
  assert.equal(s.admission,undefined);assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live Lillesand exact shared generic municipal proof remains identical",async()=>{
  const r=await fetch(rule.url,{redirect:"error",signal:AbortSignal.timeout(12000)});assert.equal(r.status,200);
  assert.equal(reviewedArticleFingerprint(await r.text(),rule.url).digest,rule.digest);
});
