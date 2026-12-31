import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parseMulathingPool, mulathingVenuesForRefresh } from "../scripts/mulathing-pool-hours.mjs";
import { assertVisibleIcelandHoursDocument } from "../scripts/iceland-operating-notices.mjs";

const source = { url: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod", checkedAt: "2026-12-08T10:00:00Z" };

const section = (seasonLabel, lines) => `<p><strong>${seasonLabel}</strong></p><ul>${lines.map(line => `<li>${line}</li>`).join("")}</ul>`;

// Captured page text, 2026-12-08 (page updated 08 Sep 2026).
const page = `<main>
<h2>Íþróttamiðstöðin og sundlaugin á Djúpavogi</h2>
<h3>Opnunartími</h3>
${section("Vetraropnun, 1. september til 15. júní", ["Virka daga: kl. 7:00 - 20:15", "Laugardaga: kl. 11:00 - 15:00", "Lokað á sunnudögum"])}
${section("Sumaropnun, 15. júní til 31. ágúst", ["Virka daga: kl. 7:00 - 20:15", "Laugardaga: kl. 10:00 - 18:00", "Sunnudaga: kl. 10:00 - 18:00"])}
<h2>Íþróttamiðstöðin, sundlaugin og Héraðsþrek á Egilsstöðum</h2>
<h3>Opnunartími Sundlaug</h3>
${section("Vetraropnun, 1. september til 31. maí", ["Virka daga: kl. 6:30 - 20:30", "Helgar: kl. 9:00 - 17:00"])}
${section("Sumaropnun, 1. júní til 31. ágúst", ["Virka daga: kl. 6:30 - 21:30", "Helgar: kl. 9:00 - 17:00"])}
<h3>Opnunartími Héraðsþrek</h3>
${section("Vetraropnun, 1. september til 31. maí", ["Mánudaga - fimmtudaga: kl. 6:30 - 22:00", "Föstudaga: kl. 6:30 - 20:30", "Helgar: kl. 9:00 - 17:00"])}
${section("Sumaropnun, 1. júní til 31. ágúst", ["Virka daga: kl. 6:30 - 21:30", "Helgar: kl. 9:00 - 17:00"])}
<h2>Sundhöll Seyðisfjarðar</h2>
<h3>Opnunartími</h3>
${section("Vetraropnun, 1. september til 31. maí", ["Mánudaga, miðvikudaga og föstudaga: kl. 7:00 - 11:00 og 16:00 - 20:00", "Þriðjudaga og fimmtudaga: kl. 7:00 - 11:00", "Laugardaga: kl. 11:00 - 14:00", "Sunnudaga: Lokað"])}
${section("Sumaropnun, 1. júní til 31. ágúst", ["Virka daga: kl. 7:00 - 11:00 og 16:00 - 20:00", "Laugardaga: kl. 11:00 - 14:00", "Sunnudaga: Lokað"])}
<h2>Íþróttamiðstöðin Seyðisfirði</h2>
<p>Íþróttamiðstöðin er á Austurvegi 4. Hér er íþróttasalur og líkamsrækt — ekki sundlaug.</p>
</main>`;

const I = (start, end) => [{ start, end }];

test("Múlaþing: all three pools parse with captured winter weeks", () => {
  const djupivogur = parseMulathingPool(page, source, "djupivogur");
  assert.deepEqual(djupivogur.hours[0].week, [I(420, 1215), I(420, 1215), I(420, 1215), I(420, 1215), I(420, 1215), I(660, 900), []]);
  assert.equal(djupivogur.hours[0].label, "Opnunartími");
  assert.ok(djupivogur.exceptions.every(exception => exception.unconfirmed === true));

  const egilsstadir = parseMulathingPool(page, source, "egilsstadir");
  assert.deepEqual(egilsstadir.hours[0].week, [I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230), I(390, 1230), I(540, 1020), I(540, 1020)]);
  // Gym hours are asserted, not emitted: only the swim timetable is returned.
  assert.equal(egilsstadir.hours.length, 1);
  assert.equal(egilsstadir.hours[0].label, "Opnunartími Sundlaug");

  const seydisfjordur = parseMulathingPool(page, source, "seydisfjordur-sundholl");
  const morning = { start: 420, end: 660 };
  const evening = { start: 960, end: 1200 };
  assert.deepEqual(seydisfjordur.hours[0].week, [
    [morning, evening], [morning], [morning, evening],
    [morning], [morning, evening], [{ start: 660, end: 840 }], [],
  ]);
});

test("Múlaþing: a changed gym block throws (asserted, not emitted)", () => {
  const changedGym = page.replace("Mánudaga - fimmtudaga: kl. 6:30 - 22:00", "Mánudaga - fimmtudaga: kl. 6:30 - 21:00");
  assert.throws(() => parseMulathingPool(changedGym, source, "egilsstadir"), /gym hours changed/);
});

test("Múlaþing: throws on a missing winter season and an incomplete week", () => {
  const noWinter = page.replace("Vetraropnun, 1. september til 15. júní", "Haustopnun, 1. september til 15. júní");
  assert.throws(() => parseMulathingPool(noWinter, source, "djupivogur"), /Missing/);
  const missingDay = page.replace("<li>Lokað á sunnudögum</li>", "");
  assert.throws(() => parseMulathingPool(missingDay, source, "djupivogur"), /Incomplete/);
  assert.throws(() => parseMulathingPool(page, source, "sundlaug-akureyrar"), /Unknown/);
});

test("Múlaþing: refresh descriptors cover 3 pools on one URL", () => {
  assert.equal(mulathingVenuesForRefresh().length, 3);
  assert.ok(mulathingVenuesForRefresh().every(pool => pool.url === source.url));
});

test("Múlaþing parks menu item does not obscure the timetable or suppress real pool notices", () => {
  const menu = `<meta property="og:url" content="https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod">
    <aside><div class="box box_sitemap"><ul class="menu">
      <li><a href="/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod"><span>Sundlaug og íþróttahús</span></a></li>
      <li><a href="/is/thjonusta/umhverfi/opin-svaedi-og-gardar"><span>Opin svæði og garðar</span></a></li>
    </ul></div></aside>`;
  const html = assertVisibleIcelandHoursDocument(menu + page);
  for (const {slug} of mulathingVenuesForRefresh()) {
    assert.deepEqual(parseMulathingPool(html, source, slug), parseMulathingPool(page, source, slug));
  }
  for (const changed of [
    menu.replace("garðar", "garðar. Sundlaugin er lokuð"),
    menu.replace("</ul>", "<li>Sundlaug lokuð vegna viðhalds</li></ul>"),
    menu.replace("</aside>", '<img alt="Sundlaug lokuð"></aside>'),
    menu.replace("<aside>", '<aside role="alert">'),
    menu.replace("www.mulathing.is", "example.org"),
  ]) assert.throws(() => assertVisibleIcelandHoursDocument(changed + page), /Competing visible/);
});

const holidayUrl = "https://www.mulathing.is/is/frettir/opnunartimi-og-thjonusta-yfir-hatidirnar";
const list = (...rows) => '<ul>' + rows.map(row=>'<li>'+row+'</li>').join("") + '</ul>';
const holiday = '<title>Opnunartími og þjónusta yfir hátíðirnar | Múlaþing</title>' +
 '<link rel="canonical" href="/is/frettir/opnunartimi-og-thjonusta-yfir-hatidirnar">' +
 '<main><h1>Opnunartími og þjónusta yfir hátíðirnar</h1><div class="news-info"><span class="date">22.12.2026</span></div><div class="entryContent">' +
 '<h3>Íþróttamannvirki</h3><p>Sundlaugin á Egilsstöðum</p>' +
 list("23. desember - Opið 6:30 – 17:00") +
 list("Frá 24. desember til og með 26. desember - Lokað") +
 list("Frá 27. desember til og með 30. desember - Hefðbundinn opnunartími") +
 list("31. desember - Opið 9:00 – 12:00") + list("1. janúar 2027 - Lokað") +
 '<p>Sundlaugin á Seyðisfirði</p>' + list("23. desember - Opið 7:00 – 11:00 og 16:00 – 20:00") +
 list("Frá 24. desember til og með 27. desember - Lokað") +
 list("Frá 28. desember til og með 30. desember - Hefðbundinn opnunartími") +
 list("Frá 31. desember til og með 1. janúar 2027 - Lokað") +
 '<p>Íþróttamiðstöðin Seyðisfirði</p>' + list("31. desember - Opið 9:00 – 11:00") +
 '<p>Héraðsþrek</p>' + list("31. desember - Opið 10:00 – 16:00") +
 '<p>Íþróttamiðstöðin á Djúpavogi</p>' + list("Frá 28. desember til og með 30 desember - Opið 7:00 - 20:15",
 "Frá 31. desember til og með 1. janúar 2027 - Lokað") +
 '<h3>Dagdvöl</h3><p>Íþróttamiðstöðin á Djúpavogi</p>' + list("31. desember - Opið 8:00 – 16:00") +
 '</div></main>';
const active = { ...source, checkedAt:"2026-12-31T15:15:00Z" };

test("Múlaþing holiday bulletin scopes three programmes to their named pools", () => {
  for (const [slug, intervals] of [["egilsstadir", I(540,720)], ["seydisfjordur-sundholl", []], ["djupivogur", []]]) {
    const result = parseMulathingPool(page, active, slug, holiday);
    assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-31").intervals, intervals);
    assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-01").intervals, []);
    assert.deepEqual(result.specialHours,{url:holidayUrl,checkedAt:active.checkedAt});
    assert.throws(()=>parseMulathingPool(page,active,slug), /Missing published/);
    const after = parseMulathingPool(page, {...active,checkedAt:"2027-01-02T00:00:00Z"},slug);
    assert.equal(after.preserveExistingExceptions,true);
  }
  const djup = parseMulathingPool(page,active,"djupivogur",holiday);
  assert.equal(djup.exceptions.find(e=>e.from==="2026-12-24").unconfirmed,true);
  assert.deepEqual(djup.exceptions.find(e=>e.from==="2026-12-30").intervals,I(420,1215));
  const seyd = parseMulathingPool(page,active,"seydisfjordur-sundholl",holiday);
  assert.deepEqual(seyd.exceptions.find(e=>e.from==="2026-12-23").intervals,[{start:420,end:660},{start:960,end:1200}]);
  assert.deepEqual(seyd.exceptions.find(e=>e.from==="2026-12-27").intervals,[]);
  for(const changed of [
    holiday.replace("22.12.2026","22.12.2025"),
    holiday.replace("/is/frettir/opnunartimi-og-thjonusta-yfir-hatidirnar",""),
    holiday.replace("<p>Sundlaugin á Seyðisfirði</p>","<p hidden>Sundlaugin á Seyðisfirði</p>"),
    holiday.replace("<li>23. desember - Opið 7:00","<li hidden>23. desember - Opið 7:00"),
    holiday.replace("Frá 24. desember til og með 27. desember","Frá 24. desember til og með 26. desember"),
    holiday.replace("Sundlaugin á Seyðisfirði","Íþróttamiðstöðin Seyðisfirði"),
  ]) assert.throws(()=>parseMulathingPool(page,active,"seydisfjordur-sundholl",changed));
});

test("Múlaþing shares one live supplement, validates venue identity and keeps regular hours", async () => {
  const {refreshNordicCatalogue}=await import("../scripts/prepare-nordic-catalogue.mjs");
  const {hoursFor}=await import("../src/availability.ts");
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
  const ids=["is-sundlaug-egilsstada","is-sundholl-seydisfjardar","is-sundlaugin-djupavogi"];
  const snapshot={...seed,facilities:seed.facilities.filter(f=>ids.includes(f.id)),cardThumbnails:undefined};
  const data = new Map([[source.url,page],[holidayUrl,holiday]]),requests=[];
  const now=new Date(active.checkedAt);
  const run=(previous,at,log)=>refreshNordicCatalogue(previous,{reviewedSeed:snapshot,now:at,report:()=>{},fetchImpl:async url=>{
    if(!data.has(url))throw Error("unrelated fixture");
    log.push(url);
    return Object.defineProperty(new Response(data.get(url),{headers:{"content-type":"text/html"}}),"url",{value:url});
  }});
  const result=await run(snapshot,now,requests);
  assert.equal(requests.filter(u=>u===holidayUrl).length,1);
  const get=(catalogue,id)=>catalogue.facilities.find(f=>f.id===id).sections[0];
  for(const id of ids){
    const sec=get(result,id);
    assert.equal(sec.sources.hours.checkedAt,now.toISOString());
    assert.deepEqual(hoursFor(sec,sec.hours[0],"2027-01-01","is"),[]);
    assert.equal(sec.sources.specialHours.url,holidayUrl);
  }
  assert.deepEqual(hoursFor(get(result,ids[0]),get(result,ids[0]).hours[0],"2026-12-31","is"),I(540,720));
  const next=await run(result,new Date("2027-01-02T00:00:00Z"),[]);
  for(const id of ids)assert.deepEqual(get(next,id).exceptions,get(result,id).exceptions);
});
