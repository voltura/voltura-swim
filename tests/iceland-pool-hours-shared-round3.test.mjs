import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import {
  assertCapturedLines, assertCapturedTableRows, pageLines, pageTables,
  weekFromLines,
} from "../scripts/iceland-pool-hours-shared.mjs";

test("Round-2 shared helpers: pageLines keeps <strong>-wrapped labels apart", () => {
  const $ = load(`<main><ul>
<li><strong>Mánudaga - föstudaga</strong> 06:30 - 22:00</li>
<li>Laugardaga - sunnudaga 09:00 - 18:00</li>
</ul></main>`);
  const lines = pageLines($);
  assert.ok(lines.includes("Mánudaga - föstudaga 06:30 - 22:00"));
  assert.ok(lines.includes("Laugardaga - sunnudaga 09:00 - 18:00"));
  assert.deepEqual(weekFromLines(lines), [
    [{ start: 390, end: 1320 }], [{ start: 390, end: 1320 }], [{ start: 390, end: 1320 }],
    [{ start: 390, end: 1320 }], [{ start: 390, end: 1320 }],
    [{ start: 540, end: 1080 }], [{ start: 540, end: 1080 }],
  ]);
});

test("Round-2 shared helpers: assertCapturedLines names the missing line", () => {
  assert.throws(
    () => assertCapturedLines(["Mánudaga 06:30 - 22:00"], ["Mánudaga 06:30 - 22:00", "Sunnudaga Lokað"]),
    /Missing captured Icelandic schedule line: Sunnudaga Lokað/,
  );
});

test("Round-2 shared helpers: assertCapturedTableRows matches cell by cell", () => {
  const $ = load(`<main><table>
<tr><th>Frídagar</th><th>Opnunartímar</th></tr>
<tr><td>Þorláksmessa</td><td>06:30-17:00</td></tr>
<tr><td>Jóladagur</td><td>Lokað</td></tr>
</table></main>`);
  const tables = pageTables($);
  assert.equal(tables.length, 1);
  assertCapturedTableRows(tables, [["Þorláksmessa", "06:30-17:00"], ["Jóladagur", "Lokað"]]);
  assert.throws(
    () => assertCapturedTableRows(tables, [["Þorláksmessa", "06:30-18:00"]]),
    /Missing captured Icelandic table row: Þorláksmessa \| 06:30-18:00/,
  );
});
