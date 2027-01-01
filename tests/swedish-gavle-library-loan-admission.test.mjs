import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshAdmission } from "../scripts/admission.mjs";
import { gavleLoanUrl,gavleLibraryUrl,collectGavleLibraryLoan } from "../scripts/gavle-library-loan-admission.mjs";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const id="fjarran-hojderbadet",rule=rules[id].at(-1);
const library='<head><link rel="canonical" href="'+gavleLibraryUrl+'"></head><main><h1>Stadsbiblioteket</h1><div><div><h2>Låna ett badkort</h2></div><a href="'+gavleLoanUrl+'">Låna ett badkort</a></div></main>';
const article='<head><link rel="canonical" href="'+gavleLoanUrl+'"></head><main><div class="entry-header"><h1>Låna ett badkort</h1>'+
 '<div class="post-excerpt">Nu kan familjer, barn och ungdomar bada helt kostnadsfritt på Fjärran Höjderbadet genom att låna ett badkort med sitt bibliotekskort. En satsning som ska göra det enklare att prova en ny aktivitet, både på egen hand och tillsammans med familjen.</div></div>'+
 '<div class="entry-content"><h3>Så fungerar det</h3><ul><li>Låna badkortet i receptionen på Stadsbiblioteket i Agnes Kulturhus.</li><li>Lånetid: 3 dagar.</li><li>Lämna tillbaka kortet på Stadsbiblioteket i Agnes Kulturhus.</li></ul>'+
 '<p>Allt som behövs är att besökaren har eller skaffar ett bibliotekskort. För barn under 17 år en krävs en målsman för att starta ett bibliotekskonto.</p>'+
 '<h3>Vilka badkort finns att låna?</h3><ul><li>Ungdomskortet – för en simkunnig ungdom 12–20 år (ska kunna simma 200 meter)</li>'+
 '<li>Familjekortet – gäller för:<ul><li>2 vuxna och 2 barn (7–11 år), eller</li><li>1 vuxen och 3 barn</li></ul></li></ul>'+
 '<p>Observera att antalet badkort är begränsat. Ett badkort gäller per person och får endast användas av den person som lånat det med sitt bibliotekskort.</p></div></main>';
const read=(l=library,a=article)=>async url=>{if(url===gavleLibraryUrl)return l;if(url===gavleLoanUrl)return a;throw Error("Unexpected source");};
test("Gävle current library link and exact Fjärran Höjder loan terms are required",async()=>{
 const offer=await collectGavleLibraryLoan(rule,read());
 assert.deepEqual(offer.prices,["Ungdomskort för simkunnig ungdom 12–20 år med lånat badkort – Fri entré","Familjebad med lånat badkort – Fri entré"]);
 assert.match(offer.terms.join(" "),/tre dagar.*Begränsat antal.*200 meter.*två vuxna och två barn \(7–11 år\), eller en vuxen och tre barn/);
 for(const bad of [
   article.replace("Fjärran Höjderbadet","Valbobadet"),article.replace("3 dagar","7 dagar"),
   article.replace("200 meter","100 meter"),article.replace("12–20 år","12–21 år"),
   article.replace("1 vuxen och 3 barn","1 vuxen och 4 barn"),
   article.replace("antalet badkort är begränsat","badkort finns alltid")
 ])await assert.rejects(collectGavleLibraryLoan(rule,read(library,bad)),/Gävle|Fjärran/);
 for(const bad of [library.replace('href="'+gavleLoanUrl+'"','href="https://example.test/"'),library.replace("<h2>","<h2 hidden>")])
 await assert.rejects(collectGavleLibraryLoan(rule,read(bad)),/Gävle/);
});
test("registered loan attaches only to Fjärran Höjder and does not survive current source removal",async()=>{
 const ordinaryUrl=rules[id][0].url;
 const ordinary='<main><table><tr><th>Åldersgrupp/kategori</th><th>Entrépris</th></tr><tr><td>Vuxen</td><td>170 kronor</td></tr></table></main>';
 const smallRules={[id]:[rules[id][0],rule]};
 const fs=[{id,sections:[{id}]}],wrong={id:"valbobadet",sections:[{id}]};
 const calls=[];const failures=[];const attempt=async(label,work)=>{try{return await work()}catch(e){failures.push(e.message)}};
 const reader=async url=>{calls.push(url);return url===ordinaryUrl?ordinary:read()(url);};
 await refreshAdmission([...fs,wrong],smallRules,new Map(),reader,attempt,"2027-01-01T10:00:00Z","2027-01-01");
 const offers=fs[0].sections[0].admission;
 assert.equal(offers.length,2);assert.deepEqual(offers[0].prices,["Vuxen – 170 kronor"]);assert.equal(offers[1].prices.length,2);
 assert.equal(calls.filter(u=>u===gavleLibraryUrl).length,1);assert.equal(calls.filter(u=>u===gavleLoanUrl).length,1);
 assert.equal(wrong.sections[0].admission.length,1);assert.ok(failures.some(x=>x.includes("Incorrect Gävle library loan attachment")));
 await refreshAdmission(fs,smallRules,new Map([[id,{id,admission:offers}]]),async url=>url===ordinaryUrl?ordinary:read(library.replace("Låna ett badkort","Borttaget"))(url),attempt,"2027-01-02T10:00:00Z","2027-01-02");
 assert.deepEqual(fs[0].sections[0].admission.map(x=>x.prices),[offers[0].prices]);
});
