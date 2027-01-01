import assert from "node:assert/strict";
import test from "node:test";
import danishSeed from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { danishDestinationAmenities, danishDestinationPools } from "../scripts/danish-destination-reviews.mjs";
import seed from "../public/pilots/is/catalog.v1.json" with { type: "json" };
import { icelandOperatorAmenities, icelandOperatorPools } from "../scripts/iceland-operator-reviews.mjs";
import { applyNordicVisitorReview, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { reviewSlot } from "../scripts/nordic-review-slots.mjs";
import {migrateHiltonSpaOperator,hiltonCurrentUrl} from "../scripts/iceland-hilton-transition.mjs";

const at = "2026-12-31T12:00:00Z";
const target = id => {
  const facility = structuredClone(seed.facilities.find(f => f.sections.some(s => s.id === id)));
  return { facility, section: facility.sections.find(s => s.id === id) };
};
const source = rule => ({ url: rule.url, checkedAt: rule.checkedAt });

test("Iceland operator articles stay pinned to the original venue and actual weekly plan", () => {
  const reviews = [...icelandOperatorAmenities, ...icelandOperatorPools];
  assert.ok(reviews.length >= 19);
  for (const review of reviews) {
    const at = new Date(Math.max(Date.parse("2026-12-31T12:00:00Z"), Date.parse(review.checkedAt))).toISOString();
    const { facility } = target(review.sectionId);
    if(review.url===hiltonCurrentUrl)assert.equal(migrateHiltonSpaOperator({market:"is",facilities:[facility]},at),true);
    const section=facility.sections.find(s=>s.id===review.sectionId);
    assert.match(review.url, /^https:\/\//);
    assert.match(review.digest, /^[a-f0-9]{64}$/);
    const articles = nordicReviewedArticles("is", facility, at, true);
    const article = articles.find(page => page.rules.includes(review));
    assert.ok(article, review.sectionId);
    const next = new Date(Date.parse(at) + ((article.slot + article.interval - reviewSlot(at) % article.interval) %
      article.interval) * 1_800_000).toISOString();
    // A page shared with a future tariff gets a fresh list of active rules
    // on every call. The same venue and exact reviewed rule must be scheduled.
    const scheduled = stamp => nordicReviewedArticles("is", facility, stamp).filter(page =>
      page.sectionId === review.sectionId && page.url === review.url && page.rules.includes(review));
    const active = scheduled(next);
    if (review.until && Date.parse(next)>=Date.parse(review.until)) {
      assert.equal(active.length,0,review.sectionId);
      assert.ok(!nordicReviewedArticles("is",facility,review.until,true).some(page=>page.rules.includes(review)));
    } else {
      assert.equal(active.length, 1, review.sectionId);
      assert.equal(active[0].slot, article.slot);
      assert.equal(active[0].interval, article.interval);
    }
    assert.equal(scheduled(new Date(Date.parse(next) + 1_800_000).toISOString()).length, 0);
    section.name += " (different site)";
    assert.equal(scheduled(next).length, 0);
    const prior = structuredClone(section);
    applyNordicVisitorReview("is", facility, section, { facility, section }, at);
    for (const key of Object.keys(review.amenities ?? {})) assert.deepEqual(section.amenities[key], prior.amenities[key]);
    assert.deepEqual(section.pools, prior.pools);
  }
});

test("secondary operator facts can complete only the reviewed unanswered slot", () => {
  const rule = icelandOperatorAmenities.find(r => r.sectionId === "is-laugardalslaug" && r.amenities.gym);
  const { section } = target(rule.sectionId);
  const original = { available: null, source: rule.unknownPrior.gym };
  for (const other of [
    { ...original, available: false }, { ...original, available: true },
    { available: null, source: { ...original.source, url: "https://example.org/other" } },
    { available: null, source: { ...original.source, checkedAt: at } },
  ]) {
    section.amenities.gym = structuredClone(other);
    recordNordicVisitorFacts(section, rule, source(rule));
    assert.deepEqual(section.amenities.gym, other);
  }
  section.amenities.gym = structuredClone(original);
  recordNordicVisitorFacts(section, rule, source(rule));
  assert.deepEqual(section.amenities.gym, { available: true, source: source(rule) });
  const html = "<title>Um Laugardalslaug</title><main><h1>Laugardalslaug</h1>Tækjasalur 130 m2.</main>";
  const { digest } = nordicPageFingerprint(html, rule.url);
  const page = { sectionId: section.id, url: rule.url, rules: [{ ...rule, digest }] };
  for (const change of ["", html.replace("130", "100"), html.replace("Tækjasalur", "Lokað. Tækjasalur")]) {
    assert.throws(() => applyNordicReviewedArticle(page, section, change, at));
    assert.deepEqual(section.amenities.gym.source, source(rule));
  }
  applyNordicReviewedArticle(page, section, html, at);
  assert.deepEqual(section.amenities.gym.source, { url: rule.url, checkedAt: at });
});

test("Laugarfell credits a matching temperature and never replaces an independent observation", () => {
  const review = icelandOperatorPools.find(r => r.sectionId === "is-laugarfell");
  const { section } = target(review.sectionId);
  const pool = section.pools.find(p => p.name === "Large hot spring");
  const rule = { ...review, pools: review.pools.filter(p => p.name === pool.name) };
  assert.deepEqual(pool.temperature, [37, 39]);
  for (const change of [{ temperature: [37, 38] }, { temperatureApproximate: 38 }, { temperatureRangeApproximate: [37, 39] },
    { temperatureSource: { url: "https://example.org/pools", checkedAt: at } }]) {
    const copy = structuredClone(section);
    Object.assign(copy.pools.find(p => p.name === pool.name), change);
    const prior = structuredClone(copy);
    assert.equal(recordNordicPoolReview(copy, rule, source(rule)), false);
    assert.deepEqual(copy, prior);
  }
  assert.equal(recordNordicPoolReview(section, rule, source(rule)), true);
  assert.deepEqual(pool.temperature, [37, 39]);
  assert.deepEqual(pool.temperatureSource, source(rule));
  assert.equal(section.pools.find(p => p.name !== pool.name).temperatureSource, undefined);
});

test("Stöðvarfjörður accepts the first length only for the unchanged single outdoor basin", () => {
  const review = icelandOperatorPools.find(r => r.sectionId === "is-sundlaug-stodvarfjardar");
  const { section } = target(review.sectionId);
  section.sources.poolMeasurements = review.measurementPlaceholder;
  for (const mutate of [s => s.pools.push({ name: "Other" }), s => { s.pools[0].width = 6; },
    s => { s.sources.poolMeasurements.checkedAt = at; }, s => { s.pools[0].length = 25; }]) {
    const copy = structuredClone(section);
    mutate(copy);
    const prior = structuredClone(copy);
    assert.equal(recordNordicPoolReview(copy, review, source(review)), false);
    assert.deepEqual(copy, prior);
  }
  assert.equal(recordNordicPoolReview(section, review, source(review)), true);
  assert.equal(section.pools[0].length, 16.67);
  assert.deepEqual(section.sources.poolMeasurements, source(review));
});

test("Danish destination guides require a reviewed site, explicit tower or platform and current page", () => {
  for (const review of [...danishDestinationAmenities, ...danishDestinationPools]) {
    const at = new Date(Math.max(Date.parse("2026-12-31T12:00:00Z"), Date.parse(review.checkedAt))).toISOString();
    const facility = structuredClone(danishSeed.facilities.find(f => f.sections.some(s => s.id === review.sectionId)));
    const section = facility.sections.find(s => s.id === review.sectionId);
    const planned = () => nordicReviewedArticles("dk", facility, at, true).some(p => p.rules.includes(review));
    if (["dk-aire", "dk-lubker", "dk-rox"].includes(section.id)) {
      // The historical seed predates the verified reservation-only access
      // now present in the published catalogue for these destinations.
      assert.equal(Boolean(section.reservationOnly), false);
      assert.equal(planned(), false);
      section.reservationOnly = true;
    }
    assert.ok(planned(), section.id);
    section.address = "Unrelated site 7";
    assert.equal(planned(), false);
    if (review.amenities?.divingTower) {
      if(review.humlehoejTowerPhoto===true||review.fredericiaTowerPhoto===true) {
        // These exact two venue-specific photo readers independently verify
        // attribution and a fixed platform, not the ambiguous textual label.
        assert.ok(["dk-humlehoej-svoemmehal","dk-fredericia-idraetscenter"].includes(section.id));
        assert.match(review.amenities.divingTower,/fast(?:e)? .*platform|fast(?:e)? .*tårn.*platform/i);
        section.address=review.destination[4];
        const route=nordicReviewedArticles("dk",facility,at,true).find(p=>p.rules.includes(review));
        assert.equal(typeof route?.readDocument,"function");
      }else{
        assert.match(review.amenities.divingTower, /spring(?:s?platform|s?tårn)/i);
        assert.doesNotMatch(review.amenities.divingTower, /vippe/i);
      }
    }
  }
  for (const [field, expected, pattern] of [
    ["accessible", true, /handicaptoiletter/], ["divingTower", true, /Udspringstårn på 5/],
    ["babysim", false, /under 3 år/],
  ]) {
    const review = danishDestinationAmenities.find(r => pattern.test(r.amenities?.[field]));
    const section = structuredClone(danishSeed.facilities.flatMap(f => f.sections).find(s => s.id === review.sectionId));
    delete section.amenities[field];
    const html = "<title>Besøg " + section.name + "</title><main><h1>" + section.name + "</h1><p>" + review.amenities[field] + "</p></main>";
    const { digest } = nordicPageFingerprint(html, review.url);
    const page = { sectionId: section.id, url: review.url, rules: [{ ...review, digest }] };
    assert.throws(() => applyNordicReviewedArticle(page, section, html.replace(pattern, "vippe"), at));
    assert.equal(section.amenities[field], undefined);
    applyNordicReviewedArticle(page, section, html, at);
    assert.deepEqual(section.amenities[field], { available: expected, source: { url: page.url, checkedAt: at } });
  }
});

test("Farum, Hørsholm and Viborg keep verified amenities and access links tied to their specific venues", () => {
  for (const id of ["dk-farum-svoemmehal","dk-hoersholm-svoemmehal","dk-viborg-svoemmehal"]) {
    const rule = danishDestinationAmenities.find(r => r.sectionId === id);
    const facility = structuredClone(danishSeed.facilities.find(f => f.sections.some(s => s.id === id)));
    const section = facility.sections.find(s => s.id === id);
    const route = nordicReviewedArticles("dk", facility, at, true).find(p => p.rules.includes(rule));
    assert.ok(route,id);
    const key = Object.keys(rule.amenities)[0];
    delete section.amenities[key];
    const html = `<title>${section.name}</title><main><h1>${section.name}</h1><p>${rule.amenities[key]}</p><p>${rule.visitProof??""}</p></main>`;
    const {digest}=nordicPageFingerprint(html,rule.url);
    const page={...route,rules:[{...rule,digest}]};
    const prior=structuredClone(section);
    assert.throws(()=>applyNordicReviewedArticle(page,section,html.replace(rule.amenities[key],"Changed"),at));
    assert.deepEqual(section,prior);
    applyNordicReviewedArticle(page,section,html,at);
    assert.equal(section.amenities[key].available,true,id);
    assert.equal(section.amenities[key].source.url,rule.url);
    if(rule.visitLinkTitle)assert.ok(section.visit.links.some(l=>l.url===rule.url && l.title===rule.visitLinkTitle));
  }
});

test("Øbro Kurbad records the limits on both water temperatures without retiming unrelated advice", () => {
  const sectionId = "dk-oebro-hallen-kurbad";
  const facility = danishSeed.facilities.find(f => f.id === "dk-oebro-hallen");
  const section = structuredClone(facility.sections.find(s => s.id === sectionId));
  const rule = nordicReviewedArticles("dk", facility, at, true)
    .flatMap(p => p.rules).find(r => r.sectionId === sectionId && r.pools);
  assert.ok(rule);
  const independent = structuredClone(section);
  const original = independent.visit.notes = ["Se de ændrede adgangstider."];
  const initial = independent.sources.visit = { url: independent.website, checkedAt: "2026-12-29T10:00:00Z" };
  assert.ok(recordNordicPoolReview(independent, rule, source(rule)));
  assert.deepEqual(independent.visit.notes, original);
  assert.deepEqual(independent.sources.visit, initial);
  assert.ok(recordNordicPoolReview(section, rule, source(rule)));
  assert.deepEqual(section.sources.visit, source(rule));
  assert.match(section.visit.notes[0], /mandagen.+38 °C.+kl\. 16.+33 °C tirsdag formiddag.+udvalgte tidsrum/);
  const copy = structuredClone(section.visit);
  assert.ok(recordNordicPoolReview(section, rule, { url: rule.url, checkedAt: at }, true));
  assert.deepEqual(section.visit, copy);
  assert.equal(section.sources.visit.checkedAt, at);
  assert.equal(section.visit.links.filter(l => l.url === rule.url).length, 1);
});
