import test from "node:test";
import assert from "node:assert/strict";
import { parseMedley } from "../scripts/medley.mjs";
import { refreshStockholmFacilityAmenities } from "../scripts/stockholm.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import admission from "../data/admission-sources.json" with { type: "json" };

const date = "2026-12-14";
const stamp = date + "T00:26:00Z";
const later = date + "T01:26:00Z";
const tolerate = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };

test("Norskog's exact outdoor gym proof never supplies swimming or indoor gym hours", () => {
  const url = "https://www.medley.se/norskogsbadet/";
  const venue = { id: "norskogsbadet", name: "Norskogsbadet", url, environment: "outdoor" };
  const home = '<link rel="canonical" href="' + url + '"><script type="application/ld+json">{"geo":{"latitude":59.3,"longitude":18.0},"address":{"streetAddress":"Gatan 1"}}</script>';
  const badge = '<li><i class="icon-outdoor-gym"></i><span title="Utomhusgym">Utomhusgym</span></li>';
  const hours = '<link rel="canonical" href="' + url + 'oppettider/"><main><table><tbody><tr><td></td>'
    + "<td>Stängt</td>".repeat(7) + "</tr></tbody></table><h4></h4><p>Norskogsbadet har nu stängt för säsongen. Vi tackar alla som besökt oss och önskar er ett fortsatt bra 2026 så ses vi nästa säsong.</p></main>";
  const render = snippet => parseMedley(venue, home + snippet, hours, "<main></main>", date, stamp).sections[0];
  const checked = render('<div class="header-v2-facility-hero"><ul class="feature-list">' + badge + '</ul></div>');
  const unrelated = render("<footer><ul>" + badge + "</ul></footer>");
  assert.deepEqual(checked.amenities.gym, { available: true, source: { url, checkedAt: stamp } });
  assert.equal(unrelated.amenities.gym.available, null);
  assert.notEqual(checked.visit.notes.indexOf("Utomhusgym finns vid Norskogsbadet."), -1);
  assert.deepEqual(checked.hours, unrelated.hours);
  assert.deepEqual(checked.closure, unrelated.closure);
  assert.ok(!checked.hours.some(group => group.kind === "gym"));
});

test("Husby physical diving proof does not create public jumping hours; only exact last-good on outage", async () => {
  const club = "https://www.polisensimhopp.se/start/?ID=618530";
  const section = () => ({ id: "husbybadet", name: "Husbybadet", environment: "indoor", website: "https://motionera.stockholm/trana-gymma-simma/husbybadet/",
    amenities: { sauna: { available: null } }, visit: { notes: [], links: [] }, notices: [], hours: [], exceptions: [] });
  const doc = '<link rel="canonical" href="https://polisensimhopp.web.sportadmin.se/start/?ID=618530">'
    + '<article class="sa-paragraph"><h2 class="sa-paragraph__title">Prova på simhopp på Husbybadet!</h2><div class="sa-paragraph__body">'
    + '<p>Under hösten 2026 finns vi på plats på Husbybadet.</p><p>Du kan hoppa från kanten, svikten och 3m plattformen!</p></div></article>';
  const source = response => async url => { if (url !== club || response === undefined) throw Error("offline"); return response; };
  const result = section();
  await refreshStockholmFacilityAmenities(result, undefined, source(doc), tolerate, stamp);
  assert.deepEqual(result.amenities.divingTower, { available: true, source: { url: club, checkedAt: stamp } });
  assert.ok(result.visit.notes.some(note => note.includes("Fria hopptider är inte bekräftade")));
  assert.deepEqual(result.hours, []);
  assert.deepEqual(result.exceptions, []);
  const negative = section();
  await refreshStockholmFacilityAmenities(negative, result, source(doc.replaceAll("Husbybadet","Eriksdalsbadet")), tolerate, later);
  assert.equal(negative.amenities.divingTower, undefined);
  const outage = section();
  await refreshStockholmFacilityAmenities(outage, result, source(), tolerate, later);
  assert.deepEqual(outage.amenities.divingTower, result.amenities.divingTower);
});

test("Vattenkompaniet keeps the family package and extra adult fee as two distinct rows", async () => {
  const id = "vattenkompaniet-goteborg";
  const fixture = '<main><div class="et_pb_text_inner"><h3>Pris</h3><p>Alla medföljande betalar entréavgift, även om man inte badar.</p>'
    + '<p>1 vuxen + 1 barn: 190 kr<br>Extra vuxen: 100 kr</p></div></main>';
  const target = { id };
  const facilities = [{ name: id, sections: [target] }];
  await refreshAdmission(facilities, admission, new Map(), async () => fixture, tolerate, stamp, date);
  assert.deepEqual(target.admission[0].prices, ["1 vuxen + 1 barn: 190 kr", "Extra vuxen: 100 kr"]);
  const prior = new Map([[id, structuredClone(target)]]);
  await refreshAdmission(facilities, admission, prior, async () => fixture.replace("Extra vuxen: 100 kr", ""), tolerate, later, date);
  assert.deepEqual(target.admission, prior.get(id).admission);
});
