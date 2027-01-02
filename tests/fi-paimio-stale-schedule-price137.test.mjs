import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applyDecemberReview} from "../scripts/fi-december-review.mjs";
import {publicAdditions} from "../scripts/fi-public-additions.mjs";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-maauimalan-sauna-paimio",clock="2027-01-02T07:00:00Z";
const route=publicAdditions.find(x=>x.id===id),tariff=finnishTicketTables.find(x=>x.section===id&&x.from==="2027-01-01");
const old="Kertamaksu aikuinen 3 €, eläkeläiset/opiskelijat/työttömät 1,50 €, alle 15-vuotiaat 0 €. Pe–la vain vuokraus.",next="Pe–la vain vuokraus.";
// Synthetic exact parser assertions; no raw captured page stored.
const html=`<html><head><title>Maauimalan sauna - Paimio</title><link rel="canonical" href="${route.url}"></head><body><main>Kaupungin avoimet saunavuorot Maanantai klo 14.00-16.00 Tiistai klo 16.00-21.30 Keskiviikko klo 9.00-13.00 Torstai klo 16.00-21.30 Sunnuntai klo 9.00-13.00 ja klo 16.00-21.30 ke 23. 12. kaupungin avoin saunavuoro klo 9.00-13.00, ei järjestöjen vuoroja to 24.- la 26.12. sauna suljettu jouluna to 31.12.- la 2.1. sauna suljettu vuoden vaihteessa su 3.1. avoinna normaalisti, kaupungin avoin saunavuoro ma 4.1. alkaen auki vuorojen 2027 mukaisesti ke 6.1. avoinna normaalisti loppiaisena Perjantaisin ja lauantaisin sauna-, pukuhuone- ja takkahuonetiloja voi varata</main></body></html>`;
const parsed=(checkedAt)=>route.parse(html,{url:route.url,checkedAt},id);
test("current Paimio source no longer regenerates stale duplicate price; historical parser still exact",()=>{
 const prior=parsed("2026-12-30T10:00:00Z"),current=parsed("2027-01-02T03:15:22.142Z");
 assert.deepEqual(prior.hours[0].notes,[old]);assert.deepEqual(current.hours[0].notes,[next]);
 assert.deepEqual(current.hours[0].week,prior.hours[0].week);assert.deepEqual(current.exceptions,prior.exceptions);
 assert.ok(current.exceptions.some(e=>e.from==="2027-01-04"&&e.unconfirmed));assert.ok(current.exceptions.some(e=>e.from==="2027-01-05"&&e.unconfirmed));
 const prev={id,hours:prior.hours,exceptions:prior.exceptions,sources:{hours:prior.hours[0].source}};
 assert.ok(route.ownsPrevious(prev,current,new Date(clock)));
});
test("exact old Paimio retained note removed only with verified independent current tariff; no queue or proof change",async()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...seed,facilities:[f]};
 f.operator="";delete s.address;const p=parsed("2027-01-02T03:15:22.142Z");s.hours=p.hours;s.exceptions=p.exceptions;s.sources.hours=p.hours[0].source;
 s.admission=tariff.updated.map(x=>({...x,url:tariff.url,checkedAt:"2027-01-02T02:45:01.648Z"}));
 applyDecemberReview(cat,seed,clock);s.hours[0].notes=[old];const prior=structuredClone(s),q=(await collectionHealth(cat,new Date(clock))).queue;
 const variants=[()=>{s.admission[0].prices[0]="Other"},()=>{s.hours[0].source={url:"https://example.org/",checkedAt:s.sources.hours.checkedAt}},()=>{s.hours[0].notes=[old+" Independent instruction."]},()=>{s.hours[0].week[0][0].start=841}];
 for(const edit of variants){Object.assign(s,structuredClone(prior));edit();const notes=structuredClone(s.hours[0].notes);applyDecemberReview(cat,seed,clock);assert.deepEqual(s.hours[0].notes,notes);}
 Object.assign(s,structuredClone(prior));assert.ok(applyDecemberReview(cat,seed,clock));assert.deepEqual(s.hours[0].notes,[next]);const expected=structuredClone(prior);expected.hours[0].notes=[next];assert.deepEqual(s,expected);assert.deepEqual((await collectionHealth(cat,new Date(clock))).queue,q);
});
