import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(x=>x.section==="fi-haimion-vapaasauna-uusikaupunki");
const oldAt="2026-12-30T09:37:10.589Z";
const after="2027-01-01T04:00:00Z";
const unrelated={title:"Independent offer",prices:["30 €"],terms:[],url:"https://other.example/",checkedAt:oldAt};
function setup(old=false){
  const row=old?item.seedOffers[0]:item.offers[0];
  const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:[{...structuredClone(row),url:old?item.previousUrl:item.url,checkedAt:oldAt},structuredClone(unrelated)]};
  const facility={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
  return {section,facility,catalogue:{market:"fi",facilities:[facility]}};
}
test("Haimio keeps Saturday entry and adds only reviewed 35 euro conditional season option",()=>{
  for(const old of [false,true]){
    const {section,catalogue}=setup(old),before=structuredClone(section);
    assert.equal(applyReviewedFinnishTickets(catalogue,new Date(Date.parse(item.checkedAt)-1).toISOString()),false);
    assert.deepEqual(section,before);
    assert.equal(applyReviewedFinnishTickets(catalogue,item.checkedAt),true);
    assert.deepEqual(section.admission,[{...item.updated[0],url:item.url,checkedAt:item.checkedAt},unrelated]);
    assert.deepEqual(section.admission[0].prices,["Kertamaksu 5 €","Kausimaksu 35 €"]);
    assert.ok(section.admission[0].terms.includes("Kausimaksu edellyttää vähintään yhden lämmityskerran."));
    assert.ok(section.admission[0].terms.includes("Saavu lauantain talviuintivuorolle viimeistään klo 17.30."));
    assert.equal(applyReviewedFinnishTickets(catalogue,after),false);
  }
});
test("Haimio exact prior and current article scope stay required",()=>{
  for(const change of [s=>s.admission[0].prices[0]="Other amount",s=>s.admission[0].checkedAt=after,s=>s.address="Other address"]){
    const {section,catalogue}=setup();change(section);const before=structuredClone(section);
    assert.equal(applyReviewedFinnishTickets(catalogue,item.checkedAt),false);
    assert.deepEqual(section,before);
  }
  const {section,facility}=setup(),[page]=finnishTicketPages("fi",facility,after,true).filter(p=>p.item===item);
  const before=structuredClone(section);
  const html="<title>Haimio</title><main>"+item.evidence.join(" ")+"</main>";
  assert.throws(()=>applyFinnishTicketPage(page,section,html,after),/changed/u);
  assert.deepEqual(section,before);
  const synthetic={...page,item:{...item,digest:finnishTicketArticle(html,item.url).digest}};
  assert.throws(()=>applyFinnishTicketPage(synthetic,section,html.replace("35 €/kausi","40 €/kausi"),after),/changed/u);
  assert.deepEqual(section,before);
  assert.equal(applyFinnishTicketPage(synthetic,section,html,after),true);
  assert.deepEqual(section.admission,[{...item.updated[0],url:item.url,checkedAt:after},unrelated]);
});
