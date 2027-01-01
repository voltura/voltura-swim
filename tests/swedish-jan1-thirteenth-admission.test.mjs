import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {refreshAdmission} from "../scripts/admission.mjs";
import {collectVilanOutdoorDay} from "../scripts/vilan-outdoor-admission.mjs";
import {collectCommonSeasonalOutdoorAdmission,isCommonSeasonalOutdoorOwner} from "../scripts/common-seasonal-outdoor-admission.mjs";
import {collectKusthotelletSpaBrunch} from "../scripts/kusthotellet-spa-brunch-admission.mjs";
import {collectJan1ApprovedMunicipalAdmission} from "../scripts/jan1-approved-municipal-admission.mjs";
const today="2027-01-01",stamp=today+"T04:30:00Z";
const page=(u,body)=>'<html><head><link rel="canonical" href="'+u+'"></head><body>'+body+'</body></html>';
const table=rows=>'<table>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join("")+'</tr>').join("")+'</table>';
const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined}};

test("Borgholm current 2027 public day price is isolated from annual and private sauna products",async()=>{
 const r=rules["borgholms-kallbadhus"][0],id="borgholms-kallbadhus";
 const html='<div class="page-content"><h1>Kallbadhuset</h1><h2>Priser 2027</h2>'+table([["Dagskort","90 kr"],["Årskort","700 kr"],["Familjekort","1150 kr"],["Hyra av bastu per timme","110 kr"]])+'</div>';
 const read=async s=>{const section={id};await refreshAdmission([{id,name:id,sections:[section]}],{[id]:[r]},new Map(),async()=>s,attempt,stamp,today);return section.admission?.[0]?.prices??[]};
 assert.deepEqual(await read(html),["Dagskort – 90 kr"]);
 assert.deepEqual(await read(html.replace("Priser 2027","Priser 2026")),[]);
 assert.deepEqual(await read(html.replace("Kallbadhuset","Annan anläggning")),[]);
});

test("Vilanbadet outdoor summer pool shares named current 2027 facility ticket, excluding sauna product",async()=>{
 const r=rules["vilanbadet-utomhusbad"][0],v="https://www.skara.se/vilansfritidsomrade/vilanbadet.1397.html",d="https://www.skara.se/vilansfritidsomrade/vilanbadet/ombadhusetochutomhusbadet.1404.html";
 const venue=page(v,'<h1>Vilanbadet</h1><p>Här möts du av vår trevliga personal som hjälper dig med både entré och svarar.</p><p>Här hittar du öppettiderna för badhuset, motionsrum och utomhusbadet.</p><a href="'+r.url+'">Priser</a><a href="'+d+'">Om badhuset och utomhusbadet</a>');
 const details=page(d,'<h1>Om Vilanbadet i Skara</h1><h2>Utomhusbad</h2><p>Skåpen låses och öppnas med armbandet som du får i samband med entrén.</p><p>Leksaker till både inomhus- och utomhusbad</p>');
 const rows=[["3-15 år","42 kronor"],["16-17 år","73 kronor"],["Vuxen","107 kronor"],["Pensionär/studerande","86 kronor"],["Familj/grupp","266 kronor"],["Bastu Aufguss","30 kronor"]];
 const tariff=page(r.url,'<h3>Engångsentré 2027</h3><p>Entré för familj/grupp avser 1 vuxen + 4 barn eller 2 vuxna + 3 barn.</p>'+table(rows).replace('<table>','<table><caption>Engångsentré 2027</caption>'));
 const read=(p=tariff,s=details)=>async u=>u===r.url?p:u===d?s:venue;
 const offer=await collectVilanOutdoorDay(r,read(),today);
 assert.deepEqual(offer.prices,["3-15 år – 42 kronor","16-17 år – 73 kronor","Vuxen – 107 kronor","Pensionär/studerande – 86 kronor","Familj/grupp – 266 kronor"]);
 assert.match(offer.terms[0],/ingen separat utebadstaxa/);
 await assert.rejects(collectVilanOutdoorDay(r,read(tariff.replaceAll("2027","2026")),today),/current/);
 await assert.rejects(collectVilanOutdoorDay(r,read(tariff,details.replace("Utomhusbad","Annat bad")),today),/scope/);
});

test("Ugglebadet and Lågedammsbadet require explicit common indoor/outdoor scope, canonical pages, and unique single-visit rows",async()=>{
 for(const [id,facility,venue,body,prices] of [
  ["ugglebadet-utomhus","ugglebadet","https://www.ugglebadet.se/bad/","<h1>Bad</h1><p>På Ugglebadet har vi öppet i två olika säsonger, ute och inhomhussäsong.</p><h3>Utomhusbad</h3><p>Under sommaren öppnar vi utomhusbadet med fler och större bassänger.</p>",
   '<h1>Våra priser</h1>'+table([["Bassäng- och bastubad",""],["Pris per gång, barn (2-17 år)","30 kr"],["Pris per gång, vuxen (18 år och äldre)","60 kr"],["Pris per gång, vuxen (icke badande)","40 kr"],["Pris per gång, pensionär (övriga tider)","30 kr"],["Familjebiljett (max 2 vuxna och 4 barn Boende på samma adress)","170 kr"],["Sommarsäsongskort","600 kr"]])],
  ["lagedammsbadet-utomhus","lagedammsbadet","https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/","<h1>Lågedammsbadet</h1><p>Lågedammsbadet i Hörby sportcenter erbjuder upplevelser för hela familjen. Vi har bassänger inomhus och sommartid även utomhus.</p><p>Under utomhussäsongen erbjuder vi motionssimning utomhus</p><p>Du kan välja på att köpa biljett till en aktivitet eller att köpa klippkort, säsongskort eller årskort.</p>",
   '<h1>Biljetter och Priser</h1><h2>Besök Lågedammsbadet och betala entrébiljetterna i vår kassa.</h2><p>Barn under 12 år måste ha med sig en simkunnig badande vuxen</p><div class="c-table"><h2 class="c-table__title">Enkelbiljetter</h2>'+table([["Barn/ungdom (3–17 år)*","55 kr"],["Vuxen (från 18 år)","80 kr"],["Vuxen, som inte badar","30 kr"],["Pensionär/Student","65 kr"],["Familjebiljett (2 vuxna, 2 barn)","210 kr"]])+'</div>'],
 ]){
  const r=rules[id][0],v=page(venue,body+'<a href="'+r.url+'">Priser</a>'),p=page(r.url,prices);
  const a=await collectCommonSeasonalOutdoorAdmission(r,async u=>u===r.url?p:v);
  assert.equal(a.prices.length,5);assert.match(a.terms[0],/Kontrollera|kontrollera/);assert(!a.prices.some(x=>x.includes("Sommarsäsong")));
  assert(isCommonSeasonalOutdoorOwner(facility,id,r));assert(!isCommonSeasonalOutdoorOwner("other",id,r));
  await assert.rejects(collectCommonSeasonalOutdoorAdmission(r,async u=>u===r.url?p:v.replaceAll("utomhus","inomhus").replaceAll("Utomhus","Inomhus")),/scope/);
  await assert.rejects(collectCommonSeasonalOutdoorAdmission(r,async u=>u===r.url?p.replace(r.url,"https://other.invalid"):v),/scope/);
 }
});

test("Mora official signed 2027 decision replaces old tariff including changed age brackets",async()=>{
 const r=rules["mora-simhall"].at(-1),digest="3acbe5d96a4a077d5f7cc60c51fc49ca3866dd8c1227f1909d540dc09804bf23";
 assert.equal(rules["mora-simhall"][0].validTo,"2026-12-31");
 const a=await collectJan1ApprovedMunicipalAdmission(r,async()=>digest,today,x=>x);
 assert.deepEqual(a.prices,["Barn 0–5 år – gratis","Barn/ungdom 6–19 år – 40 kr","Pensionär – 40 kr","Vuxen från 20 år – 60 kr"]);
 await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,async()=>"wrong",today,x=>x),/changed/);
 assert.deepEqual(await collectJan1ApprovedMunicipalAdmission(r,async()=>{throw Error("Should not read")},"2026-12-31",x=>x),{prices:[],terms:[]});
});

test("Kusthotellet future 2027 weekend spa brunch combo does not infer a standalone spa price",async()=>{
 const r=rules["kusthotellet-styrso-havskuren"][0],info="https://kusthotelletstyrso.se/fragor-och-svar/",product="https://booking.kusthotelletstyrso.se/extras/7432dace-6134-4ed7-b113-52491ecc16b4";
 const restaurant=page(r.url,'<h1>Astri Bar & Matsal</h1><h2>Premiär för brunch på helger</h2><p>Den 16 januari introducerar vi brunch hos oss!</p><p>Vintertider 2026-16 januari 2027</p><p>Vill du sätta lite extra guldkant på besöket? Kombinera brunchen med en avkopplande stund i vårt spa för totalt 970 kr/person. Läs mer <a href="'+product+'?channelid=11111111-2222-3333-4444-555555555555">HÄR</a>!</p>');
 const i=page(info,'<p>Havskuren Spa och Pool är ett tillval och kan bokas även om du inte bor på hotellet samt har öppet året runt.</p>');
 const p=page(product.replace("/extras/","/sv/extras/"),'<div><h1>SPA & BRUNCH</h1><p>På lördagar och söndagar kombinerar du en rofylld spaupplevelse i Havskuren med en härlig brunch på Kusthotellet.</p><p>• Tre timmars spaentré</p><p>• Brunch på Kusthotellet</p><p>• Lån av badrock, handduk och tofflor</p><p>Paketet är bokningsbart i mån av plats. Åldersgräns 16 år gäller i spaavdelningen och bokas som vuxen.</p></div>');
 const read=(a=restaurant,b=p)=>async u=>u===r.url?a:u===info?i:b;
 const offer=await collectKusthotelletSpaBrunch(r,read(),today);
 assert.deepEqual(offer.prices,["SPA & BRUNCH, tre timmars Havskuren spa och brunch – 970 kr/person"]);
 assert.match(offer.terms[0],/Inte pris för enbart spaentré/);
 await assert.rejects(collectKusthotelletSpaBrunch(r,read(restaurant.replace("16 januari 2027","16 januari 2026")),today),/2027 package/);
 await assert.rejects(collectKusthotelletSpaBrunch(r,read(restaurant,p.replace("Tre timmars","En timmes")),today),/scope/);
});
