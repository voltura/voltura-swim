import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isTorebodaAnnualRule,parseTorebodaAnnualArticle} from "../scripts/swedish-toreboda-admission-138.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="toreboda-simhall",[r]=rules[id],day="2027-01-02";
const page={"canonical":"https://toreboda.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bada-i-toreboda-kommun/simhallen/oppettider-och-priser-simhallen","title":"Öppettider och priser simhallen - Töreboda","digest":"f99bb2fa86c0984a3fee3b73685757ff4af1a3e14a64f732f54bfd562dcfe3fb","text":"Priser bad höstterminen 2026 Barn 0-5 år: 0 kronor. Barn 6-17 år: 40 kronor. Vuxen: 55 kronor. Pensionär: 40 kronor. 10-kort barn 6-17 år: 300 kronor. 10-kort vuxen: 510 kronor. 10-kort pensionär: 300 kronor. Årskort barn 6-17 år: 685 kronor. Årskort vuxen: 1190 kronor. Årskort pensionär: 685 kronor. Årskort familjekort:* 1505 kronor. *Familj = 2 vuxna och 3 barn, för extra barn, plus 100 kronor per barn. Priserna uppdateras varje år i augusti. Kontantfri verksamhet. Betala med kort eller Swish. Entrébiljett gäller vid ett badtillfälle á 2 timmar per öppningsdag, (detta gäller även besökare som löst årskort eller klippkort). Öppet köp samt bytesrätt tillämpas inte på löst entréavgift eller 10-kort. Uppdaterad: 11 december 2026 Besöksadress Töreboda simhall Kilsgatan 17 Avvikande öppettider vecka 51-1 16/12-13/1 inget pensionärsbad 23/12-28/12 stängt 29/12 öppet 09.00-13.00 lek och motion 30/12-6/1 stängt"};
test("Töreboda latest August tariff with actual January context; no new 2027 edition or hours inference",()=>{
 assert.ok(isTorebodaAnnualRule(id,id,r));const out=parseTorebodaAnnualArticle(page,r,day);
 assert.deepEqual(out.prices,["Barn 0–5 år – gratis","Barn 6–17 år – 40 kr","Vuxen – 55 kr","Pensionär – 40 kr","10-kort barn 6–17 år – 300 kr","10-kort vuxen – 510 kr","10-kort pensionär – 300 kr","Årskort barn 6–17 år – 685 kr","Årskort vuxen – 1 190 kr","Årskort pensionär – 685 kr","Årskort familj – 1 505 kr"]);assert.equal(out.terms.length,3);assert.match(out.terms[0],/inte en ny 2027 års taxa/);
 for(const text of [page.text.replace("55 kronor","56 kronor"),page.text.replace("varje år i augusti","varje år i januari"),page.text.replace("30/12-6/1 stängt","30/12-6/1 öppet")])assert.throws(()=>parseTorebodaAnnualArticle({...page,text},r,day),/Changed/);
 assert.throws(()=>parseTorebodaAnnualArticle({...page,digest:"changed"},r,day),/Changed/);assert.throws(()=>parseTorebodaAnnualArticle(page,r,"2027-04-01"),/period/);
});
test("wrong exact venue never fetches or attaches Töreboda tariff",async()=>{
 let reads=0,errors=0;await refreshAdmission([{id:"wrong",name:"Wrong",sections:[{id,admission:[]}]}],{[id]:[r]},new Map(),()=>{reads++;throw Error("unexpected read")},async(_,fn)=>{try{return await fn()}catch(e){if(/Incorrect Töreboda/.test(e.message))errors++;}},day+"T07:30:00Z",day);
 assert.equal(reads,0);assert.equal(errors,1);
});
