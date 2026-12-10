import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  bolungarvikHoursUrl, bolungarvikVenuesForRefresh, parseBolungarvikPool,
} from "../scripts/bolungarvik-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const source = { url: bolungarvikHoursUrl, checkedAt: "2026-12-10T10:00:00Z" };
const page = `<main id="mainContent"><div class="subpageAbove">
<h1>Musteri vatns og vellíðunar</h1><div class="addressInfo">
<div class="address">Höfðastígur 1, 415 Bolungarvík</div>
<div class="email"><a href="mailto:sundlaug@bolungarvik.is">sundlaug@bolungarvik.is</a></div>
<div class="openingHours"><p>Virkir dagar 06:00-21:00<br>Helgar 10:00-18:00</p></div>
</div></div><p>Virkir dagar 06:00-21:00 Helgar 10:00-18:00</p></main>`;
const I = (start, end) => [{ start, end }];
const parse = (html, at = source) => parseBolungarvikPool(html, at, "bolungarvik");

test("Bolungarvík verifies undated public swim hours after January, without a gym or admission programme", () => {
  for (const [at, through] of [["2026-12-10", "2027-01-24"], ["2027-02-01", "2027-03-18"]]) {
    const { hours } = parse(page, { ...source, checkedAt: at + "T10:00:00Z" });
    assert.deepEqual(hours.map(h => h.kind), ["swim"]);
    assert.equal(hours[0].validFrom, at);
    assert.equal(hours[0].validTo, through);
    assert.deepEqual(hours[0].week, [I(360,1260), I(360,1260), I(360,1260), I(360,1260), I(360,1260), I(600,1080), I(600,1080)]);
  }
  assert.equal(bolungarvikVenuesForRefresh().length, 1);
});

test("Bolungarvík leaves Christmas and Icelandic holidays unconfirmed instead of inventing access or closure", () => {
  const snapshot = (at = source.checkedAt) => ({ ...parse(page, { ...source, checkedAt: at }), holidays: [] });
  const result = snapshot();
  const expected = ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"];
  assert.deepEqual(result.exceptions.map(e => e.from), expected);
  for (const date of expected) assert.equal(hoursFor(result, result.hours[0], date), null);
  const spring = snapshot("2027-03-10T10:00:00Z");
  for (const date of ["2027-03-25","2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-04-22"]) {
    assert.equal(hoursFor(spring, spring.hours[0], date), null);
  }
  assert.deepEqual(hoursFor(spring, spring.hours[0], "2027-04-23"), I(360,1260));
  const june = snapshot("2027-06-02T10:00:00Z");
  assert.equal(hoursFor(june, june.hours[0], "2027-06-17"), null);
  const summer = snapshot("2027-07-14T10:00:00Z");
  assert.equal(hoursFor(summer, summer.hours[0], "2027-08-02"), null);
});

test("Bolungarvík rejects the unchanged out-of-scope hours when the pool card changes", () => {
  assert.throws(() => parse(page.replace("06:00-21:00","06:00-22:00")), /timetable changed/);
  assert.throws(() => parse(page.replace("Musteri vatns og vellíðunar","Íþróttamiðstöðin Árbær")), /identity/);
  assert.throws(() => parse(page.replace("mailto:sundlaug@bolungarvik.is","mailto:other@bolungarvik.is")), /identity/);
  assert.throws(() => parse(page,{ ...source,url:"https://www.bolungarvik.is/opnunartimar" }), /municipal pool source/);
});

test("Bolungarvík collection retains prior hours and check time when the pool card is changed or unavailable", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
  catalogue.facilities = catalogue.facilities.filter(f => f.id === "is-sundlaug-bolungarvikur");
  assert.equal(catalogue.facilities.length, 1);
  const date = new Date(source.checkedAt);
  const good = await refreshNordicCatalogue(catalogue, {
    now: date, fetchImpl: async url => {
      assert.equal(url,bolungarvikHoursUrl);
      return new Response(page,{ headers: { "content-type": "text/html" } });
    },
  });
  assert.equal(good.facilities[0].sections[0].sources.hours.checkedAt,date.toISOString());
  for (const response of [new Response(null,{status:404}),new Response(page.replace("06:00-21:00","06:00-22:00"))]) {
    const failed = await refreshNordicCatalogue(good,{ now:new Date("2026-12-11T10:00:00Z"),report:()=>{},fetchImpl:async()=>response });
    assert.deepEqual(failed,good);
  }
});
