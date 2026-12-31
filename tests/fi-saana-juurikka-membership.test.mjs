import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
test("Saana monthly membership prices require live post-effective-date proof; preserve ordinary entry",()=>{
 const id="fi-kuopion-saana",rules=finnishTicketTables.filter(x=>x.section===id&&x.supplementalAdmission);
 assert.equal(rules.length,4);const item=rules[0];
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
 admission:item.supplementalAdmission.offers.map(x=>({...structuredClone(x),url:item.supplementalAdmission.url,checkedAt:"2026-12-31T01:16:55.526Z"}))};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 const before=structuredClone(s.admission[0]);const c={market:"fi",facilities:[f]};
 const pages=at=>finnishTicketPages("fi",f,at,true).filter(p=>p.item.supplementalAdmission);
 assert.equal(pages("2026-12-31T21:59:59Z").length,0);
 for(const [n,rule] of rules.entries()){
  const at=rule.from+"T10:00:00Z";
  assert.equal(applyReviewedFinnishTickets(c,at),false);
  const [p]=pages(at);assert.equal(p.item,rule);
  assert.equal(applyFinnishTicketPage({...p,item:{...rule,verify:()=>true}},s,"",at),true);
  assert.deepEqual(s.admission[0],before);assert.equal(s.admission.length,2);
  assert.ok(s.admission[1].prices[0].includes(["129","79","55","29"][n]));
  assert.ok(s.admission[1].terms[0].includes("myyty loppuun"));
  assert.ok(s.admission[1].prices.every(p=>!p.includes("Täysi")));
 }
 assert.equal(pages("2027-05-01T10:00:00Z").length,0);
});
test("Juurikkasaari membership is an independent weekly sauna product, not a cheaper single entrance",()=>{
 const id="fi-juurikkasaari-jyvaskyla",item=finnishTicketTables.find(x=>x.section===id&&x.supplementalAdmission);
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
 admission:item.supplementalAdmission.offers.map(x=>({...structuredClone(x),url:item.supplementalAdmission.url,checkedAt:"2026-12-31T12:16:10.212Z"}))};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 const before=structuredClone(s.admission[0]);const at="2026-12-31T14:00:00Z";
 const [p]=finnishTicketPages("fi",f,at,true).filter(p=>p.item===item);assert.ok(p);
 assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},s,"",at),true);
 assert.deepEqual(s.admission[0],before);
 assert.deepEqual(s.admission[1].prices,["125 €/henkilö / kausi"]);
 assert.ok(s.admission[1].terms[1].includes("yksi saunavuoro viikossa"));
 assert.equal(finnishTicketPages("fi",f,"2027-05-07T10:00:00Z",true).length,0);
});
