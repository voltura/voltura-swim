import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {saloWinterTickets} from "../scripts/fi-salo-winter-tickets.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {admissionVisible} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-01T13:47:00Z";
function seed(item){const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));c.facilities=c.facilities.filter(f=>f.id===item.section);const f=c.facilities[0],s=f.sections.find(s=>s.id===item.section);return {c,f,s};}
test("four Salo standalone ordinary prices renew actual receipts without modifying Avantoralli tickets or hours",()=>{
 for(const item of saloWinterTickets){const {c,f,s}=seed(item),before=structuredClone(s);
  assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));assert.equal(admissionVisible(s.admission[0],new Date(at)),false);
  applyReviewedFinnishTickets(c,"2027-01-01T13:39:00Z");assert.deepEqual(s.admission,before.admission);
  applyReviewedFinnishTickets(c,at);assert.equal(s.admission[0].checkedAt,item.checkedAt);assert.equal(admissionVisible(s.admission[0],new Date(at)),true);
  assert.deepEqual(s.admission[1],before.admission[1]);assert.deepEqual(s.admission[0].prices,before.admission[0].prices);
  for(const key of ["hours","pools","amenities","exceptions","closure"])assert.deepEqual(s[key],before[key]);assert.ok(isCatalogue(c));
  assert.ok(!finnishTicketPages("fi",f,"2027-04-30T12:00:00Z",true).some(p=>p.item===item));
  const changed=seed(item),changedRow=changed.s.admission[0];changedRow.prices=["Unknown edited price"];const original=structuredClone(changed.s.admission);
  applyReviewedFinnishTickets(changed.c,at);assert.deepEqual(changed.s.admission,original);
  for(const mutation of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},(f,s)=>{s.sources.facts.url="https://invalid.example";},f=>{f.operator="Other";}]){
   const other=seed(item);mutation(other.f,other.s);assert.ok(!finnishTicketPages("fi",other.f,at,true).some(p=>p.item===item));applyReviewedFinnishTickets(other.c,at);assert.equal(other.s.admission[0].checkedAt,before.admission[0].checkedAt);
  }
  const p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);assert.throws(()=>applyFinnishTicketPage(p,s,"<main><p>Another tariff</p></main>",at));
 }
});
test("current native ordinary Salo article digest and all exact venue evidence",{skip:process.env.VOLTURA_LIVE_FI_SALO_TICKETS!=="1"},async()=>{
 const url=saloWinterTickets[0].url,response=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});assert.equal(response.status,200);assert.equal(response.url,url);
 const html=await readSourceResponse(response,"html"),article=finnishTicketArticle(html,url);
 for(const item of saloWinterTickets){assert.equal(article.digest,item.digest);assert.ok(item.evidence.every(v=>article.text.includes(v)));}
});
