import assert from "node:assert/strict";
import test from "node:test";
import { kraumaAndVokForRefresh } from "../scripts/krauma-vok-pool-hours.mjs";

const [krauma, vok] = kraumaAndVokForRefresh();
const source = ({ url }) => ({ url, checkedAt: "2026-12-11T12:00:00Z" });
const blocks = (...lines) => lines.map(line => "<p>" + line + "</p>").join("");
const kraumaHtml = blocks(
  "Krauma náttúrulaugar", "Mánudaga til sunnudaga kl. 12:00 - 20:00",
  "Mánudaga til fimmtudaga kl. 12:00 - 15:00 HÁTÍÐARDAGAR",
  "Aðfangadagur", "Opið frá kl. 12:00 til 16:00", "Jóladagur", "Lokað",
  "Gamlársdagur", "Opið frá kl. 12:00 til 16:00", "Nýársdagur", "Lokað",
);
const vokHtml = blocks(
  "Vök Baths Hours", "September 16th – June 14th :", "Every day from 12:00-22:00",
  "*Guests can stay in the pools until 15 minutes before the closing time of the baths.",
  "Vök Bistro Hours", "December 24th: 11:00-15:00", "December 24th: 10:00 – 15:00",
);
const faq = blocks("When is the last slot to enter? The last entrance is 45 minutes before closing. Guests must leave the pools 15 minutes before closing.");

test("Krauma publishes its bath timetable and scoped holiday closures with no inferred gate", () => {
  const { hours, exceptions } = krauma.parse(kraumaHtml, source(krauma));
  assert.equal(hours[0].facilityOnly, true);
  assert.deepEqual(hours[0].week[0], [{ start: 720, end: 1200 }]);
  assert.ok(hours[1].week.every(day => day === null));
  assert.deepEqual(exceptions.map(day => day.intervals), [[{ start: 720, end: 960 }], [], [{ start: 720, end: 960 }], []]);
  assert.throws(() => krauma.parse(kraumaHtml.replace("Gamlársdagur", "Annar í jólum"), source(krauma)), /section changed/);
});

test("Vök publishes ordinary water-out and withholds conflicting holidays and timed arrival", () => {
  const { hours, exceptions } = vok.parse(vokHtml, source(vok), vok.slug, faq);
  assert.equal(hours[0].facilityOnly, true);
  assert.deepEqual(hours[0].week[0], [{ start: 720, end: 1305 }]);
  assert.ok(hours[1].week.every(day => day === null));
  assert.equal(exceptions.length, 4);
  assert.ok(exceptions.every(day => day.unconfirmed && !day.intervals));
  assert.throws(() => vok.parse(vokHtml, source(vok), vok.slug, ""), /Missing captured/);
  assert.throws(() => vok.parse(vokHtml.replace("Vök Baths Hours", "Vök Bistro Hours"), source(vok), vok.slug, faq), /Missing Vök/);
});

import { readFileSync as read } from "node:fs";
import { applyVokCurrentHoliday, vokCurrentAt, retainVokPriorExceptions } from "../scripts/iceland-vok-current-holiday.mjs";
import { preserveVerifiedClosures } from "../scripts/nordic-reviewed-sections.mjs";
const currentSource={url:vok.url,checkedAt:vokCurrentAt};
const hiddenAll='data-auto="flex-section" data-hidden-on-desktop="true" data-hidden-on-mobile="true" data-hidden-on-tablet="true"';
const projectedVok=`<html><head><title>Vök</title><link rel="canonical" href="${vok.url}"></head><body><main class="dmContent"><div ${hiddenAll}><p>January 1st: 16:00 – 22:00</p></div><div data-auto="flex-section">${blocks("Vök Baths Hours","September 16th – June 14th:","Every day from 12:00 – 22:00*","*Guests can stay in the pools until 15 minutes before the closing time of the baths.","Holiday opening Hours","December 24th: 10:00 – 15:00","December 25th: 17:00 – 22:00","December 31st: 10:00 – 15:00","January 1st: 17:00 – 22:00","Vök Bistro Hours")}</div></main></body></html>`;
const jan1={from:"2027-01-01",to:"2027-01-01",unconfirmed:true};
test("Vök visible current New Year confirmation is exact date only and retains gate uncertainty",()=>{
 const parsed=vok.parse(projectedVok,currentSource,vok.slug,faq);
 assert.deepEqual(parsed.exceptions.filter(x=>x.from==="2027-01-01"),[{from:"2027-01-01",to:"2027-01-01",kind:"swim",intervals:[{start:1020,end:1305}],source:currentSource},{from:"2027-01-01",to:"2027-01-01",kind:"entry",unconfirmed:true,source:currentSource}]);
 assert.ok(parsed.exceptions.filter(x=>x.from.startsWith("2026")).every(x=>x.unconfirmed));
 assert.deepEqual(preserveVerifiedClosures(retainVokPriorExceptions({id:"is-vok-baths",exceptions:[jan1]},currentSource),parsed.exceptions,parsed.hours),parsed.exceptions);
 assert.throws(()=>vok.parse(projectedVok.replace("January 1st: 17:00","January 1st: 18:00"),currentSource,vok.slug,faq),/Missing captured/);
 assert.throws(()=>vok.parse(projectedVok.replace(hiddenAll,'data-auto="flex-section"'),currentSource,vok.slug,faq),/identity|hidden/);
});
test("Vök actual dated correction only replaces exact prior unknown, preserves unrelated decisions",()=>{
 const catalogue=JSON.parse(read(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
 const f=catalogue.facilities.find(x=>x.id==="is-vok-baths"),s=f.sections[0];
 const priorOther={from:"2026-12-31",to:"2026-12-31",unconfirmed:true};
 s.exceptions=[priorOther,jan1];s.sources.hours={url:vok.url,checkedAt:"2027-01-01T11:16:51.210Z"};
 assert.equal(applyVokCurrentHoliday("is",f,s,"2027-01-01T11:38:00Z"),false);
 assert.equal(applyVokCurrentHoliday("is",f,s,vokCurrentAt),true);
 assert.deepEqual(s.exceptions[0],priorOther);assert.equal(s.exceptions[1].intervals[0].start,1020);
 assert.equal(applyVokCurrentHoliday("is",f,s,vokCurrentAt),false);
 const other=structuredClone(s);other.exceptions=[{...jan1,kind:"swim",intervals:[],unconfirmed:false}];
 assert.equal(applyVokCurrentHoliday("is",f,other,vokCurrentAt),false);
});
