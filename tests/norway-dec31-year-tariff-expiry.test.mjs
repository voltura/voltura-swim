import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nordicTicketReviews, recordNordicTicket, retireExpiredNorwegianYearTickets, retirePublishedBomloPriceNote } from "../scripts/nordic-reviewed-tickets.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { admissionVisible } from "../src/model.ts";
import { collectionHealth } from "../scripts/collection-health.mjs";

const ids=["no-surnadal-svommehall","no-bomlo-symjehall"];
const before="2026-12-31T22:59:59Z", boundary="2026-12-31T23:00:00Z", first="2026-12-31T23:16:00Z";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const select=(catalogue,id)=>catalogue.facilities.find(f=>f.id===id).sections[0];
function fixtures(){
  const candidate={...structuredClone(seed),facilities:structuredClone(seed.facilities.filter(f=>ids.includes(f.id))),cardThumbnails:undefined};
  for(const id of ids){
    const rules=nordicTicketReviews.get(id), old=rules.find(r=>r.until===boundary), next=rules.find(r=>r.from===boundary);
    const receipt={...old.offer,url:old.url,checkedAt:"2026-12-31T18:15:12.862Z"};
    assert.deepEqual(receipt,{...next.previous,checkedAt:receipt.checkedAt});
    select(candidate,id).admission=[receipt];
  }
  return candidate;
}

test("explicit Norwegian 2026 expiry retires only exact two old offers, exactly at local midnight",()=>{
  const candidate=fixtures(), original=structuredClone(candidate);
  assert.ok(ids.every(id=>admissionVisible(select(candidate,id).admission[0],new Date(first))));
  assert.equal(retireExpiredNorwegianYearTickets(candidate,before),false);
  assert.deepEqual(candidate,original);
  assert.equal(retireExpiredNorwegianYearTickets(candidate,"invalid"),false);
  assert.deepEqual(candidate,original);
  assert.equal(retireExpiredNorwegianYearTickets(candidate,boundary),true);
  for(const id of ids)select(original,id).admission=[];
  assert.deepEqual(candidate,original);
  assert.equal(retireExpiredNorwegianYearTickets(candidate,first),false);
  validateMarketCatalogue("no",candidate);
});

test("expiry refuses different venue, independent prices, mixed tariff or later receipt; successful successor remains",()=>{
  for(const id of ids){
    const rules=nordicTicketReviews.get(id), next=rules.find(r=>r.from===boundary);
    const variants=[
      f=>{f.municipalityCode="9999";},
      f=>{f.sections[0].website="https://example.invalid/";},
      f=>{f.sections[0].admission[0].scope="Independent offer";},
      f=>{f.sections[0].admission.push({...f.sections[0].admission[0],scope:"Other tariff"});},
      f=>{f.sections[0].admission[0].checkedAt="2027-01-01T00:00:00Z";},
      f=>{assert.equal(recordNordicTicket(f.sections[0],next,{url:next.url,checkedAt:first},true),true);},
    ];
    for(const modify of variants){
      const candidate=fixtures();
      candidate.facilities=candidate.facilities.filter(f=>f.id===id);
      modify(candidate.facilities[0]);
      const old=structuredClone(candidate);
      assert.equal(retireExpiredNorwegianYearTickets(candidate,first),false);
      assert.deepEqual(candidate,old);
    }
  }
  const candidate={...fixtures(),market:"dk"}, old=structuredClone(candidate);
  assert.equal(retireExpiredNorwegianYearTickets(candidate,first),false);
  assert.deepEqual(candidate,old);
});

test("real collector with failed or budget-skipped successor retires old price but leaves future recheck eligible",async()=>{
  const reviewedSeed={...structuredClone(seed),facilities:structuredClone(seed.facilities.filter(f=>ids.includes(f.id))),cardThumbnails:undefined};
  for(const canStartSource of [()=>true,()=>false]){
    const candidate=fixtures();
    const seen=[];
    const result=await refreshNordicCatalogue(candidate,{now:new Date(first),report:()=>{},reviewedSeed,
      canStartSource,download:async u=>{seen.push(u);return "";},norwegianBrowser:async()=>undefined,
      fetchImpl:async u=>{seen.push(String(u));return new Response("",{status:503});}});
    const stillUnconfirmed=await refreshNordicCatalogue(result,{now:new Date("2026-12-31T23:46:00Z"),report:()=>{},reviewedSeed,
      canStartSource:()=>false,download:assert.fail,fetchImpl:assert.fail,norwegianBrowser:assert.fail});
    for(const id of ids){
      const current=select(stillUnconfirmed,id);
      assert.equal(current.admission.length,0);
      assert.deepEqual(current.visit.links,select(candidate,id).visit.links);
      for(const field of ["photos","pools","booking","reservationOnly"])assert.deepEqual(current[field],select(candidate,id)[field],id+field);
      const next=nordicTicketReviews.get(id).find(r=>r.from===boundary);
      assert.equal(recordNordicTicket(current,next,{url:next.url,checkedAt:"2026-12-31T23:46:00Z"},true),true);
    }
    const next=await refreshNordicCatalogue(stillUnconfirmed,{now:new Date("2027-01-01T00:16:00Z"),report:()=>{},reviewedSeed,
      canStartSource:()=>false,download:assert.fail,fetchImpl:assert.fail,norwegianBrowser:assert.fail});
    for(const id of ids)assert.deepEqual(select(next,id).admission,select(stillUnconfirmed,id).admission);
    const bomlo=select(next,"no-bomlo-symjehall"), oldBomlo=select(candidate,"no-bomlo-symjehall");
    assert.deepEqual(bomlo.visit.notes,oldBomlo.visit.notes.map(note=>note.replace(" Publisert prislista gjeld 2026; 2027-prisar er ikkje bekrefta.","")));
    assert.deepEqual(bomlo.sources.visit,oldBomlo.sources.visit);

    assert.ok(canStartSource()?seen.length>0:seen.length===0);
  }
});

test("actual pre-rollover catalogue replay distinguishes expiry from recovered evidence", {skip:!process.env.VOLTURA_NORWAY_SNAPSHOT},async()=>{
  const candidate=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  const old=structuredClone(candidate);
  const prior=await collectionHealth(candidate,new Date(first));
  assert.equal(retireExpiredNorwegianYearTickets(candidate,before),false);
  assert.equal(retireExpiredNorwegianYearTickets(candidate,first),true);
  validateMarketCatalogue("no",candidate,true);
  for(const id of ids)select(old,id).admission=[];
  assert.deepEqual(candidate,old);
  const later=await collectionHealth(candidate,new Date(first));
  const keys=q=>q.market+"|"+q.facility+"|"+q.section+"|"+q.field;
  const previous=new Set(prior.queue.map(keys));
  const reopened=later.queue.filter(q=>!previous.has(keys(q)));
  assert.deepEqual(reopened.map(q=>[q.section,q.field]).sort(),ids.map(id=>[id,"admission"]).sort());
});

test("Bømlo visitor uncertainty is retired only after exact published successor, preserving every safety sentence",()=>{
  const id="no-bomlo-symjehall", next=nordicTicketReviews.get(id).find(r=>r.from===boundary);
  const c=fixtures(), section=select(c,id), note=section.visit.notes[0];
  const suffix=" Publisert prislista gjeld 2026; 2027-prisar er ikkje bekrefta.";
  assert.ok(note.endsWith(suffix));
  const remaining=note.slice(0,-suffix.length);
  assert.equal(retirePublishedBomloPriceNote(c,before),false);
  assert.equal(retirePublishedBomloPriceNote(c,first),false);
  assert.deepEqual(section.visit.notes,[note]);
  assert.equal(retireExpiredNorwegianYearTickets(c,first),true);
  assert.equal(retirePublishedBomloPriceNote(c,first),false);
  assert.deepEqual(section.visit.notes,[note]);
  assert.equal(recordNordicTicket(section,next,{url:next.url,checkedAt:first},true),true);
  const old=structuredClone(section);
  assert.equal(retirePublishedBomloPriceNote(c,before),false);
  assert.deepEqual(section,old);
  assert.equal(retirePublishedBomloPriceNote(c,first),true);
  old.visit.notes=[remaining];
  assert.deepEqual(section,old);
  section.visit.notes.push(note,"Independent user guidance.");
  assert.equal(retirePublishedBomloPriceNote(c,first),true);
  assert.deepEqual(section.visit.notes,[remaining,"Independent user guidance."]);
  section.visit.notes.push(note);
  section.sources.visit.checkedAt="2026-12-31T23:46:00Z";
  assert.equal(retirePublishedBomloPriceNote(c,"2026-12-31T23:46:00Z"),false);
  assert.ok(section.visit.notes.includes(note));
  for (const change of [
    f=>{f.municipalityCode="9999";},
    f=>{f.sections[0].admission[0].scope="Independent tariff";},
    f=>{f.sections[0].admission[0].checkedAt="2026-12-31T22:59:59Z";},
    f=>{f.sections[0].visit.notes=["Independent note "+note];},
  ]) {
    const candidate=fixtures(), f=candidate.facilities.find(f=>f.id===id);
    assert.ok(recordNordicTicket(f.sections[0],next,{url:next.url,checkedAt:first},true));
    change(f);
    const original=structuredClone(candidate);
    assert.equal(retirePublishedBomloPriceNote(candidate,first),false);
    assert.deepEqual(candidate,original);
  }
});
