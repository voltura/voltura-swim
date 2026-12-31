import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";

const ids=["is-bylta","is-sundlaug-patreksfjardar","is-sundlaug-talknafjardar"];
const from="2027-01-01T00:00:00Z";
const url=nordicTicketReviews.get(ids[0]).find(r=>r.from===from).url;
const pageFor=(f,at=from)=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===url&&p.keys.includes("admission"));
const venue=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Final municipal 2027 tariff applies once per named venue and only within its year after direct verification",()=>{
  for(const id of ids){
    const f=venue(id),s=f.sections[0],before=structuredClone(s);
    assert.equal(pageFor(f,"2026-12-31T23:59:59Z"),undefined);
    assert.equal(pageFor(f,"2027-12-31T00:00:00Z"),undefined);
    const page=pageFor(f);
    assert.ok(page);
    assert.equal(nordicReviewedArticles("is",f,from,true).filter(p=>p.keys.includes("admission")).length,1);
    assert.equal(page.rules[0].pdfPage,2);
    assert.equal(recordNordicTicket(s,page.rules[0],{url,checkedAt:from}),false);
    assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("Changed PDF"),from),/changed/);
    assert.deepEqual(s,before);
    const wrong=venue(id);wrong.sections[0].address="Different building";
    assert.equal(pageFor(wrong),undefined);
    const independent={url:"https://example.com/independent",checkedAt:from,title:"Independent",scope:"Admission",prices:["Independent price"],terms:[]};
    s.admission=[independent];
    assert.equal(recordNordicTicket(s,page.rules[0],{url,checkedAt:from},true),false);
    assert.deepEqual(s.admission,[independent]);
  }
});
test("The council-approved final PDF provides exact adult and senior rates, without implying Bylta has a pool",{skip:process.env.IS_VESTURBYGGD_TARIFF_LIVE!=="1"},async()=>{
  const page=pageFor(venue(ids[0]));
  const bytes=await page.readDocument(url,fetch);
  for(const id of ids){
    const f=venue(id),s=f.sections[0],before=structuredClone(s);
    applyNordicReviewedArticle(pageFor(f),s,bytes,from);
    assert.equal(s.admission[0].url,url);
    assert.deepEqual(s.admission[0].prices,id==="is-bylta"?["Fullorðnir 930 ISK","67 ára og eldri og öryrkjar 465 ISK"]:["Fullorðnir 1.410 ISK","67 ára og eldri og öryrkjar 700 ISK","Yngri en 18 ára frítt"]);
    if(id==="is-bylta") assert.match(s.admission[0].terms[0],/engin sundlaug/);
    for(const k of ["pools","hours","exceptions","amenities","visit"]) assert.deepEqual(s[k],before[k],k);
    const current=structuredClone(s);
    applyNordicReviewedArticle(pageFor(f),s,bytes,from);
    assert.deepEqual(s,current);
  }
});
