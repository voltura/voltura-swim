import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketDocumentReviews as docs } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTariffArticle,readFinnishTicketDocument } from "../scripts/fi-ticket-documents-proof.mjs";
import { finnishAdmissionRecoveryGroups,boundedDocumentActivationFetch } from "../scripts/fi-admission-recovery.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const next=docs.find(x=>x.section==="fi-imatran-uimahalli"&&x.from==="2027-01-01");
const at="2026-12-31T22:00:00.000Z",before="2026-12-31T21:59:59Z";
function catalogue(){
 const f=structuredClone(seed.facilities.find(x=>x.id===next.section));f.operator=next.operator;
 f.sections[0].address=next.address;
 f.sections[0].admission=[{url:next.formerUrl,checkedAt:"2026-12-12T03:35:00.000Z",title:"Uinnin kertaliput",prices:["Aikuiset 8,30 €","Lapset 6–12 vuotta 3,60 €","Eläkeläiset, opiskelijat, työttömät ja varusmiehet 6,70 €","Uinti + kuntosali aikuiset 14,45 € / alennusryhmät 11,40 €"],terms:["Hinnasto 2026.","Alle 12-vuotiaat maksutta aikuisen seurassa aikuisen ostaessa 8,30 € uimahallilipun (ei koske sarjakorttia tai työnantajaetuja).","Alennukseen oikeuttava kortti näytettävä kassalla."]}];
 const c={...seed,facilities:[f]};delete c.cardThumbnails;return c;
}
test("2027 Imatra exact archived ordinary price migrates only from local January 1; expired child discount not carried forward",()=>{
 const c=catalogue(),f=c.facilities[0],s=f.sections[0];
 assert.equal(finnishTicketDocuments("fi",f,before,true).some(p=>p.item===next),false);
 const g=finnishAdmissionRecoveryGroups(c,at).find(g=>g.url===next.url);
 assert.ok(g?.bundle&&g.effective);
 assert.ok(next.offer.terms.some(x=>x.includes("vuotta 2026")));
 assert.ok(!next.offer.prices.some(x=>x.includes("maksutta")));
 s.admission[0].prices=["Independent correction"];
 assert.equal(finnishTicketDocuments("fi",f,at,true).some(p=>p.item===next),false);
});
test("Live Imatra official council link and exact nonstandard PDF install only after simulated effective date, two GETs",{
 skip:process.env.VOLTURA_LIVE_FI_IMATRA!=="1",
},async()=>{
 const c=catalogue(),f=c.facilities[0],s=f.sections[0],p=finnishTicketDocuments("fi",f,at,true).find(p=>p.item===next),calls=[];
 const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
  fetchImpl:async(url,options)=>{assert.ok([next.listing,next.url].includes(String(url)));calls.push(String(url));return fetch(url,options);},
  canStartSource:()=>calls.length<2,report:()=>{}});
 assert.deepEqual(calls,[next.listing,next.url]);assert.deepEqual(after.facilities[0].sections[0].admission,[{...next.offer,url:next.url,checkedAt:at}]);
 const fetchImpl=boundedDocumentActivationFetch(fetch,next.url,next.listing,performance.now()+8000,()=>true),data=await p.readDocument(next.url,fetchImpl);
 assert.throws(()=>applyFinnishTicketDocument(p,s,{...data,bytes:new Uint8Array([0])},at),/document changed/);
 assert.throws(()=>finnishTariffArticle(data.html.replace("view/365982","view/365981"),next),/link changed/);
 assert.throws(()=>finnishTariffArticle(data.html,{...next,url:"https://example.org/download"}),/Unexpected Imatra/);
 assert.throws(()=>applyFinnishTicketDocument(p,s,data,before),/validity period/);
});
test("Special document transport refuses unrelated viewer mapping or wrong binary content type",async()=>{
 await assert.rejects(readFinnishTicketDocument({...next,documentViewer:"https://example.org/view"},next.url,async()=>new Response("<main>example</main>",{headers:{"content-type":"text/html"}})),/Unexpected/);
 let requests=0;
 const mock=async(url)=>{
  requests++;
  const r=new Response(String(url)===next.listing?"<html>listing</html>":"<html>not PDF</html>",{
   headers:{"content-type":"text/html","content-disposition":"attachment; filename=Maksut+ja+myyntitulot+1.1.2027.pdf"},
  });Object.defineProperty(r,"url",{value:String(url)});return r;
 };
 await assert.rejects(readFinnishTicketDocument(next,next.url,mock),/Unexpected Imatra tariff PDF representation/);
 assert.equal(requests,2);
});
