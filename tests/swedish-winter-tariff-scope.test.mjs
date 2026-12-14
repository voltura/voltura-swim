import assert from "node:assert/strict";
import test from "node:test";
import sources from "../data/admission-sources.json" with { type: "json" };
import {refreshAdmission} from "../scripts/admission.mjs";

const leksand = `<main><h2>Vad kostar det?</h2><div id="svid12_6e3d8d3718c8ad1173724b0f">
  <table><tr><th>Simhall/bad</th><th>Pris vuxen</th><th>Pris 3-18 år</th></tr>
  <tr><td>Enkelbesök</td><td>70 kr</td><td>45 kr</td></tr>
  <tr><td>3 månader</td><td>710 kr</td><td>465 kr</td></tr>
  <tr><td>6 månader</td><td>1330 kr</td><td>690 kr</td></tr>
  <tr><td>9 månader</td><td>1750 kr</td><td>–</td></tr>
  <tr><td>1 år</td><td>2120 kr</td><td>1000 kr</td></tr>
  <tr><td>Klippkort 12 gånger</td><td>700 kr</td><td>450 kr</td></tr></table></div></main>`;
const holje = '<main><h2>Entrépriser för bad</h2><table><tr><td>Vuxen 18 år</td><td>80 kr</td></tr></table></main>';

async function admission(id,html,date,previous,fail=false) {
  const section={id};
  await refreshAdmission([{name:id,sections:[section]}],sources,new Map(previous?[[id,previous]]:[]),
    async()=>{if(fail)throw Error("offline");return html;},
    async(_,read)=>{try{return await read();}catch{return undefined;}},
    date+"T05:30:00Z",date);
  return section;
}

test("Leksand eight pass cells plus adult-only nine months do not become single tickets",async()=>{
 const section=await admission("leksandshallen",leksand,"2026-12-14");
 assert.equal(section.admission.length,2);
 const [single,cards]=section.admission;
 assert.deepEqual(single.prices,["Enkelbesök (Pris vuxen) – 70 kr","Enkelbesök (Pris 3-18 år) – 45 kr"]);
 assert.equal(cards.prices.length,9);
 assert.equal(cards.prices.filter(p=>p.startsWith("9 månader")).length,1);
 assert.ok(cards.prices.every(p=>!p.startsWith("Enkelbesök")));
 const missing=await admission("leksandshallen",leksand.replace('1750 kr',''),"2026-12-14");
 assert.equal(missing.admission.length,1);
});

test("Holjebadet 2026-only ticket prices expire on the page and during an outage",async()=>{
 const prior=await admission("holjebadet",holje,"2026-12-31");
 assert.deepEqual(prior.admission[0].prices,["Vuxen 18 år – 80 kr"]);
 for(const fail of [false,true]) {
   const result=await admission("holjebadet",holje,"2027-01-01",prior,fail);
   assert.ok(result.admission.every(a=>a.prices.length===0));
 }
});
