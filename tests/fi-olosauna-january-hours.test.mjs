import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {hoursFor,availability} from "../src/availability.ts";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {olosaunaJanuaryHours,applyOlosaunaJanuaryHours} from "../scripts/fi-olosauna-january-hours.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const id="fi-olosauna",at="2027-01-01T10:00:00Z";
const url="https://www.olosauna.fi/uudet-aukioloajat-2/",supplement="https://www.olosauna.fi/en/christmas-warmth-and-ending-the-year-in-the-steam/";
const html=(title,url,date,body)=>`<html><head><title>${title}</title><link rel="canonical" href="${url}"><meta property="article:published_time" content="${date}"></head><body><main>${body}</main></body></html>`;
const page=html("Uudet aukioloajat - Olosauna",url,"2026-12-28T14:55:36+00:00","<h1>Uudet aukioloajat</h1><p>Uudet aukioloajat astuvat voimaan vuoden alusta: Ma: Suljettu Ti–to: klo 15–21 Pe: klo 14–22 La: klo 12–22 Su: klo 12–18</p>");
const english=html("Christmas warmth and ending the year in the steam - Olosauna",supplement,"2026-12-23T12:29:48+00:00","<h1>Christmas warmth and ending the year in the steam</h1><p>1 Jan: Olosauna is closed Our new opening hours take effect at the start of the year: Mon: Closed Tue–Thu: 3 pm–9 pm Fri: 2 pm–10 pm Sat: 12 noon–10 pm Sun: 12 noon–6 pm</p>");
const proofs={main:winterDocument(page).digest,extra:winterDocument(english).digest};
const source={url,checkedAt:at};
const initial=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const wrap=f=>({market:"fi",facilities:[f]});
const route=(date=at)=>olosaunaJanuaryHours({id},new Date(date),proofs);

test("Olosauna dated bilingual operational notice replaces stale weekday hours and confirms January 1 closure",()=>{
 const f=initial(),s=f.sections[0],r=route();assert.ok(r.matches(f,s));
 const p=r.parse(page,source,id,english);assert.ok(r.ownsPrevious(s,p,new Date(at)));
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04"),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-05"),[{start:900,end:1260,restricted:true,note:"Varaus vaaditaan"}]);
 assert.equal(hoursFor(s,s.hours[0],"2027-01-06"),null);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-08"),[{start:840,end:1320,restricted:true,note:"Varaus vaaditaan"}]);
 assert.equal(hoursFor(s,s.hours[1],"2027-01-05"),null);
 assert.equal(availability(f,new Date(at),true).kind,"closed");
 assert.ok(r.ownsPrevious(s,p,new Date(at)));
 assert.equal(s.reservationOnly,true);assert.equal(s.sources.hoursSupplement.url,supplement);
});
test("Olosauna refuses inconsistent translations, publication date changes and competing access sources",()=>{
 const r=route(),f=initial(),s=f.sections[0],p=r.parse(page,source,id,english);
 assert.throws(()=>r.parse(page,source,id,english.replace("Mon: Closed","Mon: Open")));
 assert.throws(()=>r.parse(page.replace("2026-12-28","2025-12-28"),source,id,english));
 const dateChanged=page.replace("2026-12-28","2025-12-28");
 assert.throws(()=>olosaunaJanuaryHours({id},new Date(at),{...proofs,main:winterDocument(dateChanged).digest}).parse(dateChanged,source,id,english));
 s.hours[0].week[0]=[];assert.equal(r.ownsPrevious(s,p,new Date(at)),false);
 assert.equal(applyOlosaunaJanuaryHours(wrap(f),at),false);
});
test("Olosauna publication is once-only, preserves admission and exact public booking identity",()=>{
 const f=initial(),s=f.sections[0],admission=structuredClone(s.admission);
 assert.equal(applyOlosaunaJanuaryHours(wrap(f),at),true);
 assert.deepEqual(s.admission,admission);assert.equal(s.sources.hours.checkedAt,"2027-01-01T07:50:00.000Z");
 assert.equal(applyOlosaunaJanuaryHours(wrap(f),at),false);
 assert.equal(applyOlosaunaJanuaryHours(wrap(initial()),"2027-01-02T10:00:00Z"),false);
 assert.equal(nordicRoute("fi",f,new Date(at),false).finnish.extraUrl,supplement);
});
