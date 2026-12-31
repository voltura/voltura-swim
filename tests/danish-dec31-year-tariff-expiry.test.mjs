import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { retireExpiredDanishYearTickets } from "../scripts/danish-year-tariff-expiry.mjs";
import { nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { admissionVisible } from "../src/model.ts";
import { reviewedRecoveryGroups, recoverReviewedArticles } from "../scripts/nordic-reviewed-recovery.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";

const before = "2026-12-31T22:59:59Z", boundary = "2026-12-31T23:00:00Z", first = "2026-12-31T23:15:00Z";
const ids = ["dk-asnaes-svoemmehal", "dk-roskildebadet", "dk-ishoej-svoemmehal", "dk-vestbad", "dk-vestbad-friluftsbad"];
const seed = JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const select = (catalogue,id) => catalogue.facilities.flatMap(f=>f.sections).find(s=>s.id===id);
const owner = (catalogue,id) => catalogue.facilities.find(f=>f.sections.some(s=>s.id===id));
function fixture() {
  const candidate = { ...structuredClone(seed), facilities: structuredClone(seed.facilities.filter(f=>f.sections.some(s=>ids.includes(s.id)))), cardThumbnails:undefined };
  for (const id of ids) {
    const rule = nordicTicketReviews.get(id).find(r=>r.until===boundary);
    select(candidate,id).admission = [{...structuredClone(rule.offer),url:rule.url,checkedAt:"2026-12-31T20:16:20.924Z"}];
  }
  return candidate;
}

test("explicit Danish year expiry retires only exact reviewed owner at local midnight, including separate Vestbad scopes", () => {
  const candidate=fixture(), original=structuredClone(candidate);
  assert.ok(ids.every(id=>admissionVisible(select(candidate,id).admission[0],new Date(first))));
  assert.equal(retireExpiredDanishYearTickets(candidate,before),false);
  assert.equal(retireExpiredDanishYearTickets(candidate,"invalid"),false);
  assert.deepEqual(candidate,original);
  assert.equal(retireExpiredDanishYearTickets(candidate,boundary),true);
  for(const id of ids)select(original,id).admission=[];
  assert.deepEqual(candidate,original);
  assert.equal(retireExpiredDanishYearTickets(candidate,first),false);
  validateMarketCatalogue("dk",candidate);
});

test("expiry rejects independent/mixed/wrong venue, later observation, and non-Danish catalogue; retains verified successor",()=>{
  for (const id of ids) {
    const variants=[
      c=>{owner(c,id).municipalityCode="999";},
      c=>{select(c,id).website="https://example.invalid/";},
      c=>{select(c,id).admission[0].scope="Independent offer";},
      c=>{select(c,id).admission.push({...select(c,id).admission[0],scope:"Other tariff"});},
      c=>{select(c,id).admission[0].checkedAt="2027-01-01T00:00:00Z";},
      c=>{select(c,id).admission[0].checkedAt="2026-12-01T00:00:00Z";},
    ];
    for (const modify of variants) {
      const candidate=fixture(), section=select(candidate,id);
      // Preserve the independently scoped sibling when this is Vestbad.
      for (const other of ids) if (other!==id) select(candidate,other).admission=[];
      modify(candidate);
      const old=structuredClone(candidate);
      assert.equal(retireExpiredDanishYearTickets(candidate,first),false);
      assert.deepEqual(candidate,old);
      assert.ok(section.admission.length);
    }
  }
  const candidate=fixture(), next=nordicTicketReviews.get("dk-roskildebadet").find(r=>r.from===boundary);
  assert.equal(recordNordicTicket(select(candidate,"dk-roskildebadet"),next,{url:next.url,checkedAt:first},true),true);
  const old=structuredClone(candidate);
  for (const id of ids.filter(id=>id!=="dk-roskildebadet")) select(old,id).admission=[];
  assert.equal(retireExpiredDanishYearTickets(candidate,first),true);
  assert.deepEqual(candidate,old);
  const wrong={...fixture(),market:"no"}, original=structuredClone(wrong);
  assert.equal(retireExpiredDanishYearTickets(wrong,first),false);
  assert.deepEqual(wrong,original);
});

test("failed or budget-skipped successor cannot retain an obsolete reviewed price; later successful successor can be published",async()=>{
  for(const canStartSource of [()=>true,()=>false]){
    const all=fixture(), reviewedSeed={...structuredClone(seed),facilities:structuredClone(seed.facilities.filter(f=>f.id==="dk-roskildebadet")),cardThumbnails:undefined};
    const candidate={...all,facilities:all.facilities.filter(f=>f.id==="dk-roskildebadet")}, seen=[];
    const result=await refreshNordicCatalogue(candidate,{now:new Date(first),report:()=>{},reviewedSeed, canStartSource,
      download:async url=>{seen.push(url);return "";},fetchImpl:async url=>{seen.push(String(url));return new Response("",{status:503});}});
    const id="dk-roskildebadet", actual=select(result,id);
    assert.deepEqual(actual.admission,[]);
    const still=await refreshNordicCatalogue(result,{now:new Date("2026-12-31T23:45:00Z"),report:()=>{},reviewedSeed,
      canStartSource:()=>false,download:assert.fail,fetchImpl:assert.fail});
    assert.deepEqual(select(still,id).admission,[]);
    for (const field of ["photos","pools","booking","reservationOnly"]) assert.deepEqual(actual[field],select(candidate,id)[field],field);
    const successor=nordicTicketReviews.get(id).find(r=>r.from===boundary);
    assert.equal(recordNordicTicket(select(still,id),successor,{url:successor.url,checkedAt:"2026-12-31T23:45:00Z"},true),true);
    assert.equal(retireExpiredDanishYearTickets(still,"2026-12-31T23:45:00Z"),false);
    assert.ok(canStartSource()?seen.length>0:seen.length===0);
  }
});

test("actual 275-facility pre-midnight snapshot has no premature deletion; only exact expired owner rows disappear",{
  skip:!process.env.VOLTURA_DENMARK_YEAR_SNAPSHOT
},async()=>{
  const candidate=JSON.parse(readFileSync(process.env.VOLTURA_DENMARK_YEAR_SNAPSHOT,"utf8")), original=structuredClone(candidate);
  assert.equal(candidate.facilities.length,275);
  assert.equal(retireExpiredDanishYearTickets(candidate,before),false);
  assert.deepEqual(candidate,original);
  const prior=await collectionHealth(candidate,new Date(first));
  assert.equal(retireExpiredDanishYearTickets(candidate,first),true);
  const retired=[];
  for(const f of candidate.facilities) for(const s of f.sections){
    const previous=select(original,s.id);
    if(previous.admission?.length&&!s.admission?.length){retired.push(s.id);previous.admission=[];}
  }
  assert.equal(retired.length,35);
  assert.deepEqual(candidate,original);
  validateMarketCatalogue("dk",candidate,true);
  const later=await collectionHealth(candidate,new Date(first));
  const key=q=>q.market+"|"+q.facility+"|"+q.section+"|"+q.field;
  const previous=new Set(prior.queue.map(key)), reopened=later.queue.filter(q=>!previous.has(key(q)));
  assert.ok(reopened.every(q=>retired.includes(q.section)&&q.field==="admission"));
  assert.equal(reopened.length,29);
});


test("actual approved Odsherred successor remains eligible and can recover after a prior zero-budget midnight withdrawal", {
  skip:!process.env.VOLTURA_DENMARK_YEAR_LIVE||!process.env.VOLTURA_DENMARK_YEAR_SNAPSHOT
},async()=>{
  const all=JSON.parse(readFileSync(process.env.VOLTURA_DENMARK_YEAR_SNAPSHOT,"utf8"));
  const id="dk-asnaes-svoemmehal", when="2027-01-01T01:15:00Z";
  const successor=nordicTicketReviews.get(id).find(r=>r.from===boundary);
  const candidate={...all,facilities:all.facilities.filter(f=>f.id===id),cardThumbnails:undefined};
  const reviewedSeed={...seed,facilities:seed.facilities.filter(f=>f.id===id),cardThumbnails:undefined};
  const cleared=await refreshNordicCatalogue(candidate,{now:new Date(first),report:()=>{},reviewedSeed,
    canStartSource:()=>false,download:assert.fail,fetchImpl:assert.fail});
  assert.deepEqual(select(cleared,id).admission,[]);
  assert.ok(reviewedRecoveryGroups(cleared,when).some(g=>g.url===successor.url&&g.entries.some(e=>e.page.sectionId===id&&e.fields.includes("admission"))));
  assert.ok(nordicReviewedArticles("dk",owner(cleared,id),"2027-01-01T03:15:00Z").some(p=>p.url===successor.url&&p.rules.includes(successor)));
  // A single real current operator response, held only in memory. The later
  // timestamps below are solely a simulated clock test; no public receipt.
  const response=await fetch(successor.url,{cache:"no-store",redirect:"error",headers:{accept:"text/html"},signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200);
  assert.equal(response.url,successor.url);
  const html=await readSourceResponse(response,"html");
  assert.ok(typeof html==="string"&&html.length);
  const prior=structuredClone(cleared);
  assert.equal(await recoverReviewedArticles(cleared,{checkedAt:when,canStartSource:()=>true,sourceDeadline:Infinity,
    fetchImpl:assert.fail, report:()=>{},priorPage:async url=>url===successor.url?html:undefined,readPage:assert.fail}),1);
  assert.deepEqual(select(cleared,id).admission,[{...successor.offer,url:successor.url,checkedAt:when}]);
  select(prior,id).admission=select(cleared,id).admission;
  prior.generatedAt=cleared.generatedAt;
  assert.deepEqual(cleared,prior);
  validateMarketCatalogue("dk",cleared);
  const later=await refreshNordicCatalogue(cleared,{now:new Date("2027-01-01T01:45:00Z"),report:()=>{},reviewedSeed,
    canStartSource:()=>false,download:assert.fail,fetchImpl:assert.fail});
  assert.deepEqual(select(later,id).admission,select(cleared,id).admission);
});
