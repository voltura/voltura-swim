import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {hotelNorgeAdmissionEvidence,readHotelNorgeAdmission,hotelNorgeAdmissionUrl,hotelNorgeWebsite,hotelNorgeAdmissionProofs} from "../scripts/norwegian-hotel-norge-admission.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-hotel-norge-pool-spa",rule=nordicTicketReviews.get(id).find(r=>r.url===hotelNorgeAdmissionUrl);
const at="2027-01-01T03:35:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const html='<html><head><title>The Pool &amp; Spa | Scandic Hotels</title><link rel="canonical" href="'+hotelNorgeWebsite+'"></head><body><main><h1>The Pool &amp; Spa</h1><p>In The Pool &amp; Spa at Hotel Norge which is run by Viva Spa</p><p>The spa department is open to both resident and external guests.</p><a href="'+hotelNorgeAdmissionUrl+'">Here you can order access to The Pool &amp; Spa </a></main></body></html>';
const data={title:"Viva Spa :: Gastroplanner",site:true,sectionCount:1,text:hotelNorgeAdmissionProofs.join(" ")};
test("Hotel Norge's external rate requires the official hotel link and exact public booking terms",()=>{
  assert.ok(hotelNorgeAdmissionEvidence(hotelNorgeAdmissionUrl,html,data).length);
  assert.throws(()=>hotelNorgeAdmissionEvidence(hotelNorgeAdmissionUrl,html.replace(hotelNorgeAdmissionUrl,"https://example.invalid"),data));
  assert.throws(()=>hotelNorgeAdmissionEvidence(hotelNorgeAdmissionUrl,html.replace("<a href=","<a hidden href="),data));
  assert.throws(()=>hotelNorgeAdmissionEvidence(hotelNorgeAdmissionUrl,html,{...data,text:data.text.replace("690","990")}));
  assert.throws(()=>hotelNorgeAdmissionEvidence(hotelNorgeAdmissionUrl,html,{...data,sectionCount:2}));
});
test("The admission stays exact to the real hotel, non-overwriting and date-bounded",()=>{
  const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T03:30:14.012Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  assert.equal(nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule)).readDocument,readHotelNorgeAdmission);
  const old=structuredClone(s);
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:rule.checkedAt}]);
  old.admission=s.admission;assert.deepEqual(s,old);
  s.admission[0].url=rule.website;assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Hotel Norge missing admission receives exact external rate",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.ok(!s.admission?.length);
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live hotel link and external Viva Spa two-hour tariffs agree",async()=>{
  const bytes=await readHotelNorgeAdmission(rule.url);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(bytes.toString().includes(proof));
});
