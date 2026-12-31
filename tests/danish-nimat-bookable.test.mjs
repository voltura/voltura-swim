import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {generallyBookable,hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {nimatProgramme} from "../scripts/danish-nimat-bookable.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const id="dk-nimat-spa",now=new Date("2026-12-31T15:32:00Z");
test("Ni’mat spa public booking windows are not walk-in access or guaranteed capacity",()=>{
 const c=structuredClone(seed),f=c.facilities.find(f=>f.id===id),s=f.sections[0],route=nordicRoute("dk",f,now,false).danish,source={url:route.url,checkedAt:now.toISOString()};
 assert.equal(route.id,id);assert.ok(route.matches(f,s));assert.equal(s.reservationOnly,true);
 const p=nimatProgramme(source);Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 assert.ok(route.matches(f,s));assert.ok(isCatalogue(c));
 for(const [date,expected] of [["2026-12-31",[600,1080]],["2027-01-01",[600,1080]],["2027-01-02",[600,1200]],["2027-01-04",[540,1260]]]){
  const [h]=hoursFor(s,s.hours[0],date,"dk");assert.ok(generallyBookable(h));assert.deepEqual([h.start,h.end],expected);assert.match(h.note,/ledighed er ikke bekræftet/);
 }
 assert.equal(hoursFor(s,s.hours[0],"2027-02-01","dk"),null);
 s.hours[0].week[0][0].start++;assert.ok(!route.matches(f,s));
});
test("Ni’mat only prices the Water Temple with another treatment or package",()=>{
 const c=structuredClone(seed),s=c.facilities.find(f=>f.id===id).sections[0],r=nordicTicketReviews.get(id)[0];
 assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt},true));
 assert.equal(s.admission[0].prices.length,6);assert.match(s.admission[0].prices[0],/tilkøb/);
 assert.match(s.admission[0].terms[0],/ikke købes som selvstændigt/);assert.ok(isCatalogue(c));
});
