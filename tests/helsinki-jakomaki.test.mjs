import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { jakomakiId, jakomakiUrl, parseJakomakiPool } from "../scripts/helsinki-jakomaki-pool-hours.mjs";
import { plannedSwimWindows } from "../src/availability.ts";

const html = `<h3>Jakomäen uimahalli</h3>
<p>Syys- ja kevätkausi 2026-2027:
– ma
6.15-7.00 Aamu-uinti
14.00-15.45 varauksella "Naisten vuoro*"
15.45-17.30 varauksella "Naisten vuoro*"
– ma 17.45-19.30 Varattu "uimaseurat"
– ti
6.15-7.00 Aamu-uinti
14.00-16.00 varauksella "Naisten vuoro*"
16.00-18.00 varauksella "Naisten vuoro*"
– ti 18.00-20.00 varauksella "Naisten vuoro*"
– ke 14.00-19.30
– to
6.15-7.00 Aamu-uinti
14.00-19.30
– pe 14.00-19.30
– la-su
11.00-17.30
17.45-19.30 Varattu "uimaseurat"
Jouluaaton aatto: 23.12.2026 suljettu
Jouluaatto: 24.12.2026 suljettu
Joulupäivä: 25.12.2026 suljettu
Tapaninpäivä (toinen joulupäivä): 26.12.2026 suljettu
Uudenvuodenaatto: 31.12.2026 suljettu
Uudenvuodenpäivä: 1.1.2027 suljettu
Loppiainen: 6.1.2027 - 14.00-19.30 Auki normaalisti</p>
<p>Uintiaika päättyy kaikkina päivinä 30 min. kassan sulkemisen jälkeen

* Naisten vuorolle varataan paikka etukäteen. Lue lisää ja varaa vuoro "Naisten uimavuorojen varaaminen" -linkin kautta.</p>`;
const now = new Date("2026-12-10T21:15:40Z");
const getFixture = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(facility => facility.id === jakomakiId) };
};
const refresh = (data, body, time = now) => refreshNordicCatalogue(data, {
  now: time,
  fetchImpl: async url => {
    assert.equal(url, jakomakiUrl);
    return new Response(body, { status: 200 });
  },
  report: () => {},
});

test("Jakomäki keeps booked sessions out of ordinary swimming and respects checkout, club and holiday cutoffs", async () => {
  const candidate = await refresh(await getFixture(), html);
  const section = candidate.facilities[0].sections[0];
  const [entry, swim] = section.hours;
  assert.deepEqual(entry.week[0], [{ start: 375, end: 420 }]);
  assert.deepEqual(swim.week[0], [{ start: 375, end: 420 }]);
  const plan = (date, minute, duration) => plannedSwimWindows(section, swim, now, { date, minute, duration });
  assert.equal(plan("2026-12-14", 915, 30).length, 0);
  assert.equal(plan("2026-12-15", 1110, 30).length, 0);
  assert.equal(plan("2026-12-12", 1020, 45).length, 1);
  assert.equal(plan("2026-12-12", 1040, 30).length, 0);
  assert.equal(plan("2026-12-12", 1051, 10).length, 0);
  assert.equal(plan("2026-12-26", 720, 30).length, 0);
  assert.equal(plan("2027-01-06", 1155, 45).length, 1);
});

test("Jakomäki retains the last verified schedule when booked-session rules change", async () => {
  const prior = await refresh(await getFixture(), html);
  const changed = html.replace('17.45-19.30 Varattu "uimaseurat"', '17.15-19.30 Varattu "uimaseurat"');
  const result = await refresh(prior, changed, new Date("2026-12-11T21:15:40Z"));
  assert.deepEqual(result.facilities[0].sections[0], prior.facilities[0].sections[0]);
});

test("Jakomäki accepts an elapsed festive row being removed but not a future closure", () => {
  const current = html.replace(/Jouluaaton aatto: 23\.12\.2026 suljettu\nJouluaatto: 24\.12\.2026 suljettu\nJoulupäivä: 25\.12\.2026 suljettu\nTapaninpäivä \(toinen joulupäivä\): 26\.12\.2026 suljettu\n/u,"");
  const source = {url:jakomakiUrl,checkedAt:"2026-12-31T08:30:00Z"};
  const result = parseJakomakiPool(current,source);
  const swim = date => result.exceptions.find(e => e.kind === "swim" && e.from === date);
  assert.deepEqual(swim("2026-12-31").intervals,[]);
  assert.deepEqual(swim("2027-01-06").intervals,[{start:840,end:1200}]);
  assert.equal(swim("2026-12-24").unconfirmed,true);
  assert.throws(() => parseJakomakiPool(current.replace("Uudenvuodenpäivä: 1.1.2027 suljettu",""),source));
  assert.throws(() => parseJakomakiPool(current.replace("<p>Syys-","<p hidden>Syys-"),source));
});
