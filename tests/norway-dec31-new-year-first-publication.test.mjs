import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews} from "../scripts/nordic-reviewed-tickets.mjs";
import {reviewSlot} from "../scripts/nordic-review-slots.mjs";
import {refreshNordicFilters} from "../scripts/nordic-filters.mjs";
import {reviewedRecoveryGroups} from "../scripts/nordic-reviewed-recovery.mjs";

const from="2026-12-31T23:00:00Z",before="2026-12-31T22:59:59Z";
const first="2026-12-31T23:16:00Z",second="2026-12-31T23:46:00Z",after="2027-01-01T00:00:00Z";
const reviewedIds=["no-meloy-fritidsbad","no-baerum-idrettspark-svommehall","no-nadderudhallen","no-nesodden-folkebad","no-atlanterhavsbadet","no-djupet-aukra-kulturhus","no-eknes-svommehall","no-revetal-svommehall","no-sivdammen-helsebasseng","no-tonsberg-svommehall","no-raholt-bad","no-sarpsborg-svommehall","no-surnadal-svommehall","no-bomlo-symjehall"];
const reviewed=reviewedIds.map(id=>nordicTicketReviews.get(id).find(r=>r.from===from));
function fixture(rule){
  const f=structuredClone(catalogue.facilities.find(f=>f.id===(rule.facilityId??rule.sectionId)));
  const s=f.sections.find(s=>s.id===rule.sectionId);
  s.admission=rule.previous?[structuredClone(rule.previous)]:[];
  return {f,s};
}
const due=(f,at,rule,planning=false)=>nordicReviewedArticles("no",f,at,planning).find(p=>p.rules.includes(rule));

test("exact 14 Norwegian 2027 tariffs are due only during the one-hour first-publication window",()=>{
  assert.equal(reviewed.length,14);
  assert.equal(new Set(reviewed.map(r=>r.url)).size,13);
  for(const r of reviewed){
    const {f,s}=fixture(r);
    assert.ok(!due(f,before,r));
    assert.ok(due(f,first,r),r.sectionId);
    assert.ok(due(f,second,r),r.sectionId);
    for(let i=0;i<24;i++){
      const t=new Date(Date.parse(after)+i*1800000).toISOString();
      const p=due(f,t,r,true);assert.ok(p);
      assert.equal(Boolean(due(f,t,r)),p.slot===reviewSlot(t)%p.interval,r.sectionId+" "+t);
    }
    s.admission=[{...r.offer,url:r.url,checkedAt:first}];
    assert.ok(!due(f,second,r),r.sectionId+" already published");
    s.admission=[{...r.offer,url:r.url,checkedAt:first,scope:"Other group"}];
    const p=due(f,second,r,true);
    assert.equal(Boolean(due(f,second,r)),p.slot===reviewSlot(second)%p.interval);
  }
  const r=reviewed.find(r=>r.sectionId==="no-meloy-fritidsbad");
  const {f,s}=fixture(r);
  s.admission.push({...s.admission[0],scope:"Independent offer"});
  assert.ok(!due(f,first,r));
  const wrong=fixture(r).f;wrong.municipalityCode="0000";
  assert.ok(!due(wrong,first,r));
  // A later review may use the same effective date, but that cannot create
  // an additional first-publication opportunity outside the audited IDs.
  const unrelated=nordicTicketReviews.get("no-snasa-svommebasseng")[0];
  const saved=unrelated.from;unrelated.from=from;
  try {
    const {f:other}=fixture(unrelated),p=due(other,first,unrelated,true);
    assert.ok(p);
    assert.equal(Boolean(due(other,first,unrelated)),p.slot===reviewSlot(first)%p.interval);
  } finally {if(saved===undefined)delete unrelated.from;else unrelated.from=saved;}
});
test("shared Bærum PDF uses one actual fetch and no extra attempt once both exact prices are published",async()=>{
  const rules=reviewed.filter(r=>["no-baerum-idrettspark-svommehall","no-nadderudhallen"].includes(r.sectionId));
  assert.equal(rules.length,2);
  assert.equal(rules[0].url,rules[1].url);
  const bytes=Buffer.from("synthetic approved tariff test");
  const saved=rules.map(r=>r.digest);
  for(const r of rules)r.digest=createHash("sha256").update(bytes).digest("hex");
  try{
    const candidate={...catalogue,facilities:rules.map(r=>fixture(r).f)};
    const requestUrl=rules[0].url;
    let calls=0;
    async function run(at,permit=true){
      const cache=new Map();
      const sharedDownload=(url,load)=>{if(!cache.has(url))cache.set(url,load(url));return cache.get(url);};
      const fetchImpl=async url=>{
        assert.equal(String(url),requestUrl);
        calls++;
        const response=new Response(bytes,{status:200,headers:{"content-type":"application/pdf"}});
        Object.defineProperty(response,"url",{value:requestUrl});
        return response;
      };
      for(let index=0;index<candidate.facilities.length;index++){
        const facility=candidate.facilities[index];
        await refreshNordicFilters({candidate,facility,index,checkedAt:at,ordinaryDownload:true,independentOnly:true,
          canStartSource:()=>permit,sharedDownload,fetchImpl,requiredPage:assert.fail,report:assert.fail,
          norwegianFailures:new Map(),danishFailures:new Map(),finnishFailures:new Map(),icelandFailures:new Map()});
      }
    }
    await run(first,false);assert.equal(calls,0,"deadline applies");
    await run(first);assert.equal(calls,1,"shared document fetched once for both venues");
    for(let i=0;i<rules.length;i++)assert.deepEqual(candidate.facilities[i].sections[0].admission,[{...rules[i].offer,url:requestUrl,checkedAt:first}]);
    await run(second);assert.equal(calls,1,"successful publication prevents another first-hour fetch");
  } finally {rules.forEach((r,i)=>{r.digest=saved[i];});}
});

test("first-hour ordinary Norwegian attempts cannot be retried by the last-pass recovery",()=>{
  const candidate={...catalogue,facilities:reviewed.map(r=>fixture(r).f)};
  const targets=new Set(reviewed.map(r=>r.url));
  let eligibleHashPrior=0;
  for(const at of [first,second]){
    const slot=Math.floor(Date.parse(at)/1800000);
    for(const r of reviewed){
      const p=due(fixture(r).f,at,r,true);
      if(!p.readDocument&&p.slot!==slot%p.interval&&createHash("sha256").update(r.url).digest().readUInt16BE()%12===slot%12)eligibleHashPrior++;
    }
    assert.ok(!reviewedRecoveryGroups(candidate,at).some(g=>targets.has(g.url)));
  }
  assert.ok(eligibleHashPrior>0,"a real selected recovery hash slot would otherwise retry");
});
