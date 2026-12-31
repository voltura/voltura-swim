import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {generallyBookable,hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {amazingSpaceProgramme} from "../scripts/danish-amazing-space-bookable.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const id="dk-amazing-space-angleterre",now=new Date("2026-12-31T15:38:00Z");
test("Amazing Space pool booking window requires treatment and does not guarantee slots",()=>{
 const c=structuredClone(seed),f=c.facilities.find(f=>f.id===id),s=f.sections[0],route=nordicRoute("dk",f,now,false).danish,source={url:route.url,checkedAt:now.toISOString()};
 assert.equal(route.id,id);assert.ok(route.matches(f,s));assert.equal(s.reservationOnly,true);
 const p=amazingSpaceProgramme(source);Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 assert.ok(route.matches(f,s));assert.ok(isCatalogue(c));
 assert.equal(hoursFor(s,s.hours[0],"2026-12-31","dk"),null);assert.equal(hoursFor(s,s.hours[0],"2027-01-01","dk"),null);
 for(const [date,expected] of [["2027-01-02",[480,1140]],["2027-01-04",[420,1260]]]){
  const [h]=hoursFor(s,s.hours[0],date,"dk");assert.ok(generallyBookable(h));assert.deepEqual([h.start,h.end],expected);assert.match(h.note,/booket behandling/);
 }
 assert.match(s.hours[0].notes.join(" "),/Børn under 16 år skal ledsages/);
 assert.equal(hoursFor(s,s.hours[0],"2027-02-01","dk"),null);
 s.hours[0].week[0][0].start++;assert.ok(!route.matches(f,s));
});
for(const id of ["dk-valhal-havbad","dk-bogense-soebad"])test(id+" free access is limited to the exact named facilities",()=>{
 const c=structuredClone(seed),s=c.facilities.find(f=>f.id===id).sections[0],r=nordicTicketReviews.get(id)[0];
 assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt},true));
 assert.equal(s.admission[0].prices.length,1);assert.match(s.admission[0].prices[0],/gratis/);
 if(id==="dk-valhal-havbad"){assert.match(s.admission[0].prices[0],/Udendørs/);assert.match(s.admission[0].terms[0],/medlemskab/);}
 else{assert.match(s.admission[0].prices[0],/adgangskode/);assert.match(s.admission[0].terms[0],/personlig kode/);}
 assert.ok(isCatalogue(c));
});
