import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="vallmobadet");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const ul=(name,rows)=>"<ul><li>"+name+"<br>"+rows.join("<br>")+"</li></ul>";
const regular="<main><h2>Ordinarie öppettider</h2>"+
  days.map(day=>ul(day,day==="Torsdag"?["Öppet enbart för bokade grupper"]:["14.00-17.00 Allmänhetens bad","17.00-18.30 Motionssim"])).join("");
const definitions="<h2>Definitioner:</h2><p>Allmänhetens bad:</p><p>Öppna bassänger: stora bassängen, lilla bassängen och rehabbassängen.</p>"+
 "<p>Motionssim</p><p>Öppna bassänger: stora bassängen.</p>"+
 "<p>Rehabbad:</p><p>Öppna bassänger: rehabbassängen.</p>"+
 "<p>Motionssim och rehabbad</p><p>Öppna bassänger: stora bassängen och rehabbassängen.</p>";
const holiday=(missing)=>"<h2>Öppettider under jullovet</h2><h3>Vecka 52</h3>"+
  days.map((d,i)=>(missing&&i===5)?"":ul(d+" "+(21+i)+"/12",i===4?["Stängt"]:["10.00-17.00 Allmänhetens bad","17.00-19.00 Motionssim och rehabbad"])).join("");
const parse=body=>{
  const html=regular+body+definitions+"<p>Sidan uppdaterades den 8 december 2026</p></main>";
  return parseRegistered(venue,html,html,"2026-12-13","2026-12-13T09:00:00Z").sections[0];
};
test("Vallmobadet dates follow exact pool access and the final cutoff in each continuous block",()=>{
  const section=parse(holiday(false));
  const windows=d=>section.hours.map(h=>hoursFor(section,h,d)?.map(({start,end})=>[start,end]));
  assert.deepEqual(windows("2026-12-22"),[[[600,1020],[1020,1110]],[[600,1020],[1020,1110]],[[600,1020]]]);
  assert.deepEqual(windows("2026-12-24"),windows("2026-12-22"));
  assert.deepEqual(windows("2026-12-25"),[[],[],[]]);
  assert.deepEqual(windows("2026-12-28"),[[[840,1020],[1020,1080]],[[840,1020]],[[840,1020]]]);
  assert.throws(()=>parse(holiday(true)),/Incomplete Vallmobadet Christmas/);
});

