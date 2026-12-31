import assert from "node:assert/strict";
import { test } from "node:test";
import rules from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { isTransientSourceError, sourceDownloadError } from "../scripts/source-response.mjs";

const day = "2026-12-31", checkedAt = day + "T19:38:00.786Z", later = day + "T20:08:00.781Z";
const id = "hallstaberget-spa", rule = rules[id][0];
const terms = ["Entré till spa Ink. Hyra av handduk & badrock.", "Fredagar: i mån av plats.", "Lördagar: I mån av plats."];
const prior = { url: rule.url, title: rule.title, checkedAt, prices: ["Söndag – Torsdag: 495kr/person"], terms };
const safe = async (_label, run) => { try { return await run(); } catch { return undefined; } };
const http = status => sourceDownloadError(Object.assign(Error("source request failed"), { status }), "same diagnostic");
const timeout = () => sourceDownloadError(new DOMException("request timed out", "TimeoutError"), "same diagnostic");
const reject = error => async () => { throw error; };
const html = amount => '<html><head><title>Hotell Hallstaberget</title></head><body><main><div class="jet-accordion__item"><div class="jet-toggle__label-text">Vad kostar entré till Spa &amp; Relax?</div><div class="jet-toggle__content-inner"><p>Söndag – Torsdag: ' + amount + 'kr/person</p>' + terms.map(t => '<p>' + t + '</p>').join("") + '</div></div></main></body></html>';

async function collect(fetcher, previous = [prior], stamp = later, today = day, source = rule, sectionId = id) {
  const section = { id: sectionId };
  await refreshAdmission([{ name: sectionId, sections: [section] }], { [sectionId]: [source] },
    new Map([[id, { admission: previous }]]), fetcher, safe, stamp, today);
  return section.admission;
}

test("source failure classification preserves old diagnostics and recognizes only structured transient transport", () => {
  for (const status of [408, 429, 500, 502, 503, 504]) assert.ok(isTransientSourceError(http(status)));
  for (const status of [400, 401, 403, 404, 410]) assert.ok(!isTransientSourceError(http(status)));
  assert.ok(isTransientSourceError(timeout()));
  const cause = { code: "UND_ERR_CONNECT_TIMEOUT" };
  const error = sourceDownloadError(new Error("fetch failed", { cause }), "unchanged diagnostic");
  assert.equal(error.message, "unchanged diagnostic");
  assert.equal(error.cause, cause);
  assert.equal(error.name, "Error");
  assert.ok(isTransientSourceError(error));
  for (const untyped of [Error("HTTP 503"), Error("timeout"), Error("Missing verified admission content"),
    sourceDownloadError(new Error("certificate expired", { cause: { code: "CERT_HAS_EXPIRED" } }), "unchanged diagnostic"),
    sourceDownloadError(new DOMException("request aborted", "AbortError"), "unchanged diagnostic"),
    sourceDownloadError(Object.assign(Error("missing", { cause }), { status: 404 }), "same diagnostic")]) {
    assert.equal(isTransientSourceError(untyped), false);
  }
});

test("Hallstaberget retains complete, exact fresh last-good admission on typed outage without restamping", async () => {
  for (const error of [http(503), timeout(), sourceDownloadError(new Error("fetch failed",
    { cause: { code: "ECONNRESET" } }), "same diagnostic")]) {
    assert.deepEqual(await collect(reject(error)), [prior]);
  }
});

test("Hallstaberget actual changed or withdrawn content and permanent failures never retain last-good", async () => {
  const updated = await collect(async () => html(505));
  assert.deepEqual(updated, [{ ...prior, checkedAt: later, prices: ["Söndag – Torsdag: 505kr/person"] }]);
  for (const error of [http(403), http(404), http(410), Error("HTTP 503"), Error("parser failure")]) {
    assert.deepEqual(await collect(reject(error)), [{ ...prior, prices: [], terms: [] }]);
  }
  for (const changed of [html(505).replace("Fredagar: i mån av plats.", "Fredagar: stängt."),
    '<html><head><title>Access denied</title></head><body><p>Temporärt otillgängligt</p></body></html>',
    '<html><head><title>Other hotel</title></head><body><p>500 kr/person</p></body></html>']) {
    assert.deepEqual(await collect(async () => changed), [{ ...prior, prices: [], terms: [] }]);
  }
});

test("typed outage cannot retain incomplete or crossed prior proof, stale stamp, or unreviewed route", async () => {
  const fail = reject(http(503));
  for (const bad of [{...prior, prices: []}, {...prior, prices: ["495 kr", "995 kr"]},
    {...prior, terms: terms.slice(0, 2)}, {...prior, terms: [terms[0], terms[0], terms[2]]},
    {...prior, scope: "Hotel guests"}, {...prior, checkedAt: day + "T20:30:00Z"},
    {...prior, checkedAt: "2026-12-30T20:08:00Z"}, {...prior, checkedAt: "invalid"}]) {
    const result = await collect(fail, [bad]);
    assert.deepEqual(result?.[0]?.prices, []);
  }
  assert.equal(await collect(fail, [{ ...prior, url: "https://example.com/other" }]), undefined);
  assert.deepEqual((await collect(fail, [{ ...prior, title: "Hotel members" }]))[0].prices, []);
  assert.deepEqual((await collect(fail, [prior, prior]))[0].prices, []);
  assert.equal(await collect(fail, [prior], later, day, rule, "another-section"), undefined);
  const { transportLastGood: _removed, ...unreviewed } = rule;
  assert.deepEqual((await collect(fail, [prior], later, day, unreviewed))[0].prices, []);
  assert.deepEqual((await collect(fail, [prior], later, day, { ...rule, requiredPriceRows: 2 }))[0].prices, []);
  // The Swedish 25-hour fall-back day can have >24h old same-date proof.
  const before = "2026-10-24T22:01:00Z", after = "2026-10-25T22:59:00Z";
  assert.deepEqual((await collect(fail, [{ ...prior, checkedAt: before }], after, "2026-10-25"))[0].prices, []);
});

test("explicit period bounds and midnight stay fail closed without current evidence", async () => {
  const fail = reject(http(503));
  const next = "2027-01-01", midnight = "2026-12-31T23:00:00Z";
  assert.deepEqual((await collect(fail, [prior], midnight, next))[0].prices, []);
  assert.deepEqual((await collect(fail, [prior], later, day, { ...rule, validTo: "2026-12-30" }))[0].prices, []);
  assert.deepEqual((await collect(fail, [prior], later, day, { ...rule, validFrom: next }))[0].prices, []);
});

test("Rådahallen may hold only when the exact first operator source fails, not after a real link change or later PDF failure", async () => {
  const [unpriced, pdf] = rules.radahallen, facilityId = "radahallen";
  const old = { title: pdf.title, url: pdf.url, checkedAt,
    prices: ["Barn 0-2 år – Gratis", "Barn 3-6 år – 45 kr", "Barn 7-18 år – 65 kr", "Student – 65 kr",
      "Vuxen – 75 kr", "Pensionär – 65 kr", "FAMILJEBILJETT – 240 kr"], terms: [] };
  assert.ok(pdf.advertisedAt && pdf.pdfTable.count === 7 && !unpriced.transportLastGood);
  async function load(fetcher, stamp = later, today = day) {
    const section = { id: facilityId };
    await refreshAdmission([{name:facilityId,sections:[section]}], { [facilityId]: [pdf] },
      new Map([[facilityId, {admission:[old]}]]), fetcher, safe, stamp, today);
    return section.admission;
  }
  assert.deepEqual(await load(reject(http(503))), [old]);
  assert.equal(await load(async () => '<html><body>Ny taxa på receptionen</body></html>'), undefined);
  const urls = [];
  const laterFailure = await load(async url => {
    urls.push(url);
    if (url === pdf.advertisedAt) return '<html><body><a href="' + pdf.url + '">Aktuell prislista</a></body></html>';
    throw timeout();
  });
  assert.deepEqual(urls, [pdf.advertisedAt, pdf.url]);
  assert.deepEqual(laterFailure, [{ ...old, prices: [], terms: [] }]);
  assert.notDeepEqual(await load(reject(http(503)), "2026-12-31T23:00:00Z", "2027-01-01"), [old]);
});
