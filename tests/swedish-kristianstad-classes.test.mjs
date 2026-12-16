import test from "node:test";
import assert from "node:assert/strict";
import { kristianstadPrivateSwimCollector, kristianstadPrivateSwimPoolIds } from "../scripts/swedish-kristianstad-classes.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const uk = "https://ksls.web.sportadmin.se/start/?ID=432782";
const page = `<head><title>Kristianstads SLS — Kurser</title><link rel="canonical" href="${uk}"></head>
<p><strong>P r i v a t u n d e r v i s n i n g</strong></p>
<p>Privatundervisningen erbjuds året runt på Badriket och under utomhussäsongen på de utomhusbad som är öppna.
Utomhusbassängerna är belägna i Arkelstorp, Degeberga, Huaröd, Kristianstad (Gamlegården), Tollarp, Torsebro, Vä och Åhus.</p>`;
const ids = ["arkelstorpsbadet", "forsakarsbadet", "huarodsbadet", "tollarpsbadet", "torsebrobadet", "vabadet", "kantarellbadet"];
const stamp = "2026-12-16T14:00:00Z";
const safe = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };
const section = (id, environment = "outdoor") => ({ id, environment, amenities: {}, hours: [] });

test("one Kristianstads SLS fetch verifies seven named seasonal classes, not venue hours", async () => {
  let fetches = 0;
  const targets = ids.map(id => section(id));
  const excluded = [section("gamlegardsbadet"), section("badriket","indoor"), section(ids[0],"indoor")];
  const check = kristianstadPrivateSwimCollector(async url => {
    assert.equal(url, "https://www.ksls.se/start/?ID=432782");
    fetches++;
    return page;
  }, safe, stamp);
  await Promise.all([...targets, ...excluded].map(target => check(target)));
  assert.equal(fetches, 1);
  for (const target of targets) {
    assert.deepEqual(target.amenities.classes, { available: true, source: { url: uk, checkedAt: stamp } });
    assert.deepEqual(target.hours, []);
  }
  assert.ok(excluded.every(target => target.amenities.classes === undefined));
  assert.equal(kristianstadPrivateSwimPoolIds(page.replace("utomhussäsongen", "inomhussäsongen")), undefined);
  assert.equal(kristianstadPrivateSwimPoolIds(page.replace(", Huaröd", "")).has("huarodsbadet"), false);
  const next = section(ids[0]);
  const failed = kristianstadPrivateSwimCollector(async () => { throw Error("offline"); }, safe, "2026-12-17T14:00:00Z");
  await failed(next, targets[0]);
  assert.deepEqual(next.amenities, targets[0].amenities);

  const omitted = section("huarodsbadet");
  const refreshed = section("vabadet");
  const otherSource = { available: true, source: { url: "https://example.se/courses", checkedAt: stamp } };
  const existing = section("tollarpsbadet");
  existing.amenities.classes = otherSource;
  const newer = "2026-12-17T14:00:00Z";
  const partial = kristianstadPrivateSwimCollector(async () => page.replace(", Huaröd", ""), safe, newer);
  await Promise.all([partial(omitted, targets[2]), partial(refreshed, targets[5]), partial(existing, targets[3])]);
  assert.deepEqual(omitted.amenities.classes, targets[2].amenities.classes);
  assert.deepEqual(refreshed.amenities.classes, { available: true, source: { url: uk, checkedAt: newer } });
  assert.deepEqual(existing.amenities.classes, otherSource);
});

test("Himlabadet Utebad uses its joint single-visit tariff, excluding adventure pool prices", async () => {
  const id = "himlabadet-utebad";
  const html = `<main><article id="motionsimamputebad"><h2>Motionsim &amp; Utebad</h2><table>
    <tr><th>Entrétyp</th><th>Vuxen</th><th>3-17 år</th><th>Pensionär &amp; student</th></tr>
    <tr><th>Engångsentré</th><td>65 kr</td><td>35 kr</td><td>40 kr</td></tr></table></article>
    <article id="aventyrsbadet"><h2>Äventyrsbad</h2><p>Vuxen: 240 kr</p></article></main>`;
  const f = [{ id, sections: [{ id, admission: [] }] }];
  const run = (body, previous = new Map(), checkedAt = stamp) => refreshAdmission(f, rules, previous,
    async () => body, safe, checkedAt, "2026-12-16");
  await run(html);
  const first = structuredClone(f[0].sections[0]);
  assert.deepEqual(first.admission[0].prices, [
    "Engångsentré (Vuxen) – 65 kr", "Engångsentré (3-17 år) – 35 kr", "Engångsentré (Pensionär & student) – 40 kr",
  ]);
  await run(html.replace("motionsimamputebad", "unrelated"), new Map([[id, first]]), "2026-12-17T14:00:00Z");
  assert.deepEqual(f[0].sections[0].admission, first.admission);
});
