import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { extractText } from "unpdf";
import seed from "../public/pilots/is/catalog.v1.json" with { type: "json" };
import { icelandRenewableTickets } from "../scripts/iceland-renewable-tickets.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";

const id = "is-sundlaugin-i-vogum";
const january = "2027-01-01T00:00:00Z";
const site = () => structuredClone(seed.facilities.find(f => f.id === id));
const rule = icelandRenewableTickets.find(r => r.sectionId === id && r.from === january);
const page = (facility, at = january) => nordicReviewedArticles("is", facility, at, true)
  .find(p => p.rules.includes(rule));

test("Vogar's adopted 2027 admission is live-only and retains distinct age bands and rentals", () => {
  const facility = site(), [section] = facility.sections, original = structuredClone(section);
  assert.ok(rule);
  assert.equal(page(facility, "2026-12-31T23:59:59Z"), undefined);
  assert.equal(page(facility, "2027-12-31T00:00:00Z"), undefined);
  const p = page(facility);
  assert.equal(p.rules[0].pdfPage, 4);
  assert.equal(recordNordicTicket(section, rule, { url: rule.url, checkedAt: january }), false);
  assert.deepEqual(section, original);
  assert.throws(() => applyNordicReviewedArticle(p, section, Buffer.from("%PDF-changed"), january), /changed/);
  assert.deepEqual(section, original);
  assert.equal(recordNordicTicket(section, rule, { url: rule.url, checkedAt: january }, true), true);
  assert.deepEqual(section.admission, [{ url: rule.url, checkedAt: january, ...rule.offer }]);
  assert.deepEqual(section.admission[0].prices, ["18–66 ára 1.000 ISK","0–17 ára frítt","67 ára og eldri frítt",
    "10 skipta kort fullorðinna 6.050 ISK","30 skipta kort fullorðinna 14.350 ISK","Árskort fullorðinna 20.900 ISK"]);
  assert.match(section.admission[0].terms[0], /700 ISK.*440 ISK/);
  section.admission[0].prices = ["Independent review"];
  const independent = structuredClone(section);
  assert.equal(recordNordicTicket(section, rule, { url: rule.url, checkedAt: january }, true), false);
  assert.deepEqual(section, independent);
  section.website += "?other";
  assert.equal(page(facility), undefined);
});

test("Vogar live council attachment retains the reviewed rates", { skip: process.env.LIVE_VOGAR_2027 !== "1" }, async () => {
  const facility = site(), [section] = facility.sections, p = page(facility);
  const data = await p.readDocument(p.url, fetch);
  assert.equal(createHash("sha256").update(data).digest("hex"), rule.digest);
  const { text } = await extractText(data.slice(), { mergePages: false });
  const extracted = text[3].replace(/\s+/gu," ").replace(/\.{3,}/gu," ");
  assert.match(extracted, /Eitt skipti barna \(0-17 ára\)\s+Gjaldfrjálst Gjaldfrjálst/u);
  assert.match(extracted, /Eitt skipti eldra fólks \(67 ára og eldri\)\s+Gjaldfrjálst Gjaldfrjálst/u);
  assert.match(extracted, /Eitt skipti fullorðinna \(18–66 ára\)\s+1\.000 1\.000/u);
  assert.match(extracted, /10 skipta kort fyrir fullorðna\s+5\.900 6\.050/u);
  assert.match(extracted, /30 skipta kort fyrir fullorðna\s+14\.000 14\.350/u);
  assert.match(extracted, /Árskort fyrir fullorðna\s+20\.400 20\.900/u);
  assert.match(extracted, /Handklæði, börn\s+430 440/u);
  applyNordicReviewedArticle(p, section, data, january);
  assert.deepEqual(section.admission, [{ url: rule.url, checkedAt: january, ...rule.offer }]);
});
