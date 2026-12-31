import assert from "node:assert/strict";
import test from "node:test";
import {herningPricePosters,herningTariffLink,ishoejTariffFingerprint,ishoejPrice} from "../scripts/danish-herning-ishoej-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";

test("Herning 2027 tariff activates at local new year; an adult uses two clips, not one",()=>{
 const id="dk-herning-svoemmehal",[old,next]=nordicTicketReviews.get(id),s={id};
 assert.deepEqual([old.url,next.url],herningPricePosters);
 assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:"2026-12-31T11:58:00Z"},true),true);
 assert.match(s.admission[0].prices[0],/60 kr.*2 adgangsbilletter/);
 assert.equal(recordNordicTicket(s,next,{url:next.url,checkedAt:"2026-12-31T22:59:59Z"},true),false);
 assert.equal(recordNordicTicket(s,next,{url:next.url,checkedAt:"2026-12-31T23:00:00Z"},true),true);
 assert.match(s.admission[0].prices[0],/65 kr.*2 adgangsbilletter/);
 assert.match(s.admission[0].prices[1],/35 kr.*1 adgangsbillet/);
 assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:"2027-01-01T01:00:00Z"},true),false);
 assert.throws(()=>herningTariffLink('<h1>Priser i 2027</h1>',next.url));
});
test("Ishøj scope includes the separate public price block and preserves resident column order",()=>{
 const doc='<head><title>Priser på billetter og månedskort | Ishøj Svømmehal</title><link rel="canonical" href="'+ishoejPrice+'"></head><body>'+
  '<div class="avia_textblock">Her finder du de opdaterede priser. I prisoversigten står priser for Ishøj-borgere først.</div><div class="container av-section-cont-open"><div class="entry-content-wrapper"><h3>Enkelt entré 2026</h3> Ishøj borgere / gæster fra andre kommuner Barn27,- / 45,-</div></div></body>';
 assert.match(ishoejTariffFingerprint(doc).text,/Barn27,- \/ 45,-/);
 assert.throws(()=>ishoejTariffFingerprint(doc.replace("Enkelt entré 2026","Enkelt entré 2027")));
 assert.throws(()=>ishoejTariffFingerprint(doc.replace('class="entry-content-wrapper"','class="entry-content-wrapper" hidden')));
 const id="dk-ishoej-svoemmehal",rule=nordicTicketReviews.get(id)[0],s={id};
 assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:"2026-12-31T11:58:00Z"},true),true);
 assert.ok(s.admission[0].scope.includes("Ishøj-borgere / andre gæster"));
 assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:"2026-12-31T23:00:00Z"},true),false);
});
test("KAI shared city wellness tariff is scoped to KAI reservation-only wellness, not its swim tickets",()=>{
 const id="dk-kai-vandkulturhuset-papiroeen-wellness",rule=nordicTicketReviews.get(id)[0],s={id};
 assert.equal(rule.facilityId,"dk-kai-vandkulturhuset-papiroeen");assert.equal(rule.destination.at(-1),true);
 assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:"2026-12-31T11:58:00Z"},true),true);
 assert.ok(s.admission[0].prices.some(p=>p.includes("148 kr., weekend 204 kr.")));
 assert.match(s.admission[0].terms[0],/Øbro-Hallens Kurbad-billetter kan ikke bruges/);
 assert.equal(recordNordicTicket({id:rule.facilityId},rule,{url:rule.url,checkedAt:"2026-12-31T11:58:00Z"},true),false);
});
