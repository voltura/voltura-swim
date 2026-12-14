import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import rules from "../data/admission-sources.json" with {type:"json"};
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const id="hammarhallens-simhall", venue=venues.find(v=>v.id===id);
const table = (heading, keys, rows) => '<h2>'+heading+'</h2><table><thead><tr>'+
  keys.map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const main=(html)=>'<main>'+html+'</main>';
const html = main(table("Öppettider 2026",["Dag","Tid","Typ av bad"],[
  ["Måndag","11.00-13.00","Allmänhetens bad"],["","15.00-15.45","Vattengympa - Drop in"],
  ["Tisdag","16.00-18.00","Allmänhetens bad"],["","18.15-19.00","Vattengympa - Drop in"],
  ["Onsdag","15.00-20.00","Allmänhetens bad"],["Torsdag","11.00-11.30","Vattengympa - Drop in"],
  ["","13.00-20.00","Allmänhetens bad (30 grader)"],["Lördag","09.00-15.00","Allmänhetens bad"],
]));
const now="2026-12-13T04:30:01Z",today="2026-12-13",expired="2027-01-01";
const safe=async (_label,f)=>{try{return await f()}catch{return undefined}};
const missed=async()=>{throw Error("HTTP 503");};
const run=(page,day=today)=>parseRegistered(venue,page,page,day,now);
test("Nordmaling preserves the operator's timetable edition and keeps drop-in classes separate",async ()=>{
  const venueResult=run(html), s=venueResult.sections[0];
  assert(s.hours.every(g=>g.validFrom==="2026-01-01"&&g.validTo==="2026-12-31"));
  const text="Vattengympa med drop-in måndag 15.00–15.45, tisdag 18.15–19.00, torsdag 11.00–11.30.";
  assert(s.visit.notes.includes(text));
  assert.equal(s.hours[0].week[0].length,1);
  assert.throws(()=>run(html.replace("Öppettider 2026","Öppettider")),/uniquely dated/);
  assert.throws(()=>run(html.replace("<table>","<h3>Öppettider 2027</h3><table>")),/uniquely dated/);
  assert(!run(html,expired).sections[0].visit?.notes.includes(text));
  const carried=(await importRegistered(missed,safe,{facilities:[venueResult]},now,expired)).find(f=>f.id===id).sections[0];
  assert.deepEqual(carried.hours,s.hours);
  assert(!carried.visit.notes.includes(text));
});
test("Nordmaling includes family single admission without term-card prices",async ()=>{
  const fee=main(table("Badpriser 2026",["","Ett tillfälle","10-kort","Terminskort"],[
    ["Barn:","21 kr","100 kr","300 kr"],["Pensionär:","31 kr","152 kr","500 kr"],["Vuxen:","42 kr","230 kr","645 kr"],
    ["Familj:","115 kr","---","807 kr"],
  ]));
  const s={id};await refreshAdmission([{id,name:id,sections:[s]}],rules,new Map(),async()=>fee,safe,now,today);
  assert(s.admission[0].prices.some(p=>/^Familj.*115 kr$/.test(p)));assert(!s.admission[0].prices.some(p=>p.includes("807")));
});
