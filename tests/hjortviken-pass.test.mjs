import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { fetchHjortvikenPass, parseHjortvikenPass } from "../scripts/hjortviken.mjs";

test("Hjortviken follows the current year pass and keeps booked sessions separate from public hours", async () => {
  const directory = "https://booking.hjortviken.se/extras?category=POOL+CLUB+SESSION";
  const path = "/extras/a0fc6c24-4f71-4486-92db-8fe43f955bc2";
  const detail = '<link rel="canonical" href="https://booking.hjortviken.se' + path + '"><div><h1>DAYSESSION POOL CLUB 2026</h1><br>' +
    'Välj bland inomhus- och utomhuspooler.<br>09:00–11:30<br>Boka din session i förväg, platserna är begränsade.<br>OBS 16-årsgräns gäller i Pool Club.</div>';
  const fetchPage = async url => url === directory ? '<a href="' + path + '"><h2>DAYSESSION POOL CLUB 2026</h2></a>' : detail;
  assert.equal(await fetchHjortvikenPass(directory, "2027-01-01", fetchPage), "");
  const doc = await fetchHjortvikenPass(directory, "2026-12-03", fetchPage);
  const parsed = parseHjortvikenPass(load(doc), {}, {}, "2026-12-03");
  assert.equal(parsed.reservationOnly, true);
  assert.deepEqual(parsed.hours, []);
  assert.match(parsed.visit.notes.join(" "), /09:00–11:30.*16-årsgräns/u);
  assert.equal(parsed.booking[0].url, "https://booking.hjortviken.se" + path);
  assert.equal(parseHjortvikenPass(load(doc.replace("Boka din session i förväg", "Välkommen")), {}, {}, "2026-12-03").reservationOnly, undefined);
});
