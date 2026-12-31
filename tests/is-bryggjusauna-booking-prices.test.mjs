import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {bryggjusaunaBookingUrl as url,bryggjusaunaTicketFingerprint} from "../scripts/bryggjusauna-ticket-fingerprint.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const id="is-bryggjusauna", f=seed.facilities.find(f=>f.id===id),at="2026-12-31T14:25:31.891Z";
const pages=f=>nordicReviewedArticles("is",f,at,true).filter(p=>p.url===url||p.url.endsWith("/terms-1"));
function fixture(rating="★ 5.0(13 umsagnir)",price="frá 3.900 kr."){
  return `<html><head><title>Bryggjusauna – Book | brafa systems</title></head><body><main><h1>Bóka tíma</h1><p>Skref 1 af 4: Aðstaða</p><div class="synthetic__serviceGrid">${[["Stakur tími/ Single ticket","60–120 mín",price],["Einkasauna / private sauna","60–240 mín","frá 35.000 kr."]].map(([name,duration,price])=>`<button class="synthetic__serviceCard"><div class="synthetic__serviceName">${name}</div><div class="synthetic__serviceDesc">Bryggjusauna</div><div>${rating}</div><div class="synthetic__serviceMeta"><span>${duration}</span><span class="synthetic__servicePrice">${price}</span></div></button>`).join("")}</div></main></body></html>`;
}
test("Bryggjusauna service card projection contains only exact visible prices, not rating count",()=>{
  const original=bryggjusaunaTicketFingerprint(fixture());
  assert.equal(bryggjusaunaTicketFingerprint(fixture("★ 4.9(101 umsagnir)")).digest,original.digest);
  assert.notEqual(bryggjusaunaTicketFingerprint(fixture(undefined,"frá 4.900 kr.")).digest,original.digest);
  for(const input of [fixture().replace("Bryggjusauna</div>","Other sauna</div>"),fixture().replace("synthetic__servicePrice","synthetic__servicePrice hidden").replace('class="synthetic__servicePrice hidden"','class="synthetic__servicePrice" hidden'),fixture().replace("60–120 mín","unknown"),fixture().replace("frá 3.900 kr.","3.900 kr.")])assert.throws(()=>bryggjusaunaTicketFingerprint(input),/Bryggjusauna/);
  const section=structuredClone(f.sections[0]),old=structuredClone(section),page=pages(f).find(p=>p.url===url);
  assert.throws(()=>applyNordicReviewedArticle(page,section,fixture(),at),/changed/);
  assert.deepEqual(section,old);
  const wrong=structuredClone(f);wrong.sections[0].address="Other";
  assert.deepEqual(pages(wrong),[]);
});
test("Live booking card and official terms prove minimum prices, booked entry and accompanied minors",{skip:process.env.IS_BRYGGJUSAUNA_PRICES_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]),old=structuredClone(s);
  for(const page of pages(f)){
    const html=await fetchNordicSource(page.url,{timeoutMs:7000,retries:0});
    applyNordicReviewedArticle(page,s,html,at);
  }
  assert.deepEqual(s.admission[0].prices,["Stakur tími (60–120 mín) frá 3.900 ISK","Einkasauna (60–240 mín) frá 35.000 ISK"]);
  assert.match(s.visit.notes.join(" "),/Börn|börn/);
  assert.match(s.visit.notes.join(" "),/yngri en 18 ára þurfi fylgd/);
  assert.ok(!s.visit.notes.includes("Kaldur sjór er náttúrulegur. Verð staks tíma og einkaleigu er óstaðfest."));
  assert.deepEqual(s.hours,old.hours);
  assert.deepEqual(s.amenities,old.amenities);
  assert.deepEqual(s.pools,old.pools);
  assert.equal(s.reservationOnly,true);
  assert.equal(s.nonPublicAccess,"bookingRequired");
  assert.deepEqual(s.sources.visit,old.sources.visit);
});
