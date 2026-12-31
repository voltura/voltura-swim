import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { meisaunaBookingUrl as url, meisaunaBookingFingerprint } from "../scripts/meisauna-booking-fingerprint.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";

const calendars=[["458746","Alda"],["463787","Odin"]];
const groups=[["Aðgangur // Single Ticket",1],["60 minut Einkaleiga // Private Rental 60 minutes",4],["90 Minut Einkaleiga // Private Rental 90 min",4]];
function fixture(){
  let select="",panels="",index=0;
  for(const [cal,boat] of calendars){
    for(const [heading,count] of groups){
      let rows="",pid="g"+index;
      for(let i=0;i<count;i++){
        const id="service"+index++;
        select+=`<option value="${id}" data-calendars="${cal}">Synthetic service</option>`;
        rows+=`<label class="grb-opt" data-calendars="${cal}"><input type="radio" name="grb_pick" value="${id}"><span class="grb-opt-body"><span class="grb-opt-name">${boat} service ${i}</span><span class="grb-opt-meta">Synthetic price ${i}</span></span></label>`;
      }
      panels+=`<div class="grb-group" data-calendars="${cal}"><button type="button" aria-expanded="false" aria-controls="${pid}">${heading}</button><div class="grb-group-body" hidden id="${pid}">${rows}</div></div>`;
    }
  }
  return `<html><head><title>Booksauna Iceland – MEISAUNA AKUREYRI</title><link rel="canonical" href="${url}"></head><body><select name="calendarId"><option value="">– Veldu –</option>${calendars.map(([id,name])=>`<option value="${id}">${name}</option>`).join("")}</select><select name="serviceId" class="grb-svc-select" hidden><option value=""></option>${select}</select>${panels}<footer><div><p>Opnunartími</p><p>Alla daga 06:45-22:00</p></div></footer></body></html>`;
}
const id="is-meisauna-akureyri",f=seed.facilities.find(f=>f.id===id),at="2026-12-31T14:22:14.107Z";
const pageFor=(f,t=at)=>nordicReviewedArticles("is",f,t,true).find(p=>p.url===url&&p.keys.includes("admission"));
test("The exact visible boat picker and corresponding service controls prove the public selectable prices",()=>{
  const html=fixture(),fingerprint=meisaunaBookingFingerprint(html);
  assert.match(fingerprint.text,/Alda service 0 Synthetic price 0/);
  assert.notEqual(meisaunaBookingFingerprint(html.replace("Synthetic price 0","Different price")).digest,fingerprint.digest);
  for(const invalid of [
    html.replace('value="463787">Odin','value="463787">Other'),
    html.replace('aria-controls="g0"','aria-controls="wrong"'),
    html.replace('id="g0"','id="g1"'),
    html.replace('value="service0" data-calendars="458746"','value="service0" data-calendars="463787"'),
    html.replace('class="grb-opt" data-calendars=','class="grb-opt" hidden data-calendars='),
    html.replace('type="radio" name="grb_pick"','disabled type="radio" name="grb_pick"'),
    html.replace("Alla daga 06:45-22:00","Alla daga 09:00-11:00"),
  ])assert.throws(()=>meisaunaBookingFingerprint(invalid),/MeiSauna/);
  const section=structuredClone(f.sections[0]),prior=structuredClone(section),page=pageFor(f);
  assert.throws(()=>applyNordicReviewedArticle(page,section,html,at),/changed/);
  assert.deepEqual(section,prior);
  assert.equal(pageFor(f,"2026-12-31T14:22:14.106Z").rules.find(r=>r.offer).offer.scope,"Fjölskiptakort, ekki verð fyrir stakan tíma");
  const independent=structuredClone(section);
  independent.admission[0].url="https://example.com/independent";
  assert.equal(recordNordicTicket(independent,page.rules.find(r=>r.offer),{url,checkedAt:at},true),false);
});
test("Live publication includes both boats, shared/private prices, original clip cards and venue-only hours",{skip:process.env.IS_MEISAUNA_PRICES_LIVE!=="1"},async()=>{
  const section=structuredClone(f.sections[0]),old=structuredClone(section);
  const html=await fetchNordicSource(url,{timeoutMs:9000,retries:0});
  applyNordicReviewedArticle(pageFor(f),section,html,at);
  assert.deepEqual(section.admission[0].prices,[
    "Sameiginlegur 60 mínútna tími 2.100 ISK á mann",
    "Einkaleiga 60 mín, 1–3 / 4–6 / 7–8 / 9–10 gestir: 10.000 / 15.000 / 17.000 / 21.000 ISK",
    "Einkaleiga 90 mín, 1–3 / 4–6 / 7–8 / 9–10 gestir: 12.000 / 16.000 / 21.000 / 25.000 ISK",
    ...old.admission[0].prices
  ]);
  assert.equal(section.reservationOnly,true);
  assert.equal(section.nonPublicAccess,"bookingRequired");
  assert.deepEqual(section.hours,old.hours);
  assert.deepEqual(section.pools,old.pools);
  assert.deepEqual(section.amenities,old.amenities);
  assert.ok(section.visit.notes.some(n=>n.includes("06:45–22:00")&&n.includes("ekki lausa saunutíma")));
  const replay=structuredClone(section);
  applyNordicReviewedArticle(pageFor(f),section,html,at);
  assert.deepEqual(section,replay);
  const catalogue=structuredClone(seed);
  catalogue.facilities.find(x=>x.id===id).sections[0]=section;
  const updated=await refreshNordicCatalogue(catalogue,{reviewedSeed:seed,now:new Date(at),canStartSource:()=>false,report:()=>{}});
  assert.deepEqual(updated.facilities.find(x=>x.id===id).sections[0].admission,section.admission);
});
