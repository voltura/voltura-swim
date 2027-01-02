import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandTicketReviews} from "../scripts/iceland-ticket-reviews.mjs";
import {applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
const id="is-myvatn-nature-baths",r=icelandTicketReviews.find(x=>x.sectionId===id&&x.checkedAt==="2027-01-02T13:51:10.933Z"),f=seed.facilities.find(f=>f.id===id),entry={facility:f,section:f.sections.find(s=>s.id===id)};
const before="2027-01-02T13:51:10.932Z",after="2027-01-02T13:51:10.933Z";
test("Earth Lagoon exact new advertised minima do not guarantee a transaction or replace independent tickets",()=>{const v=structuredClone(f),s=v.sections[0];s.admission=[structuredClone(r.previous)];const prior=structuredClone(s.admission);const p=t=>nordicReviewedArticles("is",v,t,true).find(x=>x.url===r.url);assert.equal(p(before).rules.length,1);assert.equal(p(before).rules[0].checkedAt,r.previous.checkedAt);assert.deepEqual(p(after).rules,[r]);assert.equal(applyNordicTicketReview("is",v,s,entry,before),false);assert.deepEqual(s.admission,prior);assert.equal(applyNordicTicketReview("is",v,s,entry,after),true);assert.deepEqual(s.admission,[{...r.offer,url:r.url,checkedAt:after}]);assert.match(s.admission[0].terms.join(" "),/ekki tryggt kaupverð/);assert.match(s.admission[0].terms.join(" "),/72.200/);
const alt=structuredClone(f),t=alt.sections[0];t.admission=[{...r.previous,terms:["Óháð verðskrá"]}];const old=structuredClone(t);assert.equal(applyNordicTicketReview("is",alt,t,entry,after),false);assert.deepEqual(t,old);});
