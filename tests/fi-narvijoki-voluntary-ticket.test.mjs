import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {narvijokiVoluntaryTicket as item} from "../scripts/fi-narvijoki-voluntary-ticket.mjs";
import {applyReviewedFinnishTickets, finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T02:29:00Z";
function actual(){
  const facility=structuredClone(seed.facilities.find(f=>f.id===item.section));facility.operator=item.operator;
  const section=facility.sections[0];section.website=item.website;
  section.admission=item.offers.map(row=>({...structuredClone(row),url:item.previousUrl,checkedAt:"2026-12-12T04:02:00.000Z"}));
  return {facility,section,catalogue:{market:"fi",facilities:[facility]}};
}
test("Närvijoki renews only exact ordinary voluntary-contribution offer with old revision disclosed",()=>{
  const {facility,section,catalogue}=actual();
  assert.ok(finnishTicketPages("fi",facility,at,true).some(page=>page.item===item));
  const hours=structuredClone(section.hours), exceptions=structuredClone(section.exceptions);
  assert.equal(applyReviewedFinnishTickets(catalogue,"2027-01-01T02:28:22.983Z"),false);
  assert.equal(applyReviewedFinnishTickets(catalogue,at),true);
  assert.deepEqual(section.admission,[{...item.updated[0],url:item.url,checkedAt:item.checkedAt}]);
  assert.match(section.admission[0].terms.join(" "),/4\/2025/);
  assert.match(section.admission[0].terms.join(" "),/Kesän 2027/);
  assert.deepEqual(section.hours,hours);assert.deepEqual(section.exceptions,exceptions);
  const changed=actual();changed.section.admission[0].prices=["3 €"];
  assert.equal(applyReviewedFinnishTickets(changed.catalogue,at),false);
  const canonical={market:"fi",facilities:[structuredClone(seed.facilities.find(f=>f.id===item.section))]};
  const before=structuredClone(canonical);
  assert.equal(applyReviewedFinnishTickets(canonical,at),false);
  assert.deepEqual(canonical,before);
});
test("Närvijoki rejects unfamiliar tariff document",async()=>{
  await assert.rejects(item.read({url:item.url,html:"<html><title>Hinnasto</title><main>Vapaaehtoinen kannatusmaksu</main></html>",checkedAt:at,ordinaryDownload:true,readPage:assert.fail,canStartSource:()=>true}),/Unexpected Närvijoki/);
});
