import test from "node:test";
import assert from "node:assert/strict";
import {collectAndrumRetreatAdmission} from "../scripts/andrum-retreat-admission.mjs";
import {admissionTableRows} from "../scripts/admission-pdf.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const rule=rules["akersberg-andrum-spa"].find(r=>r.andrumRetreat?.kind==="Yoga"),spec=rule.andrumRetreat;
const program="https://akersberg.se/andrum/retreats/";
const book='<a href="https://online.bookvisit.com/extras">Boka din retreat här</a>';
const programme='<link rel="canonical" href="'+program+'"><div><div><div><h2>'+spec.programmeHeading+'</h2></div></div><p>'+spec.programmeDateLine+'</p></div>'+book;
const detail='<link rel="canonical" href="'+rule.url+'"><h2>'+spec.detailHeading+'</h2><p>'+spec.detailDateLine+'</p><p>'+spec.waterLine+'</p><p>En dagsretreat med yoga och spa innebär en söndag när du unnar dig att hitta stillhet och balans i ditt liv. Endast 1150kr</p><a href="https://online.bookvisit.com/extras">'+spec.bookingText+'</a>';
const read=(p=programme,d=detail)=>async u=>u===program?p:d;
test("Andrum confirmed named 2027 retreat programme and fee only, excludes elapsed event dates",async()=>{
 const out=await collectAndrumRetreatAdmission(rule,read(),"2027-03-01");
 assert.deepEqual(out.prices,["Yoga & spa – 1150 kr per retreat – 2027-03-21, 2027-04-18, 2027-05-23"]);
 assert.match(out.terms[1],/inte ordinarie dagspaentré/);
 assert.deepEqual((await collectAndrumRetreatAdmission(rule,read(),"2027-05-24")).prices,[]);
 await assert.rejects(collectAndrumRetreatAdmission(rule,read(programme.replace("2027","2026")),"2026-12-31"),/programme not verified/);
 await assert.rejects(collectAndrumRetreatAdmission(rule,read(programme,detail.replace(spec.waterLine,"No pool access")),"2026-12-31"),/detail missing/);
});
test("Hindåsgården PDF combines gym and water admission with exact three-hour suffix and local scope",()=>{
 const table=rules["hindasgarden-spa"][1].pdfTable;
 const cell=(text,y,x=29.28)=>({text,x,y});
 const items=[cell("Välkommen på gym och bad:",344),cell("Pris: 200 kronor för 3 timmar",309),cell("Kom i god tid före behandlingen. Meddela vid",277),cell("Pris: 400 kronor för 3 timmar",200)];
 assert.deepEqual(admissionTableRows(items,table),["Pris (gym och bad, 3 timmar) – 200 kr"]);
 assert.throws(()=>admissionTableRows(items.map(x=>({...x,text:x.text.replace("200 kronor för 3 timmar","200 kronor för 1 timme")})),table),/Incomplete inline/);
});
