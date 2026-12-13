import test from "node:test";
import assert from "node:assert/strict";
import { collectMunktellScopedFacts } from "../scripts/munktell-scoped-facts.mjs";

const base = "https://www.medley.se/munktellbadet/";
const stamp = "2026-12-13T14:00:00Z";
const page = (path, title, named, text) => `<link rel="canonical" href="${base + path}"><main><h1>${title}</h1>
<div class="content-teaser-content"><h3>${named}</h3><p>${text}</p></div></main>`;
const pages = {
  "relax/": page("relax/", "Relax på Munktellbadet", "Varma källan", "I vår härliga River Relax som sedan leder dig ner i vår 38 grader varma källa."),
  "bad/": page("bad/", "Bad &amp; upplevelser i Eskilstuna", "Barnplask", "Bassängen har med sin sluttande botten ett djup på 0–0,3 meter. Temperaturen i vattnet är 32 grader."),
  "infor-besoket/": page("infor-besoket/", "Inför besöket på Munktellbadet", "Att känna till inför besöket hos oss", "Barn (0-3 år) måste ha godkända badblöjbyxor på sig som slutet tätt vid midja och ben (engångsblöja är inte tillåtet)."),
};
const target = () => ({ pools: [{ name:"Barnplask", kind:"leisure", temperature:[32,32] }, { name:"Bubbelpool", kind:"leisure", temperature:[37,37] }], hours:[], visit:{ notes:[], links:[] } });
const use = async (_, fetch) => { try { return await fetch(); } catch { return undefined; } };

test("Munktell scopes family depth and separately paid warm source to exact named subpages", async () => {
  const section = target();
  await collectMunktellScopedFacts(section, null, async url => pages[url.slice(base.length)], use, stamp);
  assert.deepEqual(section.pools.map(x => [x.name, x.depth, x.temperature, x.restricted]), [
    ["Barnplask", [0,0.3], [32,32], undefined],
    ["Bubbelpool", undefined, [37,37], undefined],
    ["Varma källan i River Relax", undefined, [38,38], true],
  ]);
  assert.equal(section.pools[2].temperatureSource.checkedAt, stamp);
  assert.equal(section.visit.notes.length, 1);
  assert.equal(section.visit.links.length, 3);
  assert.deepEqual(section.hours, []);
});

test("Munktell retains reviewed family evidence on outage but does not publish an unrelated pool", async () => {
  const previous = target(), carried = target(), wrong = target();
  await collectMunktellScopedFacts(previous, null, async url => pages[url.slice(base.length)], use, stamp);
  await collectMunktellScopedFacts(carried, previous, async () => { throw Error("offline"); }, use, "2026-12-14T14:00:00Z");
  assert.deepEqual(carried, previous);
  await collectMunktellScopedFacts(wrong, null, async url => pages[url.slice(base.length)].replace("Varma källan", "Hotellpool"), use, stamp);
  assert.equal(wrong.pools.length, 2);
});
