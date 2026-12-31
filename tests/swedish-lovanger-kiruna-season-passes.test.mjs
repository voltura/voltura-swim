import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const ids=["lovangers-badhus","vittangi-simhall","svappavaara-simhall"],stamp="2026-12-31T13:49:00Z";
const lovanger='<main><h1>Badhus Lövånger</h1><h3>PRISER</h3><ul><li>Vuxen 55 SEK</li><li>Barn 0-2 år: Gratis (med betalande förälder)</li><li>3-9 år: 20 SEK</li><li>10-17 år: 30 SEK</li></ul><p>Med reservation för ändring (okt 2025)</p><ul><li>15-kort 600:- Vuxen, 350 :- Barn</li><li>3 mån 700:- vuxen 400 :- Barn</li><li>6 mån 1000 :- vuxen, 500:- Barn</li><li>Årskort 1500:- vuxen (kort fryses under juli, aug)</li></ul><h3>Bastu</h3><p>Hyra 1950 kr</p></main>';
const table=(header,unit,typo)=>'<main><table><thead><tr><th>Badentré</th><th>'+header+'</th></tr></thead><tbody><tr><td>Barn och ungdom 7-20år</td><td>20'+unit+'</td></tr><tr><td>Vuxna</td><td>55'+unit+'</td></tr><tr><td>Säsongskort</td><td></td></tr><tr><td>Barn och '+(typo?"ungsom":"ungdom")+' 7-20år</td><td>300'+unit+'</td></tr><tr><td>Vuxna</td><td>800'+unit+'</td></tr><tr><td>Familjekort</td><td>1000'+unit+'</td></tr></tbody></table></main>';
const pages=[lovanger,table("Kronor"," kronor",false),table("Kr","",true)];
async function collect(id,html){
 const section={id};await refreshAdmission([{name:id,sections:[section]}],{[id]:rules[id]},new Map(),()=>Promise.resolve(html),async(_l,fn)=>{try{return await fn()}catch{return undefined}},stamp,"2026-12-31");return section.admission??[];
}
test("Lövånger pass rates and Kiruna village season cards retain ordinary ticket scope independently",async()=>{
 const entries=await Promise.all(ids.map((id,i)=>collect(id,pages[i])));
 assert(entries.every(rows=>rows.length===2));
 assert.deepEqual(entries[0][0].prices,["Vuxen 55 SEK","Barn 0-2 år: Gratis (med betalande förälder)","3-9 år: 20 SEK","10-17 år: 30 SEK"]);
 assert.deepEqual(entries[0][1].prices,["15-kort 600:- Vuxen, 350 :- Barn","3 mån 700:- vuxen 400 :- Barn","6 mån 1000 :- vuxen, 500:- Barn","Årskort 1500:- vuxen (kort fryses under juli, aug)"]);
 assert.deepEqual(entries[1][0].prices,["Barn och ungdom 7-20år – 20 kronor","Vuxna – 55 kronor"]);
 assert.deepEqual(entries[1][1].prices,["Barn och ungdom 7-20år – 300 kronor","Vuxna – 800 kronor","Familjekort – 1000 kronor"]);
 assert.deepEqual(entries[2][0].prices,["Barn och ungdom 7-20år (Kr) – 20 kr","Vuxna (Kr) – 55 kr"]);
 assert.deepEqual(entries[2][1].prices,["Barn och ungsom 7-20år (Kr) – 300 kr","Vuxna (Kr) – 800 kr","Familjekort (Kr) – 1000 kr"]);
 assert.equal((await collect(ids[1],pages[1].replace("Säsongskort","Annat"))).length,0);
});
