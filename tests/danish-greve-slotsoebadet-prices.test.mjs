import assert from "node:assert/strict";
import test from "node:test";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {slotsoebadetPriceUrl,slotsoebadetTariffFingerprint} from "../scripts/danish-slotsoebadet-tariff-source.mjs";

test("Greve's new 2027 tariff waits for local midnight and preserves current 2026 before then",()=>{
 const id="dk-greve-svoemmehal",[old,next]=nordicTicketReviews.get(id),s={id,admission:[structuredClone(next.previous)]};
 assert.equal(recordNordicTicket(s,next,{url:next.url,checkedAt:"2026-12-31T22:59:59Z"},true),false);
 assert.equal(s.admission[0].prices[0],"Voksen fra 16 år 78 kr.");
 assert.equal(recordNordicTicket(s,next,{url:next.url,checkedAt:"2026-12-31T23:00:00Z"},true),true);
 assert.equal(s.admission[0].prices[0],"Voksen fra 16 år 80 kr.");
 assert.ok(s.admission[0].prices.includes("Weekend/ferie: voksen 70 kr., senior eller barn 35 kr."));
 assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:"2027-01-01T01:00:00Z"},true),false);
});
test("Slotssøbadet tariff ignores only separate event list, retaining price and visit conditions",()=>{
 const html='<head><title>Priser - Slotssøbadet - Akturum</title><link rel="canonical" href="'+slotsoebadetPriceUrl+'"></head>'+
 '<article class="main_article"><div class="subpage_hero"><h1>Priser</h1></div>'+
 '<div class="subpage_article_first">Voksne Voksen 15+ 80 kr.</div><div class="subpage_article_second">12 – turskort 800 kr.</div>'+
 '<div class="subpage_article_first">Saunagus og infrarød 30 kr.</div><div class="subpage_article_second">Ledsagerordning i svømmehallen</div>'+
 '<div class="events"><h2>Aktuelle events</h2>First old event</div></article>';
 const a=slotsoebadetTariffFingerprint(html).digest;
 assert.equal(slotsoebadetTariffFingerprint(html.replace("First old event","Second new event")).digest,a);
 assert.notEqual(slotsoebadetTariffFingerprint(html.replace("80 kr.","87 kr.")).digest,a);
 assert.throws(()=>slotsoebadetTariffFingerprint(html.replace('class="subpage_article_first"','class="subpage_article_first" hidden')));
 const id="dk-slotsoebadet",r=nordicTicketReviews.get(id)[0],s={id,admission:[structuredClone(r.previous)]};
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T12:12:00Z"},true),true);
 assert.ok(s.admission[0].prices.some(x=>x.includes("folkepensionist")));
 assert.match(s.admission[0].terms[1],/gyldigt ledsagerkort og ID/);
});
