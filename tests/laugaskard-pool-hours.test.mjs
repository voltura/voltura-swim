import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseLaugaskardPool, laugaskardVenuesForRefresh, laugaskardUrl } from "../scripts/laugaskard-pool-hours.mjs";

const source = { url: laugaskardUrl, checkedAt: "2026-12-10T18:45:00Z" };
const operatorPage = await readFile(new URL("./fixtures/laugaskard-winter.html", import.meta.url), "utf8");

test("Laugaskarð: uses the current winter week, not summer or superseded budget attachments", () => {
  const { hours: [winter], exceptions } = parseLaugaskardPool(operatorPage, source, "laugaskard");
  const I = (start, end) => [{ start, end }];
  assert.deepEqual(winter.week, [I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230),
    I(600, 1050), I(600, 1050)]);
  assert.equal(winter.source.url, "https://laugaskard.is/");
  assert.ok(exceptions.every(exception => exception.unconfirmed === true));
});

test("Laugaskarð: a changed or unscoped winter schedule fails closed", () => {
  assert.throws(() => parseLaugaskardPool(operatorPage.replace("6:30 - 20:30", "6:45 - 20:30"), source, "laugaskard"),
    /differs from the reviewed edition/u);
  assert.throws(() => parseLaugaskardPool(operatorPage.replace(/footer/gu, "main"), source, "laugaskard"),
    /footer timetable/u);
  assert.throws(() => parseLaugaskardPool(operatorPage, source, "fontana"), /Unknown/u);
});

test("Laugaskarð: refresh reads the operator HTML directly", () => {
  const [venue] = laugaskardVenuesForRefresh();
  assert.equal(venue.url, laugaskardUrl);
  assert.equal(venue.extraUrl, undefined);
});
