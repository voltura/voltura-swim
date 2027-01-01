import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshRegisteredVisitPages } from "../scripts/registered.mjs";
const venues=JSON.parse(await readFile(new URL("../data/registered-venues.json",import.meta.url),"utf8"));
const v=venues.find(v=>v.id==="ornahallens-halsocenter"), rule=v.visitPages.find(p=>p.title==="Örnahallens julöppettider – återgång 7 januari");
const page='<head><link rel="canonical" href="'+rule.url+'"></head><main><h1>Ändrade öppettider jul och nyår</h1>'+
 '<p>Publicerad: 2026-12-17</p><p>Under jul, mellandagarna och nyår har vi avvikande öppettider. Från och med torsdag den 7 januari återgår vi till ordinarie öppettider.</p>'+
 '<p><a href="/uppleva-och-gora/ornahallens-halsocenter/kontakt-och-oppettider">Alla öppettider hittar du här, scrolla ner till avvikande öppettider eller kolla på bilden för aktuell dag.</a></p></main>';
test("Örnahallen exact announcement confirms return date only, not autumn clocks",async()=>{
 const section={hours:[{label:"Simhall",validTo:"2026-12-21"}],visit:{notes:[],links:[]}};
 const attempt=async(_,work)=>work(),fetch=async u=>{assert.equal(u,rule.url);return page;};
 await refreshRegisteredVisitPages(section,undefined,[rule],fetch,attempt,"2027-01-01");
 assert.equal(section.visit.notes.length,1);
 assert.match(section.visit.notes[0],/7 januari 2027.*klockslag är ännu inte bekräftade/);
 assert.equal(section.visit.links[0].url,rule.url);
 assert.equal(section.hours[0].validTo,"2026-12-21");
 for(const bad of [
   page.replace("2026-12-17","2025-12-17"),
   page.replace("torsdag den 7 januari","onsdag den 7 januari"),
   page.replace("återgår vi till ordinarie öppettider","är vi stängda"),
   page.replace("kontakt-och-oppettider","gym"),
   page.replace('href="'+rule.url+'"','href="https://example.test/"')
 ]){const s={visit:{notes:[],links:[]}};await refreshRegisteredVisitPages(s,undefined,[rule],async()=>bad,attempt,"2027-01-01");assert.equal(s.visit.notes.length,0);}
 const after={visit:{notes:[],links:[]}};
 await refreshRegisteredVisitPages(after,undefined,[rule],async()=>{throw Error("expired rule must not fetch");},attempt,"2027-01-08");
 assert.equal(after.visit.notes.length,0);
});
test("Broby current Christmas page gives only January return and class start, not actual clocks",async()=>{
 const v=venues.find(v=>v.id==="broby-simhall"),rule=v.visitPages.find(p=>p.title==="Ordinarie öppettider återstartar i Broby");
 const canonical="https://ostragoinge.se/uppleva-och-gora/idrott-och-motion/simhall-och-friluftsbad";
 const page='<head><link rel="canonical" href="'+canonical+'"></head><main><div class="page-information"><dl><dd>19 december 2026</dd></dl></div>'+
  '<div id="svid12_9c47fbc19ab647c600d9532"><h2>Simhallens öppettider</h2><p>Ordinarie öppettider gäller igen från den 5 januari. Vattengympa startar igen vecka 4.</p><h4 id="h-Julochnyarsoppet">Jul- och nyårsöppet</h4></div></main>';
 const section={hours:[{label:"Allmänbad",validTo:"2026-12-29"}],visit:{notes:[],links:[]}};
 await refreshRegisteredVisitPages(section,undefined,[rule],async()=>page,async(_,work)=>work(),"2027-01-01");
 assert.match(section.visit.notes[0],/5 januari 2027.*vecka 4.*klockslag.*ännu inte publicerade/);
 assert.equal(section.hours[0].validTo,"2026-12-29");
 for(const bad of [page.replace("19 december 2026","19 december 2025"),page.replace("5 januari","6 januari"),page.replace("vecka 4","vecka 3"),page.replace("h-Julochnyarsoppet","other")]){
 const s={visit:{notes:[],links:[]}};
 await refreshRegisteredVisitPages(s,undefined,[rule],async()=>bad,async(_,work)=>work(),"2027-01-01");assert.equal(s.visit.notes.length,0);
 }
});
