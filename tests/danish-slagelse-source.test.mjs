import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { slagelsePricePage, applySlagelsePrice, slagelsePricesUrl, withSlagelseFallback } from "../scripts/danish-slagelse-source.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const html = readFileSync(new URL("./fixtures/slagelse-prices-2026-12-30.html", import.meta.url), "utf8");
const time = new Date("2026-12-30T23:25:00Z");
const selected = seed.facilities.filter(f => ["dk-slagelse-svoemmehal", "dk-korsoer-svoemmehal"].includes(f.id));

test("both named Slagelse municipal halls recover current ticket prices from the real public accordion", async () => {
  assert.equal(selected.length, 2);
  const snapshot = { ...seed, facilities: structuredClone(selected), cardThumbnails: undefined };
  let reads = 0;
  const run = (data, input, now) => refreshNordicCatalogue(data, { now, report: () => {},
    download: async address => { if (address === slagelsePricesUrl) { reads++; return input; } throw Error("unrelated source"); },
    fetchImpl: async () => { throw Error("fixture only"); } });
  const result = await run(snapshot, html, time);
  assert.equal(reads, 1);
  for (const f of result.facilities) {
    const s = f.sections[0];
    assert.equal(s.admission[0].prices[0], "Voksen 52 kr.");
    assert.equal(s.admission[0].checkedAt, time.toISOString());
    assert.equal(s.admission[0].url, slagelsePricesUrl);
  }
  const later = new Date("2026-12-31T12:25:00Z");
  const changed = await run(result, html.replace("Voksen enkeltbillet: 52 kr.", "Voksen enkeltbillet: 65 kr."), later);
  for (let i=0;i<2;i++) assert.deepEqual(changed.facilities[i].sections[0].admission, result.facilities[i].sections[0].admission);
  const refreshed = await run(result, html, later);
  for (const f of refreshed.facilities) assert.equal(f.sections[0].admission[0].checkedAt, later.toISOString());
  const f = structuredClone(selected[0]); f.sections[0].address = "Other venue";
  assert.equal(slagelsePricePage("dk", f, time.toISOString(), true), undefined);
  const valid = structuredClone(selected[0]); const s = valid.sections[0];
  const page = slagelsePricePage("dk", valid, time.toISOString(), false);
  assert.throws(() => applySlagelsePrice(page, s, html.replace("aria-controls=", "data-controls="), time.toISOString()));
  assert.deepEqual(s.admission, selected[0].sections[0].admission);
});

test("desktop recovery is exact URL, 403 only, bounded, and shared across repeated reads", async () => {
  let runs=0;
  const request = async address => Object.defineProperty(new Response("blocked", {status:403}),"url",{value:address});
  const read = withSlagelseFallback(request, async (_bin,args) => {
    runs++;
    assert.equal(args.at(-1), slagelsePricesUrl);
    assert.ok(args.includes("--max-filesize"));
    return {stdout:html+"\n200\t0\t"+slagelsePricesUrl+"\ttext/html; charset=utf-8"};
  });
  assert.equal(await (await read(slagelsePricesUrl)).text(), html);
  assert.equal(await (await read(slagelsePricesUrl)).text(), html);
  assert.equal((await read(slagelsePricesUrl+"?elsewhere")).status,403);
  assert.equal(runs,1);
});
