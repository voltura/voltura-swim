import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {solabadetPublicUrl,solabadetPublicPanelDigest,solabadetTicket129 as r,solabadetGeometry129 as geometry,retireSolabadetTariff145,solabadetHistoricalTariff145,solabadetTariffCaptionObserved145} from "../scripts/norwegian-solabadet-panels129.mjs";
import {norwegianOrdinaryPoolReviews,recordNorwegianOrdinaryPoolAbsence} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
const whirl=norwegianOrdinaryPoolReviews.find(r=>r.sectionId==="no-solabadet");
const at="2027-01-02T03:00:00Z";
const tableRows=[
  ["Billettype","Pris"],["Enkeltbillett","85"],["Enkeltbillett student/honnør/barn","45"],
  ["Klippekort 10 klipp, voksen","560"],["Klippekort 10 klipp, student/honnør/barn","295"],
  ["Halvårskort","1410"],["Halvårskort student/honnør/barn","675"],["Helårskort","2525"],
  ["Helårskort student/honnør/barn","1130"],
  ["Leie av svømmehall, inkl. garderobe, for bedrifter, lag og organisasjoner (per time)","1015"],
  ["Overtidstillegg når arrangementet går utenom ordinær åpningstid","560"],["ARMBÅND TIL KORT (engangskjøp)","100"]
];
const table="<table>"+tableRows.map(r=>"<tr>"+r.map(x=>"<td>"+x+"</td>").join("")+"</tr>").join("")+"</table>";
const panel=(title,id,body)=>'<div class="faq"><div class="divFaqSporsmal"><button class="js-toggle-faq-button" type="button" aria-expanded="false" aria-controls="'+id+'">'+title+'</button></div><div class="divFaqSvar" aria-hidden="true" id="'+id+'">'+body+'</div></div>';
const html='<html><head><title>Solabadet - Sola kommune</title></head><body><main><h1>Solabadet</h1><p>Besøksadresse Kornbergvegen 24, 4055</p><article class="artikkel"><div class="faqWrapper js-faq">'+panel("Billettpriser","faq_abcdef123_svar_1",table)+panel("Fasiliteter","faq_abcdef123_svar_2","<ul><li>konkurransebasseng</li><li>opplæringsbasseng</li><li>terapibasseng</li><li>innbydende foajé</li><li>felles badstue</li><li>moderne garderobeanlegg med egne familiegarderober</li></ul>")+'</div></article></main></body></html>';
test("Solabadet exact current ordinary public tariff uses only named public panel and retains every other fact",()=>{
  assert.equal(solabadetPublicPanelDigest(html,solabadetPublicUrl),r.digest);
  assert.equal(solabadetPublicPanelDigest(html,solabadetPublicUrl,"Fasiliteter"),"6c51ff3791598c91fc6c37458442ee687d711a0e2d6b591921b4e80c5499fdae");
  const f=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0];
  delete s.admission;
  const before=structuredClone(s);
  const review=nordicReviewedArticles("no",f,at,true).find(p=>p.url===r.url&&p.rules.includes(r));
  assert.ok(review);
  applyNordicReviewedArticle(review,s,html,at);
  const expected={...before,admission:[{url:r.url,checkedAt:at,...r.offer}]};
  expected.amenities.hotTub={available:false,source:{url:whirl.url,checkedAt:whirl.checkedAt},validTo:"2027-06-30",guidance:whirl.amenityGuidance.hotTub};
  assert.deepEqual(s,expected);
  assert.equal(s.admission[0].prices.some(p=>p.includes("1015")),false);
  assert.match(s.admission[0].terms[0],/100 kr/);
  const changed=html.replace(">85<",">86<");
  assert.equal(reviewedArticleFingerprint(changed,r.url).digest,reviewedArticleFingerprint(html,r.url).digest);
  for(const adverse of [changed,html.replace("Billettpriser","Andre priser"),html.replace('aria-expanded="false"','aria-expanded="true"'),html.replace("<td>85","<td hidden>85"),html.replace("Kornbergvegen 24","Kornbergvegen 25"),html.replace("Solabadet - Sola kommune","Other - Sola kommune"),html.replace('id="faq_abcdef123_svar_1"','id="faq_abcdef123_svar_2"')]){
    assert.throws(()=>solabadetPublicPanelDigest(adverse,r.url));
    const prior=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(review,s,adverse,at));
    assert.deepEqual(s,prior);
  }
  assert.throws(()=>solabadetPublicPanelDigest(html,"https://www.sola.kommune.no/other/"));
  assert.throws(()=>solabadetPublicPanelDigest(html.replace("<table>","<table><caption>Billettpriser Solabadet svømmehall 2026</caption>"),r.url));
});

test("Solabadet independently measured two named basins preserve main lane evidence and support same exact ordinary whirlpool scope",()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0];
 s.amenities.hotTub={available:null};
 const before=structuredClone(s),src={url:geometry.url,checkedAt:geometry.checkedAt};
 assert.equal(recordNordicPoolReview(s,geometry,src),true);
 assert.deepEqual(s.pools,[before.pools[0],{...before.pools[1],length:12.5,width:9.6},{...before.pools[2],length:12.5,width:9.6}]);
 assert.deepEqual(s.sources.poolMeasurements,src);
 assert.deepEqual(s.pools[0].lanesSource,before.pools[0].lanesSource);
 assert.equal(s.pools.every(p=>p.temperature===undefined&&p.temperatureSource===undefined),true);
 const post=structuredClone(s);
 assert.equal(recordNorwegianOrdinaryPoolAbsence(s,whirl,{url:whirl.url,checkedAt:whirl.checkedAt},at),true);
 assert.deepEqual({...s,amenities:post.amenities},post);
 for(const mutate of [s=>s.pools.push({name:"Boblebad",kind:"leisure"}),s=>s.pools[1].length=10,s=>s.pools[2].temperature=[35,35],s=>s.pools[0].lanesSource.url="https://example.test/other",s=>s.amenities.hotTub={available:true,source:{url:"https://example.test/current",checkedAt:at}}]){
  const other=structuredClone(post);mutate(other);const exact=structuredClone(other);
  assert.equal(recordNorwegianOrdinaryPoolAbsence(other,whirl,{url:whirl.url,checkedAt:whirl.checkedAt},at),false);
  assert.deepEqual(other,exact);
 }
 const wrong=structuredClone(before);wrong.sources.poolMeasurements.url="https://example.test/other";
 const exact=structuredClone(wrong);assert.equal(recordNordicPoolReview(wrong,geometry,src),false);assert.deepEqual(wrong,exact);
});

test("Solabadet 2026 caption retires only exact legacy offer after observed time, preserves historical guidance and independent evidence",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0];
  const old={...r.offer,url:r.url,checkedAt:"2027-01-02T02:15:13.561Z"};
  const independent={title:"Independent later ticket",scope:"Different current product",prices:["100 kr"],url:"https://example.test/ticket",checkedAt:"2027-01-02T07:00:00Z",terms:[]};
  s.admission=[old,independent];
  const candidate={market:"no",facilities:[f]};
  assert.equal(retireSolabadetTariff145(candidate,"2027-01-02T06:59:30.526Z"),false);
  const before=structuredClone(s);
  assert.equal(retireSolabadetTariff145(candidate,"2027-01-02T10:00:00Z"),true);
  assert.deepEqual(s.admission,[independent]);
  assert.ok(s.visit.notes.includes(solabadetHistoricalTariff145));
  assert.ok(solabadetHistoricalTariff145.length<=500);
  assert.deepEqual({...s,admission:before.admission,visit:before.visit},before);
  assert.equal(retireSolabadetTariff145(candidate,"2027-01-02T10:00:00Z"),false);
  assert.equal(r.until,solabadetTariffCaptionObserved145);
  const current=nordicReviewedArticles("no",f,"2027-01-02T10:00:00Z",true);
  assert.ok(!current.some(page=>page.rules.includes(r)));
  const wrong=structuredClone(candidate);wrong.facilities[0].sections[0].address="Other";wrong.facilities[0].sections[0].admission=[old];
  const snapshot=structuredClone(wrong);
  assert.equal(retireSolabadetTariff145(wrong,"2027-01-02T10:00:00Z"),false);
  assert.deepEqual(wrong,snapshot);
});
