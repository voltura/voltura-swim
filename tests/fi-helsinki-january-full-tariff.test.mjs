import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const ids=["fi-itakeskuksen-uimahalli","fi-jakomaen-uimahalli","fi-pirkkolan-uimahalli","fi-kumpulan-maauimala","fi-uimastadion-maauimala"];
test("Five exact Helsinki 2027 pool tariffs share the renewed source, scoped products and January day gate",()=>{
 const chosen=ids.map(id=>finnishTicketTables.find(item=>item.section===id&&item.from==="2027-01-01"));
 assert.equal(new Set(chosen.map(item=>item.url)).size,1);
 assert.equal(new Set(chosen.map(item=>item.digest)).size,1);
 for(const item of chosen){
  const old=item.offers.map(x=>({...structuredClone(x),url:item.previousUrl,checkedAt:"2026-12-30T00:00:00Z"}));
  const unrelated={title:"Independent offer",prices:["10 €"],url:"https://example.com",checkedAt:"2026-12-30T00:00:00Z"};
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,admission:[...old,unrelated]};
  const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
  assert.equal(finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).some(x=>x.item===item),false);
  const at="2027-01-01T10:00:00Z";
  assert.equal(applyFinnishTicketPage({url:item.url,sectionId:item.section,item:{...item,verify:()=>true}},s,"",at),true);
  assert.equal(s.admission.length,3);
  assert.deepEqual(s.admission[2],unrelated);
  assert.ok(s.admission[0].prices.includes("10 käyntiä tai 30 päivää 52 € aikuiset / 26 € alennusryhmät"));
  assert.equal(s.admission[1].prices[0],"60 € / 6 kk (182 päivää)");
  if(item.environment==="outdoor")assert.ok(!s.admission[0].terms.some(x=>x.includes("68 vuotta täyttäneet")));
 }
});
