import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const get=id=>venues.find(v=>v.id===id);
const page='<main><table><tr><th>Badtider på Mörsils badhus</th></tr><tr><th>Måndag</th><td><p>17.00–18.30 – Barnbad (med föräldrar)<br>18.30–20.00 – Simkunniga barn<br>20.00–21.00 – Motionssim</p></td></tr></table></main>';
const read=(id,html=page)=>parseRegistered(get(id),html,undefined,"2026-12-13","2026-12-13T21:59:00Z").sections[0];
test("Mörsil’s child-only swim keeps its clock but does not become an unrestricted slot",()=>{
  const section=read("morsils-badhus"), [group]=section.hours;
  assert.deepEqual(hoursFor(section,group,"2026-12-14"),[
    {start:1020,end:1110,note:"Barnbad (med föräldrar)"},
    {start:1110,end:1200,note:"Simkunniga barn",restricted:true},
    {start:1200,end:1260,note:"Motionssim"},
  ]);
  const unrelated=read("hallens-badhus");
  assert.notEqual(hoursFor(unrelated,unrelated.hours[0],"2026-12-14")[1].restricted,true);
});
