import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
const now="2026-12-31T14:00:00Z";
const html="<title>Public sauna</title><article>Reviewed public hours</article>",extra="<title>Public lake access</title><article>Reviewed operator details</article>";
for(const id of ["fi-ukonlinnan-saunakyla-imatra","fi-suomensaaren-sauna-tampere","fi-pereensaaren-sauna-pirkkala","fi-rukatonttu-kuusamo","fi-suolijarven-sauna-tampere"])test(id+" named operator swimming sessions preserve seasonal and private scope",()=>{
  const review=[...saunaReviews,...saunaRenewals,...winterSaunaReviews].find(r=>r.id===id);
  const main=id==="fi-pereensaaren-sauna-pirkkala"?html+'<div id="sb_instagram">'+Array(8).fill('<div class="sbi_item"><div class="sbi_meta"><span class="sbi_likes">4</span><span class="sbi_comments">1</span></div></div>').join("")+'</div>':html;
  const route=saunaHours({...review,proof:saunaDocument(main,review).digest,...(review.supplement&&{supplement:{...review.supplement,proof:saunaDocument(extra).digest}})}),source={url:route.url,checkedAt:now};
  const result=route.parse(main,source,id,extra),swim=result.hours.filter(h=>h.kind==="swim");
  assert.throws(()=>route.parse(main+"<article>Closed</article>",source,id,extra));
  if(review.supplement)assert.throws(()=>route.parse(main,source,id));
  if(id==="fi-ukonlinnan-saunakyla-imatra"){
    assert.equal(swim[0].facilityOnly,true);
    assert.ok(swim[0].week.every(d=>d.length===0));
    assert.equal(swim[0].validTo,"2027-04-30");
    assert.equal(swim[1].validFrom,"2027-05-01");
    assert.equal(swim[1].facilityOnly,undefined);
    assert.match(swim[0].notes.join(" "),/ei ole avoin yleisövuoro/);
  }else{
    assert.ok(swim.every(h=>h.facilityOnly===undefined));
  }
  if(id==="fi-pereensaaren-sauna-pirkkala"){
    assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-31").intervals,[{start:720,end:1080}]);
    assert.match(swim[0].notes.join(" "),/walk-in/);
    assert.deepEqual(route.parse(main.replaceAll(">4<",">99<"),source,id,extra),result);
  }
  if(id==="fi-rukatonttu-kuusamo")assert.ok(swim[0].week.every(d=>d.length===1&&d[0].start===1020&&d[0].end===1260));
});
