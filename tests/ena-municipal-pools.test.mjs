import test from "node:test";
import assert from "node:assert/strict";
import { collectEnaMunicipalPools, enaMunicipalPools, enaMunicipalPoolsUrl } from "../scripts/ena-municipal-pools.mjs";

const stamp = "2026-12-13T12:00:00Z";
const html = '<link rel="canonical" href="' + enaMunicipalPoolsUrl + '"><main><h1>Simhallen – Enåbadet</h1>'
  + '<h3 id="h-Vattentemperatur">Vattentemperatur</h3><ul>'
  + '<li>Simhallens stora pool och barnpoolen är 28 grader.</li>'
  + '<li>På torsdagar under hösten och vintern är temperaturen 34 grader i dessa pooler.</li>'
  + '<li>Jacuzzin är 38 grader.</li></ul></main>';
const once = async (url, fn) => { assert.equal(url, enaMunicipalPoolsUrl); try { return await fn(); } catch { return undefined; } };
const sample = () => ({ pools: [{ name: "Stora bassängen", kind: "lap", length: 25 }, { name: "Barnpool", kind: "leisure" }],
  visit: { notes: ["Torsdagar september–april: minst 34 °C i stora poolen och barnpoolen."], links: [] } });
test("Enåbadet records a normal temperature separately from Thursday warmth and Jacuzzi", async () => {
  const section = sample();
  await collectEnaMunicipalPools(section, undefined, stamp, async () => html, once);
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.temperature, pool.temperatureApproximate]), [
    ["Stora bassängen", undefined, 28], ["Barnpool", undefined, 28], ["Jacuzzi", [38, 38], undefined],
  ]);
  assert.equal(section.visit.notes[0], sample().visit.notes[0]);
  assert.deepEqual(section.pools[2].temperatureSource, { url: enaMunicipalPoolsUrl, checkedAt: stamp });
  assert.throws(() => enaMunicipalPools(html.replace("Simhallen – Enåbadet", "En annan simhall")), /Unrecognized/u);
});

test("Enåbadet retains exact-source evidence without restamping and leaves separately verified temperatures intact", async () => {
  const previous = sample(), next = sample();
  await collectEnaMunicipalPools(previous, undefined, stamp, async () => html, once);
  next.pools[0].temperature = [27, 27];
  await collectEnaMunicipalPools(next, previous, "2026-12-14T12:00:00Z", async () => { throw Error("offline"); }, once);
  assert.deepEqual(next.pools[0].temperature, [27, 27]);
  assert.deepEqual(next.pools.slice(1), previous.pools.slice(1));
  assert.deepEqual(enaMunicipalPools(html.replace("</ul>", "<li>Simhallens stora pool och barnpoolen är 32 grader.</li></ul>")), {
    main: undefined, jacuzzi: 38,
  });
});
