import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
function fixture(item,prior,url){
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
   admission:prior.map(x=>({...structuredClone(x),url,checkedAt:"2026-12-12T00:00:00Z"}))};
 return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
const apply=(p,s,at)=>applyFinnishTicketPage({...p,item:{...p.item,verify:()=>true}},s,"",at);
test("Elonkierto historic single event is replaced only by current independent private hire",()=>{
 const item=finnishTicketTables.find(x=>x.section==="fi-elonkierron-savusauna-jokioinen");
 const f=fixture(item,item.offers,item.previousUrl),s=f.sections[0],at="2026-12-31T14:00:00Z";
 const [p]=finnishTicketPages("fi",f,at,true);assert.ok(p);
 assert.equal(apply(p,s,at),true);
 assert.equal(s.admission.length,1);
 assert.ok(s.admission[0].prices.includes("350 € / varaus"));
 assert.ok(!s.admission[0].prices.includes("10 €/hlö"));
 assert.ok(s.admission[0].terms[1].includes("ei yleistä saunailtaa"));
});
test("Runni independently priced spa-only admission waits until reopening and preserves combined ticket",()=>{
 const id="fi-runnin-kylpyla",primary=finnishTicketTables.find(x=>x.section===id&&!x.supplementalAdmission),item=finnishTicketTables.find(x=>x.section===id&&x.supplementalAdmission);
 const f=fixture(primary,primary.offers,primary.url),s=f.sections[0],at="2027-01-14T10:00:00Z";
 assert.equal(finnishTicketPages("fi",f,"2027-01-13T10:00:00Z",true).length,0);
 const pp=finnishTicketPages("fi",f,at,true),p=pp.find(x=>x.item===primary),extra=pp.find(x=>x.item===item);
 assert.equal(apply(extra,s,at),false);
 assert.equal(apply(p,s,at),true);const before=structuredClone(s.admission[0]);
 assert.equal(apply(extra,s,at),true);
 assert.deepEqual(s.admission[0],before);assert.equal(s.admission.length,2);
 assert.deepEqual(s.admission[1].prices,["Aikuinen 10 € / henkilö","Lapset 4–12 v. 5 €"]);
});
