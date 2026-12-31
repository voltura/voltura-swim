import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { flaaPool, aukraPool, aukraJanuaryRoute, aukraJanuaryProgramme } from "../scripts/norwegian-flaa-aukra-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { hoursFor } from "../src/availability.ts";

const now = new Date("2026-12-11T20:30:00Z");
const checkedAt = now.toISOString();
const flaa = flaaPool.url(flaaPool.id);
const aukra = aukraPool.url(aukraPool.id);
const sessions = `<title>Svømmehall - Flå kommune</title><main><article><h1>Svømmehall</h1>
<p>Åpningstider tirsdager og fredager:<br>Kl. 17.45-18.45: Barn 0-12 år og foresatte<br>Kl. 18.45-20.00: Ungdom fra 13 år og voksne</p>
</article></main>`;
const holidays = `<title>Åpningstider i jul og nyttår - Flå kommune</title>
<main><article><h1>Åpningstider i jul og nyttår</h1><h2>Legekontoret</h2><p>24/12 STENGT</p>
<h2>Svømmehall</h2><p>Siste bading før jul og nyttår er fredag 18. desember 2026.</p>
<p>Bading starter opp igjen tirsdag 05.01.2027.</p><p><a href="${flaa.slice(0,-1)}">Svømmehall</a></p></article></main>`;
const rows = [
  ["måndag", "14.00-18.00 Leik-moro og familie", "18.00-19.30 Trening Aukra revmatikerforening"],
  ["tysdag", "06.30-10.00 Morgonsvømming", "10.00-11.00 Babysvømming", "16.00-17.30 Trening Aukra revmatikerforening"],
  ["onsdag", "14.00-15.00 Aktiv senior og Aktiv på dagtid", "17.00-20.00 Leik-moro og familie", "17.00-20.00 Mosjon"],
  ["torsdag", "06.30-10.00 Morgonsvømming"],
  ["fredag", "16.00-19.00 Leik-moro og familie", "16.00-19.00 Mosjon"],
  ["laurdag", "11.00-15.00 Leik-moro og familie"],
  ["søndag", "11.00-12.00 Babysvømming", "12.00-15.00 Leik-moro og familie"],
];
const programme = `<title>Svømmebasseng - Aukra kommune</title><main><article><h1>Svømmebasseng</h1>
<h2>Opningstider</h2><div><h3>Endra opningstider desember 2026</h3><ul>
<li>14. til 17. desember stengt grunna vedlikehald</li><li>18. til 22. desember vanlege opningstider</li>
<li>23. til 26. desember stengt</li>
<li>27. til 30 desember ope kl. 11.00-15.00 - Hinderløypa vert lagt ut 28. desember kl. 13.00-15.00</li>
<li>31. desember til 1. januar stengt</li></ul></div>
${rows.map(([day,...entries])=>`<div><button class="js-toggle-faq-button" aria-controls="${day}">${day}</button>
<div class="divFaqSvar" aria-hidden="true" id="${day}"><table><caption>Opningstider basseng ${day}</caption>
<tbody>${entries.map(entry=>`<tr><td>kl. ${entry.slice(0,11)}</td><td>${entry.slice(12)}</td></tr>`).join("")}</tbody>
</table></div></div>`).join("")}</article></main>`;
const snapshot = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url)));
snapshot.facilities = snapshot.facilities.filter(f=>[flaaPool.id,aukraPool.id].includes(f.id));
applyReviewedPhotos(snapshot.facilities);
const section = (catalogue, pool) => catalogue.facilities.find(f=>f.id===pool.id).sections[0];
function refresh(overrides = {}) {
  const pages = { [flaa]: sessions, [flaaPool.extraUrl]: holidays, [aukra]: programme, ...overrides };
  return refreshNordicCatalogue(snapshot, { now, report:()=>{},
    fetchImpl:async url=>new Response(pages[url], {status:pages[url] ? 200 : 404}) });
}

test("Flå keeps both age groups restricted and uses the independent Christmas notice", async () => {
  const s = section(await refresh(),flaaPool);
  const group = s.hours[0];
  assert.equal(s.sources.hoursSupplement.url,flaaPool.extraUrl);
  assert.deepEqual(group.week[1], [{start:1065,end:1125,restricted:true},{start:1125,end:1200,restricted:true}]);
  assert.deepEqual(group.week[4],group.week[1]);
  assert.deepEqual(hoursFor(s,group,"2026-12-22"),[]);
  assert.deepEqual(hoursFor(s,group,"2027-01-05"),group.week[1]);
});

test("Aukra separates club training, joint public sessions, maintenance and holiday swimming", async () => {
  const s = section(await refresh(),aukraPool);
  const group = s.hours[0];
  assert.equal(group.source.checkedAt,checkedAt);
  assert.equal(group.week[0].length,1);
  assert.equal(group.week[1][1].restricted,true);
  assert.deepEqual(group.week[2],[{start:1020,end:1200,note:"Familiebading og mosjon"}]);
  for (const date of ["2026-12-14","2026-12-17","2026-12-25","2027-01-01"]) assert.deepEqual(hoursFor(s,group,date),[]);
  assert.deepEqual(hoursFor(s,group,"2026-12-28"),[{start:660,end:900}]);
  assert.throws(()=>aukraPool.parse(programme,{url:aukra,checkedAt:"2027-01-01T23:00:00Z"},aukraPool.id),/edition/u);
});

test("missing Flå holiday page or competing Aukra notices retain last-good records", async () => {
  const failed = await refresh({[flaaPool.extraUrl]:null,[aukra]:programme.replace("</article>","<p>Stengt i dag</p></article>")});
  for (const pool of [flaaPool,aukraPool]) assert.deepEqual(section(failed,pool),section(snapshot,pool));
  for (const bad of [programme.replace("Mosjon","Klubb"),programme.replace("14. til 17.","14. til 18."),
    programme.replace('aria-controls="tysdag"','aria-controls="other"')]) {
    assert.throws(()=>aukraPool.parse(bad,{url:aukra,checkedAt},aukraPool.id),/review/u);
  }
  assert.throws(()=>flaaPool.parse(sessions,{url:flaa,checkedAt},flaaPool.id,holidays.replace("05.01.","07.01.")),/Christmas/u);
});

test("Aukra January edition is gated, keeps every old holiday and restricted audience, and requires both official pages",()=>{
  const facility=snapshot.facilities.find(f=>f.id===aukraPool.id);
  const review=new Date("2026-12-31T13:07:21.745Z"), source={url:aukra,checkedAt:review.toISOString()};
  assert.equal(aukraJanuaryRoute(facility,new Date(review.getTime()-1)),undefined);
  assert.equal(aukraJanuaryRoute(facility,new Date("2027-01-31T23:00:00Z")),undefined);
  assert.equal(aukraJanuaryRoute({...facility,operator:"Other"},review),undefined);
  const route=aukraJanuaryRoute(facility,review);
  assert.equal(route.extraUrl,"https://aukrakulturhus.no/bassenget");
  assert.throws(()=>route.parse(programme,source,aukraPool.id,"<h1>Different programme</h1>"),/needs review/u);
  const prior=aukraPool.parse(programme,source,aukraPool.id);
  // Build only the post-verification edition from the synthetic prior.
  // Both production fingerprints were checked independently against HTTPS.
  const next=aukraJanuaryProgramme(prior,source);
  assert.deepEqual(next.hours[0],prior.hours[0]);
  assert.deepEqual(next.hours[1].week,prior.hours[0].week);
  assert.equal(next.hours[1].validFrom,"2027-01-02");
  assert.equal(next.hours[1].validTo,"2027-01-31");
  assert.deepEqual(next.exceptions,prior.exceptions);
  assert.equal(next.hours[1].week[1][1].restricted,true);
  assert.equal(next.hours[1].week[6][0].restricted,true);
  assert.equal(next.hours[1].week[0].length,1);
  assert.equal(next.hoursSupplement.url,route.extraUrl);
  assert.match(next.visitNoteReplacement.after,/med 33 °C ved babysvømming/u);
  assert.match(next.visitNoteReplacement.after,/Kommunen oppgir/u);
});
