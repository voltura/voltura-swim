import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { finnishTicketDocumentReviews as docs } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { validFinnishOfferShape } from "../scripts/fi-admission-shape.mjs";
import { applyReviewedFinnishTicketDocuments, finnishTicketDocuments } from "../scripts/fi-ticket-documents.mjs";

test("all Finnish reviewed document current and archived offers carry the required display shape",()=>{
  for (const item of docs) {
    assert.ok(validFinnishOfferShape(item.offer),item.section);
    for(const key of ["formerOffer","previousOffer"])
      if(item[key]!==undefined)assert.ok(validFinnishOfferShape(item[key]),item.section+" "+key);
  }
});
test("malformed static document migration preserves the prior exact archived admission and reports the venue",()=>{
  const item=docs.find(item=>item.market==="fi"&&!item.from&&!item.through&&!item.decisions&&!item.separate&&item.formerUrl&&item.formerUrl!==item.url);
  assert.ok(item);
  const old={...structuredClone(item.offer),url:item.formerUrl,checkedAt:new Date(Date.parse(item.checkedAt)-86_400_000).toISOString()};
  const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:item.reservationOnly,admission:[structuredClone(old)]};
  const facility={id:item.facility??item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
  const catalogue={market:"fi",facilities:[facility]};
  const at=new Date(Math.max(Date.parse(item.checkedAt),Date.parse(item.verifiedAt??item.checkedAt))+60_000).toISOString();
  const priorDigest=item.formerDigest,terms=item.offer.terms,reports=[];
  try {
    item.formerDigest=createHash("sha256").update(JSON.stringify(old,Object.keys(old).sort())).digest("hex");
    delete item.offer.terms;
    assert.ok(finnishTicketDocuments("fi",facility,at,true).some(page=>page.item===item));
    assert.equal(applyReviewedFinnishTicketDocuments(catalogue,at,text=>reports.push(text)),false);
    assert.deepEqual(section.admission,[old]);
    assert.equal(reports.length,1);
    assert.ok(reports[0].includes(item.section)&&reports[0].includes("invalid admission shape"));
  }finally{item.offer.terms=terms;item.formerDigest=priorDigest;}
});
