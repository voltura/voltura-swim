import assert from "node:assert/strict";
import test from "node:test";
import { osterasRelaxNotices, osterasRelaxPriceNotice } from "../scripts/registered.mjs";

const url = "https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/relax";
const book = '<p><a href="https://hassleholmkommun.actorsmartbook.se/">Boka din plats här</a></p>';
const page = '<link rel="canonical" href="' + url + '"><main><h1>Relaxavdelningen</h1><time datetime="2026-12-15T14:10:22+01:00"></time>' +
  '<h2 id="h-FamiljedagpaRelaxen">Familjedag på Relaxen</h2><p>Datum: 29 december<br>Tider: 11:00–14:00 och 14:00–17:00 (max 3 timmar per besök)</p>' +
  '<p>Åldersgräns: Från 6 år. Du som är 17 år eller yngre behöver vara i sällskap med vuxen (max två barn per vuxen).</p>' + book +
  '<h2 id="h-SaunaReboot">Sauna Reboot</h2><p>Datum: 15 januari<br>Tid: 06:30–09:30, eventet startar 06.45</p>' +
  '<p>Åldersgräns: Från 18 år</p><p>Pris: 250 kr + serviceavgift (Obs! Inga årskort eller klippkort gäller)</p>' +
  '<p>Endast förköp gäller denna morgon!</p>' + book + '</main>';

test("Österåsbadet publishes the two bookable wellness programmes without opening the swimming pools", () => {
  const events = osterasRelaxNotices(page, "2026-12-20");
  assert.deepEqual(events.map(x => x.from), ["2026-12-29", "2027-01-15"]);
  assert.match(events[0].text, /11[.]00–14[.]00 eller 14[.]00–17[.]00.*högst två/u);
  assert.match(events[1].text, /250 kr plus serviceavgift/u);
  assert.ok(events.every(e => !("intervals" in e) && e.from === e.to));
  assert.equal(osterasRelaxNotices(page, "2027-01-01").length, 1);
  assert.equal(osterasRelaxNotices(page, "2027-01-16").length, 0);
  const january=page.replace("2026-12-15T14:10:22+01:00","2027-01-01T09:19:39+01:00");
  assert.deepEqual(osterasRelaxNotices(january,"2027-01-02"),[events[1]]);
  assert.throws(()=>osterasRelaxNotices(january,"2026-12-31"),/edition/u);
  assert.throws(()=>osterasRelaxNotices(january.replace("09:19:39","12:00:00"),"2027-01-02"),/edition/u);
  assert.deepEqual(osterasRelaxNotices(january.replace("250 kr","260 kr"),"2027-01-02"),[]);
});

test("Österåsbadet rejects date, public-access, or booking-link changes independently", () => {
  assert.throws(() => osterasRelaxNotices(page.replace("2026-12-15T", "2025-12-15T"), "2026-12-20"), /edition/u);
  const updated = page.replace("11:00–14:00", "12:00–14:00");
  assert.deepEqual(osterasRelaxNotices(updated, "2026-12-20").map(x => x.from), ["2027-01-15"]);
  const cancelled = page.replace("<p>Endast förköp", "<p>Eventet är inställt.</p><p>Endast förköp");
  assert.deepEqual(osterasRelaxNotices(cancelled, "2026-12-20").map(x => x.from), ["2026-12-29"]);
  assert.deepEqual(osterasRelaxNotices(page.replaceAll("hassleholmkommun.actorsmartbook.se", "example.com"), "2026-12-20"), []);
});

test("Österåsbadet labels the January prices as relaxation and exercise, not general admission", () => {
  const title = "Österåsbadet får nya årskort till relaxen och ändrade priser";
  const url = "https://www.hassleholm.se/alla-nyheter/nyheter/2026-12-17-osterasbadet-far-nya-arskort-till-relaxen-och-andrade-priser";
  const html = '<link rel="canonical" href="'+url+'"><main><h1>'+title+'</h1><time datetime="2026-12-17T12:10:00+01:00"></time>'+
    '<ul><li>Röd avgång på Relaxavdelningen höjs från 140 till 150 kr.</li>'+
    '<li>Vattengympa: Drop-in höjs från 100 till 150 kr per tillfälle. Terminspriset höjs från 800 till 900 kr.</li></ul>'+
    '<p>De nya priserna och avgifterna gäller från och med den 1 januari 2027.</p></main>';
  const changed=osterasRelaxPriceNotice(html,"2026-12-20");
  assert.equal(changed.from,"2027-01-01");
  assert.equal(changed.to,"2027-01-31");
  assert.match(changed.text, /Röd avgång på relaxen 150 kr.*Ordinarie badentréer visas separat/u);
  assert.throws(() => osterasRelaxPriceNotice(html.replace("från 140 till 150","från 140 till 160"),"2026-12-20"), /tariff values/u);
  assert.equal(osterasRelaxPriceNotice(html,"2027-02-01"), undefined);
});

test("Österåsbadet retains exactly the affected event on a partial response, but honours explicit cancellation", () => {
  const prior = osterasRelaxNotices(page, "2026-12-20").map(event => ({ ...event, text: event.text + " Tidigare verifierad." }));
  const partial = page.replace("11:00–14:00", "12:00–14:00");
  const notices = osterasRelaxNotices(partial, "2026-12-20", prior);
  assert.deepEqual(notices[0], prior[0]);
  assert.notDeepEqual(notices[1], prior[1]);
  const cancelled = page.replace("<p>Endast förköp", "<p>Eventet är inställt.</p><p>Endast förköp");
  assert.deepEqual(osterasRelaxNotices(cancelled, "2026-12-20", prior).map(event => event.from), ["2026-12-29"]);
});
