import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {collectJan1ApprovedMunicipalAdmission, isJan1ApprovedMunicipalOwner, cachedJan1ApprovedMunicipalAdmission} from "../scripts/jan1-approved-municipal-admission.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";

const id="duveholmshallens-simhall", rule=rules[id].at(-1), today="2027-01-01";
const docs=new Map([
  ["https://www.katrineholm.se/download/18.63d976d91a22c6710a198/1796042666556/Kommunfullm%C3%A4ktiges%20protokoll%202026-11-16.pdf","3e30d6a3a94b4551bb1d04953ea4d6c2a2ff9491b8303c5a6a65cb60c8857400"],
  [rule.url.split("#")[0],"735c6c3ac11056f63159f14c0051d0dcbceeaa7c892c23411e5205436e32d663"]
]);
const read=async(url,format)=>{assert.equal(format,"bytes");assert(docs.has(url));return docs.get(url);};
const expected=["Barn 0–7 år – 20 kr","Ungdom 8–17 år – 55 kr","Vuxen – 80 kr"];

test("Katrineholm exact adopted 2027 tariff and signed decision establish ordinary single entry, not passes",async()=>{
 const a=await collectJan1ApprovedMunicipalAdmission(rule,read,today,x=>x);
 assert.deepEqual(a.prices,expected);
 assert.match(a.terms[0],/16 november 2026 § 132.*1 januari 2027/);
 assert(isJan1ApprovedMunicipalOwner(id,id,rule));
 assert(!isJan1ApprovedMunicipalOwner("other",id,rule));
 for(const bad of docs.keys()) await assert.rejects(collectJan1ApprovedMunicipalAdmission(rule,async url=>url===bad?"changed":docs.get(url),today,x=>x),/changed/);
 for(const when of ["2026-12-31","2028-01-01"]) assert.deepEqual(await collectJan1ApprovedMunicipalAdmission(rule,async()=>assert.fail("out of period read"),when,x=>x),{prices:[],terms:[]});
 assert.equal(rules[id][0].validTo,"2026-12-31");
 await assert.rejects(collectJan1ApprovedMunicipalAdmission({...rule,heading:"Family pass"},read,today,x=>x),/owner/);
 const old={title:rule.title,url:rule.url,scope:rule.heading,checkedAt:"2027-01-01T01:00:00Z",...a};
 assert.equal(cachedJan1ApprovedMunicipalAdmission(id,rule,old,"2027-01-01T02:00:00Z",today),old);
 assert.equal(cachedJan1ApprovedMunicipalAdmission(id,rule,old,"2027-01-02T00:00:00Z","2027-01-02"),undefined);
 const venue={id,name:"Duveholmshallen",sections:[{id}]};
 await refreshAdmission([venue],{[id]:[rule]},new Map([[id,{admission:[old]}]]),async()=>assert.fail("exact previous result must not fetch"),async(_,run)=>run(),"2027-01-01T02:00:00Z",today);
 assert.deepEqual(venue.sections[0].admission,[old]);
});
