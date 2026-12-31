import assert from "node:assert/strict";
import test from "node:test";
import { parseArborgPool, arborgVenuesForRefresh, arborgHolidayUrl } from "../scripts/arborg-pool-hours.mjs";

const source = { url: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss", checkedAt: "2026-12-08T10:00:00Z" };

const holidayList = rows => `<h4>Frídagar 2026</h4><h4><ul>${rows.map(row => `<li>${row}</li>`).join("")}</ul></h4>`;

// Real "Frídagar 2026" rows from the Selfoss page (raw HTML,
// 2026-12-09): 15 rows, no Sumardagurinn fyrsti / Verkalýðsdagurinn;
// "Uppstigningardagur 14. maí" has NO comma after the name.
const selfossHolidays = [
  "Nýársdagur, 1. janúar: Lokað",
  "Skírdagur, 2. apríl: Opið 10:00 - 18:00",
  "Föstudagurinn langi, 3. apríl: Lokað",
  "Páskadagur, 5. apríl: Lokað",
  "Annar í páskum, 6. apríl: Opið 10:00 - 18:00",
  "Uppstigningardagur 14. maí: Opið 10:00 - 18:00",
  "Hvítasunnudagur, 24. maí: Lokað",
  "Annar í hvítasunnu, 25. maí: Opið 10:00 - 18:00",
  "Þjóðhátíðardagur, 17. júní: Lokað",
  "Frídagur Verslunarmanna, 3. ágúst: Lokað",
  "Þorláksmessa, 23. desember: Opið til 18:00",
  "Aðfangadagur, 24. desember: Opið til 11:30",
  "Jóladagur, 25. desember: Lokað",
  "Annar í jólum, 26. desember: Lokað",
  "Gamlársdagur, 31. desember: Opið til 11:30",
];

// Captured Selfoss page text, raw HTML 2026-12-09: the summary is one
// <p> with <br>s (three lines), the holiday <ul> is nested in an <h4>.
const selfossPage = `<main>
<p>Opnunartími mán.- fim.: 06:30 - 22:00<br>föstudaga: 06:30 - 19:00<br>laug. - sun: 09:00 - 18:00</p>
<p><br><strong>Opening hours:&nbsp;<br></strong>Mon. - Thur.: 06:30 - 22:00<br>Fridays: 06:30 - 19:00<br>Saturday - Sunday: 09:00 - 18:00</p>
${holidayList(selfossHolidays)}
<p>Athugið að:</p>
<p>Hætt er að selja inn í sundlaugarnar 15 mínútum fyrir auglýstan lokunartíma.</p>
<p>Frá 1. september til 1. maí er börnum 10 - 12 ára vísað upp úr lauginni 15 mínútum fyrir lokun.</p>
</main>`;

// Captured Stokkseyri section (Árborg Sundlaugar hub page), raw HTML
// 2026-12-09: season label on its own line, two winter lines, the
// summer block as ONE glued line. No holiday list on the hub page.
const stokkseyriPage = `<main>
<h2>Sundlaugar</h2>
<h3>Sundhöll Selfoss</h3>
<p>Opnunartími mán.- fim.: 06:30 - 22:00<br>föstudaga: 06:30 - 19:00<br>laug. - sun: 09:00 - 18:00</p>
<h3>Sundlaug Stokkseyrar</h3>
<p>Stjörnusteinar 1a | Sími: 480 3260</p>
<p>Vetraropnun, frá 16. ágúst 2026 til 31. maí 2027</p>
<p>Mánudaga - fimmtudaga: 16:30 – 20:00</p>
<p>Laugardaga: 11:00 – 15:00</p>
<div><p>Sumaropnun 1. júní til miðjan ágúst</p><p>Mánudaga – föstudaga: 13:00 – 21:00</p><p>Laugar- og sunnudaga: 10:00 – 17:00</p><p>Opening hours</p></div>
<p>Monday: 16:30 - 20:00Tuesday: 16:30 - 20:00Wednesday: 16:30 - 20:00</p>
<p>Thursday: 16:30 - 20:00</p>
<p>Saturday: 11:00 - 15:00</p>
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

test("Árborg Stokkseyri: dated winter window, Christmas unconfirmed (no holiday list on the hub page)", () => {
  const parsed = parseArborgPool(stokkseyriPage, source, "sundlaug-stokkseyrar");
  assert.deepEqual(parsed.hours[0].week,
    [I(990, 1200), I(990, 1200), I(990, 1200), I(990, 1200), [], I(660, 900), []]);
  assert.equal(parsed.hours[0].label, "Vetraropnun");
  const swim = parsed.exceptions.filter(exception => exception.kind === "swim");
  assert.deepEqual(swim, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", unconfirmed: true },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", unconfirmed: true },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", unconfirmed: true },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", unconfirmed: true },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", unconfirmed: true },
  ]);
});

test("Árborg: throws when the entry rule is missing and on the overview-page variant", () => {
  const noRule = selfossPage.replace("Hætt er að selja inn í sundlaugarnar 15 mínútum fyrir auglýstan lokunartíma.", "");
  assert.throws(() => parseArborgPool(noRule, source, "sundholl-selfoss"), /Missing Árborg entry rule/);
  // The conflicting overview variant (Tue/Thu 16:30–19:30, Sun open) must not parse as the pool page.
  const overviewVariant = stokkseyriPage
    .replace("Mánudaga - fimmtudaga: 16:30 – 20:00", "Þriðjudaga og fimmtudaga: 16:30 – 19:30")
    .replace("Laugardaga: 11:00 – 15:00", "Laugardaga - sunnudaga: 11:00 – 15:00");
  assert.throws(() => parseArborgPool(overviewVariant, source, "sundlaug-stokkseyrar"), /Unexpected Árborg Stokkseyri open days/);
  assert.throws(() => parseArborgPool(selfossPage, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Árborg: refresh descriptors cover 2 pools", () => {
  assert.equal(arborgVenuesForRefresh().length, 2);
});

const festiveSource = { ...source, checkedAt: "2026-12-31T00:00:00Z" };
const article = `<html><head><link rel="canonical" href="${arborgHolidayUrl}"></head><body><main>
<h1>Opnunartími sundlauganna um jól og áramót</h1>
<p><strong>Sundhöll Selfoss</strong></p>
<p>23. des. miðvikudagur, Þorláksmessa - kl. 06:30 – 18:00</p>
<p>24.des. fimmtudagur, aðfangadagur - kl. 06:30 – 11:30</p>
<p>25.des. föstudagur, jóladagur - lokað / closed</p>
<p>26.des. laugardagur, annar í jólum - lokað / closed</p>
<p>31.des. fimmtudagur, gamlársdagur - kl.06:30 – 11:30</p>
<p>1. jan 2027, föstudagur, nýársdagur - lokað / closed</p>
<p><strong>Sundlaung Stokkseyri</strong></p>
<p>23. des. miðvikudagur, Þorláksmessa 16:30 – 20:00</p>
<p>24.des. fimmtudagur, aðfangadagur lokað / closed</p>
<p>25.des. föstudagur, jóladagur lokað / closed</p>
<p>26.des. laugardagur, annar í jólum lokað / closed</p>
<p>31.des. Fimmtudagur, gamlársdagur lokað / closed</p>
<p>1. jan 2027, föstudagur, nýársdagur lokað / closed</p>
</main></body></html>`;
test("Árborg Christmas bulletin resolves actual New Year entry and swim windows independently", () => {
  const self = parseArborgPool(selfossPage, festiveSource, "sundholl-selfoss", article);
  const stokk = parseArborgPool(stokkseyriPage, festiveSource, "sundlaug-stokkseyrar", article);
  const get = (result, date, kind) => result.exceptions.find(e => e.from === date && e.kind === kind);
  assert.deepEqual(get(self, "2026-12-31", "swim").intervals, I(390, 690));
  assert.deepEqual(get(self, "2026-12-31", "entry").intervals, I(390, 675));
  assert.deepEqual(get(stokk, "2026-12-31", "swim").intervals, []);
  assert.deepEqual(get(stokk, "2026-12-23", "entry").intervals, I(990, 1185));
  for (const result of [self, stokk]) {
    assert.equal(result.exceptions.length, 12);
    assert.deepEqual(get(result, "2027-01-01", "swim").intervals, []);
    assert.deepEqual(get(result, "2027-01-01", "entry").intervals, []);
    assert.equal(result.specialHours.url, arborgHolidayUrl);
    assert.ok(result.exceptions.every(e => e.source.url === arborgHolidayUrl && !e.unconfirmed));
  }
});
test("Árborg rejects partial, hidden or wrong-year holiday data; preserves verified history after holidays", () => {
  assert.throws(() => parseArborgPool(selfossPage, festiveSource, "sundholl-selfoss"), /Missing Árborg holiday article/);
  for (const invalid of [article.replace("1. jan 2027", "1. jan 2026"), article.replace("<p>31.des. fimmtudagur", "<p hidden>31.des. fimmtudagur"), article.replace(arborgHolidayUrl, "https://example.com")]) {
    assert.throws(() => parseArborgPool(selfossPage, festiveSource, "sundholl-selfoss", invalid));
  }
  assert.equal(parseArborgPool(selfossPage, { ...festiveSource, checkedAt: "2027-01-02T00:00:00Z" }, "sundholl-selfoss").preserveExistingExceptions, true);
});
