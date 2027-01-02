import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isOrmobadetStandingRule,parseOrmobadetStandingArticle} from "../scripts/swedish-ormobadet-admission-143.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="ormobadet",day="2027-01-02",[ordinary,hire]=rules[id].filter(r=>r.format==="ormobadetStanding143");
const sources=[
 {canonical:ordinary.url,title:"Utomhusbassäng Örmobadet - Konga | Visit Tingsryd",digest:"d89cd14d4fe572f5e9877d18693388bd2cc0ceccb39d4e48d550bc9042bb7b6e",text:"Prisinformation Barn 0-15 år - Gratis entré Personer 16+ - 25kr säsomgskort- 300kr"},
 {canonical:hire.url,title:"Utomhusbassäng Örmobadet - Konga - Tingsryds kommun",digest:"a615e11862f870309b07cffce0f267198a40cfb0e8199c732b0d4847bb18ccc6",text:"Företag och privatpersoner kan hyra badet utanför ordinarie öppettider för 200 kronor i timmen. Bokning görs i kiosken på Örmobadet eller till telefonnummer 073-676 27 79. Bokning kan endast göras då badet är öppet."},
];
test("Örmobadet preserves separate currently advertised ordinary and private hire price scopes",()=>{
 const a=parseOrmobadetStandingArticle(sources[0],ordinary,day),b=parseOrmobadetStandingArticle(sources[1],hire,day);
 assert.deepEqual(a.prices,["Barn 0–15 år – gratis entré","Personer från 16 år – 25 kr","Säsongskort – 300 kr"]);
 assert.deepEqual(b.prices,["Hyra hela badet utanför ordinarie öppettider – 200 kr/timme"]);
 assert.match(a.terms[0],/kontrollera 2027/i);assert.match(b.terms[0],/endast.*då badet är öppet/);
 for(const [i,r] of [ordinary,hire].entries()){
  assert.ok(isOrmobadetStandingRule(id,id,r));assert.ok(!isOrmobadetStandingRule("wrong",id,r));
  for(const p of [{...sources[i],text:"changed"},{...sources[i],digest:"changed"},{...sources[i],canonical:"https://wrong.example/"}])assert.throws(()=>parseOrmobadetStandingArticle(p,r,day),/Changed/);
  assert.throws(()=>parseOrmobadetStandingArticle(sources[i],r,"2027-06-01"),/period/);
 }
 assert.throws(()=>parseOrmobadetStandingArticle(sources[1],ordinary,day),/Changed/);
});
test("failed or expired Örmobadet exact scope never restamps/revives old tariff; wrong venue never fetches",async()=>{
 let reads=0,errors=0;
 const attempt=async(_,fn)=>{try{return await fn()}catch(e){if(/Incorrect Örmobadet/.test(e.message))errors++;}};
 await refreshAdmission([{id:"wrong",name:"Wrong",sections:[{id,admission:[]}]}],{[id]:[ordinary,hire]},new Map(),()=>{reads++;throw Error("unexpected read")},attempt,day+"T10:00:00Z",day);
 assert.equal(reads,0);assert.equal(errors,2);
 const prev={id,admission:[ordinary,hire].map((r,i)=>({title:r.title,url:r.url,scope:r.heading,checkedAt:day+"T06:02:40.031Z",...parseOrmobadetStandingArticle(sources[i],r,day)}))};
 for(const d of [day,"2027-06-01"]){const section={id};reads=0;await refreshAdmission([{id,name:"Örmobadet",sections:[section]}],{[id]:rules[id]},new Map([[id,prev]]),()=>{reads++;throw Error("failed read")},attempt,d+"T10:00:00Z",d);assert.equal(section.admission?.length??0,0);assert.equal(reads,d===day?2:0);}
});
