import test from "node:test";
import assert from "node:assert/strict";
import { refreshKampementPlan, kampementPlanNote, kampementPlanLinks } from "../scripts/swedish-kampementsbadet-plan.mjs";
const fixture=()=>{const s={id:"kampementsbadet",name:"Kampementsbadet",address:"Sandhamnsgatan 64",environment:"outdoor",website:"https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/kampementsbadet/",visit:{notes:["Current pool rule"],links:[{title:"Different project source",url:"https://example.test/other"}]},closure:{text:"Stängt för säsongen"},sources:{visit:{url:"https://example.test/other",checkedAt:"2026-12-01T00:00:00Z"}},amenities:{hotTub:{available:false}}};return [{id:s.id,name:s.name,operator:"Stockholms stad",municipalityCode:"0180",sections:[s]},s]};
const at="2027-01-01T14:17:00Z";
const run=(f,stamp=at,today=stamp.slice(0,10))=>refreshKampementPlan([f],new Map(),assert.fail,assert.fail,stamp,today);
test("The preliminary 2028 Kampementsbadet planning caution is supplementary and finite, not a closure",()=>{
 const [f,s]=fixture(),original=structuredClone(s);
 assert.equal(run(f,"2027-01-01T13:00:00Z"),false);
 assert.equal(run(f),true);
 assert.equal(run(f),false);
 assert.deepEqual(s.visit.notes,["Current pool rule",kampementPlanNote]);
 assert.deepEqual(s.visit.links,[...original.visit.links,...kampementPlanLinks]);
 assert.match(kampementPlanNote,/preliminära tidplanen|preliminära tidsplanen/);
 assert.deepEqual({...s,visit:null},{...original,visit:null});
 assert.equal(run(f,"2027-06-01T00:00:00Z"),true);
 assert.deepEqual(s,original);
});
test("Planning caution requires exact physical destination; no sibling transfer",()=>{
 for(const change of [{name:"Wrong"},{address:"Elsewhere"},{reservationOnly:true},{environment:"indoor"},{website:"https://example.test/other"}]){
   const [f,s]=fixture();Object.assign(s,change);assert.equal(run(f),false);assert.equal(s.visit.notes.length,1);
 }
});
test("The actual Swedish supplemental refresh publishes the planning note without any operational status change",async()=>{
 const {refreshSwedishAmenities}=await import("../scripts/swedish-amenity-article.mjs");const [f,s]=fixture(),closure=structuredClone(s.closure);
 await refreshSwedishAmenities([f],new Map(),async()=>{throw Error("offline")},async()=>undefined,at,at.slice(0,10));
 assert.ok(s.visit.notes.includes(kampementPlanNote));assert.deepEqual(s.closure,closure);
});
