import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianRegistryUrl,norwegianRegistryPins,norwegianRegisteredNominal131,registeredPoolProjection,registeredPoolDigest,registeredThermalPrior131} from "../scripts/norwegian-registered-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const at="2027-01-02T04:00:00.000Z";
const pins=norwegianRegistryPins.filter(p=>norwegianRegisteredNominal131.some(r=>r.registryId===p[0]));
const texts=pin=>{const [id,_name,municipality,owner,coordinates,_drifter,n]=pin;
 return ["Anleggsnummer",id,"Kommune",municipality,"Anleggskategori","Svømme- og stupeanlegg","Anleggstype",n.type,"Eier",owner,"Drifter",owner,"Mål","Lengde: "+n.length+" m","Bredde: "+n.width+" m","Takhøyde: 1 m",...(n.end?[]:["Tilskudd"]),"Kartkoordinater",coordinates,"Byggeår",n.built,...(n.rebuilt===null?[]:["Siste ombygging",n.rebuilt]),"Status","Eksisterende"].join("\n");};
const rows=pins.map(pin=>registeredPoolProjection(pin,pin[1],texts(pin))),data=new TextEncoder().encode(JSON.stringify(rows));
function fixture(id){
 const original=seed.facilities.find(f=>f.id===id),f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};
 applyNordicPoolReview("no",f,s,entry,"2027-01-01T22:00:00Z");
 const prior=registeredThermalPrior131(id);s.pools=prior.pools;if(prior.poolMeasurements)s.sources.poolMeasurements=prior.poolMeasurements;else delete s.sources.poolMeasurements;
 if(id==="no-oltedal-svommehall")s.location=[58.82645345414391,6.034775607867379];
 else if(id==="no-velledalen-symjehall")s.location=[62.291492947374394,6.646217695234489];
 else delete s.location;
 return {f,s,original,entry};
}
test("exact existing public school basins gain registered nominal dimensions, preserve all independent known evidence and status",()=>{
 for(const r of norwegianRegisteredNominal131){
  const {f,s}=fixture(r.sectionId),before=structuredClone(s),pin=pins.find(p=>p[0]===r.registryId);
  assert.equal(registeredPoolDigest(data,r.registryId),r.digest);
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-02T00:49:00Z",true).some(p=>p.rules.includes(r)));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(page.keys.includes("dimensions"));
  applyNordicReviewedArticle(page,s,data,at);
  const expected=structuredClone(before);expected.pools=[{...before.pools[0],length:pin[6].length,width:pin[6].width}];
  expected.sources.poolMeasurements={url:norwegianRegistryUrl,checkedAt:at};expected.visit??={notes:[],links:[]};expected.visit.notes.push(r.nominalNote);
  if(!expected.visit.links.some(x=>x.url===norwegianRegistryUrl))expected.visit.links.push({title:r.visitLinkTitle,url:norwegianRegistryUrl});
  const old=before.sources.poolMeasurements;if(old&&!expected.visit.links.some(x=>x.url===old.url))expected.visit.links.push({title:"Tidlegare kjelde for vasstemperatur",url:old.url});
  assert.deepEqual(s,expected);assert.match(r.nominalNote,/registrerte i heile meter.*ikkje ein ny kontrollmåling/);
  assert.equal(s.pools[0].depth,undefined);assert.deepEqual(s.pools[0].temperature,before.pools[0].temperature);assert.deepEqual(s.pools[0].temperatureRangeApproximate,before.pools[0].temperatureRangeApproximate);assert.deepEqual(s.pools[0].temperatureSource,before.pools[0].temperatureSource);
  const wrong=structuredClone(before);wrong.location=[0,0];applyNordicReviewedArticle(page,wrong,data,at);assert.equal(wrong.pools[0]?.length,undefined);
  const independent=structuredClone(before);independent.pools=[{name:"Independent",kind:"lap",length:25}];const saved=structuredClone(independent);
  applyNordicReviewedArticle(page,independent,data,at);assert.deepEqual(independent,saved);
  for(const changed of [texts(pin).replace("Eksisterende","Planlagt"),texts(pin).replace(pin[4],"65.0, 7.0"),texts(pin).replace("Bredde: "+pin[6].width+" m","Bredde: 4 m")])assert.throws(()=>registeredPoolProjection(pin,pin[1],changed),/Changed/);
 }
});
test("static reviewed exact source and current route are available only after verified observation",async()=>{
 const fs=norwegianRegisteredNominal131.map(r=>fixture(r.sectionId).f),snapshot={...structuredClone(seed),cardThumbnails:undefined,facilities:fs},before=[],after=[],off=async()=>{throw Error("network not expected")};
 await refreshNordicCatalogue(snapshot,{now:new Date("2027-01-02T00:49:00Z"),plan:(...a)=>before.push(a),download:off,fetchImpl:off});
 await refreshNordicCatalogue(snapshot,{now:new Date(at),plan:(...a)=>after.push(a),download:off,fetchImpl:off});
 assert.equal(before.some(a=>a[3]===norwegianRegistryUrl),false);
 for(const r of norwegianRegisteredNominal131)assert.ok(after.some(a=>a[0]===r.sectionId&&a[3]===norwegianRegistryUrl&&a[4].includes("dimensions")));
});
