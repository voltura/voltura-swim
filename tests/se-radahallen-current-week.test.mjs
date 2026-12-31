import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";

const venue=venues.find(v=>v.id==="radahallen"),url="https://www.radahallen.se/media/sozp10h4/julens-oppettider-2026-a3.pdf";
const captions=["Cafeteria och reception","Familjebad","Motionssim","Varmvattenbassäng","Vuxenkvällar","Seniorbad","Babysimma"];
// Authored synthetic ordinary tables, deliberately distinct from the known
// dated holiday schedule; no copied HTML or raw operator PDF fixture.
const ordinary="<main role=main>"+captions.map(caption=>'<table><caption>'+caption+'</caption><tr><th>Dag</th><th>Från</th><th></th><th>Till</th></tr>'+
// Ordinary hours remain recognisable if an exact holiday date is missing.
["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>'<tr><td>'+d+'</td><td>12.00</td><td>-</td><td>15.00</td></tr>').join("")+"</table>").join("")+"</main>";
const holidayRows=[
 ["Söndag 27 december","cafeteria 10.00-16.00, familjebad 10.00-16.00"],
 ["Måndag 28 december","cafeteria 07.00-21.00, motionssim och rehabbad 08.00-10.00, familjebad 10.00-20.00"],
 ["Tisdag 29 december","cafeteria 07.00-21.00, motionssim och rehabbad 08.00-10.00, familjebad 10.00-18.15, vuxenkväll 19.00-21.00"],
 ["Onsdag 30 december","cafeteria 06.00-16.00, motionssim och rehabbad 06.00-10.00, familjebad 10.00-16.00"],
 ["Torsdag 31 december","Stängt"],
 ["Fredag 1 januari","Stängt"],
 ["Lördag 2 januari","cafeteria 10.00-16.00, familjebad 10.00-16.00"],
 ["Söndag 3 januari","cafeteria 10.00-16.00, familjebad 10.00-16.00"],
 ["Måndag 4 januari","cafeteria 07.00-21.00, motionssim och rehabbad 08.00-10.00, familjebad 10.00-20.00"],
 ["Tisdag 5 januari","cafeteria 07.00-16.00, motionssim och rehabbad 08.00-10.00, familjebad 10.00-16.00"],
 ["Onsdag 6 januari","Stängt"],
 ["Torsdag 7 januari","cafeteria 07.00-21.00, motionssim och rehabbad 08.00-10.00, familjebad 10.00-18.15, vuxenkväll 19.00-21.30"],
 ["Fredag 8 januari","cafeteria 06.00-20.00, motionssim och rehabbad 06.00-10.00, familjebad 10.00-20.00"],
 ["Lördag 9 januari","cafeteria 10.00-16.00, familjebad 10.00-16.00"],
 ["Söndag 10 januari","cafeteria 10.00-16.00, familjebad 10.00-16.00"]
];
const special=JSON.stringify({url,text:"Ändrade öppettider Jul och Nyår 2026\n"+holidayRows.map(([d,row])=>d+":\n"+row).join("\n")});
const parse=(day,source=special)=>parseRegistered(venue,ordinary,undefined,day,day+"T10:00:00Z",source).sections[0];
function times(s,label,day) {
  const g=s.hours.find(group=>group.label===label);
  assert.ok(g,label);
  return hoursFor(s,g,day,"se").map(({start,end,restricted})=>[start,end,Boolean(restricted)]);
}
const exact=(s,date)=>s.exceptions.filter(row=>row.from===date&&row.to===date);

test("Rådahallen keeps exact elapsed holiday dates shown in the current week, without extending historic notices",()=>{
  const s=parse("2026-12-31");
  assert.equal(exact(s,"2026-12-27").length,0);
  assert.equal(exact(s,"2026-12-28").length,7);
  assert.deepEqual(times(s,"Familjebad","2026-12-28"),[[600,1200,false]]);
  assert.deepEqual(times(s,"Motionssim","2026-12-29"),[[480,600,false]]);
  assert.deepEqual(times(s,"Vuxenkväll","2026-12-29"),[[1140,1260,true]]);
  assert.deepEqual(times(s,"Reception","2026-12-30"),[[360,960,false]]);
  assert.deepEqual(times(s,"Familjebad","2026-12-30"),[[600,960,false]]);
  assert.deepEqual(times(s,"Varmvattenbassäng","2026-12-30"),[[360,600,true]]);
  assert.ok(s.notices.every(n=>n.from>="2026-12-31"));
  // A genuinely absent holiday row is not synthesized.
  const missing=JSON.stringify({url,text:"Ändrade öppettider Jul och Nyår 2026\n"+holidayRows.filter(([day])=>day!=="Onsdag 30 december").map(([d,row])=>d+":\n"+row).join("\n")});
  assert.equal(exact(parse("2026-12-31",missing),"2026-12-30").length,0);
});

test("Rådahallen future holiday scope unchanged and older week rows expire on Monday",()=>{
  const s=parse("2026-12-31");
  const expected=[
    ["2027-01-04",[[480,600,false]],[[600,1200,false]]],
    ["2027-01-05",[[480,600,false]],[[600,960,false]]],
    ["2027-01-06",[],[]],
    ["2027-01-07",[[480,600,false]],[[600,1095,false]]],
    ["2027-01-08",[[360,600,false]],[[600,1200,false]]],
    ["2027-01-09",[],[[600,960,false]]],
    ["2027-01-10",[],[[600,960,false]]],
  ];
  for(const [date,lap,family] of expected){
    assert.equal(exact(s,date).length,7,date);
    assert.deepEqual(times(s,"Motionssim",date),lap,date);
    assert.deepEqual(times(s,"Familjebad",date),family,date);
  }
  assert.ok(s.hours.every(g=>times(s,g.label,"2027-01-06").length===0));
  assert.deepEqual(times(s,"Reception","2027-01-05"),[[420,960,false]]);
  assert.deepEqual(times(s,"Vuxenkväll","2027-01-07"),[[1140,1290,true]]);
  assert.deepEqual(times(s,"Familjebad","2027-01-11"),[[720,900,false]]);
  assert.equal(exact(s,"2027-01-11").length,0);
  const next=parse("2027-01-04");
  assert.equal(exact(next,"2026-12-28").length,0);
  assert.equal(exact(next,"2027-01-03").length,0);
  assert.equal(exact(next,"2027-01-04").length,7);
  assert.deepEqual(exact(next,"2027-01-05"),exact(s,"2027-01-05"));
  const sunday=parse("2027-01-10");
  assert.equal(exact(sunday,"2027-01-04").length,7);
  assert.ok(sunday.notices.every(n=>n.from>="2027-01-10"));
  const ordinaryNext=parse("2027-01-11");
  assert.equal(ordinaryNext.exceptions.length,0);
  assert.equal(ordinaryNext.notices.length,0);
  assert.deepEqual(ordinaryNext.hours.map(({source:_source,...g})=>g),s.hours.map(({source:_source,...g})=>g));
});
