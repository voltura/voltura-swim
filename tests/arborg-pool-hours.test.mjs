import assert from "node:assert/strict";
import test from "node:test";
import { parseArborgPool, arborgVenuesForRefresh } from "../scripts/arborg-pool-hours.mjs";

const source = { url: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss", checkedAt: "2026-12-08T10:00:00Z" };

const holidayList = rows => `<h4>Frídagar 2026</h4><ul>${rows.map(row => `<li>${row}</li>`).join("")}</ul>`;

const selfossHolidays = [
  "Nýársdagur, 1. janúar: Lokað",
  "Skírdagur, 2. apríl: Opið til 18:00",
  "Föstudagurinn langi, 3. apríl: Lokað",
  "Páskadagur, 5. apríl: Lokað",
  "Annar í páskum, 6. apríl: Lokað",
  "Sumardagurinn fyrsti, 23. apríl: Lokað",
  "Verkalýðsdagurinn, 1. maí: Lokað",
  "Uppstigningardagur, 14. maí: Lokað",
  "Hvítasunnudagur, 24. maí: Lokað",
  "Annar í hvítasunnu, 25. maí: Lokað",
  "Þjóðhátíðardagurinn, 17. júní: Lokað",
  "Frídagur Verslunarmanna, 3. ágúst: Lokað",
  "Þorláksmessa, 23. desember: Opið til 18:00",
  "Aðfangadagur, 24. desember: Opið til 11:30",
  "Jóladagur, 25. desember: Lokað",
  "Annar í jólum, 26. desember: Lokað",
  "Gamlársdagur, 31. desember: Opið til 11:30",
];

const stokkseyriHolidays = [
  "Nýársdagur, 1. janúar: Lokað",
  "Skírdagur, 2. apríl: Lokað",
  "Föstudagurinn langi, 3. apríl: Lokað",
  "Páskadagur, 5. apríl: Lokað",
  "Annar í páskum, 6. apríl: Lokað",
  "Sumardagurinn fyrsti, 23. apríl: Lokað",
  "Verkalýðsdagurinn, 1. maí: Lokað",
  "Uppstigningardagur, 14. maí: Lokað",
  "Hvítasunnudagur, 24. maí: Lokað",
  "Annar í hvítasunnu, 25. maí: Lokað",
  "Þjóðhátíðardagurinn, 17. júní: Lokað",
  "Frídagur Verslunarmanna, 3. ágúst: Lokað",
  "Aðfangadagur, 24. desember: Lokað",
  "Jóladagur, 25. desember: Lokað",
  "Annar í jólum, 26. desember: Lokað",
  "Gamlársdagur, 31. desember: Lokað",
];

// Captured Selfoss page text, 2026-12-08 (search snippets, arborg.is).
const selfossPage = `<main>
<p>Opnunartími mán.- fim.: 06:30 - 22:00 föstudaga: 06:30 - 19:00 laug. - sun: 09:00 - 18:00</p>
${holidayList(selfossHolidays)}
<p>Athugið að:</p>
<p>Hætt er að selja inn í sundlaugarnar 15 mínútum fyrir auglýstan lokunartíma.</p>
<p>Frá 1. september til 1. maí er börnum 10 - 12 ára vísað upp úr lauginni 15 mínútum fyrir lokun.</p>
</main>`;

// Captured Stokkseyri section (Árborg Sundlaugar hub page), 2026-12-08.
const stokkseyriPage = `<main>
<h2>Sundlaug Stokkseyrar</h2>
<p>Vetraropnun, frá 16. ágúst 2026 til 31. maí 2027 Mánudaga - fimmtudaga: 16:30 – 20:00 Laugardaga: 11:00 – 15:00</p>
<p>Sumaropnun, frá 1. júní til 15. ágúst Mánudaga - föstudaga: 13:00 – 21:00 Laugardaga - sunnudaga: 10:00 – 17:00</p>
${holidayList(stokkseyriHolidays)}
</main>`;

const I = (start, end) => [{ start, end }];

test("Árborg Selfoss: week, entry timetable (close-15) and Christmas decisions", () => {
  const parsed = parseArborgPool(selfossPage, source, "sundholl-selfoss");
  assert.equal(parsed.hours.length, 2);
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1140), I(540, 1080), I(540, 1080)]);
  assert.equal(parsed.hours[0].kind, "swim");
  // Entry closes 15 minutes before the published close, every day.
  assert.deepEqual(parsed.hours[1].week,
    [I(390, 1305), I(390, 1305), I(390, 1305), I(390, 1305), I(390, 1125), I(540, 1065), I(540, 1065)]);
  assert.equal(parsed.hours[1].kind, "entry");
  // "Opið til" (no start time) -> unconfirmed; Lokað -> closed; 1 Jan 2027
  // has no row (the list's Nýársdagur row is 1 Jan 2026) -> unconfirmed.
  const swim = parsed.exceptions.filter(exception => exception.kind === "swim");
  assert.deepEqual(swim, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", unconfirmed: true },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", unconfirmed: true },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", unconfirmed: true },
  ]);
  assert.equal(parsed.exceptions.length, 12); // swim + entry for each date
});

test("Árborg Stokkseyri: dated winter window, closed Christmas days", () => {
  const parsed = parseArborgPool(stokkseyriPage, source, "sundlaug-stokkseyrar");
  assert.deepEqual(parsed.hours[0].week,
    [I(990, 1200), I(990, 1200), I(990, 1200), I(990, 1200), [], I(660, 900), []]);
  assert.equal(parsed.hours[0].label, "Vetraropnun");
  const swim = parsed.exceptions.filter(exception => exception.kind === "swim");
  assert.deepEqual(swim, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: [] },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", unconfirmed: true },
  ]);
});

test("Árborg: throws when the entry rule is missing and on the overview-page variant", () => {
  const noRule = selfossPage.replace("Hætt er að selja inn í sundlaugarnar 15 mínútum fyrir auglýstan lokunartíma.", "");
  assert.throws(() => parseArborgPool(noRule, source, "sundholl-selfoss"), /Missing Árborg entry rule/);
  // The conflicting overview variant (Tue/Thu 16:30–19:30, Sun open) must not parse as the pool page.
  const overviewVariant = stokkseyriPage.replace(
    "Vetraropnun, frá 16. ágúst 2026 til 31. maí 2027 Mánudaga - fimmtudaga: 16:30 – 20:00 Laugardaga: 11:00 – 15:00",
    "Vetraropnun, frá 16. ágúst 2026 til 31. maí 2027 Þriðjudaga og fimmtudaga: 16:30 – 19:30 Laugardaga - sunnudaga: 11:00 – 15:00");
  assert.throws(() => parseArborgPool(overviewVariant, source, "sundlaug-stokkseyrar"), /Unexpected Árborg Stokkseyri open days/);
  assert.throws(() => parseArborgPool(selfossPage, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Árborg: refresh descriptors cover 2 pools", () => {
  assert.equal(arborgVenuesForRefresh().length, 2);
});
