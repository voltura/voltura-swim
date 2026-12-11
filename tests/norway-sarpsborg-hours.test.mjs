import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { sarpsborgPool as sarpsborg } from "../scripts/norwegian-sarpsborg-pool-hours.mjs";
import { gaustadPool as gaustad } from "../scripts/norwegian-gaustad-pool-hours.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const at = new Date("2026-12-11T02:25:00Z");
const url = sarpsborg.url(sarpsborg.id);
const source = {url, checkedAt: at.toISOString()};
const fixture = await readFile(new URL("./fixtures/sarpsborg/no-sarpsborg-svommehall.html", import.meta.url), "utf8");
const scoped = sarpsborg.parse(fixture, source, sarpsborg.id);
const range = (start,end) => [{start,end}];
const openingNotices = [
  "<h2>24. desember</h2><p>Svømmehallen er åpen kl. 12 til 16.</p>",
  "<h2>24. desember</h2><p>Svømmehallen er åpen 12 til 16.</p>",
  "<h2>24. desember</h2><p>Vi holder <em>åpent</em> 12 til 16.</p>",
  "<h2>24. desember</h2><p>Vi vil åpne 12 til 16.</p>"
].map(notice => fixture.replace("</article>", notice + "</article>"));
const mutated = [
  ...openingNotices,
  fixture.replace("15 minutter før stengetid", "30 minutter før stengetid"),
  fixture.replace("19. desember:", "18. desember:"),
  fixture.replace("</article>", "<p>Midlertidig stengt resten av uken.</p></article>"),
  fixture.replace("</article>", "<h3>Fredag 11. desember</h3><p>Billettluka <b>stenger</b> tidligere enn vanlig.</p></article>"),
  fixture.replace("</article>", "<h3>Fredag 11. desember</h3><p>Ingen offentlig svømming.</p></article>"),
  fixture.replace("</article>", "<h2>Vanlige åpningstider:</h2></article>"),
  fixture.replace("<article", "<aside role='alert'><p>Fredag 11. desember stenger svømmehallen kl. 12.00.</p></aside><article"),
];

test("Sarpsborg publishes public windows with distinct admission and water cutoffs, not restricted sessions", () => {
  const [swim, entry] = scoped.hours;
  assert.equal(swim.facilityOnly,true);
  assert.equal(swim.poolName,undefined);
  assert.equal(swim.poolLength,undefined);
  assert.deepEqual(hoursFor(scoped, swim, "2026-12-17"), [{start:375,end:465},{start:900,end:1005}]);
  assert.deepEqual(hoursFor(scoped, entry, "2026-12-17"), [{start:375,end:420},{start:900,end:960}]);
  assert.deepEqual(hoursFor(scoped, swim, "2026-12-18"), range(960,1305));
  assert.deepEqual(hoursFor(scoped, swim, "2026-12-20"), range(660,885));
  assert.deepEqual(hoursFor(scoped, entry, "2026-12-20"), range(660,840));
  assert.match(swim.notes.join(" "), /Aldersgrenser|aldersgrenser/u);
});

test("Sarpsborg does not fall back on December 23, explicit holidays or after its edition", () => {
  for (const group of scoped.hours) {
    for (const date of ["2026-12-19","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
      assert.deepEqual(hoursFor(scoped,group,date), []);
    }
    assert.equal(hoursFor(scoped,group,"2026-12-23"),null);
    assert.equal(hoursFor(scoped,group,"2027-01-04"),null);
  }
  assert.deepEqual(plannedSwimWindows(scoped,scoped.hours[0],at,{ date:"2026-12-23",minute:900,duration:30 }),[]);
});

test("Sarpsborg rejects changed, competing and duplicate visible schedule evidence", () => {
  for (const html of mutated) { assert.notEqual(html,fixture); assert.throws(() => sarpsborg.parse(html,source,sarpsborg.id),/changed/u); }
  assert.throws(() => sarpsborg.parse(fixture,{...source,checkedAt:"2027-01-03T23:00:00Z"},sarpsborg.id),/edition/u);
});

test("wired collector keeps complete Sarpsborg last-good and advances the unrelated Gaustadbadet sibling", async () => {
  assert.equal(norwegianPools.filter(x=>x.id===sarpsborg.id).length,1);
  const old = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  old.facilities = old.facilities.filter(f=>[sarpsborg.id,gaustad.id].includes(f.id));
  delete old.cardThumbnails;
  const gaustadFixture = `<head><link rel="canonical" href="${gaustad.url(gaustad.id)}"></head>
<main><h1>Gaustadbadet svømmehall</h1>
<p>NB! Bassenget og badstuene stenger 30 minutter etter billettluka, garderobene stenger 60 minutter etter billettluka.</p>
<p>Publisert: 15. januar 2025 | Oppdatert: 08. desember 2026 kl. 13:00</p>
<p>AVVIKENDE ÅPNINGSTIDER - JUL OG NYTTÅR: Gaustadbadet holder stengt de følgende dagene: 24.12. / 25.12. / 26.12. (jul) 31.12. / 01.01. (nyttår) Vi holder åpent med vanlige åpningstider ellers.</p>
<p>ÅPNINGSTIDER BILLETTLUKA/INNGANG: TOR/FRE: 15:00-18:30 LØR/SØN: 11:00-15:30 MAN/TIR/ONS: STENGT Badstuene og bassenget stenger 30 minutter etter inngangen. Garderobene stenger 60 minutter etter inngangen.</p></main>`;
  const section = (doc,id) => doc.facilities.find(f=>f.id===id).sections[0];
  const run = (snapshot,now,body) => refreshNordicCatalogue(snapshot,{now,report(){},fetchImpl:async requested=>{
    assert.ok([url,gaustad.url(gaustad.id)].includes(requested), requested);
    return new Response(requested===url?body:gaustadFixture,{headers:{"content-type":"text/html"}});
  }});
  const first=await run(old,at,fixture);
  assert.equal(section(first,sarpsborg.id).hours.length,2);
  assert.deepEqual(section(first,sarpsborg.id).pools,section(old,sarpsborg.id).pools);
  const later=new Date("2026-12-11T03:00:00Z");
  for (const body of [openingNotices[0],openingNotices[1]]) {
    const next=await run(first,later,body);
    assert.deepEqual(section(next,sarpsborg.id),section(first,sarpsborg.id));
    assert.equal(section(next,gaustad.id).sources.hours.checkedAt,later.toISOString());
  }
});
