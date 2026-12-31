import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type:"json" };
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const at="2026-12-31T12:00:00Z";
const cases=[
  {id:"no-fyri-pool-club", temperatures:[[35,35],[35,35]], names:["Innebasseng","Utebasseng"]},
  {id:"no-kippermoen-idrettssenter", temperatures:[[28,28],[34,34],[34,34]], names:["25 m basseng","Barnebassenget","Terapibassenget"]},
  {id:"no-austratt-svommehall", temperatures:[[27.5,27.5],undefined,[34,34]], names:["25 m basseng","Hev og senk-basseng","Terapibasseng"]},
];
function target(id) {
  const seed=catalogue.facilities.find(f=>f.id===id);
  const facility=structuredClone(seed), section=facility.sections[0];
  const entry={facility:seed,section:seed.sections[0]};
  return {facility,section,entry};
}
for(const {id,temperatures,names} of cases) {
  test(id+" only applies separately proven basin temperatures to the reviewed venue",()=>{
    const {facility,section,entry}=target(id);
    const before=structuredClone(section);
    assert.equal(applyNordicVisitorReview("no",facility,section,entry,at),true);
    assert.deepEqual(section.pools.map(p=>p.name),names);
    assert.deepEqual(section.pools.map(p=>p.temperature),temperatures);
    assert.deepEqual(section.sources.poolMeasurements,before.sources.poolMeasurements);
    assert.deepEqual(section.pools[0].lanesSource,before.pools[0].lanesSource);
    const page=nordicReviewedArticles("no",facility,at,true).find(x=>x.keys.includes("temperature"));
    const review=page.rules.find(x=>x.pools);
    const proof={url:review.url,checkedAt:review.checkedAt};
    for (const p of section.pools.filter(p=>p.temperature)) assert.deepEqual(p.temperatureSource,proof);
    if(id==="no-kippermoen-idrettssenter") {
      for(const field of ["sauna","accessible"]) assert.deepEqual(section.amenities[field],{available:true,source:proof});
      assert.equal(section.amenities.divingTower?.available,before.amenities.divingTower?.available);
    }
    const snapshot=structuredClone(section);
    assert.equal(applyNordicVisitorReview("no",facility,section,entry,at),false);
    assert.deepEqual(section,snapshot);
    const wrong=target(id);
    wrong.facility.operator="Another operator";
    assert.equal(nordicReviewedArticles("no",wrong.facility,at,true).some(p=>p.rules.includes(review)),false);
    assert.equal(applyNordicVisitorReview("no",wrong.facility,wrong.section,wrong.entry,at),false);
    const independent=target(id);
    const independentProof={url:"https://example.test/independent-temperature",checkedAt:at};
    Object.assign(independent.section.pools[0],{temperature:[26,26],temperatureSource:independentProof});
    applyNordicVisitorReview("no",independent.facility,independent.section,independent.entry,at);
    assert.deepEqual(independent.section.pools[0].temperature,[26,26]);
    assert.deepEqual(independent.section.pools[0].temperatureSource,independentProof);
    const html="<title>Reviewed page</title><main><h1>Pool facts</h1><p>Reviewed visible temperatures.</p></main>";
    const digest=reviewedArticleFingerprint(html,review.url).digest;
    const synthetic={...page,rules:[{...review,digest}]};
    for(const changed of [html.replace("temperatures","closures"),html.replace("<p>","<p hidden>")]) {
      assert.throws(()=>applyNordicReviewedArticle(synthetic,section,changed,at),/Operator article changed/u);
      assert.deepEqual(section,snapshot);
    }
    applyNordicReviewedArticle(synthetic,section,html,at);
    for(const p of section.pools.filter(p=>p.temperature)) assert.deepEqual(p.temperatureSource,{url:review.url,checkedAt:at});
  });
}


test("Eknes exposes a variable approximate temperature without changing the daily schedule or lane evidence",()=>{
  const {facility,section,entry}=target("no-eknes-svommehall");
  const before=structuredClone(section);
  assert.ok(applyNordicVisitorReview("no",facility,section,entry,at));
  const pool=section.pools[0];
  assert.deepEqual(pool.temperatureRangeApproximate,[28,31]);
  assert.equal(pool.temperature,undefined);
  assert.deepEqual(pool.lanesSource,before.pools[0].lanesSource);
  assert.deepEqual(section.visit.notes,before.visit.notes);
  assert.deepEqual(section.sources.visit,before.sources.visit);
  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.keys.includes("temperature"));
  assert.ok(page.rules.some(rule=>rule.pools?.[0].temperatureRangeApproximate));
  const independent=target("no-eknes-svommehall");
  const proof={url:"https://example.test/independent-temperature",checkedAt:at};
  Object.assign(independent.section.pools[0],{temperature:[26,26],temperatureSource:proof});
  applyNordicVisitorReview("no",independent.facility,independent.section,independent.entry,at);
  assert.deepEqual(independent.section.pools[0].temperature,[26,26]);
  assert.equal(independent.section.pools[0].temperatureRangeApproximate,undefined);
});


test("Straume can extend only the exact previously measured therapy pool and renew geometry and temperature together",()=>{
  const id="no-straume-terapibad";
  const {facility,section,entry}=target(id);
  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.keys.includes("temperature"));
  const review=page.rules.find(r=>r.pools?.[0].temperatureApproximate===33.9);
  const oldSource={url:review.url,checkedAt:"2026-12-30T10:45:04.123Z"};
  section.pools=[{name:"Terapibasseng",length:12.5}];
  section.sources.poolMeasurements=oldSource;
  const previous=structuredClone(section);
  assert.ok(applyNordicVisitorReview("no",facility,section,entry,at));
  const proof={url:review.url,checkedAt:review.checkedAt};
  assert.deepEqual(section.pools,[{name:"Terapibasseng",length:12.5,temperatureApproximate:33.9,temperatureSource:proof}]);
  assert.deepEqual(section.sources.poolMeasurements,proof);
  const stable=structuredClone(section);
  assert.equal(applyNordicVisitorReview("no",facility,section,entry,at),false);
  assert.deepEqual(section,stable);
  const html="<title>Reviewed page</title><main><h1>Terapibasseng</h1><p>Reviewed visible temperatures.</p></main>";
  const synthetic={...page,rules:[{...review,digest:reviewedArticleFingerprint(html,review.url).digest}]};
  applyNordicReviewedArticle(synthetic,section,html,at);
  assert.equal(section.sources.poolMeasurements.checkedAt,at);
  assert.equal(section.pools[0].temperatureSource.checkedAt,at);
  for(const changed of [
    {pools:[{name:"Other pool",length:12.5}]},
    {pools:[{name:"Terapibasseng",length:13}]},
    {pools:[{name:"Terapibasseng",length:12.5,temperatureApproximate:32,temperatureSource:{url:"https://example.test/other",checkedAt:at}}]},
    {sources:{...previous.sources,poolMeasurements:{...oldSource,url:"https://example.test/other"}}},
  ]) {
    const copy=target(id);
    Object.assign(copy.section,structuredClone(previous),changed);
    const oldPools=structuredClone(copy.section.pools),oldMeasurements=copy.section.sources.poolMeasurements;
    applyNordicVisitorReview("no",copy.facility,copy.section,copy.entry,at);
    assert.deepEqual(copy.section.pools,oldPools);
    assert.deepEqual(copy.section.sources.poolMeasurements,oldMeasurements);
  }
});
