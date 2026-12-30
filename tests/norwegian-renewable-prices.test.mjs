import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { hoursFor } from "../src/availability.ts";
import { norwayAuditPools, norwayAuditProgramme } from "../scripts/norway-audit-winter-hours.mjs";
import { norwegianAuditPool, norwegianAuditRenewals } from "../scripts/norwegian-audit-renewals.mjs";
import norway from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyVerifiedNorwegianTariff, norwegianTariffFingerprint, norwegianTariffRoute, verifyNorwegianTariff } from "../scripts/norwegian-reviewed-admission.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { applyNordicTicketReview, nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const venue = id => structuredClone(norway.facilities.find(f => f.id === "no-" + id));
const ticket = f => f.sections[0].admission[0];
const time = "2027-01-02T03:00:00.000Z";
const later = (at, ms) => new Date(Date.parse(at) + ms).toISOString();
const halfDay = 12 * 60 * 60_000;

test("Norway keeps explicitly dated tariffs separate from undated and seasonal rechecks", () => {
  for (const id of ["ado-arena", "roykenbadet", "ostfoldbadet", "kongstenbadet", "meloy-fritidsbad"]) {
    assert.equal(norwegianTariffRoute(venue(id), new Date(time)), undefined, id);
  }
  for (const id of ["the-well", "polarbadet", "austevollbadet", "gimse-svommehall"]) {
    const f = venue(id);
    assert.deepEqual(norwegianTariffRoute(f, new Date(time)), [ticket(f).url]);
    ticket(f).checkedAt = time;
    assert.equal(norwegianTariffRoute(f, new Date(later(time, halfDay - 1))), undefined);
    assert.deepEqual(norwegianTariffRoute(f, new Date(later(time, halfDay))), [ticket(f).url]);
    ticket(f).terms.push("Different ticket");
    assert.equal(norwegianTariffRoute(f, new Date(later(time, halfDay))), undefined);
  }
  // Gimse closes at the end of April. The last check must expire by then.
  const gimse = venue("gimse-svommehall");
  assert.ok(norwegianTariffRoute(gimse, new Date("2027-04-29T21:59:59Z")));
  assert.equal(norwegianTariffRoute(gimse, new Date("2027-04-29T22:00:00Z")), undefined);
});

test("Norway ignores only the reviewed copyright line and live counter, never crossed-out rates or changed terms", () => {
  const f = venue("the-well");
  const article = '<main>Daypass 645 kr · 2026<div class="rich-text"><p><span>© 2026 The Well</span></p></div></main>';
  const hash = html => norwegianTariffFingerprint(f, html).page;
  assert.equal(hash(article), hash(article.replace("© 2026", "© 2027")));
  for (const changed of [article.replace("645", "745"), article.replace("2026", "2027"),
    article.replace("645", "<del>645</del>"), article.replace("645", '<span style="text-decoration:line-through">645</span>')]) {
    assert.notEqual(hash(article), hash(changed));
  }
  const sea = venue("nordnes-sjobad");
  const body = "<main>Voksen 95,- Besøkende - Ute 4,1°C Basseng 35°C Sjøvann 8,5°C English Personvern</main>";
  const digest = html => norwegianTariffFingerprint(sea, html).page;
  assert.equal(digest(body), digest(body.replace("- Ute 4,1°C", "9 Ute 3°C").replace("35°C", "34°C")));
  assert.notEqual(digest(body), digest(body.replace("95,-", "99,-")));
});

test("The Råholt and Sarpsborg 2027 prices require fresh evidence within their local calendar window", () => {
  for (const [id, price] of [["raholt-bad", "160 / 185 kr"], ["sarpsborg-svommehall", "115 kr"]]) {
    const f = venue(id), s = f.sections[0];
    const [rule] = nordicTicketReviews.get(s.id);
    const scheduled = at => nordicReviewedArticles("no", f, at, true).some(p => p.rules.includes(rule));
    assert.equal(scheduled("2026-12-31T22:59:59Z"), false);
    assert.equal(scheduled("2026-12-31T23:00:00Z"), true);
    assert.equal(scheduled("2027-12-30T23:00:00Z"), false);
    const entry = { facility: f, section: s };
    assert.equal(applyNordicTicketReview("no", f, s, entry, time), false);
    assert.ok(recordNordicTicket(s, rule, { url: rule.url, checkedAt: time }, true));
    assert.ok(ticket(f).prices[0].includes(price));
    const prior = structuredClone(s);
    assert.equal(recordNordicTicket(s, rule, { url: rule.url, checkedAt: rule.until }, true), false);
    assert.deepEqual(s, prior);
  }
});

test("Nærøysund rechecks include the exact public supervision panel for each pool", () => {
  for (const id of ["naeroysund-arena-svommehall", "rorvikhallen"]) {
    const f = venue(id), s = f.sections[0];
    const [rule] = nordicTicketReviews.get(s.id);
    const body = '<title>Svømmehall</title><article class="artikkel"><div class="faqWrapper js-faq">' +
      '<div class="faq"><div class="divFaqSporsmal"><button aria-controls="rules" class="js-toggle-faq-button">' +
      'Ordensregler svømmehaller</button></div><div class="divFaqSvar" aria-hidden="true" id="rules">' +
      'Barn under 11 år må ha følge</div></div></div><p>Voksen 116,-</p></article>';
    const hash = html => reviewedArticleFingerprint(html, rule.url).digest;
    assert.notEqual(hash(body), hash(body.replace("11 år", "12 år")));
    assert.throws(() => hash(body.replace('id="rules"', 'id="other"')), /panel/u);
    const scheduled = nordicReviewedArticles("no", f, time, true).find(page => page.rules.includes(rule));
    assert.equal(scheduled.interval, 24);
    f.municipalityCode = "0000";
    assert.ok(!nordicReviewedArticles("no", f, time, true).some(page => page.rules.includes(rule)));
  }
});

test("Only a matching recheck can retire a duplicate price note, preserving payment and access information", () => {
  for (const id of ["sarpsborg-svommehall", "tronderhallen"]) {
    const f = venue(id), s = f.sections[0];
    const [rule] = nordicTicketReviews.get(s.id);
    const edited = rule.retiredPriceNote + " Sjekk med resepsjonen.";
    s.visit.notes = ["Annen informasjon", rule.retiredPriceNote, edited];
    const visit = structuredClone(s.sources.visit);
    const page = nordicReviewedArticles("no", f, time, true).find(p => p.rules.includes(rule));
    const start = structuredClone(s);
    assert.throws(() => applyNordicReviewedArticle(page, s, "<title>Priser</title><main>Ny betingelse</main>", time), /changed/u);
    assert.deepEqual(s, start);
    const confirmed = { url: rule.url, checkedAt: time };
    assert.equal(recordNordicTicket(s, rule, confirmed), false);
    assert.deepEqual(s, start);
    assert.equal(recordNordicTicket(s, rule, confirmed, true), true);
    assert.equal(recordNordicTicket(s, rule, { ...confirmed, checkedAt: later(time, halfDay) }, true), true);
    assert.deepEqual(s.sources.visit, visit);
    const retained = id === "sarpsborg-svommehall"
      ? ["Ledsagere med gyldig ledsagerbevis kommer inn gratis. Betal med kontanter, kort eller Vipps."] : [];
    assert.deepEqual(s.visit.notes, ["Annen informasjon", ...retained, edited]);
    ticket(f).terms.push("Manuell rettelse");
    const updated = structuredClone(s);
    assert.equal(recordNordicTicket(s, rule, { ...confirmed, checkedAt: later(time, halfDay * 2) }, true), false);
    assert.deepEqual(s, updated);
  }
});

test("Lustrabadet switches only the exact old ticket after the 2027 poster takes effect", async () => {
  const f = venue("lustrabadet"), s = f.sections[0];
  const old = structuredClone(ticket(f));
  const pricePage = "https://www.lustrabadet.no/heim/nye-prisar-fr-1-januar-2027";
  const at = new Date("2026-12-31T23:00:00Z");
  assert.equal(norwegianTariffRoute(f, new Date(+at - 1)), undefined);
  const routes = [];
  norwegianTariffRoute(f, at, (...args) => routes.push(args));
  assert.deepEqual(routes.map(r => r[2]), ["norwegianReviewedTariff", "norwegianTariffPoster"]);
  assert.match(routes[1][3], /Prisliste\+2027\.jpg$/u);
  const urls = norwegianTariffRoute(f, at);
  assert.deepEqual(urls, [pricePage]);
  await assert.rejects(verifyNorwegianTariff(urls, async () => "<main>Ny plakat</main>", assert.fail, () => true), /poster changed/u);
  applyVerifiedNorwegianTariff(s, urls, new Date(+at - 1).toISOString());
  assert.deepEqual(ticket(f), old);
  ticket(f).terms.push("Different offer");
  assert.equal(norwegianTariffRoute(f, at), undefined);
  ticket(f).terms.pop();
  applyVerifiedNorwegianTariff(s, urls, at.toISOString());
  assert.equal(ticket(f).url, pricePage);
  assert.match(ticket(f).prices.join(" "), /215 kr.*180 kr.*95 kr/u);
  assert.equal(norwegianTariffRoute(f, new Date(+at + halfDay - 1)), undefined);
  assert.deepEqual(norwegianTariffRoute(f, new Date(+at + halfDay)), urls);
  assert.equal(norwegianTariffRoute(f, new Date("2027-12-30T23:00:00Z")), undefined);
  const legacy = venue("kragero-resort-spa");
  const prior = structuredClone(ticket(legacy));
  applyVerifiedNorwegianTariff(legacy.sections[0], norwegianTariffRoute(legacy, at), time);
  assert.deepEqual(ticket(legacy), { ...prior, checkedAt: time });
});

const bardu = "barduhallen-svommehall";
const barduSite = "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/";
const barduTariff = "https://www.bardu.kommune.no/priser-og-gebyrer/";
const barduPages = [barduTariff, barduSite + "offentlig-bading/"];
const barduReview = "2026-12-30T14:00:00.000Z";

test("Barduhallen requires its own controlled municipal price panel and correct year columns", () => {
  const f = venue(bardu);
  const rows = Array.from({ length: 8 }, (_, i) =>
    "<tr><td>Post " + i + "</td><td>kr 94</td><td>kr 97</td></tr>").join("");
  const html = '<title>Priser</title><main><article class="artikkel"><h2>Barduhallen</h2>' +
    '<div class="faqWrapper" data-id="faqkategori-314"><div class="faq" data-id="faqsporsmal-1395">' +
    '<div class="divFaqSporsmal"><button class="js-toggle-faq-button" aria-expanded="false" aria-controls="panel">' +
    'Leiepriser svømmehall</button></div><div class="divFaqSvar" aria-hidden="true" id="panel">' +
    '<div data-id="tabell-288"><table><thead><tr><th>Offentlig bading</th><th>Pris i 2025</th><th>Pris i 2026</th>' +
    '</tr></thead><tbody>' + rows + '</tbody></table></div></div></div></div></article></main>';
  const hash = body => norwegianTariffFingerprint(f, body, barduTariff).page;
  for (const change of [html.replace("kr 97", "kr 99"), html.replace("kr 97", "<del>kr 97</del>"),
    html.replace("kr 97", '<span hidden>kr 97</span>')]) assert.notEqual(hash(change), hash(html));
  for (const change of [html.replace("Barduhallen", "Annen hall"), html.replace("2026", "2027"),
    html.replace('id="panel"', 'id="other"')]) assert.throws(() => hash(change), /panel/u);
});

test("Barduhallen migrates only the exact old offer after both pages match and keeps it across seed merges", async () => {
  const f = venue(bardu), s = f.sections[0];
  const snapshot = { ...norway, facilities: [f], cardThumbnails: undefined };
  const reviewedSeed = structuredClone(snapshot);
  const at = new Date(barduReview);
  assert.deepEqual(norwegianTariffRoute(f, at), barduPages);
  const offer = structuredClone(ticket(f));
  const planned = [];
  await refreshNordicCatalogue(snapshot, { reviewedSeed, now: at, fetchImpl: assert.fail,
    plan(id, field, adapter, link) {
      if (id === s.id && field === "admission") planned.push(link);
    } });
  assert.deepEqual(planned, barduPages);
  const failed = await refreshNordicCatalogue(snapshot, { reviewedSeed, now: at, report() {},
    fetchImpl: async () => new Response("Not found", { status: 404 }) });
  assert.deepEqual(ticket(failed.facilities[0]), offer);
  s.website = barduSite;
  applyVerifiedNorwegianTariff(s, [barduTariff], barduReview);
  applyVerifiedNorwegianTariff(s, barduPages, "2026-12-30T23:00:00Z");
  assert.deepEqual(ticket(f), offer);
  s.admission[0].terms.push("Manuell rettelse");
  assert.equal(norwegianTariffRoute(f, at), undefined);
  s.admission[0].terms.pop();
  s.address += " 2";
  assert.equal(norwegianTariffRoute(f, at), undefined);
  s.address = reviewedSeed.facilities[0].sections[0].address;
  assert.deepEqual(norwegianTariffRoute(f, at), barduPages);
  applyVerifiedNorwegianTariff(s, barduPages, barduReview);
  const expected = [{ ...offer, url: barduTariff, checkedAt: barduReview }];
  assert.deepEqual(s.admission, expected);
  assert.equal(norwegianTariffRoute(f, at), undefined);
  const next = await refreshNordicCatalogue(snapshot, { reviewedSeed, now: new Date(+at + 1_800_000), report() {},
    fetchImpl: async () => new Response("Not found", { status: 404 }) });
  assert.deepEqual(next.facilities[0].sections[0].admission, expected);
  assert.equal(norwegianTariffRoute(f, new Date("2026-12-30T23:00:00Z"), assert.fail), undefined);
});


function reviewedFurumo() {
  const facility = venue("furumo-svommehall"), section = facility.sections[0];
  const previous = norwayAuditPools.find(rule => rule.id === facility.id);
  const renewal = norwegianAuditRenewals.find(rule => rule.id === facility.id);
  const source = { url: previous.url(facility.id), checkedAt: "2026-12-30T14:15:00.000Z" };
  const notices = "<title>Jul og nyttår 2026</title><p>31. desember 10–15. 1. nyttårsdag stengt.</p>";
  const hours = "<title>Ordinære åpningstider fra 2. januar</title><p>Mandag 06:15–15:45</p>";
  const proof = body => createHash("sha256").update(body).digest("hex");
  const pool = norwegianAuditPool({ ...renewal, proof: proof(notices), extraProof: proof(hours) }, new Date(source.checkedAt));
  assert.equal(pool.matches(facility, section), false, "Cannot introduce hours from the blank seed");
  const old = { ...source, checkedAt: "2026-12-18T22:46:38.047Z" };
  section.sources.hours = old;
  Object.assign(section, norwayAuditProgramme(previous.schedule(), old, previous.name, previous.from, previous.through));
  assert.equal(pool.matches(facility, section), true);
  return { facility, section, source, notices, hours, pool };
}

test("Furumo rechecks an unchanged winter programme only after both reviewed pages pass", async () => {
  const { facility, section, source, notices, hours, pool } = reviewedFurumo();
  const hits = [];
  const result = await pool.collectTimetable(source, async (url, options) => {
    hits.push(url);
    assert.equal(options.redirect, "manual");
    const body = url === source.url ? notices : hours;
    const response = new Response(body, { headers: { "content-type": "text/html; charset=UTF-8" } });
    return Object.defineProperty(response, "url", { value: url });
  });
  assert.deepEqual(hits, [source.url, pool.extraUrl]);
  assert.equal(result.admission, undefined);
  section.hours = result.hours;
  section.exceptions = result.exceptions;
  section.sources.hours = source;
  section.sources.hoursSupplement = result.hoursSupplement;
  assert.equal(pool.matches(facility, section), true, "Second cycle");
  const rows = day => hoursFor(section, section.hours[0], day, "no");
  assert.deepEqual(rows("2026-12-30"), [{ start: 600, end: 975 }]);
  assert.deepEqual(rows("2026-12-31"), [{ start: 600, end: 900 }]);
  assert.deepEqual(rows("2027-01-01"), []);
  assert.deepEqual(rows("2027-01-02"), [{ start: 600, end: 975 }]);
  assert.deepEqual(rows("2027-01-04"), [{ start: 375, end: 945 }]);
  assert.equal(rows("2027-02-01"), null);
  section.hours[0].week[0][0].start++;
  assert.equal(pool.matches(facility, section), false);
});

test("Furumo rejects redirects, added links, changed notices, missing supplements and dates outside January", async () => {
  const { facility, section, source, notices, hours, pool } = reviewedFurumo();
  const expected = structuredClone(section);
  const hits = [];
  await assert.rejects(pool.collectTimetable(source, async url => {
    hits.push(url);
    return new Response("moved", { status: 302, headers: { location: source.url + "new/" } });
  }), /Unexpected Furumo response/u);
  assert.deepEqual(hits, [source.url]);
  const link = '<a href="https://example.org/">hours</a>';
  const parse = (first, second, check = source) => pool.parse(first, check, facility.id, second);
  assert.throws(() => parse(notices + link, hours), /review/u);
  assert.throws(() => parse(notices, hours + link), /review/u);
  assert.throws(() => parse(notices.replace("10–15", "10–14"), hours), /review/u);
  assert.throws(() => parse(notices, hours.replace("06:15", "07:15")), /review/u);
  assert.throws(() => parse(notices, undefined), /review/u);
  assert.throws(() => parse(notices, hours, { ...source, checkedAt: "2027-01-31T23:00:00Z" }), /review/u);
  assert.deepEqual(section, expected);
});
