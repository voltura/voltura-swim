import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {admissionVisible} from "../src/model.ts";
import {finnishTicketDocumentReviews as docs} from "../scripts/fi-ticket-documents-reviewed.mjs";
import {finnishTicketDocuments, applyReviewedFinnishTicketDocuments,applyFinnishTicketDocument} from "../scripts/fi-ticket-documents.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const names=["fi-kuntolaakson-uimahalli","fi-lippumaen-uimahalli"];
const oldDigest="ffbfdb945a56e723363f0fff217e18ca6ad14f9dcfde56841f1087f7e7dd0e90";
const newDigest="dfe23e64b311cb1901c527756e4870b0114f444eba817797d6979e493893c8e8";
const ready="2027-01-02T04:17:59.111Z", prior="2027-01-02T04:17:59.110Z", now="2027-01-02T08:00:00Z";
const old=names.map(id=>docs.find(x=>x.section===id&&x.digest===oldDigest));
const next=names.map(id=>docs.find(x=>x.section===id&&x.digest===newDigest));
function catalogue(){
 const c={...seed,facilities:old.map(item=>{
   const f=structuredClone(seed.facilities.find(x=>x.id===item.section));f.operator=item.operator;
   const s=f.sections[0];s.address=item.address;
   s.admission=[{...item.offer,url:item.url,checkedAt:"2026-12-31T22:45:51.494Z"}];
   return f;
 })};delete c.cardThumbnails;return c;
}
test("Kuopio exact current listing successor restores only two previously reviewed owned admission rows",async()=>{
 const cat=catalogue(),before=structuredClone(cat);
 for(const [i,item] of old.entries()){
   assert.equal(item.retiredAt,ready);
   assert.equal(next[i].verifiedAt,ready);
   assert.equal(next[i].sha256,item.sha256);
   assert.deepEqual(next[i].offer,item.offer);
   assert.deepEqual(next[i].evidence,item.evidence);
   assert.equal(next[i].from,item.from);assert.equal(next[i].through,item.through);
   assert.deepEqual(finnishTicketDocuments("fi",cat.facilities[i],prior,true).map(x=>x.item.digest),[oldDigest]);
   assert.deepEqual(finnishTicketDocuments("fi",cat.facilities[i],ready,true).map(x=>x.item.digest),[newDigest]);
   assert.equal(admissionVisible(cat.facilities[i].sections[0].admission[0],new Date(now)),false);
 }
 assert.equal(applyReviewedFinnishTicketDocuments(cat,prior),false);
 assert.deepEqual(cat,before);
 assert.equal(applyReviewedFinnishTicketDocuments(cat,now),true);
 assert.ok(isCatalogue(cat));
 const health=await collectionHealth(cat,new Date(now));
 for(const [i,item] of next.entries()){
   const s=cat.facilities[i].sections[0];
   assert.deepEqual(s.admission,[{...item.offer,url:item.url,checkedAt:item.checkedAt}]);
   assert.equal(admissionVisible(s.admission[0],new Date(now)),true);
   assert.ok(!health.queue.some(x=>x.section===item.section&&x.field==="admission"));
   s.admission=before.facilities[i].sections[0].admission;
 }
 assert.deepEqual(cat,before);
});
test("Kuopio new proof cannot replace independent receipt, wrong venue, changed PDF or unreviewed listing",()=>{
 const c=catalogue(),f=c.facilities[0],s=f.sections[0],p=finnishTicketDocuments("fi",f,now,true)[0];
 assert.throws(()=>applyFinnishTicketDocument(p,s,{html:"<main>unreviewed table</main>",bytes:new Uint8Array([0])},now),/document changed/);
 assert.throws(()=>applyFinnishTicketDocument(p,s,{html:"",bytes:new Uint8Array([0])},prior),/validity period/);
 s.admission[0].prices=["Independent updated rate"];
 const changed=structuredClone(c);
 assert.equal(finnishTicketDocuments("fi",f,now,true).length,0);
 applyReviewedFinnishTicketDocuments(c,now);
 assert.deepEqual(c.facilities[0],changed.facilities[0]);
 f.operator="Other owner";
 assert.equal(finnishTicketDocuments("fi",f,now,true).length,0);
});
