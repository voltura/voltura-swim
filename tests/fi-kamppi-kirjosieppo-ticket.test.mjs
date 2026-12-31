import assert from "node:assert/strict";
import {test} from "node:test";
import {kirjosieppoTicket as item,kamppiCityUrl,kirjosieppoProductProof,kirjosieppoOperatorProof} from "../scripts/fi-kamppi-kirjosieppo-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T16:25:00Z";
function venue(){
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[{
    id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,admission:structuredClone(item.initialAdmission),
  }]};
}
test("Kamppi group not static general swimming price",()=>{
  const f=venue(), s=f.sections[0],p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
  assert.ok(p);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,{},at));
  assert.deepEqual(s.admission,item.initialAdmission);
  assert.equal(finnishTicketPages("fi",f,"2027-01-16T12:00:00Z",true).some(p=>p.item===item),false);
});
test("Actual current Kirjosieppo offer composes with existing city course in both orders",{
  skip:process.env.VOLTURA_LIVE_FI_KIRJOSIEPPO_PRICE!=="1",
},async()=>{
  const now=new Date().toISOString(),html=await fetchNordicSource(item.url,{retries:0});let operator;
  const proof=await item.read({url:item.url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage:async u=>{
    operator=await fetchNordicSource(u,{retries:0});return operator;
  }});
  const cityHtml=await fetchNordicSource(kamppiCityUrl,{retries:0});
  for(const first of [kamppiCityUrl,item.url]){
    const f=venue(),s=f.sections[0],pages=finnishTicketPages("fi",f,now,true);
    const city=pages.find(p=>p.url===kamppiCityUrl),privateGroup=pages.find(p=>p.item===item);
    const a=first===kamppiCityUrl?city:privateGroup,b=first===kamppiCityUrl?privateGroup:city;
    const source=p=>p.url===kamppiCityUrl?cityHtml:proof;
    assert.equal(applyFinnishTicketPage(a,s,source(a),now),true);
    const previous=structuredClone(s.admission[0]);
    assert.equal(applyFinnishTicketPage(b,s,source(b),now),true);
    assert.deepEqual(s.admission[0],previous);
    assert.equal(s.admission.length,2);
  }
  assert.equal(kirjosieppoProductProof(html.replaceAll("80.00","90.00")),false);
  assert.equal(kirjosieppoOperatorProof(operator.replaceAll("80€","90€")),false);
});
