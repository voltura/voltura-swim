import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { yrjonkatuPtvId,yrjonkatuPtvReviewed,yrjonkatuPtvUrl,yrjonkatuPtvRoute,yrjonkatuPtvProgramme } from "../scripts/fi-yrjonkatu-ptv-current-hours.mjs";
const oldUrl="https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall/opening-hours-and-contact-info";
const oldSource={url:oldUrl,checkedAt:"2026-12-31T21:15:45.955Z"};
const source={url:yrjonkatuPtvUrl,checkedAt:"2027-01-02T00:00:00Z"};
const now=new Date(source.checkedAt);
function fixture(){
 const f=structuredClone(catalogue.facilities.find(f=>f.id===yrjonkatuPtvId)),s=f.sections[0];
 s.sources={...s.sources,hours:oldSource};delete s.sources.hoursSupplement;delete s.sources.specialHours;
 s.holidays=[];delete s.closure;
 const p=yrjonkatuPtvProgramme(oldSource);
 s.hours=p.hours;s.hours[0].validFrom="2026-12-31";
 s.exceptions=[{from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[{start:390,end:900}]},...p.exceptions];
 return f;
}
const page="<html><head><title>Synthetic city service point</title></head><body><main><p>Synthetic reviewed programme</p></main></body></html>";
const pin=nordicPageFingerprint(page,yrjonkatuPtvUrl).digest;
test("Exact current city service point replaces only the reviewed first-floor programme",()=>{
 const f=fixture(),s=f.sections[0],r=yrjonkatuPtvRoute(f,now,pin),p=r.parse(page,source,r.id);
 assert.ok(r.matches(f,s));assert.ok(r.ownsPrevious(s,p,now));assert.deepEqual(p.hours[0].week.map(row=>row[0].start),[720,390,390,390,390,420,420]);
 assert.ok(p.hours[0].week.flat().every(slot=>slot.end===1200));
 assert.deepEqual(p.exceptions.map(e=>e.from),["2027-01-01","2027-01-05","2027-01-06"]);assert.deepEqual(p.exceptions[0].intervals,[]);
 assert.equal(p.hours[0].validFrom,"2027-01-01");assert.equal(p.hours[0].validTo,"2027-01-31");
 assert.match(p.hours[0].notes[0],/Toisen kerroksen erilliset vuorot/);
 s.hours=structuredClone(p.hours);s.exceptions=structuredClone(p.exceptions);s.sources.hours=source;
 assert.ok(r.ownsPrevious(s,p,now));
 s.hours[0].week[0][0].start=0;assert.equal(r.ownsPrevious(s,p,now),false);
});
test("Changed identity, source edition, independent calendar, and date all fail closed",()=>{
 const f=fixture(),s=f.sections[0],r=yrjonkatuPtvRoute(f,now,pin),p=r.parse(page,source,r.id);
 assert.throws(()=>r.parse(page.replace("Synthetic reviewed programme","Schedule changed"),source,r.id));
 assert.throws(()=>r.parse(page,{...source,url:oldUrl},r.id));
 assert.throws(()=>r.parse(page,{...source,checkedAt:"2027-01-01T21:00:00Z"},r.id));
 assert.throws(()=>r.parse(page,source,"fi-other"));
 assert.equal(yrjonkatuPtvRoute(f,new Date(Date.parse(yrjonkatuPtvReviewed)-1)),undefined);
 assert.equal(yrjonkatuPtvRoute(f,new Date("2027-02-01T00:00:00Z")),undefined);
 f.municipalityCode="123";assert.equal(r.matches(f,s),false);f.municipalityCode="091";
 s.reservationOnly=true;assert.equal(r.matches(f,s),false);s.reservationOnly=false;
 s.sources.hours={...oldSource,url:"https://example.test/independent"};assert.equal(r.ownsPrevious(s,p,now),false);
});
test("Production route selects separate official registry only after the actual source review",()=>{
 const f=fixture();assert.equal(nordicRoute("fi",f,now,false).finnish.url,yrjonkatuPtvUrl);
 assert.equal(nordicRoute("fi",f,new Date("2027-01-01T10:00:00Z"),false).finnish.url,oldUrl);
});
