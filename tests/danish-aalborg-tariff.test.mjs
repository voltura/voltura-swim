import assert from "node:assert/strict";
import test from "node:test";
import {aalborgTariffUrl,verifyAalborgBudgetLink} from "../scripts/danish-aalborg-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";

const label="Se budget 2027-2030 Bind 1 2,23 MB";
test("Aalborg budget PDF must remain linked publicly from adopted municipal budget",()=>{
 const markup='<main><a href="/media/4a1on1wk/budget-2027-30_bind-1.pdf">'+label+'</a></main>';
 assert.doesNotThrow(()=>verifyAalborgBudgetLink(markup));
 assert.throws(()=>verifyAalborgBudgetLink(markup.replace("2027-30","2026-29")));
 assert.throws(()=>verifyAalborgBudgetLink(markup.replace("<main>","<main hidden>")));
 assert.throws(()=>verifyAalborgBudgetLink(markup.replace("2027-2030 Bind 1","2027-2030 Bind 2")));
});
test("Nibe and Haraldslund approved dual-year tariffs are pinned and don't replace independent price",()=>{
 for(const id of ["dk-nibe-svoemmebad","dk-haraldslund-vand-og-kulturhus"]){
   const rule=nordicTicketReviews.get(id)[0],source={url:aalborgTariffUrl,checkedAt:rule.from??"2026-12-31T11:43:00Z"},s={id};
   if(rule.previous)s.admission=[structuredClone(rule.previous)];
   assert.equal(recordNordicTicket(s,rule,source,true),true);
   assert.ok(s.admission[0].scope.includes("2027"));
   assert.equal(recordNordicTicket(s,rule,{...source,checkedAt:"2027-12-31T23:00:00Z"},true),false);
   const independentlyPriced={id,admission:[{url:"https://example.org/",checkedAt:source.checkedAt,title:"Independent",prices:["100 kr."],terms:[]}]};
   assert.equal(recordNordicTicket(independentlyPriced,rule,source,true),false);
   const [name,operator,code,sectionName,address,environment]=rule.destination;
   const f={id,name,operator,municipalityCode:code,sections:[{id,name:sectionName,address,environment,website:rule.website}]};
   assert.equal(nordicReviewedArticles("dk",f,source.checkedAt,true).find(p=>p.url===aalborgTariffUrl).rules[0].pdfPage,rule.pdfPage);
 }
});
test("Gigantium 2027 renews only after local new year; conflicting late pension rate stays unresolved",()=>{
 const id="dk-gigantium-svoemmehal",[old,next]=nordicTicketReviews.get(id),section={id};
 assert.equal(recordNordicTicket(section,old,{url:old.url,checkedAt:"2026-12-31T11:43:00Z"},true),true);
 assert.equal(recordNordicTicket(section,next,{url:next.url,checkedAt:"2026-12-31T22:59:59Z"},true),false);
 assert.equal(recordNordicTicket(section,next,{url:next.url,checkedAt:"2026-12-31T23:00:00Z"},true),true);
 assert.match(section.admission[0].terms[0],/47 og 49 kr\./);
 assert.ok(!section.admission[0].prices.some(s=>s.includes("pensionist 49 kr.")));
 assert.equal(recordNordicTicket(section,old,{url:old.url,checkedAt:"2027-01-01T01:00:00Z"},true),false);
});
