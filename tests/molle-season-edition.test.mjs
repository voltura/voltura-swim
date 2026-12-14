import assert from "node:assert/strict";
import test from "node:test";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="solvikens-barnbassang");
const html='<main><h2>Solviken i Mölle</h2><ul><li>Bassängen som enbart är för barn, är öppen alla dagar mellan klockan 10-20 från den 13 juni och 15 augusti.</li></ul></main>'+
  '<time datetime="2026-07-14">14 juli 2026</time>';
const run=(input,date)=>parseRegistered(venue,input,input,date,date+"T10:00:00Z").sections[0];
test("Mölle preserves the children's season and does not roll old hours forward",()=>{
  const past=run(html,"2026-07-14");
  const inSeason=past.exceptions.find(x=>x.from==="2026-07-14")?.intervals;
  assert.deepEqual(inSeason,[{start:600,end:1200,restricted:true,note:"Bassängen är avsedd för barn."}]);
  assert.equal(run(html,"2027-07-14").exceptions.length,0);
  assert.throws(()=>run(html.replaceAll("2026-07-14","2027-07-14"),"2027-07-14"),/Unverified Solviken/);
  const updated=html.replace("15 augusti.","15 augusti 2027.");
  assert(run(updated,"2027-07-14").exceptions.some(x=>x.from==="2027-07-14"));
});
