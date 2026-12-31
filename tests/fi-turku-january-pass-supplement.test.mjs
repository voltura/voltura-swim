import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const ids=["fi-petreliuksen-uimahalli","fi-impivaaran-uimahalli","fi-kupittaan-uimala","fi-samppalinnan-maauimala"];
const source="https://www.turku.fi/liikunta/liikuntarannekkeet-ja-kausituotteet/liikuntaranneke";
const primary="https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto";
const at="2027-02-01T10:00:00Z";
const apply=(item,s,now=at)=>applyFinnishTicketPage({url:item.url,sectionId:item.section,item:{...item,verify:()=>true}},s,"",now);
test("Turku city pass is a separate January product only after the exact new primary ticket is installed",()=>{
 const items=ids.map(id=>finnishTicketTables.find(x=>x.section===id&&x.url===source));
 assert.equal(new Set(items.map(x=>x.digest)).size,1);
 for(const i of items){
  const p=finnishTicketTables.find(x=>x.section===i.section&&x.url===primary&&x.from);
  const s={id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
   admission:p.offers.map(x=>({...structuredClone(x),url:p.previousUrl??p.url,checkedAt:"2026-12-30T00:00:00Z"}))};
  const f={id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,sections:[s]};
  assert.deepEqual(i.supplementalAdmission.offers,p.updated);
  assert.equal(finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).some(x=>x.item===i),false);
  if(i.section==="fi-impivaaran-uimahalli")assert.equal(finnishTicketPages("fi",f,"2027-01-01T10:00:00Z",true).some(x=>x.item===i),false);
  assert.equal(apply(i,s),false); // never show new pass alongside a conflicting old tariff
  assert.equal(apply(p,s),true);
  const primaryAt=s.admission[0].checkedAt;
  assert.equal(apply(i,s,"2027-02-01T10:01:00Z"),true);
  assert.equal(s.admission.length,2);
  assert.equal(s.admission[0].checkedAt,primaryAt);
  assert.ok(s.admission[1].prices.includes("4 kk 86 € aikuiset / 43 € alennusryhmät"));
  assert.equal(apply(i,s,"2027-02-02T10:01:00Z"),true);
  assert.equal(s.admission.length,2);
  const altered=structuredClone(s);altered.admission[1].prices=["independent correction"];
  assert.equal(apply(i,altered,"2027-02-03T10:01:00Z"),false);
 }
});
