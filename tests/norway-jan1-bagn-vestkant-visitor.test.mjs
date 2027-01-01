import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import {bagnGymUrl,bagnClassesUrl,bagnGymProof,bagnClassesProof} from "../scripts/norwegian-sor-aurdal-visitor-source.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {documentedAmenity} from "../src/model.ts";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";

const at="2027-01-01T05:16:00Z";
const gymDescription=bagnGymProof+" På denne siden booker du treningstid. Rommet er ca 60-70 m2 og har frivekter, apparater og 2 tredemøller. Av administrative grunner er det ikke tilbud om drop inn, månedsabm eller lignende. Det forutsettes at en er/blir medlem i Bagn IL. Treningsrommet kan ikke brukes uten reservasjon/booket time.";
const gymHtml='<html><head><title>Nettbestilling | Bagn treningsrom Sør-Aurdalshallen</title><link rel="canonical" href="'+bagnGymUrl.slice(0,-1)+'"></head><body><h1>Bagn treningsrom Sør-Aurdalshallen</h1><h1>Bagn treningsrom Sør-Aurdalshallen</h1><div class="_5jvERq_card"><h3>Hvem vi er</h3><div class="zrAm1W_text"><p>'+gymDescription+'</p></div></div><div class="_5jvERq_card"><h3>Adresse</h3><div class="cFvU2q_address"><div class="cFvU2q_note">Fossvangbakkin 15, Bagn<br>Sør-Aurdalshallen inngang D</div></div></div></body></html>';
const activityId="faq_e5c2dc95-c01b-4416-905f-7d551d19b0a3_svar_3";
const classesHtml='<html><head><title>Frisklivssentralen - Sør-Aurdal kommune</title><base href="/"></head><body><article><h1>Frisklivssentralen</h1><div class="faq"><div class="divFaqSporsmal"><button class="js-toggle-faq-button" type="button" aria-expanded="false" aria-controls="'+activityId+'">Gruppetrening</button></div><div id="'+activityId+'" class="divFaqSvar" aria-hidden="true"><p>Friskliv Basseng</p><p>Trening som passer alle som er trygge og selvstendige i vann. Fin treningsform.</p><p>Tid: Tirsdager kl. 13.45 - 15.15</p><p>Sted: Svømmehallen, Sør-Aurdalshallen, inngang fra Dalagata</p></div></div></article></body></html>';
test("Bagn source only accepts named public membership gym, visible address and access terms",()=>{
  const p=reviewedArticleFingerprint(gymHtml,bagnGymUrl);assert.ok(p.text.includes(bagnGymProof));
  for(const changed of [
    gymHtml.replace("Fossvangbakkin 15, Bagn","Other venue"),gymHtml.replace('class="cFvU2q_note"','class="cFvU2q_note" hidden'),
    gymHtml.replace("kan ikke brukes uten reservasjon/booket time.","has another access rule"),
    gymHtml.replace('class="zrAm1W_text"','class="zrAm1W_text" hidden'),gymHtml.replace("</head>","<base href='/'> </head>"),
  ])assert.throws(()=>reviewedArticleFingerprint(changed,bagnGymUrl),/Changed/);
  assert.notEqual(reviewedArticleFingerprint(gymHtml.replace("treningstid.","treningstid i ny ordning."),bagnGymUrl).digest,p.digest);
});
test("Municipal public accordion verifies only contiguous named aquatic class, not hidden draft or wrong hall",()=>{
  const p=reviewedArticleFingerprint(classesHtml,bagnClassesUrl);assert.ok(p.text.includes(bagnClassesProof));
  for(const changed of [
    classesHtml.replace("Svømmehallen, Sør-Aurdalshallen","Other pool"),
    classesHtml.replace('type="button"','type="button" disabled'),
    classesHtml.replace('<p>Tid:','<p hidden>Tid:'),
    classesHtml.replace('class="divFaqSvar"','class="divFaqSvar" hidden'),
    classesHtml.replace('<p>Tid:', '<div>other intervening activity</div><p>Tid:'),
    classesHtml.replace('aria-controls="'+activityId+'"','aria-controls="different-panel"'),
    classesHtml.replace('aria-hidden="true">','aria-hidden="true"><div id="'+activityId+'"></div>'),
  ])assert.throws(()=>reviewedArticleFingerprint(changed,bagnClassesUrl),/Changed/);
  assert.notEqual(reviewedArticleFingerprint(classesHtml.replace("Tirsdager","Onsdager"),bagnClassesUrl).digest,p.digest);
});
const pairs=[
 ["no-norefjell-velvaere-spa","classes","https://www.norefjellskiogspa.no/eventkalender/","Hatha Yoga i spa hver lørdag morgen kl 7"],
 ["no-sor-aurdal-folkebad","gym",bagnGymUrl,"Treningsrommet kan ikke brukes uten reservasjon/booket time."],
 ["no-sor-aurdal-folkebad","classes",bagnClassesUrl,"Sted: Svømmehallen, Sør-Aurdalshallen, inngang fra Dalagata"],
 ["no-vestkantbadet","classes","https://www.sommerrohouse.com/vestkantbadet/gruppetimer/","Hotellgjester og medlemmer av Vestkantbadet er hjertelig velkomne til å teste våre gruppetimer."],
];
for(const [id,key,url,changed] of pairs){
  const rule=nordicVisitorReviews.get(id).find(r=>r.url===url),seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),source={url,checkedAt:rule.checkedAt};
  test(id+" independent scoped "+key,()=>{
    const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
    assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
    assert.ok(!isNordicReviewDestination("no",{...f,operator:"Foreign"},s,entry,rule,at));
    assert.ok(!isNordicReviewDestination("no",f,{...s,address:"Foreign"},entry,rule,at));
    s.amenities[key]={available:null};
    assert.ok(recordNordicVisitorFacts(s,rule,source));assert.equal(s.amenities[key].available,true);
    s.amenities[key]={available:false,source:{url:rule.website,checkedAt:at}};
    assert.ok(!recordNordicVisitorFacts(s,rule,source));assert.equal(s.amenities[key].available,false);
    const c=structuredClone(catalogue);const x=c.facilities.find(f=>f.id===id).sections[0];
    x.amenities[key]={available:null};assert.ok(recordNordicVisitorFacts(x,rule,source));validateMarketCatalogue("no",c,true);
  });
  if(process.env.VOLTURA_LIVE_NORWAY)test(id+" direct "+key+" article and altered proof refusal",async()=>{
    const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
    const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);assert.equal(r.url,url);
    const html=await r.text();s.amenities[key]={available:null};
    applyNordicReviewedArticle(page,s,html,at);assert.equal(s.amenities[key].available,true);
    const $=load(html);const normalize=t=>t.replace(/\s+/gu," ").trim();
    const nodes=$("body *").filter((_,n)=>normalize($(n).text()).includes(changed)&&!$(n).children().toArray().some(x=>normalize($(x).text()).includes(changed)));assert.ok(nodes.length);
    nodes.each((_,n)=>$(n).text(normalize($(n).text()).replace(changed,"different facility")));
    s.amenities[key]={available:null};assert.throws(()=>applyNordicReviewedArticle(page,s,$.html(),at));assert.equal(s.amenities[key].available,null);
  });
}

test("Norefjell's exact January–April spa class expires, excludes the separate Bøseter pool, preserves other evidence",()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id==="no-norefjell-velvaere-spa")),s=f.sections[0],other=f.sections[1];
  const rule=nordicVisitorReviews.get(s.id).find(r=>r.courseValidTo==="2027-04-30"),source={url:rule.url,checkedAt:rule.checkedAt};
  assert.ok(rule);assert.equal(recordNordicVisitorFacts(s,rule,source),true);
  assert.equal(documentedAmenity(s,"classes","2027-04-30").available,true);
  assert.equal(documentedAmenity(s,"classes","2027-05-01").available,null);
  assert.equal(documentedAmenity(other,"classes","2027-01-01").available,null);
  assert.equal(nordicReviewedArticles("no",f,rule.until,true).some(p=>p.url===rule.url),false);
  const empty=structuredClone(catalogue.facilities.find(f=>f.id==="no-norefjell-velvaere-spa")).sections[0];
  recordNordicVisitorFacts(empty,rule,{...source,checkedAt:"2027-05-01T00:00:00Z"},true);
  assert.equal(empty.amenities.classes.available,null);
  assert.equal(recordNordicVisitorFacts(empty,{...rule,digest:"bad"},source),false);
});
