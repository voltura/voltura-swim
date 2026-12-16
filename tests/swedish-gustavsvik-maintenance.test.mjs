import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v=>v.id==="gustavsvik");
const weekdayKeys = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
const hours = {default_hours:Object.fromEntries(weekdayKeys.map(day=>[day,"10.00-20.00"])),special_hours:{"20261231":"Stängt","20270101":""}};
const notice = "Från 1 september till början av 2027 håller Lost City, motionsbadet och Relaxen stängt för ett större underhållsarbete.";
const noDate = "Vi planerar att öppna igen i början av 2027. Ett mer exakt öppningsdatum meddelas längre fram.";
const parse = (date, copy) => parseRegistered(venue,
  '<script>var calendarData = '+JSON.stringify({hours:{motionsbad:hours,lostcity:hours}})+';</script><main><p>'+copy+'</p></main>',
  undefined,date,date+"T12:00:00Z").sections[0];

test("Gustavsvik confirms ongoing water-area maintenance, not a calendar-based reopening",()=>{
  for (const date of ["2026-12-31","2027-01-01","2027-01-15"]) {
    const { closure } = parse(date,notice+" "+noDate);
    assert.equal(closure.from,"2026-09-01");
    assert.equal(closure.to,undefined);
    assert.match(closure.text,/Öppningsdatum meddelas senare/u);
  }
  assert.equal(parse("2026-08-31",notice+" "+noDate).closure,undefined);
  assert.equal(parse("2027-01-15",notice+" Öppnar 18 januari.").closure,undefined);
  assert.equal(parse("2027-01-15",notice.replace("2027","2026")+" "+noDate).closure,undefined);
});
