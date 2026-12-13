import test from "node:test";
import assert from "node:assert/strict";
import {applyAngeredFamilyRule} from "../scripts/angered-se-family-rule.mjs";
const html="<main><h2>Familjebad</h2><h3>Klockan 14-17 (sista insläpp 16.00)</h3>"+
  "<p>Endast barn och unga som har sällskap av en vuxen. En vuxen får som mest ha med sig tre barn under tolv år.</p></main>";
const entries=[
 {label:"Aktivitetsbad",kind:"swim",intervals:[{start:840,end:1020,note:"Familjebad"},{start:600,end:780,note:"Ungdomsbad",restricted:true}]},
 {label:"Motionssim",kind:"swim",intervals:[{start:840,end:1020,note:"Familjebad"}]},
 {label:"Reception",kind:"entry",intervals:[{start:600,end:960}]},
];
test("Angered keeps the family water window and its gate distinct and never restricts laps",()=>{
 const confirmed=applyAngeredFamilyRule(entries,html);
 const family=confirmed[0].intervals[0];
 assert.equal(family.restricted,true);
 assert.equal(family.end,1020);
 assert.match(family.note,/sista insläpp 16.00/);
 assert.deepEqual(confirmed[0].intervals[1],entries[0].intervals[1]);
 assert.deepEqual(confirmed.slice(1),entries.slice(1));
 assert.deepEqual(applyAngeredFamilyRule(entries,undefined,{exceptions:confirmed}),confirmed);
 assert.deepEqual(applyAngeredFamilyRule(entries,html.replace("Familjebad","Motionssim"),{exceptions:confirmed}),entries);
});
