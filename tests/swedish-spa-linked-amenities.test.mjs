import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import { refreshRegisteredVisitPages } from "../scripts/registered.mjs";
import { hotelSpaBrowserSource } from "../scripts/hotel-spa-browser-source.mjs";

const stamp = "2026-12-31T16:45:00Z";
const byId = id => venues.find(venue => venue.id === id);
const safe = async (_, read) => { try { return await read(); } catch { return undefined; } };
const evidencePage = (url, html) => '<link rel="canonical" href="' + url + '">' + html;
const marstrand = "https://marstrands.se/traena";
const lundsbrunn = "https://www.lundsbrunn.se/aktiviteter/traning";
const vida = "https://www.sodraberget.se/spa/";
const lounge = "https://www.sodraberget.se/spa/spa-lounge";
const pages = new Map([
  [marstrand, evidencePage(marstrand, '<main><h1>Gymmet, bryggan eller klipporna</h1><p><br>GYM &amp; GRUPPTRÄNING | Alla dagar: 05.00-23.00*<br>I vårt gym gäller en åldersgräns på 16 år.</p></main>')],
  [lundsbrunn, evidencePage(lundsbrunn, '<p>I vår spa-byggnad Hedvigsdal finns ett välutrustat gym för kondition och styrka, med bland annat löpband, roddmaskin, konditionscykel, styrkemaskiner och fria vikter. Perfekt för dig som vill kombinera träning med avslappning.</p>')],
  [vida, '<main><section><h2>Unna dig ett årskort på VIDA Spa</h2><ul><li>Tillgång till vårt fina gym</li></ul></section></main>'],
  [lounge, '<h1>Spa Lounge — Bar</h1><p>All mat och dryck konsumeras i loungen, övre plan på VIDA Spa.</p>'],
]);
const read = async url => { if (!pages.has(url)) throw Error("not supplied"); return pages.get(url); };
test("Verified hotel amenity pages preserve separately scoped training and lounge access", async () => {
  for (const [id, urls] of [
    ["marstrands-havshotell-kontrasternas-spa", { gym: marstrand, classes: marstrand }],
    ["lundsbrunn-nova-spa", { gym: lundsbrunn }],
    ["sodra-berget-vida-spa", { gym: vida, cafe: lounge }],
  ]) {
    const venue = byId(id);
    const section = { amenities: {}, sources: { facts: { checkedAt: stamp } } };
    const filtered = { ...venue, spaAmenityPages: venue.spaAmenityPages.filter(page => Object.values(urls).includes(page.url)) };
    const offers = await refreshSpaAmenities(section, undefined, filtered, read, safe, stamp);
    for (const [key, url] of Object.entries(urls)) assert.deepEqual(offers[key], { available: true, source: { url, checkedAt: stamp } });
    await refreshRegisteredVisitPages(section, undefined, venue.visitPages.filter(page => Object.values(urls).includes(page.url)), read, safe, stamp.slice(0, 10));
    assert.equal(section.visit.notes.length, 1, id);
    assert.match(section.visit.notes[0], /Kontrollera/u);
    const wrongIdentity = async url => (await read(url)).replace(/<h1>[^<]+<\/h1>/u, "<h1>Annat hotell</h1>").replace(/rel="canonical" href="[^"]+"/u, 'rel="canonical" href="https://example.test/"').replace("Unna dig ett årskort på VIDA Spa", "Annat hotell");
    const wrong = await refreshSpaAmenities(section, undefined, filtered, wrongIdentity, safe, stamp);
    for (const key of Object.keys(urls)) assert.equal(wrong[key], undefined);
  }
});
test("The lounge reader is pinned to the current empty application shell and rejects its retired path", async () => {
  const title = "Hotell Södra Berget | Spa & Konferens i Sundsvall";
  const shell = '<title>' + title + '</title><script type="module" src="/assets/app-test.js"></script><body><div id="root"></div></body>';
  const render = async (url, spec) => { assert.equal(url, lounge); assert.equal(spec.marker, "h1"); return await read(url); };
  assert.equal(await hotelSpaBrowserSource(lounge, shell, render), pages.get(lounge));
  assert.equal(hotelSpaBrowserSource("https://www.sodraberget.se/spalounge", shell, render), undefined);
  assert.equal(hotelSpaBrowserSource(lounge, shell.replace(title, "Annat hotell"), render), undefined);
});
