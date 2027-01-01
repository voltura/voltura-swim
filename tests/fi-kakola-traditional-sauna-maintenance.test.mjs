import test from "node:test";
import assert from "node:assert/strict";
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
const id="fi-kakola-spa",url="https://kakolaspa.fi/perinteinen-sauna-poissa-kaytosta-7-1/",at="2027-01-01T09:39:00Z";
const get=()=>({id,municipalityCode:"853",sections:[{id,name:"Kakola Spa",environment:"indoor",address:"Graniittilinnankatu 2 F, 20100 Turku",website:"https://kakolaspa.fi/info/",notices:[],sources:{},visit:{notes:[],links:[]},amenities:{sauna:{available:true}},hours:[{kind:"swim"}],exceptions:[],pools:[]} ]});
const apply=(f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);
test("Kakola traditional sauna maintenance Jan7 stays exact and preserves the other spa offerings",()=>{
 const f=get(),s=f.sections[0],before=structuredClone(s);
 apply(f);const n=s.notices.find(n=>n.url===url);
 assert.equal(n.from,"2027-01-07");assert.equal(n.to,"2027-01-07");assert.match(n.text,/8\.1\./);assert.match(n.text,/vain kyseistä saunaa/);
 for(const key of ["amenities","hours","exceptions","pools","closure","visit","sources"])assert.deepEqual(s[key],before[key]);
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.url===url);assert.deepEqual(page.keys,["visitor"]);
 assert.throws(()=>applyFinnishVisitorPage(page,s,"<html><title>Changed article</title><article>Changed text</article></html>",at),/changed/);assert.equal(s.notices.length,1);
 apply(f);assert.equal(s.notices.length,1);
 const early=get();apply(early,"2027-01-01T09:30:00Z");assert.equal(early.sections[0].notices.length,0);
 const expired=get();apply(expired,"2027-01-08T00:00:00Z");assert.equal(expired.sections[0].notices.length,0);
 const wrong=get();wrong.sections[0].address="Other address";apply(wrong);assert.equal(wrong.sections[0].notices.length,0);
});
