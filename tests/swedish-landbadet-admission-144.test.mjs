import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isLandbadetStandingRule,parseLandbadetStandingArticles,landbadetOperatorUrl} from "../scripts/swedish-landbadet-admission-144.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="landbadet-uddevalla",day="2027-01-02",rule=rules[id].find(r=>r.format==="landbadetStanding144");
const own={canonical:rule.url,title:"Landbadet - Uddevalla kommun",digest:"f4f6b5f378b3d4b9f53c5e430675f0a9813e117683afa0829624ba84a70c10ac",text:"Sedan sommaren 2024 har föreningen Uddevalla Sim driftansvaret för Landbadet. Entré Dagsentré vuxen: 25 kronor Dagsentré barn, 2-17 år: 15 kronor Klippkort vuxen, 10 stycken entréer: 200 kronor Klippkort barn, 10 stycken entréer: 120 kronor Klippkort vuxen, 20 stycken entréer: 350 kronor Klippkort barn, 20 stycken entréer: 225 kronor"};
const club={canonical:landbadetOperatorUrl,title:"Landbadet — Föreningen Uddevalla Sim",digest:"030ecdf36cb03f819fd32e480956a60aa41890bbb86a6456ced09b1f7045986a",text:"Sedan sommaren 2024 har Uddevalla sim driftansvaret för Landbadet. Entréavgifter Dagsentré för vuxen, 25 kr Dagsentré för barn, 2-17 år, 15 kr Klippkort vuxen, 10 st entréer, 200 kr (20% rabatt) Klippkort barn, 10 st entréer, 120 kr (20% rabatt) Klippkort vuxen, 20 st entréer, 350 kr (25% rabatt) Klippkort barn, 20 st entréer, 225 kr (25% rabatt)"};
test("Landbadet current undated six matching fees preserve season uncertainty and membership-card scope",()=>{
 const a=parseLandbadetStandingArticles(own,club,rule,day);
 assert.deepEqual(a.prices,["Dagsentré vuxen – 25 kr","Dagsentré barn 2–17 år – 15 kr","10-kort vuxen – 200 kr","10-kort barn – 120 kr","20-kort vuxen – 350 kr","20-kort barn – 225 kr"]);
 assert.match(a.terms[0],/öppettider avser 2026/);assert.match(a.terms[0],/Ingen pris- eller öppningsgaranti/);
 assert.ok(isLandbadetStandingRule(id,id,rule));assert.ok(!isLandbadetStandingRule("wrong",id,rule));
 assert.throws(()=>parseLandbadetStandingArticles(own,club,rule,"2027-06-01"),/period/);
 for(const p of [{...club,text:club.text.replace("350 kr","360 kr")},{...club,digest:"changed"},{...club,canonical:own.canonical},{...club,title:"Wrong"}])assert.throws(()=>parseLandbadetStandingArticles(own,p,rule,day),/Changed/);
 for(const p of [{...own,text:own.text.replace("350 kronor","360 kronor")},{...own,digest:"changed"},{...own,canonical:club.canonical}])assert.throws(()=>parseLandbadetStandingArticles(p,club,rule,day),/Changed/);
});
test("Landbadet exact attachment and period, no old or previous prices on failed dual-source refresh",async()=>{
 const prev={id,admission:[{url:rule.url,title:rule.title,scope:rule.heading,checkedAt:day+"T06:36:49Z",...parseLandbadetStandingArticles(own,club,rule,day)}]};
 let reads=[],errors=[];
 const attempt=async(_,fn)=>{try{return await fn()}catch(e){errors.push(e.message);}};
 const fetch=async u=>{reads.push(u);throw Error("transport failure")};
 const wrong={id,admission:[]};
 await refreshAdmission([{id:"wrong",name:"Wrong",sections:[wrong]}],{[id]:[rule]},new Map(),fetch,attempt,day+"T10:30:00Z",day);
 assert.deepEqual(reads,[]);assert.ok(errors.some(x=>x.includes("Incorrect Landbadet")));
 for(const d of [day,"2027-06-01"]){let s={id};reads=[];await refreshAdmission([{id,name:"Landbadet",sections:[s]}],{[id]:rules[id]},new Map([[id,prev]]),fetch,attempt,d+"T10:30:00Z",d);assert.equal(s.admission?.length??0,0);assert.deepEqual(reads,d===day?[rule.url]:[])}
 let s={id};reads=[];const partial=async u=>{reads.push(u);if(u===rule.url)return '<html><head><title>Landbadet - Uddevalla kommun</title></head><body><main>Verified first page shape only</main></body></html>';throw Error("second source unavailable")};
 await refreshAdmission([{id,name:"Landbadet",sections:[s]}],{[id]:rules[id]},new Map([[id,prev]]),partial,attempt,day+"T10:30:00Z",day);
 assert.equal(s.admission?.length??0,0);assert.deepEqual(reads,[rule.url,landbadetOperatorUrl]);
});
