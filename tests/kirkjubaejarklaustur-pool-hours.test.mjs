import assert from "node:assert/strict";
import test from "node:test";
import { parseKirkjubaejarklausturPool, kirkjubaejarklausturVenuesForRefresh } from "../scripts/kirkjubaejarklaustur-pool-hours.mjs";

const source = { url: "https://www.klaustur.is/is/stjornsysla/utgafa-og-auglysingar/frettir/vetraropnunartimi-i-ithrottamidstodinni", checkedAt: "2026-12-08T10:00:00Z" };

// Captured operator news text, 30 Oct 2026, fetched 2026-12-08 23:02 UTC.
const pageText = `Vetraropnunartími í íþróttamiðstöðinni
Frá og með mánudeginum 2. nóvember verður opið í íþróttamiðstöðinni
alla daga vikunnar frá kl. 10:00 - 19:00 í sundlaug en til kl. 20:00 í ræktarsalinn.
Klausturvegur 4
880 Kirkjubæjarklaustur
s. 487 4840
Kirkjubæjarklaustur`;

const I = (start, end) => [{ start, end }];

test("Kirkjubæjarklaustur (round 5): week parses every day 10:00–19:00", () => {
  const result = parseKirkjubaejarklausturPool(pageText, source, "kirkjubaejarklaustur");
  assert.deepEqual(result.hours[0].week,
    [I(600, 1140), I(600, 1140), I(600, 1140), I(600, 1140), I(600, 1140), I(600, 1140), I(600, 1140)]);
  assert.equal(result.hours[0].label, "Vetraropnun");
});

test("Kirkjubæjarklaustur (round 5): Sunday is OPEN (round-4 Sunday-closed rule is dead)", () => {
  const { hours } = parseKirkjubaejarklausturPool(pageText, source, "kirkjubaejarklaustur");
  assert.deepEqual(hours[0].week[6], I(600, 1140));
});

test("Kirkjubæjarklaustur (round 5): Christmas 2026 unconfirmed (all six dates)", () => {
  const { exceptions } = parseKirkjubaejarklausturPool(pageText, source, "kirkjubaejarklaustur");
  assert.deepEqual(exceptions.map(e => e.from), [
    "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01",
  ]);
  assert.ok(exceptions.every(e => e.unconfirmed === true));
});

test("Kirkjubæjarklaustur (round 5): throws on a changed opening time", () => {
  const changed = pageText.replace("kl. 10:00 - 19:00", "kl. 11:00 - 19:00");
  assert.throws(() => parseKirkjubaejarklausturPool(changed, source, "kirkjubaejarklaustur"), /Missing captured/);
});

test("Kirkjubæjarklaustur (round 5): throws if the 2 November date guard is missing", () => {
  const changed = pageText.replace("2. nóvember", "2. desember");
  assert.throws(() => parseKirkjubaejarklausturPool(changed, source, "kirkjubaejarklaustur"), /Missing captured/);
});

test("Kirkjubæjarklaustur (round 5): throws on an unknown pool slug", () => {
  assert.throws(() => parseKirkjubaejarklausturPool(pageText, source, "vik"), /Unknown Kirkjubæjarklaustur pool/);
});

test("Kirkjubæjarklaustur (round 5): throws outside the edition window", () => {
  const stale = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseKirkjubaejarklausturPool(pageText, stale, "kirkjubaejarklaustur"), /needs review/);
});

test("Kirkjubæjarklaustur (round 5): refresh descriptors cover 1 pool", () => {
  assert.equal(kirkjubaejarklausturVenuesForRefresh().length, 1);
});
