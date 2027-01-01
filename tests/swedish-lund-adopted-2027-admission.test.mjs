import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { lund2027Protocol, lund2027Tariff, collectJan1ApprovedMunicipalAdmission, cachedJan1ApprovedMunicipalAdmission, isJan1ApprovedMunicipalOwner } from "../scripts/jan1-approved-municipal-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const outdoor=["dalbybadet","genarpsbadet","kallbybadet","sandbybadet","veberodsbadet"];
const fingerprints=new Map([
  [lund2027Protocol,"18f65233246838146b69a2dee228e20788eb653611d8f4cca4bc2a992a233626"],
  [lund2027Tariff,"57dea8987d305ac5c690480e0dbaa8b2db1cf69786c6d3e47160c7c2b9aa92c1"],
]);
const read=async(url,format)=>{assert.equal(format,"bytes");assert.ok(fingerprints.has(url));return fingerprints.get(url)};
const collect=(rule,today="2027-01-01",reader=read)=>collectJan1ApprovedMunicipalAdmission(rule,reader,today,x=>x);

test("Lund's adopted 2027 outdoor rates are exact distinct single-entry and card products, not the older 2026 operator prices",async()=>{
  for(const id of outdoor){
    const [day,season,info]=rules[id];
    assert.equal(isJan1ApprovedMunicipalOwner(id,id,day),true);
    assert.equal(isJan1ApprovedMunicipalOwner(id,id,season),true);
    assert.equal(isJan1ApprovedMunicipalOwner("hogevall",id,day),false);
    assert.deepEqual((await collect(day)).prices,["Barn under 3 år med simkunnig vuxen (18+) – gratis","Barn 3–11 år – 21 kr","Barn och ungdom 12–17 år – 28 kr","Vuxen från 18 år – 58 kr"]);
    const card=await collect(season);
    assert.equal(card.prices.length,7);
    assert.match(card.terms[0],/Ytterligare barn\/ungdom: 100 kr/);
    assert.match(card.terms.at(-1),/fortfarande 2026 års prislista/);
    assert.equal(info.prices,undefined);
    assert.deepEqual(await collect(day,"2026-12-31",assert.fail),{prices:[],terms:[]});
    assert.deepEqual(await collect(season,"2028-01-01",assert.fail),{prices:[],terms:[]});
  }
  await assert.rejects(collect({...rules.dalbybadet[0],heading:"Högevall – motionssimning"}),/owner/);
  await assert.rejects(collect({...rules.dalbybadet[0],approvedMunicipalVenue:"hogevall"}),/owner/);
  await assert.rejects(collect(rules.dalbybadet[0],"2027-01-01",async url=>url===lund2027Protocol?"changed":fingerprints.get(url)),/changed/);
});

test("Högevall's motionssim, adventure ordinary and reduced departure remain distinct",async()=>{
  const [motion,adventure,red,info]=rules.hogevall;
  assert.equal(info.prices,undefined);
  assert.deepEqual((await collect(motion)).prices.slice(1),["Vardag: barn/ungdom 3–17 år – 31 kr","Vardag: vuxen 18+ – 56 kr","Vardag: student/pensionär – 50 kr","Helg: barn/ungdom 3–17 år – 39 kr","Helg: vuxen 18+ – 67 kr","Helg: student/pensionär – 62 kr"]);
  assert.deepEqual((await collect(adventure)).prices.slice(1),["Barn 3–11 år – 58 kr","Ungdom 12–17 år – 93 kr","Vuxen från 18 år – 150 kr"]);
  const discounted=await collect(red);
  assert.deepEqual(discounted.prices.slice(1),["Barn 3–11 år – 52 kr","Ungdom 12–17 år – 76 kr","Vuxen från 18 år – 105 kr"]);
  assert.match(discounted.terms[0],/inte under skollov eller röda dagar/);
  assert.match(discounted.terms.at(-1),/kontrollera faktisk avgift/);
  await assert.rejects(collect({...adventure,title:red.title}),/owner/);
  await assert.rejects(collect(red,"2027-01-01",async url=>url===lund2027Tariff?"changed":fingerprints.get(url)),/changed/);
  const old={title:adventure.title,url:adventure.url,scope:adventure.heading,checkedAt:"2027-01-01T00:00:00Z",...await collect(adventure)};
  assert.equal(cachedJan1ApprovedMunicipalAdmission("hogevall",adventure,old,"2027-01-01T01:00:00Z","2027-01-01"),old);
  assert.equal(cachedJan1ApprovedMunicipalAdmission("hogevall",red,old,"2027-01-01T01:00:00Z","2027-01-01"),undefined);
  assert.equal(cachedJan1ApprovedMunicipalAdmission("hogevall",adventure,old,"2027-01-01T23:00:00Z","2027-01-02"),undefined);
});

test("Lund older operator prices are not republished beside the adopted legal tariff",async()=>{
  const id="dalbybadet",[day,season,info]=rules[id];
  const heading='<main><h2>Entré friluftsbaden</h2><table><tr><td>Vuxen</td><td>55 kr</td></tr></table><p>Observera att entréavgiften endast gäller enkel entré.</p></main>';
  const make=async rule=>({title:rule.title,url:rule.url,scope:rule.heading,checkedAt:"2027-01-01T00:00:00Z",...await collect(rule)});
  const prior={admission:[await make(day),await make(season),{title:"Entré och säsongskort för friluftsbad",url:info.url,checkedAt:"2026-12-31T12:00:00Z",prices:["Vuxen – 55 kr"],terms:[]}]};
  const f={id,name:"Dalbybadet",sections:[{id}]};
  const source=async(url,format)=>{assert.equal(format,undefined);assert.equal(url,info.url);return heading};
  await refreshAdmission([f],{[id]:rules[id]},new Map([[id,prior]]),source,async(_,run)=>run(),"2027-01-01T02:00:00Z","2027-01-01");
  const offers=f.sections[0].admission;
  assert.match(offers[0].prices.at(-1),/58 kr/);
  assert.deepEqual(offers[2].prices,[]);
  assert.equal(offers[2].terms.length,1);
  assert.ok(!offers.flatMap(o=>o.prices).some(p=>p.includes("55 kr")));
  const indoor=rules.hogevall.at(-1), venue={id:"hogevall",name:"Högevall",sections:[{id:"hogevall"}]};
  const html='<main><h2>Priser för äventyrsbadet</h2><p>På äventyrsbadet har vi enbart engångsbiljetter. Det tillkommer en serviceavgift för varje bokning på 15 kr för vuxen och 10 kr för ungdom och barn.</p><table><tr><td>Vuxen</td><td>145 kronor</td></tr></table></main>';
  await refreshAdmission([venue],{hogevall:[indoor]},new Map(),async()=>html,async(_,run)=>run(),"2027-01-01T02:00:00Z","2027-01-01");
  assert.deepEqual(venue.sections[0].admission[0].prices,[]);
  assert.deepEqual(venue.sections[0].admission[0].terms,["Det tillkommer en serviceavgift för varje bokning på 15 kr för vuxen och 10 kr för ungdom och barn."]);
});
