import test from "node:test";
import assert from "node:assert/strict";
import {refreshStockholmSummerSchool} from "../scripts/stockholm.mjs";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const stamp="2026-12-31T12:00:00Z", next="2027-01-01T12:00:00Z";
const club="https://www.skneptun.se/kontakt";
const city="https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/";
const sites=[["kampementsbadet","Kampementsbadet","Sandhamnsgatan 64"],["nytorpsbadet","Nytorpsbadet","Ulricehamnsvägens förlängning"],["vanadisbadet","Vanadisbadet","Sveavägen 142"]];
const page=cards=>'<link rel="canonical" href="'+club+'"><h1>Rätt svar och rätt plats</h1><div class="np-location-grid">'
  +cards.map(([id,name,address])=>'<article class="np-location"><div class="np-location-content"><h3>'+name+'</h3><address>'+address
  +'</address><ul class="np-tags"><li>Sommarsimskola</li></ul><a href="'+city+id+'">Webbplats</a></div></article>').join("")+'</div>';
const make=([id,name])=>({id,name,environment:"outdoor",website:city+id+"/",amenities:{classes:{available:null}},visit:{notes:[],links:[]},closure:{text:"Stängt för säsongen",url:city+id+"/"}});
const tolerate=async (_url,fn)=>{try{return await fn()}catch{return undefined}};
test("Neptun's verified named seasonal facility listing applies to its three distinct outdoor venues, not neighboring cards",async()=>{
 const html=page(sites);
 for (const site of sites) {
  const section=make(site), closed=section.closure;
  await refreshStockholmSummerSchool(section,undefined,async()=>html,tolerate,stamp);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:club,checkedAt:stamp}});
  assert.equal(section.closure,closed);
  assert.match(section.visit.notes[0],/inga bokningsbara tider är bekräftade/);
  const retry=make(site);
  await refreshStockholmSummerSchool(retry,section,async()=>{throw Error("offline")},tolerate,next);
  assert.deepEqual(retry.amenities.classes,section.amenities.classes);
  const lost=make(site);
  await refreshStockholmSummerSchool(lost,section,async()=>page(sites.filter(x=>x!==site)),tolerate,next);
  assert.equal(lost.amenities.classes.available,null);
  const wrong=make(site);
  await refreshStockholmSummerSchool(wrong,section,async()=>html.replace(city+site[0]+'"',city+"else"+'"'),tolerate,next);
  assert.equal(wrong.amenities.classes.available,null);
 }
});
const hels="helsingborg-simhallsbadet", park="trampoolin-parkmollan";
const facility=(id,pools)=>({id,sections:[{id,pools,amenities:{},visit:{notes:[],links:[]}}]});
test("Helsingborg's swimming-school provider reports only the smaller teaching pool's actual range",async()=>{
 const url="https://trampoolin.com/simskola-helsingborg-actic/";
 const proof="<p>Vi har simlektionerna i Undervisningsbassängen på Simhallsbadet. Det är den mindre och grundare poolen. Vi har även vissa lektioner i stora bassängen.</p>";
 const reading="<p>Vattnet är 30-31 grader, något varmare än en ”vanlig” pool. Bassängen är 14 x 5,5 m och 0,7-0,8 djup.</p>";
 const doc='<link rel="canonical" href="'+url+'"><main><h1>Simskola i Helsingborg, Simhallsbadet</h1>'+proof+reading+"</main>";
 const make=()=>facility(hels,[{name:"25-metersbassäng",length:25,kind:"lap"},{name:"Undervisningsbassäng",kind:"teaching"},{name:"Barnbassäng",kind:"leisure"}]);
 const run=html=>collectVerifiedSwedishFilters(make(),undefined,stamp,async()=>html,tolerate);
 const good=await run(doc);
 assert.deepEqual(good.sections[0].pools.map(p=>p.temperature),[undefined,[30,31],undefined]);
 assert.ok((await run(doc.replace(proof,""))).sections[0].pools.every(p=>!p.temperature));
});
test("Parkmöllan gym uses its separate owner's exact location and gym evidence",async()=>{
 const url="https://www.friskis.com/sv-se/malmo/friskis-parkmollan";
 const doc='<link rel="canonical" href="'+url+'"><main><h1>Gym & gruppträning mitt i Möllan</h1>'
 +'<p>Friskis Parkmöllan är Friskis Malmös första gym där allt en gång startade – en stabil klassiker som är belägen på Barkgatan alldeles i närheten av Folkets Park.</p>'
 +'<p>Den 2500 m² stora anläggningen har renoverats under hösten/vintern 2025 och har nu en modern gymyta och reception på övre plan och två gruppträningssalar samt en spinningsal en trappa ned.</p></main>';
 const run=html=>collectVerifiedSwedishFilters(facility(park,[]),undefined,stamp,async target=>{assert.equal(target,url);return html},tolerate);
 const good=(await run(doc)).sections[0];
 assert.equal(good.amenities.gym.available,true);
 assert.match(good.visit.notes[0],/vattenaktiviteter bokas hos Trampoolin/);
 assert.equal((await run(doc.replace("Barkgatan","Annan gata"))).sections[0].amenities.gym,undefined);
});
test("Sköndal's free seasonal access card requires disability eligibility and a medical certificate if needed",async()=>{
 const id="stora-skondals-bassangbad", rule=rules[id][1];
 const proof="Stora Sköndals bassängbad är en uppvärmd utomhuspool till för dig som har någon form av funktionsnedsättning och behöver extra hjälpmedel.";
 const paragraph=Object.keys(rule.exactPriceRows)[0];
 const doc='<link rel="canonical" href="'+rule.url+'"><main><h1>Bada på Stora Sköndal</h1><h2>Bassängbad</h2><p>'+proof+" "+paragraph+"</p></main>";
 const run=async html=>{
  const section={id};
  await refreshAdmission([{name:id,sections:[section]}],{[id]:[rule]},new Map(),async()=>html,tolerate,stamp,"2026-12-31");
  return section.admission?.[0];
 };
 const verified=await run(doc);
 assert.deepEqual(verified.prices,["Kostnadsfritt säsongskort (för personer med funktionsnedsättning och familj)"]);
 assert.match(verified.terms[0],/läkarintyg/);
 assert.deepEqual((await run(doc.replace("ska ett läkarintyg visas upp första gången.","")) )?.prices??[],[]);
 assert.deepEqual((await run(doc.replace(proof,"")))?.prices??[],[]);
});
