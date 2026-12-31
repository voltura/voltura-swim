import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";

const id = "fi-kemijarven-uimahalli-poukama";
const url = "https://kemijarvi.fi/en/leisure-and-tourism/kemijarvi-sports-services/spa-swimming-pool-poukama/";
const fixture = readFileSync(new URL("./fixtures/fi-poukama-2026-12-31/english.projected.html", import.meta.url), "utf8");
const at = "2026-12-31T09:50:00.000Z";
function prior() {
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const f = structuredClone(seed.facilities.find(f => f.id === id));
  // The live collector snapshot retains this LIPAS identity as the record key.
  f.sections[0].website = "https://api.lipas.fi/v1/sports-places/505874";
  return f;
}
test("Poukama's exact official five-lane fitness pool proof leaves other evidence unchanged", () => {
  const f = prior(), s = f.sections[0];
  const original = structuredClone(s);
  const page = finnishVisitorPages("fi", f, at, true).find(p => p.url === url);
  assert.ok(page);
  assert.equal(nordicPageFingerprint(fixture, url).digest, page.entry.digest);
  assert.match(fixture,/The five-lane fitness pool provides a good setting/);
  applyFinnishVisitorPage(page, s, fixture, at);
  original.pools[0].lanes=5;
  original.pools[0].lanesSource={ url, checkedAt: at };
  assert.deepEqual(s, original);
  const after = structuredClone(s);
  assert.throws(() => applyFinnishVisitorPage(page, s, fixture.replace("five-lane", "six-lane"), at), /changed/);
  assert.deepEqual(s, after);
  s.pools[0].lanes = 6;
  s.pools[0].lanesSource = {url:"https://example.org/pool",checkedAt:at};
  const newer=structuredClone(s);
  applyFinnishVisitorPage(page,s,fixture,at);
  assert.deepEqual(s,newer);
  assert.equal(finnishVisitorPages("fi",{...f,sections:[{...s,address:"Wrong pool"}]},at,true).some(p=>p.url===url),false);
});
