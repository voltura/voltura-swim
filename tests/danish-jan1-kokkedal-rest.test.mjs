import test from "node:test";
import assert from "node:assert/strict";
import {inspectKokkedalRestGallery,readKokkedalRest,kokkedalRestUrl,kokkedalRestProof} from "../scripts/danish-kokkedal-rest-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";

const html=`<html><head><title>Wellness & fitness · Kokkedal Slot Copenhagen, North Zealand</title><link rel="canonical" href="${kokkedalRestUrl}"></head><body><main id="indhold" class="wellness-page"><h1>Wellness at the castle.</h1><p>Reserve the pool area for private use, or book a treatment. Visits must always be booked in advance.</p><section id="sensory-shower" class="wellness-gallery"><figure class="wellness-gallery-detail"><img src="/optimized/b9a2996e6494-800.webp" alt="${kokkedalRestProof}"></figure></section></main></body></html>`;
const at="2027-01-01T11:48:00Z";

test("Kokkedal rest proof requires visible exact owner gallery and reservation conditions",async()=>{
  assert.match(inspectKokkedalRestGallery(html),/^[a-f0-9]{64}$/u);
  for(const changed of [html.replace("<img ","<img hidden "), html.replace("<figure ","<figure aria-hidden=\"true\" "),
    html.replace("<figure ","<figure style=\"display: none\" "),html.replace(kokkedalRestProof,"Other pool"),
    html.replace("b9a2996e6494","other"),html.replace("Visits must always be booked in advance.","No reservation needed."),
    html.replace(kokkedalRestUrl,"https://example.org/other"),html.replace("Wellness at the castle.","Other facility")])
    assert.throws(()=>inspectKokkedalRestGallery(changed));
  let requests=0;
  await assert.rejects(readKokkedalRest(kokkedalRestUrl,async url=>{
    requests++;assert.equal(String(url),kokkedalRestUrl);
    return new Response(html,{status:200,headers:{"content-type":"text/html"}});
  }),/Changed Kokkedal wellness article/u);
  assert.equal(requests,1);
});

test("Kokkedal photo rule is separate from Danish tariff and pool route, fail closed on changed bytes",()=>{
  const rule=nordicVisitorReviews.get("dk-kokkedal-slot-spa").find(r=>r.url===kokkedalRestUrl);
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  const f={id:rule.sectionId,name,operator,municipalityCode,sections:[s]};
  const pages=()=>nordicReviewedArticles("dk",f,at,true);
  const page=pages().find(p=>p.url===kokkedalRestUrl);
  assert.equal(page.readDocument,readKokkedalRest);
  assert.equal(page.rules.length,1);
  assert.notEqual(pages().find(p=>p.url===rule.website)?.readDocument,readKokkedalRest);
  assert.throws(()=>applyNordicReviewedArticle(page,s,new Uint8Array(39156),at));
  assert.equal(s.amenities.relaxArea,undefined);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/forhåndsreservation/u);
  assert.equal(s.amenities.hotTub,undefined);
  assert.equal(s.admission,undefined);
  s.address="Wrong venue";
  assert.equal(pages().some(p=>p.url===kokkedalRestUrl),false);
});

import {inspectSlotsoebadetRestGallery,readSlotsoebadetRest,slotsoebadetRestUrl,slotsoebadetRestPhoto,slotsoebadetRestProof} from "../scripts/danish-slotsoebadet-rest-source.mjs";
const slotsHtml=`<html><head><title>Årstidsbassin - Slotssøbadet - Akturum</title><link rel="canonical" href="${slotsoebadetRestUrl}"></head><body><article class="main_article"><div class="subpage_hero"><h1>Årstidsbassin</h1></div><div class="subpage_article_first"><div class="subpage_article_image"><img src="${slotsoebadetRestPhoto}"></div><p>${slotsoebadetRestProof} Vinterbadning i Slotssøbadet er gratis ved køb af entrébillet.</p></div><div class="events">Event A</div></article></body></html>`;

test("Slotsøbadet rest gallery retains exact seasonal pool access, not event listings",async()=>{
  const d=inspectSlotsoebadetRestGallery(slotsHtml);
  assert.match(d,/^[a-f0-9]{64}$/u);
  assert.equal(inspectSlotsoebadetRestGallery(slotsHtml.replace("Event A","Event B")),d);
  for(const changed of [slotsHtml.replace("<img ","<img hidden "),slotsHtml.replace(slotsoebadetRestProof,"Other place"),
    slotsHtml.replace("gratis ved køb af entrébillet","kun medlemmer"),slotsHtml.replace(slotsoebadetRestPhoto,"https://example.org/other.jpg"),
    slotsHtml.replace("<div class=\"events\">","<div>"),slotsHtml.replace("Årstidsbassin</h1>","Other facility</h1>")])assert.throws(()=>inspectSlotsoebadetRestGallery(changed));
  let requests=0;
  await assert.rejects(readSlotsoebadetRest(slotsoebadetRestUrl,async url=>{
    requests++;assert.equal(String(url),slotsoebadetRestUrl);
    return new Response(slotsHtml,{status:200,headers:{"content-type":"text/html"}});
  }),/Changed Slotsøbadet outdoor pool article/u);
  assert.equal(requests,1);
});
test("Slotsøbadet terrace only enriches exact ordinary pool facility and changed photo fails closed",()=>{
  const rule=nordicVisitorReviews.get("dk-slotsoebadet").find(r=>r.url===slotsoebadetRestUrl);
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  const f={id:rule.sectionId,name,operator,municipalityCode,sections:[s]};
  const pages=()=>nordicReviewedArticles("dk",f,at,true);
  const page=pages().find(p=>p.url===slotsoebadetRestUrl);
  assert.equal(page.readDocument,readSlotsoebadetRest);
  assert.equal(page.rules.length,1);
  assert.throws(()=>applyNordicReviewedArticle(page,s,new Uint8Array(353056),at));
  assert.equal(s.amenities.relaxArea,undefined);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/udendørs terrasse/u);
  assert.match(s.amenities.relaxArea.guidance,/Ikke en dokumenteret indendørs lounge/u);
  assert.equal(s.amenities.cafe,undefined);
  assert.equal(s.admission,undefined);
  assert.equal(s.pools.length,0);
  s.name="Dronning Dorotheas Badstue";
  assert.equal(pages().some(p=>p.url===slotsoebadetRestUrl),false);
});

test("Islands Brygge adjoining lawn scope does not claim deck sunbathing or indoor wellness",()=>{
  const rule=nordicVisitorReviews.get("dk-islands-brygge").find(r=>r.amenities?.relaxArea&&r.checkedAt.startsWith("2027-01-01T11:"));
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  const f={id:rule.sectionId,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Other</title><p>Unchanged slogan</p>",at));
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/tilstødende offentlige udendørs opholdsareal/u);
  assert.match(s.amenities.relaxArea.guidance,/ikke en indendørs lounge/u);
  assert.equal(s.amenities.accessible,undefined);
  assert.equal(s.admission,undefined);
  s.environment="indoor";
  assert.equal(nordicReviewedArticles("dk",f,at,true).some(p=>p.url===rule.url),false);
});

test("Valhal public roof terrace excludes indoor members-only spaces",()=>{
  const rule=nordicVisitorReviews.get("dk-valhal-havbad").find(r=>r.amenities?.relaxArea&&r.checkedAt.startsWith("2027-01-01T11:"));
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  const f={id:rule.sectionId,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Other venue</title><p>Terrace</p>",at));
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/offentlig udendørs tagterrasse/u);
  assert.match(s.amenities.relaxArea.guidance,/ikke dokumentation for liggestole eller adgang til fælleslokalet/u);
  assert.equal(s.amenities.sauna,undefined);
  assert.equal(s.admission,undefined);
});
