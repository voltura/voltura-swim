import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
const id="fi-kuhmon-uimahalli",url="https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/urheilukeskus/",at="2027-01-01T09:13:00Z";
const get=()=>{ const f=structuredClone(seed.facilities.find(f=>f.id===id)); f.sections[0].website="https://api.lipas.fi/v1/sports-places/505862"; return f; };
const apply=(f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);
test("Kuhmo separate public gym directions do not assert a pool gym amenity or change tickets",()=>{
 const f=get(),s=f.sections[0],prior=structuredClone(s);
 apply(f);const note=s.visit.notes.find(n=>n.includes("Martinpolku 4"));assert.match(note,/erillinen kuntosali.*punaisessa rakennuksessa/);assert.match(note,/Kuntokatu 1/);
 assert.equal(s.visit.links.filter(l=>l.url===url).length,1);assert.deepEqual(s.amenities.gym,prior.amenities.gym);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.pools,prior.pools);
 apply(f);assert.equal(s.visit.notes.filter(n=>n===note).length,1);
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.url===url);assert.deepEqual(page.keys,["visitor"]);
 assert.throws(()=>applyFinnishVisitorPage(page,s,"<html><head><title>Changed</title></head><body>Changed edition</body></html>",at),/changed/);
 const early=get();apply(early,"2027-01-01T09:11:00Z");assert.equal(early.sections[0].visit.notes.some(n=>n.includes("Martinpolku 4")),false);
 const wrong=get();wrong.sections[0].address="Other road";apply(wrong);assert.equal(wrong.sections[0].visit.notes.some(n=>n.includes("Martinpolku 4")),false);
});
