import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isTjornbroStandingRule,parseTjornbroStandingArticle} from "../scripts/swedish-tjornbro-admission-143.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="tjornbro-arena-pool",day="2027-01-02",rule=rules[id][0],page={"canonical":"https://tjornbroarena.se/aktiviteter/pool-och-bastu/","title":"Pool och bastu - Njut av bad och bastu hos oss","digest":"b968eb5e838efac1523622119f6d9a2ee89939147378c7f5f9e6adae86f5bd90","text":"Betalande gäster = de som badar. Övriga är välkomna in i poolområdet utan kostnad. 100 kr per person. Barn under 2 år är gratis. Ungdomar under 15 år får endast vistas vid poolen med målsmans närvaro, 75 kr per person för motionsimning. 10-kort för motionssimning 500 kr. Medföljande vuxna/barn som inte badar har fri entré. Barn under 2 år badar gratis. Ungdomar under 15 år får endast vistas vid poolen med målsmans närvaro. 65 kr per person för motionsimning. 10-kort för motionssimning 500 kr."};
test("Tjörnbro exact standing season fees omit conflicting single motionsim row",()=>{
 const a=parseTjornbroStandingArticle(page,rule,day);
 assert.deepEqual(a.prices,["Badbiljett – 100 kr/person","Barn under 2 år – gratis","10-kort för motionssimning – 500 kr"]);
 assert.match(a.terms[2],/65 respektive 75 kr/);
 assert.match(a.terms[0],/ännu inte synlig/i);
 assert.ok(isTjornbroStandingRule(id,id,rule));assert.ok(!isTjornbroStandingRule("wrong",id,rule));
 for(const p of [{...page,text:page.text.replace("65 kr","85 kr")},{...page,digest:"changed"},{...page,canonical:"https://wrong.example/"}])assert.throws(()=>parseTjornbroStandingArticle(p,rule,day),/Changed/);
 assert.throws(()=>parseTjornbroStandingArticle(page,rule,"2027-06-01"),/period/);
});
test("Tjörnbro exact source failure or expiry does not restamp last good, wrong venue no fetch",async()=>{
 let reads=0,errors=0;
 const attempt=async(_,fn)=>{try{return await fn()}catch(e){if(/Incorrect Tjörnbro/.test(e.message))errors++;}};
 await refreshAdmission([{id:"wrong",name:"Wrong",sections:[{id,admission:[]}]}],{[id]:[rule]},new Map(),()=>{reads++;throw Error("unexpected read")},attempt,day+"T10:00:00Z",day);
 assert.equal(reads,0);assert.equal(errors,1);
 const prev={id,admission:[{title:rule.title,url:rule.url,scope:rule.heading,checkedAt:day+"T06:16:03.700Z",...parseTjornbroStandingArticle(page,rule,day)}]};
 for(const d of [day,"2027-06-01"]){const section={id};reads=0;await refreshAdmission([{id,name:"Tjörnbro",sections:[section]}],{[id]:[rule]},new Map([[id,prev]]),()=>{reads++;throw Error("failed read")},attempt,d+"T10:00:00Z",d);assert.equal(section.admission?.length??0,0);assert.equal(reads,d===day?1:0);}
});
