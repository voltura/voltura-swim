import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {collectPiggelinsContinuing140} from "../scripts/piggelins-continuing-140.mjs";
const rule=rules["piggelins-martenslund"].at(-1),customer="https://www.piggelins.se/kund/",enrolment="https://www.piggelins.se/anmalan/",day="2027-01-02";
const articles={
 [rule.url]:{title:"Lämna besked om kommande kursstart - Piggelins barnsim",digest:"fbc17327944fce9de3773ef6cf57e2223038cbeed0ee80da978ae69a608b345c",text:"för er som simmar i Malmö, Lund och Lomma. Nästa kurs startar vecka 3, 2027, och består av nio simtillfällen. Kostnaden är 2110 kr. fortsätta simma på samma dag och tid som tidigare och kommer faktureras för detta."},
 [customer]:{title:"Kundsidan - Piggelins barnsim",digest:"63580aa8d09d81dba29af4e756efb11dafd5f8a91b6d773db5477e33759fb29e",text:"Datum för avanmälan Rönnen, Mårtenslund & Habo gård. Vi har nu öppnat bokningen för kursen som pågår mellan vecka 3-11, 2027, i Malmö, Lund och Lomma."},
 [enrolment]:{title:"Boka babysim och simskola - Piggelins barnsim",digest:"cf07ba7ae5e348a50cb4ac5b36c11769feebdab3f6f42cb3dc2f4a1c3e480749",text:"Det går nu att boka till kursstarten vecka 3, 2027. Det här steget har vi endast på Mårtenslund."}
};
test("Mårtenslund current continuing course price is not ordinary entrance, newly enrolled or senior price",async()=>{
 const v=await collectPiggelinsContinuing140(rule,async url=>url,day,u=>articles[u]);
 assert.deepEqual(v.prices,["Fortsättande kursdeltagare, nio simtillfällen – 2 110 kr"]);
 assert.match(v.terms.join(" "),/inte vanlig badentré eller bekräftad avgift för nyanmälda.*Aktuellt pris för pensionärsbad 2027 är inte bekräftat/);
 assert.equal(rules["piggelins-martenslund"][0].validTo,"2026-12-17");
 assert.ok(!rules["piggelins-ronnen"].some(r=>r.format==="piggelinsContinuing140"));
 assert.deepEqual(await collectPiggelinsContinuing140(rule,assert.fail,"2027-03-22"),{prices:[],terms:[]});
 await assert.rejects(collectPiggelinsContinuing140(rule,async url=>url,day,u=>({...articles[u],digest:"changed"})),/Unverified/);
 await assert.rejects(collectPiggelinsContinuing140(rule,async url=>url,day,u=>({...articles[u],text:articles[u].text.replaceAll("Mårtenslund","Rönnen")})),/named Mårtenslund/);
 await assert.rejects(collectPiggelinsContinuing140({...rule,heading:"Ordinarie pensionärsbad"},assert.fail,day),/Unexpected/);
});
