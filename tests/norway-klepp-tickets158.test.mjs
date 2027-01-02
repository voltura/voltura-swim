import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyKleppTickets158Receipt,parseKleppTicketPage158,reviewedKleppSlots158,norwegianKleppTicket158Route,kleppTicketUrl158} from "../scripts/norwegian-klepp-tickets158.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-klepphallen-symjehall",now=new Date("2027-01-02T13:15:00Z");
const get=d=>d.facilities.find(f=>f.id===id);
const programme=get(seed).sections[0].hours[0];
function row(name,event,buy=true){return '<li class="event-row"><div class="event-month"><h2>2</h2></div><div class="event-title"><a href="https://ebillett.no/90052600000003/'+event+'"><h4>'+name+'</h4></a></div><div class="location"><a href="https://ebillett.no/90052600000003">Klepphallen</a></div><div class="buy_button"><a href="'+(buy?"https://checkout.ebillett.no/526/events/"+event+"/purchase":"#")+'">'+(buy?"Kjøp billett":"Utsolgt")+'</a></div></li>';}
function page(rows){return '<title>eBillett</title><ul class="event-box-wide"><div class="event-list-time">lørdag 2. januar 2027 • kl. 15:00</div>'+rows+'</ul>';}
test("native ticket-list parser binds exact day, venue, audience, session and matching sale link, not checkout",()=>{
 const html=page(row("Familiebading - Stort basseng 15:00 - 17:00","2928")+row("Familiebading - Barnebasseng 15:00 - 17:00","2954",false));
 assert.deepEqual(parseKleppTicketPage158(html,programme),[{date:"2027-01-02",start:900,end:1020,type:"large",available:true,eventId:"2928"},{date:"2027-01-02",start:900,end:1020,type:"small",available:false,eventId:"2954"}]);
 for(const bad of [html.replace("lørdag","fredag"),html.replace("17:00","17:30"),html.replace("/526/events/2928/","/526/events/1111/"),html.replace(">Klepphallen<",">Other Hall<")])assert.throws(()=>parseKleppTicketPage158(bad,programme));
});
test("dated only positive slots preserve municipal programme and neighbouring family scope",()=>{
 const d=structuredClone(seed),f=get(d),s=f.sections[0],before=structuredClone(s);
 assert.equal(applyKleppTickets158Receipt(d,seed,now.toISOString()),true);
 assert.equal(s.hours.length,7);assert.equal(s.hours.slice(1).flatMap(g=>g.week.flat()).filter(Boolean).length,13);
 assert.deepEqual(s.hours.slice(1),reviewedKleppSlots158());assert.deepEqual(s.hours[0].week,before.hours[0].week);
 assert.deepEqual(s.exceptions,before.exceptions);assert.deepEqual(s.booking,before.booking);assert.deepEqual(s.amenities,before.amenities);
 assert.equal(s.hours.some(g=>g.bookingSlots&&g.validFrom==="2027-01-04"),false);
 assert.ok(norwegianKleppTicket158Route(f,now).matches(f,s));
 assert.equal(applyKleppTickets158Receipt(d,seed,now.toISOString()),false);
 validateMarketCatalogue("no",d);
 const wrong=structuredClone(seed);get(wrong).sections[0].address="Other";assert.equal(applyKleppTickets158Receipt(wrong,seed,now.toISOString()),false);
});
test("full static health resolves upcoming exact public booking without generic walk-in inference",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const health=await collectionHealth(actual,now),s=get(actual).sections[0],row=health.registry.find(x=>x.section===id);
 assert.equal(row.status,"booking");assert.equal(health.queue.some(x=>x.section===id&&x.field==="hours"),false);
 assert.ok(row.sources.some(x=>x.field==="hoursSupplement"&&x.url===kleppTicketUrl158));
 assert.ok(s.hours[0].week.every(day=>day.every(x=>x.restricted&&!x.publicBookable)));
});
