import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nordicTicketReviews,recordNordicTicket,applyNordicTicketReview,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T14:17:00Z";
for(const id of ["dk-arden-svoemmehal","dk-sportspark-blaavandshuk"])test(id+" exact Jan 1 tariff review restores old owned receipts",async()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],[old,r]=nordicTicketReviews.get(id),entry={facility:f,section:s};
 s.admission=[structuredClone(r.previous),...(r.exactPreviousSet?r.previousAlternatives.map(x=>structuredClone(x)):[])];const before=structuredClone(s);
 assert.ok((await collectionHealth({...seed,facilities:[f]},new Date(at))).queue.some(q=>q.section===id&&q.field==="admission"));
 assert.equal(old.until,r.checkedAt);assert.ok(nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(r)));assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(old)));
 assert.equal(applyNordicTicketReview("dk",f,s,entry,at),true);assert.deepEqual(s.admission,[{url:r.url,checkedAt:r.checkedAt,...r.offer}]);
 for(const row of before.admission)assert.ok(isSupersededNordicTicket(s,row));
 before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
 assert.ok(!(await collectionHealth({...seed,facilities:[f]},new Date(at))).queue.some(q=>q.section===id&&q.field==="admission"));
 if(r.exactPreviousSet){assert.equal(r.until,"2027-04-30T22:00:00Z");assert.equal(r.digest,old.digest);assert.deepEqual(r.offer,old.offer);}
 else {assert.match(r.offer.scope,/2025/u);assert.notEqual(r.digest,old.digest);}
 s.admission=[structuredClone(r.previous),...(r.exactPreviousSet?r.previousAlternatives.map(x=>structuredClone(x)):[]),{url:"https://example.com/independent",checkedAt:at,title:"Independent",scope:"Other",prices:["88 kr."],terms:[]}];const mixed=structuredClone(s);
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt},true),false);assert.deepEqual(s,mixed);
});
