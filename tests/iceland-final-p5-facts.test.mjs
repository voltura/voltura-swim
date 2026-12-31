import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { applyNordicReviewedArticle,nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
const fixtures=name=>read(new URL("./fixtures/iceland-final-p5-2026-12-31/"+name+".html",import.meta.url),"utf8");
const now="2026-12-31T12:00:00.000Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("verified adult-only restrictions and named sunbathing area stay at the correct spa or pool",()=>{
  for(const [id,file,url,key,wanted] of [
    ["is-laugar-spa","laugar","https://laugarspa.is/en/badstofa","babysim",false],
    ["is-kef-spa","kef","https://www.kef.is/oryggis-og-umgengisreglur","babysim",false],
    ["is-stefanslaug","stefanslaug","https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar","relaxArea",true],
  ]){
    const f=get(id),s=f.sections[0],html=fixtures(file),page=nordicReviewedArticles("is",f,now,true).find(p=>p.url===url&&p.rules.some(r=>r.amenities?.[key]));
    assert.ok(page,id);
    const rule=page.rules.find(r=>r.amenities?.[key]);
    const exact={...page,rules:[rule],keys:[key]};
    const before=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(exact,s,"<title>Different page</title><main>Different terms</main>",now),/changed/u);
    assert.deepEqual(s,before);
    applyNordicReviewedArticle(exact,s,html,now);
    assert.equal(s.amenities[key].available,wanted);
    assert.equal(s.amenities[key].source.url,url);
    assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
    s.amenities[key]={available:!wanted,source:{url:"https://example.invalid/independent",checkedAt:now}};
    const edited=structuredClone(s);
    applyNordicReviewedArticle(exact,s,html,now);
    assert.deepEqual(s,edited);
    s.address="Wrong facility";
    assert.equal(nordicReviewedArticles("is",f,now,true).some(p=>p.rules.includes(rule)),false);
  }
});
test("Earth Lagoon prices are named advertised package starting amounts, not fixed booking prices",()=>{
  const f=get("is-myvatn-nature-baths"),s=f.sections[0],html=fixtures("earth");
  const page=nordicReviewedArticles("is",f,now,true).find(p=>p.url==="https://www.earthlagoon.is/"&&p.rules.some(r=>r.offer));
  assert.ok(page);
  const rule=page.rules.find(r=>r.offer);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("From 7.900 ISK","From 7.500 ISK"),now),/changed/u);
  applyNordicReviewedArticle(page,s,html,now);
  assert.equal(s.admission.length,1);
  assert.deepEqual(s.admission[0].prices,rule.offer.prices);
  assert.ok(s.admission[0].terms.some(t=>t.includes("7.400 ISK")&&t.includes("Athugið verð við bókun")));
  assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  s.admission[0].prices=["Independent current quote"];
  const edited=structuredClone(s);
  applyNordicReviewedArticle(page,s,html,now);
  assert.deepEqual(s,edited);
});
