import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { importRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const select = id => registry.find(venue => venue.id === id);
const van = select("vanningen"), hog = select("hoganas-sportcenter"), ros = select("rosengardsbadet");
const [inventory, renovation] = hog.visitPages;
const [mini] = van.visitPages;
const indoors = ros.visitPages.at(-1);
const notes = [mini, inventory, renovation, indoors].map(page => page.rules[0].text);
const week = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const table = text => "<table>" + week.map(day => "<tr><td>" + day + "</td><td>" + text + "</td></tr>").join("") + "</table>";
const miniPage = '<main><p>Minivattenlandet är stängt tillsvidare.</p><p>Bassängen är öppen för barn under sju år och har särskilda öppettider för allmänheten.</p>'
  + '<div class="sv-collapsible-content"><h3>Öppettider undervisningsbassängen</h3>' + table("12.00-14.00") + "</div></main>";
const pages = new Map([
  [van.hoursUrl, "<main>" + table("10.00-16.00 Lek och bad") + "<table></table></main>"],
  [mini.url, miniPage],
  [hog.hoursUrl, "<main>" + table("06.00-08.00 motionssim<br>13.00-17.00 bad för alla<br>09.00-10.00 Rehab-bad") + "</main>"],
  [inventory.url, "<main><ul><li>25 metersbassäng (hopptornsbassängen)</li><li>25 metersbassäng (gamlabassängen)</li><li>Barnbassängen, 12,5 meter lång</li><li>Multibassängen</li><li>Bubbelpool</li><li>Plaskbassängen (tillhör mellanbassängen)</li><li>Ångbastu</li></ul></main>"],
  [renovation.url, "<main><p>Under byggtiden är delar av anläggningen avstängda, men övriga delar av sportcentret håller öppet.</p><ul><li>Juni 2027 (planerat): Simhall och omklädningsrum öppnar igen.</li></ul></main>"],
  [ros.hoursUrl, "<main><p>Rosengårdsbadets utomhusbassäng håller öppet för allmänheten 1 juni–31 augusti.</p></main>"],
  [indoors.url, "<main><p>Rosengårds inomhusbad är öppet för föreningsverksamhet och simskola.</p><p>Rosengårdsbadets inomhusdel består av en 25-metersbassäng med 6 banor.</p></main>"],
]);
const allowed = new Set([...pages.keys(), van.name, hog.name, ros.name]);
const stamp = "2026-12-11T00:12:00Z";
const collect = async (overrides = new Map(), previous, date = "2026-12-11") => {
  const facilities = await importRegistered(async url => {
    const body = overrides.has(url) ? overrides.get(url) : pages.get(url);
    if (!body) throw new Error("Source unavailable");
    return body;
  }, async (label, run, fallback) => {
    if (!allowed.has(label)) return fallback;
    try { return await run(); } catch { return fallback; }
  }, previous, stamp, date);
  return { facilities };
};
const first = (catalogue, venue) => catalogue.facilities.find(facility => facility.id === venue.id).sections[0];

test("Skåne municipal visit notes do not change public swimming filters or pool records", async () => {
  const confirmed = await collect();
  const changed = await collect(new Map([
    [mini.url, miniPage.replace("Minivattenlandet är stängt tillsvidare.", "Minivattenlandet är öppet.")],
    [inventory.url, pages.get(inventory.url).replace("gamlabassängen", "nya bassängen")],
    [renovation.url, pages.get(renovation.url).replace("Juni 2027", "Juli 2027")],
    [indoors.url, pages.get(indoors.url).replace("är öppet för föreningsverksamhet och simskola", "har motionssim för allmänheten")],
  ]), confirmed);
  for (const [venue, expected] of [[van, [notes[0]]], [hog, [notes[1], notes[2]]], [ros, [notes[3]]]]) {
    const before = first(confirmed, venue), after = first(changed, venue);
    for (const note of expected) {
      assert.ok(before.visit.notes.includes(note));
      assert.ok(!after.visit?.notes.includes(note));
    }
    for (const key of ["hours", "exceptions", "pools", "closure", "notices", "booking", "reservationOnly"]) {
      assert.deepEqual(after[key], before[key], key);
    }
  }
  assert.ok(first(confirmed, van).hours.find(group => group.poolKind === "teaching").week[0][0].restricted);
  assert.equal(first(confirmed, hog).pools.length, 2);
  assert.match(notes[1], /beskriver bland annat Hopptornsbassängen, Gamlabassängen, Barnbassängen och Multibassängen/u);
  assert.ok(first(confirmed, ros).pools.every(pool => pool.length !== 25));
});

test("Skåne visitor notes retain last-good on failed source but planned month expires", async () => {
  const confirmed = await collect();
  const failed = await collect(new Map([mini.url, inventory.url, renovation.url, indoors.url].map(url => [url, null])), confirmed);
  for (const venue of [van, hog, ros]) assert.deepEqual(first(failed, venue).visit, first(confirmed, venue).visit);
  const later = await collect(new Map(), confirmed, "2027-07-01");
  assert.ok(!first(later, hog).visit.notes.includes(notes[2]));
});
