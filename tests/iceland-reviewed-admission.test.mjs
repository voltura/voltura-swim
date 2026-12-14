import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyIcelandTariff, icelandTariff, icelandTariffDigest } from "../scripts/iceland-reviewed-admission.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const now = new Date("2026-12-13T00:00:00Z");
const seed = JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json", import.meta.url)));
const ids = ["is-fjorubodin", "is-hraunborgir", "is-hraunsnef-natturubod", "is-hrunalaug", "is-secret-lagoon"];
const sample = { ...seed, cardThumbnails: undefined, facilities: seed.facilities.filter(f => ids.includes(f.id)) };

test("Iceland plans five admission checks without downloading or crossing New Year", async () => {
  const planned = [];
  await refreshNordicCatalogue(seed, { now, plan(id, field, adapter, url, keys, through) {
    if (adapter === "icelandReviewedTariff") planned.push([id, field, url, through]);
  }, download: () => assert.fail("unexpected download") });
  assert.deepEqual(planned, sample.facilities.map(f => [f.id, "admission", f.sections[0].website, "2026-12-30"]));
  assert.equal(planned.length, 5);
  for (const f of sample.facilities) {
    assert.ok(icelandTariff(f, new Date("2026-12-30T23:59:59Z")));
    assert.equal(icelandTariff(f, new Date("2026-12-31T00:00:00Z")), undefined);
    assert.equal(icelandTariff(f, new Date("2026-12-11T00:00:00Z")), undefined);
    assert.equal(icelandTariff({ ...f, municipality: "Other" }, now), undefined);
    const copy = structuredClone(f);
    copy.sections[0].website += "?other";
    assert.equal(icelandTariff(copy, now), undefined);
  }
});

test("Changed or missing Icelandic tariff evidence leaves the prior venue intact", async () => {
  const before = structuredClone(sample);
  const logs = [];
  const result = await refreshNordicCatalogue(sample, { reviewedSeed: sample, now,
    download: async () => "<title>Changed price</title><p>Adult 9999</p>",
    fetchImpl: async () => { throw Error("offline"); }, report: message => logs.push(message) });
  assert.deepEqual(sample, before);
  assert.equal(logs.filter(line => line.includes(" · admission · ")).length, 5);
  for (const f of result.facilities) {
    const s = f.sections[0], old = before.facilities.find(i => i.id === f.id).sections[0];
    assert.deepEqual(s.admission, old.admission);
    assert.deepEqual(s.visit, old.visit);
  }
});

test("Iceland price evidence binds order, identity, audience, visibility and competing text", () => {
  const html = "<title>Baths</title><p>Adult 100</p><p>Child 50</p>";
  for (const changed of [html.replace("Adult", "Member"), html.replace("100", "120"), html.replace("Baths", "Spa"),
    html.replace("<p>", "<p hidden>"), html.replace("<p>", "<p style='display:none'>"),
    html.replace("Adult 100</p><p>Child 50", "Child 50</p><p>Adult 100"), html + "<p>New rates</p>"]) {
    assert.notEqual(icelandTariffDigest(changed), icelandTariffDigest(html));
  }
  assert.throws(() => icelandTariffDigest(html + '<meta http-equiv="refresh" content="0">'));
});

test("Iceland keeps other offers and only retires the exact superseded price note", () => {
  for (const original of sample.facilities) {
    const f = structuredClone(original);
    const s = f.sections[0], notes = s.visit.notes.slice();
    const offer = { url: s.website, title: "Other", checkedAt: now.toISOString(), prices: ["Other"], terms: [] };
    applyIcelandTariff(s, offer);
    assert.equal(icelandTariff(f, new Date(+now + 86400000)), undefined);
    assert.notDeepEqual(s.visit.notes, notes);
    const newer = structuredClone(original.sections[0]);
    newer.sources.visit.checkedAt = now.toISOString();
    applyIcelandTariff(newer, offer);
    assert.deepEqual(newer.visit.notes, notes);
  }
});

test("Iceland native price replay checks the five exact editions, renewal and independent failures",
  { skip: !process.env.ICELAND_PRICE_REPLAY }, async () => {
    const pages = new Map(), diagnostics = [];
    const read = async url => {
      const file = sample.facilities.find(f => f.sections[0].website === url);
      if (!file) throw Error("unrelated page");
      if (!pages.has(url)) {
        const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
        assert.equal(response.status, 200, url);
        pages.set(url, await response.text());
      }
      return pages.get(url);
    };
    const refresh = (input, date, download) => refreshNordicCatalogue(input, {
      now: date, reviewedSeed: sample, download, report: line => diagnostics.push(line),
      fetchImpl: async () => { throw Error("offline"); },
    });
    const first = await refresh(sample, now, read);
    assert.equal(pages.size, 5);
    for (const f of first.facilities) {
      const s = f.sections[0], offer = s.admission?.[0];
      assert.equal(offer?.checkedAt, now.toISOString(), diagnostics.join("\n"));
      assert.equal(offer.prices.length, f.id === "is-hrunalaug" ? 4 : 3);
      assert.equal(icelandTariff(f, new Date(+now + 43200000 - 1)), undefined);
      assert.ok(icelandTariff(f, new Date(+now + 43200000)));
      const original = sample.facilities.find(item => item.id === f.id);
      for (const key of ["photos", "pools", "hours", "booking", "reservationOnly"]) {
        assert.deepEqual(s[key], original.sections[0][key]);
      }
    }
    const later = new Date(+now + 43200000);
    const target = first.facilities[0].sections[0].website;
    const second = await refresh(first, later, async url => (await read(url)) + (url === target ? "<p>New prices</p>" : ""));
    for (const f of second.facilities) {
      const s = f.sections[0];
      assert.equal(s.admission[0].checkedAt, (s.website === target ? now : later).toISOString());
    }
    const failed = await refresh(second, new Date(+later + 43200000), async () => { throw Error("offline"); });
    assert.deepEqual(failed.facilities, second.facilities);
  });
