import assert from "node:assert/strict";
import test from "node:test";
import prior from "./fixtures/oelgod-holiday-prior.json" with {type:"json"};
import {oelgodPosterRoute,oelgodPosterProgramme,verifyOelgodPoster} from "../scripts/oelgod-yearend-poster.mjs";
import {hoursFor} from "../src/availability.ts";
import {preserveVerifiedClosures} from "../scripts/nordic-reviewed-sections.mjs";
const now=new Date("2026-12-31T11:15:00Z");
test("Ølgod poster resolves only the six owned unknown holiday dates and retains regular programme",async()=>{
  const f=structuredClone(prior),s=f.sections[0],route=oelgodPosterRoute(f,now),source={url:route.url,checkedAt:now.toISOString()};
  assert.equal(route.matches(f,s),true);
  const regular=structuredClone(s.hours).map(h=>({...h,source}));
  const p=oelgodPosterProgramme({hours:regular,hoursSupplement:{...s.sources.hoursSupplement,checkedAt:source.checkedAt}},source);
  assert.deepEqual(p.hours.slice(0,4),regular);
  Object.assign(s,{hours:p.hours,exceptions:preserveVerifiedClosures(s.exceptions,p.exceptions,p.hours),
    sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
  route.applyDetails(f,s,p);
  const group=s.hours.at(-1);
  assert.deepEqual(hoursFor(s,group,"2026-12-31","dk"),[{start:600,end:780}]);
  assert.deepEqual(hoursFor(s,group,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(s,group,"2027-01-02","dk"),[{start:420,end:540},{start:810,end:960}]);
  assert.deepEqual(hoursFor(s,group,"2027-01-03","dk"),[{start:810,end:960}]);
  assert.equal(hoursFor(s,group,"2026-12-29","dk"),null);
  assert.equal(hoursFor(s,group,"2027-01-04","dk"),null);
  assert.equal(route.matches(f,s),true);
  s.exceptions.push({from:"2027-01-20",to:"2027-01-20",intervals:[]});
  assert.equal(route.matches(f,s),false);
});
test("Ølgod poster must be mounted as the visible official image and preserve its exact bytes",async()=>{
  let calls=0;const fetchImpl=async()=>{calls++;return new Response(new Uint8Array([1,2,3]),{headers:{"content-type":"image/webp"}})};
  await assert.rejects(verifyOelgodPoster("<html><img src='https://example.org/other.webp'><footer>Skolegade 18 6870 Ølgod</footer></html>",fetchImpl),/not visible/);
  assert.equal(calls,0);
  await assert.rejects(verifyOelgodPoster("<img src='https://www.oelgod-hallerne.dk/uploads/aJv4u7Ds/480x0_480x0/Julen2026ny__msi___jpg.webp'><footer>Skolegade 18 6870 Ølgod</footer>",fetchImpl),/changed/);
  assert.equal(calls,1);
});
