import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {sorengaAdmissionUrl,sorengaWebsite,sorengaAdmissionProofs,sorengaAdmissionEvidence,readSorengaAdmission} from "../scripts/norwegian-sorenga-admission.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-sorenga-sjobad",rule=nordicTicketReviews.get(id).find(r=>r.url===sorengaAdmissionUrl);
const at="2027-01-01T08:40:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const local={digest:"8f93930121d0db6b5a8ba3edc4d631d3ff6ecbc113c8adb0b2495f174dfbee60",canonical:sorengaAdmissionUrl,
  title:"Sørenga sjøbad – åpningstider, basseng og regler – Osloposten",text:sorengaAdmissionProofs.slice(0,3).join(" ")+" Nettside oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad"};
const city={digest:"850eb097c44855f4c5b34ed3c387a21f7bdefab59d5f03fbd30b1939e27b278f",canonical:sorengaWebsite+"/",
  title:"Sørenga sjøbad - Badeplasser - Oslo kommune",text:"50 meter langt åpent svømmebasseng med 8 baner "+sorengaAdmissionProofs[3]};
const evidence=()=>sorengaAdmissionEvidence(rule.url,local,city);
test("Sørenga free public access requires exact two current articles, not nearby resort or sauna",()=>{
  assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
  for(const key of Object.keys(local))assert.throws(()=>sorengaAdmissionEvidence(rule.url,{...local,[key]:"changed"},city));
  for(const key of Object.keys(city))assert.throws(()=>sorengaAdmissionEvidence(rule.url,local,{...city,[key]:"changed"}));
  assert.throws(()=>sorengaAdmissionEvidence("https://example.invalid",local,city));
});
test("Sørenga applies free sea bathing only without altering hours, amenities or other facilities",()=>{
  const f=seed(),s=f.sections[0],before=structuredClone(s);
  s.admission=[];before.admission=[];
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T08:35:59Z",true).some(p=>p.rules.includes(rule)));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  assert.equal(page.readDocument,readSorengaAdmission);
  applyNordicReviewedArticle(page,s,evidence(),at);
  assert.deepEqual(s.admission[0].prices,["Gratis adgang til sjøbadet"]);
  assert.match(s.admission[0].terms[0],/07–22.*ikke eventuelle separate badstuer, parkering/);
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  s.address="Wrong facility";assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Sørenga unanswered admission is resolved with no other changes",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
  assert.ok(!s.admission?.length);
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live Sørenga free public bathing and municipal site are both current exact reviewed articles",async()=>{
  assert.deepEqual(await readSorengaAdmission(rule.url),evidence());
});
