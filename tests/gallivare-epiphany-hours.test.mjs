import assert from "node:assert/strict";
import test from "node:test";
import { collectGallivareEpiphany, gallivareEpiphanyHours } from "../scripts/gallivare-holiday-hours.mjs";

const route = "/arkiv/evenemang/2026/2026-12-23-jul-och-nyarsoppet-pa-sjoparksbadet";
const html = '<link rel="canonical" href="' + route + '"><main><h1>Jul och nyårsöppet på Sjöparksbadet</h1>'
  + "<p>Datum 23 dec 2026 ‐ till 6 jan 2027</p><p>Hellebergsvägen 2</p>"
  + "<ul><li>Nyårsdagen 1/1 11.00-15.00</li><li>Trettondagsafton 6/1 10.00-17.00</li></ul></main>";
const pool = () => ({ hours: [{ label: "Bad", kind: "swim" }], exceptions: [], sources: {} });
const trySource = async (_, execute) => { try { return await execute(); } catch { return undefined; } };
const fetchOfficial = async url => { assert.equal(url, "https://gallivare.se" + route); return html; };
const offline = async () => { throw new Error("offline"); };

test("Sjöparksbadet uses the dated municipal event rather than guessing its main page typo", async () => {
  assert.deepEqual(gallivareEpiphanyHours(html), [{ start: 600, end: 1020 }]);
  assert.throws(() => gallivareEpiphanyHours(html.replace("6/1 10.00", "6/11 10.00")), /Missing exact/u);
  assert.throws(() => gallivareEpiphanyHours(html.replace("6 jan 2027", "6 jan 2026")), /Unrecognized/u);
  const actual = pool();
  await collectGallivareEpiphany(actual, undefined, "2026-12-13", "2026-12-13T12:31:00Z", fetchOfficial, trySource);
  assert.deepEqual(actual.exceptions, [{ from: "2027-01-06", to: "2027-01-06", label: "Bad", kind: "swim",
    intervals: [{ start: 600, end: 1020 }] }]);
  const again = pool();
  await collectGallivareEpiphany(again, actual, "2026-12-14", "2026-12-14T12:31:00Z", offline, trySource);
  assert.deepEqual(again.exceptions, actual.exceptions);
  assert.deepEqual(again.sources.status, actual.sources.status);
  const future = pool();
  await collectGallivareEpiphany(future, actual, "2027-12-13", "2027-12-13T12:31:00Z", fetchOfficial, trySource);
  assert.equal(future.exceptions.length, 0);
});
