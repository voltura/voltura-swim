import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {winterCurrentTickets} from "../scripts/fi-zoolandia-santtio-current-tickets.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {admissionVisible} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-01T14:47:00Z";
for(const item of winterCurrentTickets){
function seed(){const c=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));c.facilities=c.facilities.filter(f=>f.id===item.section);const f=c.facilities[0],s=f.sections.find(s=>s.id===item.section);return {c,f,s};}
test(item.section+" exact current winter admission restores prior visibility and never alters other offers or hours",()=>{
 const {c,f,s}=seed(),before=structuredClone(s);
 assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));assert.equal(admissionVisible(s.admission[0],new Date(at)),false);
 applyReviewedFinnishTickets(c,"2027-01-01T14:19:00Z");assert.deepEqual(s.admission,before.admission);
 const other={title:"Independent product",prices:["42 €"],terms:[],checkedAt:"2026-12-31T12:00:00Z",url:"https://example.invalid/independent"};
 s.admission.push(other);
 applyReviewedFinnishTickets(c,at);assert.equal(s.admission[0].checkedAt,item.checkedAt);assert.equal(admissionVisible(s.admission[0],new Date(at)),true);
 assert.deepEqual(s.admission[0].prices,before.admission[0].prices);assert.deepEqual(s.admission[1],other);
 for(const key of ["hours","pools","amenities","exceptions","closure"])assert.deepEqual(s[key],before[key]);assert.ok(isCatalogue(c));
 assert.ok(!finnishTicketPages("fi",f,item.through+"T12:00:00Z",true).some(p=>p.item===item));
 const changed=seed();changed.s.admission[0].prices=["Unknown edited price"];const original=structuredClone(changed.s.admission);
 applyReviewedFinnishTickets(changed.c,at);assert.deepEqual(changed.s.admission,original);
 for(const mutation of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.address="Other address";},(f,s)=>{s.sources.facts.url="https://invalid.example";},f=>{f.operator="Other";}]){
  const other=seed();mutation(other.f,other.s);assert.ok(!finnishTicketPages("fi",other.f,at,true).some(p=>p.item===item));applyReviewedFinnishTickets(other.c,at);assert.equal(other.s.admission[0].checkedAt,before.admission[0].checkedAt);
 }
 const p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);assert.throws(()=>applyFinnishTicketPage(p,s,"<main><p>Another tariff</p></main>",at));
});
test(item.section+" current native winter article digest and exact rates",{skip:process.env.VOLTURA_LIVE_FI_WINTER103_TICKETS!=="1"},async()=>{
 const url=item.url,response=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});assert.equal(response.status,200);assert.equal(response.url,url);
 const html=await readSourceResponse(response,"html"),article=finnishTicketArticle(html,url);
 assert.equal(article.digest,item.digest);assert.ok(item.evidence.every(v=>article.text.includes(v)));
});
}
