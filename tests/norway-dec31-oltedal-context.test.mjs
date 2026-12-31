import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyOltedalContext } from "../scripts/norwegian-reviewed-location.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const id="no-oltedal-svommehall",at="2026-12-31T12:44:20Z";
const current=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
function prior(){
  const f=current(),s=f.sections[0];
  delete s.location;delete s.sources.location;
  s.sources.visit.checkedAt="2026-12-10T21:46:19.214Z";
  s.visit.notes=s.visit.notes.map(x=>x.includes("Kalenderen og beskrivelsen")?"Arrangøren oppgir familiebading 15. og 17. desember 2026, men klokkeslettene spriker. Sjekk arrangementet før besøket.":x);
  s.visit.links=s.visit.links.map(x=>x.title==="Arrangørens familiebading våren 2027"?{...x,title:"Arrangørens familiebading høsten 2026"}:x);
  s.visit.notes.unshift("Separat tidligere veiledning");
  return f;
}
test("Oltedal gains precise location and current named recurring programme without guessing hours",()=>{
  validateMarketCatalogue("no",catalogue,true);
  const f=prior(),s=f.sections[0],verified=current(),entry={facility:verified,section:verified.sections[0]},before=structuredClone(s);
  assert.equal(applyOltedalContext(f,s,entry,at),true);
  assert.deepEqual(s.location,[58.82645345414391,6.034775607867379]);
  assert.match(s.visit.notes.join(" "),/5. januar til 17. juni 2027/u);
  assert.match(s.visit.notes.join(" "),/ulike klokkeslett/u);
  assert.equal(s.visit.notes[0],"Separat tidligere veiledning");
  for(const key of ["hours","exceptions","pools","admission","amenities"]) assert.deepEqual(s[key],before[key]);
  assert.equal(applyOltedalContext(f,s,entry,at),false);
  const wrong=prior();wrong.sections[0].address="Other";assert.equal(applyOltedalContext(wrong,wrong.sections[0],entry,at),false);
  const newer=prior();newer.sections[0].sources.visit.checkedAt="2026-12-31T12:00:00Z";newer.sections[0].location=[59,6];
  assert.equal(applyOltedalContext(newer,newer.sections[0],entry,at),false);
});
