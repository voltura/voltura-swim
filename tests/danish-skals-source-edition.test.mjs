import assert from "node:assert/strict";
import test from "node:test";
import { danish42Edition, danish42Pools } from "../scripts/danish-42-pool-hours.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const venue = danish42Pools.find(entry => entry.id === "dk-skals-idraetscenter");
const consent = '/media/plg_n3tcookieconsent/css/n3tconsentmanager.min.css?c7f9c2';
const page = (style = "", text = "Offentlig svømning 15–17") =>
  `<html><head><title>Skals</title>${style}</head><body><main><h1>${text}</h1></main></body></html>`;
const link = href => `<link rel="stylesheet" href="${href}">`;
const digest = (html, url = venue.url) => danish42Edition(html, url).digest;

test("Skals tolerates only its verified optional consent stylesheet", () => {
  assert.equal(digest(page()), digest(page(link(consent))));
  assert.notEqual(digest(page()), digest(page(link(consent.replace("c7f9c2", "d12345")))));
  assert.notEqual(digest(page()), digest(page("<style>h1 { display:none }</style>")));
  const otherVenue = "https://example.com/swim";
  assert.notEqual(digest(page(), otherVenue), digest(page(link(consent)), otherVenue));
  assert.notEqual(digest(page()), digest(page(link(consent), "Offentlig svømning 16–18")));
});

test("Skals confirms the same verified timetable through both official transport variants", { skip: !process.env.SKALS_LIVE }, async () => {
  const ordinary = await fetch(venue.url, { headers: { accept: "text/html" }, signal: AbortSignal.timeout(15000) });
  assert.equal(ordinary.status, 200);
  const production = await fetchNordicSource(venue.url);
  // Fixed within the reviewed edition; a genuinely newer source must be reviewed.
  const source = {url:venue.url,checkedAt:"2026-12-11T13:49:00.000Z"};
  const a = venue.parse(await ordinary.text(),source,venue.id);
  const b = venue.parse(production,source,venue.id);
  assert.deepEqual(a,b);
  assert.ok(a.hours.some(group => group.kind === "swim" && group.week.some(day => day?.length)));
});
