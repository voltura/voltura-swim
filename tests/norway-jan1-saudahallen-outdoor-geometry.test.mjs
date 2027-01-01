import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {saudahallenOutdoorGeometryReview as rule,recordSaudahallenOutdoorGeometry} from "../scripts/norwegian-saudahallen-outdoor-geometry.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {ryfylkeVenue} from "../scripts/norwegian-ryfylke-holiday.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id=rule.sectionId,at="2027-01-01T10:00:00Z",source={url:rule.url,checkedAt:rule.checkedAt};
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
function verifyExpansion(s){
  const before=structuredClone(s);
  assert.ok(recordSaudahallenOutdoorGeometry(s,rule,source));
  assert.equal(s.poolCount,undefined);
  assert.deepEqual(s.pools.slice(0,3),before.pools.slice(0,3));
  assert.deepEqual(s.pools[3],{...before.pools[3],length:14.5,width:8.5,depth:[1.2,1.2]});
  assert.deepEqual(s.pools.slice(4),[
    {name:"Barnebasseng ute (sesong)",kind:"leisure",length:14,width:3,depth:[0.2,0.4]},
    {name:"Hoppebasseng ute (sesong)",kind:"diving",depth:[3.6,3.6]},
  ]);
  assert.match(s.visit.notes.at(-1),/diameter 10,5 m.*bare helårsbassenget er åpent ute om vinteren/);
  before.pools=structuredClone(s.pools);before.sources.poolMeasurements=structuredClone(s.sources.poolMeasurements);before.visit=structuredClone(s.visit);
  assert.deepEqual(s,before);
  assert.ok(recordSaudahallenOutdoorGeometry(s,rule,{url:rule.url,checkedAt:at},true));
  assert.equal(s.pools.length,6);assert.deepEqual(s.pools[3].temperatureSource,before.pools[3].temperatureSource);
  assert.equal(s.visit.notes.filter(n=>n.includes("diameter 10,5 m")).length,1);
}
test("Saudahallen exact predecessor inventory expands only the three named outdoor basins, no winter or lap inference",()=>{
  const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  assert.equal(page.readDocument,undefined); // shared ordinary supplier HTML (also Eidebakken)
  assert.equal(ryfylkeVenue("no",f,s),"sa");
  verifyExpansion(s);
  assert.equal(ryfylkeVenue("no",f,s),"sa");
  const wrongExpanded=structuredClone(s);wrongExpanded.pools[5].depth=[4,4];
  assert.equal(ryfylkeVenue("no",f,wrongExpanded),undefined);
  const wrong=seed().sections[0];wrong.pools[3].name="Annet basseng";assert.ok(!recordSaudahallenOutdoorGeometry(wrong,rule,source));
  const other=seed().sections[0];other.address="Annet anlegg";assert.ok(!recordSaudahallenOutdoorGeometry(other,rule,source));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Saudahallen outdoor geometry preserves independent admission, clocks, notices and sources",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.equal(ryfylkeVenue("no",f,s),"sa");verifyExpansion(s);assert.equal(ryfylkeVenue("no",f,s),"sa");validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact completed supplier and independent current operator both corroborate Saudahallen outdoor identities",async()=>{
  for(const witness of [rule,rule.operator]){
    const r=await fetch(witness.url,{redirect:"error",signal:AbortSignal.timeout(12000)});assert.equal(r.status,200);
    assert.equal(reviewedArticleFingerprint(await r.text(),witness.url).digest,witness.digest);
  }
});
