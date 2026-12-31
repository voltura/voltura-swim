import test from "node:test";
import assert from "node:assert/strict";
import {odsherredTariffFingerprint,odsherredTariffUrl} from "../scripts/danish-odsherred-tariff-source.mjs";
import {danishTicketReviews} from "../scripts/danish-ticket-reviews.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";

const panel=(year,amount)=>'<div class="c-accordion-group"><h2>Takster/brugerbetalinger '+year+'</h2><button class="c-accordion-header" id="c'+year+'" aria-controls="p'+year+'">Svømmehaller</button><div class="c-accordion-panel" role="region" id="p'+year+'" style="display:none;"><p>Voksne '+amount+' kr.</p></div></div>';
const document='<title>Takster/brugerbetalinger - Odsherred Kommune</title><link rel="canonical" href="'+odsherredTariffUrl+'"><h1>Takster/brugerbetalinger</h1><main>'+panel(2026,50)+panel(2027,60)+'</main>';
test("Only the unique visible-control 2027 swimming tariff panel is read",()=>{
 const p=odsherredTariffFingerprint(document);
 assert.match(p.text,/2027 Svømmehaller Voksne 60 kr\./);
 assert.doesNotMatch(p.text,/2026|50 kr/);
 assert.equal(p.digest,odsherredTariffFingerprint(document.replace("50 kr","55 kr")).digest);
 assert.notEqual(p.digest,odsherredTariffFingerprint(document.replace("60 kr","65 kr")).digest);
 assert.throws(()=>odsherredTariffFingerprint(document.replace('id="c2027"','disabled id="c2027"')));
 assert.throws(()=>odsherredTariffFingerprint(document.replace("2027</h2>","2028</h2>")));
});

test("Five Danish 2027 tariffs need a fresh match after Danish midnight and retain a corrected ticket",()=>{
 for(const id of ["dk-asnaes-svoemmehal","dk-nykoebing-sjaelland-svoemmehal","dk-vig-svoemmehal","dk-frederikssund-svoemmehal","dk-slangerup-svoemmehal"]){
  const rule=danishTicketReviews.find(r=>r.sectionId===id&&r.from),s={id,admission:[structuredClone(rule.previous)]};
  const early={url:rule.url,checkedAt:"2026-12-31T22:59:59Z"},at={url:rule.url,checkedAt:"2026-12-31T23:00:00Z"};
  assert.equal(recordNordicTicket(s,rule,early,true),false);
  assert.equal(recordNordicTicket(s,rule,at,false),false);
  assert.equal(recordNordicTicket(s,rule,at,true),true);
  assert.deepEqual(s.admission[0].prices,rule.offer.prices);
  s.admission[0].prices=["Different independently reviewed price"];
  const changed=structuredClone(s);
  assert.equal(recordNordicTicket(s,rule,at,true),false);
  assert.deepEqual(s,changed);
 }
});
