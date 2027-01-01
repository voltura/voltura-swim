import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshAdmission } from "../scripts/admission.mjs";
import { hudikRelaxEventUrl, parseHudikRelaxEvent } from "../scripts/hudik-relax-events-admission.mjs";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const ids=["hudik-bad-relax","delsbo-simhall"];
const eventRules=ids.flatMap(id=>rules[id].filter(r=>r.format==="hudikRelaxEvent2027"));
const page='<head><link rel="canonical" href="'+hudikRelaxEventUrl+'"></head><main><h1>Relaxkvällar på våra badhus</h1>'+
 '<div class="sv-text-portlet-content"><p>Under relaxkvällarna är badet endast öppet för dig som har bokat plats.</p>'+
 '<h2 id="h-HudikBadRelax">Hudik Bad &amp; Relax</h2><p>Datum: 29 oktober och 26 november 2026 samt 28 januari och 25 februari 2027<br>Tid: klockan 16.00–20.00<br>Bastusittningar med aufguss: klockan 17.00, 18.00 och 19.00<br>Pris: 250 kronor<br>Åldersgräns: från 16 år</p>'+
 '<h2 id="h-Delsbosimhall">Delsbo simhall</h2><p>Datum: 19 november 2026 och 18 mars 2027<br>Tid: klockan 17.00–20.00, insläpp klockan 16.30–17.00<br>Bastusittningar med aufguss: klockan 17.30 och 18.30<br>Pris: 140 kronor<br>Åldersgräns: från 16 år</p>'+
 '<h2 id="h-Bokadinplats">Boka din plats</h2><p>Bokningen öppnar fyra veckor före respektive relaxkväll. Din bokning är bindande och betalas direkt via Swish.</p>'+
 '<p>Du kan avboka och få pengarna tillbaka fram till sju dagar före relaxkvällen. Anmälan stänger 48 timmar före relaxkvällen.</p></div></main>';
test("each named Hudik or Delsbo reservation event has its own date, time and amount",()=>{
  const results=eventRules.map(rule=>parseHudikRelaxEvent(page,rule,"2027-01-01"));
  assert.deepEqual(results.map(r=>r.prices[0]),[
    "Förbokad relaxkväll 28 januari 2027 (från 16 år) – 250 kronor",
    "Förbokad relaxkväll 25 februari 2027 (från 16 år) – 250 kronor",
    "Förbokad relaxkväll 18 mars 2027 (från 16 år) – 140 kronor"
  ]);
  assert.match(results[2].terms[0],/17.00–20.00, insläpp 16.30–17.00/);
  assert.match(results[0].terms[0],/16.00–20.00. Aufguss 17.00, 18.00 och 19.00/);
  for(const result of results)assert.match(result.terms.join(" "),/inte ordinarie badentré.*48 timmar före.*sju dagar före/);
  for(const bad of [
    page.replace("28 januari","29 januari"),page.replace("Pris: 250 kronor","Pris: 140 kronor"),
    page.replace("Åldersgräns: från 16 år","Åldersgräns: från 18 år"),
    page.replace("48 timmar","24 timmar"),page.replace("Hudik Bad &amp; Relax</h2>","Delsbo simhall</h2>"),
    page.replace('<p>Datum: 29 oktober','<p hidden>Datum: 29 oktober')
  ])assert.throws(()=>parseHudikRelaxEvent(bad,eventRules[0],"2027-01-01"),/Hudik/);
  assert.throws(()=>parseHudikRelaxEvent(page,eventRules[0],"2027-01-29"),/Hudik/);
  assert.throws(()=>parseHudikRelaxEvent(page.replace("18 mars 2027","18 mars 2026"),eventRules[2],"2027-01-01"),/Hudik/);
});
test("official registered event rules preserve regular tariff and expire independently",async()=>{
  const fs=ids.map(id=>({id,sections:[{id}]})),wrong={id:"wrong",sections:[{id:ids[1]}]};
  const tax='<main><table><caption>Badentré</caption><tr><td>Vuxna</td><td>75 kronor</td></tr></table><table><caption>Badentré med relax</caption><tr><td>Vuxna</td><td>120 kronor</td></tr></table></main>';
  let failures=[];
  const attempt=async(label,work)=>{try{return await work()}catch(e){failures.push(e.message)}};
  let eventReads=new Set();
  const read=async url=>{if(url===hudikRelaxEventUrl){eventReads.add(url);return page}return tax;};
  await refreshAdmission([...fs,wrong],rules,new Map(),read,attempt,"2027-01-01T10:00:00Z","2027-01-01");
  const offers=fs.map(f=>f.sections[0].admission);
  assert.equal(offers[0].filter(x=>x.prices.length).length,4);
  assert.equal(offers[1].filter(x=>x.prices.length).length,2);
  assert.deepEqual(offers[0].find(x=>x.title==="Priser och badentré från januari 2027").prices,["Vuxna – 75 kronor"]);
  assert.deepEqual(offers[0].find(x=>x.title==="Badentré med relax från januari 2027").prices,["Vuxna – 120 kronor"]);
  assert.ok(failures.some(x=>x.includes("Incorrect Hudik relax event attachment")));
  assert.ok(!wrong.sections[0].admission.some(x=>x.title.startsWith("Relaxkväll")));
  const previous=new Map(fs.map(f=>[f.id,structuredClone(f.sections[0])]));
  await refreshAdmission(fs,rules,previous,read,attempt,"2027-01-29T10:00:00Z","2027-01-29");
  assert.ok(!fs[0].sections[0].admission.some(x=>x.title.includes("28 januari")));
  assert.ok(fs[0].sections[0].admission.some(x=>x.title.includes("25 februari")));
  const withdrawn=async url=>url===hudikRelaxEventUrl?page.replace("Pris: 140 kronor","Inställt"):tax;
  await refreshAdmission(fs,rules,previous,withdrawn,attempt,"2027-01-02T10:00:00Z","2027-01-02");
  assert.ok(!fs[1].sections[0].admission.some(x=>x.title.startsWith("Relaxkväll")));
  assert.equal(fs[0].sections[0].admission.filter(x=>x.title.startsWith("Relaxkväll")).length,2);
  assert.equal(eventReads.size,1);
});
