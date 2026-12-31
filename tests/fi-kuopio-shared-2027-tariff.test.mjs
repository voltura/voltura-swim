import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketDocumentReviews as docs } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishAdmissionRecoveryGroups, boundedDocumentActivationFetch } from "../scripts/fi-admission-recovery.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const names=["fi-kuntolaakson-uimahalli","fi-lippumaen-uimahalli"],items=names.map(id=>docs.find(x=>x.section===id&&x.from==="2027-01-01"));
const at="2026-12-31T22:00:00.000Z",before="2026-12-31T21:59:59Z";
function catalogue(){
 const facilities=names.map(id=>structuredClone(seed.facilities.find(x=>x.id===id)));
 const first=facilities[0];first.operator="";first.sections[0].address=items[0].address;
 first.sections[0].admission=[{title:"Hinnasto",prices:["Uinti yli 18-vuotiaat 7 €, aleryhmät 5 €, alle 18-vuotiaat 4,50 €","Kuntosali ja uinti yli 18-vuotiaat 10 €, aleryhmät 7 €, alle 18-vuotiaat 6 €"],terms:["Alle 5-vuotiaat maksutta maksavan aikuisen seurassa.","Alle 10-vuotiaalla on oltava mukana yli 15-vuotias vastuuhenkilö."],url:items[0].formerUrl,checkedAt:"2026-12-30T09:23:21.412Z"}];
 const second=facilities[1];second.operator=items[1].operator;second.sections[0].address=items[1].address;
 second.sections[0].admission=[{title:"Hinnasto",prices:["Uinti aikuinen 7 €, aleryhmät 5 €, alle 18-vuotiaat 4,50 €","Kuntosali ja uinti 10 / 7 / 6 €"],terms:["Alle 5-vuotiaat maksutta maksavan aikuisen seurassa."],url:items[1].formerUrl,checkedAt:"2026-12-12T01:24:22.000Z"}];
 const c={...seed,facilities};delete c.cardThumbnails;return c;
}
test("Lippumäki and Kuntolaakso share one two-request effective bundle; each owns its separate archived price",()=>{
 const c=catalogue();
 assert.equal(finnishAdmissionRecoveryGroups(c,before).filter(g=>g.effective).length,0);
 const group=finnishAdmissionRecoveryGroups(c,at).find(g=>g.url===items[0].url);
 assert.ok(group?.bundle&&group.effective);assert.equal(group.entries.length,2);
 assert.equal(group.listing,items[0].listing);
 c.facilities[1].sections[0].admission[0].prices=["Independent correction"];
 assert.deepEqual(finnishAdmissionRecoveryGroups(c,at).find(g=>g.url===items[0].url).entries.map(e=>e.page.sectionId),[names[0]]);
});
test("Live joint Kuopio tariff: two exact downloads install distinct approved rate rows after effective local midnight",{
 skip:process.env.VOLTURA_LIVE_FI_KUOPIO_SHARED!=="1",
},async()=>{
 const c=catalogue(),calls=[];
 const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
  fetchImpl:async(url,options)=>{
    if(![items[0].listing,items[0].url].includes(String(url)))throw Error("Unrelated source excluded from this test");
    calls.push(String(url));return fetch(url,options);
  },report:()=>{}});
 assert.deepEqual(calls,[items[0].listing,items[0].url]);
 for(const [index,item] of items.entries())assert.deepEqual(after.facilities[index].sections[0].admission,[{...item.offer,url:item.url,checkedAt:at}]);
 const s=c.facilities[1].sections[0],p=finnishTicketDocuments("fi",c.facilities[1],at,true).find(p=>p.item===items[1]);
 const fetchImpl=boundedDocumentActivationFetch(fetch,items[1].url,items[1].listing,performance.now()+8000,()=>true);
 const data=await p.readDocument(items[1].url,fetchImpl);
 assert.throws(()=>applyFinnishTicketDocument(p,s,{...data,bytes:new Uint8Array([0])},at),/document changed/);
 assert.throws(()=>applyFinnishTicketDocument(p,s,data,before),/validity period/);
});
