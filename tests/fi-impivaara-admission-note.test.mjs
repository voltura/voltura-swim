import assert from "node:assert/strict";
import {test} from "node:test";
import {oldImpivaaraOffer,correctedImpivaaraOffer,impivaaraClosureTicket as item,impivaaraClosureProof} from "../scripts/fi-impivaara-admission-note.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets,finnishTicketMigrationAge} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T15:43:00Z";
const oldAt="2026-12-12T05:11:00.000Z";
const oldUrl="https://www.suomi.fi/services/servicepoint/impivaara-swimming-centre-city-of-turku/93d67306-539c-485a-90f5-43da9519b516";
function venue(){
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:[{...structuredClone(oldImpivaaraOffer),url:oldUrl,checkedAt:oldAt}]};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Impivaara closure correction preserves price age and supports February migration from either old wording",()=>{
  const f=venue(), s=f.sections[0], p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
  assert.ok(p);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,"<title>Other facilities</title><main>Allasosasto on suljettu</main>",at));
  const next="2027-02-01T10:00:00Z", migration=finnishTicketPages("fi",f,next,true).find(p=>p.item.previousUrl===oldUrl);
  assert.equal(finnishTicketMigrationAge(migration.item,s,next),Date.parse(oldAt));
  s.admission[0].terms=structuredClone(correctedImpivaaraOffer.terms);
  assert.equal(finnishTicketMigrationAge(migration.item,s,next),Date.parse(oldAt));
});
test("Impivaara current live venue notice removes the false year-end promise, never refreshes price evidence",{
  skip:process.env.VOLTURA_LIVE_FI_IMPIVAARA_NOTE!=="1",
},async()=>{
  const html=await fetchNordicSource(item.url,{retries:1});
  assert.equal(impivaaraClosureProof(html),true);
  const f=venue(), s=f.sections[0], now=new Date().toISOString(), p=finnishTicketPages("fi",f,now,true).find(p=>p.item===item);
  assert.equal(applyFinnishTicketPage(p,s,html,now),true);
  assert.equal(s.admission[0].checkedAt,oldAt);assert.equal(s.admission[0].url,oldUrl);
  assert.deepEqual(s.admission[0].prices,oldImpivaaraOffer.prices);
  assert.deepEqual(s.admission[0].terms,correctedImpivaaraOffer.terms);
  assert.equal(applyFinnishTicketPage(p,s,html,now),false);
  assert.equal(impivaaraClosureProof(html.replace("helmikuuhun 2027 asti","tammikuuhun 2027 asti")),false);
});
