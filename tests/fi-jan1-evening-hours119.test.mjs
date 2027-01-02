import test from "node:test";
import assert from "node:assert/strict";
import {finnishYearEndPool,finnishYearEndEditions,finnishJan1Current119Spec,louhiCurrentJan1Route,
  finnishYearEndRoute,finnishPreviousProgramme} from "../scripts/finnish-year-end-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
const now="2027-01-01T21:30:00Z",w=(start,end)=>({start,end});
const fixture=label=>"<title>"+label+"</title><article>Exact synthetic reviewed evidence</article>";
for(const [id,expected] of [
  ["fi-vierumaen-uimahalli",{swim:[w(600,1020)],entry:[w(600,990)]}],
  ["fi-virkistysuimala-virkku",{swim:[],entry:[]}],
]){
  test(id+" current edition drops elapsed December rows without guessing remaining public hours",()=>{
    const old=finnishYearEndEditions.find(r=>r.id===id);
    assert.equal(finnishJan1Current119Spec(old,"2027-01-01T19:00:00Z"),old);
    const current=finnishJan1Current119Spec(old,now);
    assert.equal(current.from,"2027-01-01");assert.equal(current.proof,undefined);
    assert.notEqual(current.alternate,old.proof);assert.notEqual(current.currentPrevious,old.currentPrevious);
    const main=fixture(id),extra=fixture("Independent same venue");
    const route=finnishYearEndPool({...current,alternate:winterDocument(main).digest,
      ...(current.extraUrl&&{extraProof:winterDocument(extra).digest})});
    const result=route.parse(main,{url:route.url,checkedAt:now},id,extra);
    assert.ok(result.hours.every(h=>h.validFrom==="2027-01-01"));
    assert.ok(result.exceptions.every(e=>e.from>="2027-01-01"));
    for(const [kind,intervals] of Object.entries(expected))assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-06"&&e.kind===kind).intervals,intervals);
    assert.throws(()=>route.parse(main,{url:route.url,checkedAt:"2027-01-01T19:00:00Z"},id,extra));
    assert.throws(()=>route.parse(main+"<article>Changed</article>",{url:route.url,checkedAt:now},id,extra));
    const prior={...result,sources:{hours:{url:route.url,checkedAt:now},...(result.hoursSupplement&&{hoursSupplement:result.hoursSupplement})},
      holidays:[],exceptions:structuredClone(result.exceptions)};
    assert.ok(route.ownsPrevious(prior,result,new Date(now)));
    prior.exceptions[0].intervals=[w(100,200)];
    assert.equal(route.ownsPrevious(prior,result,new Date(now)),false);
    assert.equal(finnishYearEndRoute({id,url:old.url},now).id,id);
  });
}
test("Louhi confirms remaining ordinary/holiday scope only, not elapsed December article",()=>{
  const id="fi-vesimaailma-louhi",url="https://vesimaailmalouhi.fi/",html=fixture("Louhi"),source={url,checkedAt:now};
  const oldResult={hours:[{label:"Yleisöuinti",kind:"swim",source,validFrom:"2026-12-08",validTo:"2027-01-31",week:Array(7).fill([w(360,1170)]),notes:[]}],
    exceptions:[{from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[]},
      {from:"2027-01-06",to:"2027-01-06",kind:"swim",intervals:[w(660,1050)]}]};
  const route=louhiCurrentJan1Route({id,url,parse:()=>structuredClone(oldResult)},winterDocument(html).digest);
  const result=route.parse(html,source,id);
  assert.equal(route.extraUrl,undefined);assert.equal(result.hoursSupplement,undefined);
  assert.equal(result.hours[0].validFrom,"2027-01-01");
  assert.deepEqual(result.exceptions,[oldResult.exceptions[1]]);
  assert.throws(()=>route.parse(html,{url,checkedAt:"2027-01-01T19:00:00Z"},id));
  const prior={...structuredClone(result),sources:{hours:source},holidays:[]};
  assert.ok(route.ownsPrevious(prior,result,new Date(now)));
  prior.exceptions[0].intervals=[w(600,900)];
  assert.equal(route.ownsPrevious(prior,result,new Date(now)),false);
  assert.notEqual(finnishPreviousProgramme(prior),finnishPreviousProgramme(result));
});

test("Louhi January 2 exact native source digest supersedes January 1 without widening reviewed programme",async()=>{
 const {louhiReviewedArticleAt}=await import("../scripts/finnish-year-end-hours.mjs");
 assert.equal(louhiReviewedArticleAt("2027-01-02T03:50:30.524Z"),"4426eaf87675925ecf406d939a85ce6981b6760492ca5f005b0cbc5e6ca3036d");
 assert.equal(louhiReviewedArticleAt("2027-01-02T03:50:30.525Z"),"7e9074f5a8c53fb0b11969615ea4d27a0fe01cbfe660d064c47756672c791fa0");
});
