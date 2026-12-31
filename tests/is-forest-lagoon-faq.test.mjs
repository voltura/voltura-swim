import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { forestLagoonFaq as url, forestLagoonFaqFingerprint } from "../scripts/forest-lagoon-faq.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
const questions=["Are there special parking spots for disabled people?","How deep is the water and what is the temperature?","How is the facility for disabled persons?"];
const entries=questions.map((title,i)=>({title,description:`Synthetic answer ${i}`}));
function fixture(items=entries,hide=false){
  const payload={page:"/[...customs]",props:{pageProps:{content:{htmlTitle:"FAQ",slices:[{slice_type:"frequently_asked_question",items}]}}}};
  return `<html><head><title>FAQ — Forest Lagoon</title><link rel="canonical" href="${url}"></head><body><main><h1>Frequently asked questions</h1><section>${questions.map((q,i)=>`<button type="button" id="q${i}" aria-expanded="false"${hide&&i===1?" hidden":""}>${q}</button>`).join("")}</section></main><script type="application/json" id="__NEXT_DATA__">${JSON.stringify(payload)}</script></body></html>`;
}
const f=seed.facilities.find(f=>f.id==="is-skogarbod"),now="2026-12-31T14:04:00.000Z";
const page=nordicReviewedArticles("is",f,now,true).find(p=>p.url===url);
test("Forest Lagoon public payload pairs only named visible FAQ controls, never hidden or mismatched data",()=>{
  const synthetic=forestLagoonFaqFingerprint(fixture());
  assert.match(synthetic.text,/Synthetic answer 1/);
  assert.notEqual(forestLagoonFaqFingerprint(fixture(entries.map((e,i)=>i===1?{...e,description:"Changed"}:e))).digest,synthetic.digest);
  for(const input of [fixture(entries.slice(1)),fixture([...entries,entries[1]]),fixture(entries,true),fixture().replace(url,url+"/wrong")]){
    assert.throws(()=>forestLagoonFaqFingerprint(input),/Forest Lagoon FAQ/);
  }
  const s=structuredClone(f.sections[0]),before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,fixture(),now),/changed/);
  assert.deepEqual(s,before);
  const geometry=page.rules.find(r=>r.geometryPrior);
  s.sources.poolMeasurements={url:"https://example.com/independent",checkedAt:now};
  assert.equal(recordNordicPoolReview(s,geometry,{url,checkedAt:now},true),false);
  assert.deepEqual(s.pools,before.pools);
});
test("Live Forest Lagoon FAQs confirm the two warm pool depths, cold temperature and specific accessibility services",{skip:process.env.IS_FOREST_FAQ_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]),before=structuredClone(s);
  const html=await fetchNordicSource(url,{timeoutMs:7000,retries:0});
  applyNordicReviewedArticle(page,s,html,now);
  assert.deepEqual(s.pools.slice(0,2).map(p=>p.depth),[[1.25,1.25],[1.25,1.25]]);
  assert.equal(s.pools[2].depth,undefined);
  assert.equal(s.pools[2].temperatureApproximate,12);
  assert.equal(s.pools[2].temperatureSource.url,url);
  for(let i=0;i<2;i++){
    assert.equal(s.pools[i].temperatureApproximate,before.pools[i].temperatureApproximate);
    assert.deepEqual(s.pools[i].temperatureSource,before.pools[i].temperatureSource);
  }
  assert.deepEqual(s.amenities,before.amenities);
  assert.ok(s.visit.notes.some(n=>n.includes("fullbúinn búningsklefa")&&n.includes("39–41 °C")&&n.includes("Færsla ofan í vatnið er ekki útskýrð")));
  assert.deepEqual(s.sources.visit,before.sources.visit);
  const replay=structuredClone(s);
  applyNordicReviewedArticle(page,s,html,now);
  assert.deepEqual(s,replay);
});
