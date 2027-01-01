import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {hoursFor} from "../src/availability.ts";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
import {viiluHolidayRoute,viiluHolidayUrl,applyViiluHolidayProgramme} from "../scripts/fi-viilu-holiday-hours.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const id="fi-sataman-viilu-sauna-jyvaskyla",date="2027-01-01T10:00:00Z",url="https://satamanviilu.fi/saunaan/";
const html=(title,body)=>`<html><head><title>${title}</title></head><body><main>${body}</main></body></html>`;
const page=html("Saunaan - Satama Viilu",`<h1>Viilun saunat</h1><iframe src="${viiluHolidayUrl}"></iframe>`);
const info=html("Sauna-info - Satama Viilu","<h1>Sauna-info</h1>");
const booking=html("Sataman Viilu","<h1>Sataman Viilu</h1><p>KE–LA K18 koko päivän, anniskelu saunoilla</p><p>Uuden vuoden päivänä 1.1. saunat ovat avoinna klo 10–17.30</p><p>Loppiaisena 6.1. saunat auki klo 10–17.30</p>");
const review=saunaRenewals.find(r=>r.id===id);
const proof=winterDocument(booking).digest;
const base=saunaHours({...review,proof:saunaDocument(page).digest,supplement:{...review.supplement,proof:saunaDocument(info).digest}});
const source={url,checkedAt:"2027-01-01T06:45:23.974Z"};
function current(){const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],p=base.parse(page,source,id,info);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});return f;}
const route=(at=date)=>viiluHolidayRoute(base,new Date(at),proof);
const read=()=>({info,event:booking});
const wrap=f=>({market:"fi",facilities:[f]});

test("Viilu verified holiday hours retain age limits, rule out early morning and preserve unknown last entry",()=>{
 const f=current(),s=f.sections[0],r=route();assert.equal(saunaTimetableKey(s),"f3911b9136551a8b47119194c75e62085ea335500d8947bf4b833e443a4c3c50");
 const result=r.parse(page,{url,checkedAt:date},id,read());
 assert.ok(r.ownsPrevious(s,result,new Date(date)));
 Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:{url,checkedAt:date},hoursSupplement:result.hoursSupplement}});r.applyDetails(f,s,result);
 for(const day of ["2027-01-01","2027-01-06"]){assert.deepEqual(hoursFor(s,s.hours[0],day),[{start:600,end:1050,restricted:true,note:"Vain aikuisille"}]);
  assert.deepEqual(hoursFor(s,s.hours[1],day),[]);assert.equal(hoursFor(s,s.hours[2],day),null);}
 assert.ok(r.ownsPrevious(s,result,new Date(date)));
 const later="2027-01-07T08:00:00Z",renew=route(later),p=renew.parse(page,{url,checkedAt:later},id,{info});
 assert.ok(renew.ownsPrevious(s,p,new Date(later)));
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:{url,checkedAt:later},hoursSupplement:p.hoursSupplement}});renew.applyDetails(f,s,p);
 assert.equal(s.sources.hoursExceptions,undefined);
});
test("Viilu holiday source changed or independent event cannot override reviewed data",()=>{
 const f=current(),s=f.sections[0],r=route();assert.throws(()=>r.parse(page,{url,checkedAt:date},id,{info,event:booking.replace("10–17.30","9–17.30")}));
 assert.throws(()=>r.parse(page.replace(viiluHolidayUrl,"https://example.com/"),{url,checkedAt:date},id,read()));
 s.sources.hoursExceptions={url:"https://example.com/independent",checkedAt:date};
 const p=r.parse(page,{url,checkedAt:date},id,read());assert.equal(r.ownsPrevious(s,p,new Date(date)),false);
 assert.equal(applyViiluHolidayProgramme(wrap(f),date),false);
});
test("Viilu reviewed booking exception publication is narrow and does not restamp prices or ordinary hours",()=>{
 const f=current(),s=f.sections[0],before=structuredClone(s);
 assert.equal(applyViiluHolidayProgramme(wrap(f),date),true);
 assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.admission,before.admission);assert.deepEqual(s.sources.hours,before.sources.hours);
 assert.equal(s.sources.hoursExceptions.checkedAt,"2027-01-01T07:23:19.036Z");
 assert.equal(applyViiluHolidayProgramme(wrap(f),date),false);
 assert.equal(applyViiluHolidayProgramme(wrap(current()),"2027-01-02T10:00:00Z"),false);
 const actual=nordicRoute("fi",f,new Date(date),false);assert.equal(typeof actual.finnish.readPages,"function");
});
