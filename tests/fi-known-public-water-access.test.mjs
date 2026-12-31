import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
import {winterOperatorReviews} from "../scripts/fi-winter-operator-hours.mjs";
import {finnishWinterTickets} from "../scripts/fi-winter-tickets.mjs";
const now="2026-12-31T13:15:00Z";
const html="<title>Public water venue</title><article>Reviewed exact water and sauna programme</article>",extra="<title>Current exceptions</title><article>Reviewed exception document</article>";
for(const id of ["fi-kuusijarven-saunat-vantaa","fi-strandis-talviuintisauna-luoto","fi-teivaan-hehku-lahti","fi-rauha-sauna-lounge-pori","fi-merry-camping-avantosauna-merikarvia"])test(id+" named paid sessions confirm swimming, preserve restrictions and holiday uncertainty",()=>{
  let review=[...saunaReviews,...saunaRenewals].find(r=>r.id===id);
  if(!review){
    const t=finnishWinterTickets.find(t=>t.section===id);
    review={...winterOperatorReviews[id],id,code:t.code,name:t.name,environment:t.environment,website:t.website,before:t.previousUrl,url:t.place?.url??t.url};
  }
  const route=saunaHours({...review,proof:saunaDocument(html).digest,...(review.supplement&&{supplement:{...review.supplement,proof:saunaDocument(extra).digest}})});
  const source={url:route.url,checkedAt:now},result=route.parse(html,source,id,extra);
  const sessions=result.hours.filter(h=>h.kind==="swim");
  assert.ok(sessions.length&&sessions.every(h=>h.facilityOnly===undefined));
  assert.throws(()=>route.parse(html+"<p>Suljettu</p>",source,id,extra));
  if(review.supplement)assert.throws(()=>route.parse(html,source,id));
  if(id==="fi-strandis-talviuintisauna-luoto"){
    assert.equal(sessions[0].validTo,"2027-04-30");
    assert.equal(sessions[0].week[6],null);
    assert.deepEqual(sessions[0].week[1][0],{start:840,end:990,restricted:true,note:"Naisten vuoro"});
    assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-01").intervals,[]);
  }
  if(id==="fi-rauha-sauna-lounge-pori")assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-01").intervals,[{start:0,end:30},{start:720,end:1380}]);
});
