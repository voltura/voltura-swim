import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { hoursFor, noticeApplies } from "../src/availability.ts";
const ids = ["frenningebadet", "ostra-farsbadet", "hammenhogsbadet", "karlsrobadet"];
const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const release = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
const idsOnly = { facilities: release.facilities.filter(facility => ids.includes(facility.id)) };
const venue = id => registry.find(item => item.id === id);
const section = (facilities, id) => facilities.find(item => item.id === id).sections[0];
const retry = async (_name, run) => { try { return await run(); } catch { return undefined; } };
const collect = (bodies, prior = idsOnly, today = "2026-12-11") =>
  importRegistered(async url => {
    if (!bodies.has(url)) throw new Error("Unreached fixture source");
    return bodies.get(url);
  }, retry, prior, today + "T01:00:00Z", today);

const season = "<main><h1>Friluftsbad</h1><h2>Öppettider för 2026</h2><p>Sista insläpp är 30 minuter före stängning. Bassängerna stänger 15 minuter före stängning.</p>" +
  "<p>13 juni - 16 augusti</p><p>Måndag-söndag 09:00-17:00</p></main>";
const project = "<main><h2>Orebadet i Sjöbo</h2><p>En annan anläggning.</p><h2>Friluftsbaden i Frenninge och Lövestad</h2>" +
  "<p>På Frenningebadet och Östra Färsbadet är åtgärderna betydligt mer omfattande.<br>" +
  "Tidsplanen är att båda baden ska renoveras och vara klara att öppna inför säsongen 2028.</p></main>";
const hammen = "<main><h1>Friluftsbad</h1><p>Nedan finns våra friluftsbad som för närvarande har stängt för säsongen.</p>" +
  "<h2>Hammenhögsbadet</h2><p>Håller stängt sommaren 2026.</p></main>";
const hammenNews = "<main><h1>Hammenhögsbadet håller stängt sommaren 2026</h1></main>";
const days = ["Mån", "Tis", "Ons", "Tors", "Fre", "Lör", "Sön"];
const k = venue("karlsrobadet");
const kHours = '<main><time datetime="2026-12-01">1 december 2026</time>' +
  ["Äventyrsbadet", "Simhallen &amp; Undervisningsbassängen", "Reception"].map(title =>
    '<div class="c-accordion__item"><h3>' + title + '</h3><table><tr><th>Dag</th><th>Tid</th></tr>' +
    days.map(day => "<tr><td>" + day + "</td><td>10:00-19:00</td></tr>").join("") + "</table></div>").join("") + "</main>";
const kProject = "<main><ul><li>En mindre, tillfällig bastu finns att använda.</li><li>Tillgången till varmvattenbassängen är begränsad.</li>" +
  "<li>Det könsneutrala omklädningsrummet och tillhörande lyft kan inte användas.</li></ul>" +
  "<p>Målet är att de nya omklädningsrummen och den utökade relaxavdelningen ska kunna invigas efter totalrenoveringen i mitten av april 2027.</p></main>";
const vild = '<main><span class="c-notice__message">Vildforsen är avstängt tills vidare på grund av tekniska problem.</span></main>';
const pages = new Map([
  [venue(ids[0]).url, season], [venue(ids[1]).url, season], [venue(ids[0]).factsUrl, project],
  [venue(ids[2]).hoursUrl, hammen], [venue(ids[2]).url, hammen], [venue(ids[2]).visitPages[0].url, hammenNews],
  [k.hoursUrl, kHours], [k.url, "<main><h1>Karlsrobadet</h1></main>"],
  [k.visitPages[0].url, kProject], [k.visitPages[1].url, vild],
]);

test("municipal 2028 target leaves 2027 unknown and preserves dated season evidence", async () => {
  const snapshot = await collect(pages);
  for (const id of ids.slice(0, 2)) {
    const s = section(snapshot, id);
    assert.deepEqual([s.closure.from, s.closure.to], ["2026-08-17", "2026-12-31"]);
    assert.equal(noticeApplies(s.closure, "2027-06-15"), false);
    assert.equal(hoursFor(s, s.hours[0], "2027-06-15"), null);
    assert.ok(s.visit.notes.some(note => note.includes("säsongen 2028")));
    assert.equal(s.visit.links[0].url, venue(id).factsUrl);
    const fresh = parseRegistered(venue(id), season, project, "2027-06-15", "2027-06-15T01:00:00Z").sections[0];
    assert.equal(fresh.closure, undefined);
    assert.equal(hoursFor(fresh, fresh.hours[0], "2027-06-15"), null);
  }
  const h = section(snapshot, ids[2]);
  assert.deepEqual([h.closure.from, h.closure.to], ["2026-12-11", "2026-12-18"]);
  assert.match(h.visit.notes[0], /bara sommaren 2026/u);
  const later = parseRegistered(venue(ids[2]), hammen, hammen, "2027-06-15", "2027-06-15T01:00:00Z").sections[0];
  assert.equal(later.closure, undefined);
  const failed = await collect(new Map(), { facilities: snapshot }, "2026-12-12");
  for (const id of ids.slice(0, 3)) {
    assert.deepEqual(section(failed, id).closure, section(snapshot, id).closure);
    assert.deepEqual(section(failed, id).sources.hours, section(snapshot, id).sources.hours);
  }
  const legacyFailure = await collect(new Map());
  for (const id of ids.slice(0, 3)) {
    assert.equal(section(legacyFailure, id).closure, undefined);
    assert.deepEqual(section(legacyFailure, id).sources.hours, section(idsOnly.facilities, id).sources.hours);
  }
});

test("Karlsro reports scoped temporary notices without changing opening, amenities or access", async () => {
  const result = await collect(pages);
  const current = section(result, k.id);
  assert.equal(current.closure, undefined);
  const { visit } = current;
  assert.ok(visit.notes.some(note => /lyft inte kan användas/u.test(note)));
  assert.ok(visit.notes.some(note => /provisorisk bastu/u.test(note)));
  assert.ok(visit.notes.some(note => /varmvattenbassängen begränsad/u.test(note)));
  assert.ok(visit.notes.some(note => /mitten av april 2027. Datumet kan ändras/u.test(note)));
  assert.ok(visit.notes.some(note => /Vildforsen avstängd/u.test(note)), JSON.stringify(visit));
  const clearedPages = new Map(pages);
  clearedPages.set(k.visitPages[1].url, "<main><p>Vildforsen är öppen.</p></main>");
  const cleared = section(await collect(clearedPages, { facilities: result }), k.id);
  assert.ok(!cleared.visit.notes.some(note => note.includes("Vildforsen")));
  for (const key of ["hours", "exceptions", "pools", "amenities", "reservationOnly"]) {
    assert.deepEqual(cleared[key], current[key], key);
  }
  const expiredFailure = section(await collect(new Map(), { facilities: result }, "2027-01-18"), k.id);
  assert.ok(!expiredFailure.visit.notes.some(note => /Vildforsen|ombyggnaden|lyft/iu.test(note)));
  assert.deepEqual(expiredFailure.hours, current.hours);
  assert.deepEqual(expiredFailure.sources.hours, current.sources.hours);
});
