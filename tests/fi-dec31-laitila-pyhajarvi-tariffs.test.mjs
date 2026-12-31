import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
const ids=["fi-laitilan-uimahalli","fi-pyhajarven-uimahalli"];
const oldAt="2026-12-31T10:00:00Z";
const after="2027-01-01T04:00:00Z";
const unrelated={title:"Independent gym",prices:["30 €"],terms:[],url:"https://other.example/",checkedAt:oldAt};
function setup(item,rows=item.offers){
  const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:item.reservationOnly,admission:[...rows.map(row=>({...structuredClone(row),url:item.url,checkedAt:oldAt})),structuredClone(unrelated)]};
  const facility={id:item.facility??item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
  return {section,facility,catalogue:{market:"fi",facilities:[facility]}};
}
test("Laitila ordinary tariff stays unchanged and Pyhäjärvi adopts only currently published swim rates",()=>{
  for(const id of ids){
    const item=finnishTicketTables.find(x=>x.section===id),{section,catalogue}=setup(item,id.includes("laitila")?item.updated:item.offers);
    const original=structuredClone(section);
    assert.equal(applyReviewedFinnishTickets(catalogue,new Date(Date.parse(item.checkedAt)-1).toISOString()),false);
    assert.deepEqual(section,original);
    assert.equal(applyReviewedFinnishTickets(catalogue,item.checkedAt),true);
    assert.deepEqual(section.admission,[...item.updated.map(row=>({...row,url:item.url,checkedAt:item.checkedAt})),unrelated]);
    if(id.includes("laitila"))assert.deepEqual(section.admission[0].prices,original.admission[0].prices);
    else {
      assert.match(section.admission[0].prices[0],/6,00 €.*55,00 €.*220,00 €/u);
      assert.match(section.admission[0].prices[1],/3,00 €.*23,00 €.*100,00 €/u);
      assert.ok(section.admission[0].prices.includes("Perhelippu (2+2 tai 1+3) 12,00 €"));
      assert.ok(section.admission[0].prices.includes("Liikuntapalvelut kausimaksu 50,00 €"));
    }
    assert.equal(applyReviewedFinnishTickets(catalogue,after),false);
  }
});
test("prior ownership, exact destination and live source proof remain required",()=>{
  for(const id of ids){
    const item=finnishTicketTables.find(x=>x.section===id);
    for(const change of [s=>s.admission[0].prices[0]="Other amount",s=>s.admission[0].checkedAt=after,s=>s.address="Other address"]){
      const {section,catalogue}=setup(item);change(section);const before=structuredClone(section);
      assert.equal(applyReviewedFinnishTickets(catalogue,item.checkedAt),false);
      assert.deepEqual(section,before);
    }
    const {section,facility}=setup(item),[page]=finnishTicketPages("fi",facility,after,true).filter(p=>p.item===item);
    const before=structuredClone(section);
    // Deterministic reader unit case; authored actual source fingerprint
    // remains unchanged and is not recreated by this synthetic document.
    const html="<title>Uimahalli</title><main>"+item.evidence.join(" ")+"</main>";
    assert.throws(()=>applyFinnishTicketPage(page,section,html,after),/changed/u);
    assert.deepEqual(section,before);
    const synthetic={...page,item:{...item,digest:finnishTicketArticle(html,item.url).digest}};
    assert.throws(()=>applyFinnishTicketPage(synthetic,section,html.replace("<main>","<main>Vain jäsenille "),after),/changed/u);
    assert.deepEqual(section,before);
    assert.equal(applyFinnishTicketPage(synthetic,section,html,after),true);
    assert.deepEqual(section.admission,[...item.updated.map(row=>({...row,url:item.url,checkedAt:after})),unrelated]);
  }
});
