import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import { collectMonaCourseAdmission } from "../scripts/mona-course-admission.mjs";
import sources from "../data/admission-sources.json" with {type:"json"};
const rule=sources["monas-gashaga-lidingo"][0], spec=rule.monaFacility;
const roster=[[{facility_no:28,facility_name:spec.name,facility_city:spec.city,facility_address1:spec.address}]];
const row={facility:spec.name,facility_city:spec.city,group_no:1,group:"Babysim steg 1",course:"Babysim steg 1 ",course_no:1,
  age_min:{months:3},age_max:{months:6},timetable:true,wait_only:false,group_is_product:false,group_current_cust_only:null,prerequisites:[],
  course_start:"2027-01-16T23:00:00.000Z",course_end:"2027-03-06T23:00:00.000Z",first_timeslot_start:"2027-01-17T09:00:00.000Z",
  web_start:"2026-11-15T23:00:00.000Z",web_end:"2027-03-06T23:00:00.000Z",price:"1999.00"};
const html='<link rel="canonical" href="'+rule.url+'"><h1>'+spec.heading+'</h1><a href="https://mona.on-courze.app/sv/schedule?facilities=28">Kurser</a>';
const read=(rows=[row],page=html,r=roster)=>async (url,format,options)=>{
  if(url===rule.url)return page;
  if(url.includes("facilities-map"))return r;
  assert.equal(format,"json"); assert.equal(options.body,JSON.stringify({database:"mona",facilities:"28"}));
  return [rows,[],[{}],[],{},[]];
};
test("Mona exact facility course fees are dated and not ordinary pool admission",async()=>{
  const section={id:"monas-gashaga-lidingo"};
  await refreshAdmission([{name:"Gåshaga",sections:[section]}],{[section.id]:[rule]},new Map(),read([row,{...row,course_no:2}]),(_label,fn)=>fn(),"2026-12-31T13:22:00Z","2026-12-31");
  assert.deepEqual(section.admission[0].prices,["Babysim steg 1 (3–6 månader) – 2027-01-17 – 2027-03-07 – 1999 kr per kurs"]);
  assert.match(section.admission[0].terms[0],/inte ordinarie badentré/);
  assert.deepEqual((await collectMonaCourseAdmission(rule,read([row,{...row,course_no:2,facility:"other",price:"100.00"}]),"2027-01-18")).prices,[]);
  assert.deepEqual((await collectMonaCourseAdmission(rule,read([{...row,wait_only:true},{...row,course_no:2,group_current_cust_only:true}]),"2026-12-31")).prices,[]);
  await assert.rejects(collectMonaCourseAdmission(rule,read([row],html.replace("<a href=","<a hidden href=")),"2026-12-31"),/course link/);
  await assert.rejects(collectMonaCourseAdmission(rule,read([row],html,[[{...roster[0][0],facility_address1:"Other"}]]),"2026-12-31"),/identity mismatch/);
  await assert.rejects(collectMonaCourseAdmission(rule,read([{...row,price:"foo"}]),"2026-12-31"),/course price/);
});
