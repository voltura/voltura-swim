import assert from "node:assert/strict";
import test from "node:test";
import { collectPingvinenAccess } from "../scripts/swedish-pingvinen-access.mjs";

const base = "https://www.medley.se/pingvinen/";
const hours = base + "oppettider/";
const guide = base + "bad/";
const booking = base + "relax/boka-aufguss/";
const heading = "Öppettider på Pingvinen";
const access = "Endast tillgänglig för skolor, simskola, föreningar, bokade aktiviteter och gruppträning.";
const page = (url, title, body) => `<head><link rel="canonical" href="${url}"></head><main><h1>${title}</h1>${body}</main>`;
const entry = `<article><h4>Motionssim</h4><p>Multi 1 lilla<br>Allmänt bad</p><p>Multi 2 stora<br>${access}</p></article>`;
const swim = page(hours, heading, entry);
const info = page(guide, "Bad & upplevelser i Varberg", '<a href="/pingvinen/relax/boka-aufguss/">Aufguss</a>');
const activity = page(booking, "Aufguss på Pingvinen i Varberg",
  "<medley-product-search enable-service-search=true service-search-name=aufguss></medley-product-search>");
const catalogueSection = () => ({
  id: "medley-pingvinen", website: base, hours: [{ kind: "swim", label: "Motionssim", week: [] }],
  booking: [], pools: [{ kind: "lap", name: "50 m" }, { kind: "teaching", name: "Multibassäng 1" },
    { kind: "teaching", name: "Multibassäng 2" }],
});
const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };

test("Pingvinen scopes restrictions to Multi 2 and keeps optional Aufguss separate from swimming", async () => {
  const section = catalogueSection();
  const read = async url => { assert.equal(url, booking); return activity; };
  await collectPingvinenAccess(section, undefined, swim, info, read, trySource);
  assert.deepEqual(section.pools.map(pool => pool.restricted), [undefined, undefined, true]);
  assert.deepEqual(section.hours, catalogueSection().hours);
  assert.deepEqual(section.booking, []);
  assert.equal(section.reservationOnly, undefined);
  assert.deepEqual(section.visit.links.map(link => link.url), [hours, booking]);
  assert.equal(section.visit.notes.length, 2);

  const unrelated = { ...catalogueSection(), id: "medley-sora-simhall" };
  await collectPingvinenAccess(unrelated, undefined, swim, info, read, trySource);
  assert.equal(unrelated.visit, undefined);
  assert.ok(unrelated.pools.every(pool => !pool.restricted));
});

test("Pingvinen rejects ambiguous or hidden access and keeps scoped last-good proof during an outage", async () => {
  const first = catalogueSection();
  await collectPingvinenAccess(first, undefined, swim, info, async () => activity, trySource);
  const hidden = page(hours, heading, entry.replace("<p>Multi 2", "<p hidden>Multi 2"));
  const duplicate = page(hours, heading, entry + entry);
  const wrong = page(hours, "Other venue", entry);
  for (const candidate of [hidden, duplicate, wrong]) {
    const current = catalogueSection();
    const outage = async () => { throw new Error("offline"); };
    await collectPingvinenAccess(current, undefined, candidate, "", outage, trySource);
    assert.deepEqual(current, catalogueSection());
    await collectPingvinenAccess(current, first, candidate, undefined, outage, trySource);
    assert.deepEqual(current, first);
  }
});
