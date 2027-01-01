import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshAdmission } from "../scripts/admission.mjs";
import { hoganasFamilyLoanUrl,parseHoganasFamilyLoan } from "../scripts/hoganas-family-loan-admission.mjs";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const id="hoganas-sportcenter",rule=rules[id].at(-1);
const page='<head><link rel="canonical" href="'+hoganasFamilyLoanUrl+'"></head><main>'+
 '<div class="sv-text-portlet"><div class="sv-text-portlet-content"><h1 id="h-Lanabadkort">Låna badkort</h1></div></div>'+
 '<div class="sv-text-portlet"><div class="sv-text-portlet-content"><p>På Höganäs bibliotek kan du under 2027 låna ett badkort som ger din familj fri entré till simhallen på Höganäs sportcenter. Ni får bada så många gånger ni vill under sju dagar.</p></div></div>'+
 '<div class="sv-text-portlet"><div class="sv-text-portlet-content"><h2 id="h-Salanardukortet">Så lånar du kortet</h2>'+
 '<p>Besök Höganäs bibliotek Länk till annan webbplats, öppnas i nytt fönster. och fråga efter badkortet i disken. Du behöver ha fyllt 18 år och ha ett bibliotekskort. Det finns ett badkort, och du kan bara låna det när det är ledigt. Kortet går inte att reservera eller lägga undan.</p>'+
 '<p>När du lånar kortet får du ett kvitto som visar vilka datum det gäller. Lånetiden är sju dagar från den dag du lånar kortet.</p>'+
 '<h3 id="h-Vilkakanbadamedkortet">Vilka kan bada med kortet?</h3>'+
 '<p>Kortet gäller för en familj med högst två vuxna och fyra barn eller ungdomar upp till 18 år. På Höganäs sportcenter behöver barn under 12 år alltid ha en vuxen med sig. Det gäller också äldre barn som inte kan simma.</p>'+
 '<h3 id="h-Salamnardutillbakakortet">Så lämnar du tillbaka kortet</h3>'+
 '<p>Lämna tillbaka badkortet på Höganäs bibliotek senast det datum som står på lånekvittot. Det går inte att förlänga lånet. Om du inte lämnar tillbaka kortet i tid får du en digital påminnelse.</p></div></div></main>';
test("Höganäs library family loan is conditional free access, never ordinary free day tariff",()=>{
  const offer=parseHoganasFamilyLoan(page,rule,"2027-01-01");
  assert.deepEqual(offer.prices,["Familjebad med lånat badkort – Fri entré under sju dagar (2027)"]);
  assert.match(offer.terms.join(" "),/Högst två vuxna och fyra barn.*ett? enda badkort/i);
  assert.match(offer.terms.join(" "),/inte reserveras eller förlängas.*kortet är ledigt/);
  for(const bad of [
    page.replace("under 2027","under 2026"),page.replace("sju dagar","åtta dagar"),
    page.replace("Höganäs sportcenter","En annan simhall"),page.replace("fyra barn","fem barn"),
    page.replace("fyllt 18 år","fyllt 17 år"),page.replace("Kortet går inte att reservera","Kortet går att reservera"),
    page.replace("<p>Kortet gäller","<p hidden>Kortet gäller")
  ]) assert.throws(()=>parseHoganasFamilyLoan(bad,rule,"2027-01-01"),/Höganäs/);
  assert.throws(()=>parseHoganasFamilyLoan(page,rule,"2028-01-01"),/Höganäs/);
});
test("registered loan attaches only to Sportcenter and does not replace or persist ordinary charges",async()=>{
  const fs=[{id,sections:[{id}]}],wrong={id:"wrong",sections:[{id}]};
  const normal='<main><p>Vuxen 62 kr<br>Entré utan bad 41 kr<br>Familjebad 134 kr</p></main>';
  const attempt=async(label,work)=>{try{return await work()}catch(e){if(!/Incorrect Höganäs/.test(e.message))throw e;}};
  const read=async url=>url===hoganasFamilyLoanUrl?page:normal;
  await refreshAdmission([...fs,wrong],rules,new Map(),read,attempt,"2027-01-01T10:00:00Z","2027-01-01");
  const offers=fs[0].sections[0].admission;
  assert.equal(offers.length,2);
  assert.deepEqual(offers[0].prices,["Vuxen 62 kr","Entré utan bad 41 kr","Familjebad 134 kr"]);
  assert.equal(offers[1].prices.length,1);
  assert.equal(wrong.sections[0].admission.length,1);
  await refreshAdmission(fs,rules,new Map([[id,{id,admission:offers}]]),read,attempt,"2028-01-01T10:00:00Z","2028-01-01");
  assert.deepEqual(fs[0].sections[0].admission.map(x=>x.prices),[offers[0].prices]);
});
