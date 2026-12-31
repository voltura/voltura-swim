import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {applyKlausturHotTubNotice,klausturHotTubReview as r} from "../scripts/iceland-klaustur-hot-tub-notice.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id=r.sectionId,find=d=>d.facilities.find(f=>f.id===id),f=find(seed),s=f.sections[0],entry={facility:f,section:s},now="2026-12-31T13:05:25Z";
function verify(t,prior=s){
 assert.equal(t.notices.length,1);assert.equal(t.notices[0].url,r.url);assert.equal(t.notices[0].ongoing,true);assert.equal(t.notices[0].from,"2026-12-16");
 assert.equal(t.notices[0].to,undefined);assert.equal(t.notices[0].unavailableAmenities,undefined);assert.equal(t.closure,undefined);assert.deepEqual(t.hours,prior.hours);
 assert.deepEqual(t.amenities,prior.amenities);assert.deepEqual(t.pools,prior.pools);assert.deepEqual(t.visit.notes,prior.visit.notes);assert.deepEqual(t.sources.visit,prior.sources.visit);
 assert.ok(t.visit.links.some(l=>l.url===r.url));assert.deepEqual(t.sources.hotTubNotice,{url:r.url,checkedAt:r.checkedAt});
}
test("Partial outage warns visitors without invalidating normal swimming or all hot tubs",()=>{
 const t=structuredClone(s);assert.equal(applyKlausturHotTubNotice("is",f,t,entry,"2026-12-31T13:05:23Z"),false);assert.ok(applyKlausturHotTubNotice("is",f,t,entry,now));verify(t);assert.equal(applyKlausturHotTubNotice("is",f,t,entry,now),false);
 for(const change of [x=>{x.address="Other";},x=>{x.sources.hotTubNotice={url:"https://example.org/reopened",checkedAt:now};},x=>{x.notices=[{url:"https://example.org/reopened",text:"New update",from:"2026-12-31"}];},x=>{x.sources.status={url:"https://example.org/reopened",checkedAt:now};}]){
  const other=structuredClone(s);change(other);const prior=structuredClone(other);assert.equal(applyKlausturHotTubNotice("is",f,other,entry,now),false);assert.deepEqual(other,prior);
 }
});
test("The dated notice is preserved across offline catalogue replay",async()=>{
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(seed),b=await run(a);validateMarketCatalogue("is",a,true);
 verify(find(a).sections[0]);verify(find(b).sections[0]);
});
test("Official municipal news specifies the single hot tub outage, not closure of the entire swimming pool",{skip:process.env.IS_KLAUSTUR_NOTICE_LIVE!=="1"},async()=>{
 const a=reviewedArticleFingerprint(await fetchNordicSource(r.url),r.url);assert.equal(a.digest,r.digest);assert.ok(a.text.includes(r.proof));assert.ok(a.text.includes("16.12.2026"));
});
