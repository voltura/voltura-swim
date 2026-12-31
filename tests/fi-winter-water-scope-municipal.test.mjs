import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
const html="<title>Current named public sessions</title><article>Sauna and cold water</article>";
const now=new Date("2026-12-31T12:00:00Z");
const programme=id=>{
  const review=[...saunaReviews,...winterSaunaReviews].find(r=>r.id===id);
  assert.ok(review,id);
  const route=saunaHours({...review,proof:saunaDocument(html).digest});
  const parsed=route.parse(html,{url:route.url,checkedAt:now.toISOString()},id);
  assert.ok(parsed.hours.filter(h=>h.kind==="swim").every(h=>h.facilityOnly===undefined));
  assert.ok(parsed.hours.find(h=>h.kind==="entry").week.every(d=>d===null));
  assert.throws(()=>route.parse(html+"<p>Closed</p>",{url:route.url,checkedAt:now.toISOString()},id));
  return parsed;
};
test("Sastamala city confirms both named paid winter sauna and avanto schedules independently",()=>{
  const kiikoinen=programme("fi-kiikoisten-rantasauna-sastamala"),vammala=programme("fi-vammalan-rantasauna-sastamala");
  assert.deepEqual(kiikoinen.hours[0].week[4],[{start:960,end:1200}]);
  assert.deepEqual(vammala.hours[0].week[0],[{start:900,end:1260}]);
  assert.deepEqual(vammala.hours[1].week[1],[{start:960,end:1200}]);
  assert.equal(hoursFor(kiikoinen,kiikoinen.hours[0],"2027-01-06","fi"),null);
});
test("Kommatin resident-only access remains restricted, Reippi public sessions remain distinct",()=>{
  const kommatti=programme("fi-kommatin-rantasauna-sodankyla"),reippi=programme("fi-reipin-sauna-pirkkala");
  assert.deepEqual(kommatti.hours[0].week[0],[{start:840,end:1260,restricted:true,note:"Kuntalaisille"}]);
  assert.deepEqual(reippi.hours[0].week[5],[{start:840,end:1080}]);
  assert.deepEqual(hoursFor(reippi,reippi.hours[0],"2027-01-06","fi"),[{start:1020,end:1200}]);
});
test("Kisakallio confirms swim-only morning and weekend sauna and ice swim only through the common March 28 period",()=>{
  const p=programme("fi-rantasauna-lohja");
  assert.deepEqual(p.hours[0].week[5],[{start:840,end:930}]);
  assert.deepEqual(p.hours[1].week[2],[{start:420,end:540}]);
  assert.equal(p.hours[1].validTo,"2027-03-28");
  assert.equal(hoursFor(p,p.hours[1],"2027-03-29","fi"),null);
  assert.equal(hoursFor(p,p.hours[1],"2027-03-31","fi"),null);
  assert.match(p.hours[1].notes.join(" "),/ristiriidassa/u);
  assert.equal(hoursFor(p,p.hours[1],"2027-04-07","fi"),null);
});
