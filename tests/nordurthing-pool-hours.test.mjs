import assert from "node:assert/strict";
import test from "node:test";
import { parseNordurthingPool, nordurthingVenuesForRefresh } from "../scripts/nordurthing-pool-hours.mjs";

const source = { url: "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shapes, 2026-12-09 (live raw HTML: Húsavík is
// one <p> under "Opnunartími 2026:"; Raufarhöfn is one line on the
// institutions page, open days only).
const husavik = `<main>
<h2>Sundlaug Húsavíkur</h2>
<p><strong>Opnunartími 2026:</strong><br>Mán – Fim: 07:15-20:15<br>Föstudagur: 07:15 – 17:45<br>Lau-Sun: 10:00 – 16:15</p>
</main>`;

const raufarhofn = `<main>
<h2>Opnunartímar stofnana</h2>
<p>Sundlaug Raufarhafnar<br>Mánudaga, miðvikudaga og föstudaga: 17:00-19:00<br>Laugardaga: 14:00-16:30</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Norðurþing: Húsavík 2026 week (weekends 16:15, not 17:00/17:15)", () => {
  assert.deepEqual(parseNordurthingPool(husavik, source, "husavik").hours[0].week,
    [I(435, 1215), I(435, 1215), I(435, 1215), I(435, 1215), I(435, 1065), I(600, 975), I(600, 975)]);
  assert.ok(parseNordurthingPool(husavik, source, "husavik").exceptions.every(exception => exception.unconfirmed === true));
});

test("Norðurþing: Raufarhöfn Mon/Wed/Fri evenings + Saturday", () => {
  assert.deepEqual(parseNordurthingPool(raufarhofn, source, "raufarhofn").hours[0].week,
    [I(1020, 1140), [], I(1020, 1140), [], I(1020, 1140), I(840, 990), []]);
});

test("Norðurþing: throws on the stale summer weekend close", () => {
  const stale = husavik.replace("Lau-Sun: 10:00 – 16:15", "Lau-Sun: 10:00 – 17:00");
  assert.throws(() => parseNordurthingPool(stale, source, "husavik"), /Missing captured/);
  assert.throws(() => parseNordurthingPool(husavik, source, "lundur"), /Unknown/);
});

test("Norðurþing: refresh descriptors cover 2 pools", () => {
  assert.equal(nordurthingVenuesForRefresh().length, 2);
});

const holiday = '<html><head><link rel="canonical" href="/is/frettir/opnunartimi-yfir-hatidirnar-1"></head>'+
  '<body><main><h1>Opnunartími yfir hátíðirnar</h1><div class="news__entry"><span class="entryInfo"><span class="date">15.12.2026</span></span>'+
  '<div class="entryContent"><p><strong>Sundlaug Húsavíkur<br></strong>23. desember: opið 07:15 - 19:00<br>'+
  '24. desember: opið 10:00 - 14:00<br>25. desember: lokað<br>26. desember: opið 10:00 - 14:00<br>'+
  '31. desember: opið 10:00 - 14:00<br>1. janúar: lokað<br>Aðra daga er hefðbundinn opnunartími</p>'+
  '<p><strong>Sundlaugin á Raufarhöfn</strong><br>23. desember: opið frá 17:00 -19:30<br>'+
  '24. desember: opið frá 10:00-12:00<br>25. desember: lokað<br>26. desember: opið frá 10:00-12:00<br>'+
  '31. janúar: lokað<br>1. janúar: lokað<br>Aðra daga er hefðbundinn opnunartími<br><br>'+
  '<strong>Bókasafnið á Húsavík<br></strong>31. desember: lokað<br>1. janúar: lokað</p></div></div></main></body></html>';
const festiveSource={...source,checkedAt:"2026-12-31T00:00:00Z"};
test("Norðurþing: Húsavík holiday dates verified; Raufarhöfn typo never borrows library closure",()=>{
  const h=parseNordurthingPool(husavik,festiveSource,"husavik",holiday);
  const r=parseNordurthingPool(raufarhofn,festiveSource,"raufarhofn",holiday);
  assert.deepEqual(h.exceptions.find(e=>e.from==="2026-12-31").intervals,I(600,840));
  assert.equal(r.exceptions.find(e=>e.from==="2026-12-31").unconfirmed,true);
  assert.deepEqual(r.exceptions.find(e=>e.from==="2026-12-24").intervals,I(600,720));
  for(const result of [h,r])assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-01").intervals,[]);
  const corrected=parseNordurthingPool(raufarhofn,festiveSource,"raufarhofn",holiday.replace("31. janúar: lokað","31. desember: lokað"));
  assert.deepEqual(corrected.exceptions.find(e=>e.from==="2026-12-31").intervals,[]);
});
test("Norðurþing: wrong year or incomplete pool programme rejects, prior dates retained after Jan 1",()=>{
  assert.throws(()=>parseNordurthingPool(husavik,festiveSource,"husavik"),/Missing Norðurþing holiday article/);
  assert.throws(()=>parseNordurthingPool(husavik,festiveSource,"husavik",holiday.replace("15.12.2026","15.12.2025")),/Wrong/);
  assert.throws(()=>parseNordurthingPool(raufarhofn,festiveSource,"raufarhofn",holiday.replace("31. janúar: lokað<br>","")),/Missing/);
  assert.equal(parseNordurthingPool(husavik,{...festiveSource,checkedAt:"2027-01-02T00:00:00Z"},"husavik").preserveExistingExceptions,true);
});
