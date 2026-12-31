import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { mallassaunaTicketProof } from "../scripts/fi-ticket-articles.mjs";
import { applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const k=finnishTicketTables.find(i=>i.section==="fi-kirkkonummen-uimahalli"&&i.supplementalAdmission);
const v=finnishTicketTables.find(i=>i.section==="fi-varjolan-savusauna-laukaa");
const m=finnishTicketTables.find(i=>i.section==="fi-mallassauna-oulu");
const at="2026-12-31T13:00:00Z";
function sample(i){
  return {market:"fi",facilities:[{id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:(i.supplementalAdmission?.offers??i.offers).map(r=>({...structuredClone(r),url:i.supplementalAdmission?.url??i.url,checkedAt:"2026-12-12T00:00:00Z"}))}]}]};
}
test("Kirkkonummi resident-only pass and Varjola private package preserve previous independent rates",()=>{
  for(const i of [k,v]){
    const c=sample(i),s=c.facilities[0].sections[0],old=structuredClone(s.admission[0]);
    assert.equal(applyReviewedFinnishTickets(c,at),true);
    assert.deepEqual(s.admission[0],old);
    assert.equal(s.admission[1].url,i.url);
    assert.equal(s.admission[1].checkedAt,i.checkedAt);
  }
  assert.match(k.offers[0].scope,/65 vuotta täyttäneille Kirkkonummen asukkaille/);
  assert.match(v.offers[0].scope,/ei yleisösaunan lippu/);
});
test("Mallassauna free claim includes customer condition; unrelated or changed proof fails closed",()=>{
  const c=sample(m),s=c.facilities[0].sections[0];
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.equal(s.admission[0].prices[0],"Sauna maksuton asiakkaille");
  const head='<head><title>Sauno kuin paikallinen – Oulun yleiset saunat ja saunalautat - Visit Oulu</title><link rel="canonical" href="https://visitoulu.fi/saunat-ja-saunalautat-oulussa/"></head>';
  const heading="<h1>Sauno kuin paikallinen – Oulun yleiset saunat ja saunalautat</h1>";
  const wrong=head+"<main>"+heading+"Mallassauna Pikisaaressa sijaitseva Mallassauna. Asiakkaat pääsevät saunaan ilmaiseksi. Black Sauna</main>";
  assert.equal(mallassaunaTicketProof(wrong),false);
  assert.equal(mallassaunaTicketProof(head+"<main>"+heading+"Black Sauna on ilmainen.</main>"),false);
});
