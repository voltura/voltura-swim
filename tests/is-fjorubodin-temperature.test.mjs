import test from "node:test";
import assert from "node:assert/strict";
import {fjorubodinTemperatureReview as rule,recordFjorubodinTemperature,fjorubodinTemperatureUrl as url} from "../scripts/iceland-fjorubodin-temperature.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
const section=()=>({id:rule.sectionId,website:rule.website,address:"Hauganes, 621 Dalvík",environment:"outdoor",pools:[],
 sources:{poolMeasurements:{url:rule.website,checkedAt:"2026-12-10T21:30:00.000Z"},visit:{url:rule.website,checkedAt:"2026-12-11T00:00:00Z"}}});
const source={url,checkedAt:rule.checkedAt};
test("shared tub temperature is not a separate geometry claim",()=>{
 const s=section(),old=structuredClone(s.sources);
 assert.equal(recordFjorubodinTemperature(s,rule,source),true);
 assert.deepEqual(s.sources,old);
 assert.deepEqual(s.pools,[{name:rule.pools[0].name,kind:"leisure",temperature:[38,40],temperatureSource:source}]);
 assert.equal(s.poolCount,undefined);
 const later={url,checkedAt:"2027-01-02T00:00:00Z"};
 assert.equal(recordFjorubodinTemperature(s,rule,later,true),true);
 assert.deepEqual(s.pools[0].temperatureSource,later);
 s.pools[0].temperature=[37,39];
 assert.equal(recordFjorubodinTemperature(s,rule,{url,checkedAt:"2027-01-03T00:00:00Z"},true),false);
});
test("reject changed identity and other basin inventory",()=>{
 for(const bad of [{address:"Elsewhere"},{website:url},{poolCount:3},{pools:[{name:"Other"}]}]){
  assert.equal(recordFjorubodinTemperature({...section(),...bad},rule,source),false);
 }
});
test("live exact operator terms confirm common temperature", {skip:process.env.IS_FJORUBODIN_TEMPERATURE_LIVE!=="1"},async()=>{
 const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});
 assert.equal(r.status,200);assert.equal(r.url,url);
 const a=reviewedArticleFingerprint(await readSourceResponse(r,"text"),url);
 assert.equal(a.canonical,url);assert.equal(a.digest,rule.digest);
 assert.deepEqual(a.headings,["Terms and conditions"]);
 assert.ok(a.text.includes(rule.pools[0].proof));
 assert.ok(a.text.includes("Fjöruböðin – Beach Baths Hauganes is run by Ektaböð ehf."));
});
