import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseOxieAdmission } from "../scripts/oxie-current-admission.mjs";

const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8")).oxievangsbadet;
const rule=key=>rules.find(r=>r.oxieProduct===key);
const table=arr=>"<table>"+arr.map((row,i)=>"<tr>"+row.map(c=>i?"<td>"+c+"</td>":"<th>"+c+"</th>").join("")+"</tr>").join("")+"</table>";
const panel=(heading,content)=>'<div class="sv-text-portlet-content"><h2>'+heading+"</h2>"+content+"</div>";
const page=(key,name,html,date="2027-01-01")=>'<head><title>'+name+' - Malmö stad</title><link rel="canonical" href="'+rule(key).url+'"></head><main><h1>'+name+'</h1>'+html+'<time datetime="'+date+'T00:00:01+01:00">'+date+'</time></main>';
const bath=page("bath","Pris engångsbesök",panel("Pris för bad","<p>Du får tillgång till Oxievångsbadets bassänger.</p>"+table([
  ["Engångsbesök","Vuxen 18+","Ungdom 12–17","Barn 4–11","Barn 0–3"],
  ["Bad","90 kr","40 kr","25 kr","0 kr"],
  ["Bad helgfri måndag–fredag fram till 14.00","60 kr","25 kr","15 kr","0 kr"],
  ["Babybad drop-in","Entrépris","-","-","40 kr"],
])));
const water=page("water","Vattenträning",'<p>Vårens schema gäller vecka 3–17, från 18 januari till 29 april 2027.</p><p>Observera att det inte går att boka något av våra pass. Anmälan och betalning sker direkt i receptionen.</p>'+panel("Pris för vattenträning",'<p>Gäller för vattengympa och cirkelträning. Vårterminen avser vecka 3–17.</p>'+table([
  ["Pris för vattenträning","Vuxen 18+","Ungdom 12–17"],["Ett pass i veckan, terminskort","800 kr","-"],["Drop-in","90 kr","50 kr"],
])),"2026-12-21");
const relax=page("relax","Relaxkvällar drop in",'<p>Unna dig en skön stund med både avkoppling och motion. Simma till lugn musik och levande ljus och koppla av med bastu i saunaträdgården. Kvällarna hålls från augusti till maj.</p><p>Badet öppnar upp dörrarna enbart för er relaxgäster, 18 år eller äldre.</p><p>Onsdagar och fredagar (helgfria dagar), klockan 16.30–20.30.</p><p>Inställt sista fredagen i varje månad då vi erbjuder familjerelaxkväll istället.</p>'+panel("Pris för relaxkväll",table([["Pris för relaxkväll","Vuxen 18+"],["Engångsbesök","150 kr"],["Flergångskort relaxkväll – 10 gånger (giltigt 1 år)","1 125 kr"]])));
const family=page("family","Familjerelax drop in",'<p>Välkommen till våra mysiga familjerelaxkvällar! Ta med familjen och skapa nya avkopplande traditioner. Ingen föranmälan krävs – bara kom som ni är!</p><p>Den sista fredagen varje månad har vi relaxkväll där hela familjen är välkommen. En skön stund där stora och små kan njuta av bad och bastu.</p><p>Badet är endast öppet för relaxgäster under kvällen.</p>'+panel("Pris","<ul><li>Vuxen (från 18 år): 150 kr</li><li>Ungdom (12-17 år): 40 kr</li><li>Barn (4-11 år): 25 kr</li></ul>"));
const parse=(html,key,today="2027-01-01")=>parseOxieAdmission(html,rule(key),today);
test("Oxie current all-age bath excludes disputed weekday discount; babybad remains a separate paid activity",()=>{
  assert.deepEqual(parse(bath,"bath").prices,["Vuxen 18+ – 90 kr","Ungdom 12–17 – 40 kr","Barn 4–11 – 25 kr","Barn 0–3 – 0 kr"]);
  assert.deepEqual(parse(bath,"baby").prices,["Barn 0–3 – 40 kr"]);
  assert.match(parse(bath,"baby").terms[0],/Vuxen betalar entrépris/);
  assert.throws(()=>parse(bath.replaceAll("2027-01-01","2026-12-31"),"bath"),/edition/);
  assert.throws(()=>parse(bath.replace("Barn 0–3","Barn 0–5"),"bath"),/rows/);
  assert.throws(()=>parse(bath.replace("Entrépris","0 kr"),"baby"),/condition/);
});
test("Oxie drop-in active water training and relax prices preserve audience, seasonal dates and eligibility",()=>{
  assert.deepEqual(parse(water,"water").prices,["Vuxen 18+ – 90 kr","Ungdom 12–17 – 50 kr"]);
  assert.match(parse(water,"water").terms[0],/18 januari–29 april 2027/);
  assert.deepEqual(parse(water,"water","2027-04-30").prices,[]);
  assert.throws(()=>parse(water.replace("18 januari till 29 april 2027","18 januari till 29 april 2026"),"water"),/scope/);
  assert.deepEqual(parse(relax,"relax").prices,["Vuxen 18+ – 150 kr"]);
  assert.match(parse(relax,"relax").terms[0],/inte sista fredagen/);
  assert.throws(()=>parse(relax.replace("18 år eller äldre","16 år eller äldre"),"relax"),/condition/);
  assert.deepEqual(parse(family,"family").prices,["Vuxen från 18 år – 150 kr","Ungdom 12–17 år – 40 kr","Barn 4–11 år – 25 kr"]);
  assert.throws(()=>parse(family.replace("4-11 år","0-11 år"),"family"),/audience/);
  assert.throws(()=>parse(family.replace("Familjerelax drop in - Malmö stad","Annat bad"),"family"),/edition/);
});
