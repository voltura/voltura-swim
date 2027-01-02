import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianRegistryUrl,norwegianRegistryPins,norwegianRegisteredNominal129,registeredPoolProjection,registeredPoolDigest} from "../scripts/norwegian-registered-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const at="2027-01-02T03:00:00Z";
const texts=pin=>{const [id,_name,municipality,owner,coordinates,_drifter,n]=pin;
 return ["Anleggsnummer",id,"Kommune",municipality,"Anleggskategori","Svømme- og stupeanlegg","Anleggstype",n.type,"Eier",owner,"Drifter",owner,"Mål","Lengde: "+n.length+" m","Bredde: "+n.width+" m","Takhøyde: 4 m","Tilskudd","Kartkoordinater",coordinates,"Byggeår",n.built,"Siste ombygging",n.rebuilt,"Status","Eksisterende"].join("\n");};
const pins=norwegianRegistryPins.filter(p=>norwegianRegisteredNominal129.some(r=>r.registryId===p[0])),rows=pins.map(pin=>registeredPoolProjection(pin,pin[1],texts(pin))),data=new TextEncoder().encode(JSON.stringify(rows));
test("only exact active named Ullensvang teaching pool registered whole-metre dimensions and attributed note",()=>{
 for(const r of norwegianRegisteredNominal129){
  const f=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0],before=structuredClone(s),pin=pins.find(p=>p[0]===r.registryId);
  assert.equal(registeredPoolDigest(data,r.registryId),r.digest);
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-02T00:09:00Z",true).some(p=>p.rules.includes(r)));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(page.keys.includes("dimensions"));
  applyNordicReviewedArticle(page,s,data,at);
  const expected=structuredClone(before);expected.pools=[{name:"Opplæringsbasseng",kind:"teaching",length:pin[6].length,width:pin[6].width}];
  expected.sources.poolMeasurements={url:norwegianRegistryUrl,checkedAt:at};expected.visit.notes.push(r.nominalNote);
  expected.visit.links.push({title:r.visitLinkTitle,url:norwegianRegistryUrl});assert.deepEqual(s,expected);
  assert.equal(s.pools[0].depth,undefined);assert.equal(s.pools[0].temperature,undefined);
  assert.match(r.nominalNote,/registrerte i heile meter/);
  const other=structuredClone(before);other.pools=[{name:"Independent",kind:"lap",length:25}];const saved=structuredClone(other);
  applyNordicReviewedArticle(page,other,data,at);assert.deepEqual(other,saved);
  for(const changed of [texts(pin).replace("Eksisterende","Planlagt"),texts(pin).replace(pin[4],"65.0, 7.0"),texts(pin).replace("Bredde: "+pin[6].width+" m","Bredde: 4 m"),texts(pin).replace("Siste ombygging","Other")])assert.throws(()=>registeredPoolProjection(pin,pin[1],changed),/Changed/);
 }
});
test("new nominal source uses existing exact scoped registry route without pre-observation reads",async()=>{
 const snapshot={...structuredClone(seed),cardThumbnails:undefined,facilities:seed.facilities.filter(f=>norwegianRegisteredNominal129.some(r=>r.sectionId===f.id))},old=[],next=[],offline=async()=>{throw Error("network not expected")};
 await refreshNordicCatalogue(snapshot,{now:new Date("2027-01-02T00:09:00Z"),plan:(...a)=>old.push(a),download:offline,fetchImpl:offline});
 await refreshNordicCatalogue(snapshot,{now:new Date(at),plan:(...a)=>next.push(a),download:offline,fetchImpl:offline});
 assert.equal(old.some(a=>a[3]===norwegianRegistryUrl),false);
 for(const r of norwegianRegisteredNominal129)assert.ok(next.some(a=>a[0]===r.sectionId&&a[3]===norwegianRegistryUrl&&a[4].includes("dimensions")));
});
