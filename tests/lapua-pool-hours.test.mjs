import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { lapuaPools } from "../scripts/lapua-pool-hours.mjs";

const [la] = lapuaPools;
// After the seeded programme proof (2026-12-13T12:00Z): a collector
// replay must be fresher than the seed proof it replaces.
const at = new Date("2026-12-13T13:00:00Z");
const stamp = {url:la.url,checkedAt:at.toISOString()};
const venue = `<link rel="canonical" href="https://lapua.fi/kulttuuri-vapaa-aika-ja-matkailu/liikuntapalvelut/virkistysuimala-sateenkaari/">
<header><h1>Virkistysuimala Sateenkaari</h1></header><main><div class="reader-column">
<div class="col-table col-content"><h2>Poikkeukset aukioloaikoihin ja toimintoihin</h2>
<p>TIEDOTE: Virkistysuimala Sateenkaaren uimahallin ja kuntosalin lippujen käyttöoikeus uudessa uimahallissa. Lisätietoja tästä linkistä</p>
<table><tr><th>Virkistysuimala Sateenkaari</th><th></th></tr>
<tr><td>Ti 22.12.</td><td>Avoinna klo 6.00 - 18.00</td></tr>
<tr><td>Ke 23.12. (Joulunaika)</td><td>Suljettu</td></tr>
<tr><td>To 24.12. (Joulu)</td><td>Suljettu</td></tr>
<tr><td>Pe 25.12. (Joulupäivä)</td><td>Suljettu</td></tr>
<tr><td>La 26.12. (Tapaninpäivä)</td><td>Suljettu</td></tr>
<tr><td>Su 27.12.</td><td>Avoinna klo 10.00 - 18.00</td></tr>
<tr><td>Ke 30.12.</td><td>Avoinna 8.00 - 18.00</td></tr>
<tr><td>To 31.12. (Uudenvuodenaatto)</td><td>Suljettu</td></tr>
<tr><td>Pe 1.1. (Uudenvuodenpäivä)</td><td>Suljettu</td></tr>
<tr><td>Ti 5.1. (Loppiaisaatto)</td><td>Avoinna 6.00 - 18.00</td></tr>
<tr><td>Ke 6.1. (Loppiainen)</td><td>Suljettu</td></tr></table></div>
<div class="col-table col-content"><p>Kassa ja palvelupiste suljetaan aina tunti ennen sulkemisaikaa.</p></div>
<div class="col-table col-content"><h2>Virkistysuimala Sateenkaari ja kuntosali</h2>
<p>Hinnasto 1.1.2026 alkaen tästä linkistä</p>
<p>Aikuiset 6,50 €<br>Työttömät 4,00 €<br>Eläk.,inval. 4,00 €<br>Opisk.,varusm. 4,00 €<br>Lapset 6-16 v. 4,00 €</p>
<p>Alle 6-v. lapset veloituksetta maksavan aikuisen seurassa.<br>Maksuvälineenä käyvät myös Epassi ja Edenred</p>
<p>Altaat ja saunat</p>
<p>Virkistysuimala SATEENKAARESSA on suomalaiset saunat, yhteinen höyrysauna, poreallas, kylmäallas, lasten leikkiallas, opetusallas ja iso allas (25m) sekä virtuaalinen vesijumppanäyttö. Isosta altaasta löytyy myös ponnahduslauta (1m), sekä torni (3m).</p>
<p>Sunnuntaisin 6.9.2026 alkaen lasten opetusaltaan veden lämpötila normaalia lämpimämpi, + 30 astetta.</p>
<p>Virkistysuimala Sateenkaaren ja Urheilutalon<br>Liikuntaryhmien lukujärjestys avaa tästä</p>
<p>Kuntosalin varaukset nähtävillä tilavarausjärjestelmästä:<br>https://lapua.tilamisu.fi/fi/locations/50</p>
<p>Meillä on käytössä Kaikukortti! Lue lisää tästä.</p>
<table><tr><th>Uimahalli avoinna:</th><th></th></tr>
<tr><td>Ma</td><td>klo 08.00 - 21.00</td></tr>
<tr><td>Ti</td><td>klo 06.00 - 21.00</td></tr>
<tr><td>Ke - Pe</td><td>klo 08.00 - 21.00</td></tr>
<tr><td>La</td><td>klo 12.00 - 18.00</td></tr>
<tr><td>Su</td><td>klo 12.00 - 18.00</td></tr>
<tr><td>Palvelupiste suljetaan tuntia aikaisemmin.</td><td></td></tr>
<tr><td>Tarkista poikkeusaikataulut sivun yläosasta!</td><td></td></tr></table></div>
<div class="col-table col-content"><h2>Virkiän kilpauimareiden harjoitusvuorot:</h2>
<table><tr><th></th><th></th><th></th></tr><tr><td>Lauantai</td><td>klo 09 - 12</td><td>koko halli</td></tr></table></div>
<div class="col-table col-content"><p>Meidät löytää nyt myös facebookista! Klikkaa ja tykkää!</p></div>
</div><p>Urheilukatu 6, 62100 Lapua</p></main>`;
const span = (s,d,i=0)=>hoursFor(s,s.hours[i],d)?.map(({start,end})=>[start,end]);
test("Lapua facility week to close, entry close-60, no invented swim-end",()=>{
  assert.equal(finnishPools.filter(entry=>entry.id===la.id).length,1);
  const s=la.parse(venue,stamp,la.id);
  assert.deepEqual(span(s,"2026-12-14"),[[480,1260]]);
  assert.deepEqual(span(s,"2026-12-15"),[[360,1260]]);
  assert.deepEqual(span(s,"2026-12-15",1),[[360,1200]]);
  assert.deepEqual(span(s,"2026-12-19"),[[720,1080]]);
  assert.deepEqual(span(s,"2026-12-19",1),[[720,1020]]);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.match(s.hours[0].notes[0],/Uintiajan päättymistä ei ole ilmoitettu/u);
  // facilityOnly must never confirm a swim-until-close arrival.
  assert.deepEqual(plannedSwimWindows(s,s.hours[0],at,{date:"2026-12-14",minute:1230,duration:20}),[]);
});
test("Lapua Christmas exceptions exact; unlisted 28.12 keeps regular week",()=>{
  const s=la.parse(venue,stamp,la.id);
  assert.deepEqual(span(s,"2026-12-22"),[[360,1080]]);
  assert.deepEqual(span(s,"2026-12-22",1),[[360,1020]]);
  for(const d of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"]) {
    assert.deepEqual(span(s,d),[],d);
    assert.deepEqual(span(s,d,1),[],d);
  }
  assert.deepEqual(span(s,"2026-12-27"),[[600,1080]]);
  assert.deepEqual(span(s,"2026-12-28"),[[480,1260]]);
  assert.deepEqual(span(s,"2026-12-30"),[[480,1080]]);
  assert.deepEqual(span(s,"2027-01-05"),[[360,1080]]);
  assert.deepEqual(span(s,"2027-01-07"),[[480,1260]]);
  assert.equal(s.hours[0].validTo,"2027-01-31");
});
test("Lapua rejects competing notices and any bound-text change",()=>{
  const notice="<p>24.12. uimahalli on avoinna klo 12.</p>";
  assert.throws(()=>la.parse(venue.replace("Meidät löytää",notice+"Meidät löytää"),stamp,la.id),/competing/);
  assert.throws(()=>la.parse(venue.replace("Altaat ja saunat","Uimahalli on suljettu toistaiseksi. Altaat ja saunat"),stamp,la.id),/prices and amenities/);
  assert.throws(()=>la.parse(venue.replace("tunti ennen sulkemisaikaa","30 minuuttia ennen sulkemisaikaa"),stamp,la.id),/cashier/);
  assert.throws(()=>la.parse(venue.replace("Avoinna klo 10.00 - 18.00","Avoinna klo 10.00 - 16.00"),stamp,la.id),/timetable/);
  assert.throws(()=>la.parse(venue.replace("uudessa uimahallissa","uudessa uimahallissa 1.2. alkaen"),stamp,la.id),/ticket-transfer/);
  assert.throws(()=>la.parse(venue.replace("Virkistysuimala Sateenkaari</h1>","Uusi uimahalli</h1>"),stamp,la.id),/identity/);
  assert.throws(()=>la.parse(venue,{url:la.url,checkedAt:"2027-02-01T03:30:00Z"},la.id),/edition/);
});
test("Lapua visitor overlay and admission follow the bound paragraphs",async()=>{
  const raw=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  const facility=raw.facilities.find(f=>f.id===la.id);
  assert.equal(la.matches(facility,facility.sections[0]),true);
  const {fields}=la.visitor(facility.sections[0],stamp);
  assert.deepEqual(Object.entries(fields.amenities).filter(([,a])=>a.available===true).map(([k])=>k).sort(),
    ["babysim","classes","divingTower","gym","hotTub","relaxArea","sauna"]);
  assert.ok(Object.entries(fields.amenities).filter(([k,a])=>k!=="babysim"&&a.available===true)
    .every(([,a])=>a.source.url===la.url));
  // Babysim is a preserved seed fact from suomi.fi, not bound-paragraph evidence.
  assert.deepEqual(fields.amenities.babysim,{available:true,source:{
    url:"https://www.suomi.fi/palvelut/palvelupiste/lapuan-uimahalli-lapuan-kaupunki",
    checkedAt:"2026-12-13T12:00:00.000Z"}});
  // Seed admission is richer than the bound-paragraph offer; visitor must not overwrite it.
  assert.equal(fields.admission,undefined);
  assert.ok(facility.sections[0].admission[0].prices.includes("Aikuiset 6,50 €"));
});
test("Collector keeps Lapua last good and timestamp on a competing notice",async()=>{
  const raw=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  const seed={...raw,facilities:raw.facilities.filter(f=>f.id===la.id)};
  const run=(snapshot,now,h)=>refreshNordicCatalogue(snapshot,{now,report(){},fetchImpl:async url=>{
    assert.equal(url,la.url);return new Response(h);
  }});
  const base=await run(seed,at,venue);
  assert.equal(base.facilities[0].sections[0].sources.hours.checkedAt,at.toISOString());
  assert.equal(base.facilities[0].sections[0].amenities.divingTower.available,true);
  const after=await run(base,new Date("2026-12-14T03:30:00Z"),
    venue.replace("Meidät löytää","<p>24.12. uimahalli avautuu klo 12.</p>Meidät löytää"));
  assert.deepEqual(after.facilities[0].sections[0],base.facilities[0].sections[0]);
});

