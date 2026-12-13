import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import photos from "../data/reviewed-photos.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import { collectAndrumOutdoorTemperature } from "../scripts/akersberg-spa.mjs";
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";

const stamp = "2026-12-13T04:30:00Z";
const next = "2026-12-13T05:30:00Z";
const date = stamp.slice(0, 10);
const select = id => venues.find(value => value.id === id);
const safe = async (_label, go) => { try { return await go(); } catch { return undefined; } };
const wrap = (url, body) => `<link rel="canonical" href="${url}">${body}`;
const offline = async () => { throw Error("HTTP 503"); };

test("Smögen publishes two bare-admission tiers but not robe fees or yoga package totals", async () => {
  const id = "smogens-hafvsbad", venue = select(id), rule = admission[id][0];
  const holder = { id, amenities: {}, hours: [], sources: { facts: {} } };
  const priced = wrap(rule.url, `<div class="wpb_wrapper"><p>Det går även att boka enbart entré till spa måndag-torsdag 295:-,<br>` +
    `fredag-söndag (samt röd dag + dag innan helgdag) 345:-<br>En kostnad på 50:- pp om man vill hyra morgonrock.</p></div>`);
  const facilities = [{ name: id, sections: [holder] }];
  await refreshAdmission(facilities, { [id]: admission[id] }, new Map(), async () => priced, safe, stamp, date);
  assert.deepEqual(holder.admission[0].prices, ["Det går även att boka enbart entré till spa måndag-torsdag 295:-,", "fredag-söndag (samt röd dag + dag innan helgdag) 345:-"]);
  const previous = structuredClone(holder);
  await refreshAdmission(facilities, { [id]: admission[id] }, new Map([[id, previous]]), offline, safe, next, date);
  assert.deepEqual(holder.admission, previous.admission);
  const classes = venue.spaAmenityPages.find(value => value.keys.includes("classes")).url;
  const found = await refreshSpaAmenities(holder, undefined, venue, async url => url === classes ? wrap(classes,
    '<div class="wpb_wrapper"><p>Övriga gäster är hjärtligt välkomna att boka yoga/pilates för en kostnad av 95:- per tillfälle.</p></div>') : offline(), safe, stamp);
  assert.equal(found.classes.available, true);
  assert.equal(found.babysim, undefined);
  assert.deepEqual(holder.hours, []);
});

test("VANN and Ritualspa temperatures stay with the named water features", () => {
  const fixtures = new Map([
    ["vann-spa", ['<div class="wpb_wrapper"><p>Här njuter du oavsett årstid av vackra vyer, salta vindar. Sitt i 39 gradiga källor medans snöflingorna virvlar ner.</p></div>', "Varma utomhuskällor", 39]],
    ["sankt-jorgen-park-spa", ['<main><ul><li><p>14° isvak</p></li></ul></main>', "Isvak i ritualspaet", 14]],
  ]);
  for (const [id, [html, name, temperature]] of fixtures) {
    const venue = select(id), cfg = venue.poolTemperatures, section = { pools: structuredClone(venue.pools) };
    refreshNamedPoolTemperatures(section, undefined, cfg, wrap(cfg.url, html), { url: cfg.url, checkedAt: stamp });
    const touched = section.pools.filter(pool => pool.temperatureSource);
    assert.deepEqual(touched.map(pool => [pool.name, pool.temperature]), [[name, [temperature, temperature]]]);
  }
});

test("The optional VANN and Smögen gallery views cannot replace existing card covers", () => {
  const ids = ["vann-spa", "smogens-hafvsbad"];
  const facilities = ids.map(id => ({ id, sections: [{ id, photos: [{ url: `https://example.test/${id}.jpg`, cover: true }] }] }));
  applyReviewedPhotos(facilities, photos);
  const covers = facilityThumbnails(facilities);
  for (const f of facilities) {
    assert.equal(covers.get(f.id).url, `https://example.test/${f.id}.jpg`);
    assert.equal(gallery(f).length, f.id === "vann-spa" ? 3 : 2);
    assert.ok(gallery(f).slice(1).every(p => p.cover === false && p.license.name.startsWith("CC BY-SA") && p.publisher.includes("Wikimedia Commons")));
  }
});


test("Andrum removes only the disputed outdoor temperature and retains an agreed marked value through outages", async () => {
  const id = "akersberg-andrum-spa", v = select(id), main = v.url, sister = v.factsUrl;
  const site = (url, t) => wrap(url, '<main><div data-id="cf424cd"><p>Inomhuspool 35°</p><p>Utomhuspool ' + t + '°</p></div></main>');
  const make = () => ({ id, pools: structuredClone(v.pools), visit: { notes: [], links: [] } });
  const a = make(), [inside, outside] = a.pools;
  outside.temperature = [37, 37];
  outside.temperatureSource = { url: main, checkedAt: stamp };
  await collectAndrumOutdoorTemperature(a, undefined, async u => site(u, u === main ? 37 : 35), safe, stamp);
  assert.deepEqual(inside.temperature, [35, 35]);
  assert.equal(outside.temperature, undefined);
  assert.match(a.visit.notes[0], /olika temperaturer/u);
  const b = make();
  await collectAndrumOutdoorTemperature(b, a, offline, safe, next);
  assert.deepEqual(b.visit, a.visit);
  const c = make();
  await collectAndrumOutdoorTemperature(c, b, async u => site(u, 36), safe, stamp);
  assert.deepEqual(c.pools[1].temperature, [36, 36]);
  assert.deepEqual(c.visit.notes, []);
  const d = make();
  await collectAndrumOutdoorTemperature(d, c, offline, safe, next);
  assert.deepEqual(d.pools[1], c.pools[1]);
  const e = make();
  await collectAndrumOutdoorTemperature(e, c, async u => u === main ? site(u, 37) : offline(), safe, next);
  assert.equal(e.pools[1].temperature, undefined);
});
