import test from "node:test";
import assert from "node:assert/strict";
import {inspectRingkoebingAccessGallery,readRingkoebingAccess,ringkoebingAccessUrl,ringkoebingAccessPhoto,ringkoebingAccessProof} from "../scripts/danish-ringkoebing-access-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";

const title="Ringkøbing Svømmehal genåbner onsdag den 9. juli";
const photoPath=new URL(ringkoebingAccessPhoto).pathname;
const html=`<html><head><title>${title}</title></head><body><div class="container article__item"><h1>${title}</h1><p>${ringkoebingAccessProof} Genåbningen finder sted onsdag den 9. juli</p><div class="row"><div class="col-xs-12 col-sm-8"><img src="${photoPath}"></div></div></div></body></html>`;
const at="2027-01-01T11:48:00Z";

test("Ringkøbing adapted staircase requires exact public post-renovation gallery identity",async()=>{
  assert.match(inspectRingkoebingAccessGallery(html),/^[a-f0-9]{64}$/u);
  for(const changed of [html.replace("<img ","<img hidden "),html.replace("<img ","<img style=\"opacity:0\" "),
    html.replace("<div class=\"row\">","<div class=\"row\" aria-hidden=\"true\">"),html.replace(photoPath,"/other.jpg"),
    html.replace(ringkoebingAccessProof,"Future work planned"),html.replace(title,"Other venue"),
    html.replace("<head>","<head><base href=\"https://example.org\">"),html.replace("</body>",`<img src="${photoPath}"></body>`)])
    assert.throws(()=>inspectRingkoebingAccessGallery(changed));
  let requests=0;
  await assert.rejects(readRingkoebingAccess(ringkoebingAccessUrl,async url=>{
    requests++;assert.equal(String(url),ringkoebingAccessUrl);
    return new Response(html,{status:200,headers:{"content-type":"text/html"}});
  }),/Changed Ringkøbing reopening article/u);
  assert.equal(requests,1);
});
test("Ringkøbing staircase is exact positive adaptation only, changed image fails closed",()=>{
  const rule=nordicVisitorReviews.get("dk-ringkoebing-svoemmehal").find(r=>r.url===ringkoebingAccessUrl);
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  const f={id:rule.sectionId,name,operator,municipalityCode,sections:[s]};
  const pages=()=>nordicReviewedArticles("dk",f,at,true);
  const page=pages().find(p=>p.url===ringkoebingAccessUrl);
  assert.equal(page.readDocument,readRingkoebingAccess);
  assert.equal(page.rules.length,1);
  assert.throws(()=>applyNordicReviewedArticle(page,s,new Uint8Array(153114),at));
  assert.equal(s.amenities.accessible,undefined);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/håndlister på begge sider/u);
  assert.match(s.amenities.accessible.guidance,/ikke dokumentation for kørestolslift, rampe eller adgang til alle bassiner/u);
  assert.equal(s.admission,undefined);
  assert.equal(s.amenities.relaxArea,undefined);
  assert.equal(s.pools.length,0);
  s.address="Other hall";
  assert.equal(pages().some(p=>p.url===ringkoebingAccessUrl),false);
});
