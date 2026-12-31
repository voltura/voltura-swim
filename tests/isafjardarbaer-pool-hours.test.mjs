import assert from "node:assert/strict";
import test from "node:test";
import { parseIsafjardarbaerPool, isafjardarbaerVenuesForRefresh } from "../scripts/isafjardarbaer-pool-hours.mjs";

const source = { url: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar", checkedAt: "2026-12-08T10:00:00Z" };

// Raw-HTML hub page shape, fetched 2026-12-09 (curl): each pool in a
// div.item (div.content > div.description > div.intro); the hour blocks
// are <p>s with <br>-separated lines, siblings of the h3
// "Opnunartímar" inside the same item. One row per Christmas line.
const item = (pool, phone, body) => `<div class="item"><div class="content"><div class="description"><div class="intro">
<h3>${pool}</h3>
<p>Símanúmer: ${phone}</p>
<h3>Opnunartímar</h3>
${body}
</div></div></div></div>`;

const page = `<main>
<h1>Sundlaugar</h1>
<h2>Verðskrá</h2>
<table><tr><th>Gjaldskrá sundlauga Ísafjarðarbæjar</th><th></th></tr><tr><td>Eitt skipti</td><td>1.420 kr.</td></tr></table>
${item("Sundlaugin á Flateyri", "450 8460", `<p>Sumaropnun, frá 2. júní:<br>Virkir dagar: 10-20<br>Helgar: 10-17</p>
<p>Vetraropnun, frá 23. ágúst:<br>Mánudagur: Lokað<br>Þriðjudagur: 14-20<br>Miðvikudagur: 14-20<br>Fimmtudagur: 14-20<br>Föstudagur: Lokað<br>Laugardagur: 11-17<br>Sunnudagur: 11-17</p>
<p>Jólaopnun 22. desember -1. janúar<br>Þriðjudagur 22.des 13 - 20<br>Miðvikudagur 23.des 13 -20<br>Fimmtudagur 24.des 09 - 12 ( frítt í sund )<br>Föstudagur 25.des LOKAÐ<br>Laugardagur 26.des LOKAÐ<br>Sunnudagur 27.des 11 -17<br>Mánudagur 28.des LOKAÐ<br>Þriðjudagur 29.des 13 - 20<br>Miðvikudagur 30.des 13 - 20<br>Fimmtudagur 31.Des 09 - 12<br>Föstudagur 01. jan LOKAÐ</p>
<p>Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar.</p>`)}
${item("Sundlaugin á Suðureyri", "450 8490", `<p>Vetraropnun, frá 23. ágúst:<br>Mánudagur: 17-20<br>Þriðjudagur: 16-19<br>Miðvikudagur: 13-19<br>Fimmtudagur: 16-19<br>Föstudagur: Lokað<br>Laugardagur: 11-17<br>Sunnudagur: 11-17</p>
<p>Sumaropnun, frá 2. júní:<br>Opið alla daga frá 11-20</p>
<p>Jólaopnun 21. desember -1. janúar<br>Mánudagur 21.des 17 - 20<br>Þriðjudagur 22.des 13 - 20<br>Miðvikudagur 23.des 13 -20<br>Fimmtudagur 24.des 09 - 12 ( frítt í sund )<br>Föstudagur 25.des LOKAÐ<br>Laugardagur 26.des LOKAÐ<br>Sunnudagur 27.des 11 -17<br>Mánudagur 28.des 17 - 20<br>Þriðjudagur 29.des 13 - 20<br>Miðvikudagur 30.des 13 - 20<br>Fimmtudagur 31.Des 09 - 12<br>Föstudagur 01. jan LOKAÐ</p>
<p>Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar.</p>`)}
${item("Sundhöll Ísafjarðar", "450 8480", `<p>Sumaropnun, frá 2. júní:<br>Virkir dagar: 10-21<br>Helgar: 10-17</p>
<p>Vetraropnun, frá 23. ágúst:<br>Mánudagur: 7-8 og 16-21<br>Þriðjudagur: 7-8 og 16-21<br>Miðvikudagur: 7-8 og 16-21<br>Fimmtudagur: 7-8 og 18-21<br>Föstudagur: 7-8 og 16-21<br>Laugardagur: 10-17<br>Sunnudagur: 10-17</p>
<p>Jólaopnun 21. desember-1. janúar<br>Mánudagur 21.des 7-21<br>Þriðjudagur 22.des 7-21<br>Miðvikudagur 23.des 7-21<br>Fimmtudagur 24.des 9-12 ( frítt í sund )<br>Föstudagur 25.des LOKAÐ<br>Laugardagur 26.des LOKAÐ<br>Sunnudagur 27.des 10-17<br>Mánudagur 28.des 7-21<br>Þriðjudagur 29.des 7-21<br>Miðvikudagur 30.des 7-21<br>Fimmtudagur 31.Des 9-12<br>Föstudagur 01. jan LOKAÐ</p>
<p><strong>Sánabað:</strong></p>
<p>Aðgangur að sánabaðinu í Sundhöll Ísafjarðar er takmarkaður við annan búningsklefann og er sá klefi því karla- og kvennaklefi til skiptis.</p>
<p>Kvennaklefi</p>
<p>þriðjudagar</p>
<p>fimmtudagar</p>
<p>sunnudagar</p>
<p>Karlaklefi</p>
<p>mánudagar</p>
<p>miðvikudagar</p>
<p>laugardagar</p>
<script>function getWeekNumber(d) { return 42; }</script>`)}
${item("Sundlaugin á Þingeyri", "450 8470", `<p>Sumaropnun, frá 2. júní:<br>Virka daga: 8-21<br>Helgar og rauðir dagar: 10-18</p>
<p>Vetraropnun, frá 1. september:<br>Mánudaga-fimmtudaga: 08-10 og 17-21<br>Föstudaga: 08-10<br>Helgar: 10-16</p>
<p>Jólaopnun 20. desember-2. janúar<br>Sunnudagur 20.des 10-16<br>Mánudagur 21.des 8-11 og 17-21<br>Þriðjudagur 22.des 8-11 og 17-21<br>Miðvikudagur 23.des 8-11 og 17-21<br>Fimmtudagur 24.des 8-12 ( frítt í sund )<br>Föstudagur 25.des LOKAÐ<br>Laugardagur 26.des LOKAÐ<br>Sunnudagur 27.des 10-16<br>Mánudagur 28.des 8-11 og 17-21<br>Þriðjudagur 29.des 8-11 og 17-21<br>Miðvikudagur 30.des 8-11 og 17-21<br>Fimmtudagur 31.Des 8-12<br>Föstudagur 01. jan LOKAÐ<br>Laugardagur 2. jan 10-16</p>
<p>Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar.</p>`)}
<div class="item"><div class="content"><h2>Kortasjá</h2></div></div>
</main>`;

const I = (start, end) => [{ start, end }];

test("Ísafjörður Flateyri: winter week and the full 11-row Christmas block", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundlaugin-a-flateyri");
  assert.deepEqual(parsed.hours[0].week,
    [[], I(840, 1200), I(840, 1200), I(840, 1200), [], I(660, 1020), I(660, 1020)]);
  assert.deepEqual(parsed.exceptions.map(exception => [exception.from, exception.intervals]), [
    ["2026-12-22", [{ start: 780, end: 1200 }]],
    ["2026-12-23", [{ start: 780, end: 1200 }]],
    ["2026-12-24", [{ start: 540, end: 720 }]],
    ["2026-12-25", []],
    ["2026-12-26", []],
    ["2026-12-27", [{ start: 660, end: 1020 }]],
    ["2026-12-28", []],
    ["2026-12-29", [{ start: 780, end: 1200 }]],
    ["2026-12-30", [{ start: 780, end: 1200 }]],
    ["2026-12-31", [{ start: 540, end: 720 }]],
    ["2027-01-01", []],
  ]);
});

test("Ísafjörður Suðureyri: winter week and the 12-row Christmas block", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundlaugin-a-sudureyri");
  assert.deepEqual(parsed.hours[0].week,
    [I(1020, 1200), I(960, 1140), I(780, 1140), I(960, 1140), [], I(660, 1020), I(660, 1020)]);
  assert.equal(parsed.exceptions.length, 12);
  assert.deepEqual(parsed.exceptions[0], { from: "2026-12-21", to: "2026-12-21", kind: "swim", intervals: [{ start: 1020, end: 1200 }] });
  assert.deepEqual(parsed.exceptions[7], { from: "2026-12-28", to: "2026-12-28", kind: "swim", intervals: [{ start: 1020, end: 1200 }] });
});

test("Ísafjörður Sundhöll: split winter days, sauna and script lines ignored", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundholl-isafjardar");
  const morning = { start: 420, end: 480 };
  assert.deepEqual(parsed.hours[0].week, [
    [morning, { start: 960, end: 1260 }], [morning, { start: 960, end: 1260 }],
    [morning, { start: 960, end: 1260 }], [morning, { start: 1080, end: 1260 }],
    [morning, { start: 960, end: 1260 }], I(600, 1020), I(600, 1020),
  ]);
  assert.equal(parsed.exceptions.length, 12);
  assert.deepEqual(parsed.exceptions[4], { from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: [] });
  assert.deepEqual(parsed.exceptions[6], { from: "2026-12-27", to: "2026-12-27", kind: "swim", intervals: [{ start: 600, end: 1020 }] });
});

test("Ísafjörður Þingeyri: winter from 1 Sep, Christmas block to 2 Jan", () => {
  const parsed = parseIsafjardarbaerPool(page, source, "sundlaugin-a-thingeyri");
  const split = [{ start: 480, end: 600 }, { start: 1020, end: 1260 }];
  assert.deepEqual(parsed.hours[0].week, [split, split, split, split, [{ start: 480, end: 600 }], I(600, 960), I(600, 960)]);
  assert.equal(parsed.exceptions.length, 14);
  assert.deepEqual(parsed.exceptions[0], { from: "2026-12-20", to: "2026-12-20", kind: "swim", intervals: [{ start: 600, end: 960 }] });
  assert.deepEqual(parsed.exceptions[13], { from: "2027-01-02", to: "2027-01-02", kind: "swim", intervals: [{ start: 600, end: 960 }] });
});

test("Ísafjörður: January Friday changes apply only to the three named pools", () => {
  for (const slug of ["sundlaugin-a-flateyri", "sundlaugin-a-sudureyri", "sundlaugin-a-thingeyri"]) {
    const { hours, exceptions } = parseIsafjardarbaerPool(page, source, slug);
    assert.equal(hours[0].validTo, "2026-12-31");
    assert.equal(hours[1].validFrom, "2027-01-01");
    assert.equal(hours[1].week[4], null);
    assert.deepEqual(hours[1].week[5], hours[0].week[5]);
    assert.deepEqual(exceptions.find(item => item.from === "2027-01-01").intervals, []);
  }
  const { hours } = parseIsafjardarbaerPool(page, source, "sundholl-isafjardar");
  assert.equal(hours.length, 1);
  assert.equal(hours[0].validTo, "2027-05-31");
});

test("Ísafjörður: throws on a weekday/date mismatch and a missing Christmas row", () => {
  const wrongWeekday = page.replace("Þriðjudagur 22.des 13 - 20", "Miðvikudagur 22.des 13 - 20");
  assert.throws(() => parseIsafjardarbaerPool(wrongWeekday, source, "sundlaugin-a-flateyri"), /weekday mismatch/);
  const missingRow = page.replace("Þriðjudagur 29.des 13 - 20<br>", "");
  assert.throws(() => parseIsafjardarbaerPool(missingRow, source, "sundlaugin-a-flateyri"), /Missing Ísafjörður Christmas row: 2026-12-29/);
  assert.throws(() => parseIsafjardarbaerPool(page, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Ísafjörður: refresh descriptors cover 4 pools on one URL", () => {
  assert.equal(isafjardarbaerVenuesForRefresh().length, 4);
});

test("Ísafjörður: approved Friday 14–18 memo verifies three exact venues, not the fourth", {
  skip:process.env.IS_ISAFJORDUR_FRIDAY_LIVE!=="1",
},async()=>{
  const {fetchIsafjordurFridayEvidence,isafjordurFridayMemoUrl}=await import("../scripts/isafjardarbaer-pool-hours.mjs");
  const {refreshNordicCatalogue}=await import("../scripts/prepare-nordic-catalogue.mjs");
  const {readFile}=await import("node:fs/promises");
  const current={url:source.url,checkedAt:new Date().toISOString()};
  const extra=await fetchIsafjordurFridayEvidence({source:current});
  const response=await fetch(source.url,{redirect:"manual",signal:AbortSignal.timeout(10000)});
  assert.equal(response.status,200);
  const html=await response.text();
  const expected={
    "sundlaugin-a-flateyri":I(840,1080),
    "sundlaugin-a-sudureyri":I(840,1080),
    "sundlaugin-a-thingeyri":[...I(480,600),...I(840,1080)],
  };
  for (const [slug,windows] of Object.entries(expected)) {
    const parsed=parseIsafjardarbaerPool(html,current,slug,extra);
    assert.deepEqual(parsed.hours[1].week[4],windows);
    assert.deepEqual(parsed.exceptions.find(row=>row.from==="2027-01-01").intervals,[]);
    assert.equal(parsed.specialHours.url,isafjordurFridayMemoUrl);
    assert.throws(()=>parseIsafjardarbaerPool(html,current,slug,{...extra,memo:Buffer.from("changed")}),/Changed approved/);
    assert.throws(()=>parseIsafjardarbaerPool(html,current,slug,{...extra,council:extra.council.replace("Bæjarráð samþykkir tillögu","Ósamþykkt tillaga")}),/Changed approved/);
  }
  assert.equal(parseIsafjardarbaerPool(html,current,"sundholl-isafjardar",extra).specialHours,undefined);
  const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
  const ids=["is-sundlaugin-flateyri","is-sundlaugin-sudureyri","is-sundlaugin-thingeyri"];
  const snapshot={...seed,facilities:seed.facilities.filter(f=>ids.includes(f.id))};
  const result=await refreshNordicCatalogue(snapshot,{now:new Date(current.checkedAt),report:()=>{}});
  for (const [slug,windows] of Object.entries(expected)) {
    const section=result.facilities.find(f=>f.id==="is-"+slug.replace("-a-","-")).sections[0];
    assert.deepEqual(section.hours[1].week[4],windows);
    assert.deepEqual(section.sources.specialHours,{url:isafjordurFridayMemoUrl,checkedAt:current.checkedAt});
  }
});
