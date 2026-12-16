import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { skellefteaDaySpa } from "../scripts/vana-skelleftea-day-spa.mjs";
const url = "https://www.elite.se/vana-spa/skelleftea/vana-spa-skelleftea/";
const venue = { id:"vana-spa-skelleftea", reservationOnly:true };
const src = {url, checkedAt:"2026-12-12T11:58:46.993Z"};
const base = {label:"Spa",kind:"swim",source:src,notes:[],week:Array.from({length:7},(_,i)=>[{start:540,end:i===6?1140:1290}])};
const fixture = '<link rel="canonical" href="' + url + '"><main><h1>Vana Spa i Skellefteå</h1>' +
 '<div class="spa-service-block" id="123976"><h2>Spa-entré</h2></div><div id="spaSectionFour"><div class="accordion-block__text">' +
 '<h4>Bokningsbara slottider (2,5 timmar)</h4><p>09.00–11.30<br>11.30–14.00<br>14.00–16.30<br>16.30–19.00<br>19.00–21.30</p>' +
 '<p>Du behöver inte vara gäst på hotellet för att besöka oss.</p><h3>Midnight Spa – extra öppet i mellandagarna</h3>' +
 '<p>Njut av vinterkvällar under stjärnornas sken hos oss. Vi har extra öppet 21.30-00.00 på utvalda datum.</p>' +
 '<p>Fredagar 25 december, 1 januari<br>Lördagar 26 december, 2 januari<br>Begränsat antal platser – boka i tid.</p></div></div></main>';
const run = (html=fixture,today="2026-12-12",previous,source=venue) =>
 skellefteaDaySpa(load(html),source,src,today,previous,base,[{from:"2026-12-24",to:"2026-12-24",kind:"swim",label:"Spa",intervals:[]}]);
test("Skellefteå separates specific visitor booking slots from daily property hours",()=>{
 const found=run();
 assert.equal(found.datedOnly,true);
 assert.deepEqual(found.hours[0].week.map(s=>s.length),[5,5,5,5,5,5,4]);
 assert.ok(found.hours[0].week[0].every(s=>s.restricted&&s.publicBookable));
 assert.equal(found.hours[0].facilityOnly,true);
 assert.equal(found.hours[0].bookingSlots,undefined);
 assert.deepEqual(found.hours.slice(1).map(s=>s.validFrom),["2026-12-25","2026-12-26","2027-01-01","2027-01-02"]);
 assert.ok(found.hours.slice(1).every(s=>s.bookingSlots&&s.validFrom===s.validTo));
 assert.deepEqual(found.exceptions[0].intervals,[]);
 assert.equal(run(fixture,"2027-01-03").hours.length,1);
 assert.equal(run(fixture,"2026-12-12",undefined,{...venue,id:"vana-spa-borlange"}),undefined);
});
test("Lost or conflicting Skellefteå proof cannot overwrite an accepted timetable",()=>{
 const prior=run();
 assert.throws(()=>run(fixture.replace("11.30–14.00","12.00–14.00"),"2026-12-12",prior),/Missing previously verified/u);
 assert.throws(()=>run(fixture.replace("123976","123977")),/Missing Skellefteå visitor booking proof/u);
 assert.throws(()=>run(fixture.replace("Vana Spa i Skellefteå","Vana Spa i ett annat hotell")),/Unrecognized/u);
 assert.throws(()=>run(fixture.replace("Fredagar 25 december, 1 januari","Fredagar 25 december"),"2026-12-12",prior),/Midnight Spa/u);
});
test("Skellefteå publishes its holiday price only for ordinary admission and the four named dates",()=>{
 const price = '<h3>Öppettider</h3><p><strong><em>Under julen har vi avvikande öppettider och priser.</em></strong><br>' +
  '<strong><em>Julafton 24 dec -stängt</em></strong><br><strong><em>25-26 /12 samt 31/12-1/1 är entrépriset 550kr</em></strong></p>';
 const current = fixture.replace("<h4>",price+"<h4>");
 const parsed=run(current);
 assert.deepEqual(parsed.notices.map(n=>[n.from,n.to,n.text]),["2026-12-25","2026-12-26","2026-12-31","2027-01-01"].map(d=>
   [d,d,"Ordinarie spaentré kostar 550 kr per person denna dag."]));
 assert.deepEqual(run(current.replace("Öppettider", "Nyårspaket")).notices, []);
 assert.deepEqual(run(current,"2027-01-02").notices, []);
 assert.deepEqual(run(current.replace("550kr", "500kr")).notices, []);
 assert.deepEqual(parsed.hours,run().hours);
});
