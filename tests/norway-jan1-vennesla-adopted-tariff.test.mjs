import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {venneslaTariffUrl,venneslaVoteProjection,venneslaTariffEvidence,readVenneslaTariff} from "../scripts/norwegian-vennesla-tariff.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-vennesla-svommehall",rule=nordicTicketReviews.get(id).find(r=>r.url===venneslaTariffUrl);
const at="2027-01-01T08:18:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const hashes={tariff:"80ef0828d01e6987eb4d8782a7972d99488bc69e58cf4df3223e9a4b00d7a2d7",
  proposal:"2663d2adb2b81c2b68939c8f54f5364b6acf088ecbdf4e2f52edcf40e3f108b3",
  motion:"410005e0fcc445413a8bc28600586ddbc3e5aa603c4aa8796a1399e900a7f8fc"};
const voting={treatment:"8c0c56bd6801c7242982963f9eeab978f813ce41bab70ed5a53cf7a7bb9cd21a",decision:"cffd1e85059e10308bf6b0e52d2e7a69660e7259313f4688c5dddba1603f259d",
  winner:"Forslag til budsjett og økonomiplan fra KrF, H, FrP:",vote:"Forslaget ble vedtatt. 17 stemte for og 10 stemte mot."};
const evidence=()=>venneslaTariffEvidence(rule.url,hashes,voting);
const fixture='<h2>Behandling</h2><div class="quill-section"><h4>'+voting.winner+'</h4><p>'+voting.vote+'</p></div><h2>Vedtak</h2><div class="quill-section"><p>Example decision text.</p></div>';
test("Vennesla requires the exact voted adoption, tariff PDF, administrator motion and adopted delta annex",()=>{
  assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
  for(const key of Object.keys(hashes))assert.throws(()=>venneslaTariffEvidence(rule.url,{...hashes,[key]:"draft"},voting));
  for(const key of Object.keys(voting))assert.throws(()=>venneslaTariffEvidence(rule.url,hashes,{...voting,[key]:"changed"}));
  assert.throws(()=>venneslaTariffEvidence("https://example.invalid",hashes,voting));
});
test("Vennesla vote parser requires visible exact approved result paired to the winning proposal",()=>{
  assert.equal(venneslaVoteProjection(fixture).vote,voting.vote);
  for(const html of [fixture.replace(voting.vote,"Forslaget falt."),fixture.replace(voting.winner,"Other proposal"),
    fixture.replace("<p>"+voting.vote,"<p hidden>"+voting.vote),fixture.replace("<h4>","<h4 style='display:none'>"),
    fixture.replace("<h2>Vedtak</h2>","<h2>Missing</h2>"),fixture+fixture])
    assert.throws(()=>venneslaVoteProjection(html));
  assert.throws(()=>venneslaTariffEvidence(rule.url,hashes,venneslaVoteProjection(fixture)));
});
test("Vennesla successor provides adopted 2027 prices only, not unverified wristband terms or other venues",()=>{
  const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,"2026-12-31T23:15:00Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  assert.equal(page.readDocument,readVenneslaTariff);
  const old=structuredClone(s);
  applyNordicReviewedArticle(page,s,evidence(),at);
  const prices=s.admission[0].prices;
  assert.deepEqual(prices,["Voksen 125 kr","Barn 0–17 år 75 kr","Honnør 95 kr","10 klipp – voksen 1 100 kr, barn 500 kr, honnør 760 kr","Årskort – voksen 4 000 kr, barn 1 700 kr, honnør 2 600 kr"]);
  assert.match(s.admission[0].terms[1],/armbåndsavgift.*ikke bekreftet/u);
  old.admission=structuredClone(s.admission);assert.deepEqual(s,old);
  s.admission[0].url=rule.website;assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  s.address="Wrong facility";assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Vennesla missing admission is restored without independent section changes",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
  assert.ok(!s.admission?.length);
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live final Vennesla council vote and three linked exact public PDF attachments agree",async()=>{
  const data=await readVenneslaTariff(rule.url);
  assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(data.toString().includes(proof));
});
