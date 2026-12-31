import assert from "node:assert/strict";
import {test} from "node:test";
import {finnishTicketDocumentReviews} from "../scripts/fi-ticket-documents-reviewed.mjs";
import {finnishTicketDocuments,applyFinnishTicketDocument,applyReviewedFinnishTicketDocuments} from "../scripts/fi-ticket-documents.mjs";
import {readFinnishTicketDocument} from "../scripts/fi-ticket-documents-proof.mjs";
const item=finnishTicketDocumentReviews.find(r=>r.section==="fi-lahdenperan-sauna-eurajoki");
const before="2026-12-31T21:59:59Z",at="2027-01-01T10:00:00Z";
function venue(){
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:[{url:item.formerUrl,checkedAt:"2026-12-12T05:24:00.000Z",title:"Hinnasto",prices:["Tilaussauna 31,65 €/h"],terms:["Yleisövuoron hintaa ei ole julkaistu kunnan sivulla — tarkista ylläpitäjältä."]}]};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Lahdenperä new private rental only applies from its approved effective date, never as public admission",()=>{
  const f=venue(), s=f.sections[0];
  assert.equal(finnishTicketDocuments("fi",f,before,true).length,0);
  assert.equal(applyReviewedFinnishTicketDocuments({market:"fi",facilities:[f]},at),false);
  const [p]=finnishTicketDocuments("fi",f,at,true);assert.equal(p.item,item);
  assert.match(item.offer.scope,/Tilaussauna/u);
  assert.throws(()=>applyFinnishTicketDocument(p,s,{bytes:new Uint8Array(),html:""},at));
  assert.deepEqual(s.admission[0].prices,["Tilaussauna 31,65 €/h"]);
  s.admission[0].prices=["Independent"];assert.equal(finnishTicketDocuments("fi",f,at,true).length,0);
});
test("Lahdenperä approved municipal decision and exact attached document support Jan 1 migration",{
  skip:process.env.VOLTURA_LIVE_FI_LAHDENPERA_PRICE!=="1",
},async()=>{
  const data=await readFinnishTicketDocument(item,item.url,fetch),f=venue(),s=f.sections[0],[p]=finnishTicketDocuments("fi",f,at,true);
  assert.equal(applyFinnishTicketDocument(p,s,data,at),true);
  assert.deepEqual(s.admission[0].prices,["Tilaussauna 32,90 €/h"]);
  const changed=structuredClone(data);changed.bytes[0]^=1;
  assert.throws(()=>applyFinnishTicketDocument(p,s,changed,at));
  assert.throws(()=>applyFinnishTicketDocument(p,s,{...data,html:data.html.replaceAll("Muutettu päätösehdotus hyväksyttiin.","Päätösehdotus hylättiin.")},at));
});
