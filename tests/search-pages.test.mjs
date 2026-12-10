import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";
import { publishSearchPages } from "../scripts/search-pages.mjs";

const repo = fileURLToPath(new URL("..", import.meta.url));
const template = await readFile(join(repo, "index.html"), "utf8");
const day = 86_400_000;
const isoDate = offset => new Date(Date.now() + offset * day).toISOString().slice(0, 10);

const source = { url: "https://pool.example/hours", checkedAt: "2026-12-06T14:20:50.859Z" };
const section = overrides => ({
  id: "section-1",
  name: "Main pool",
  environment: "indoor",
  address: "Example Street 1",
  website: "https://pool.example/",
  contact: { phone: "+46 70 000 00 00", email: "pool@example.se", source: "https://pool.example/" },
  location: [59.33, 18.06],
  hours: [{
    label: "Swimming",
    kind: "swim",
    week: [[{ start: 540, end: 765 }], [{ start: 540, end: 765 }], [{ start: 540, end: 765 }],
      [{ start: 540, end: 765 }], [{ start: 540, end: 765 }], [{ start: 600, end: 900 }], []],
    validFrom: isoDate(-30),
    validTo: isoDate(30),
    notes: [],
    source,
  }],
  holidays: [],
  exceptions: [],
  notices: [],
  pools: [{ name: "Lap pool", length: 25, kind: "lap" }],
  amenities: {
    sauna: { available: true }, hotTub: { available: false }, gym: { available: null },
    classes: { available: null }, divingTower: { available: false }, cafe: { available: true },
    accessible: { available: true }, relaxArea: { available: null },
  },
  schedules: [],
  booking: [],
  photos: [{
    url: "https://pool.example/photos/pool.jpg",
    preview: "https://pool.example/photos/pool-preview.jpg",
    source: "https://pool.example/",
    caption: "The pool hall",
    publisher: "Pool Example",
    cover: true,
  }],
  sources: { hours: source, facts: source },
  ...overrides,
});
const facility = (id, name, sections, municipality = "Stockholm", code = "0180") => ({
  id, name, municipality, municipalityCode: code, operator: "Pool Example", directory: "https://pool.example/", sections,
});

test("facility pages carry hours, photo, directions, contact and structured data", async t => {
  const dist = await mkdtemp(join(tmpdir(), "swim-search-pages-"));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const catalogue = {
    generatedAt: new Date().toISOString(),
    facilities: [
      facility("full-pool", "Full Pool", [section()]),
      facility("bare-pool", "Bare Pool", [section({
        id: "section-2", name: "Bare Pool", hours: [], photos: [], contact: undefined,
        location: undefined, address: undefined, amenities: {},
      })], "Karlskrona", "1080"),
      facility("closed-pool", "Closed Pool", [section({
        id: "section-3", name: "Closed Pool",
        closure: { text: "Closed for renovation until spring.", url: "https://pool.example/", from: isoDate(-10), to: isoDate(60) },
      })]),
      facility("unchecked-pool", "Unchecked Pool", [section({
        id: "section-6", name: "Unchecked Pool",
        hours: [{ ...section().hours[0], source: { url: "https://pool.example/hours", checkedAt: "" } }],
      })]),
      facility("two-pools", "Two Pools", [
        section({ id: "section-4", name: "Indoor pool" }),
        section({ id: "section-5", name: "Outdoor pool", environment: "outdoor" }),
      ]),
    ],
  };
  await publishSearchPages({
    dist: pathToFileURL(dist + "/"), template, base: "/", site: "https://swim.voltura.se",
    catalogue, production: false, createRevision: () => "test-revision",
  });

  const full = await readFile(join(dist, "bad/full-pool/index.html"), "utf8");
  assert.match(full, /<table>[\s\S]*Monday[\s\S]*09:00–12:45[\s\S]*Sunday[\s\S]*Closed/);
  assert.match(full, /<img src="https:\/\/pool\.example\/photos\/pool-preview\.jpg" alt="The pool hall"/);
  assert.match(full, /property="og:image" content="https:\/\/pool\.example\/photos\/pool-preview\.jpg"/);
  assert.doesNotMatch(full, /og:image:width/);
  assert.match(full, /google\.com\/maps\/dir\/\?api=1&amp;destination=59\.33%2C18\.06/);
  assert.match(full, /tel:\+46700000000/);
  assert.match(full, /mailto:pool@example\.se/);
  assert.match(full, /Sauna/);
  assert.doesNotMatch(full, /Hot tub/);
  const jsonLd = JSON.parse(full.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(jsonLd["@type"], "SportsActivityLocation");
  assert.equal(jsonLd.geo.latitude, 59.33);
  assert.equal(jsonLd.openingHoursSpecification[0].dayOfWeek, "Monday");
  assert.equal(jsonLd.openingHoursSpecification[0].opens, "09:00");
  assert.equal(jsonLd.openingHoursSpecification[0].closes, "12:45");
  assert.equal(jsonLd.openingHoursSpecification[0].validFrom, isoDate(-30));
  assert.match(full, /Valid .* – .* · Checked/);

  const bare = await readFile(join(dist, "bad/bare-pool/index.html"), "utf8");
  assert.doesNotMatch(bare, /<table>/);
  assert.doesNotMatch(bare, /<img /);
  assert.doesNotMatch(bare, /google\.com\/maps/);
  assert.match(bare, /property="og:image" content="https:\/\/swim\.voltura\.se\/social\.png"/);
  assert.match(bare, /og:image:width/);
  const bareJsonLd = JSON.parse(bare.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(bareJsonLd["@type"], "SportsActivityLocation");
  assert.equal(bareJsonLd.openingHoursSpecification, undefined);

  const closed = await readFile(join(dist, "bad/closed-pool/index.html"), "utf8");
  assert.match(closed, /Closed for renovation until spring\./);
  assert.doesNotMatch(closed, /<table>/);
  const closedJsonLd = JSON.parse(closed.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(closedJsonLd.openingHoursSpecification, undefined);

  const unchecked = await readFile(join(dist, "bad/unchecked-pool/index.html"), "utf8");
  assert.match(unchecked, /<table>/);
  assert.doesNotMatch(unchecked, /Checked/);

  const two = await readFile(join(dist, "bad/two-pools/index.html"), "utf8");
  assert.match(two, /<h2>Indoor pool<\/h2>/);
  assert.match(two, /<h2>Outdoor pool<\/h2>/);
  assert.match(two, /<h3>Opening hours<\/h3>/);
});
