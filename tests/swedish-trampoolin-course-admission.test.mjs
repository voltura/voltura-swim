import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import { collectTrampoolinCourseAdmission } from "../scripts/trampoolin-course-admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const id="trampoolin-rosenlundsbadet",rule=rules[id].find(r=>r.format==="trampoolinCourse"),spec=rule.trampoolinFacility;
const roster=[[{facility_no:spec.number,facility_name:spec.name,facility_city:spec.city,facility_address1:spec.address}]];
const page='<link rel="canonical" href="'+rule.url+'"><h1>'+spec.heading.replace("&","&amp;")+'</h1><h4>Babysim 3-12 mån</h4><a href="https://trampoolin.on-courze.app/sv/schedule?facilities=38">Kurser</a>';
const row={facility:spec.name,facility_city:spec.city,group_no:210,group:"Babysim (3 mån - 1år) Storsthlm",course:"Babysimskola steg 1",course_no:1,
  age_min:{months:2},age_max:{years:2},course_age_min:null,course_age_max:null,group_current_cust_only:false,group_is_product:false,timetable:true,wait_only:false,
  prerequisites:[],group_header_no:null,course_start:"2027-01-17T23:00:00.000Z",course_end:"2027-03-14T23:00:00.000Z",first_timeslot_start:"2027-01-18T10:00:00.000Z",web_start:"2026-11-15T23:00:00.000Z",web_end:"2027-02-01T23:00:00.000Z",price:"2450.00"};
const read=(rows=[row],html=page,r=roster)=>async(url,format,options)=>{
  if(url===rule.url)return html;if(url.includes("facilities-map"))return r;
  assert.equal(format,"json"); assert.equal(options.body,JSON.stringify({database:"trampoolin",facilities:"38"}));
  return [rows,[],[{oc_show_all_identical_courses:"TRUE"}],[],{},[]];
};
test("Trampoolin current venue course price distinguishes two-parent variants and actual public ages",async()=>{
  const section={id};const variant={...row,course_no:2,course:"Babysimskola steg 1 med 2 föräldrar i vattnet",price:"2900.00"};
  await refreshAdmission([{name:id,sections:[section]}],{[id]:[rule]},new Map(),read([row,variant,{...row,course_no:3}, {...row,course_no:4,facility:"other",price:"100.00"}]),(_l,fn)=>fn(),"2026-12-31T13:31:00Z","2026-12-31");
  assert.deepEqual(section.admission[0].prices,["Babysimskola steg 1 med 2 föräldrar i vattnet – 2900 kr per kurs (annonserade kursstarter: 2027-01-18)","Babysimskola steg 1 – 2450 kr per kurs (annonserade kursstarter: 2027-01-18)"]);
  assert.match(section.admission[0].terms[0],/3–12 månader.*inte ordinarie badentré/);
  assert.deepEqual((await collectTrampoolinCourseAdmission(rule,read([row]),"2027-02-01")).prices,[]);
  assert.deepEqual((await collectTrampoolinCourseAdmission(rule,read([{...row,wait_only:true},{...row,course_no:2,group_current_cust_only:true}]),"2026-12-31")).prices,[]);
  await assert.rejects(collectTrampoolinCourseAdmission(rule,read([row],page.replace("Babysim 3-12 mån","Babysim 2-24 mån")),"2026-12-31"),/age or booking/);
  await assert.rejects(collectTrampoolinCourseAdmission(rule,read([row],page,[[{...roster[0][0],facility_address1:"Other"}]]),"2026-12-31"),/venue mismatch/);
});
test("same-URL Kungsholmstorg course and private rental remain independently collected and retained",async()=>{
  const id="trampoolin-kungsholmstorg",all=rules[id],rental=all[0],course=all.find(r=>r.format==="trampoolinCourse"),v=course.trampoolinFacility;
  assert.equal(rental.title,"Privat hyra av hela bassängen – 1 timme");
  assert.equal(rental.url,course.url);
  const rentalLine="Bokningen gäller upp till 10 personer om ni är fler så tillkommer 150 kronor per person. Vi rekommenderar max 12 personer. Bassängen är varm och härlig, efter simningen kan ni köpa toast, korv och festis i caféet. Att hyra bassängen kostar 1950 kr.";
  const html='<link rel="canonical" href="'+course.url+'"><main><h1>'+v.heading+'</h1><h4>Babysim 3-12 mån</h4><a href="https://trampoolin.on-courze.app/sv/schedule?facilities=120">Kurser</a><h2>Hyr hela bassängen!</h2><p>Kom och simma tillsammans med familj och vänner. Här har ni möjlighet att få hela bassängen för er själva. Ni får tillgång till bassängen under 1 timme, leksaker samt simmaterial finns på plats som får användas. '+rentalLine+'</p></main>';
  const publicRoster=[[{facility_no:v.number,facility_name:v.name,facility_city:v.city,facility_address1:v.address}]];
  const observe=async({body=html,courseFails=false,prior,stamp="2026-12-31T13:31:00Z",today="2026-12-31"}={})=>{
    const section={id};
    await refreshAdmission([{name:id,sections:[section]}],{[id]:all},new Map(prior?[[id,prior]]:[]),async(url)=>{
      if(url===course.url)return body;
      if(url.includes("facilities-map")){if(courseFails)throw Error("temporary course outage");return publicRoster;}
      if(url.includes("oncourse-schedule"))return [[{...row,facility:v.name,facility_city:v.city}],[],[{oc_show_all_identical_courses:"TRUE"}],[],{},[]];
      return "";
    },async(_l,fn)=>{try{return await fn()}catch{return undefined}},stamp,today);
    return section;
  };
  const initial=await observe();
  assert.deepEqual(initial.admission[0].prices,[rentalLine]);
  const initialCourse=initial.admission.find(x=>x.title===course.title);
  assert(initialCourse?.prices[0].includes("2450 kr per kurs"));
  const courseFailure=await observe({prior:initial,courseFails:true,stamp:"2026-12-31T14:00:00Z"});
  assert.deepEqual(courseFailure.admission[0].prices,[rentalLine]);
  assert.deepEqual(courseFailure.admission.find(x=>x.title===course.title).prices,[]);
  const rentalFailure=await observe({prior:initial,body:html.replace(rentalLine,"Not a rental price"),stamp:"2026-12-31T14:00:00Z"});
  assert.deepEqual(rentalFailure.admission[0],initial.admission[0]);
  assert.equal(rentalFailure.admission.find(x=>x.title===course.title).checkedAt,"2026-12-31T14:00:00Z");
  const expired=await observe({prior:initial,today:"2027-01-19",stamp:"2027-01-19T13:00:00Z"});
  assert.deepEqual(expired.admission[0].prices,[rentalLine]);
  assert.deepEqual(expired.admission.find(x=>x.title===course.title).prices,[]);
});
