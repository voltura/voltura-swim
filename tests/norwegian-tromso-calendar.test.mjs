import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { availability, hoursFor, generallyBookable } from "../src/availability.ts";
import { parseTromsoCalendar,tromsoCalendarRoute } from "../scripts/norwegian-tromso-calendar.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import fixture from "./fixtures/tromso-calendar-2026-12-31/facility.json" with {type:"json"};
const files=name=>read(new URL("./fixtures/tromso-calendar-2026-12-31/"+name,import.meta.url),"utf8");
const pages={primary:files("primary.html").replace("</body>","<script>"+JSON.parse(files("widget.json"))+"</script></body>"),
  english:files("english.html"),holiday:files("holiday.html"),event:files("event.html"),calendar:files("calendar.json")};
const now="2026-12-31T04:38:00Z",source={url:"https://www.tromsobadet.no/apningstider",checkedAt:now};
test("Tromsøbadet uses its public calendar, isolates the gym, and adds only booked adult evenings",()=>{
  const f=structuredClone(fixture),s=f.sections[0];
  const route=tromsoCalendarRoute(f,new Date(now));
  assert.equal(route.matches(f,s),true);
  assert.equal(nordicRoute("no",f,new Date(now),false).norwegian.extraUrl,route.extraUrl);
  const p=parseTromsoCalendar(pages,source);
  s.hours=p.hours;s.exceptions=p.exceptions;s.sources={...s.sources,hours:source,hoursSupplement:p.hoursSupplement};
  assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  assert.ok(s.visit.notes.includes(p.visitNoteReplacement.before));
  assert.ok(p.visitNoteReplacement.after.includes("dager med avvikende tider"));
  assert.equal(route.matches(f,s),true);
  const [swim,entry,event,eventEntry]=s.hours;
  const h=(group,date)=>hoursFor(s,group,date,"no");
  assert.deepEqual(h(swim,"2026-12-31"),[{start:540,end:900,note:"50-metersbanene er ikke åpne for publikum 21. desember–3. januar. Siste innslipp i juleperioden er ikke bekreftet."}]);
  assert.equal(h(entry,"2027-01-01"),null);
  assert.deepEqual(h(event,"2027-01-01"),[]);
  assert.deepEqual(h(swim,"2027-01-09"),[{start:540,end:1080}]);
  assert.equal(h(event,"2027-01-09")[0].end,1320);
  assert.equal(generallyBookable(h(event,"2027-01-09")[0]),true);
  assert.equal(h(eventEntry,"2027-01-09")[0].end,1260);
  assert.notEqual(availability(f,new Date(now),true,[s],{date:"2027-01-09",minute:1150}).kind,"open");
  assert.deepEqual(h(swim,"2027-05-17"),[]);
  assert.deepEqual(h(event,"2027-05-17"),[]);
  assert.deepEqual(h(entry,"2027-05-17"),[]);
  assert.equal(h(swim,"2027-12-31")[0].end,900);
  assert.equal(h(swim,"2028-01-01"),null);
  s.exceptions.push({from:"2027-02-05",to:"2027-02-05",intervals:[],kind:"swim"});assert.equal(route.matches(f,s),false);
});
test("Tromsøbadet fails closed for altered widget, stale or incomplete calendar, gym drift, and event changes",()=>{
  const altered=(fn)=>{const j=JSON.parse(pages.calendar);fn(j);return {...pages,calendar:j};};
  const cases=[
    {...pages,primary:pages.primary.replace("credentials: 'omit'","credentials: 'include'")},
    {...pages,event:pages.event.replace("19.00–22.00","19.00–21.00")},
    {...pages,english:pages.english.replace("one hour before","two hours before")},
    altered(j=>j.oppdatert="2026-12-28T00:00:00Z"),
    altered(j=>j.anlegg[0].dager.pop()),altered(j=>j.anlegg.reverse()),
    altered(j=>j.avvik.pop()),altered(j=>j.anlegg[0].dager[0].stenger="16:00"),
    altered(j=>j.anlegg[1].dager[4].stenger="21:00"),
    altered(j=>j.anlegg[0].dager.find(d=>d.dato==="2027-01-09").stenger="20:00")
  ];
  for(const candidate of cases)assert.throws(()=>parseTromsoCalendar(candidate,source),/needs review/u);
});
test("the verified calendar advances its date window without extrapolating past or gym hours",()=>{
  const j=JSON.parse(pages.calendar),checkedAt="2027-01-01T04:38:00Z";
  j.oppdatert="2027-01-01T03:40:00Z";j.fra="2027-01-01";
  for(const a of j.anlegg)a.dager.shift();
  j.avvik.shift();
  const next=parseTromsoCalendar({...pages,calendar:j},{...source,checkedAt});
  assert.equal(next.hours[0].validFrom,"2027-01-01");
  assert.ok(next.exceptions.every(e=>e.from>="2027-01-01"));
  assert.equal(next.hours[0].validTo,"2027-12-31");
  assert.ok(next.exceptions.some(e=>e.from==="2027-01-09"&&e.label==="Velværekveld (18+)"));
});
