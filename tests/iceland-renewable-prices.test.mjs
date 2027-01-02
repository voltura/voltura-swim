import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with { type: "json" };
import { admissionVisible } from "../src/model.ts";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionRoutes } from "../scripts/collection-health.mjs";
import { applyIcelandTariff, icelandTariff } from "../scripts/iceland-reviewed-admission.mjs";
import { secretLagoonCurrentEdition } from "../scripts/iceland-secret-lagoon-current-edition.mjs";
import { matchesReviewedArticleDigest } from "../scripts/norwegian-roros-article-editions.mjs";
import { icelandRenewableTickets } from "../scripts/iceland-renewable-tickets.mjs";
import { icelandTicketReviews } from "../scripts/iceland-ticket-reviews.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { applyNordicTicketReview, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { reykjavikAdmissionUrl, reykjavikTariffNotice } from "../scripts/reykjavik-admission.mjs";

const at = "2027-01-03T00:15:00.000Z";
const site = id => structuredClone(seed.facilities.find(f => f.id === "is-" + id));
const pageFor = (facility, stamp = at) => nordicReviewedArticles("is", facility, stamp, true)
  .find(page => page.keys.includes("admission"));
const inSlot = slot => new Date(Date.parse(at) + slot * 1_800_000);

test("Iceland city prices require a fresh download every 12 hours and preserve other terms and independent observations", () => {
  const members = icelandRenewableTickets.filter(r => r.url === pageFor(site("stefanslaug")).url);
  assert.equal(members.length, 5);
  const slots = new Set();
  for (const review of members) {
    const facility = site(review.sectionId.slice(3)), [section] = facility.sections;
    const initial = structuredClone(section);
    assert.equal(applyNordicTicketReview("is", facility, section, { facility, section }, at), false);
    assert.deepEqual(section, initial);
    const page = pageFor(facility);
    assert.equal(page.interval, 24);
    slots.add(page.slot);
    const schedule = Array.from({ length: 96 }, (_, i) => i).filter(i =>
      nordicReviewedArticles("is", facility, inSlot(i).toISOString()).some(p => p.rules.includes(review)));
    assert.deepEqual(schedule, [0, 24, 48, 72].map(i => page.slot + i));

    const html = "<title>Gjaldskrá sundlauga</title><main><h1>Fjarðabyggð</h1><p>Fullorðnir 1.145 kr.</p><p>Börn undir 16 ára fá frítt í sund.</p></main>";
    const { digest } = nordicPageFingerprint(html, page.url);
    const fixture = { ...page, rules: [{ ...review, digest }] };
    for (const change of [html.replace("1.145", "1.200"), html.replace("16 ára", "14 ára"),
      html.replace("<p>", "<p hidden>"), html.replace("<p>", "<p><s>"), html.replace("<main>", '<link rel="canonical" href="/other"><main>')]) {
      assert.throws(() => applyNordicReviewedArticle(fixture, section, change, at));
      assert.deepEqual(section, initial);
    }
    for (const i of schedule) {
      const stamp = inSlot(i).toISOString();
      applyNordicReviewedArticle(fixture, section, html, stamp);
      assert.deepEqual(section.admission, [{ ...review.offer, checkedAt: stamp, url: page.url }]);
    }
    section.admission[0].prices = ["Independent review"];
    const edited = structuredClone(section);
    applyNordicReviewedArticle(fixture, section, html, inSlot(120).toISOString());
    assert.deepEqual(section, edited);
  }
  assert.equal(slots.size, 1);
});

test("Álftaneslaug retains both pool measurements when January ticket checks activate or expire", () => {
  const facility = site("alftaneslaug");
  const january = pageFor(facility);
  const ticket = january.rules.find(r => r.offer);
  assert.equal(ticket.offer.prices[0], "Stakur aðgangur 1.380 ISK");
  assert.ok(january.keys.includes("temperature") && january.keys.includes("dimensions"));
  for (const stamp of ["2026-12-31T23:59:59Z", "2027-12-31T00:00:00Z"]) {
    const page = nordicReviewedArticles("is", facility, stamp, true).find(p => p.url === january.url);
    assert.deepEqual(page.rules, january.rules.filter(rule => rule !== ticket));
    assert.deepEqual(page.keys, ["dimensions", "temperature"]);
    assert.equal(page.slot, january.slot);
    assert.equal(pageFor(facility, stamp), undefined);
  }
  assert.ok(pageFor(facility, "2027-01-01T00:00:00Z").rules.includes(ticket));
});

test("Skeiðalaug 2027 checks accept only the two reviewed destinations for the Brautarholt pool", () => {
  const facility = site("skeidalaug"), [section] = facility.sections;
  const municipal = section.website, directory = "https://laug.is/laug/skeidalaug";
  for (const website of [municipal, directory]) {
    section.website = website;
    const page = pageFor(facility);
    assert.equal(page.url, municipal);
    assert.deepEqual(page.rules.find(r => r.offer).offer.prices, ["Fullorðnir 3.000 ISK", "11–18 ára 500 ISK", "0–10 ára frítt",
      "67 ára og eldri og öryrkjar 1.500 ISK"]);
    assert.equal(pageFor(facility, "2026-12-31T23:59:59Z"), undefined);
  }
  for (const website of [directory + "/", municipal + "?other", "https://laug.is/laug/neslaug", "https://example.org/"]) {
    section.website = website;
    assert.equal(pageFor(facility), undefined);
  }
  section.website = municipal;
  section.address += " 2";
  assert.equal(pageFor(facility), undefined);
});

test("Þingeyjarsveit keeps the two pages, different age bands and types of access separate", () => {
  const gym = site("ithrottamidstod-reykjahlid"), pool = site("sundlaugin-laugum");
  const first = pageFor(gym), second = pageFor(pool);
  assert.equal(first.url, second.url);
  assert.equal(first.slot, second.slot);
  assert.deepEqual([first.rules[0].pdfPage, second.rules[0].pdfPage], [1, 2]);
  assert.match(first.rules[0].offer.prices[1], /15–18/);
  assert.match(second.rules[0].offer.prices[1], /6–18/);
  for (const venue of [gym, pool]) {
    const [section] = venue.sections;
    const initial = structuredClone(section);
    assert.equal(pageFor(venue, "2026-12-31T23:59:59Z"), undefined);
    assert.throws(() => applyNordicReviewedArticle(pageFor(venue), section, Buffer.from("%PDF-changed"), at), /changed/);
    assert.deepEqual(section, initial);
  }
});

test("Fontana and Höfn update only the effective ticket and preserve its sibling", async () => {
  for (const [id, slot] of [["laugarvatn-fontana", 1], ["sundlaug-hafnar-i-hornafirdi", 7]]) {
    const facility = site(id), [section] = facility.sections;
    const now = inSlot(slot);
    const initial = structuredClone(section);
    const active = icelandTariff(facility, now);
    assert.equal(active.url, section.admission[1].url);
    assert.equal(icelandTariff(facility, inSlot(slot + 1)), undefined);
    const end = new Date(now);
    end.setUTCFullYear(2026, 11, 31);
    assert.equal(icelandTariff(facility, end), undefined);
    await assert.rejects(active.verify("<title>New rates</title><main>Different terms</main>"), /changed/);
    assert.deepEqual(section, initial);
    const confirmed = { ...section.admission[1], checkedAt: now.toISOString() };
    for (const change of [{ checkedAt: end.toISOString() }, { prices: ["unknown"] }, { scope: "a different season" }]) {
      assert.equal(applyIcelandTariff(section, { ...confirmed, ...change }), false);
      assert.deepEqual(section, initial);
    }
    assert.equal(applyIcelandTariff(section, confirmed), true);
    assert.deepEqual(section.admission, [initial.admission[0], confirmed]);
    assert.ok(icelandTariff(facility, inSlot(slot + 24)));
    section.admission[1].terms = ["Edited by another source"];
    assert.equal(icelandTariff(facility, inSlot(slot + 24)), undefined);
    assert.equal(applyIcelandTariff(section, confirmed), false);
    assert.deepEqual(section.admission[1].terms, ["Edited by another source"]);
  }
});

test("A changed script shell, a different website or a failed download cannot refresh Krossneslaug or Sky Lagoon", async () => {
  for (const [id, slot] of [["krossneslaug", 13], ["sky-lagoon", 19]]) {
    const facility = site(id), [section] = facility.sections;
    const now = inSlot(slot), initial = structuredClone(section.admission);
    const ticket = icelandTariff(facility, now, undefined, true);
    await assert.rejects(ticket.verify("<title>Redirected</title><main>Try again</main>"), /changed/);
    const catalogue = { ...seed, facilities: [facility] };
    const seen = [];
    const offline = async url => { seen.push(String(url)); throw new Error("offline"); };
    const result = await refreshNordicCatalogue(catalogue, { now, reviewedSeed: catalogue, download: offline,
      fetchImpl: offline, report() {} });
    assert.ok(seen.includes(ticket.url));
    assert.deepEqual(result.facilities[0].sections[0].admission, initial);
    section.website += "?other-pool";
    assert.equal(icelandTariff(facility, now), undefined);
  }
});

test("Reykjavík dry planning identifies both mandatory checks and declines a moved destination", async () => {
  const facility = site("laugardalslaug");
  const catalogue = { ...seed, facilities: [facility] };
  const routes = async () => ((await collectionRoutes(catalogue, new Date(at))).get(facility.id) ?? [])
    .filter(r => r.adapter === "reykjavikAdmission").map(r => [r.field, r.url]);
  assert.deepEqual(await routes(), [["admission", reykjavikAdmissionUrl], ["admissionSupplement", reykjavikTariffNotice]]);
  facility.sections[0].location[0] += 0.1;
  assert.deepEqual(await routes(), []);
});

test("Only live weather measurements may change on the Vogar municipal tariff", () => {
  const url = "https://www.vogar.is/is/stjornsysla/gjaldskrar_og_talnaefni/gjaldskra-2026";
  const article = '<title>Vogar</title><div id="qn" class="qn"><div id="weatherData-1473" class="weatherData type-forec" data-title="Straumsvík">' +
    '<span class="weather__temperature red"><span>1</span></span><span class="weather__winddirection">NNA</span>' +
    '<span class="weather__windspeed">6</span><span class="weather__windunit">m/s</span></div></div>' +
    "<article>Sundlaug, aðgangseyrir. 18–66 ára 1.000 ISK.</article>";
  const digest = html => reviewedArticleFingerprint(html, url).digest;
  const changed = article.replace(">6<", ">8<").replace(">NNA<", ">SV<").replace(">1<", ">-4<");
  assert.equal(digest(changed), digest(article));
  assert.notEqual(digest(changed.replace("1.000", "1.200")), digest(article));
  assert.notEqual(digest(changed.replace("18–66", "19–66")), digest(article));
  for (const change of [article.replace("Straumsvík", "Reykjavík"), article.replace(">6<", ">Stakt gjald 6<"),
    article.replace(">NNA<", "><s>NNA</s><"), article.replace(">1<", ">1.000<"), article.replace("m/s", "ISK")]) {
    assert.throws(() => digest(change), /Vogar weather/);
  }
  const differentVenue = url.replace("2026", "2027");
  assert.notEqual(reviewedArticleFingerprint(changed, differentVenue).digest,
    reviewedArticleFingerprint(article, differentVenue).digest);
});

test("Every annual Iceland tariff leaves a full day for the displayed price to expire", () => {
  // Secret Lagoon is not an annual tariff: the directly observed operator
  // page changed during the day. Its old rule ends at the exact first
  // observation of the successor, not a calendar-year price boundary.
  const replaced = icelandRenewableTickets.filter(r => r.sectionId === "is-secret-lagoon" && r.until);
  assert.equal(replaced.length, 1);
  const old = replaced[0];
  const successor = icelandRenewableTickets.find(r => r.sectionId === old.sectionId && r.from === old.until);
  assert.ok(successor && successor.url === old.url && successor.checkedAt === successor.from);
  const venue = site(old.sectionId.slice(3));
  assert.ok(pageFor(venue, new Date(Date.parse(old.until) - 1).toISOString())?.rules.includes(old));
  assert.ok(!pageFor(venue, old.until)?.rules.includes(old));
  assert.ok(pageFor(venue, successor.from)?.rules.includes(successor));
  // Grandi is likewise an exact independently observed article edition,
  // not a calendar-year price boundary (the tariff itself is unchanged).
  const grandi = icelandRenewableTickets.find(r=>r.sectionId==="is-grandi-spa"&&r.until);
  assert.equal(grandi?.until,"2027-01-01T18:01:06.605Z");
  const grandiSite=site("grandi-spa");
  assert.ok(pageFor(grandiSite,new Date(Date.parse(grandi.until)-1).toISOString())?.rules.includes(grandi));
  assert.ok(!pageFor(grandiSite,grandi.until)?.rules.includes(grandi));
  // These two operator observations also supersede a prior edition at
  // an exact daytime receipt rather than an annual statutory boundary.
  const observed = [
    ["is-midgardur-spa","2027-01-02T03:36:17.878Z"],
    ["is-reykjabod","2027-01-02T03:43:10.892Z"],
  ].map(([sectionId,until])=>{
    const prior=icelandRenewableTickets.find(r=>r.sectionId===sectionId&&r.until===until);
    const current=icelandTicketReviews.find(r=>r.sectionId===sectionId&&r.checkedAt===until);
    assert.ok(prior&&current&&prior.url===current.url);
    const facility=site(sectionId.slice(3)),before=new Date(Date.parse(until)-1).toISOString();
    const pages=stamp=>nordicReviewedArticles("is",facility,stamp,true).flatMap(page=>page.rules);
    assert.ok(pages(before).includes(prior));
    assert.ok(!pages(until).includes(prior));
    assert.ok(!pages(before).includes(current));
    assert.ok(pages(until).includes(current));
    return prior;
  });
  const annual = icelandRenewableTickets.filter(r => r.until && r !== old && r !== grandi && !observed.includes(r));
  assert.ok(annual.some(r => r.until.startsWith("2026")) && annual.some(r => r.until.startsWith("2027")));
  for (const rule of annual) {
    const facility = site(rule.sectionId.slice(3));
    const deadline = new Date(rule.until);
    const latest = new Date(+deadline - 1).toISOString();
    assert.ok(pageFor(facility, latest)?.rules.includes(rule), rule.sectionId);
    assert.ok(!pageFor(facility, rule.until)?.rules.includes(rule), rule.sectionId);
    const nextYear = new Date(Date.UTC(deadline.getUTCFullYear() + 1, 0, 1));
    assert.equal(admissionVisible({ checkedAt: latest }, nextYear), false);
    assert.equal(admissionVisible({ checkedAt: latest }, new Date(+nextYear - 1)), true);
  }
});

test("Secret Lagoon accepts only the independently rechecked current successor projection from its observation", () => {
  const edition = secretLagoonCurrentEdition;
  const rule = icelandRenewableTickets.find(r => r.sectionId === edition.sectionId && r.from === edition.from);
  const old = icelandRenewableTickets.find(r => r.sectionId === edition.sectionId && r.until === edition.from);
  const before = new Date(Date.parse(edition.checkedAt) - 1).toISOString();
  assert.ok(rule && old);
  assert.equal(matchesReviewedArticleDigest(rule, edition.original, rule.from), true);
  assert.equal(matchesReviewedArticleDigest(rule, edition.digest, before), false);
  assert.equal(matchesReviewedArticleDigest(rule, edition.digest, edition.checkedAt), true);
  assert.equal(matchesReviewedArticleDigest(old, edition.digest, edition.checkedAt), false);
  assert.equal(matchesReviewedArticleDigest({...rule,sectionId:"other"}, edition.digest, edition.checkedAt), false);
  assert.equal(matchesReviewedArticleDigest({...rule,url:edition.url+"other"}, edition.digest, edition.checkedAt), false);
  assert.equal(matchesReviewedArticleDigest({...rule,from:before}, edition.digest, edition.checkedAt), false);
  assert.equal(matchesReviewedArticleDigest(rule, edition.digest.replace(/^d/, "a"), edition.checkedAt), false);
  assert.deepEqual(rule.offer.prices, ["Ages 15 and older 4,750 ISK","Ages 14 and younger 280 ISK",
    "Seniors 67+ and people with disabilities 3,470 ISK with current ID"]);
  assert.deepEqual(rule.offer.terms,["Maximum three children per parent. Advance booking recommended."]);
  const facility = site("secret-lagoon");
  assert.ok(pageFor(facility,edition.checkedAt).rules.includes(rule));
  const section = structuredClone(facility.sections[0]);
  section.admission = [{...rule.previous,checkedAt:"2026-12-31T17:45:06.105Z"}];
  assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:edition.checkedAt},true),true);
  assert.deepEqual(section.admission,[{...rule.offer,url:rule.url,checkedAt:edition.checkedAt}]);
  section.admission.push({title:"Independent product",scope:"Independent",prices:["100 ISK"],terms:[],url:rule.url,checkedAt:edition.checkedAt});
  const unrelated = structuredClone(section.admission);
  assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:"2027-01-01T15:15:00Z"},true),false);
  assert.deepEqual(section.admission,unrelated);
});

test("The enacted Snæfellsbær 2027 dates and youth prices stay attached to their own pools", () => {
  const [olafsvik, lysuholl] = ["sundlaug-olafsvikur", "lysuholslaug"].map(id => pageFor(site(id)).rules[0]);
  assert.equal(olafsvik.effectiveDateProof.pdfPage, 2);
  assert.match(olafsvik.effectiveDateProof.proof, /Tekur gjaldskrá þessi gildi þann 1\. janúar 2027/);
  assert.match(olafsvik.offer.terms[1], /2026/);
  assert.match(lysuholl.proofs[0], /Gildir frá 1\. janúar 2027/);
  assert.deepEqual(olafsvik.offer.prices.slice(0, 2), ["Fullorðnir 1.400 ISK", "Börn 10–17 ára 400 ISK"]);
  assert.deepEqual(lysuholl.offer.prices.slice(0, 2), ["Fullorðnir 2.000 ISK", "Börn 10–17 ára 500 ISK"]);
  for (const review of [olafsvik, lysuholl]) {
    const venue = site(review.sectionId.slice(3));
    assert.equal(pageFor(venue, "2026-12-31T23:59:59Z"), undefined);
    assert.ok(pageFor(venue, "2027-01-01T00:00:00Z").rules.includes(review));
  }
});

test("Only a successful replacement removes the old price from visitor copy, even after the next seed merge", () => {
  const cases = icelandRenewableTickets.filter(r => r.retiredPriceNote).map(rule => ({
    facility: site(rule.sectionId.slice(3)), retired: rule.retiredPriceNote, remaining: rule.remainingNote,
    apply: section => recordNordicTicket(section, rule, { checkedAt: at, url: rule.url }, true),
  }));
  assert.equal(cases.length, 7);
  for (const [id, marker, remaining] of [
    ["laugarvatn-fontana", "7.490 ISK", "Aldurstakmark er 2 ár. Aðgangur að brauðferðinni er seldur sérstaklega."],
    ["sundlaug-hafnar-i-hornafirdi", "1.450 kr."],
    ["sky-lagoon", "14,990 ISK", "Sér adds private changing and shower facilities."],
  ]) {
    const facility = site(id), [section] = facility.sections;
    const retired = section.visit.notes.find(note => note.includes(marker));
    const offer = { ...section.admission.at(-1), checkedAt: at };
    if (id === "sky-lagoon") {
      offer.prices = ["Saman fyrir fullorðna frá 16.990 ISK", "Saman fyrir ungmenni 8.495 ISK"];
      offer.terms = ["Aðgangur í lónið, sjö skrefa Skjól, sameiginleg búningsaðstaða og handklæði. Sér með einkaklefa er annar pakki."];
    }
    cases.push({ facility, retired, remaining, apply: candidate => applyIcelandTariff(candidate, offer) });
  }
  for (const { facility, retired, remaining, apply } of cases) {
    const seedCopy = { ...seed, facilities: [facility] };
    const catalogue = { ...seed, facilities: [structuredClone(facility)] };
    const [section] = catalogue.facilities[0].sections;
    const id = section.id;
    assert.ok(retired && section.visit.notes.includes(retired), id);
    const provenance = structuredClone(section.sources.visit);
    const unrelated = "Independent visitor guidance.";
    const edited = retired + " Updated.";
    section.visit.notes.push(edited, unrelated);
    const original = structuredClone(section.visit.notes);
    const newer = structuredClone(section);
    newer.sources.visit.checkedAt = "2027-01-04T00:00:00Z";
    assert.equal(apply(newer), true, id);
    assert.deepEqual(newer.visit.notes, original);
    assert.equal(apply(section), true, id);
    assert.deepEqual(section.visit.notes, original.flatMap(note => note === retired ? (remaining ? [remaining] : []) : [note]), id);
    assert.deepEqual(section.sources.visit, provenance);
    const refreshed = structuredClone(section.admission);
    applyReviewedSections(catalogue, seedCopy, "2027-01-03T02:15:00Z", () => {});
    const next = catalogue.facilities[0].sections[0];
    assert.ok(!next.visit.notes.includes(retired), id);
    assert.ok(next.visit.notes.includes(edited) && next.visit.notes.includes(unrelated), id);
    if (remaining) assert.ok(next.visit.notes.includes(remaining), id);
    assert.deepEqual(next.admission, refreshed, id);
  }
});

test("Árborg adopted 2027 tariff serves both named pools only after local midnight", () => {
  const facilities = [site("sundholl-selfoss"), site("sundlaugin-stokkseyri")];
  const pages = facilities.map(f => pageFor(f, "2027-01-01T00:00:00Z"));
  assert.equal(pages[0].url, pages[1].url);
  assert.equal(pages[0].slot, pages[1].slot);
  for (const [i, facility] of facilities.entries()) {
    const section = facility.sections[0], page = pages[i], rule = page.rules.find(r => r.offer);
    const original = structuredClone(section);
    assert.equal(pageFor(facility, "2026-12-31T23:59:59Z"), undefined);
    assert.equal(pageFor(facility, "2027-12-31T00:00:00Z"), undefined);
    assert.ok(rule.pdfPage);
    assert.deepEqual(rule.offer.prices, ["Fullorðnir 18–66 ára 1.940 ISK", "Börn 10–17 ára 365 ISK",
      "67 ára og eldri 500 ISK", "Börn yngri en 10 ára ókeypis"]);
    assert.equal(recordNordicTicket(section, rule, {url:rule.url, checkedAt:rule.checkedAt}), false);
    assert.deepEqual(section, original);
    assert.throws(() => applyNordicReviewedArticle(page, section, Buffer.from("%PDF-changed"), at), /changed/);
    assert.deepEqual(section, original);
    assert.equal(recordNordicTicket(section, rule, {url:rule.url, checkedAt:at}, true), true);
    assert.deepEqual(section.admission, [{...rule.offer, url:rule.url, checkedAt:at}]);
    section.admission[0].prices = ["Independent review"];
    const edited = structuredClone(section);
    assert.equal(recordNordicTicket(section, rule, {url:rule.url, checkedAt: "2027-01-04T00:00:00Z"}, true), false);
    assert.deepEqual(section, edited);
  }
});
