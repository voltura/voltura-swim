import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {muritunetHealth163 as r,applyMuritunetHealth163 as apply} from "../scripts/norwegian-muritunet-health163.mjs";
const at="2027-01-02T15:18:00Z",f=()=>structuredClone(catalogue.facilities.find(x=>x.id===r.sectionId));
test("Muritunet organized health swimming only, no unrelated loss",()=>{
 const a=f(),s=a.sections[0],before=structuredClone(s),b=f(),e={facility:b,section:b.sections[0]};
 assert.equal(apply("no",a,s,e,at),true);assert.deepEqual(s.amenities.classes,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.note});
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 for(const l of before.visit.links)assert.ok(s.visit.links.some(x=>x.url===l.url));for(const note of before.visit.notes)assert.ok(s.visit.notes.includes(note));
 assert.equal(apply("no",a,s,e,at),false);
 for(const k of ["address","location","website"]){const c=f();c.sections[0][k]="wrong";assert.equal(apply("no",c,c.sections[0],e,at),false);}
 assert.equal(apply("no",b,b.sections[0],e,"2027-04-01T00:00:00Z"),false);
});
test("Live pool operator current health swimming and municipal instructor scope",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const [own,mun,club]=await Promise.all(r.evidence.map(async e=>{const res=await fetch(e.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);const $=load(await res.text());$("script,style").remove();return $("body").text().replace(/\s+/gu," ").trim();}));
 assert.match(own,/Helsebading\s+Kl 16:00 - 17:15\s+Offentleg bading/u);assert.match(own,/Jul 2026/u);assert.match(own,/Muritunet Valldal/u);
 assert.match(mun,/Det er helsebading kvar onsdag, unntatt i feriar/u);assert.match(mun,/instruktør er til stades annankvar gong/u);assert.match(mun,/Stad: bassenget på Muritunet/u);
 assert.match(club,/Helsebading på Muritunet/u);assert.match(club,/09\. desember 2026/u);assert.match(club,/med instruktør/u);
});
