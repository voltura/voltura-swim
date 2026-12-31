import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyFinnishTicketPage, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
const ids=["fi-virkistysuimala-vesikko","fi-rantakylan-uimahalli"];
const now="2026-12-31T14:27:00Z";
test("Joensuu current hall prices retain exact separate single, swim series, gym+swim products",()=>{
  for(const id of ids){
    const original=finnishTicketTables.find(r=>r.section===id);
    assert.equal(original.updated.length,3);
    assert.deepEqual(original.updated.map(r=>r.scope),["Yleisöuinti","Yleisöuinti","Yhdistelmäliput"]);
    assert.ok(original.updated[0].prices.some(x=>x.includes("työtön")));
    assert.ok(original.updated[1].prices.some(x=>x.includes("ei työttömille")));
    assert.equal(original.updated[2].prices.some(x=>x.includes("12 kk")&&x.includes("ei työttömille")),id===ids[0]);
    assert.equal(original.from,undefined);
    const html="<title>Reviewed venue</title><main>"+original.evidence.map(x=>"<p>"+x+"</p>").join("")+"</main>";
    const item={...original,digest:finnishTicketArticle(html,original.url).digest};
    const old={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
      admission:item.offers.map(x=>({...structuredClone(x),url:item.url,checkedAt:"2026-12-31T03:00:00Z"}))};
    const facility={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[old]};
    assert.ok(finnishTicketPages("fi",facility,now,true).some(p=>p.item===original));
    const extra={title:"Independent booking",scope:"Private",prices:["100 €"],url:"https://example.com",checkedAt:"2026-12-31T12:00:00Z"};
    old.admission.push(extra);
    const page={item,sectionId:id,url:item.url};
    assert.throws(()=>applyFinnishTicketPage(page,old,html.replace("Sotaveteraanit","Kaikille"),now));
    assert.equal(applyFinnishTicketPage(page,old,html,now),true);
    assert.deepEqual(old.admission.slice(0,3).map(({url:_url,checkedAt:_checkedAt,...x})=>x),original.updated);
    assert.deepEqual(old.admission[3],extra);
    old.admission[0].prices[0]="Independent edited price";
    assert.equal(applyFinnishTicketPage(page,old,html,"2026-12-31T14:28:00Z"),false);
  }
});
