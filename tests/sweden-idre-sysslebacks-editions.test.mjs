import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor,publicHoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=id=>venues.find(v=>v.id===id);
const stamp="2026-12-13T22:19:00Z";
const calendar=(note)=>'<main><div class="sol-opening-hours"><table><tr><th>Dag</th><th>Datum</th><th>Öppettider</th><th>Mer information</th></tr><tr><td>Måndag</td><td>14 december</td><td>16.00–20.00</td><td>'+note+'</td></tr></table></div></main>';
test("Idre keeps early public swim unchanged and scopes the dated adult swim, not Särna's evening swim",()=>{
  const idre=parseRegistered(venue("idre-simhall"),calendar("Vuxensim 18.00–20.00"),undefined,"2026-12-13",stamp).sections[0];
  const sarna=parseRegistered(venue("sarna-simhall"),calendar("Kvällsim 19.15–20.00"),undefined,"2026-12-13",stamp).sections[0];
  const day="2026-12-14";
  assert.deepEqual(hoursFor(idre,idre.hours[0],day),[{start:960,end:1080},{start:1080,end:1200,note:"Vuxensim 18.00–20.00",restricted:true}]);
  assert.equal(publicHoursFor(idre,idre.hours[0],day).some(x=>x.end>1080&&!x.restricted),false);
  assert.equal(hoursFor(sarna,sarna.hours[0],day).at(-1).restricted,undefined);
});
const rows=[["Måndag","Stängt"],["Tisdag","16.00–20.00"],["Onsdag","16.00–20.00"],["Torsdag","Stängt"],["Fredag","16.00–20.00"],["Lördag","Stängt"],["Söndag","Stängt"]];
const cells=(label,time)=>"<tr><td>"+label+"</td><td>"+time+"</td></tr>";
const syssle='<main><h3>Ordinarie öppettider 2026, från 27 juli</h3><table>'+
  [...rows,["Motionssimning (från 18 år) tisdag, onsdag och fredag","15.00–16.00"]].map(r=>cells(...r)).join("")+
  "</table><p>Bassängerna stänger 30 minuter innan anläggningen stänger</p></main>";
test("Sysslebäcksbadet’s explicit 2026 regular schedule never asserts 2027 public swim",()=>{
 const section=parseRegistered(venue("sysslebacksbadet"),syssle,undefined,"2026-12-13",stamp).sections[0];
 for(const group of section.hours){
   assert.equal(group.validFrom,"2026-07-27");
   assert.equal(group.validTo,"2026-12-31");
   assert.equal(hoursFor(section,group,"2027-01-05"),null);
   assert.equal(hoursFor(section,group,"2026-12-15").at(-1).end,1170);
 }
 assert.throws(()=>parseRegistered(venue("sysslebacksbadet"),syssle.replace("från 27 juli","från i somras"),undefined,"2026-12-13",stamp),/Unrecognized Sysslebäcksbadet regular edition/);
});
