import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {varbergCalendarPrices150,isVarbergCalendar150,cachedVarbergCalendar150} from "../scripts/swedish-varberg-calendar150.mjs";
const id="varbergs-kusthotell-spa",rule=rules[id].find(x=>x.format==="varbergCalendar150"),today="2027-01-02";
const rows=[
 {date:"2027-01-02",text:"2 545 Saturday, January 2, 2027 , 545 SEK",visible:true,disabled:false},
 {date:"2027-01-03",text:"3 495 Sunday, January 3, 2027 , 495 SEK",visible:true,disabled:false},
 {date:"2027-01-04",text:"4 395 Monday, January 4, 2027 , 395 SEK",visible:true,disabled:false},
 {date:"2027-01-05",text:"5 395 Tuesday, January 5, 2027 , 395 SEK",visible:true,disabled:false}
],data={title:"Day Spa – Varbergs Kusthotell",heading:"DAY SPA",rows};
test("dated exact Varberg daypass calendar shows observed examples not standing or guaranteed prices",()=>{
 assert.ok(isVarbergCalendar150(id,id,rule));assert.ok(!isVarbergCalendar150(id,"other",rule));
 assert.deepEqual(varbergCalendarPrices150(data,today).prices,["2027-01-02: dagspa från 545 kr","2027-01-03: dagspa från 495 kr","2027-01-04: dagspa från 395 kr"]);
 for(const alter of [x=>x.heading="HOTEL",x=>x.rows[0].visible=false,x=>x.rows[0].disabled=true,x=>x.rows[0].text=x.rows[0].text.replace("545 SEK","445 SEK"),x=>x.rows[0].date="2027-01-10",x=>x.rows.push(x.rows[0]),x=>x.rows[0].text=x.rows[0].text.replace("Saturday","Friday")]){
  const n=structuredClone(data);alter(n);assert.throws(()=>varbergCalendarPrices150(n,today));
 }
 assert.throws(()=>varbergCalendarPrices150(data,"2027-02-02"));
});
test("same-day reuse is bounded, exact, and does not renew timestamp",()=>{
 const prior={...varbergCalendarPrices150(data,today),title:rule.title,url:rule.url,scope:rule.heading,checkedAt:"2027-01-02T09:32:15Z"};
 assert.deepEqual(cachedVarbergCalendar150(rule,prior,"2027-01-02T10:00:00Z",today),prior);
 assert.equal(cachedVarbergCalendar150(rule,prior,"2027-01-02T11:33:00Z",today),undefined);
 assert.equal(cachedVarbergCalendar150(rule,prior,"2027-01-03T09:33:00Z","2027-01-03"),undefined);
 assert.equal(cachedVarbergCalendar150(rule,{...prior,prices:["2027-01-01: dagspa från 545 kr"]},"2027-01-02T10:00:00Z",today),undefined);
 assert.equal(cachedVarbergCalendar150(rule,{...prior,terms:["Other"]},"2027-01-02T10:00:00Z",today),undefined);
});
