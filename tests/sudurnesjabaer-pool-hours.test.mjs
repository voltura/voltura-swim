import assert from "node:assert/strict";
import test from "node:test";
import { parseSudurnesjabaerPool, sudurnesjabaerVenuesForRefresh } from "../scripts/sudurnesjabaer-pool-hours.mjs";

const gardurSource = { url: "https://www.ig.is/opnunartimi", checkedAt: "2026-12-08T10:00:00Z" };
const sandgerdiSource = { url: "https://www.ig.is/sandgerdi/opnunartimi", checkedAt: "2026-12-08T10:00:00Z" };

// Raw-HTML page shapes, Garður, fetched 2026-12-09 (curl): each
// season's hours are one combined <p>.
const gardurPage = `<main>
<h1>Opnunartími</h1>
<p>Vetraropnunartími er frá 1.sept - 31.maí: Garður Mánudaga- föstudaga 06:00-08:00 og 14:30-20:30 (Þrek og ljós frá 06:00 - 21:00) Laugardaga og sunnudaga 10:00 - 16:00</p>
<p>Sumaropnunartími er frá 1.júní – 22.ágúst Garður</p>
<p>Mánudaga-föstudaga 06:00 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00</p>
<p>( 06:00 - 08:00 og 14:30 -21:00 23.ágúst - 31 ágúst )</p>
<p><strong>Jólin 2026</strong></p>
<p>23.des Þorláksmessa Opið 06:00 - 18:00 Garði. Opið 06:30 - 18:00 í Sandgerði.</p>
<p>24.des Aðfangadagur Opið 09:00 - 11:00 á báðum stöðum.</p>
<p>25.des Jóladagur Lokað</p>
<p>26.des Annar í jólum Lokað</p>
<p>27.des - 30.des venjuleg opnun</p>
<p>31.des Gamlársdagur Opið í Garði 06:00 - 11:00 . Lokað í Sandgerði</p>
<p>1.jan Nýársdagur Lokað</p>
</main>`;

// Raw-HTML page shape, Sandgerði, fetched 2026-12-09 (curl).
const sandgerdiPage = `<main>
<h1>Opnunartími</h1>
<p>Vetraropnunartími er frá 1.sept - 31.maí: Sundlaug, mánudaga - föstudaga 06:30-20:30. Þreksalur 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00</p>
<p>Sumaropnunartími er frá 1.júní – 31.ágúst: Mánudaga - föstudaga 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00</p>
<p><strong>Jólin 2026</strong></p>
<p>23.des Þorláksmessa Opið 06:00 - 18:00 Garði. Opið 06:30 - 18:00 í Sandgerði.</p>
<p>24.des Aðfangadagur Opið 09:00 - 11:00 á báðum stöðum.</p>
<p>25.des Jóladagur Lokað</p>
<p>26.des Annar í jólum Lokað</p>
<p>27.des - 30.des venjuleg opnun</p>
<p>31.des Gamlársdagur Opið í Garði 06:00 - 11:00 . Lokað í Sandgerði</p>
<p>1.jan Nýársdagur Lokað</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Suðurnesjabær: Sandgerði winter week parses (gym note is not pool hours)", () => {
  const result = parseSudurnesjabaerPool(sandgerdiPage, sandgerdiSource, "sandgerdi");
  assert.deepEqual(result.hours[0].week,
    [I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230), I(600, 960), I(600, 960)]);
  assert.equal(result.hours[0].label, "Vetraropnun");
});

test("Suðurnesjabær: Sandgerði Jólin 2026 (31 Dec closed)", () => {
  const { exceptions } = parseSudurnesjabaerPool(sandgerdiPage, sandgerdiSource, "sandgerdi");
  assert.deepEqual(exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: I(390, 1080) },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(540, 660) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: [] },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Suðurnesjabær: Garður winter week parses (split weekday, gym note asserted)", () => {
  const result = parseSudurnesjabaerPool(gardurPage, gardurSource, "gardur");
  const split = [{ start: 360, end: 480 }, { start: 870, end: 1230 }];
  assert.deepEqual(result.hours[0].week,
    [split, split, split, split, split, I(600, 960), I(600, 960)]);
});

test("Suðurnesjabær: Garður Jólin 2026 (31 Dec open, unlike Sandgerði)", () => {
  const { exceptions } = parseSudurnesjabaerPool(gardurPage, gardurSource, "gardur");
  assert.deepEqual(exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: I(360, 1080) },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(540, 660) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(360, 660) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Suðurnesjabær: throws on a changed winter opening time", () => {
  const changed = sandgerdiPage.replace("06:30-20:30", "06:45-20:30");
  assert.throws(() => parseSudurnesjabaerPool(changed, sandgerdiSource, "sandgerdi"), /Missing captured/);
});

test("Suðurnesjabær: throws on a changed Jólin 2026 line", () => {
  const changed = gardurPage.replace("Opið í Garði 06:00 - 11:00 . Lokað í Sandgerði", "Opið í Garði 06:00 - 12:00 . Lokað í Sandgerði");
  assert.throws(() => parseSudurnesjabaerPool(changed, gardurSource, "gardur"), /Missing captured/);
  assert.throws(() => parseSudurnesjabaerPool(gardurPage.replace("Jólin 2026", "Jólin 2025"), gardurSource, "gardur"), /Missing captured/);
});

test("Suðurnesjabær: Garður keeps its distinct late August schedule", () => {
  const summer = { ...gardurSource, checkedAt: "2027-07-14T08:00:00Z" };
  const { hours } = parseSudurnesjabaerPool(gardurPage, summer, "gardur");
  assert.equal(hours[1].validTo, "2027-08-22");
  assert.equal(hours[2].validFrom, "2027-08-23");
  assert.deepEqual(hours[2].week[0], [{ start: 360, end: 480 }, { start: 870, end: 1260 }]);
  assert.deepEqual(hours[2].week[5], I(600, 960));
});

test("Suðurnesjabær: throws on a changed gym cross-check", () => {
  const changed = gardurPage.replace("(Þrek og ljós frá 06:00 - 21:00)", "(Þrek og ljós frá 06:00 - 22:00)");
  assert.throws(() => parseSudurnesjabaerPool(changed, gardurSource, "gardur"), /Missing captured/);
});

test("Suðurnesjabær: throws on an unknown pool slug", () => {
  assert.throws(() => parseSudurnesjabaerPool(gardurPage, gardurSource, "keflavik"), /Unknown Suðurnesjabær pool/);
});

test("Suðurnesjabær: refresh descriptors cover 2 pools", () => {
  assert.equal(sudurnesjabaerVenuesForRefresh().length, 2);
});
