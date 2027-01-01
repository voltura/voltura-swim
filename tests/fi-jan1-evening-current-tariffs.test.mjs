import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const specs=[
  ["fi-padasjoen-uimahalli-jokihelmi","2026-12-31T17:19:32.400Z"],
  ["fi-naantalin-kylpyla","2026-12-31T16:46:10.422Z"],
  ["fi-rauha-sauna-lounge-pori","2026-12-31T15:45:32.500Z"],
];
for(const [id,checkedAt] of specs){
  const rules=finnishTicketTables.filter(r=>r.section===id),prior=rules[0],item=rules.at(-1),at=item.currentProof?.checkedAt??item.checkedAt;
  const before=new Date(Date.parse(at)-1).toISOString();
  function fixture(){
    const other={url:"https://example.test/other",checkedAt,title:"Independent service",prices:["1 €"],terms:[]};
    const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
      hours:[{notes:["Separate hours remain unchanged"]}],admission:[...prior.updated.map(row=>({...structuredClone(row),checkedAt,url:item.url})),other]};
    const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
    return {s,f,c:{market:"fi",facilities:[f]},other};
  }
  test(id+" renews only exact owned stale tariff on or after independent observation",()=>{
    const{s,f,c,other}=fixture(),hours=structuredClone(s.hours);
    assert.deepEqual(finnishTicketPages("fi",f,before,true).map(p=>p.item),[prior]);
    assert.equal(applyReviewedFinnishTickets(c,before),false);
    assert.deepEqual(finnishTicketPages("fi",f,at,true).map(p=>p.item),[item]);
    assert.equal(applyReviewedFinnishTickets(c,at),true);
    assert.deepEqual(s.admission,[...item.updated.map(r=>({...r,url:item.url,checkedAt:at})),other]);
    assert.deepEqual(s.hours,hours);
    assert.equal(applyReviewedFinnishTickets(c,at),false);
    if(id==="fi-rauha-sauna-lounge-pori") {
      assert.match(item.updated[0].prices.join(" "),/15,90 €.*17,90 €.*10-kortti 139 €.*25-kortti 319 €/);
      assert.equal(prior.retiredAt,at);
      assert.deepEqual(item.updated[0].terms,prior.updated[0].terms);
    }
  });
  test(id+" rejects different ownership, edited receipts and changed destination",()=>{
    const{s,f,c}=fixture();
    assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Different venue"}]},at,true).length,0);
    s.admission[0].prices.push("Different offer");
    assert.equal(applyReviewedFinnishTickets(c,at),false);
  });
  if(id==="fi-rauha-sauna-lounge-pori")test("Rauha live revised observation requires exact current article and rejects old edition",()=>{
    const{s}=fixture(),html="<title>Venue</title><main>"+item.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
    const revised={...item,digest:finnishTicketArticle(html,item.url).digest};
    const page={sectionId:id,url:item.url,item:revised};
    assert.throws(()=>applyFinnishTicketPage({sectionId:id,url:prior.url,item:prior},s,html,at));
    assert.throws(()=>applyFinnishTicketPage(page,s,html,before));
    assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("15,90 €","16,90 €"),at));
    assert.equal(applyFinnishTicketPage(page,s,html,at),true);
  });
}
