import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {matchesFinnishVisitorReview,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {syotePuikkariFingerprint,syotePuikkariUrl} from "../scripts/fi-datahub-tourism-product.mjs";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {hoursFor,hoursInPeriod,visitDisruption} from "../src/availability.ts";

const now="2027-01-01T01:00:00Z";
const cases=[
  ["fi-kyron-maauimala","cafe",true,/Talvikauden kioskin aukioloa ei ole erikseen vahvistettu/u],
  ["fi-euran-uimahalli","accessible",true,/siirrettävä allashissi/u],
  ["fi-norrvallan-uimahalli","accessible",true,/allas ja pukuhuone.*liikuntarajoitteisille/u],
  ["fi-pietarsaaren-uimahalli","accessible",true,/terapia-altaaseen pääsee luiskalla/u],
  ["fi-jatkankampan-savusauna","accessible",false,/savusauna ei ole esteetön/u],
  ["fi-kylpylahotelli-rauhalahti","accessible",false,/altaat eivät ole esteettömiä/u],
  ["fi-kylpyla-vesileppis","accessible",true,/lämpimään kylpyläaltaaseen pääsee allashissillä/u],
  ["fi-kuortaneen-uintikeskus-oy","accessible",true,/Splash-allasnostimen.*Tarkista/u],
  ["fi-rokuan-kylpyla","accessible",true,/altaaseen pääsyn apuvälineiden/iu],
  ["fi-kulttuurisauna-helsinki","accessible",false,/lauteille on kuusi porrasta ja uimapaikalle portaita/u],
  ["fi-virkistysuimala-puikkari","accessible",true,/matkailusivulla esteettömäksi/u],
];
function scoped(review) {
  const section={id:review.section,name:review.name,website:review.website,environment:review.environment,address:review.address,
    amenities:{hotTub:{available:true}},hours:[],exceptions:[],pools:[],admission:[],sources:{},notices:[]};
  const corrected=review.entries.find(e=>e.correctedAddress);
  if(corrected){section.address=corrected.correctedAddress;section.sources.address={url:corrected.url,checkedAt:corrected.checkedAt};}
  return {section,facility:{id:review.facility??review.section,municipalityCode:review.code,sections:[section]}};
}
for(const [id,key,value,scope] of cases){
  test(id+": independently scoped newest visitor evidence preserves every other field",()=>{
    const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.checkedAt>="2027-01-01T00:31"&&e.amenities?.[key]===value);
    const {section,facility}=scoped(review);assert(entry);assert(matchesFinnishVisitorReview(review,facility,section));
    assert(!matchesFinnishVisitorReview(review,facility,{...section,address:"Unrelated address"}));
    assert(!matchesFinnishVisitorReview(review,facility,{...section,name:"Unrelated facility"}));
    const before=structuredClone(section);
    assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T00:30:00Z"));
    assert.deepEqual(section,before);
    assert(recordFinnishVisitorFacts(section,entry,now));
    assert.equal(section.amenities[key].available,value);
    assert.match(section.amenities[key].note,scope);
    assert.equal(section.amenities[key].source.url,entry.url);
    delete section.amenities[key];assert.deepEqual(section,before);
    section.amenities[key]={available:!value,source:{url:review.website,checkedAt:now}};
    const existing=structuredClone(section);
    assert(!recordFinnishVisitorFacts(section,entry,now));
    assert.deepEqual(section,existing);
  });
}
test("Kyrö's published repair plan adds bounded information and no false closure, outage or changed programme",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-kyron-maauimala"),entry=review.entries.find(e=>e.plannedNotice);
  const {section,facility}=scoped(review);
  const preserved={from:"2027-04-15",to:"2027-04-16",url:"https://example.invalid/independent",text:"Separate venue notice"};
  section.notices.push(preserved);
  section.hours.push({kind:"swim",week:Array(7).fill(null),source:{url:review.website,checkedAt:now}});
  const before=structuredClone(section);
  assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T00:30:00Z"));
  assert.deepEqual(section,before);
  const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["visitor"]);
  assert.throws(()=>applyFinnishVisitorPage(page,section,"<title>New plan</title><p>Another facility</p>",now));
  const html="<title>Repair plan</title><article>Proposed April work</article>";
  applyFinnishVisitorPage({...page,entry:{...entry,digest:nordicPageFingerprint(html,page.url).digest}},section,html,now);
  assert.deepEqual(section.notices[0],preserved);
  const n=section.notices[1];
  assert.deepEqual(n,{...entry.plannedNotice,url:entry.url});
  assert.equal(visitDisruption(section,n,"2027-03-31"),false);
  assert.equal(visitDisruption(section,n,"2027-04-01"),true);
  assert.equal(visitDisruption(section,n,"2027-06-01"),false);
  assert.equal(n.unavailableAmenities,undefined);assert.equal(section.closure,undefined);
  assert(!recordFinnishVisitorFacts(section,entry,now));
  section.notices.pop();assert.deepEqual(section,before);
  assert(!recordFinnishVisitorFacts(section,entry,"2027-06-01T01:00:00Z"));
  section.notices.push({url:entry.url,text:"Later amended plan"});
  assert(!recordFinnishVisitorFacts(section,entry,now));
});
test("Veeranranta current programme replaces exact expired proof, preserves New Year's Eve and exposes only nine actual spring dates",()=>{
  const spec=saunaReviews.find(r=>r.id==="fi-veeranrannan-avantouintisauna");
  const primary="<title>Municipal programme</title><article>New year</article>",spring="<title>Spring programme</title><article>Nine sessions</article>";
  const route=saunaHours({...spec,proof:saunaDocument(primary).digest,supplement:{...spec.supplement,proof:saunaDocument(spring).digest}});
  const previous=saunaHours({...spec,proof:saunaDocument(primary).digest,through:"2026-12-31",supplement:undefined,normal:undefined,sessionChanges:undefined,
    sessions:[{label:"Yleinen avantouintisauna Veeranrannassa",times:"? ? ? ? ? ? ?",waterOpen:true,
      notes:["Kaikille avoin maksuton uudenvuodenaaton yhteissauna 31.12.2026 klo 20–22. Uima-asu. Urheilukentän seniorisaunat eri paikka; ei myöhempää Veeranrannan aikataulua vahvistettu."]}]});
  const old=previous.parse(primary,{url:spec.url,checkedAt:"2026-12-31T21:45:57.953Z"},spec.id);
  const section={...old,sources:{hours:{url:spec.url,checkedAt:"2026-12-31T21:45:57.953Z"}},id:spec.id,name:spec.name,website:spec.url,environment:"outdoor",notices:[],holidays:[]};
  assert.equal(saunaTimetableKey(section),spec.prior);
  assert(route.matches({id:spec.id,municipalityCode:spec.code,sections:[section]},section));
  assert.throws(()=>route.parse(primary,{url:spec.url,checkedAt:now},spec.id,spring+"<p>Amended</p>"));
  const result=route.parse(primary,{url:spec.url,checkedAt:now},spec.id,spring);
  assert(route.ownsPrevious(section,result,new Date(now)));
  const independent=structuredClone(section);
  independent.exceptions.push({from:"2027-01-15",to:"2027-01-15",intervals:[]});
  assert(!route.ownsPrevious(independent,result,new Date(now)));
  const updated={...section,...result,sources:{hours:{url:spec.url,checkedAt:now},hoursSupplement:result.hoursSupplement}};
  const springGroup=updated.hours[1];
  assert(hoursInPeriod(springGroup,"2027-01-14"));
  assert.deepEqual(hoursFor(updated,springGroup,"2027-01-14","fi"),[{start:1020,end:1200}]);
  assert.equal(hoursFor(updated,springGroup,"2027-01-21","fi"),null);
  assert.deepEqual(hoursFor(updated,springGroup,"2027-04-30","fi"),[{start:1020,end:1200}]);
  assert(!hoursInPeriod(springGroup,"2027-05-01"));
  assert.equal(hoursFor(updated,updated.hours[2],"2027-01-14","fi"),null);
  const review=finnishVisitorReviews.find(r=>r.section===spec.id),entry=review.entries[0];
  const v=scoped(review).section;
  v.visit={notes:[entry.priorNote],links:[{title:"Source",url:spec.url}]};
  assert(recordFinnishVisitorFacts(v,entry,now));
  assert.match(v.visit.notes[0],/14\.1\., 28\.1\./u);
  assert.match(v.visit.notes[0],/hintaa ei ole vahvistettu/u);
  assert(!v.visit.notes[0].includes("maksuton"));
  assert(v.visit.links.some(l=>l.url===entry.url));
});

const tourismDoc=(related="Other product")=>`<title>Virkistysuimala Puikkari - Syöte</title><link rel="canonical" href="${syotePuikkariUrl}"><body>
<article id="datahub-36181" class="dh_product status-publish"><div class="container">
<header class="entry-header"><h1 class="entry-title">Virkistysuimala Puikkari</h1></header>
<div class="row"><div class="col-md-8"><p>Swimming pool</p></div><aside class="col-md-4"><div class="product--additional-details"><div class="accessible"><p>Esteetön</p> <p>Kyllä</p></div></div><p>Tuulimyllyntie 4, Pudasjärvi</p><p>puikkari@pudasjarvi.fi</p></aside></div>
<section class="additional-products datahub-products"><h1>${related}</h1></section></div></article></body>`;
test("Puikkari tourism proof is scoped to the exact pool product, not random related products",()=>{
 const html=tourismDoc(),a=syotePuikkariFingerprint(html,syotePuikkariUrl);
 assert.equal(a.digest,syotePuikkariFingerprint(tourismDoc("Another site"),syotePuikkariUrl).digest);
 assert(!a.text.includes("Other product"));
 assert.notEqual(a.digest,syotePuikkariFingerprint(html.replace("Swimming pool","Swimming pool condition changed"),syotePuikkariUrl).digest);
 assert.throws(()=>syotePuikkariFingerprint(html.replace("Kyllä","Ei"),syotePuikkariUrl));
 assert.throws(()=>syotePuikkariFingerprint(html.replace('class="accessible"','class="accessible" hidden'),syotePuikkariUrl));
 assert.throws(()=>syotePuikkariFingerprint(html.replace("Tuulimyllyntie 4","Other street"),syotePuikkariUrl));
 assert.throws(()=>syotePuikkariFingerprint(html.replace('id="datahub-36181"','id="datahub-38191"'),syotePuikkariUrl));
 assert.throws(()=>syotePuikkariFingerprint(html.replace('<body>','<meta http-equiv="refresh" content="0"><body>'),syotePuikkariUrl));
 assert.throws(()=>syotePuikkariFingerprint(html,"https://syote.fi/tuotteet/unrelated/"));
 const review=finnishVisitorReviews.find(r=>r.section==="fi-virkistysuimala-puikkari"),entry=review.entries[0],{section,facility}=scoped(review);
 const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);
 applyFinnishVisitorPage({...page,entry:{...entry,digest:a.digest}},section,tourismDoc("Different carousel"),now);
 assert.equal(section.amenities.accessible.available,true);
});
