import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { arcticPriceRequest, finnishBookingTickets } from "../scripts/fi-booking-tickets.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { saunaDocument } from "../scripts/fi-sauna-hours.mjs";
import { visitorSaunaHours } from "../scripts/fi-sauna-visitor-hours.mjs";
import { apparaEntryDays, arcticSaunaHours, arcticSaunaReview } from "../scripts/fi-booking-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";

const [appara, arctic] = finnishBookingTickets;
const at = "2026-12-30T14:30:00.000Z";
const next = "2026-12-31T02:30:00.000Z";

// The reader fingerprints complete descriptions. Keep the actual fingerprints
// and the relevant product facts without copying the operator's whole article.
const variant = (kind, cents) => ({
  name: "Kertalippu " + kind + " (yleinen vuoro)", unitCost: cents, startingPrice: cents, currency: "EUR",
  isAvailable: true, forSale: true, showStartingPrice: false, reservableResourceLimit: { simultaneouslyReservationAmount: 12 },
});
const lake = checkedAt => ({
  checkedAt,
  operator: "fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f",
  digest: "d480327a8c6a8c2f8812ab580a34f49b5c4cbece86e85ab7a79c7127bec9d159",
  variants: [variant("aikuinen", 990), variant("lapsi", 690), { name: "Yksityinen vuoro", unitCost: 500 }],
});

function sauna(checkedAt, iso = "2027-01-03") {
  const d = new Date(iso);
  const title = d.toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });
  const dow = d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
  const days = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  const calendar = Array.from({ length: days }, (_, i) =>
    String(i + 1) + (i + 1 === d.getUTCDate() ? " € 72.00" : "")).join(" ");
  return {
    checkedAt,
    operator: "731a04b88e296ccd83091ab3b33e149f76a0b6b71210f23a10e51a42e9de0e14",
    intro: "a9661b30c161c53db5ea8acf87e2f752b97f58735a9fac753df32a3329d1e738",
    quote: "Adults Age 12+ 1 Children Age 4 - 11 1 " + title +
      " Choose a time 15:00 15:30 16:00 Back to calendar Choose a date " + title.split(" ").slice(1).join(" ") +
      " Mon Tue Wed Thu Fri Sat Sun " + calendar +
      " Showing prices in EUR (Euro) Booking Summary TEAR HERE Arctic Sauna World" +
      " Adults:1 x €45.00 Children:1 x €27.00 15:00 " + dow + ", " + title + " Total: €72.00 Add to cart Powered by",
  };
}

function fixture(item) {
  const section = {
    id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment,
    reservationOnly: item.reservationOnly, booking: item.previousBooking ? [structuredClone(item.previousBooking)] : [],
    admission: item.offers.map(row => ({ ...structuredClone(row), url: item.previousUrl, checkedAt: "2026-12-12T00:00:00Z" })),
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  const [page] = finnishTicketPages("fi", facility, at, true);
  assert.equal(page.item, item);
  return { page, section, facility };
}

test("booking prices require new evidence on every run, including the first publication", () => {
  for (const [item, proof, prices] of [
    [appara, lake, ["Aikuinen 9,90 €", "Alle 16-vuotias 6,90 €"]],
    [arctic, sauna, ["12 vuotta täyttänyt 45 €", "4–11-vuotias 27 €", "Alle 4-vuotiaat maksutta"]],
  ]) {
    const { page, section, facility } = fixture(item);
    const before = structuredClone(section);
    assert.equal(applyReviewedFinnishTickets({ market: "fi", facilities: [facility] }, at), false);
    assert.throws(() => applyFinnishTicketPage(page, section, "<title>Loading</title>", at));
    assert.deepEqual(section, before);
    for (const checkedAt of [at, next]) {
      assert.equal(applyFinnishTicketPage(page, section, proof(checkedAt), checkedAt), true);
      assert.equal(section.admission[0].checkedAt, checkedAt);
      assert.equal(section.admission[0].url, item.url);
      assert.deepEqual(section.admission[0].prices, prices);
      assert.equal(applyFinnishTicketPage(page, section, proof(checkedAt), checkedAt), false);
    }
    const refreshed = structuredClone(section);
    assert.throws(() => applyFinnishTicketPage(page, section, proof(at), next));
    assert.deepEqual(section, refreshed);
    if (item === appara) assert.deepEqual(section.booking, [{ ...item.previousBooking, url: item.url }]);
    else assert.match(section.admission[0].title, /Esimerkki/u);
  }
});

test("Appara requires the public EUR variants, the complete article and the exact old booking link", () => {
  const { page, section } = fixture(appara);
  const before = structuredClone(section);
  for (const modify of [
    p => { p.digest = "edited"; }, p => { p.operator = "different schedule"; },
    p => { p.variants[0].unitCost = 890; }, p => { p.variants[1].currency = "USD"; },
    p => { p.variants[0].forSale = false; }, p => { p.variants[1].isAvailable = false; },
    p => { p.variants[0].showStartingPrice = true; }, p => { p.variants[0].reservableResourceLimit.simultaneouslyReservationAmount = 10; },
    p => { p.variants.push(p.variants[0]); }, p => { p.variants.splice(0, 1); },
  ]) {
    const proof = lake(at);
    modify(proof);
    assert.throws(() => applyFinnishTicketPage(page, section, proof, at));
    assert.deepEqual(section, before);
  }
  section.booking[0].title = "Separate programme";
  applyFinnishTicketPage(page, section, lake(at), at);
  assert.equal(section.booking[0].url, appara.previousBooking.url);
  const other = fixture(appara).section;
  other.sources = { booking: { url: appara.previousBooking.url, checkedAt: next } };
  applyFinnishTicketPage(page, other, lake(at), at);
  assert.equal(other.booking[0].url, appara.previousBooking.url);
});

test("Arctic requires a complete named two-person quote, matching calendar, date and total", () => {
  const proof = sauna(at);
  assert.equal(arctic.verify(proof, at), true);
  for (const [from, to] of [
    ["12+", "13+"], ["4 - 11", "5 - 11"], ["Children:1", "Children:2"], ["Adults:1", "Adults:2"],
    ["€45.00", "€25.00"], ["€27.00", "€17.00"], ["€72.00", "€74.00"], ["3 € 72.00 4", "3 4 € 72.00"],
    ["15:00 Sun", "17:00 Sun"], ["Sun, 3", "Mon, 4"], ["15:30", "Fee €2"], ["EUR", "USD"],
    ["Arctic Sauna World", "Arctic package"], ["Powered by", "Powered by | booking fee"],
  ]) {
    assert.equal(arctic.verify({ ...proof, quote: proof.quote.replace(from, to) }, at), false, from);
  }
  assert.equal(arctic.verify({ ...proof, intro: "new conditions" }, at), false);
  assert.equal(arctic.verify({ ...proof, operator: "new season" }, at), false);
  assert.equal(arctic.verify({ ...proof, quote: proof.quote.repeat(30) }, at), false);
});

test("Arctic quotes stay within 14 Helsinki dates, through the year boundary and the end of the season", () => {
  const valid = (time, date) => arctic.verify(sauna(time, date), time);
  assert.equal(valid(at, "2026-12-29"), false);
  assert.equal(valid(at, "2026-12-31"), false);
  assert.equal(valid(at, "2027-01-01"), true);
  assert.equal(valid("2026-12-30T22:00:00Z", "2027-01-01"), false);
  assert.equal(valid(at, "2027-01-13"), true);
  assert.equal(valid(at, "2027-01-14"), false);
  assert.equal(valid("2027-02-14T20:00:00Z", "2027-02-28"), true);
  assert.equal(valid("2027-03-26T21:59:59Z", "2027-03-30"), true);
  assert.equal(valid("2027-04-08T21:00:00Z", "2027-04-11"), true);
  assert.equal(valid("2027-04-08T21:00:00Z", "2027-04-12"), false);
  assert.equal(valid("2027-04-09T21:00:00Z", "2027-04-11"), false);
  assert.equal(valid("invalid", "2027-01-01"), false);
  assert.equal(finnishTicketPages("fi", fixture(arctic).facility, "2027-04-10T21:00:00Z", true).length, 0);
});

test("wrong pages, disabled network access and injected downloads do not trigger a real browser", async () => {
  const app = "<title>Liikuttajat</title><app-root></app-root>";
  const widget = '<title>Arctic Sauna World</title><div id="root">Loading booking engine...</div>';
  for (const [item, html] of [[appara, app], [arctic, widget]]) {
    let calls = 0;
    const context = { url: item.url, html, checkedAt: at, canStartSource: () => true, fetchImpl: globalThis.fetch,
      ordinaryDownload: true, readPage: async () => { calls++; return "Wrong operator"; } };
    for (const change of [
      { url: item.url + "?other" }, { ordinaryDownload: false }, { canStartSource: () => false },
      { html: "<title>Closed</title>" }, { html: html + "<p>Other product</p>" },
      { checkedAt: "2025-12-30T14:00:00Z" }, { html: html + '<meta http-equiv="refresh" content="0">' },
    ]) await assert.rejects(item.read({ ...context, ...change }));
    if (item === arctic) {
      await assert.rejects(item.read({ ...context, fetchImpl: async () => { calls++; } }));
      await assert.rejects(item.read({ ...context, checkedAt: "2027-04-12T00:00:00Z" }));
    }
    assert.equal(calls, 0);
    await assert.rejects(item.read(context));
    assert.equal(calls, 1);
  }
  for (const [url, type, status] of [
    [appara.website, "text/html", 302], [appara.website, "application/json", 200],
    [appara.website + "other", "text/html", 200],
  ]) {
    const fetchImpl = async target => {
      assert.equal(target, appara.website);
      const response = new Response("No active product", { status, headers: { "content-type": type } });
      Object.defineProperty(response, "url", { value: url });
      return response;
    };
    await assert.rejects(appara.read({ url: appara.url, html: app, checkedAt: at, ordinaryDownload: true,
      canStartSource: () => true, fetchImpl }), /Unexpected response/u);
  }
});

test("the browser can read the Arctic calendar without sending a booking, shopping cart or other POST", () => {
  const root = "https://widgets.bokun.io";
  const prefix = "/widgets/8e257c5b-fc54-4242-a659-5a51941d9ba8";
  const path = prefix + "/activity/240249/2027/1";
  const pair = '{"pricingCategories":[{"id":176639,"quantity":1},{"id":15981,"quantity":1}]}';
  const allowed = (url, method = "POST", data = pair, type = "xhr", redirected = false) => arcticPriceRequest({
    url: () => url, method: () => method, resourceType: () => type, postData: () => data,
    isNavigationRequest: () => type === "document", redirectedFrom: () => redirected,
  }, new Set([path]));
  assert.ok(allowed(arctic.url, "GET", null, "document"));
  assert.ok(allowed(root + path));
  assert.ok(allowed(root + prefix + "/activity/240249/-1/-1", "POST", '{"pricingCategories":[]}'));
  assert.ok(allowed("https://static.bokun.io/32029.b8d2c504c2abcce116a8.js", "GET", null, "script"));
  for (const url of [root + prefix + "/shoppingCart", root + path + "?unreviewed=true", root + path + "/checkout",
    root + path.replace("2027", "2028"), root + path.replace("240249", "240248"), "http://widgets.bokun.io" + path,
    "https://widgets.bokun.io:8080" + path, "https://other.invalid" + path, "https://user@widgets.bokun.io" + path]) {
    assert.equal(allowed(url), false, url);
  }
  assert.equal(allowed(root + path, "POST", pair.replace("quantity", "order")), false);
  assert.equal(allowed(arctic.url, "GET", null, "document", true), false);
  assert.equal(allowed(appara.url, "GET", null, "document"), false);
});

test("the winter programme requires the Arctic operator profile and resort season, with no inferred last entry", () => {
  const review = arcticSaunaReview;
  assert.equal(finnishPools.find(x => x.id === review.id), arcticSaunaHours);
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const facility = seed.facilities.find(f => f.id === review.id);
  const section = facility.sections[0];
  assert.ok(arcticSaunaHours.matches(facility, section));
  assert.equal(arcticSaunaHours.matches({ ...facility, operator: "Other" }, section), false);
  const title = "Arctic Sauna World | Muonio (@arcticsaunaworld) • Instagram photos and videos";
  const profile = '<title>' + title + '</title><link rel="canonical" href="' + review.url + '">' +
    '<meta property="og:url" content="' + review.url + '"><meta property="og:type" content="profile">' +
    '<meta property="og:title" content="' + title + '"><meta name="description" content="1 Followers, 2 Following, 3 Posts - ' +
    'Arctic Sauna World | Muonio (@arcticsaunaworld) on Instagram: &quot;🇫🇮 Experience Finnish sauna in Lapland ' +
    '🔥 Unique lakeside saunas 📍Muonio 🕒 Open every day 15:00-22:00 ↓ Book your sauna experience&quot;">';
  const resort = "<title>Arctic Sauna World</title><main>Winter 28.11.2026–11.4.2027</main>";
  const entry = visitorSaunaHours({ ...review, supplement: { ...review.supplement, proof: saunaDocument(resort).digest } });
  const parse = (main = profile, extra = resort, checkedAt = at) =>
    entry.parse(main, { url: review.url, checkedAt }, review.id, extra);
  const result = parse();
  assert.ok(entry.ownsPrevious(section, result, at));
  assert.equal(entry.ownsPrevious({ ...section, exceptions: [{ from: "2027-02-01" }] }, result, at), false);
  const [sauna, entryTime] = result.hours;
  assert.equal(sauna.facilityOnly, true);
  assert.equal(sauna.validTo, "2027-04-11");
  assert.deepEqual(sauna.week, Array(7).fill([{ start: 900, end: 1320 }]));
  assert.deepEqual(entryTime.week, Array(7).fill(null));
  for (const date of ["2026-12-31", "2027-01-01", "2027-03-08", "2027-03-14", "2027-04-11"]) {
    assert.ok(result.exceptions.some(x => x.from === date && x.unconfirmed), date);
  }
  assert.throws(() => parse(profile.replace("15:00", "16:00")));
  assert.throws(() => parse(profile.replace("every day", "Friday only")));
  assert.throws(() => parse(profile, resort.replace("11.4.", "12.4.")));
  assert.throws(() => parse(profile, resort, "2027-04-11T21:00:00.000Z"));
});

test("Appara's booking-only entry days cannot replace a timetable with public clock times or changed access", () => {
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const facility = seed.facilities.find(f => f.id === appara.section);
  const section = facility.sections[0];
  const entry = finnishPools.find(x => x.id === appara.section);
  assert.equal(entry, apparaEntryDays);
  assert.ok(entry.matches(facility, section));
  assert.equal(entry.matches(facility, { ...section, reservationOnly: false }), false);
  assert.equal(entry.matches(facility, { ...section, address: "Other" }), false);
  assert.equal(entry.matches(facility, { ...section, sources: { ...section.sources, hoursExceptions: {} } }), false);
  const replacement = { hours: [], exceptions: [] };
  assert.ok(entry.ownsPrevious(section, replacement, at));
  assert.ok(entry.ownsPrevious({ ...section, hours: [], exceptions: [] }, replacement, at));
  assert.equal(entry.ownsPrevious({ ...section, hours: [{ kind: "swim", week: Array(7).fill([{ start: 600, end: 900 }]) }] },
    replacement, at), false);
  assert.throws(() => entry.parse("<title>Appara</title><p>Closed</p>", { url: entry.url, checkedAt: at }, entry.id));
});

test("the exact older seed tariff migrates without weakening the Appara edit guard", () => {
  const { page, section } = fixture(appara);
  const old = { ...structuredClone(appara.seedOffers[0]), checkedAt: "2026-12-12T04:57:40.000Z", url: appara.previousUrl };
  section.admission = [structuredClone(old)];
  section.admission[0].terms.push("Different offer");
  assert.equal(applyFinnishTicketPage(page, section, lake(at), at), false);
  assert.deepEqual(section.booking, [appara.previousBooking]);
  section.admission = [old];
  assert.equal(applyFinnishTicketPage(page, section, lake(at), at), true);
  assert.equal(section.admission[0].url, appara.url);
  assert.equal(section.booking[0].url, appara.url);
});
