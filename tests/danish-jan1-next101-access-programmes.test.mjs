import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {munkeboPreviewUrl,munkeboPreviewFingerprint,munkeboAccessProof} from "../scripts/danish-munkebo-reopening-source.mjs";
import {themRampUrl,themRampPhoto,themRampProof,inspectThemRampGallery,readThemRamp} from "../scripts/danish-them-ramp-source.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T13:47:00Z";
const ids=["dk-arena-aabenraa","dk-grindsted-svoemmehal","dk-munkebo-idraetscenter","dk-engholm-svoemmehal","dk-blovstroed-svoemmehal","dk-them-svoemmehal"];
const rules=ids.map(id=>nordicVisitorReviews.get(id).find(r=>r.checkedAt.startsWith("2027-01-01T13:")&&r.amenityGuidance));
assert.equal(rules.filter(Boolean).length,6);
function candidate(rule){
  const f=structuredClone(seed.facilities.find(f=>f.id===rule.sectionId)),s=f.sections[0],key=Object.keys(rule.amenities)[0];
  s.amenities[key]={available:null};
  return {f,s,key};
}
const sourceOf=r=>({url:r.url,checkedAt:r.checkedAt});

test("six exact Danish section adaptations and event sauna facts preserve all unrelated data",()=>{
  for(const rule of rules){
    const {f,s,key}=candidate(rule),prior=structuredClone(f);
    const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(rule));
    assert.ok(page,rule.sectionId);
    assert.ok(recordNordicVisitorFacts(s,rule,sourceOf(rule)),rule.sectionId);
    assert.deepEqual(s.amenities[key],{available:true,source:sourceOf(rule),...(rule.physicalReviewValidTo&&{validTo:rule.physicalReviewValidTo}),guidance:rule.amenityGuidance[key]});
    prior.sections[0].amenities[key]=structuredClone(s.amenities[key]); assert.deepEqual(f,prior);
    const independent={available:false,source:{url:"https://example.com/independent",checkedAt:at}};
    s.amenities[key]=independent;
    assert.equal(recordNordicVisitorFacts(s,rule,sourceOf(rule)),false);
    assert.deepEqual(s.amenities[key],independent);
    s.address="Other hall";
    assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(rule)));
  }
});
test("Engholm and Blovstrød independently booked sauna facts expire after exact event or course end",async()=>{
  for(const rule of rules.filter(r=>r.physicalReviewValidTo)){
    const {f,s,key}=candidate(rule),source=sourceOf(rule);
    assert.ok(recordNordicVisitorFacts(s,rule,source));
    const prior=structuredClone(s),after=new Date(Date.parse(rule.until)+12*60*60*1000),next=after.toISOString().slice(0,10);
    assert.equal(documentedAmenity(s,key,rule.physicalReviewValidTo).available,true);
    assert.equal(documentedAmenity(s,key,next).available,null);
    assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},true),false);
    assert.deepEqual(s,prior);
    assert.ok(!nordicReviewedArticles("dk",f,after.toISOString(),true).some(p=>p.rules.includes(rule)));
    const h=await collectionHealth({...seed,facilities:[f]},after);
    assert.ok(h.queue.some(q=>q.section===s.id&&q.field===key));
    s.amenities[key]={available:null};
    const invalid=structuredClone(rule);invalid.digest="0".repeat(64);
    assert.equal(recordNordicVisitorFacts(s,invalid,source),false);
    assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:after.toISOString()},true),false);
  }
});
test("Arena, MAGION, Engholm and Blovstrød exact visible reviewed articles reject changed evidence",()=>{
  for(const rule of rules.filter(r=>r.url!==munkeboPreviewUrl&&r.url!==themRampUrl)){
    const {f,s,key}=candidate(rule),page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(rule));
    const html=`<title>Exact pool</title><link rel="canonical" href="${rule.url}"><main><h1>Named venue</h1><p>${rule.amenities[key]}</p></main>`;
    const a=reviewedArticleFingerprint(html,rule.url);assert.ok(a.text.includes(rule.amenities[key]));
    const b=reviewedArticleFingerprint(html.replace("<p>","<p hidden>"),rule.url);
    assert.ok(!b.text.includes(rule.amenities[key]));assert.notEqual(a.digest,b.digest);
    assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace(rule.amenities[key],"Withdrawn"),at));
    assert.deepEqual(s.amenities[key],{available:null});
  }
});

const newsTitle="Så er renoveringen af Munkebo Svømmehal endelig helt færdig";
const newsUrl="https://kjavis.dk/saa-er-renoveringen-af-munkebo-svoemmehal-endelig-helt-faerdig/";
const card=`<div class="td_module_wrap"><h3 class="td-module-title"><a href="${newsUrl}">${newsTitle}</a></h3><time datetime="2026-11-08T10:30:29+00:00">8. november 2026</time><div class="td-excerpt">Blandt de nye faciliteter er dette ${munkeboAccessProof} Foto:...</div></div>`;
const publicPage=`<html><head><title>Munkebo | Kjerteminde Avis | Side 2</title><title>Munkebo – Side 2 – Kjerteminde Avis</title><link rel="canonical" href="${munkeboPreviewUrl}"></head><body><h1>Munkebo</h1>${card}</body></html>`;
test("Munkebo extracts only one dated visible public preview, never paywalled article content",()=>{
  const a=munkeboPreviewFingerprint(publicPage,munkeboPreviewUrl);
  assert.ok(a.text.includes(munkeboAccessProof));assert.match(a.text,/2026-11-08T10:30:29/);
  assert.equal(reviewedArticleFingerprint(publicPage,munkeboPreviewUrl).digest,a.digest);
  for(const changed of [publicPage.replace("td-excerpt\"","td-excerpt\" hidden"),publicPage.replace("td-excerpt\"","td-excerpt\" style=\"opacity:0\""),publicPage.replace("2026-11-08","2025-11-08"),publicPage.replace(newsUrl,"https://example.com/other"),publicPage.replace(munkeboAccessProof,"Future proposal"),publicPage.replace("</body>",card+"</body>"),publicPage.replace("<head>","<head><base href=\"https://example.com\">")]){
    assert.throws(()=>munkeboPreviewFingerprint(changed,munkeboPreviewUrl));
  }
  assert.throws(()=>munkeboPreviewFingerprint(publicPage,newsUrl));
});
const beforePhoto="https://danskfolie.dk/wp-content/uploads/2026/09/Them-Hallerne-scaled.jpg";
const gallery=`<html><head><title>Them Svømmehal - 2025 - Dansk Folie</title><link rel="canonical" href="${themRampUrl}"></head><body><h1>Them Svømmehal – 2025</h1><p>29. september 2026 klargøring af varmtvandsbassin og børne/-babybassin. ${themRampProof}</p><div class="elementskit-image-comparison image-comparison-container"><img src="${beforePhoto}" alt="Them Hallerne"><img src="${themRampPhoto}" alt="Them Hallerne3"></div></body></html>`;
test("Them post-renovation ramp source requires exact dated comparison photo and rejects changed image",async()=>{
  assert.match(inspectThemRampGallery(gallery),/^[a-f0-9]{64}$/u);
  for(const changed of [gallery.replace(themRampPhoto,"https://example.com/other.jpg"),gallery.replace(themRampPhoto,beforePhoto),gallery.replace("Them Hallerne3\"","Them Hallerne3\" hidden"),gallery.replace("2026","2025"),gallery.replace(themRampProof,"Future work proposed"),gallery.replace("</body>",`<img src="${themRampPhoto}"></body>`),gallery.replace("<head>","<head><base href=\"https://example.com\">")])assert.throws(()=>inspectThemRampGallery(changed));
  let requests=0;
  await assert.rejects(readThemRamp(themRampUrl,async url=>{
    requests++;assert.equal(String(url),themRampUrl);
    return new Response(gallery,{status:200,headers:{"content-type":"text/html"}});
  }),/Changed Them warm pool project article/u);
  assert.equal(requests,1);
  const rule=rules.find(r=>r.url===themRampUrl),{f,s,key}=candidate(rule);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(rule));
  assert.equal(page.readDocument,readThemRamp);
  assert.throws(()=>applyNordicReviewedArticle(page,s,new Uint8Array(423010),at));
  assert.deepEqual(s.amenities[key],{available:null});
});
