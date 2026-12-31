import assert from "node:assert/strict";
import { test } from "node:test";
import { hehkuTicket as item, hehkuPriceRequest } from "../scripts/fi-hehku-ticket.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const at="2026-12-31T15:25:00.000Z";
const proof=checkedAt=>({checkedAt,venue:"4fd10090ce5ab4ab0eaea7aff6c367874eac355aae5a5cedadedd6aee699dea5",public:"e83e42f38a0f4ef047db995e39b3905470d326d3be879811312023a36255d68d",series:"c71efde7a6e0071a0748c2e9aaf494f28d2ee68abfc2f5b5814db4e0dcd2154a"});
function venue(){
  const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
}

test("Hehku requires an actual fresh public and series price for the exact named venue",()=>{
  const f=venue(), s=f.sections[0], [page]=finnishTicketPages("fi",f,at,true);
  assert.equal(page.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  for(const key of ["venue","public","series","checkedAt"])assert.throws(()=>applyFinnishTicketPage(page,s,{...proof(at),[key]:"changed"},at));
  assert.equal(s.admission,undefined);assert.equal(applyFinnishTicketPage(page,s,proof(at),at),true);
  assert.deepEqual(s.admission.map(a=>a.prices),[["19,90 € / henkilö"],["10 yleistä saunavuoroa 169 € (16,90 €/kerta)"]]);
  assert.equal(applyFinnishTicketPage(page,s,proof(at),at),false);
  s.admission[0].prices=["Independent change"];
  const next="2026-12-31T16:00:00Z";assert.equal(applyFinnishTicketPage(page,s,proof(next),next),false);
  assert.deepEqual(s.admission[0].prices,["Independent change"]);
  f.name="Other sauna";assert.equal(finnishTicketPages("fi",f,at,true).length,0);
});

test("Hehku browser route is GET-only public content and same-origin assets, no cart or personal data",()=>{
  const api="https://bkbckyvegkysqwqwdnll.supabase.co/rest/v1/site_content?select=key%2Cfi%2Cen%2Csv";
  const request=(url, type,method="GET",redirect=false)=>({url:()=>url,method:()=>method,resourceType:()=>type,isNavigationRequest:()=>type==="document",redirectedFrom:()=>redirect});
  for(const [url,type] of [["https://bastusauna.fi/","document"], ["https://bastusauna.fi/assets/index-BziDBPhf.js","script"], [api,"fetch"]]) {
    assert.equal(hehkuPriceRequest(request(url,type)),true);
    assert.equal(hehkuPriceRequest(request(url,type,"POST")),false);
    assert.equal(hehkuPriceRequest(request(url,type,"GET",true)),false);
  }
  for(const [url,type] of [[api+"&other=1","fetch"],[api.replace("site_content","time_slots"),"fetch"],[api.replace("site_content","bookings"),"fetch"],[api.replace("select=key%2Cfi%2Cen%2Csv","select=*"),"fetch"],
    ["https://bastusauna.fi/__l5e/events.js","script"],["https://bastusauna.fi/?book=1","document"],["https://other.invalid/assets/item.js","script"]])assert.equal(hehkuPriceRequest(request(url,type)),false);
});

test("Hehku actual public source and rendered operator price cards", {skip:process.env.VOLTURA_LIVE_FI_HEHKU_PRICE!=="1"},async()=>{
  const now=new Date().toISOString(), f=venue(), [page]=finnishTicketPages("fi",f,now,true);
  const found=await item.read({url:item.url,html:await fetchNordicSource(item.url,{retries:0}),checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,fetchImpl:fetch});
  assert.equal(item.verify(found,now),true);assert.equal(applyFinnishTicketPage(page,f.sections[0],found,now),true);
});
