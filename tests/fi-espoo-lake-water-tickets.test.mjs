import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {espooWinterSpecs,espooWinterWaterAdmissionProof} from "../scripts/fi-espoo-winter-water-venues.mjs";
import {espooLakeWaterTickets,oittaaMembershipOffer,oittaaMembershipUrl} from "../scripts/fi-espoo-lake-water-tickets.mjs";
import {localTicketOffers} from "../scripts/fi-dec31-local-ticket-offers.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const at="2027-01-01T09:00:00Z";
const seed=()=>JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const ids=espooLakeWaterTickets.map(t=>t.section);
const proof=checkedAt=>({checkedAt,fees:"15f39ce0fff6fb755ff899dd8bbeb8579e8f1cc7207828821b7b28298678e8f7",city:"27b2a31eff9f09d49460035fd91cd3cd1ba956f989bfe0183351ae1aac3eaf1d"});
const [oittaa]=localTicketOffers;
function fixture(){
 const cat=seed(),facilities=cat.facilities.filter(f=>ids.includes(f.id));
 return {...cat,facilities};
}
function applyMembership(cat,stamp){
 const f=cat.facilities.find(f=>f.id===oittaa.section),s=f.sections[0],page=finnishTicketPages("fi",f,stamp,true).find(p=>p.item===oittaa);
 assert.ok(page);
 return applyFinnishTicketPage(page,s,proof(stamp),stamp);
}
test("exact city lake water offers publish only from actual reviewed date and preserve all other fields",()=>{
 const cat=fixture(),before=structuredClone(cat);
 assert.equal(cat.facilities.length,2);
 assert.equal(applyReviewedFinnishTickets(cat,"2027-01-01T08:45:00Z"),false);
 assert.equal(applyReviewedFinnishTickets(cat,at),true);
 assert.ok(isCatalogue(cat));
 for(const f of cat.facilities){
   const t=espooLakeWaterTickets.find(t=>t.section===f.id),s=f.sections[0];
   assert.deepEqual(s.admission,[{url:t.url,checkedAt:t.checkedAt,...t.updated[0]}]);
   assert.equal(s.admission[0].scope,"Veden käyttö, ei pukuhuoneen tai saunan käyttö");
   assert.deepEqual({...s,admission:[]},before.facilities.find(x=>x.id===f.id).sections[0]);
   assert.ok(!finnishTicketPages("fi",f,"2027-05-31T12:00:00Z",true).some(p=>p.item===t));
   const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===t);
   assert.throws(()=>applyFinnishTicketPage(page,s,"<title>bad</title><p>free</p>",at));
   for(const mutate of [s=>{s.location=[0,0];},s=>{s.nonPublicAccess=true;},s=>{s.closure={reason:"Closed"};},s=>{s.memberSwimming=true;}]) {
     const other=structuredClone(f);mutate(other.sections[0]);
     assert.ok(!finnishTicketPages("fi",other,at,true).some(p=>p.item===t));
   }
 }
 assert.equal(applyReviewedFinnishTickets(cat,at),false);
});
test("paid Oittaa club membership and free lake water can be recorded in either order without overwriting",()=>{
 for(const memberFirst of [true,false]){
  const cat=fixture();
  if(memberFirst) assert.equal(applyMembership(cat,"2026-12-31T22:00:00Z"),true);
  assert.equal(applyReviewedFinnishTickets(cat,at),true);
  if(!memberFirst)assert.equal(applyMembership(cat,"2027-01-01T09:05:00Z"),true);
  const s=cat.facilities.find(f=>f.id===oittaa.section).sections[0];
  assert.equal(s.admission.length,2);
  const membership=s.admission.find(a=>a.url===oittaaMembershipUrl);
  assert.deepEqual(membership.prices,oittaaMembershipOffer.prices);
  const water=s.admission.find(a=>a.url===espooLakeWaterTickets[0].url);
  assert.deepEqual(water.prices,["Maksuton (0 €)"]);
  assert.equal(applyMembership(cat,"2027-01-02T09:05:00Z"),true);
  assert.equal(s.admission.length,2);
  assert.deepEqual(s.admission.find(a=>a.url===water.url),water);
  assert.equal(applyReviewedFinnishTickets(cat,at),false);
 }
});
test("free access evidence must name exact expandable city directory and explicit open-water rule",()=>{
 const links=[...espooWinterSpecs.map(s=>[s.unit,s.name]),[76883,"Hanikan talviuintipaikka (Suinonsalmi)"]].map(([unit,name])=>'<li><a href="/fi/toimipisteet/'+unit+'">'+name+'</a></li>').join("");
 const html='<title>Talviuintipaikat | Espoon kaupunki</title><article>Espoossa on 11 talviuintipaikkaa. Kaikki talviuintipaikat ovat vapaassa käytössä. Pukukoppien käytöstä vastaavat joko Espoon kaupunki tai talviuintiseurat ja -yhdistykset. Muutamissa talviuintipaikoissa on maksulliset yksityisten yritysten ylläpitämät saunat. Talviuintikausi on käynnissä 1.9.-31.5.</article><div><h3><button id="accordion-control-toimipisteet-service-units" aria-controls="toimipisteet-service-units" aria-expanded="false">Toimipisteet</button></h3><div id="toimipisteet-service-units" role="region" aria-labelledby="accordion-control-toimipisteet-service-units" aria-hidden="true"><ul>'+links+'</ul></div></div>';
 for(const spec of espooWinterSpecs.filter(s=>ids.includes(s.id))){
   assert.equal(espooWinterWaterAdmissionProof(html,spec,saunaDocument(html).digest),true);
   for(const changed of [html.replace("vapaassa käytössä","maksullisia"),html.replace("toimipisteet/"+spec.unit,"toimipisteet/12345"),html.replace('aria-expanded="false"','aria-expanded="true"')])
     assert.equal(espooWinterWaterAdmissionProof(changed,spec,saunaDocument(changed).digest),false);
 }
});
