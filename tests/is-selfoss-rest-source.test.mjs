import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {load} from "cheerio";
import {selfossRestArticle as url,selfossRestFingerprint} from "../scripts/iceland-selfoss-rest-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T18:05:51.000Z";
const f=()=>structuredClone(seed.facilities.find(f=>f.id==="is-sundholl-selfoss"));
const page=facility=>nordicReviewedArticles("is",facility,at,true).find(p=>p.url===url);
test("The Selfoss rest-room witness is scoped to the exact municipal swimming pool",()=>{
  const facility=f();assert.ok(page(facility).keys.includes("relaxArea"));
  assert.equal(page(facility).keys.includes("hours"),false);
  facility.sections[0].address="Different bath";assert.equal(page(facility),undefined);
  assert.throws(()=>selfossRestFingerprint("<main>svo gott hvíldarherbergi</main>",url),/Wrong Selfoss/);
});
test("Live public RÚV article binds exact operator quote and keeps access unknown",{skip:process.env.IS_SELFOSS_REST_LIVE!=="1"},async()=>{
  const facility=f(),s=facility.sections[0],p=page(facility),html=await fetchNordicSource(url);
  assert.equal(selfossRestFingerprint(html,url).digest,p.rules[0].digest);
  const old=structuredClone(s);
  applyNordicReviewedArticle(p,s,html,at);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.relaxArea.source.url,url);
  assert.match(s.amenities.relaxArea.guidance,/opnun þess og aðgangsskilmálar eru ekki staðfest/u);
  assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
  const independent=f().sections[0];
  independent.amenities.relaxArea={available:false,source:{url:"https://example.org/current",checkedAt:at}};
  applyNordicReviewedArticle(p,independent,html,at);
  assert.equal(independent.amenities.relaxArea.available,false);
  for(const change of [
    article=>{article.id=475284;},
    article=>{article.body[0].text_block.html=article.body[0].text_block.html.replace("svo gott hvíldarherbergi","ekkert hvíldarherbergi");},
    article=>{article.body[0].text_block.html=article.body[0].text_block.html.replace("forstöðumaður Sundhallar Selfoss","gestur á Selfossi");},
    article=>{article.body[0].text_block.html=article.body[0].text_block.html.replace("<p ","<p hidden ");},
  ]){
    const $=load(html),data=$("script#__NEXT_DATA__"),model=JSON.parse(data.text());change(model.props.pageProps.data.article);data.text(JSON.stringify(model));
    assert.throws(()=>applyNordicReviewedArticle(p,old,$.html(),at),/Changed Selfoss|Operator article changed/);
  }
});
