import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {nordicRoute,planNordicSections} from "../scripts/nordic-routes.mjs";
import {lempoistenId as id,lempoistenUrl as url,lempoVolleyUrl as volley,lempoLekiUrl as leki,
  lempoistenPublicHours,lempoistenProgramme} from "../scripts/fi-lempoisten-public-programmes.mjs";
const cat=JSON.parse(fs.readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const facility=cat.facilities.find(f=>f.id===id),s=facility.sections[0];
const source={url,checkedAt:"2027-01-02T10:00:00Z"};
const h='<title>Lempoisten uimala ja avanto - Lempäälä</title><article>Exact winter programmes test</article>';
const v='<title>Talviuinti - Lempo-Volley</title><article>Exact public club offer test</article>';
const l='<title>Talviuinti Lempoisten uimalassa – LeKi Kuntoilu</title><article>Exact second club offer test</article>';
const route=lempoistenPublicHours([h,v,l].map((x,i)=>nordicPageFingerprint(x,[url,volley,leki][i]).digest));
test("Lempoisten Lastukka is one public physical site with two distinct club offers, never a second Rantala",()=>{
  assert.equal(isCatalogue(cat),true);assert.doesNotThrow(()=>validateMarketCatalogue("fi",cat,true));
  assert.equal(cat.facilities.filter(f=>f.id===id).length,1);assert.ok(facility.aliases.includes("Lastukka"));
  assert.deepEqual(s.location,[61.32551106916534,23.74299730983546]);assert.equal(s.sources.facts.url,"https://api.lipas.fi/v2/sports-sites/516677");
  assert.equal(s.address,"Nokkatie 5 A, 37500 Lempäälä");assert.equal(s.reservationOnly,true);
  assert.equal(s.amenities.sauna.available,true);assert.equal(s.amenities.hotTub.available,null);assert.deepEqual(s.pools,[]);
  assert.equal(route.matches(facility,s),true);for(const changed of [{location:[61,23]},{address:"Ruodasjärventie 50"},{reservationOnly:false},{closure:{}}])assert.equal(route.matches(facility,{...s,...changed}),false);
  assert.equal(route.matches({...facility,operator:"Former operator"},s),false);
  const production=nordicRoute("fi",facility,new Date(source.checkedAt),false);
  assert.equal(production.finnish.id,id);
  const planned=[];planNordicSections(production,facility,(...x)=>planned.push(x));
  assert.ok(planned.some(x=>x[1]==="hoursSupplement"&&x[3]===volley));assert.ok(planned.some(x=>x[1]==="hoursSupplement"&&x[3]===leki));
});
test("Lempoisten Monday/Wednesday and LeKi Thursday/Sunday/even Friday remain separately labelled and bookable",()=>{
  const parsed=route.parse(h,source,id,[v,l]);assert.deepEqual(parsed,lempoistenProgramme(source));
  const [a,b,entry]=parsed.hours,r=[{start:960,end:1260,restricted:true,note:"Varaus vaaditaan",publicBookable:true}];
  assert.deepEqual(a.week[0],r);assert.deepEqual(a.week[2],r);assert.deepEqual(a.week[3],[]);
  assert.deepEqual(b.week[3],r);assert.deepEqual(b.week[6],r);assert.deepEqual(b.week[0],[]);
  assert.deepEqual(hoursFor(parsed,b,"2027-01-08","fi"),[]);assert.deepEqual(hoursFor(parsed,b,"2027-01-15","fi"),r);
  assert.deepEqual(hoursFor(parsed,b,"2027-01-29","fi"),r);assert.deepEqual(hoursFor(parsed,b,"2027-02-05","fi"),[]);
  assert.equal(hoursFor(parsed,a,"2027-01-06","fi"),null);assert.equal(hoursFor(parsed,b,"2027-03-26","fi"),null);
  assert.ok(entry.week.every(x=>x===null));assert.match(a.notes[1],/viimeinen aloitus klo 20/u);
  assert.equal(route.ownsPrevious(s,parsed,new Date(source.checkedAt)),true);
  const prior=structuredClone(s);prior.hours[1].week[3][0].end=1250;assert.equal(route.ownsPrevious(prior,parsed,new Date(source.checkedAt)),false);
  assert.throws(()=>route.parse(h,source,id,[v,l.replace("second","other")]));
  assert.throws(()=>route.parse(h,source,id,[v.replace("public","private"),l]));
  assert.throws(()=>route.parse(h,{...source,checkedAt:"2027-05-17T10:00:00Z"},id,[v,l]));
});
test("Lempoisten two independently priced current offers refresh only exact own receipts",()=>{
  assert.deepEqual(s.admission.map(x=>x.prices),[["Kertamaksu 8 € / henkilö","Kymmenen kerran kortti 70 €"],["Kertamaksu 10 € / henkilö"]]);
  assert.match(s.admission[1].terms[1],/Uusia kausimaksu-uimareita ei/u);
  const parsed=route.parse(h,source,id,[v,l]),current=structuredClone(s);route.applyDetails(facility,current,parsed);
  assert.ok(current.admission.every(x=>x.checkedAt===source.checkedAt));assert.equal(current.sources.hoursLeKi.checkedAt,source.checkedAt);
  const changed=structuredClone(s);changed.admission[1].prices=["Independent offer"];const old=structuredClone(changed.admission);
  route.applyDetails(facility,changed,parsed);assert.deepEqual(changed.admission,old);
});
test("Lempoisten three exact publicly named pages respect source budget and no booking actions",async()=>{
  const reads=[];
  const data=await route.readPages({priorPage:async u=>{reads.push(u);return ({[url]:h,[volley]:v,[leki]:l})[u];},canStartSource:()=>false});
  assert.deepEqual(reads,[url,volley,leki]);assert.deepEqual(data,[h,[v,l]]);
  await assert.rejects(()=>route.readPages({priorPage:async()=>undefined,canStartSource:()=>false}));
});
