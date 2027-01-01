import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stallorenCurrentTicket as item} from "../scripts/fi-stalloren-current-tickets.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {admissionVisible} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-01T14:17:00Z";
function seed(){const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));c.facilities=c.facilities.filter(f=>f.id===item.section);const f=c.facilities[0],s=f.sections.find(s=>s.id===item.section);return {c,f,s};}
test("Stallören exact current municipal three owned product rows restore visibility without altering independent access",()=>{
 const {c,f,s}=seed(),before=structuredClone(s);
 assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));assert.ok(s.admission.every(r=>!admissionVisible(r,new Date(at))));
 applyReviewedFinnishTickets(c,"2027-01-01T13:59:00Z");assert.deepEqual(s.admission,before.admission);
 const other={title:"Independent product",prices:["42 €"],terms:[],checkedAt:"2026-12-31T12:00:00Z",url:"https://example.invalid/independent"};
 s.admission.push(other);
 applyReviewedFinnishTickets(c,at);assert.deepEqual(s.admission.slice(0,3),before.admission.map(r=>({...r,checkedAt:item.checkedAt})));assert.ok(s.admission.slice(0,3).every(r=>admissionVisible(r,new Date(at))));
 assert.deepEqual(s.admission[3],other);
 for(const key of ["hours","pools","amenities","exceptions","closure"])assert.deepEqual(s[key],before[key]);assert.ok(isCatalogue(c));
 assert.ok(!finnishTicketPages("fi",f,"2027-04-30T12:00:00Z",true).some(p=>p.item===item));
 const changed=seed();changed.s.admission[1].prices=["Unknown edited price"];const original=structuredClone(changed.s.admission);
 applyReviewedFinnishTickets(changed.c,at);assert.deepEqual(changed.s.admission,original);
 for(const mutation of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},(f,s)=>{s.sources.facts.url="https://invalid.example";},f=>{f.operator="Other";}]){
  const other=seed();mutation(other.f,other.s);assert.ok(!finnishTicketPages("fi",other.f,at,true).some(p=>p.item===item));applyReviewedFinnishTickets(other.c,at);assert.equal(other.s.admission[0].checkedAt,before.admission[0].checkedAt);
 }
 const p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);assert.throws(()=>applyFinnishTicketPage(p,s,"<main><p>Another tariff</p></main>",at));
});
test("current native municipal Stallören source digest and exact rates",{skip:process.env.VOLTURA_LIVE_FI_STALLOREN_TICKET!=="1"},async()=>{
 const url=item.url,response=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});assert.equal(response.status,200);assert.equal(response.url,url);
 const html=await readSourceResponse(response,"html"),article=finnishTicketArticle(html,url);
 assert.equal(article.digest,item.digest);assert.ok(item.evidence.every(v=>article.text.includes(v)));
});
