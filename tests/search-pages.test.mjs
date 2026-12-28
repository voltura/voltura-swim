import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";
import { load } from "cheerio";
import { publishSearchPages } from "../scripts/search-pages.mjs";

const repo = fileURLToPath(new URL("..", import.meta.url));
const template = await readFile(join(repo, "index.html"), "utf8");
const day = 86_400_000;
const now = new Date("2026-12-20T23:30:00Z"); // December 21 in Stockholm.
const isoDate = offset => new Date(+now + offset * day).toISOString().slice(0, 10);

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
    generatedAt: now.toISOString(),
    facilities: [
      facility("full-pool", "Full Pool", [section({ reservationOnly: false, admission: [{
        url: "https://pool.example/admission", checkedAt: new Date(+now - 3_600_000).toISOString(),
        title: "Pool tickets", scope: "Single visit", prices: ["Adults 80 kr"], terms: [],
      }] })]),
      facility("licensed-pool", "Licensed Pool", [section({
        id: "section-licensed",
        photos: [{ ...section().photos[0], url: "https://pool.example/licensed.jpg", preview: undefined, credit: "Photographer & Co",
          license: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" } }],
        pools: [{ name: "Members", restricted: true, length: 50 }, { name: "Lap", length: 25 }],
        hours: [{ ...section().hours[0], source: { ...source, checkedAt: now.toISOString() } }],
        contact: { phone: "46 (0)303-72 68 00" },
      })]),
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
      facility("expired-hours", "Expired Hours", [section({
        id: "section-expired",
        hours: [{ ...section().hours[0], validTo: "2026-12-19" }],
      })]),
      facility("holiday-pool", "Holiday Pool", [section({
        id: "section-holiday",
        holidays: [{ name: "Juldagen", kind: "closed" }],
        exceptions: [{ from: "2026-12-21", to: "2026-12-21", kind: "swim", intervals: [] }],
      })]),
      facility("restricted-pool", "Restricted Pool", [section({
        id: "section-restricted", memberSwimming: true,
        hours: [{ ...section().hours[0], poolLength: 25,
          week: [[{ start: 540, end: 765, restricted: true, note: "Members only" }], [], [], [], [], [], []] }],
      })]),
      facility("entry-cutoff", "Entry Cutoff", [section({
        id: "section-entry",
        hours: [section().hours[0], {
          ...section().hours[0], kind: "entry", label: "Entré",
          week: Array.from({ length: 7 }, () => [{ start: 540, end: 740 }]),
        }, {
          ...section().hours[0], kind: "gym", label: "Gym opening hours",
        }],
      })]),
      facility("split-week", "Split Week", [section({
        id: "section-split",
        closure: { text: "Stängt för service", url: source.url, from: "2026-12-21", to: "2026-12-22" },
        notices: [
          { text: "25 m-bassängen stängd för tävling", url: source.url, from: "2026-12-26", to: "2026-12-26" },
          { text: "Expired maintenance", url: source.url, from: "2026-12-19", to: "2026-12-20" },
        ],
        hours: [
          { ...section().hours[0], validTo: "2026-12-23", notes: ["First period rules"] },
          { ...section().hours[0], validFrom: "2026-12-24", notes: ["Second period rules"] },
        ],
      })]),
      facility("two-pools", "Two Pools", [
        section({ id: "section-4", name: "Indoor pool" }),
        section({ id: "section-5", name: "Outdoor pool", environment: "outdoor" }),
      ]),
    ],
  };
  await publishSearchPages({
    dist: pathToFileURL(dist + "/"), template, base: "/", site: "https://swim.voltura.se",
    catalogue, production: false, createRevision: () => "test-revision", now,
  });

  for (const prefix of ["", "sv/"]) {
    const city = await readFile(join(dist, prefix, "cities/stockholm/index.html"), "utf8");
    assert.ok(city.includes('href="#municipality-results"'));
    const matches = city.match(/<div id="municipality-results"[^>]*>([^]*?)<\/div>/u)?.[1];
    assert.ok(matches?.includes("Full Pool") && !matches.includes("Bare Pool"));
  }
  const full = await readFile(join(dist, "bad/full-pool/index.html"), "utf8");
  assert.match(full, /<table>[\s\S]*Monday[\s\S]*09:00–12:45[\s\S]*Sunday[\s\S]*Closed/);
  assert.match(full, /<img src="https:\/\/pool\.example\/photos\/pool-preview\.jpg" alt="The pool hall"/);
  assert.match(full, /property="og:image" content="https:\/\/pool\.example\/photos\/pool-preview\.jpg"/);
  assert.match(full, /name="twitter:image:alt" content="The pool hall"/);
  assert.match(full, /property="og:image:alt" content="The pool hall"/);
  assert.doesNotMatch(full, /og:image:width/);
  assert.match(full, /google\.com\/maps\/dir\/\?api=1&amp;destination=59\.33%2C18\.06/);
  assert.match(full, /tel:\+46700000000/);
  assert.match(full, /mailto:pool@example\.se/);
  assert.match(full, /Sauna/);
  assert.match(full, /<main[^>]*>[^]*?href="https:\/\/pool\.example\/admission"[^]*?Adults 80 SEK[^]*?<\/main>/u);
  assert.doesNotMatch(full, /Hot tub/);
  const jsonLd = JSON.parse(full.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(jsonLd["@type"], "SportsActivityLocation");
  assert.equal(jsonLd.geo.latitude, 59.33);
  assert.equal(jsonLd.openingHoursSpecification[0].dayOfWeek, "Monday");
  assert.equal(jsonLd.openingHoursSpecification[0].opens, "09:00");
  assert.equal(jsonLd.openingHoursSpecification[0].closes, "12:45");
  assert.equal(jsonLd.openingHoursSpecification[0].validFrom, isoDate(-30));
  assert.match(full, /Valid .* – .* · Checked/);

  const licensed = await readFile(join(dist, "bad/licensed-pool/index.html"), "utf8");
  assert.match(licensed, /Photographer &amp; Co/u);
  assert.match(licensed, /<figcaption>[^]*?<a href="https:\/\/creativecommons.org\/licenses\/by\/4.0\/" rel="license">CC BY 4.0<\/a><\/figcaption>/u);
  assert.match(licensed, /tel:\+46303726800/u);
  assert.match(licensed, /"telephone":"\+46303726800"/u);
  assert.match(licensed, /Checked Dec 21, 2026/u);
  assert.doesNotMatch(licensed, /25 m · 50 m/u);
  assert.match(licensed, /Members · 50 m · Restricted access/u);

  const bare = await readFile(join(dist, "bad/bare-pool/index.html"), "utf8");
  assert.doesNotMatch(bare, /<table>/);
  assert.doesNotMatch(bare, /<img /);
  assert.doesNotMatch(bare, /google\.com\/maps/);
  assert.match(bare, /property="og:image" content="https:\/\/swim\.voltura\.se\/social\.png\?v=nordics"/);
  assert.match(bare, /property="og:image:alt" content="[^"]*across the Nordics/);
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
  assert.doesNotMatch(unchecked, /Checked|OpeningHoursSpecification/);

  const expired = await readFile(join(dist, "bad/expired-hours/index.html"), "utf8");
  assert.doesNotMatch(expired, /<table>|OpeningHoursSpecification/);

  const holiday = await readFile(join(dist, "bad/holiday-pool/index.html"), "utf8");
  assert.match(holiday, /<caption>Valid Dec 21, 2026 – Dec 27, 2026<\/caption>/);
  assert.match(holiday, /Monday<\/th><td>Closed/);
  assert.match(holiday, /Friday<\/th><td>Closed/);
  assert.match(holiday, /Saturday<\/th><td>10:00–15:00/);
  assert.doesNotMatch(holiday, /OpeningHoursSpecification/);

  const restricted = await readFile(join(dist, "bad/restricted-pool/index.html"), "utf8");
  assert.match(restricted, /09:00–12:45 \(Restricted access\) \(Members only\)/);
  assert.doesNotMatch(restricted, /OpeningHoursSpecification/);

  const entry = await readFile(join(dist, "sv/bad/entry-cutoff/index.html"), "utf8");
  assert.match(entry, /<h2>Badtider<\/h2>[\s\S]*?måndag<\/th><td>09:00–12:45/u);
  assert.match(entry, /<h2>Insläppstider<\/h2>[\s\S]*?måndag<\/th><td>09:00–12:20/u);
  assert.doesNotMatch(entry, /Gym opening hours|OpeningHoursSpecification/u);

  const split = await readFile(join(dist, "sv/bad/split-week/index.html"), "utf8");
  assert.match(split, /<h2>Meddelanden inför besöket<\/h2>/u);
  assert.match(split, /<a href="https:\/\/pool\.example\/hours">Stängt för service<\/a>/u);
  assert.match(split, /25 m-bassängen stängd för tävling/u);
  assert.doesNotMatch(split, /Expired maintenance/u);
  assert.match(split, /måndag<\/th><td>Stängt/u);
  assert.match(split, /tisdag<\/th><td>Stängt/u);
  assert.match(split, /onsdag<\/th><td>09:00–12:45/u);
  assert.match(split, /lördag<\/th><td>10:00–15:00/u);
  assert.match(split, /First period rules/u);
  assert.match(split, /Second period rules/u);
  assert.equal((split.match(/<table>/gu) ?? []).length, 1);
  assert.doesNotMatch(split, /OpeningHoursSpecification/u);

  const two = await readFile(join(dist, "bad/two-pools/index.html"), "utf8");
  assert.match(two, /<h2>Indoor pool<\/h2>/);
  assert.match(two, /<h2>Outdoor pool<\/h2>/);
  assert.match(two, /<h3>Swimming hours<\/h3>/);
  assert.doesNotMatch(two, /OpeningHoursSpecification/);
});

test("preview pages preserve the configured default sharing image", async t => {
  const dist = await mkdtemp(join(tmpdir(), "swim-search-pages-preview-"));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const site = "https://preview.example";
  await publishSearchPages({
    dist: pathToFileURL(dist + "/"), template: template.replaceAll("https://swim.voltura.se", site),
    base: "/", site, catalogue: { facilities: [], generatedAt: now.toISOString() }, production: false, createRevision: () => "test-revision", now,
  });
  const doc = await readFile(join(dist, "counties/index.html"), "utf8");
  assert.match(doc, /property="og:image" content="https:\/\/preview\.example\/social\.png\?v=nordics"/);
  assert.match(doc, /name="twitter:image" content="https:\/\/preview\.example\/social\.png\?v=nordics"/);
});

test("iPhone help pages share their own language, topic and canonical location", async t => {
  const dist = await mkdtemp(join(tmpdir(), "swim-iphone-pages-"));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const site = "https://swim.voltura.se";
  const { locations } = await publishSearchPages({
    dist: pathToFileURL(dist + "/"), template, base: "/", site,
    catalogue: { facilities: [], generatedAt: now.toISOString() }, production: true, createRevision: () => "test-revision", now,
  });
  const descriptions = new Set();
  for (const topic of ["privacy", "support"]) {
    const url = lang => `${site}/ios/${lang === "sv" ? "sv/" : ""}${topic}/`;
    for (const lang of ["en", "sv"]) {
      const path = new URL(url(lang)).pathname;
      const $ = load(await readFile(join(repo, "public", path, "index.html"), "utf8"));
      assert.equal($("html").attr("lang"), lang);
      assert.equal($('link[rel="canonical"]').attr("href"), url(lang));
      assert.equal($('meta[property="og:url"]').attr("content"), url(lang));
      assert.equal($('meta[property="og:title"]').attr("content"), $("title").text());
      const description = $('meta[name="description"]').attr("content");
      assert.ok(description);
      descriptions.add(description);
      assert.equal($('meta[property="og:description"]').attr("content"), description);
      for (const alternate of ["en", "sv", "x-default"]) {
        assert.equal($(`link[rel="alternate"][hreflang="${alternate}"]`).attr("href"), url(alternate));
      }
      assert.equal(locations.filter(location => location === url(lang)).length, 1);
    }
  }
  assert.equal(descriptions.size, 4);
});

test("the HTML available before hydration keeps visit conditions, credits and programme boundaries", async t => {
  const dist = await mkdtemp(join(tmpdir(), "swim-search-facts-"));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const current = { url: "https://pool.example/admission", checkedAt: now.toISOString() };
  const main = section({
    reservationOnly: true, sources: { ...section().sources, booking: { ...source, url: "https://pool.example/book" } },
    booking: [{ title: "Boka tre timmars spaentré", url: "https://pool.example/book" },
      { title: "Staff sessions", url: "https://pool.example/staff" }],
    admission: [{ ...current, title: "Dagspa utan övernattning", scope: "Priser",
      prices: ["Adults 80 kr", "Youth 60 kr", "Child 50 kr", "Family 200 kr", "Groups 150 kr", "Students 55 kr"],
      terms: ["Entréavgift till badet gäller även om du inte ska bada."] }],
    notices: [{ from: "2026-12-22", to: "2026-12-22", text: "Stängt för säsongen", url: source.url }],
    hours: [{ ...section().hours[0], label: "Bad", notes: ["Öppettiderna anger receptionens öppettider."],
      source: { ...source, url: "https://pool.example/weekly" },
      week: [[{ start: 540, end: 765, restricted: true, publicBookable: true, note: "Motionssim" }], [], [], [], [], [], []] }],
    photos: [{ ...section().photos[0], caption: "Tornkällan på Villa Foresta, foto Chatarina Lundin" }],
  });
  const forHire = section({ id: "hire", nonPublicAccess: "privateHire", reservationOnly: true,
    booking: [{ title: "Hire pool", url: "https://pool.example/hire" }] });
  const sole = section().hours[0];
  const bookable = section({ id: "slots", hours: [{ ...sole, bookingSlots: true }] });
  const second = section({ id: "contacts2", contact: { email: "outside@example.se" } });
  const first = section({ id: "contacts1", contact: { phone: "+46 70 000 00 00" } });
  const secondEdition = section({ id: "editions", hours: [
    { ...sole, validTo: "2026-12-26", notes: ["First rule"] },
    { ...sole, validTo: "2026-12-22", notes: ["Second rule"] },
    { ...sole, validTo: "2026-12-18", notes: ["Expired rule"] },
  ] });
  const catalogue = { generatedAt: now.toISOString(), facilities: [
    { ...facility("test-medley", "Test Medley", [main]), operator: "Medley" },
    facility("hires", "For hire", [forHire]), facility("separate", "Separate sessions", [bookable]),
    facility("contacts", "Two sections", [first, second]), facility("editions", "Two editions", [secondEdition]),
  ] };
  await publishSearchPages({ dist: pathToFileURL(dist + "/"), template, base: "/", site: "https://swim.voltura.se",
    catalogue, production: false, createRevision: () => "test-facts", now });
  const page = async (id, prefix = "") => load(await readFile(join(dist, prefix, "bad", id, "index.html"), "utf8"));
  const text = $ => $("main").text();
  const en = await page("test-medley");
  const sv = await page("test-medley", "sv");
  await t.test("the sixth fare and the eligibility terms survive", () => {
    assert.match(text(sv), /Students 55 SEK/u);
    assert.match(text(sv), /även om du inte ska bada/u);
  });
  await t.test("only the verified Medley reservation URL is offered", () => {
    assert.equal(en('main a[href$="/staff"]').length, 0);
    assert.ok(en('main a[href$="/book"]').length);
  });
  await t.test("booking instructions and admission scope use reviewed English", () => {
    assert.match(text(en), /Book three hours of spa access/u);
    assert.match(text(en), /Day spa without an overnight stay/u);
    assert.match(text(en), /Prices/u);
    assert.match(text(en), /Admission applies even if you are accompanying someone/u);
    assert.match(text(sv), /Dagspa utan övernattning/u);
  });
  await t.test("weekly programme labels, interval notes and conditions are readable in English", () => {
    assert.match(en("main h3").text(), /Swimming/u);
    assert.match(en("td").text(), /Lap swimming/u);
    assert.match(text(en), /The opening times shown are reception hours/u);
    assert.match(text(sv), /Motionssim/u);
  });
  await t.test("single-day notices give one date and the reviewed reason", () => {
    assert.match(text(en), /Closed for the season/u);
    assert.equal(sv("li").filter((_, el) => sv(el).text().includes("Stängt för säsongen")).text().match(/22 dec/gu)?.length, 1);
  });
  await t.test("the cover and its social descriptions include the English photo credit", () => {
    const expected = "Tornkällan at Villa Foresta. Photo by Chatarina Lundin";
    assert.equal(en("figure img").attr("alt"), expected);
    assert.ok(en("figcaption").text().includes(expected));
    assert.equal(en('meta[property="og:image:alt"]').attr("content"), expected);
    assert.equal(en('meta[name="twitter:image:alt"]').attr("content"), expected);
    assert.match(sv("figcaption").text(), /foto Chatarina Lundin/u);
  });
  await t.test("a separately sourced weekly programme has its own official link", () => {
    assert.ok(en('main a[href$="/weekly"]').length);
  });
  await t.test("the verified session shows the booking condition in its own row", () => {
    assert.match(en("td").text(), /Advance booking required/u);
  });
  await t.test("private hire is identified even when the ordinary times have no restriction flag", async () => {
    const hire = await page("hires");
    assert.match(text(hire), /Private hire only/u);
    assert.doesNotMatch(text(hire), /Advance booking required/u);
    assert.ok(hire('main a[href$="/hire"]').length);
  });
  const ld = $ => JSON.parse($('script[type="application/ld+json"]').first().text());
  await t.test("separate bookings do not advertise walk-in business hours", async () => {
    assert.equal(ld(await page("separate")).openingHoursSpecification, undefined);
  });
  await t.test("a phone in one section does not hide the email from another", async () => {
    const contact = ld(await page("contacts"));
    assert.equal(contact.telephone, "+46700000000");
    assert.equal(contact.email, "outside@example.se");
  });
  await t.test("identical overlapping time spans retain conditions from both current editions", async () => {
    const html = text(await page("editions"));
    assert.match(html, /First rule/u);
    assert.match(html, /Second rule/u);
    assert.doesNotMatch(html, /Expired rule/u);
  });
});
