import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketDocumentReviews as docs } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument, finnishTicketDocumentActivationAge } from "../scripts/fi-ticket-documents.mjs";
import { finnishAdmissionRecoveryGroups } from "../scripts/fi-admission-recovery.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const [old,next]=docs.filter(x=>x.section==="fi-jarvenpaan-uimahalli");
const at="2026-12-31T22:00:00.000Z", before="2026-12-31T21:59:59Z";
function catalogue(){
 const f=structuredClone(seed.facilities.find(x=>x.id===next.section));
 f.sections[0].admission=[{url:old.url,checkedAt:"2026-12-12T04:54:00.000Z",...structuredClone(old.offer)}];
 const c={...seed,facilities:[f]};delete c.cardThumbnails;return c;
}
test("Approved 2027–28 Järvenpää tariff activates at local midnight without changing independent corrections",()=>{
 const c=catalogue(),f=c.facilities[0],s=f.sections[0];
 assert.equal(finnishTicketDocuments("fi",f,before,true).some(p=>p.item===next),false);
 assert.equal(finnishTicketDocuments("fi",f,at,true).some(p=>p.item===next),true);
 assert.ok(finnishTicketDocumentActivationAge(next,s,at)!==undefined);
 const group=finnishAdmissionRecoveryGroups(c,at).find(g=>g.url===next.url);
 assert.ok(group?.bundle&&group.effective);
 assert.equal(group.listing,next.listing);
 s.admission[0].terms.push("Owner correction");
 assert.equal(finnishTicketDocuments("fi",f,at,true).some(p=>p.item===next),false);
});
test("Live approved council document and exact link install 2027 tariff after simulated midnight, two public requests",{
 skip:process.env.VOLTURA_LIVE_FI_JARVENPAA!=="1",
},async()=>{
 const c=catalogue(),f=c.facilities[0],s=f.sections[0],p=finnishTicketDocuments("fi",f,at,true).find(p=>p.item===next),calls=[];
 const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
   fetchImpl:async(url,options)=>{assert.ok([next.url,next.listing].includes(String(url)));calls.push(String(url));return fetch(url,options);},
   canStartSource:()=>calls.length<2,report:()=>{}});
 assert.deepEqual(calls,[next.listing,next.url]);
 assert.deepEqual(after.facilities[0].sections[0].admission,[{...next.offer,url:next.url,checkedAt:at}]);
 const data=await p.readDocument(next.url,fetch);
 assert.throws(()=>applyFinnishTicketDocument(p,s,{...data,bytes:new Uint8Array([0])},at),/document changed/);
 assert.throws(()=>applyFinnishTicketDocument(p,s,{...data,html:data.html.replaceAll("Hyväksyttiin päätösehdotuksen mukaisesti.","Ei hyväksytty.")},at),/listing changed/);
 assert.throws(()=>applyFinnishTicketDocument(p,s,data,before),/validity period/);
});
