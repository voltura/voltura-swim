import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {nordicTicketReviews,recordNordicTicket,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {laugarasAdmissionFaq,laugarasFaq,laugarasFaqFingerprint} from "../scripts/laugaras-faq.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venue=snapshot.facilities.find(f=>f.id==="is-laugaras-lagoon");
const now="2027-01-02T03:34:00Z";
const historical="2026-12-31T10:28:15Z";
const pageFor=(f,at=now)=>nordicReviewedArticles("is",f,at,true).find(p=>p.keys.includes("admission")&&p.url===laugarasAdmissionFaq);
const questions=["Hvað kostar aðgangur?","Hvernig er verðlagning á aðgangi í Laugarás Lagoon?","Er aldurstakmark fyrir aðgang?","Þarf ég að bóka fyrir fram?"];
function html(price="100",answer="A",extra="Other") {
  return "<html><head><title>Test FAQ</title></head><body><main>"+questions.map((q,i)=>"<h3><button aria-expanded='false' id='q"+i+"'>"+q+"</button></h3><div role='region' hidden aria-labelledby='q"+i+"'><p>"+(i===0?price:answer)+"</p></div>").join("")+"<div hidden>"+extra+"</div></main></body></html>";
}
test("Only actual review-linked Icelandic FAQ panels can affect the admission digest",()=>{
  const original=laugarasFaqFingerprint(html(),laugarasAdmissionFaq).digest;
  assert.notEqual(laugarasFaqFingerprint(html("101"),laugarasAdmissionFaq).digest,original);
  assert.notEqual(laugarasFaqFingerprint(html("100","B"),laugarasAdmissionFaq).digest,original);
  assert.equal(laugarasFaqFingerprint(html("100","A","Unrelated hidden"),laugarasAdmissionFaq).digest,original);
  assert.throws(()=>laugarasFaqFingerprint(html().replace("aria-labelledby='q0'","aria-labelledby='q1'"),laugarasAdmissionFaq),/ambiguous/);
  const wrong=structuredClone(venue);wrong.sections[0].address="Other place";assert.equal(pageFor(wrong),undefined);
});
test("Live official FAQ proves variable packages and leaves existing English amenity and temperature digest unchanged",{skip:process.env.IS_LAUGARAS_ADMISSION_LIVE!=="1"},async()=>{
  const page=pageFor(venue),s=structuredClone(venue.sections[0]);
  const [data,english]=await Promise.all([fetchNordicSource(page.url),fetchNordicSource(laugarasFaq)]);
  applyNordicReviewedArticle(page,s,data,now);
  assert.deepEqual(s.admission[0].prices,["Birki 7.900–10.900 ISK","Lerki 10.400–13.400 ISK","Ösp 16.900–19.900 ISK","Björk 20.900–23.900 ISK"]);
  assert.equal(s.admission[0].url,page.url);
  assert.equal(laugarasFaqFingerprint(english).digest,"e6eff5bcf2c7139a9681acd8cf24c901f3eee2769a9378417b6bbe1c2b337a72");
  assert.deepEqual(s.amenities,venue.sections[0].amenities);
  const changed=data.replace("7.900–10.900","7.900–9.900");
  assert.ok(changed!==data);
  assert.throws(()=>applyNordicReviewedArticle(page,s,changed,now),/changed/);
});

test("Exact current package successor replaces only its historical receipt and stale note",()=>{
  const [old,review]=nordicTicketReviews.get(venue.id);
  assert.equal(old.until,review.checkedAt);
  assert.ok(pageFor(venue,historical));
  assert.ok(pageFor(venue,now));
  const section=structuredClone(venue.sections[0]);
  section.admission=[structuredClone(review.previous)];
  section.visit={...section.visit,notes:["Independent note",review.retiredPriceNote]};
  const before=structuredClone(section);
  const source={url:review.url,checkedAt:review.checkedAt};
  assert.equal(recordNordicTicket(section,review,source),true);
  assert.deepEqual(section.admission,[{...source,...review.offer}]);
  assert.deepEqual(section.visit.notes,["Independent note",review.remainingNote]);
  assert.deepEqual(section.amenities,before.amenities);
  assert.deepEqual(section.hours,before.hours);
  assert.deepEqual(section.pools,before.pools);
  assert.equal(isSupersededNordicTicket(section,review.previous),true);
  const different=structuredClone(before);
  different.admission[0].prices=["Independent offer"];
  const untouched=structuredClone(different);
  assert.equal(recordNordicTicket(different,review,source),false);
  assert.deepEqual(different,untouched);
});
