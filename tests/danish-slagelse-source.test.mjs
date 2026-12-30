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

test("the two named halls have distinct dated Christmas holiday schedules, not regular hours", async () => {
  const { slagelseHolidayRoute, slagelseHolidayUrl, parseSlagelseHoliday } = await import("../scripts/danish-slagelse-source.mjs");
  const { hoursFor } = await import("../src/availability.ts");
  const holiday = readFileSync(new URL("./fixtures/slagelse-holidays-2026-12-30.html", import.meta.url), "utf8");
  const snapshot = { ...seed, facilities: structuredClone(selected), cardThumbnails: undefined };
  let reads = 0;
  const run = (data, input, now) => refreshNordicCatalogue(data, { now, report: () => {},
    download: async address => {
      if (address === slagelseHolidayUrl) { reads++; return input; }
      if (address === slagelsePricesUrl) return html;
      throw Error("unrelated source");
    }, fetchImpl: async address => {
      if (address !== slagelseHolidayUrl) throw Error("fixture only");
      reads++; return Object.defineProperty(new Response(input, {headers:{"content-type":"text/html"}}), "url", {value:address});
    } });
  // Real catalogue runs route the dated parser; no generic weekly schedule.
  const result = await run(snapshot, holiday, time);
  assert.ok(reads > 0);
  for (const f of result.facilities) {
    const s = f.sections[0], group = s.hours[0];
    assert.equal(s.sources.hours.url, slagelseHolidayUrl);
    assert.deepEqual(group.week, Array(7).fill(null));
    assert.deepEqual(hoursFor(s, group, "2026-12-25", "dk"), f.id.includes("slagelse") ? [{start:540,end:780}] : []);
    assert.deepEqual(hoursFor(s, group, "2026-12-31", "dk"), []);
    assert.deepEqual(hoursFor(s, group, "2027-01-02", "dk"), [{start:420,end:930}]);
    assert.equal(hoursFor(s, group, "2027-01-04", "dk"), null);
    assert.equal(slagelseHolidayRoute(f, new Date("2027-01-03T23:00:00Z")), undefined);
    const unrelated = structuredClone(f);
    unrelated.sections[0].exceptions.push({from:"2027-01-02",to:"2027-01-02",kind:"swim",intervals:[]});
    assert.equal(slagelseHolidayRoute(unrelated, time), undefined);
  }
  const later = new Date("2026-12-31T12:25:00Z");
  for (const changed of [holiday.replace("07.00–15.30", "08.00–15.30"),
    holiday.replace("<table", "<table hidden"), "", holiday.replace("Korsør</p>", "Slagelse</p>")]) {
    const failed = await run(result, changed, later);
    for (let i=0;i<2;i++) {
      const expected = result.facilities[i].sections[0], actual = failed.facilities[i].sections[0];
      assert.deepEqual(actual.hours, expected.hours);
      assert.deepEqual(actual.exceptions, expected.exceptions);
      assert.deepEqual(actual.sources.hours, expected.sources.hours);
    }
  }
  assert.throws(() => parseSlagelseHoliday(holiday, {url:slagelseHolidayUrl,checkedAt:"2027-01-04T00:00:00Z"}, selected[0].id));
});
