import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isSiljansnasCombinedRule,parseSiljansnasCombinedArticle} from "../scripts/swedish-siljansnas-admission-137.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="siljansnas-hotell-pool",[r]=rules[id],day="2027-01-02";
const page={canonical:r.url,title:"Om oss - Siljansnäs Hotell",digest:"8644a3de2b2e80777600bd26f5f2c76e7454cb6692381fd271713b98460f9fad",text:"Buffils Annas väg 18 Dagspass pool / gym 80:- Poolen är nu stängd för säsongen."};
test("Siljansnäs advertises combined day pass with explicit seasonal closure",()=>{
 assert.ok(isSiljansnasCombinedRule(id,id,r));
 const out=parseSiljansnasCombinedArticle(page,r,day);
 assert.deepEqual(out.prices,["Dagspass pool/gym – 80 kr"]);
 assert.match(out.terms[0],/stängd för säsongen/);
 assert.match(out.terms[1],/Ingen ny datumuppgift/);
 assert.throws(()=>parseSiljansnasCombinedArticle({...page,text:page.text.replace("80:-","90:-")},r,day),/Changed/);
 assert.throws(()=>parseSiljansnasCombinedArticle({...page,text:page.text.replace("stängd","öppen")},r,day),/Changed/);
 assert.throws(()=>parseSiljansnasCombinedArticle({...page,canonical:"https://siljansnashotell.se/"},r,day),/Changed/);
 assert.throws(()=>parseSiljansnasCombinedArticle(page,r,"2027-04-01"),/period/);
});
test("wrong facility never reads or publishes this exact advertised tariff",async()=>{
 let reads=0,errors=0;
 const sec={id,admission:[]};
 await refreshAdmission([{id:"wrong",name:"Wrong",sections:[sec]}],{[id]:[r]},new Map(),()=>{reads++;throw Error("unexpected read")},async(_,fn)=>{try{return await fn()}catch(e){if(/Incorrect Siljansnäs/.test(e.message))errors++;}},day+"T07:00:00Z",day);
 assert.equal(reads,0);assert.equal(errors,1);
});
