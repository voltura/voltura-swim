import assert from "node:assert/strict";
import test from "node:test";
import { hoffellAndSolgardarForRefresh } from "../scripts/hoffell-solgardar-pool-hours.mjs";

const [hoffell, solgardar] = hoffellAndSolgardarForRefresh();
const proof = ({ url }, checkedAt = "2026-12-11T12:00:00Z") => ({ url, checkedAt });

test("Hoffellsböð rolls the published closed months forward without inferring an admission window", () => {
  const html = `<h2>OPENINGS</h2><p>May–September: 10:00–21:00<br>
    October–November and February–April: 12:00–21:00<br>
    Last booking at 19:00 every day<br>The baths are closed in January and December.</p>`;
  const result = hoffell.parse(html, proof(hoffell));
  assert.deepEqual(result.exceptions.slice(0, 2), [
    { from: "2026-12-01", to: "2026-12-31", kind: "swim", intervals: [] },
    { from: "2027-01-01", to: "2027-01-31", kind: "swim", intervals: [] },
  ]);
  assert.equal(result.hours[0].validFrom, "2027-02-01");
  assert.deepEqual(result.hours[0].week[0], [{ start: 720, end: 1260 }]);
  assert.ok(result.hours[1].week.every(day => day === null));
  assert.throws(() => hoffell.parse(html.replace("19:00", "20:00"), proof(hoffell)), /Missing captured/);
});

test("Barðslaug's published weekly hours stop at the validated contract boundary", () => {
  const html = `<p>Winter opening, 24 August – 31. May</p>
    <p>Mondays: Closed</p><p>Tuesdays: 17:00 – 19:00</p><p>Wednesdays and Thursdays: Closed</p>
    <p>Fridays: 19:30 – 22:00</p><p>Saturdays: 13:00 – 17:00</p><p>Sundays: Closed</p>`;
  const minutes = "<main>Þann 4. júní 2024 undirrituðu Sótahnjúkur ehf. og sveitarfélagið Skagafjörður samning um rekstur sundlaugarinnar að Sólgörðum í kjölfar útboðs. Sá samningur gildir til 31. desember 2026</main>";
  const result = solgardar.parse(html, proof(solgardar), solgardar.slug, minutes);
  assert.deepEqual(result.hours[0].week[4], [{ start: 1170, end: 1320 }]);
  assert.ok(result.hours.every(group => group.validTo === "2026-12-31"));
  assert.ok(result.exceptions.every(day => day.unconfirmed && day.from <= "2026-12-31"));
  assert.throws(() => solgardar.parse(html, proof(solgardar, "2027-01-01T10:00:00Z"), solgardar.slug, minutes), /contract ended/);
  assert.throws(() => solgardar.parse(html, proof(solgardar), solgardar.slug, "<main></main>"), /contract end date/);
});
