import assert from "node:assert/strict";
import test from "node:test";
import { hallstavikHolidayNotices, hallstavikHolidayUrl } from "../scripts/municipal-exceptions.mjs";

const article = `<main><h1>Jullov på Hallstavik badhus</h1>
<span class="topDate">15 december 2026</span>
<h2>Wibitbana</h2><p>22 december–11 januari</p>
<p>Vardagar 13.00–16.00, helger 12.00–15.00</p><p>Ordinarie entré.</p>
<h2>Bad för barn med särskilda behov – onsadg 30 december</h2>
<p>Klockan 09.00–11.00</p><p>Badhuset är reserverat för de som har svårt att komma till oss under allmänhetens tider.</p>
<p>Observera att föranmälan krävs. Begränsat antal platser.</p>
<h2>Sjöjungfrusim – tisdag 5 januari</h2><p>Klockan 12.00–12.30 samt 12.45–13.15</p>
<p>Observera att föranmälan krävs.</p><p>För simkunniga barn, övningarna sker både på grunt samt djupt vatten.</p>
<p>Ordinarie entré.</p></main>`;

test("Hallstavik holiday programme keeps family events separate from public opening hours", () => {
  const events = hallstavikHolidayNotices(article, "2026-12-20");
  assert.deepEqual(events.map(({ from, to }) => [from, to]), [
    ["2026-12-22", "2027-01-11"], ["2026-12-30", "2026-12-30"], ["2027-01-05", "2027-01-05"],
  ]);
  assert.match(events[0].text, /när badhuset är öppet/u);
  assert.match(events[1].text, /09[.]00–11[.]00.*Föranmälan krävs/u);
  assert.match(events[2].text, /12[.]00–12[.]30 och 12[.]45–13[.]15.*Föranmälan krävs/u);
  assert.ok(events.every(e => e.url === hallstavikHolidayUrl && !("intervals" in e)));
  assert.equal(hallstavikHolidayNotices(article, "2027-01-06").length, 1);
  assert.equal(hallstavikHolidayNotices(article, "2027-01-12").length, 0);
});

test("Hallstavik rejects wrong editions, stale times and hidden or cancelled activity copy", () => {
  assert.throws(() => hallstavikHolidayNotices(article.replace("15 december 2026", "15 december 2025"), "2026-12-20"), /edition/u);
  const updated = article.replace("09.00–11.00", "10.00–11.00")
    .replace("<p>Ordinarie entré.</p>", "<p>Aktiviteten är inställd.</p>")
    .replace("<p>För simkunniga barn", "<p hidden>För simkunniga barn");
  assert.deepEqual(hallstavikHolidayNotices(updated, "2026-12-20"), []);
});
