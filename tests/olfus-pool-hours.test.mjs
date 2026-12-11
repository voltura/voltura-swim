import assert from "node:assert/strict";
import test from "node:test";
import { parseOlfusPool, olfusHolidayUrl, olfusVenuesForRefresh } from "../scripts/olfus-pool-hours.mjs";

const source = { url: "https://sundlaugar.is/sundlaugasafn/thorlakshofn/", checkedAt: "2026-12-08T10:00:00Z" };

// The undated directory disagrees with the December 10 municipal notice.
const page = `<main>
<h2>Sundlaug Þorlákshafnar</h2>
<h3>Sumaropnun 1. júní til 31. ágúst</h3>
<ul>
<li>Mánudaga – föstudaga: 07:00 – 21:00</li>
<li>Laugar- og sunnudaga: 10:00 – 18:00</li>
</ul>
<h3>Vetraropnun, 1. september til 31. maí</h3>
<ul>
<li>Virka daga: 07:00 – 21:00</li>
<li>Laugar – og sunnudaga: 10:00-17:00</li>
</ul>
<h3>Jól og áramót</h3>
<ul>
<li>23. des Þorláksmessa 07:00 – 15:00</li>
<li>24. des Aðfangadagur jóla 09:00– 12:00</li>
<li>25. des Jóladagur Lokað</li>
<li>26. des Annar í jólum Lokað</li>
<li>31.des Gamlársdagur 09:00 – 12:00</li>
<li>1. jan Nýársdagur Lokað</li>
</ul>
</main>`;

const I = (start, end) => [{ start, end }];
const notice = `<main><span class="date">10.12.2026</span>
<h1>ÍÞRÓTTAMIÐSTÖÐ ÞORLÁKSHAFNAR</h1>
<table>
<tr><th>Dagsetning</th><th>Dagur</th><th>Opnunartími</th></tr>
<tr><td>23. desember</td><td>Þorláksmessa</td><td>07:00 - 16:00</td></tr>
<tr><td>24. desember</td><td>Aðfangadagur</td><td>09:00-12:00</td></tr>
<tr><td>25. desember</td><td>Jóladagur</td><td>LOKAÐ</td></tr>
<tr><td>26. desember</td><td>Annar í jólum</td><td>LOKAÐ</td></tr>
<tr><td>31. desember</td><td>Gamlársdagur</td><td>09:00-12:00</td></tr>
<tr><td>1. janúar</td><td>Nýársdagur</td><td>LOKAÐ</td></tr>
</table></main>`;

test("Ölfus: Þorlákshöfn winter week and published Christmas table", () => {
  const parsed = parseOlfusPool(page, source, "thorlakshofn", notice);
  assert.equal(parsed.specialHours.url, olfusHolidayUrl);
  assert.deepEqual(parsed.hours[0].week,
    [I(420, 1260), I(420, 1260), I(420, 1260), I(420, 1260), I(420, 1260), I(600, 1020), I(600, 1020)]);
  assert.deepEqual(parsed.exceptions, [
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: I(420, 960) },
    { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: I(540, 720) },
    { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] },
    { from: "2026-12-26", to: "2026-12-26", kind: "swim", intervals: [] },
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", intervals: I(540, 720) },
    { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
  ]);
});

test("Ölfus: throws on a changed line", () => {
  const changed = page.replace("Laugar – og sunnudaga: 10:00-17:00", "Laugar – og sunnudaga: 10:00-18:00");
  assert.throws(() => parseOlfusPool(changed, source, "thorlakshofn", notice), /Missing captured/);
  const changedChristmas = notice.replace("07:00 - 16:00", "07:00 - 15:00");
  assert.throws(() => parseOlfusPool(page, source, "thorlakshofn", changedChristmas), /Missing captured/);
  const previousYear = notice.replace("10.12.2026", "10.12.2025");
  assert.throws(() => parseOlfusPool(page, source, "thorlakshofn", previousYear), /dated 10 December 2026/);
});

test("Ölfus: refresh descriptors cover 1 pool", () => {
  assert.equal(olfusVenuesForRefresh().length, 1);
  assert.equal(olfusVenuesForRefresh()[0].extraUrl, olfusHolidayUrl);
});
