import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isFalsterboStandingRule,parseFalsterboStandingArticle} from "../scripts/swedish-falsterbo-admission-142.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="falsterbo-utomhuspool",r=rules[id].find(x=>x.format==="falsterboStanding142"),day="2027-01-02";
const page={canonical:r.url,title:"Falsterbo utomhuspool | Vellinge kommun",digest:"2be23559d6fa8848a7b4e3692221dac705d33694b819ea169bbb4e5bd33e405f",text:"Badet drivs av Vellinge-Näsets simklubb. Här hittar du information om öppettider, priser och kontaktuppgifter. Öppettider Badet är stängt. Priser Tabellen visar entrépriser för Falsterbo utomhuspool. Entré 5-kort 0-3 år Gratis 4-17 år 25 kr 100 kr Vuxen (18+) 35 kr 150 kr Badet är kontantfritt – betala med kort eller Swish. Badregler Barn under 12 år får endast bada i vuxet sällskap. Alla som går in på området betalar entré. Adress: Bävervägen 2, 239 41 Skanör Senast uppdaterad: 21 oktober 2026"};
test("Falsterbo undated published ordinary rates without implying current opening or season price",()=>{
 assert.ok(isFalsterboStandingRule(id,id,r));const out=parseFalsterboStandingArticle(page,r,day);
 assert.deepEqual(out.prices,["Entré barn 0–3 år – gratis","Entré barn och ungdom 4–17 år – 25 kr","Entré vuxen (18+) – 35 kr","5-kort barn och ungdom 4–17 år – 100 kr","5-kort vuxen (18+) – 150 kr"]);assert.equal(out.terms.length,2);assert.match(out.terms[0],/stängt för säsongen/);
 for(const text of [page.text.replace("35 kr","36 kr"),page.text.replace("Badet är stängt.","Badet är öppet."),page.text.replace("5-kort","10-kort")])assert.throws(()=>parseFalsterboStandingArticle({...page,text},r,day),/Changed/);
 assert.throws(()=>parseFalsterboStandingArticle({...page,digest:"changed"},r,day),/Changed/);assert.throws(()=>parseFalsterboStandingArticle(page,r,"2027-06-01"),/period/);
});
test("wrong exact venue never fetches Falsterbo rates; expired or failed new source does not revive old tariff",async()=>{
 let reads=0,errors=0;
 const attempt=async(_,fn)=>{try{return await fn()}catch(e){if(/Incorrect Falsterbo/.test(e.message))errors++;}};
 await refreshAdmission([{id:"wrong",name:"Wrong",sections:[{id,admission:[]}]}],{[id]:[r]},new Map(),()=>{reads++;throw Error("unexpected read")},attempt,day+"T09:30:00Z",day);
 assert.equal(reads,0);assert.equal(errors,1);
 const prev={id,admission:[{title:r.title,url:r.url,checkedAt:day+"T05:48:07.743Z",scope:r.heading,...parseFalsterboStandingArticle(page,r,day)}]};
 for(const currentDay of [day,"2027-06-01"]){const section={id};reads=0;await refreshAdmission([{id,name:"Falsterbo utomhuspool",sections:[section]}],{[id]:rules[id]},new Map([[id,prev]]),()=>{reads++;throw Error("failed read")},attempt,currentDay+"T09:30:00Z",currentDay);assert.equal(section.admission?.length??0,0);assert.equal(reads,currentDay===day?1:0);}
});
