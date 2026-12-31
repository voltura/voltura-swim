import assert from "node:assert/strict";
import {test} from "node:test";
import {puuharyhmaPresaleTickets as items,puuharyhmaProof} from "../scripts/fi-puuharyhma-presale.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T16:16:00Z", old="2026-12-12T00:00:00Z";
function venue(item){
  const admission=item.supplementalAdmission.offers.map(row=>({...structuredClone(row),checkedAt:old,url:item.supplementalAdmission.url}));
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[{
    id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,admission,
  }]};
}
test("Shared pre-sale routes retain each existing ordinary price and never statically renew",()=>{
  for(const item of items){
    const f=venue(item), s=f.sections[0], p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
    assert.ok(p);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
    assert.throws(()=>applyFinnishTicketPage(p,s,{},at));
    assert.equal(s.admission[0].checkedAt,old);
    assert.equal(finnishTicketPages("fi",f,"2027-08-01T00:00:00Z",true).some(p=>p.item===item),false);
  }
});
test("Actual public product catalogue names four parks and verifies price and effective sale dates",{
  skip:process.env.VOLTURA_LIVE_FI_PUUHARYHMA_PRICE!=="1",
},async()=>{
  const now=new Date().toISOString(), html=await fetchNordicSource(items[0].url,{retries:0});
  let product;
  const args={url:items[0].url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage:u=>fetchNordicSource(u,{retries:0}),
    fetchImpl:async(u,opts)=>{const r=await fetch(u,opts);product=await r.clone().text();return r;}};
  const proof=await items[0].read(args);
  for(const item of items){
    const f=venue(item),s=f.sections[0],p=finnishTicketPages("fi",f,now,true).find(p=>p.item===item);
    const previous=structuredClone(s.admission[0]);assert.equal(applyFinnishTicketPage(p,s,proof,now),true);
    assert.deepEqual(s.admission[0],previous);
    assert.deepEqual(s.admission.at(-1).prices,["Henkilökohtainen kesäkausikortti 145 €"]);
    s.admission.at(-1).prices=["Independent"];assert.equal(applyFinnishTicketPage(p,s,proof,now),false);
  }
  assert.equal(puuharyhmaProof(product.replaceAll("145000","146000"),now),false);
  assert.equal(puuharyhmaProof(product.replaceAll("Tropiclandiaan","Toisaalle"),now),false);
  assert.equal(puuharyhmaProof(product,"2026-12-25T00:00:00Z"),false);
});
