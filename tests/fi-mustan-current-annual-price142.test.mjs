import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const at="2027-01-02T05:34:42.936Z";
for(const id of ["fi-mustan-sauna-raahe"]){
  const old=finnishTicketTables.find(r=>r.section===id),item=finnishTicketTables.find(r=>r.section===id&&r.checkedAt===at);
  const fixture=()=>{const s={id,name:item.name,address:item.address,website:item.website,environment:item.environment,
    hours:[{notes:["independent schedule"]}],admission:old.updated.map(r=>({...structuredClone(r),url:old.url,checkedAt:"2027-01-01T05:16:12.505Z"}))};
    const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};return {s,f,c:{market:"fi",facilities:[f]}};};
  test(id+" exact current tariff changes only previously owned prices",()=>{
    const{s,f,c}=fixture(),before=structuredClone(s),prior=new Date(Date.parse(at)-1).toISOString();
    assert.equal(finnishTicketPages("fi",f,prior,true).some(p=>p.item===item),false);
    assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));
    assert.equal(old.retiredAt,at);assert.equal(applyReviewedFinnishTickets(c,at),true);
    assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
    assert.ok(s.admission[0].prices.includes("Vuosilippu 220 €/vuosi"));
    assert.equal(s.admission[1].prices[0],"26 €/4 kk");
    assert.match(s.admission[0].terms[0],/Aiemmin 1.1.2027/);
    assert.ok(s.admission[2].scope.startsWith("Erillinen tilavuokra"));
    const changed=structuredClone(s);changed.admission=before.admission;assert.deepEqual(changed,before);
    assert.equal(applyReviewedFinnishTickets(c,at),false);
    const independent=fixture();independent.s.admission[0].prices[0]="Other independently verified amount";
    assert.equal(applyReviewedFinnishTickets(independent.c,at),false);
  });
  test(id+" current edition guards changed text and wrong venue",()=>{
    const{s,f}=fixture(),html="<title>Pool</title><main>"+item.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
    const page={sectionId:id,url:item.url,item:{...item,digest:finnishTicketArticle(html,item.url).digest}};
    assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("vuosilippu 220€","vuosilippu 221€"),at));
    assert.throws(()=>applyFinnishTicketPage(page,s,html,old.checkedAt));
    assert.equal(applyFinnishTicketPage(page,s,html,at),true);
    assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).some(p=>p.item===item),false);
  });
}
