import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {hoursFor} from "../src/availability.ts";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {hollolaSpringProgramme,applyHollolaSpringProgramme} from "../scripts/fi-hollola-spring-programme.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const id="fi-hollolan-uimahalli",at="2027-01-01T10:00:00Z",url="https://hollola.fi/vapaa-aika/liikunta/uimahalli/";
const decision="https://hollola.cloudnc.fi/fi-FI/Viranhaltijat/Vapaaaikapaumlaumlllikkouml/Hollolan_uimahallin_poikkeusaukioloajat_(39914)";
const html=(title,url,body)=>`<html><head><title>${title}</title>${url?`<link rel="canonical" href="${url}">`:""}</head><body><main>${body}</main></body></html>`;
const page=html("Hollolan uimahalli - Hollola",url,"<h1>Hollolan uimahalli</h1><p>Uintiaika päättyy 30 minuuttia ennen sulkeutumista.</p><p>Lipunmyynti suljetaan 1 tunti ennen sulkeutumista.</p><p>pitkäperjantai 26.3. suljettu lankalauantai 27.3. klo 11-17 pääsiäispäivä su 28.3. klo 11-17 (klo 10-11 erityisryhmien uintivuoro)</p><p>kesätauko, uimahalli suljettu ma 14.6.- su 8.8.</p>");
const notice=html("Hollolan uimahallin poikkeusaukioloajat 3.12.2026 - 14.6.2027 | Hollola",null,"<h1>§ 37</h1><p>HOLDno-2026-516</p><p>Päätän vahvistaa Hollolan uimahallin poikkeusaukioloajat liitteen mukaisesti.</p>");
const proofs={main:winterDocument(page).digest,decision:winterDocument(notice).digest};
const source={url,checkedAt:at};
const initial=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const wrap=f=>({market:"fi",facilities:[f]});
const route=(date=at)=>hollolaSpringProgramme({id},new Date(date),proofs);

test("Hollola signed seasonal programme preserves swim and ticket cutoffs, special Easter group and summer closure",()=>{
 const f=initial(),s=f.sections[0],r=route();assert.ok(r.matches(f,s));
 const p=r.parse(page,source,id,notice);assert.ok(r.ownsPrevious(s,p,new Date(at)));
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 const [swim,closed,entry,closedEntry]=s.hours;
 for(const d of ["2027-03-26","2027-04-30","2027-05-01"]){assert.deepEqual(hoursFor(s,swim,d),[]);assert.deepEqual(hoursFor(s,entry,d),[]);}
 for(const d of ["2027-03-27","2027-03-28","2027-03-29","2027-05-06"]){assert.deepEqual(hoursFor(s,swim,d),[{start:660,end:990}]);assert.deepEqual(hoursFor(s,entry,d),[{start:660,end:960}]);}
 assert.ok(swim.notes.some(n=>n.includes("erityisryhmien")));
 assert.equal(hoursFor(s,swim,"2027-05-16"),null);assert.equal(hoursFor(s,entry,"2027-05-16"),null);
 assert.deepEqual(hoursFor(s,closed,"2027-06-14"),[]);assert.deepEqual(hoursFor(s,closedEntry,"2027-08-08"),[]);
 assert.ok(r.ownsPrevious(s,p,new Date(at)));
 assert.equal(s.sources.hoursSupplement.url,decision);
 assert.throws(()=>r.parse(page,{...source,checkedAt:"2027-08-09T08:00:00Z"},id,notice));
});
test("Hollola must have exact signed timetable and matching section; no competing update is replaced",()=>{
 const f=initial(),s=f.sections[0],r=route(),p=r.parse(page,source,id,notice);
 assert.throws(()=>r.parse(page.replace("14.6.- su 8.8.","14.6.- su 15.8."),source,id,notice));
 assert.throws(()=>r.parse(page,source,id,notice.replace("516","517")));
 s.hours[0].week[0][0].start+=60;
 assert.equal(r.ownsPrevious(s,p,new Date(at)),false);assert.equal(applyHollolaSpringProgramme(wrap(f),at),false);
});
test("Hollola reviewed annual publication once, leaves prices independent and routes actual collector",()=>{
 const f=initial(),s=f.sections[0],admission=structuredClone(s.admission);
 assert.equal(applyHollolaSpringProgramme(wrap(f),at),true);
 assert.deepEqual(s.admission,admission);assert.equal(s.sources.hours.checkedAt,"2027-01-01T07:46:00.000Z");
 assert.equal(applyHollolaSpringProgramme(wrap(f),at),false);
 assert.equal(applyHollolaSpringProgramme(wrap(initial()),"2027-01-02T10:00:00Z"),false);
 assert.equal(nordicRoute("fi",f,new Date(at),false).finnish.extraUrl,decision);
});
