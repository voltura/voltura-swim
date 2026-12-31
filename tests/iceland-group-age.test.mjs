import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { applyNordicReviewedArticle,nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};

test("venue-wide age policy excludes baby swimming across both published admission periods",()=>{
  const now="2026-12-31T12:00:00.000Z";
  for(const [id,url,file] of [
    ["is-midgardur-spa","https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa","midgardur"],
  ]){
    const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0];
    const html=read(new URL("./fixtures/iceland-group-age-2026-12-31/"+file+".html",import.meta.url),"utf8");
    const page=nordicReviewedArticles("is",f,now,true).find(p=>p.url===url&&p.rules.some(r=>r.amenities?.babysim));
    assert.ok(page,id);
    const rule=page.rules.find(r=>r.amenities?.babysim);
    const exact={...page,rules:[rule],keys:["babysim"]},before=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(exact,s,html.replace("children aged 6-12","children aged 0-12"),now),/changed/u);
    assert.deepEqual(s,before);
    applyNordicReviewedArticle(exact,s,html,now);
    assert.deepEqual(s.amenities.babysim,{available:false,source:{url,checkedAt:now}});
    assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
    s.amenities.babysim={available:true,source:{url:"https://example.invalid/independent",checkedAt:now}};
    const independent=structuredClone(s);
    applyNordicReviewedArticle(exact,s,html,now);
    assert.deepEqual(s,independent);
    s.address="Wrong facility";
    assert.equal(nordicReviewedArticles("is",f,now,true).some(p=>p.rules.includes(rule)),false);
  }
});
