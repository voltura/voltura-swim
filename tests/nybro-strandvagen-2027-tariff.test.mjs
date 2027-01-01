import test from "node:test";
import assert from "node:assert/strict";
import sources from "../data/admission-sources.json" with {type:"json"};
import {admissionTableRows} from "../scripts/admission-pdf.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const id="strandvagens-varmvattenbassang";
const rule=sources[id].find(r=>r.validFrom==="2027-01-01");
const expected=["Förening – 386 kr","Privatperson eller företag – 516 kr","Kund från annan kommun – 643 kr"];
const cells=[
 ["Strandvägens varmvattenbassäng",67.92,788.16],["Förening",67.68,772.20],["386",548.16,772.08],
 ["Privatperson eller företag",67.68,756.96],["516",548.16,756.84],
 ["Kund från annan kommun",67.68,741.72],["643",548.16,741.60],
 ["Övrigt",67.92,724.32],["Personal, externt arbete",67.68,708.24],["271",548.16,693]
].map(([text,x,y])=>({text,x,y}));
test("Adopted Nybro 2027 private-hire rates use exact page six venue, label and amount columns",()=>{
 assert.ok(rule.title.includes("hela bassängen (kr per timme/tillfälle)"));
 assert.equal(rule.validTo,"2027-12-31");
 assert.deepEqual(admissionTableRows(cells,rule.pdfTable),expected);
 assert.throws(()=>admissionTableRows(cells.filter(c=>c.text!=="643"),rule.pdfTable),/ambiguous/iu);
 assert.throws(()=>admissionTableRows(cells.filter(c=>c.text!==rule.pdfTable.start),rule.pdfTable),/heading/iu);
 assert.throws(()=>admissionTableRows([...cells,{text:"999",x:548,y:772}],rule.pdfTable),/ambiguous/iu);
});
test("Future or expired Nybro tariff never publishes amounts; the municipal index is required",async()=>{
 const run=async(day,linked)=>{
   const section={id};const reads=[];
   await refreshAdmission([{id,name:"Strandvägens varmvattenbassäng",sections:[section]}],{[id]:[rule]},new Map(),async(url)=>{
     reads.push(url);assert.equal(url,rule.advertisedAt);
     return linked?'<main><a href="'+rule.url.split("#")[0]+'">Taxa 2027</a></main>':"<main>Current tariffs</main>";
   },async(_,work)=>work(),day+"T12:00:00Z",day);
   assert.deepEqual(reads,[rule.advertisedAt]);return section;
 };
 for(const day of ["2026-12-31","2028-01-01"])assert.deepEqual((await run(day,true)).admission[0].prices,[]);
 assert.equal((await run("2027-01-02",false)).admission,undefined);
});
test("Current municipal index and adopted 2027 PDF reproduce three scoped hire rates",{skip:!process.env.VOLTURA_LIVE_NYBRO},async()=>{
 const section={id};const failures=[];
 await refreshAdmission([{id,name:"Strandvägens varmvattenbassäng",sections:[section]}],{[id]:[rule]},new Map(),async(url,format)=>{
   if(format!=="bytes")return fetchNordicSource(url,{retries:0});
   const target=url.split("#")[0],response=await fetchSourceResponse(target,{signal:AbortSignal.timeout(16000),headers:{accept:"application/pdf"}});
   assert.equal(response.status,200);assert.equal(response.url,target);
   return readSourceResponse(response,"bytes");
 },async(_,work)=>{try{return await work()}catch(error){failures.push(error.message)}}, "2027-01-02T01:00:00Z","2027-01-02");
 assert.deepEqual(failures,[]);assert.deepEqual(section.admission[0].prices,expected);
 assert.equal(section.admission[0].scope,rule.heading);
});
