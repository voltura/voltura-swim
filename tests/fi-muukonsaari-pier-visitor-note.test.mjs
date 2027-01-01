import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-muukonsaaren-sauna-lappeenranta",at="2027-01-01T15:18:00Z";
const url="https://ekvas.fi/2026/10/30/muukonsaaren-lossi-otettu-talveksi-pois-kaytosta/";
function fixture(){const cat=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));const f=cat.facilities.find(f=>f.id===id);cat.facilities=[f];delete cat.cardThumbnails;return{cat,f,s:f.sections[0]};}
test("Muukonsaari exact previously unsourced pier note is corrected, other notes and hours are unchanged",()=>{
 for(const legacy of [false,true]){const {cat,f,s}=fixture();if(legacy)s.visit.notes=s.visit.notes.slice(0,1);const prev=structuredClone(s);
  applyFinnishVisitorFacts(cat,"2027-01-01T14:59:07Z");assert.deepEqual(s,prev);
  applyFinnishVisitorFacts(cat,at);const visit=structuredClone(s.visit);assert.match(visit.notes[0],/uintilaituri rikkoutui kesällä 2026/);assert.match(visit.notes[0],/Korjauksen valmistumista.*ei ole vahvistettu/);
  assert.deepEqual(visit.notes.slice(1),prev.visit.notes.slice(1));assert.deepEqual(visit.links.slice(0,-1),prev.visit.links);assert.equal(visit.links.at(-1).url,url);
  assert.deepEqual({...s,visit:prev.visit},prev);assert.ok(isCatalogue(cat));assert.ok(!finnishVisitorPages("fi",f,at,true).some(p=>p.url===url));
  applyFinnishVisitorFacts(cat,at);assert.deepEqual(s.visit,visit);
 }
});
test("Muukonsaari protects independent newer visit, wrong destination or original facts",()=>{for(const modify of [s=>{s.sources.visit={url:s.website,checkedAt:"2027-01-01T15:00:00Z"};},s=>{s.address="Different address";},s=>{s.reservationOnly=false;},s=>{s.sources.facts.checkedAt="2027-01-01T15:00:00Z";}]){const {cat,s}=fixture();modify(s);const old=structuredClone(s);applyFinnishVisitorFacts(cat,at);assert.deepEqual(s,old);}});

test("Muukonsaari operator identity is exact",()=>{const {cat,f,s}=fixture();f.operator="Different operator";const old=structuredClone(s);applyFinnishVisitorFacts(cat,at);assert.deepEqual(s,old);});
