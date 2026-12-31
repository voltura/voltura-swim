import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="stuguns-inomhusbad");
const html='<main><div class="sv-text-portlet"><h2>Inomhusbadet i Stugun</h2>'+
 "<p>Badet är öppet onsdagar och torsdagar.</p><p>7 oktober till och med 17 december 2026</p><p>14 januari till och med 24 april 2027</p>"+
 "<p>Badet är stängt röda dagar, skärtorsdagen 25 mars samt vecka 10 och 13.</p>"+
 "<h3>Onsdagar</h3><ul><li>Klockan 17:00-18:30 vuxensim/motionssim</li><li>Klockan 18:30 -20:00 bad för simkunniga barn/ungdomar</li></ul>"+
 "<p>Kassan stänger klockan 19:30</p><p>Badhuset stänger klockan 20:30</p>"+
 "<h3>Torsdagar</h3><ul><li>16:30-19:30 familjebad fram till 19:00</li><li>Motionssim på en bana</li></ul>"+
 "<p>Kassan stänger klockan 18:30</p><p>Badhuset stänger klockan 19:30</p><h3>Pris</h3></div></main>";
const parse=source=>parseRegistered(venue,source,source,"2026-12-13","2026-12-13T09:00:00Z").sections[0];
test("Stugun keeps Wednesday swim groups separate from Thursday's family hours and admission",()=>{
 const s=parse(html),ranges=d=>s.hours.map(g=>hoursFor(s,g,d)?.map(({start,end})=>[start,end])??null);
 assert.deepEqual(ranges("2026-12-16"),[[[1020,1110],[1110,1200]],[[1020,1170]]]);
 assert.deepEqual(ranges("2026-12-17"),[[[990,1140]],[[990,1110]]]);
 assert.deepEqual(ranges("2026-12-18"),[[],[]]);
 assert.deepEqual(ranges("2026-12-31"),[[],[]]);
 assert.deepEqual(ranges("2027-01-13"),[[],[]]);
 assert.deepEqual(ranges("2027-01-14"),[[[990,1140]],[[990,1110]]]);
 assert.deepEqual(ranges("2027-04-25"),[null,null]);
 assert.deepEqual(ranges("2026-10-06"),[null,null]);
 const noAnnouncement=parse(html.replace("<p>Badet är öppet onsdagar och torsdagar.</p>",""));
 assert.deepEqual(noAnnouncement.hours.map(g=>hoursFor(noAnnouncement,g,"2026-12-31")),[null,null]);
 assert.throws(()=>parse(html.replace(/<li>Klockan 18:30.*?ungdomar<\/li>/u,"")),/Incomplete Stugun weekday/);
 assert.throws(()=>parse(html.replace("Kassan stänger klockan 18:30","Obekräftat")),/Incomplete Stugun weekday/);
});
