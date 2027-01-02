import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isVocoPartialRule,parseVocoPartialSpa,parseVocoReviewedArticle} from "../scripts/swedish-voco-partial-admission-131.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="voco-stockholm-kista-spa",[child,hotel]=rules[id];
const a={canonical:"",title:"Text | Voco Stockholm",digest:"289b5d7698c19ce284331854e368078c4f07910dd39cf7a621a4b564e1324e4f",text:"Children aged 4–15 are charged the child admission rate; guests aged 16+ are charged the adult rate. Children under 16 may visit the spa only until 18:00. Children aged 15 and under must be supervised by an accompanying adult aged 18+ throughout their visit. Children aged 0–3 are admitted free of charge. External visitors have an allocated visit of 2 hours. Advance booking is recommended; walk-ins are welcome subject to availability."};
const b={canonical:"",title:"Spa & Gym | Voco Stockholm",digest:"186adc2c25600a67d05993b149f5646612c99e202994f8e6b5d6f0a01cb5f727",text:"Spa & Wellness ADD ON for Hotel Guests As our valued hotel guest, you can enjoy a special discounted spa rate starting from just 195 SEK per visit. Please note that hotel guest discounts do not apply on public holidays, when the standard rate of 495 SEK per person applies. Spa & Wellness for External Visitors Pricing: All prices are subject to change."};
test("reviewed Voco child terms and hotel-only add-on amounts remain separate",()=>{
 assert(isVocoPartialRule(id,id,child));assert(isVocoPartialRule(id,id,hotel));
 assert.deepEqual(parseVocoReviewedArticle(a,child).prices,["Barn 0–3 år: fri entré"]);
 const h=parseVocoReviewedArticle(b,hotel);assert.deepEqual(h.prices,["Hotellgäst – spatillägg från 195 kr/besök","Hotellgäst – allmän helgdag, ordinarie taxa 495 kr/person"]);
 assert.match(h.terms[1],/inte verifierat ordinarie/);assert.match(parseVocoReviewedArticle(a,child).terms[0],/4–15 år/);
 assert.throws(()=>parseVocoReviewedArticle({...b,text:b.text.replace("195 SEK","295 SEK")},hotel),/Changed exact/);
 assert.throws(()=>parseVocoReviewedArticle({...b,digest:"changed"},hotel),/source identity/);
 assert.throws(()=>parseVocoReviewedArticle({...a,canonical:"https://example.test/spa"},child),/source identity/);
 assert.throws(()=>parseVocoPartialSpa("<title>Text | Voco Stockholm</title><main>"+a.text+"</main>",child),/source identity/);
 assert(!isVocoPartialRule("unrelated",id,child));assert(!isVocoPartialRule(id,"other",hotel));
});
test("Voco exact route refuses transfer before fetch",async()=>{
 let reads=0,errors=0;const section={id,admission:[]};
 await refreshAdmission([{id:"other",name:"Unrelated",sections:[section]}],{[id]:[child,hotel]},new Map(),()=>{reads++;throw Error("unexpected");},async(_,fn)=>{try{return await fn()}catch(e){assert.match(e.message,/Incorrect Voco/);errors++;}}, "2027-01-02T04:00:00Z","2027-01-02");
 assert.equal(reads,0);assert.equal(errors,2);assert.equal(section.admission,undefined);
});
