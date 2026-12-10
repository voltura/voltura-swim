import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const ids = ["vattenpalatset-lerum", "delphinenbadet"];
const [lerum, delphinen] = ids.map(id => registry.find(venue => venue.id === id));
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const general = '<main><div id="oppettider"><ul class="page-component-center-open-hours-item"><li><span>Bad</span></li><li><ul>' +
  days.map(day => '<li>' + day + ' 08.00-16.00</li>').join("") + '</ul></li></ul></div></main>';
const lerumPrimary = '<main><p>Badet är stängt för en längre renovering.</p></main>';
const lerumProject = '<main><div class="pagecontent"><div class="sv-text-portlet-content"><p>Badet i Vattenpalatset renoveras. Renoveringen startade våren 2025 och beräknas pågå till sommaren 2027.</p></div></div></main>';
const owner = '<main><div class="two-columnpage-content"><p>Delphinenbadet byggdes på 1960-talet som en del av studentbostadsområdet Delphi. Badet, som ägs av AF Bostäder, är en av Sveriges äldsta simhallar, och många Lundabor har tagit sina första simtag här. I dag är badet en del av Actics träningsanläggning på Delphi.</p>' +
  '<p>Efter nästan 60 år i drift har badet nått sin tekniska livslängd. Därför kommer bassängdelen av anläggningen att avvecklas. Vad lokalerna ska användas till framöver är ännu inte beslutat.</p>' +
  '<p>Badet kommer som längst att vara öppet till och med den 31 december 2027.</p></div></main>';
const [lp, dp] = [lerum, delphinen].map(v => v.visitPages[0].url);
const get = (snapshot, id) => snapshot.find(v => v.id === id).sections[0];
async function collect(prior = [], pages = new Map(), checked = "2026-12-11T00:00:00Z") {
  const attempts = new Set([lerum.name, delphinen.name]);
  return importRegistered(async url => {
    if (url === lerum.url) return lerumPrimary;
    if (url === delphinen.url) return general;
    if (pages.has(url)) return pages.get(url);
    throw new Error("Unavailable");
  }, async (label, read, fallback) => {
    if (!attempts.has(label) && !URL.canParse(label)) return fallback;
    try { return await read(); } catch { return fallback; }
  }, { facilities: prior }, checked, checked.slice(0, 10));
}

test("Lerum and Delphinen publish source-scoped predictions without changing current closure, hours or pools", async () => {
  const noNotes = await collect();
  const notes = await collect([], new Map([[lp, lerumProject], [dp, owner]]));
  for (const id of ids) {
    const added = get(notes, id), before = get(noNotes, id);
    for (const key of ["closure", "hours", "exceptions", "pools", "amenities"]) assert.deepEqual(added[key], before[key]);
  }
  const l = get(notes, lerum.id), d = get(notes, delphinen.id);
  assert.match(l.visit.notes.join(" "), /sommaren 2027.*datum.*inte bekräftat/u);
  assert.equal(l.closure.to, undefined);
  assert.match(d.visit.notes.join(" "), /ägs av AF Bostäder.*kan stänga tidigare.*31 december 2027.*inte gymmet/u);
  assert.equal(d.closure, undefined);
  assert.ok(d.hours.length > 0);
  assert.ok(l.visit.links.some(x => x.url === lp));
  assert.ok(d.visit.links.some(x => x.url === dp));
  const fallback = await collect(notes, new Map(), "2026-12-11T01:00:00Z");
  for (const id of ids) assert.deepEqual(get(fallback,id).visit, get(notes,id).visit);
  const changed = await collect(notes, new Map([[lp, lerumProject.replace("sommaren 2027", "hösten 2027")],
    [dp, owner.replace("31 december 2027", "31 januari 2028")]]), "2026-12-11T01:00:00Z");
  assert.doesNotMatch(get(changed,lerum.id).visit.notes.join(" "), /sommaren 2027/u);
  assert.doesNotMatch(get(changed,delphinen.id).visit.notes.join(" "), /31 december 2027/u);
  assert.match(get(changed,delphinen.id).visit.notes.join(" "), /ägs av AF Bostäder/u);
});
