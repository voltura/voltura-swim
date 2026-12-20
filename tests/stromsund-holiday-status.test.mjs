import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import {importRegistered, parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";

const day = "2026-12-20";
const oldStamp = day + "T13:00:00Z";
const nextStamp = day + "T14:00:00Z";
const operator = ["stromsunds-simhall","hotings-simhall","hammerdals-simhall","gaddede-simhall"]
  .map(id => venues.find(venue => venue.id === id));
const stamp = '<time datetime="2026-12-15T13:10:27+01:00">15 december 2026</time>';
const repair = "Simhallen i Strömsund är stängd för allt bad från och med måndag 21 december på grund av reparationer. Öppnar för föreningsbad igen 4 januari.";
const shared = "ALLA simhallar är helt stängda mellan 22 december och 3 januari samt 6 januari. Respektera detta!";
const hammerdal = "Allmänna badet i Hammerdal öppnar igen 11 januari 2027. Okej för föreningsbad från och med 4 januari.";
const hoting = "Allmänna badet i Hoting är stängt vecka 2.";
const terms = (venue, opening) => '<h2>Öppettider allmänna badet i '+venue.district+'</h2>'
  + '<p>(31 augusti–21 december 2026 och '+opening+' januari – 30 maj 2027) med reservation för ändringar</p>'
  + '<p>Måndag<br>17.00–19.00 Familjebad, alla åldrar<br>19.00–20.00 Motionssim</p>'
  + '<p>Tisdag<br>17.00–19.00 Familjebad, alla åldrar<br>19.00–20.00 Motionssim</p>'
  + '<p>Torsdag<br>17.00–19.00 Familjebad, alla åldrar<br>19.00–20.00 Motionssim</p>';
const page = '<link rel="canonical" href="/968.html"><main>'+stamp
  + '<div class="sv-text-portlet"><h2>Aktuellt just nu!</h2><ul>'
  + [repair,shared,hammerdal,hoting].map(row=>'<li>'+row+'</li>').join("")+'</ul></div>'
  + operator.map(venue=>terms(venue,venue.id==="hammerdals-simhall"?11:4)).join("")
  + '<h2>Följande tider är simhallarna stängda</h2><ul><li>Julstängt måndag 22 december till söndag 3 januari 2027.</li>'
  + '<li>Trettondag jul 6 januari.</li></ul></main>';
const parse = (venue, html=page, prior) => parseRegistered(venue,html,html,day,oldStamp,undefined,prior);
const on = (section,date)=>hoursFor(section,section.hours.at(-1),date);

test("Strömsund repair and club-only return cannot generate public slots from the ordinary term",()=>{
  const [s]=parse(operator[0]).sections;
  for (const date of ["2026-12-21","2027-01-03","2027-01-04","2027-01-06"]) assert.deepEqual(on(s,date),[]);
  for (const date of ["2027-01-05","2027-01-07","2027-05-25"]) assert.equal(on(s,date),null);
  assert.ok(s.notices.some(item=>item.from==="2027-01-04"&&item.text.includes("inget bekräftat datum")));
});

test("Shared municipal closures are inclusive and named local notices do not spill between venues",()=>{
  const [hot]=parse(operator[1]).sections;
  const [ham]=parse(operator[2]).sections;
  const [gad]=parse(operator[3]).sections;
  for(const s of [hot,ham,gad]) {
    assert.ok(s.notices.some(row=>row.from==="2026-12-22"&&row.to==="2027-01-03"&&row.text.startsWith("Alla simhallar")));
    assert.deepEqual(on(s,"2027-01-03"),[]);
    assert.deepEqual(on(s,"2027-01-06"),[]);
  }
  for(const d of ["2027-01-11","2027-01-14"]) assert.deepEqual(on(hot,d),[]);
  assert.equal(on(hot,"2027-01-18").length,2);
  assert.equal(on(gad,"2027-01-11").length,2);
  assert.deepEqual(on(ham,"2027-01-04"),[]);
  assert.equal(on(ham,"2027-01-11").length,2);
});

test("Absent repair evidence or a transport outage preserves last-known public restrictions and stamp",async()=>{
  const v=operator[0], prior=parse(v), [previous]=prior.sections;
  const partial=page.replace("<li>"+repair+"</li>","");
  assert.throws(()=>parse(v,partial,previous),/Missing or incomplete verified/u);
  const scope=async (name,run)=>{if(name===v.name) {try{return await run();} catch{return undefined;}}};
  for (const fetch of [async()=>partial,async()=>{throw new Error("HTTP 503");}]) {
    const next=(await importRegistered(fetch,scope,{facilities:[prior]},nextStamp,day)).find(f=>f.id===v.id).sections[0];
    assert.deepEqual(next.notices,previous.notices);
    assert.deepEqual(next.exceptions,previous.exceptions);
    assert.deepEqual(next.sources.hours,previous.sources.hours);
  }
});
