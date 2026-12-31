import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2026-12-31T12:45:00Z";
const main="<title>Outdoor pool</title><article>Reviewed outdoor swimming programme</article>",extra="<title>Municipal swimming sites</title><article>Reviewed winter site</article>";
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
for(const id of ["fi-pirttikylan-maauimala","fi-tampereen-maauimala","fi-tapioland","fi-keinonkankaan-maauimala"])test(id+" exact named source distinguishes seasonal closure from winter water",()=>{
  const review=saunaReviews.find(r=>r.id===id);
  const route=saunaHours({...review,proof:saunaDocument(main).digest,...(review.supplement&&{supplement:{...review.supplement,proof:saunaDocument(extra).digest}})});
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],source={url:route.url,checkedAt:now};
  assert.ok(route.matches(f,s));
  const result=route.parse(main,source,id,extra);
  assert.ok(route.ownsPrevious(s,result,now));
  assert.throws(()=>route.parse(main+"<article>Changed programme</article>",source,id,extra));
  const water=result.hours.find(h=>h.kind==="swim"),entry=result.hours.find(h=>h.kind==="entry");
  assert.equal(water.facilityOnly,undefined);
  if(id==="fi-keinonkankaan-maauimala"){
    assert.ok(water.week.every(d=>d.length===1&&d[0].start===0&&d[0].end===1440));
    assert.ok(entry.week.every(d=>d===null));
    assert.throws(()=>route.parse(main,source,id));
    assert.match(water.notes.join(" "),/Pukutilan erillisiä aukioloaikoja ei ole ilmoitettu/);
  }else{
    assert.ok([...water.week,...entry.week].every(d=>d.length===0));
    assert.match(water.notes.join(" "),/2027|uutta kautta|Uutta kautta/);
  }
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source,...result.hoursSupplement&&{hoursSupplement:result.hoursSupplement}}});
  assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  assert.ok(route.ownsPrevious(s,route.parse(main,source,id,extra),now));
  s.exceptions=[...s.exceptions,{from:"2027-01-03",to:"2027-01-03",kind:"swim",intervals:[{start:480,end:800}]}];
  assert.equal(route.ownsPrevious(s,result,now),false);
});
