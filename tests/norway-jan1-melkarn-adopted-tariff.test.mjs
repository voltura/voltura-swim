import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {melkarnTariffEvidence,readMelkarnTariff,melkarnTariffUrl} from "../scripts/norwegian-melkarn-tariff.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-melkarn-svommehall",rule=nordicTicketReviews.get(id).find(r=>r.url===melkarnTariffUrl);
const at="2027-01-01T02:45:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const decision="80755dd01fd6cc80d548b2897776ee27422fa8a3a9adde0504cd0df7332eabc8";
const article="4a0cbab9bf5e6eb089db8eecc50dbbbe428cf8381232d80961f089e5ea250580";
const evidence=(d=decision,a=article)=>melkarnTariffEvidence(rule.url,d,a);
test("The Melkarn freeze requires the actual final council decision AND exact independently published 2026 admission",()=>{
 assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
 assert.throws(()=>evidence("draft decision",article));
 assert.throws(()=>evidence(decision,"unrelated article"));
 assert.throws(()=>melkarnTariffEvidence("https://example.invalid",decision,article));
});
test("Melkarn ordinary admission is scoped and non-overwriting",()=>{
 const f=seed(),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
 assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T02:43:17.546Z",true).some(p=>p.rules.includes(rule)));
 assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
 const p=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.equal(p.readDocument,readMelkarnTariff);
 const before=structuredClone(s);applyNordicReviewedArticle(p,s,evidence(),at);
 assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
 before.admission=s.admission;assert.deepEqual(s,before);
 s.admission[0].url=rule.website;assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Melkarn missing ordinary admission gains the explicitly retained 2026 rate",()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
 assert.ok(!s.admission?.length);assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
 assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live final Melkarn resolution and exact public price page agree",async()=>{
 const observed=await readMelkarnTariff(rule.url);
 assert.equal(createHash("sha256").update(observed).digest("hex"),rule.digest);
 for(const proof of rule.proofs)assert.ok(observed.toString().includes(proof));
});
