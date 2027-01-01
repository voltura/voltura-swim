import assert from "node:assert/strict";
import test from "node:test";
import { vihkosaariSwimTicket as item, vihkosaariDecision, vihkosaariIndex, vihkosaariNotice } from "../scripts/fi-vihkosaari-ticket.mjs";
import { applyFinnishTicketPage,applyReviewedFinnishTickets,finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
const at="2027-01-01T00:10:00.000Z", prior="2026-12-31T22:00:00Z";
const proof={at,decisionProof:"4ebb23dc4db13090b68bd56209bf094005427cdbc8f7c803e9b90c01079987ae",venueIndexProof:"c647abcef2dafae31b93c662209f6525bb98cff34c23b7443e7489c77025e245",feeIndexProof:"86d56a379b438460b039b8c601d63cb2f0c3910561b8bee76dbf1d6bff58bf29",noticeProof:"763d87560564cf5c9029ab3c0a16dc48c0e373d48b01d918663df9e8d4b76cc4"};
function destination(){
  const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,admission:item.offers.map(v=>({...structuredClone(v),url:item.previousUrl,checkedAt:prior}))};
  return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Vihkosaari only installs the adopted open-ended tariff with four-source ownership proof",()=>{
  const {section,facility}=destination(),old=structuredClone(section.admission);
  const page=finnishTicketPages("fi",facility,at,true).find(p=>p.item===item);
  assert.ok(page);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},at),false);
  for(const key of Object.keys(proof)){
    assert.throws(()=>applyFinnishTicketPage(page,section,{...proof,[key]:"changed"},at));
    assert.deepEqual(section.admission,old);
  }
  assert.equal(applyFinnishTicketPage(page,section,proof,at),true);
  assert.deepEqual(section.admission[0].prices,["Henkilö 30 €","Alennusryhmät 20 €","Perhe 60 €","Ryhmä enintään 5 henkilöä 75 €"]);
  assert.ok(section.admission[0].terms.some(t=>t.includes("Varmista ajantasainen")));
  assert.equal(applyFinnishTicketPage(page,section,proof,at),false);
  const d=destination();d.section.admission[0].prices.push("Independent edit");
  assert.equal(applyFinnishTicketPage(page,d.section,proof,at),false);
  facility.operator="Wrong";assert.equal(finnishTicketPages("fi",facility,at,true).length,0);
});
test("Vihkosaari rejects partial, superseding or unrelated tariff evidence",async()=>{
 const counterfeit="<title>Wrong source</title><main>Kausimaksu yhdeltä henkilöltä kulkutunnisteineen 30 €</main>";
 assert.equal(vihkosaariDecision(counterfeit),false);
 assert.equal(vihkosaariIndex(counterfeit,"https://ii.oncloudos.com/cgi/DREQUEST.PHP?new"),false);
 assert.equal(vihkosaariNotice(counterfeit),false);
 let calls=0;
 const ctx={url:item.url,html:counterfeit,checkedAt:at,ordinaryDownload:true,canStartSource:()=>true,readPage:async()=>{calls++;return counterfeit;}};
 await assert.rejects(item.read(ctx));assert.equal(calls,0);
});
