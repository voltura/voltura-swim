// Round-5 tests — fixtures reproduce only lines captured from the live
// pages 2026-12-08. Run: node --test tests/   (no dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  parseKuhmoR5,
  kuhmoHolidayClosures,
  parseKarhulaR5,
  parseIkaalinenR5,
} from '../scripts/finnish-pool-hours-r5.mjs';
import { R5_ENTRIES, EDITION_WINDOW } from '../scripts/finnish-pool-hours-r5-registry.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');
const read = (name) => readFileSync(join(dir, name), 'utf8').replace(/\r\n/g, '\n');

const byDate = (records, date) => records.find((r) => r.date === date);

// ------------------------------------------------------------------ Kuhmo
test('Kuhmo: 21-27.12 block parses to 7 dated records', () => {
  const recs = parseKuhmoR5(read('kuhmo-21-27-12.txt'));
  assert.equal(recs.length, 7);
  assert.deepEqual(byDate(recs, '2026-12-21'), {
    venueId: 'fi-kuhmon-uimahalli', date: '2026-12-21', status: 'open',
    open: '13:00', close: '19:30', source: 'kuhmo.fi week block 21.-27.12. (swim close = hall close -30)',
  });
  assert.equal(byDate(recs, '2026-12-22').open, '13:00');
  assert.equal(byDate(recs, '2026-12-23').open, '07:00');
  assert.equal(byDate(recs, '2026-12-23').close, '12:30');
  for (const d of ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']) {
    assert.equal(byDate(recs, d).status, 'closed');
    assert.equal(byDate(recs, d).open, null);
  }
});

test('Kuhmo: a changed week header throws', () => {
  const bad = read('kuhmo-21-27-12.txt').replace('21.-27.12.', '28.12.-3.1.');
  assert.throws(() => parseKuhmoR5(bad), /week header 21\.-27\.12\. not found/);
});

test('Kuhmo: a missing day line throws', () => {
  const bad = read('kuhmo-21-27-12.txt').replace('la – suljettu (tapaninpäivä)\nsu – suljettu\n', 'la – suljettu (tapaninpäivä)\n');
  assert.throws(() => parseKuhmoR5(bad), /expected 7 day lines/);
});

test('Kuhmo: a malformed day line throws (times must be HH.MM-HH.MM)', () => {
  const bad = read('kuhmo-21-27-12.txt').replace('ma – klo 13.00-20.00', 'ma – klo 13-20');
  assert.throws(() => parseKuhmoR5(bad), /unexpected day line/);
});

test('Kuhmo: rule closures are 1.1 and 6.1 only — 31.12 is NOT emitted', () => {
  const closures = kuhmoHolidayClosures();
  assert.deepEqual(closures.map((c) => c.date), ['2027-01-01', '2027-01-06']);
  assert.ok(closures.every((c) => c.status === 'closed' && c.derived === true));
});

// ---------------------------------------------------------------- Karhula
test('Karhula: 23.12 eve swim, 24-26.12 closed, 31.12 swim ends 17:30 + 1.1 closed', () => {
  const recs = parseKarhulaR5(read('karhula-kotka.txt'), read('karhula-hyvinvointia.txt'));
  assert.equal(recs.length, 6);
  assert.equal(byDate(recs, '2026-12-23').close, '17:30');
  for (const d of ['2026-12-24', '2026-12-25', '2026-12-26']) {
    assert.equal(byDate(recs, d).status, 'closed');
  }
  assert.deepEqual(byDate(recs, '2026-12-31'), {
    venueId: 'fi-karhulan-uimahalli', date: '2026-12-31', status: 'open',
    open: '06:30', close: '17:30', derived: true,
    source: 'kotka.fi eve rule (hall closes 18:00, swim ends 17:30) + hyvinvointia 1.1.2027 closure + Thu week hours 6.30-21',
  });
  assert.equal(byDate(recs, '2027-01-01').status, 'closed');
  assert.equal(byDate(recs, '2027-01-06'), undefined, '6.1 must not be emitted');
});

test('Karhula: missing eve rule throws', () => {
  const bad = read('karhula-kotka.txt').replace('Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.', '');
  assert.throws(() => parseKarhulaR5(bad, read('karhula-hyvinvointia.txt')), /eve rule/);
});

test('Karhula: missing 1.1.2027 closure throws', () => {
  const bad = read('karhula-hyvinvointia.txt').replace('Suljettu 1.1.2027', 'Suljettu 1.1.2026');
  assert.throws(() => parseKarhulaR5(read('karhula-kotka.txt'), bad), /1\.1\.2027/);
});

test('Karhula: changed week line throws', () => {
  const bad = read('karhula-kotka.txt').replace('To ja pe klo 6.30-21', 'To ja pe klo 6.30-20');
  assert.throws(() => parseKarhulaR5(bad, read('karhula-hyvinvointia.txt')), /week line/);
});

// --------------------------------------------------------------- Ikaalinen
test('Ikaalinen: programme rows only — no derived records (the "open every day" claim is not on the live pages)', () => {
  const recs = parseIkaalinenR5(read('ikaalinen-week.txt'), read('ikaalinen-christmas.txt'));
  assert.equal(recs.length, 3);
  assert.equal(byDate(recs, '2026-12-24').close, '19:30');
  assert.equal(byDate(recs, '2026-12-24').derived, undefined);
  assert.equal(byDate(recs, '2026-12-25').close, '20:30');
  assert.equal(byDate(recs, '2026-12-26').close, '20:30');
  for (const d of ['2026-12-23', '2026-12-31', '2027-01-01', '2027-01-06']) {
    assert.equal(byDate(recs, d), undefined, `${d} must not be emitted`);
  }
});

test('Ikaalinen: changed week row throws', () => {
  const bad = read('ikaalinen-week.txt').replace('Su / Sun\n8:00-19:00', 'Su / Sun\n8:00-18:00');
  assert.throws(() => parseIkaalinenR5(bad, read('ikaalinen-christmas.txt')), /week row/);
});

test('Ikaalinen: changed programme row throws', () => {
  const bad = read('ikaalinen-christmas.txt').replace('8:00-20:00', '8:00-18:00');
  assert.throws(() => parseIkaalinenR5(read('ikaalinen-week.txt'), bad), /programme row/);
});

// ---------------------------------------------------------------- Registry
test('Registry: 3 entries, Ikaalinen supersedes round 4, window sane', () => {
  assert.equal(R5_ENTRIES.length, 3);
  assert.equal(EDITION_WINDOW.from, '2026-12-08');
  assert.equal(EDITION_WINDOW.to, '2027-01-31');
  const ik = R5_ENTRIES.find((e) => e.venueId === 'fi-ikaalisten-kylpyla');
  assert.equal(ik.status, 'supersedes-round-4');
  assert.ok(R5_ENTRIES.every((e) => e.sources.length >= 2));
});
