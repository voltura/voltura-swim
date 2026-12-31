import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { saunaDocument } from "../scripts/fi-sauna-hours.mjs";
import { finnishWinterTickets } from "../scripts/fi-winter-tickets.mjs";
import { winterOperatorHours, winterOperatorReviews } from "../scripts/fi-winter-operator-hours.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";

const at = "2026-12-30T14:00:00.000Z";
const later = "2026-12-31T02:00:00.000Z";
const ticket = code => finnishWinterTickets.find(item => item.code === code);
const digest = (page, html) => nordicPageFingerprint(html, page.url).digest;
const publicText = item => item.evidence.join(" ");

function catalogue(item) {
  const section = {
    id: item.section, name: item.name, address: item.address, website: item.website, environment: item.environment,
    hours: [], exceptions: [], sources: { hours: { url: item.previousUrl, checkedAt: "" } },
    admission: item.offers.map(offer => ({ ...structuredClone(offer), url: item.previousUrl, checkedAt: "2026-12-01T10:00:00Z" })),
    visit: { notes: ["Keep", ...(item.retiredPriceNote ? [item.retiredPriceNote] : [])] },
  };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  return { section, facility, data: { market: "fi", facilities: [facility] } };
}

// Compact stand-ins for the reviewed documents. Only fixture hashes are
// substituted. The production offer, guards and collection routes stay in use.
function pages(item) {
  if (item.code === "176") {
    const traits = { translations: { fi: { pricing: "Kertamaksu 4€/henkilö." } }, recurrence: { exclude: [] } };
    const event = { type: "4", event: 0, channel: 0, totalCount: 46, remainingCount: 36,
      minDate: Date.parse("2026-11-25T00:00:00+02:00"), maxDate: Date.parse("2027-04-29T00:00:00+03:00") };
    const key = "216809880102";
    const activity = { traits, kind: "Activity", deleted: null, group: "7328045053", _key: key, _id: "activities/" + key,
      tags: { channels: [{ events: [event] }] } };
    const data = { page: "/activities/[...slug]", locale: "fi-FI", query: { slug: [key] },
      props: { pageProps: { groupTitle: item.operator, activity } } };
    const html = '<html lang="fi-FI"><head><title>Winter</title><meta property="og:url" content="' + item.url +
      '/"></head><body><main>' + publicText(item) + '</main><script id="__NEXT_DATA__" type="application/json">' +
      JSON.stringify(data) + "</script></body></html>";
    return { html, traitsDigest: createHash("sha256").update(JSON.stringify(traits)).digest("hex") };
  }
  if (item.place) {
    const linked = (a, b) => "<title>Talviuinti</title><main>" + publicText(a) +
      ' <a href="' + new URL(b.url).pathname + '">Link</a></main>';
    return { html: linked(item, item.place), location: linked(item.place, item) };
  }
  if (item.code === "484") {
    return { html: '<title>Club</title><div id="main"><p>17-19 ' + publicText(item) +
      '</p><div id="footer"><div class="copyright">© 2026 Merikarvian Lukko ry</div></div></div>' };
  }
  return {
    html: "<title>Kuopio</title><main>Tiistaisin 19.1. alkaen " + publicText(item) + "</main>",
    conditions: '<title>Visitor</title><main id="primary"><div class="menu-top-content"><p>Holiday meal</p>' +
      "<p><strong>Tiistaisin klo 16–21</strong></p><h2>Vinkkejä saunailtaan</h2>" +
      "<p>Saunaan pääsee vain rannekkeella. Omia juomia ei saa tuoda.</p></div></main>",
  };
}

function fixture(original) {
  const { html, location, conditions, traitsDigest } = pages(original);
  const item = { ...original, traitsDigest, digest: digest(original, html) };
  if (location) item.place = { ...original.place, digest: digest(original.place, location) };
  const review = winterOperatorReviews[item.section];
  const extraHtml = location ? html : conditions;
  const extraPage = review.normalizeSupplement ? review.normalizeSupplement(extraHtml) : extraHtml;
  const hours = winterOperatorHours(item, {
    ...review, proof: saunaDocument(location ?? html).digest,
    supplementProof: extraPage && saunaDocument(extraPage).digest,
  });
  const parse = (stamp = at, primary = location ?? html, extra = extraHtml) =>
    hours.parse(primary, { url: hours.url, checkedAt: stamp }, item.section, extra);
  return { item, html, location, hours, parse, extraHtml };
}

test("winter operator changes need a live ticket check, an exact venue and the original or last verified offer", async () => {
  for (const original of finnishWinterTickets) {
    const { facility, section, data } = catalogue(original);
    const { item, html, location } = fixture(original);
    const planned = (venue, stamp = at) => finnishTicketPages("fi", venue, stamp, true).find(row => row.item === original);
    const route = planned(facility);
    assert.ok(route, original.section);
    assert.equal(planned({ ...facility, operator: "Other" }), undefined);
    assert.equal(planned(facility, original.through + "T12:00:00Z"), undefined);
    assert.equal(applyReviewedFinnishTickets(data, at), false);
    assert.equal(section.admission[0].url, item.previousUrl);
    const evidence = item.read ? await item.read({ html, url: item.url, canStartSource: () => true,
      readPage: async url => { assert.equal(url, item.place.url); return location; } }) : html;
    const apply = stamp => applyFinnishTicketPage({ ...route, item }, section, evidence, stamp);
    assert.throws(() => applyFinnishTicketPage(route, section, evidence, at), /evidence/);
    const unrelated = { title: "Other", prices: ["9 €"], url: "https://example.org/", checkedAt: at };
    section.admission.push(unrelated);
    assert.equal(apply(at), true);
    assert.equal(apply(at), false);
    assert.equal(apply(later), true);
    assert.deepEqual(section.admission, [...(item.updated ?? item.offers).map(v => ({ ...v, url: item.url, checkedAt: later })), unrelated]);
    assert.deepEqual(section.visit.notes, ["Keep"]);
    section.admission[0].terms.push("Manual correction");
    assert.equal(apply("2027-01-03T08:00:00Z"), false);
    assert.equal(section.admission[0].checkedAt, later);
  }
});

test("Laivaranta checks the organiser, season and recurrence in Next data, allowing the remaining count to fall", () => {
  const { item, html, parse } = fixture(ticket("176"));
  const next = html.replace('"remainingCount":36', '"remainingCount":35');
  assert.equal(item.verify(next), true);
  assert.deepEqual(parse(later, next).hours[0].week[2], [{ start: 990, end: 1200 }]);
  for (const change of [
    html.replace("4€/henkilö", "9€/henkilö"), html.replace('"exclude":[]', '"exclude":["2027-02-11"]'),
    html.replace("7328045053", "999"), html.replace('"deleted":null', '"deleted":true'),
    html.replace('"maxDate":', '"other":'), html.replace("__NEXT_DATA__", "other-data"),
    html.replace('{"page":', '{invalid:'), html.replace('lang="fi-FI"', 'lang="en"'),
    html.replace("</body>", '<script id="__NEXT_DATA__"></script></body>'),
  ]) {
    assert.equal(item.verify(change), false);
    assert.throws(() => parse(at, change));
  }
});

test("Kiviranta requires reciprocal links and confirmed access conditions on both current operator pages", async () => {
  const { item, html, location, parse } = fixture(ticket("619"));
  const options = { url: item.url, html, canStartSource: () => true, readPage: async () => assert.fail("unexpected download") };
  await assert.rejects(item.read({ ...options, canStartSource: () => false }), /deferred/);
  const moved = html.replace(new URL(item.place.url).pathname, "/palvelut/other");
  await assert.rejects(item.read({ ...options, html: moved }), /changed/);
  assert.equal(item.verify({ html }), false);
  assert.equal(item.verify({ html: moved, location }), false);
  for (const fee of [html.replace("5 €", "6 €"), html.replace("7–99", "18–99"), html.replace("Satakunta", "Lappi")]) {
    assert.equal(item.verify({ html: fee, location }), false);
    assert.throws(() => parse(at, location, fee));
  }
  const short = location.replace("30.5.2027", "30.4.2027");
  assert.equal(item.verify({ html, location: short }), false);
  assert.throws(() => parse(at, short));
  assert.throws(() => parse(at, location, ""));
  const result = parse();
  assert.deepEqual(result.hoursSupplement, { url: item.url, checkedAt: at });
  for (const weekday of [4, 6]) {
    const [window] = result.hours[0].week[weekday];
    assert.equal(window.restricted, true);
    assert.match(window.note, /Pirkanmaan ja Satakunnan 7–99/u);
  }
});

test("Merry Camping tolerates only the seasonal copyright rollover", () => {
  const { item, html, parse } = fixture(ticket("484"));
  const rollover = html.replace("© 2026", "© 2027");
  assert.equal(item.verify(rollover), true);
  assert.deepEqual(parse("2027-01-07T06:00:00Z", rollover).hours[0].week[3], [{ start: 1020, end: 1140 }]);
  for (const changed of [html.replace("8€", "9€"), html.replace("17-19", "17-18"),
    html.replace("© 2026", "© 2028"), html.replace("</p>", " Peruttu</p>")]) {
    assert.equal(item.verify(changed), false);
    assert.throws(() => parse(at, changed));
  }
});

test("Kuopio prices stop before the event ends, with Tuesday hours resuming on January 19 and continuing after", () => {
  const original = ticket("297");
  const { facility } = catalogue(original);
  const { item, html, parse, extraHtml } = fixture(original);
  assert.match(item.updated[0].title, /19\.1\.2027/u);
  assert.match(item.updated[0].prices[0], /19\.1\.2027/u);
  const plans = stamp => finnishTicketPages("fi", facility, stamp, true).some(row => row.item === original);
  for (const [stamp, expected] of [["2027-01-18T18:59:59.999Z", true], ["2027-01-18T19:00:00Z", false],
    ["2027-01-19T13:00:00Z", false], ["2027-01-26T14:00:00Z", false]]) {
    assert.equal(plans(stamp), expected);
    assert.equal(item.verify(html, stamp), expected);
  }
  const changed = html.replace("19.1. alkaen", "26.1. alkaen");
  assert.equal(item.verify(changed, at), false);
  assert.throws(() => parse(at, changed));
  assert.throws(() => parse(at, html, extraHtml.replace("Holiday meal", "New meal")));
  const standing = parse(at,html,extraHtml);
  assert.match(standing.hours[1].notes.join(" "), /rannekkeella/u);
  assert.match(standing.hours[1].notes.join(" "), /Omia juomia ei saa tuoda/u);
  assert.equal(standing.hours[1].facilityOnly,undefined);
  for (const conditions of ["", extraHtml.replace("rannekkeella", "lipulla"),
    extraHtml.replace("16–21", "16–19"), extraHtml.replace("<p>Saunaan", "<p hidden>Saunaan"),
    extraHtml.replace("<p>Saunaan", "<p><del>Saunaan</del>"), extraHtml.replace("</div>", "<p>Closed</p></div>")]) {
    assert.throws(() => parse(at, html, conditions));
  }
  for (const checked of [at, "2027-01-20T08:00:00Z"]) {
    const result = parse(checked);
    const sessions = date => hoursFor(result, result.hours[1], date, "fi");
    assert.deepEqual(result.exceptions, ["2026-12-22", "2026-12-29", "2027-01-05"].map(date =>
      ({ from: date, to: date, kind: "entry", unconfirmed: true })));
    assert.equal(sessions("2027-01-05"), null);
    assert.equal(sessions("2027-01-12"), null);
    assert.deepEqual(hoursFor(result,result.hours[0],"2027-01-12","fi"),[]);
    assert.deepEqual(sessions("2027-01-19"), [{ start: 960, end: 1260 }]);
    assert.deepEqual(sessions("2027-01-26"), [{ start: 960, end: 1260 }]);
    assert.deepEqual(sessions("2027-02-02"),[{start:960,end:1260}]);
  }
});

test("Finnish winter routes preserve unrelated changes and keep regular sessions separate from holidays and entry", () => {
  for (const original of finnishWinterTickets) {
    const { facility, section } = catalogue(original);
    const { item, html, location, parse, hours, extraHtml } = fixture(original);
    const registered = nordicRoute("fi", facility, new Date(at)).finnish;
    assert.equal(registered.url, item.place?.url ?? item.url);
    assert.equal(registered.extraUrl, item.place ? item.url : winterOperatorReviews[item.section].supplementUrl);
    assert.equal(registered.matches(facility, { ...section, address: "Moved" }), false);
    assert.equal(registered.matches(facility, { ...section, reservationOnly: true }), false);
    assert.equal(registered.matches(facility, { ...section, closure: { from: "2026-12-01" } }), false);
    assert.equal(registered.matches({ ...facility, operator: "Other" }, section), false);
    assert.throws(() => registered.parse(location ?? html, { url: hours.url, checkedAt: at }, item.section, extraHtml));
    assert.throws(() => parse("2026-12-29T11:00:00Z"));
    assert.throws(() => parse(hours.through + "T22:00:00Z"));
    assert.throws(() => parse(at, (location ?? html).replace("<title>", '<meta http-equiv="refresh" content="0"><title>')));
    const result = parse();
    const regular=result.hours[0],entry=result.hours.at(-1);
    assert.equal(regular.facilityOnly, ["fi-kivirannan-sauna-punkalaidun", "fi-merry-camping-avantosauna-merikarvia"].includes(item.section) ? undefined : true);
    if (item.section === "fi-kivirannan-sauna-punkalaidun") {
      assert.equal(regular.week[4][0].restricted, true);
      assert.match(regular.week[4][0].note, /7–99-vuotiaille asukkaille/u);
    }
    assert.equal(regular.kind, "swim");
    assert.equal(entry.kind, "entry");
    assert.deepEqual(entry.week, Array(7).fill(null));
    if (item.code !== "297") {
      const holiday = item.code === "619" ? "2027-01-01" : "2026-12-31";
      assert.equal(hoursFor(result, regular, holiday, "fi"), null);
      const next = item.code === "619" ? "2027-01-08" : "2027-01-07";
      assert.equal(hoursFor(result, regular, next, "fi").length, 1);
    }
    // Only Kiviranta and Merry Camping had an empty programme before replacement.
    assert.equal(registered.ownsPrevious(section, result, at), ["619", "484"].includes(item.code));
    Object.assign(section, { hours: result.hours, exceptions: result.exceptions,
      sources: { hours: regular.source, hoursSupplement: result.hoursSupplement } });
    assert.equal(registered.matches(facility, section), true);
    const renewal = parse(later);
    assert.equal(registered.ownsPrevious(section, renewal, later), true);
    if (extraHtml) assert.equal(registered.matches(facility, { ...section, sources: { hours: regular.source } }), false);
    const changed = structuredClone(section);
    changed.hours.find(h=>h.week.flat().some(t=>t)).week.flat().find(t=>t).end -= 60;
    assert.equal(registered.ownsPrevious(changed, renewal, later), false);
    section.exceptions.push({ from: "2027-01-07", to: "2027-01-07", intervals: [] });
    assert.equal(registered.ownsPrevious(section, renewal, later), false);
  }
});

test("Jätkänkämpän keeps the catalogue filter route without shortening the February seed programme", async () => {
  const { facilities } = JSON.parse(await readFile("public/pilots/fi/catalog.v1.json", "utf8"));
  const item = ticket("297");
  const facility = facilities.find(row => row.id === item.section);
  const [section] = facility.sections;
  const route = nordicRoute("fi", facility, new Date(at)).finnish;
  assert.equal(route.id, item.section);
  assert.equal(route.matches(facility, section), true);
  assert.equal(route.matches({ ...facility, operator: "Another hotel" }, section), false);
  assert.equal(section.hours[0].validTo, "2027-02-28");
  const replacement = fixture(item).parse(at);
  assert.equal(replacement.hours[1].validTo, "2027-02-28");
  assert.equal(route.ownsPrevious(section, replacement, new Date(at)), false);
  const edited = structuredClone(section);
  edited.hours[0].week[1][0].end -= 60;
  assert.equal(route.matches(facility, edited), false);
});
