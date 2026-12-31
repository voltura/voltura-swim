import {test} from "node:test";
import assert from "node:assert/strict";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
const id="dk-vestamager-svoemmehal",rule=nordicPoolReviews.get(id).find(r=>r.pools?.some(p=>p.temperature)),url=rule.url;
const model={Headline:"Vestamager Svømmehal",Breadcrumb:[{Name:"Vestamager Svømmehal",Url:new URL(url).pathname}],MainContent:"<p>Temperaturen i de store bassiner vil foreløbigt være nedsat til 26 grader.</p>",Unrelated:"Unrelated data not published"};
const esc=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;");
const page=m=>'<html><head><title>Vestamager Svømmehal</title></head><body><main><div class="js-gridcontentpage" data-model="'+esc(JSON.stringify(m))+'"></div><div style="display:none">Search mirror 29 degrees</div></main></body></html>';
test("Tårnby consumes only the exact venue's published Vue MainContent; hidden index mirror excluded",()=>{
  const p=reviewedArticleFingerprint(page(model),url);
  assert.match(p.text,/26 grader/);assert.doesNotMatch(p.text,/Unrelated|29 degrees/);
  assert.throws(()=>reviewedArticleFingerprint(page({...model,Headline:"Kastrup Svømmehal"}),url),/identity/);
  assert.throws(()=>reviewedArticleFingerprint(page({...model,Breadcrumb:[{Name:"Wrong venue",Url:"/elsewhere/"}]}),url),/identity/);
  assert.notEqual(reviewedArticleFingerprint(page({...model,MainContent:"<p>Changed temperature</p>"}),url).digest,p.digest);
});
test("Vestamager applies the temporary announced 26°C to large lap basins only",()=>{
  const s={id,sources:{},pools:[{name:"25 meter bassin",kind:"lap",length:25,lanes:10},{name:"50 meter bassin",kind:"lap",length:50,lanes:4},{name:"Morskabsbassin",kind:"leisure"},{name:"Varmtvandsbassin",kind:"leisure"}]};
  const source={url,checkedAt:"2026-12-31T12:00:00Z"};
  assert.ok(recordNordicPoolReview(s,rule,source,true));
  assert.deepEqual(s.pools.slice(0,2).map(p=>p.temperature),[[26,26],[26,26]]);
  assert.deepEqual(s.pools.slice(2).map(p=>p.temperature),[undefined,undefined]);
  assert.equal(s.pools[0].lanes,10);
  s.pools[0].temperature=[28,28];s.pools[0].temperatureSource={url:"https://example.org/independent",checkedAt:"2026-12-30T12:00Z"};
  recordNordicPoolReview(s,rule,source,true);assert.deepEqual(s.pools[0].temperature,[28,28]);
});
