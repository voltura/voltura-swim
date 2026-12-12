import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";

const seed = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
const fixtures = [
  ["ax-karingsund-resort", "sportgrupper", "gym",
    "<title>Sportgrupper | Käringsund Resort &amp; Conference</title><h1>Sportgrupper</h1>",
    "Njut av vårt eget gym som ligger i receptionsbyggnaden."],
  ["ax-mariebad", "vattengymnastik", "classes",
    "<title>Vattengymnastik | Ålands Motionsförening</title><h1>Vattengymnastik</h1>",
    "Vattenpilates ordnas i terapibassängen på Mariebad"],
  ["ax-hotell-adlon", "adlon-pizzeria-sportbar", "cafe",
    "<title>Adlon Pizzeria &amp; sportbar | Ålandhotels</title><h1>Adlon Pizzeria &amp; Sportbar</h1>",
    "Hotell Adlons restaurang är Ålands enda sportbar som också serverar de bästa pizzorna."],
  ["ax-hotell-savoy", "mat-dryck", "cafe",
    "<title>Mat &amp; dryck | Ålandhotels</title><h1>Mat &amp; dryck</h1>",
    "Hotellet har en lobbybar med drycker och lättare snacks. Vi kan servera måltider för förbokade grupper mot förfrågan. Välkommen med din förfrågan! Kontakta Hotell Savoy"],
  ["ax-havsvidden-poolhus", "restaurang", "cafe",
    "<title>Restaurang på Åland | Havsvidden | Havsvidden</title>",
    "I hjärtat av Havsviddens restaurang pulserar kärleken till åländska smaker och lokala råvaror."],
  ["ax-havsvidden-poolhus", "aktiviteter", "hotTub",
    "<title>Aktiviteter | Havsvidden</title>",
    "Rökbastu och badtunna – för privat avkoppling Att boka vår rökbastu och vedeldade badtunna är ett sätt att uppleva något utöver det vanliga."],
];
const checkedAt = "2026-12-12T09:05:00Z";
for (const [id, slug, field, header, statement] of fixtures) {
  test(`Åland ${id} requires its own visible ${field} evidence and preserves access rules`, () => {
    const venue = seed.facilities.find(f => f.id === id);
    const page = amenityPages("ax", venue).find(p => p.url.endsWith("/" + slug));
    assert.ok(page);
    const before = venue.sections[0];
    const section = structuredClone(before);
    const apply = (body, time = checkedAt) => applyAmenityPage(page, section, header + "<main>" + body + "</main>", time);
    apply("<p hidden>" + statement + "</p>");
    if (slug === "sportgrupper") apply("Idrottsparken i Mariehamn har ett utegym.");
    if (slug === "vattengymnastik") apply(statement.replace("Mariebad", "Godby"));
    if (slug === "mat-dryck") apply(statement.replace("Savoy", "Adlon"));
    if (slug === "aktiviteter") apply("Med privat bastu och/eller jacuzzi i de flesta enheter");
    assert.deepEqual(section, before);
    apply(statement);
    apply(statement, "2026-12-12T10:00:00Z");
    const confirmed = { available: true, source: { url: page.url, checkedAt } };
    assert.deepEqual(section, { ...before, amenities: { ...before.amenities, [field]: confirmed } });
    section.amenities[field] = { available: false };
    apply(statement);
    assert.deepEqual(section.amenities[field], { available: false });
  });
}
