import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { ronnebyPoolDetails } from "../scripts/registered-pool-details.mjs";

test("Ronneby's two basin profiles only use the named municipal section", () => {
  const html = "<main><h2>Kallinge simhall</h2><p>Simhallen har en 16 meters bassäng och bastu.</p>"
    + "<h2>Ronneby simhall</h2><p>Simhallen har en 25 meters bassäng och bastu.</p>"
    + "<p>I Ronneby simhall erbjuds virtuell vattenträning med Hydrohex.</p>"
    + "<h3>Tillgänglighet</h3><p>I Ronneby simhall finns en stollift som hjälpmedel för att underlätta badet.</p>"
    + "<h2>Kontakt</h2><p>Kommunens reception</p></main>";
  const profile = (name, source = html) => ronnebyPoolDetails(load(source), "", { name });
  assert.deepEqual(profile("Kallinge simhall").amenities, ["sauna"]);
  const pool = profile("Ronneby simhall");
  assert.equal(pool.pools[0].length, 25);
  assert.deepEqual(pool.amenities, ["sauna", "accessible"]);
  assert.deepEqual(profile("Ronneby simhall", html.replace("en 25 meters bassäng och bastu", "nya omklädningsrum")).pools, []);
});
