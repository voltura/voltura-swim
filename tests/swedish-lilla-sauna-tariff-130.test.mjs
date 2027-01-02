import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {lillaTariffUrl,lillaTariffFormat,isLillaTariffRule,cachedLillaTariff,parseLillaTariffVisible,readLillaTariffVisible} from "../scripts/swedish-lilla-sauna-tariff-130.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="lilla-sauna-sodermalm",rule=rules[id][0],at="2027-01-02T03:30:00Z",today="2027-01-02";
const facts={url:lillaTariffUrl,title:"Vedeldad bastu och kallbad på Södermalm | Lilla Sauna",heading:"Priser",headingBound:true,identity:true,tableCount:1,
 text:"Priserna gäller per bastu, inte per person.\n\n\t2 timmar\t3 timmar\nVardagar\nMån–tors\n\t680 kr\t870 kr\nHelger\nFre–sön\n\t850 kr\t1 150 kr",
 rows:[["","2 timmar","3 timmar"],["Vardagar\nMån–tors","680 kr","870 kr"],["Helger\nFre–sön","850 kr","1 150 kr"]]};
const expected=["Mån–tors, 2 timmar: 680 kr","Mån–tors, 3 timmar: 870 kr","Fre–sön, 2 timmar: 850 kr","Fre–sön, 3 timmar: 1 150 kr"];
const safe=async(_label,fn)=>{try{return await fn()}catch{return undefined}};
test("Exact visible owner price section is private whole-sauna hire; no guessed slots or incomplete rows",()=>{
 assert.ok(isLillaTariffRule(id,id,rule));assert.equal(isLillaTariffRule("other",id,rule),false);
 assert.deepEqual(parseLillaTariffVisible(facts).prices,expected);
 for(const change of [
  {...facts,identity:false},{...facts,headingBound:false},{...facts,tableCount:2},
  {...facts,title:"Other sauna"},{...facts,url:"https://example.test"},
  {...facts,text:facts.text.replace("per bastu, inte per person","per person")},
  {...facts,rows:facts.rows.slice(0,2)},{...facts,text:facts.text+" old discounted rate"},
  {...facts,rows:[facts.rows[0],["Vardagar","680 kr","870 kr"],facts.rows[2]]},
  {...facts,text:facts.text.replace("680 kr","0 kr"),rows:[facts.rows[0],["Vardagar Mån–tors","0 kr","870 kr"],facts.rows[2]]}
 ])assert.throws(()=>parseLillaTariffVisible(change));
 const changed=structuredClone(facts);changed.rows[1][1]="700 kr";changed.text=changed.text.replace("680 kr","700 kr");
 assert.equal(parseLillaTariffVisible(changed).prices[0],"Mån–tors, 2 timmar: 700 kr");
});
test("Exact real receipt seeds initial cache, complete prior preserves timestamp, expiry forces live check",()=>{
 const initial=cachedLillaTariff(id,id,rule,[],at);
 assert.equal(initial.checkedAt,"2027-01-02T00:19:37.394Z");assert.deepEqual(initial.prices,expected);
 assert.deepEqual(cachedLillaTariff(id,id,rule,[initial],"2027-01-02T14:30:00Z"),initial);
 assert.equal(cachedLillaTariff(id,id,rule,[initial],"2027-01-02T23:19:37.394Z"),undefined);
 assert.equal(cachedLillaTariff(id,id,rule,[],"2027-01-02T23:20:00Z"),undefined);
 assert.equal(cachedLillaTariff(id,id,rule,[{...initial,checkedAt:"2027-01-03T00:00:00Z"}],at),undefined);
 assert.equal(cachedLillaTariff(id,id,rule,[{...initial,scope:"per person"}],at),undefined);
 assert.equal(cachedLillaTariff(id,id,rule,[{...initial,prices:initial.prices.slice(0,3)}],at),undefined);
 assert.equal(cachedLillaTariff(id,id,rule,[initial,initial],at),undefined);
});
test("Real admission sweep uses only exact route and expiry, changed current prices or failed current source cannot restamp",async()=>{
 const s={id,admission:[]},f={id,name:id,sections:[s]};
 const ownRules={[id]:[rule]};
 await refreshAdmission([f],ownRules,new Map(),assert.fail,safe,at,today);
 const first=structuredClone(s.admission[0]);assert.deepEqual(first.prices,expected);assert.equal(first.checkedAt,"2027-01-02T00:19:37.394Z");
 await refreshAdmission([f],ownRules,new Map([[id,structuredClone(s)]]),assert.fail,safe,"2027-01-02T13:00:00Z",today);
 assert.deepEqual(s.admission[0],first);
 const changed=structuredClone(facts);changed.rows[1][1]="700 kr";changed.text=changed.text.replace("680 kr","700 kr");
 let downloads=0;
 await refreshAdmission([f],ownRules,new Map([[id,structuredClone(s)]]),async(u,format)=>{assert.equal(u,lillaTariffUrl);assert.equal(format,lillaTariffFormat);downloads++;return changed;},safe,"2027-01-02T23:30:00Z","2027-01-03");
 assert.equal(downloads,1);assert.equal(s.admission[0].checkedAt,"2027-01-02T23:30:00Z");assert.match(s.admission[0].prices[0],/700 kr/);
 await refreshAdmission([f],ownRules,new Map([[id,structuredClone(s)]]),async()=>{throw Error("source transport");},safe,"2027-01-03T23:00:00Z","2027-01-04");
 assert.deepEqual(s.admission[0].prices,[]);assert.equal(s.admission[0].checkedAt,"2027-01-02T23:30:00Z");
 const wrong={id:"other",name:"Other",sections:[{id}]};
 await refreshAdmission([wrong],ownRules,new Map(),assert.fail,safe,at,today);
 assert.equal(wrong.sections[0].admission,undefined);
});
test("Optional live exact primary visible table", {skip:!process.env.VOLTURA_LIVE_LILLA_SAUNA},async()=>{
 const live=await readLillaTariffVisible(lillaTariffUrl);assert.equal(parseLillaTariffVisible(live).prices.length,4);
});
