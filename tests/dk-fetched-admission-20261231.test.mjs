import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {fetchedAdmissionChanges} from "../scripts/nordic-fetched-admission.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {assertPageVenueIdentity} from "../scripts/danish-42-identity.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";

const at="2026-12-31T19:16:35.410Z",now=new Date(at),previous="2026-12-30T18:46:16.158Z";
const ids=["dk-skaerbaekcentret-svoemmehal","dk-struer-svoemmehal"];
const seed=id=>structuredClone(catalogue.facilities.find(f=>f.id===id));
function setup(id){
  const f=seed(id),s=f.sections[0],route=nordicRoute("dk",f,now,false);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===route.url&&p.keys.includes("admission"));
  assert.ok(page);assert.equal(nordicReviewedArticles("dk",f,at).some(p=>p.url===route.url&&p.keys.includes("admission")),false);
  const rule=page.rules.find(r=>r.offer);
  s.admission=[{url:page.url,checkedAt:previous,...structuredClone(rule.offer)}];
  const body='<html><head><title>'+f.name+'</title></head><body><main><h1>'+f.name+'</h1><p>'+s.address+
    '</p><p>'+rule.proofs.join(" ")+'</p></main></body></html>';
  assertPageVenueIdentity(body,f,route.url);
  // An authored test-only article contains the reviewed public facts but
  // intentionally has no valid timetable. Pin that exact synthetic
  // edition for this test only; never ship raw operator HTML as a fixture
  // or substitute its digest into the live review.
  const real=rule.digest;
  rule.digest=reviewedArticleFingerprint(body,page.url).digest;
  return {f,s,page,rule,body,release:()=>{rule.digest=real;}};
}
test("Danish miss-slot raw article reuse requires exact ownership, identity, document and twelve-hour threshold",()=>{
  for(const id of ids){
    const {f,s,page,body,release}=setup(id);
    try{
      const changed=fetchedAdmissionChanges("dk",f,page.url,body,at);
      assert.equal(changed.length,1);
      const n=changed[0];
      assert.deepEqual(n.admission,[{...s.admission[0],checkedAt:at}]);
      for(const field of ["hours","exceptions","pools","amenities","sources"])assert.deepEqual(n[field],s[field],field);
      assert.deepEqual(fetchedAdmissionChanges("dk",f,page.url,body.replace("</main>","<p>New fare applies.</p></main>"),at),[]);
      assert.deepEqual(fetchedAdmissionChanges("dk",f,page.url+"?unreviewed",body,at),[]);
      assert.deepEqual(fetchedAdmissionChanges("dk",{...f,name:"Other site"},page.url,body,at),[]);
      const recent={...f,sections:[{...s,admission:[{...s.admission[0],checkedAt:"2026-12-31T13:16:35.410Z"}]}]};
      assert.deepEqual(fetchedAdmissionChanges("dk",recent,page.url,body,at),[]);
      const independent={...f,sections:[{...s,admission:[{...s.admission[0],url:"https://example.org/ticket"}]}]};
      assert.deepEqual(fetchedAdmissionChanges("dk",independent,page.url,body,at),[]);
      assert.equal(s.admission[0].checkedAt,previous);
    }finally{release();}
  }
});
test("Danish cohort raw route gets one request and preserves exact tariff when timetable fails",async()=>{
  for(const id of ids){
    const {f,s,page,body,release}=setup(id);
    try{
      const calls=[],reports=[],snapshot={...catalogue,cardThumbnails:undefined,facilities:[f]};
      const run=html=>refreshNordicCatalogue(snapshot,{now,report:r=>reports.push(r),download:async()=>"",
        fetchImpl:async input=>{
          calls.push(String(input));
          if(String(input)===page.url)return new Response(html,{headers:{"content-type":"text/html"}});
          return new Response("",{status:404});
        }});
      const result=await run(body),updated=result.facilities[0].sections[0];
      assert.equal(calls.filter(u=>u===page.url).length,1);
      assert.equal(updated.admission[0].checkedAt,at);
      assert.equal(result.generatedAt,at);
      assert.deepEqual(updated.hours,s.hours);assert.deepEqual(updated.sources.hours,s.sources.hours);
      assert.deepEqual(updated.pools,s.pools);assert.deepEqual(updated.amenities,s.amenities);
      assert.ok(reports.length,"synthetic article lacks the timetable proof");
      validateMarketCatalogue("dk",result);
      calls.length=0;
      const changed=await run(body.replace("</main>","<p>New tariff.</p></main>"));
      assert.equal(calls.filter(u=>u===page.url).length,1);
      assert.deepEqual(changed.facilities[0].sections[0].admission,s.admission);
      assert.deepEqual(changed.facilities[0].sections[0].hours,s.hours);
    }finally{release();}
  }
});
