import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {norwegianRegistryUrl,norwegianRegistryPins,registeredPoolProjection,registeredPoolDigest,readNorwegianRegistry} from "../scripts/norwegian-registered-pools.mjs";
const at="2026-12-31T16:17:20.000Z";
const ids=["no-kragero-svommehall","no-stryn-symjehall","no-undarheim-svommehall"];
const txt=([id,_name,municipality,owner,coordinates,drifter=owner])=>["Anleggsnummer",id,"Kommune",municipality,"Anleggskategori","Svømme- og stupeanlegg","Anleggstype","Trenings-/konkurransebasseng (inne)","Eier",owner,"Drifter",drifter,"Mål","Lengde: 25 m","Bredde: 12 m","Takhøyde: 1 m","Tilskudd","Kartkoordinater",coordinates,"Status","Eksisterende"].join("\n");
const rows=()=>norwegianRegistryPins.filter(pin=>pin[6]===undefined).map(pin=>registeredPoolProjection(pin,pin[1],txt(pin)));
const encode=rows=>new TextEncoder().encode(JSON.stringify(rows));
function fixture(id){
 const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===norwegianRegistryUrl);return {f,s,page};
}
test("Each exact public registry row validates the municipal training basin and only its 25 m length",()=>{
 const data=encode(rows());
 for(let i=0;i<ids.length;i++){
  const pin=norwegianRegistryPins[i],{f,s,page}=fixture(ids[i]),before=structuredClone(s);
  assert.ok(page.keys.includes("dimensions"));assert.equal(page.readDocument,readNorwegianRegistry);
  assert.equal(registeredPoolDigest(data,pin[0]),page.rules[0].digest);
  for(const changed of [txt(pin).replace("Lengde: 25 m","Lengde: 12 m"),txt(pin).replace("Eksisterende","Nedlagt"),txt(pin).replace(pin[4],"11.00, 12.00"),txt(pin)+"\nKommune\nOther"])assert.throws(()=>registeredPoolProjection(pin,pin[1],changed),/Changed/u);
  assert.throws(()=>registeredPoolProjection(pin,"Wrong pool",txt(pin)),/identity/u);
  applyNordicReviewedArticle(page,s,data,at);
  assert.deepEqual(s.pools,[{name:"Treningsbasseng",kind:"lap",length:25}]);assert.equal(s.sources.poolMeasurements.url,norwegianRegistryUrl);
  assert.ok(s.visit.links.some(l=>l.url===norwegianRegistryUrl&&l.title.includes(pin[0])));
  for(const key of ["hours","exceptions","admission","amenities","booking"])assert.deepEqual(s[key],before[key]);assert.deepEqual(s.visit.notes,before.visit.notes);assert.deepEqual(s.sources.visit,before.sources.visit);
  const wrong=structuredClone(f);wrong.sections[0].address="Other building";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.url===norwegianRegistryUrl));
 }
});
test("A missing or changed registry row fails closed without blocking unrelated current rows",()=>{
 const data=rows();data[0].length=12;
 const changed=fixture(ids[0]);assert.throws(()=>applyNordicReviewedArticle(changed.page,changed.s,encode(data),at),/changed/u);
 const good=fixture(ids[1]);applyNordicReviewedArticle(good.page,good.s,encode(data),at);assert.equal(good.s.pools[0].length,25);
 const missing=fixture(ids[2]);assert.throws(()=>applyNordicReviewedArticle(missing.page,missing.s,encode(data.slice(0,2)),at),/Missing registered/u);
});
test("Live public registry search resolves the complete reviewed group in a single reader",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const data=await readNorwegianRegistry(norwegianRegistryUrl);
 for(const id of [...ids,"no-sorlandsbadet"]){const {s,page}=fixture(id);applyNordicReviewedArticle(page,s,data,at);assert.equal(s.pools[0].length,25);}
});
test("Sørlandsbadet's verified 25m training basin preserves all five unrelated basins and independent provenance",()=>{
 const id="no-sorlandsbadet",{s,page}=fixture(id),before=structuredClone(s),data=encode(rows());
 assert.equal(page.rules[0].digest,registeredPoolDigest(data,"51814"));
 // Simulate existing independent thermal evidence.
 s.pools[4].temperature=[33,33];
 s.pools[4].temperatureSource={url:"https://sorlandsbadet.no/aktiviteter-og-fasiliteter/velvaere",checkedAt:"2026-12-12T11:48:56.178Z"};
 const saved=structuredClone(s.pools.slice(1));
 applyNordicReviewedArticle(page,s,data,at);
 assert.deepEqual(s.pools[0],{name:"Idrettsbasseng",kind:"lap",length:25});
 assert.deepEqual(s.pools.slice(1),saved);
 assert.deepEqual(s.sources.visit,before.sources.visit);
 assert.ok(s.visit.links.some(l=>l.url===norwegianRegistryUrl&&l.title.includes("51814")));
});
