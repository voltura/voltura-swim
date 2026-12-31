import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { federationCoursePages } from "../scripts/norwegian-federation-courses.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";

function pageHtml(edition){
  const card=id=>'<div class="dxcvFlowCard gjCard"><div class="gjVisKursnavn">Course '+id+'</div><table><tr><td>Sted</td><td>'+edition.venue+'</td></tr><tr><td>'+id+'</td><td>04.01.2027 - 12.04.2027</td></tr><tr><td>Arrangør</td><td>'+edition.club+'</td></tr><tr><td>Ledige plasser</td><td>4</td></tr></table></div>';
  return '<title>tryggivann.no - Søk etter opplæring hos klubb</title><span id="lblKlubbValgt">'+edition.club+'</span><span id="lblKlubbValgt2">'+edition.club+'</span><div id="cbResultat"><table id="cvResultat_DXMainTable"><tr><td>'+edition.courses.map(card).join("")+'</td></tr></table></div>';
}
test("federation course fingerprint pins listed courses and venues, not fluctuating capacity",()=>{
  for(const [url,edition] of federationCoursePages){
    const html=pageHtml(edition),digest=reviewedArticleFingerprint(html,url).digest;
    assert.equal(reviewedArticleFingerprint(html.replaceAll(">4</td>",">0</td>"),url).digest,digest);
    assert.notEqual(reviewedArticleFingerprint(html.replace("04.01.2027","05.01.2027"),url).digest,digest);
    assert.throws(()=>reviewedArticleFingerprint(html.replace(edition.venue,"Other venue"),url),/named pool changed/u);
    assert.throws(()=>reviewedArticleFingerprint(html.replace('class="dxcvFlowCard gjCard"','hidden class="dxcvFlowCard gjCard"'),url),/named pool changed/u);
    assert.throws(()=>reviewedArticleFingerprint(html.replace(edition.club,"Different club"),url),/club identity changed/u);
  }
});
test("Lillesand and Østersund published lessons do not imply public drop-in access or change other facts",()=>{
  const at="2026-12-31T13:50:42Z";
  for(const [id,url] of [["no-lillesand-svommehall","https://tryggivann.no/finnkursklubb.aspx?arr=180&kurstype=-1"],["no-ostersund-svommehall","https://tryggivann.no/finnkursklubb.aspx?arr=100&kurstype=-1"]]){
    const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url);assert.ok(page);
    const html=pageHtml(federationCoursePages.get(url)),synthetic={...page,rules:page.rules.map(rule=>({...rule,digest:reviewedArticleFingerprint(html,url).digest}))};
    applyNordicReviewedArticle(synthetic,s,html,at);
    assert.deepEqual(s.amenities.classes,{available:true,source:{url,checkedAt:at},validTo:id==="no-lillesand-svommehall"?"2027-04-12":"2027-05-24"});
    assert.deepEqual(s.amenities.babysim,before.amenities.babysim);
    assert.ok(s.visit.links.some(x=>x.url===url));
    for(const field of ["hours","exceptions","admission","booking","pools"])assert.deepEqual(s[field],before[field]);
    const wrong=structuredClone(f);wrong.sections[0].address="Other pool";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.url===url));
  }
});
