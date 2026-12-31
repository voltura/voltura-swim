import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { leviWaterWorldId, leviWaterWorldTourismUrl, leviWaterWorldUrl } from "../scripts/levi-water-world-pool-hours.mjs";

const operator = '<p><strong>Water World Levi</strong></p><p>Avoinna joka päivä klo 12–20<br>Sisäänpääsy viimeistään klo 19</p>' +
  '<p>Jouluaattona 24.12. avoinna klo 10–16</p><p>Aamu-uinti maanantaisin 18.1.–19.4.2027 klo 9–12. Sisäänpääsy klo 11 asti. Altailta poistuminen klo 12.<br>' +
  'Aamu-uinnin aikana käytössä kuntouintiallas, 2 lastenallasta, poreallas ja saunat.</p><p>Ailu Family Fun</p><p>Jouluaattona 24.12. avoinna klo 10–15</p>';
const tourism = '<h3>Ailu Family Fun</h3><p>Open daily 12.00 - 19.00.</p>' +
  '<h3><a href="https://www.levi.fi/en/services/water-world-levi/">Water World Levi</a></h3>' +
  '<p>Open daily 12.00 - 20.00. On Christmas eve 24.12. from 10.00 to 16.00. With normal opening time last entry before 19.00, you\'ll need to leave the pool half-hour before closing time.</p>';
const seed = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(venue => venue.id === leviWaterWorldId) };
};
const now = new Date("2026-12-10T12:00:00Z");
const collect = (snapshot, at = now, operatorPage = operator, tourismPage = tourism, tourismStatus = 200) =>
  refreshNordicCatalogue(snapshot, { now: at, report: () => {}, fetchImpl: async url => {
    assert.ok([leviWaterWorldUrl, leviWaterWorldTourismUrl].includes(url));
    return url === leviWaterWorldUrl ? new Response(operatorPage) : new Response(tourismPage, { status: tourismStatus });
  } });

test("Water World Levi separates ticket admission, pool exit and building time", async () => {
  const { facilities: [venue] } = await collect(await seed());
  const section = venue.sections[0];
  const swim = section.hours.find(hour => hour.kind === "swim");
  const plan = (date, minute, duration = 1) => section.hours.filter(h => h.kind === "swim").flatMap(h => plannedSwimWindows(section, h, now, { date, minute, duration }));
  assert.equal(swim.poolLength, undefined);
  assert.equal(swim.poolName, undefined);
  assert.deepEqual(plan("2026-12-18", 1139, 31), [{ start: 720, end: 1170, swimFrom: 1139, lastEntry: 1140 }]);
  assert.deepEqual(plan("2026-12-18", 1139, 32), []);
  assert.deepEqual(plan("2026-12-18", 1140), []);
  for (const date of ["2026-12-24", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"]) {
    assert.deepEqual(plan(date, 780), []);
    assert.equal(availability(venue, now, true, [section], { date, minute: 780 }).kind, "unconfirmed");
  }
  assert.equal(plan("2027-01-08", 780).length, 1);
  assert.deepEqual(plan("2027-01-09", 1220), []);
  assert.equal(plan("2027-01-18", 600).length, 1);
  assert.deepEqual(plan("2027-01-19", 600), []);
  assert.equal(plan("2027-02-01",600).length,1);
  assert.equal(plan("2027-04-19",600).length,1);
  assert.deepEqual(plan("2027-03-29",600),[]);
  assert.deepEqual(plan("2027-04-20",600),[]);
  assert.equal(section.hours.find(h=>h.label.startsWith("Aamu-uinti (")).validTo,"2027-04-19");
  assert.equal(section.hours.find(h=>h.label.startsWith("Water World")).validTo,"2027-01-31");

});

test("Water World Levi keeps the complete last-good record on missing or changed evidence", async () => {
  const prior = await collect(await seed());
  const later = new Date("2026-12-10T13:00:00Z");
  for (const [at, official, extra, status] of [
    [later, operator, tourism, 404],
    [later, operator.replace("viimeistään klo 19", "viimeistään klo 18"), tourism, 200],
    [later, operator.replace("24.12. avoinna klo 10–16", "24.12. avoinna klo 10–15"), tourism, 200],
    [later, operator, tourism.replace("half-hour", "quarter-hour"), 200],
    [later, operator, tourism.replaceAll("Water World Levi", "Levi Wellness Club"), 200],
    [new Date("2027-01-31T22:00:00Z"), operator, tourism, 200],
  ]) assert.deepEqual((await collect(prior, at, official, extra, status)).facilities[0], prior.facilities[0]);
});

test("Levi retires only the matching Christmas rows from both websites after the holiday", async () => {
  const prior = await collect(await seed());
  const current = new Date("2026-12-30T12:00:00Z");
  const hotel = operator.replace("<p>Jouluaattona 24.12. avoinna klo 10–16</p>", "");
  const guide = tourism.replace("On Christmas eve 24.12. from 10.00 to 16.00. ", "");
  const next = (await collect(prior,current,hotel,guide)).facilities[0].sections[0];
  const old = prior.facilities[0].sections[0];
  assert.equal(next.sources.hours.checkedAt,current.toISOString());
  assert.deepEqual(next.exceptions,old.exceptions);
  assert.deepEqual(next.hours,old.hours.map(group=>({...group,source:next.sources.hours})));
  for (const [at, first, second] of [
    [now,hotel,guide], [current,operator,guide], [current,hotel,tourism],
    [current,hotel.replace("klo 11 asti", "klo 10 asti"),guide],
    [current,hotel,guide.replace("half-hour", "quarter-hour")],
  ]) assert.deepEqual((await collect(prior,at,first,second)).facilities[0].sections[0],old);
});
