import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument } from "../scripts/iceland-operating-notices.mjs";
import { pageLines, pageTables } from "../scripts/iceland-pool-hours-shared.mjs";

const normal = '<main><h1>Sundlaug</h1><p>Mánudaga 15–19</p></main>';
const context = '<aside role="alert"><h3>14. desember 2026</h3><p>Sundlaugin verður lokuð allan daginn.</p></aside>';
const candidate = normal + context;
test("normal official timetable remains usable; visible contradictory alerts and signs hold verification",()=>{
  assert.equal(assertVisibleIcelandHoursDocument(normal),normal);
  assert.throws(()=>assertVisibleIcelandHoursDocument(candidate),/Competing visible/);
  assert.throws(()=>assertVisibleIcelandHoursDocument(normal+'<aside role="alert"><img src="/images/notice.png" alt="Baðlaugin er lokuð"></aside>'),/Competing visible|Unreviewed media/);
  assert.throws(()=>assertVisibleIcelandHoursDocument('<body hidden>'+normal+'</body>'),/hidden or redirects/);
  const hidden = normal + context.replace('<aside','<aside hidden');
  assert.equal(assertVisibleIcelandHoursDocument(hidden),hidden);
  assert.equal(assertVisibleIcelandHoursDocument(normal+'<aside id="sidebar"><div class="box_sitemap">Náttúruböðin eru opin og sundlaugin lokuð</div></aside>').includes(normal),true);
  assert.throws(()=>assertVisibleIcelandHoursDocument(normal+'<aside id="sidebar"><div class="box_sitemap">menu</div>'+context+'</aside>'),/Competing visible/);
});

test("hidden pool schedule rows do not prove any timetable or holiday",()=>{
  const $ = load('<main><p hidden>Mánudaga 15–19</p><p>Hello<span hidden>closed</span></p><table><tr aria-hidden="true"><td>24 December</td><td>Open</td></tr><tr><td>25 December</td><td>Closed</td></tr></table></main>');
  assert.ok(pageLines($).includes("Hello"));
  assert.ok(!pageLines($).includes("Mánudaga 15–19"));
  assert.deepEqual(pageTables($),[[["25 December","Closed"]]]);
});

test("a plain dated operator article counts as a competing notice, not a timetable row",()=>{
  const closure='<article><h3>15. desember</h3><div><p>Sundlaugin er lokuð vegna viðhalds.</p></div></article>';
  assert.throws(()=>assertVisibleIcelandHoursDocument(normal+closure),/Competing visible/);
  const shared='<article><h3>15. desember</h3><div>Sundlaug Sauðárkróks, sundlaugin í Varmahlíð og sundlaugin á Hofsósi eru lokaðar vegna viðhalds.<p>Nánari upplýsingar síðar.</p></div></article>';
  assert.throws(()=>assertVisibleIcelandHoursDocument(normal+shared),/Competing visible/);
  const hidden=normal+closure.replace("<article>","<article hidden>");
  assert.equal(assertVisibleIcelandHoursDocument(hidden),hidden);
  const table=normal+'<article><h3>15. desember</h3><table><tr><td>Sundlaugin</td><td>lokuð</td></tr></table></article>';
  assert.equal(assertVisibleIcelandHoursDocument(table),table);
});
