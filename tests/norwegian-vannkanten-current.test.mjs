import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { load } from "cheerio";
import {vannkantenCurrentRoute,parseVannkantenCurrent} from "../scripts/norwegian-vannkanten-current.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import facility from "./fixtures/vannkanten-current-2026-12-31/facility.json" with {type:"json"};
const id=facility.id, source={url:"https://vestkantenopplevelser.no/apningstider",checkedAt:"2026-12-31T03:45:00Z"};
const html=read(new URL("./fixtures/vannkanten-current-2026-12-31/hours.html",import.meta.url),"utf8");
const later={...source,checkedAt:"2027-01-02T03:45:00Z"};
function roll(){
  const $=load(html);
  $("[data-oh-date-label]").text("Lørdag 2. jan.");
  $("[data-opening-hours-date-card][data-experience-slug=badeland] [data-oh-day-summary]").text("Åpen 10:00–18:00");
  return $;
}
test("Vannkanten verifies stable ordinary and holiday hours rather than pinning a rotating date badge",()=>{
  const result=parseVannkantenCurrent(html,source,id),prior=facility.sections[0];
  assert.deepEqual(result.hours[0].week,prior.hours[0].week);
  assert.deepEqual(result.exceptions,prior.exceptions);
  assert.deepEqual(parseVannkantenCurrent(roll().html(),later,id).hours[0].week,prior.hours[0].week);
  const open=roll();open("[data-opening-hours-card][data-experience-slug=badeland] [data-oh-status]").text("Åpen");
  assert.doesNotThrow(()=>parseVannkantenCurrent(open.html(),{...later,checkedAt:"2027-01-02T12:00:00Z"},id));
  assert.throws(()=>parseVannkantenCurrent(roll().html(),{...later,checkedAt:"2027-01-02T12:00:00Z"},id),/status badges changed/u);
  const newClosure=roll();newClosure("[data-opening-hours-date-card][data-experience-slug=badeland] [data-oh-day-summary]").text("Stengt");
  assert.throws(()=>parseVannkantenCurrent(newClosure.html(),later,id),/daily card or swim status changed/u);
  assert.throws(()=>parseVannkantenCurrent(html.replace("16:00 - 20:00","16:00 - 19:00"),source,id),/programme changed/u);
  assert.throws(()=>parseVannkantenCurrent(html.replace("*timen fra 20-21","*timen fra 19-21"),source,id),/programme changed/u);
  assert.throws(()=>parseVannkantenCurrent(html.replace("</body>","<p>Stengt grunnet feil</p></body>"),source,id),/programme changed/u);
});
test("Vannkanten route changes only the exact existing public programme",()=>{
  const f=structuredClone(facility),s=f.sections[0],now=new Date(source.checkedAt),route=vannkantenCurrentRoute(f,now);
  assert.equal(route.matches(f,s),true);assert.equal(nordicRoute("no",f,now,false).norwegian.parse,parseVannkantenCurrent);
  const result=parseVannkantenCurrent(html,source,id);s.hours=result.hours;s.exceptions=result.exceptions;s.sources.hours=source;
  assert.equal(route.matches(f,s),true);s.exceptions.push({from:"2027-01-04",to:"2027-01-04",intervals:[]});assert.equal(route.matches(f,s),false);
  assert.equal(vannkantenCurrentRoute(f,new Date("2027-02-01T04:00:00Z")),undefined);
});
