import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {eknesTariff123 as r,isEknesTariff123} from "../scripts/norwegian-eknes-tariff123.mjs";
import {recordNordicTicket,applyNordicTicketReview,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now="2027-01-01T23:30:00Z",before="2027-01-01T21:36:24.735Z";
const get=c=>c.facilities.find(f=>f.id===r.sectionId);
test("Eknes current 2027 products not conflated with historical or independent admission",()=>{
 const f=structuredClone(get(seed)),s=f.sections[0];s.admission=[structuredClone(r.previous)];
 const e={facility:structuredClone(f),section:structuredClone(s)},old=structuredClone(s);
 assert.equal(applyNordicTicketReview("no",f,s,e,before),false);
 assert.equal(applyNordicTicketReview("no",f,s,e,now),true);
 assert.deepEqual(s.admission,[{url:r.url,checkedAt:r.checkedAt,...r.offer}]);
 assert.ok(isSupersededNordicTicket(s,r.previous));
 const after=structuredClone(s);after.admission=old.admission;assert.deepEqual(after,old);
 const independent=structuredClone(old);independent.admission[0].prices=["Voksen 999 kr"];
 assert.equal(recordNordicTicket(independent,r,{url:r.url,checkedAt:now},true),false);
 assert.equal(isEknesTariff123({...r,digest:"different"}),false);
 const page=nordicReviewedArticles("no",f,now,true).find(p=>p.url===r.url);
 assert.ok(page.rules.includes(r));assert.ok(page.rules.length>1);
 assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Different venue</title><p>999 kr</p>",now));
 // Synthetic visible article with only the new exact tariff digest:
 // the unrelated historical pool/visitor rules remain stale, not restamped.
 const html="<html><head><title>Synthetic Eknes test</title></head><body><main><h1>Test pool</h1><p>Current example product prices.</p></main></body></html>";
 const saved=r.digest;r.digest=reviewedArticleFingerprint(html,r.url).digest;
 try{
  const fresh=structuredClone(old);applyNordicReviewedArticle(page,fresh,html,now);
  assert.deepEqual(fresh.admission,[{url:r.url,checkedAt:now,...r.offer}]);
  fresh.admission=old.admission;assert.deepEqual(fresh,old);
 }finally{r.digest=saved;}
 validateMarketCatalogue("no",{...seed,facilities:[f],cardThumbnails:undefined});
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact stale Eknes admission restoration only",async()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
 applyReviewedSections(c,seed,before);applyReviewedSections(c,seed,before);
 const b=await collectionHealth(c,new Date(now)),old=structuredClone(c),f=get(c),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 assert.equal(applyNordicTicketReview("no",f,s,entry,now),true);
 get(old).sections[0].admission=[{url:r.url,checkedAt:r.checkedAt,...r.offer}];
 assert.deepEqual(c.facilities,old.facilities);
 const a=await collectionHealth(c,new Date(now)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
 assert.deepEqual([...bk].filter(k=>!ak.has(k)),[r.sectionId+"|admission"]);
 assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
 validateMarketCatalogue("no",c);
});
