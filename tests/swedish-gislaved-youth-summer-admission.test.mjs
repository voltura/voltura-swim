import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseGislavedYouthSummer,gislavedYouthUrl,gislavedYouthPage } from "../scripts/gislaved-youth-summer-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const names=["gislebadet","horsjobadet"];
const row=(a,b)=>'<tr><td><p>'+a+'</p></td><td><p>'+b+'</p></td></tr>';
const page='<head><link rel="canonical" href="'+gislavedYouthPage+'"></head><main><h1>Öppettider och priser Gislebadet och Hörsjöbadet</h1>'+
 '<div class="sv-text-portlet"><h2>Pris och avgifter från 1 januari 2027</h2></div><div><div id="svid12_6c7bb61c1851412f92b30a7a"><table><caption>Priser/inträde</caption>'+
 '<tr><th>Dagsbad</th><th>Pris</th></tr>'+row("Barn (0-6 år)","Avgiftsfritt")+row("Ungdom (7-19 år)","30 kronor")+row("Vuxen (20-66 år)","60 kronor")+row("Penionärer (67+ år)","45 kronor")+
 row("Sommarlovsbad 12 juni - 17 august - Ungdom (7-19 år)<br>Gislebadet måndagar och onsdagar fri entré<br>Övriga dagar vanlig badentré","Fri entré")+
 row("Sommarlovsbad 12 juni - 17 august - Ungdom (7-19 år)<br>Hörsjöbadet tisdagar och torsdagar<br>Övriga dagar vanlig badentré<br>","Fri entré")+
 row("Barn/ungdom under 10 år i badande vuxens sällskap. Icke simkunniga barn/ungdom oavsett ålder i badande vuxens sällskp.","")+"</table></div></div></main>";

test("exact 2027 public youth weekday eligibility stays venue specific and not general admission",()=>{
 for(const [id,days] of [[names[0],"måndagar och onsdagar"],[names[1],"tisdagar och torsdagar"]]){
  const rule=rules[id].find(x=>x.format==="gislavedYouthSummer");
  const offer=parseGislavedYouthSummer(page,rule,"2027-01-01");
  assert.deepEqual(offer.prices,["Ungdom 7–19 år – Fri entré "+days+" den 12 juni–17 augusti 2027"]);
  assert.match(offer.terms.join(" "),/Övriga dagar gäller vanlig badentré.*Kontrollera badets faktiska säsongsdatum/);
  for(const bad of [
    page.replace("från 1 januari 2027","från 1 januari 2026"),
    page.replace("Sommarlovsbad 12 juni","Sommarlovsbad 11 juni"),
    page.replace("måndagar och onsdagar","måndagar och torsdagar"),
    page.replace("Hörsjöbadet tisdagar","Gislebadet tisdagar"),
    page.replace("Övriga dagar vanlig badentré","Alla dagar fri entré"),
    page.replace("Ungdom (7-19 år)<br>Gislebadet","Ungdom (9-19 år)<br>Gislebadet"),
  ]) assert.throws(()=>parseGislavedYouthSummer(bad,rule,"2027-01-01"),/Gislaved/);
  assert.deepEqual(parseGislavedYouthSummer(page,rule,"2027-08-17"),offer);
  assert.throws(()=>parseGislavedYouthSummer(page,rule,"2027-08-18"),/rule/);
  assert.throws(()=>parseGislavedYouthSummer(page,rule,"2028-01-01"),/rule/);
 }
});

test("registered public admission preserves ordinary four tariff rows, refuses wrong attachment",async()=>{
 const fs=names.map(id=>({id,sections:[{id}]})),wrong={id:"wrong",sections:[{id:"gislebadet"}]};
 let calls=new Set(),failures=[];
 await refreshAdmission([...fs,wrong],rules,new Map(),async url=>{calls.add(url);assert.equal(url,gislavedYouthUrl);return page;},
 async(label,run)=>{try{return await run()}catch(e){failures.push(e.message)}},"2027-01-01T10:00:00Z","2027-01-01");
 for(const f of fs){
  const [normal,youth]=f.sections[0].admission;
  assert.equal(normal.prices.length,4);assert.match(normal.prices[2],/60 kronor/);
  assert.equal(youth.prices.length,1);assert.match(youth.scope,/Villkorad fri badentré/);
 }
 assert.equal(calls.size,1);
 assert.ok(failures.some(x=>x.includes("Incorrect Gislaved")));
 assert.ok(!wrong.sections[0].admission?.some(x=>x.title==="Sommarlovsbad för ungdomar 2027"&&x.prices.length));
});

test("both scoped youth offers expire after Aug17 without changing or retaining empty ordinary rows",async()=>{
 const fs=names.map(id=>({id,sections:[{id}]}));
 const refresh=async (prior,day)=>refreshAdmission(fs,rules,prior,async url=>{assert.equal(url,gislavedYouthUrl);return page;},async(_,run)=>run(),day+"T10:00:00Z",day);
 await refresh(new Map(),"2027-08-17");
 const prior=new Map(fs.map(f=>[f.id,structuredClone(f.sections[0])]));
 await refresh(prior,"2027-08-18");
 for(const f of fs){
  const old=prior.get(f.id).admission,now=f.sections[0].admission;
  assert.equal(old.length,2);assert.equal(now.length,1);
  assert.deepEqual(now[0].prices,old[0].prices);assert.deepEqual(now[0].terms,old[0].terms);
  assert.equal(now[0].title,old[0].title);assert.equal(now[0].url,old[0].url);
 }
});
