import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import {collectMedleyCourseAdmission} from "../scripts/medley-course-admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const id="medley-ramdalens-sportcenter",rule=rules[id].find(r=>r.format==="medleyCourse"),spec=rule.medleyFacility,stamp="2026-12-31T13:40:00Z";
const page='<link rel="canonical" href="'+rule.url+'"><main><h1>Simskola för baby '+spec.title+'</h1><p>Babysimskola - steg 1Ålder: Från ca 3-11 månader, med läkt navel.Förkunskaper: Inga förkunskaper krävs</p><medley-product-search event-search-name="*babysimskola steg 1*" enable-event-search="true"></medley-product-search></main><script>const facility = '+JSON.stringify({key:spec.number,title:spec.title})+';</script>';
const name="Babysimskola steg 1, 8 ggr",unit={id:spec.number,name:spec.businessName};
const row={id:12,name,businessUnit:unit,eventProduct:{id:5,name},duration:{start:"2027-01-12T00:00:00",end:"2027-03-09T00:00:00"},
  bookingPeriod:{start:"2026-11-16T07:00:00Z",end:"2027-01-18T23:00:00Z"},slots:{leftToBook:1,totalBookable:10},price:{amount:165000,currency:"SEK"}};
const read=(rows=[row],html=page)=>async(u,format)=>{
  if(u===rule.url)return html;assert.equal(format,"json");assert(u.includes("businessUnitIds=8341"));
  return [[{id:5,name,businessUnit:unit,minAmount:165000,maxAmount:165000,events:rows}]];
};
test("Medley course prices use actual named event, minor currency units, booking dates, public listed capacity",async()=>{
 const section={id};const rows=[row,{...row,id:13},{...row,id:14,businessUnit:{...unit,id:999}},{...row,id:15,slots:{leftToBook:0,totalBookable:10}}];
 await refreshAdmission([{name:id,sections:[section]}],{[id]:[rule]},new Map(),read(rows),(_l,fn)=>fn(),stamp,"2026-12-31");
 assert.deepEqual(section.admission[0].prices,["Babysimskola steg 1, 8 ggr – 2027-01-12 – 2027-03-09 – 1650 kr per kurs"]);
 assert.match(section.admission[0].terms[0],/3–11 månader.*inte ordinarie badentré/);
 assert.deepEqual((await collectMedleyCourseAdmission(rule,read([row]),"2026-11-15T12:00:00Z","2026-11-15")).prices,[]);
 assert.deepEqual((await collectMedleyCourseAdmission(rule,read([row]),"2027-01-13T12:00:00Z","2027-01-13")).prices,[]);
 await assert.rejects(collectMedleyCourseAdmission(rule,read([{...row,price:{amount:165000,currency:"EUR"}}]),stamp,"2026-12-31"),/event price/);
 await assert.rejects(collectMedleyCourseAdmission(rule,read([row],page.replace('"key":8341','"key":1')),stamp,"2026-12-31"),/identity changed/);
 assert.equal(rules[id][0].title,"Priser och badentré");
});
