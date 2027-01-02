import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {forestBookingOffer,forestBookingObserved,forestBookingUrl,forestBookingDate,applyForestBookingObservation,parseForestBookingPriceSummary,readOnlyForestBookingRequest,forestBookingTariff,applyForestBookingTariff,renderForestBookingPrice} from "../scripts/forest-lagoon-booking-ticket.mjs";

import {admissionVisible} from "../src/model.ts";

const owner=seed.facilities.find(f=>f.id==="is-skogarbod");
const entry={facility:owner,section:owner.sections[0]};
const now="2027-01-01T04:17:00.000Z";
const before="2027-01-01T04:07:00.000Z";
const confirmed=["Hlýja 7.790 ISK","Ró (drykkur og handklæði) 10.950 ISK","Unun (tveir drykkir og handklæði) 11.950 ISK"];

test("Forest Lagoon dated 2027 booking observation changes only an exact prior owned admission",()=>{
  const f=structuredClone(owner),s=f.sections[0],prior=structuredClone(s);
  assert.equal(applyForestBookingObservation(f,s,entry,before),false);
  assert.equal(applyForestBookingObservation(f,s,entry,now),true);
  assert.deepEqual(s.admission,[forestBookingOffer(forestBookingObserved)]);
  assert.deepEqual(s.admission[0].prices,confirmed);
  assert.match(s.admission[0].terms.join(" "),/2027-01-02 kl. 10:00/u);
  assert.match(s.admission[0].scope,/16\+.*2027-01-02 kl. 10:00/u);
  assert.deepEqual({...s,admission:prior.admission},prior);
  assert.equal(applyForestBookingObservation(f,s,entry,now),false);
  const plan=[];
  forestBookingTariff(f,new Date(now),(...args)=>plan.push(args),true);
  assert.equal(plan[0][3],forestBookingUrl);
  assert.equal(applyForestBookingTariff(s,forestBookingOffer("2027-02-01T00:00:00Z")),false);
  s.admission=[{...prior.admission[0],prices:["Independent quote"]}];
  assert.equal(applyForestBookingObservation(f,s,entry,now),false);
  assert.equal(applyForestBookingTariff(s,forestBookingOffer(now)),false);
  s.admission=prior.admission;s.address+=" elsewhere";
  assert.equal(applyForestBookingObservation(f,s,entry,now),false);
});

const quote="ISK EN Adults 1 Children 0 Hlýja - Warm* Total to pay ISK 7,790 Book Now Ró - Calm* Total to pay ISK 10,950 Book Now Unun – Delight* Total to pay ISK 11,950 Book Now";
test("A fixed booking example expires before its visit, even with no later collection",()=>{
  for(const [at,date] of [[forestBookingObserved,"2027-01-02"],["2027-01-01T10:00:00Z","2027-01-03"],["2027-01-01T15:00:00Z","2027-01-03"],["2027-01-02T03:00:00Z","2027-01-03"]]){
    const offer=forestBookingOffer(at),visit=Date.parse(date+"T10:00:00Z");
    assert.equal(forestBookingDate(at),date);
    assert.ok(visit>Date.parse(at)+86400000);
    assert.equal(admissionVisible(offer,new Date(visit)),false);
    assert.equal(admissionVisible(offer,new Date(Date.parse(at)+86400000)),true);
    assert.equal(admissionVisible(offer,new Date(Date.parse(at)+86400001)),false);
  }
  assert.equal(admissionVisible(forestBookingOffer(forestBookingObserved),new Date("2027-01-02T04:08:07.089Z")),false);
});

test("Forest Lagoon quote requires exact available card names, individual prices and ISK",()=>{
  assert.deepEqual(parseForestBookingPriceSummary(quote),confirmed);
  for(const text of [quote.replace("7,790","7,490"),quote.replace("ISK EN","EUR EN"),quote+" Hlýja - Warm*",quote.replace("11,950 Book Now","11,950 Not available"),quote.replace("Ró - Calm*","Missing"),quote.replace("7,790 Book Now","7,790 Book Now Total to pay ISK 7,790")]) {
    assert.throws(()=>parseForestBookingPriceSummary(text));
  }
});

test("Forest Lagoon live browser guard allows only public booking reads",()=>{
  const backend="https://bh-backend.bh.roanuz.com/bh/graphql/";
  const request=JSON.stringify({operationName:"Api_experience_FetchExperiencePrice",query:"query Q { data }"});
  assert.equal(readOnlyForestBookingRequest("GET",forestBookingUrl,"document"),true);
  assert.equal(readOnlyForestBookingRequest("POST",backend,"fetch",request),true);
  assert.equal(readOnlyForestBookingRequest("POST",backend,"fetch",request.replace("query Q","mutation Q")),false);
  assert.equal(readOnlyForestBookingRequest("POST",backend,"fetch",request.replace("Api_experience_FetchExperiencePrice","Purchase")),false);
  assert.equal(readOnlyForestBookingRequest("POST",forestBookingUrl,"fetch",request),false);
  assert.equal(readOnlyForestBookingRequest("GET","https://booking.forestlagoon.is/order","document"),false);
  assert.equal(readOnlyForestBookingRequest("POST","https://other.invalid/bh/graphql/","fetch",request),false);
});

test("Forest Lagoon official public booking directly confirms an actual future adult quote",{skip:process.env.IS_FOREST_BOOKING_LIVE!=="1"},async()=>{
  const at=new Date().toISOString();
  assert.deepEqual(await renderForestBookingPrice(at),forestBookingOffer(at));
});

import {icelandTicketReviews} from "../scripts/iceland-ticket-reviews.mjs";
import {recordNordicTicket,isSupersededNordicTicket,applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
test("Forest Lagoon current named 2027 standing packages retain exact dated booking example and do not infer child age",()=>{
  const rule=icelandTicketReviews.find(v=>v.forestStanding145),source={url:rule.url,checkedAt:rule.checkedAt};
  const f=structuredClone(owner),s=f.sections[0],quote=forestBookingOffer(forestBookingObserved);s.admission=[quote,structuredClone(rule.previous)];
  const prior=structuredClone(s);
  assert.ok(!applyNordicTicketReview("is",f,s,entry,"2027-01-02T07:16:02.700Z"));
  assert.ok(applyNordicTicketReview("is",f,s,entry,"2027-01-02T11:00:00Z"));
  assert.deepEqual(s.admission,[quote,{...rule.offer,...source}]);
  assert.deepEqual({...s,admission:prior.admission},prior);
  assert.ok(admissionVisible(s.admission[1],new Date("2027-01-02T11:00:00Z")));
  assert.ok(!admissionVisible(s.admission[0],new Date("2027-01-02T11:00:00Z")));
  assert.ok(isSupersededNordicTicket(s,rule.previous));
  assert.equal(recordNordicTicket(s,rule,source),false);
  const unchanged=structuredClone(s);s.admission.push({...quote,prices:["independent current offer"]});
  const other=structuredClone(s);assert.equal(recordNordicTicket(s,rule,{...source,checkedAt:"2027-01-02T08:00:00Z"},true),false);assert.deepEqual(s,other);
  s.admission=unchanged.admission;s.address+=" Elsewhere";assert.equal(recordNordicTicket(s,rule,{...source,checkedAt:"2027-01-02T08:00:00Z"},true),false);
});
