import assert from "node:assert/strict";
import { test } from "node:test";
import { localTicketOffers } from "../scripts/fi-dec31-local-ticket-offers.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const [oittaa]=localTicketOffers;
const newYear="2026-12-31T22:00:00Z";
function venue(item){
  const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:item.reservationOnly,admission:[]};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
}
const proof=checkedAt=>({checkedAt,fees:"15f39ce0fff6fb755ff899dd8bbeb8579e8f1cc7207828821b7b28298678e8f7",city:"27b2a31eff9f09d49460035fd91cd3cd1ba956f989bfe0183351ae1aac3eaf1d"});

test("Oittaa 2027 changing-room club fees activate only on Helsinki New Year and retain independent admission",()=>{
  const f=venue(oittaa),s=f.sections[0];
  assert.equal(finnishTicketPages("fi",f,"2026-12-31T21:59:59Z",true).length,0);
  const [page]=finnishTicketPages("fi",f,newYear,true);assert.equal(page.item,oittaa);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},newYear),false);
  for(const key of ["checkedAt","fees","city"])assert.throws(()=>applyFinnishTicketPage(page,s,{...proof(newYear),[key]:"changed"},newYear));
  assert.deepEqual(s.admission,[]);assert.equal(applyFinnishTicketPage(page,s,proof(newYear),newYear),true);
  assert.match(s.admission[0].scope,/uimakoppien käyttö, ei uinnin eikä ravintolan saunan pääsymaksu/u);
  assert.deepEqual(s.admission[0].prices,["Henkilöjäsen 43 €","Perhejäsenyys 67 €","Rinnakkaisjäsenyys 32 €","Nuoriso- ja opiskelijajäsenyys 22 €","Uusille jäsenille liittymismaksu 25 €"]);
  const later="2027-01-01T10:00:00Z";s.admission[0].prices=["Independent"];assert.equal(applyFinnishTicketPage(page,s,proof(later),later),false);
  assert.deepEqual(s.admission[0].prices,["Independent"]);
  f.name="Other beach";assert.equal(finnishTicketPages("fi",f,newYear,true).length,0);
});

test("announced Oittaa club tariff matches live sources",{skip:process.env.VOLTURA_LIVE_FI_DEC31_LOCAL_TICKETS!=="1"},async()=>{
  const current=new Date().toISOString(),readPage=u=>fetchNordicSource(u,{retries:0});
  // Current live source proves a published announcement; a separate
  // simulated effective date tests the migration without claiming it is
  // already active at the time of this pre-New-Year observation.
  const announced=await oittaa.read({url:oittaa.url,html:await readPage(oittaa.url),checkedAt:current,ordinaryDownload:true,canStartSource:()=>true,readPage});
  assert.equal(oittaa.verify(announced,current),true);
  const o=venue(oittaa),[p]=finnishTicketPages("fi",o,newYear,true);
  assert.equal(applyFinnishTicketPage(p,o.sections[0],{...announced,checkedAt:newYear},newYear),true);
});
