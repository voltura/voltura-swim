import test from "node:test";
import assert from "node:assert/strict";
import { municipalRefreshPools } from "../scripts/fi-municipal-refresh.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };

const now = new Date("2026-12-11T19:00:00Z");
const [ala, haapa] = municipalRefreshPools;
const parse = (pool, html, stamp = now.toISOString()) => pool.parse(html, { url: pool.url, checkedAt: stamp }, pool.id);
const alaHtml = `<title>Uimahalli - Alajärven kaupunki</title><link rel="canonical" href="${ala.url}">
<main><h2>Aukioloajat (huomioi poikkeukset)</h2>
<p>Ma – Ke 8.00 – 20.30<br>To 06.00 – 20.30<br>Pe 12.00 – 20.30<br>La – Su 12.00-18.00</p>
<p>Lipunmyynti, kahvio ja allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.</p>
<a>Varauskalenteri</a>
<p>Uimahalli on suljettu:<br>KE-LA 23.-26.12 JOULU (ti 22.12. avoinna normaalisti)
PE 1.1.2027 UUSI VUOSI (to 31.12.2026 avoinna normaalisti)
KE 6.1.2027 LOPPIAINEN (ti 5.1. suljemme 18.00)
PE-MA 26.-29.3. PÄÄSIÄINEN (to 25.3. suljemme 18.00)
LA 1.5. VAPPU (pe 30.4. suljemme 18.00)
TO 6.5 HELATORSTAI (ke 5.5. suljemme 18.00)</p>
<p>Arki- tai juhlapyhää edeltävänä päivänä uimahalli suljetaan klo 18.00 ellei toisin mainita.
Uimahalli suljettu sunnuntaisin 1.4.-30.9.</p></main>`;
const haapaHtml = `<title>Aukioloajat | Haapajärven kaupunki</title><link rel="canonical" href="http://haapajarvi.fi/aukioloajat">
<main><p>Ma: Suljettu<br>Ti - pe: 14-21<br>+ aamu-uinti tiistaisin klo 6-8.30 (allas-aika 6-8)
<br>La: 10-16<br>Su: Suljettu</p>
<p>Uimahalli on suljettuna viikon 52, to 31.12., pe 1.1. ja ke 6.1. Muuten voimassa normaalit aukioloajat.
Aamu-uinnit ovat tauolla viikot 22.12., 29.12. ja 5.1., ja jatkuvat jälleen ti 12.1.</p>
<p>Allasaika päättyy puolta tuntia ennen uimahallin sulkeutumista.<br>Lipunmyynti päättyy tuntia ennen uimahallin sulkeutumista.
Aamu-uinnin aikana ei lipunmyyntiä. Aamu-uinti toimii ainoastaan henkilökohtaisilla sarjalippurannekkeilla.</p></main>`;

test("Alajärvi reads changing clocks, pool exit, summer Sundays and holiday caps", () => {
  const { hours, exceptions } = parse(ala, alaHtml.replace("06.00", "07.00"));
  assert.deepEqual(hours[0].week[3], [{ start: 420, end: 1200 }]);
  assert.deepEqual(hours[0].week[6], [{ start: 720, end: 1050 }]);
  assert.deepEqual(hours[1].week[6], []);
  assert.equal(exceptions.find(e => e.from === "2027-01-05").cap, 1050);
  assert.equal(exceptions.find(e => e.from === "2026-12-23").to, "2026-12-26");
  assert.deepEqual(parse(ala, alaHtml.replace("Varauskalenteri",
    '<img src="/new-icon.png" alt="Facebook-logo" width="48" height="48">Kalenteri')), parse(ala, alaHtml));
  assert.throws(() => parse(ala, alaHtml.replace("Varauskalenteri", '<img src="/holiday.png">')), /image/);
  assert.throws(() => parse(ala, alaHtml.replace("23.-26.", "23.-27.")), /holiday/);
  assert.throws(() => parse(ala, alaHtml.replace("<main>", "<main hidden>")), /layout/);
});

test("Haapajärvi separates pool exit and ticket sales, excluding restricted Tuesday mornings", () => {
  const { hours, exceptions } = parse(haapa, haapaHtml);
  assert.deepEqual(hours[0].week[1], [{ start: 840, end: 1230 }]);
  assert.deepEqual(hours[1].week[1], [{ start: 840, end: 1200 }]);
  assert.deepEqual(exceptions[0], { from: "2026-12-21", to: "2026-12-27", intervals: [] });
  assert.throws(() => parse(haapa, haapaHtml, "2027-01-31T22:00:00Z"), /edition/);
  assert.throws(() => parse(haapa, alaHtml), /Wrong/);
  assert.throws(() => parse(haapa, haapaHtml.replace("<main>", "<main><p>Uimahalli kiinni</p>")), /Competing/);
});

test("Finnish recurring routes retain previous proof for a changed page or competing exception", async () => {
  const snapshot = structuredClone(seed);
  snapshot.facilities = [ala,haapa].map(pool => snapshot.facilities.find(f => f.id === pool.id));
  const refresh = (html, input = snapshot, time = now) => refreshNordicCatalogue(input, { now: time, report: () => {},
    // Filter pages use download, not fetchImpl: serve the same fixtures.
    download: async url => String(url) === ala.url ? html : haapaHtml,
    fetchImpl: async url => new Response(String(url) === ala.url ? html : haapaHtml, { headers: { "content-type": "text/html" } }) });
  const fresh = await refresh(alaHtml);
  for (const f of fresh.facilities) assert.equal(f.sections[0].sources.hours.checkedAt, now.toISOString());
  const next = new Date(now.getTime() + 1800000);
  const repeated = await refresh(alaHtml, fresh, next);
  for (const [i,f] of repeated.facilities.entries()) {
    assert.equal(f.sections[0].sources.hours.checkedAt, next.toISOString());
    assert.deepEqual(f.sections[0].exceptions, fresh.facilities[i].sections[0].exceptions);
    assert.deepEqual(f.sections[0].hours.map(g => g.week), fresh.facilities[i].sections[0].hours.map(g => g.week));
  }
  const previous = snapshot.facilities[0];
  assert.deepEqual((await refresh(alaHtml.replace("puoli tuntia","tunti"))).facilities[0], previous);
  previous.sections[0].exceptions.push({from:"2026-12-17",to:"2026-12-17",intervals:[]});
  assert.deepEqual((await refresh(alaHtml)).facilities[0], previous);
});
