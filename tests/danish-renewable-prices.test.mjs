import test from "node:test";
import assert from "node:assert/strict";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { holbaekWinterProgramme, holbaekGriffenPools } from "../scripts/holbaek-griffen-hours.mjs";
import denmark from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { danishAdmissionPage, applyDanishAdmissionPage, recordDanishAdmission2026 } from "../scripts/danish-admission-pages.mjs";
import { strandparkPool } from "../scripts/danish-strandpark.mjs";
import { applyDanishTicketPoster, danishTicketPoster } from "../scripts/danish-ticket-poster.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const venue = id => structuredClone(denmark.facilities.find(f => f.id === id));
const { id, url } = strandparkPool;
const time = "2027-01-03T03:00:00.000Z";
const halfDay = 12 * 60 * 60_000;
const after = ms => new Date(Date.parse(time) + ms).toISOString();
const html = '<link rel="canonical" href="' + url + '"><main><p>besøg i Strandpark Wellness</p>' +
  "<h5>Praktiske oplysninger og priser</h5><p>Åbningstider: Mandag kl. 12.00 - 19.00</p>" +
  "<p>Tirsdag - søndag kl. 09.00 - 18.00</p><p>For hotelgæster Fra 245 kr. for 2 timers adgang " +
  "For eksterne gæster Fra 395 kr. for 2 timers adgang</p><ul><li>adgang til pool og termisk område</li>" +
  "<li>Alle fra 16 år er velkomne i wellnessområdet - Børn fra 5 år er velkomne i særlige familie-wellness-tidsrum</li></ul></main>";

test("Strandpark renews an unchanged external price after twelve hours and accepts an earlier price change", () => {
  const f = venue(id), s = f.sections[0];
  const apply = (body, checkedAt) => strandparkPool.applyDetails(f, s, strandparkPool.parse(body, { url, checkedAt }, id));
  apply(html, time);
  apply(html, after(halfDay - 1));
  assert.equal(s.admission[0].checkedAt, time);
  apply(html, after(halfDay));
  assert.equal(s.admission[0].checkedAt, after(halfDay));
  apply(html.replace("395", "430"), after(halfDay + 1));
  assert.deepEqual(s.admission[0].prices, ["Fra 430 kr."]);
  const prior = structuredClone(s);
  for (const change of [html.replace("Fra 395", "<del>Fra 395</del>"), html.replace("Fra 395", '<span hidden>Fra 395</span>'),
    html.replace("16 år", "18 år"), html.replace("</ul>", "<li>Kun for medlemmer</li></ul>")]) {
    assert.throws(() => apply(change, after(3 * halfDay)), /changed/u);
    assert.deepEqual(s, prior);
  }
  s.admission[0].terms.push("Uafhængig rettelse");
  const manual = structuredClone(s);
  apply(html, after(3 * halfDay));
  assert.deepEqual(s, manual);
});

const them = "dk-them-svoemmehal";
const tariff = "https://themhallerne.dk/priser";
const image = "/media/jhyfxogh/priser_them_hallerne_med_vand.jpg?quality=80&v=1dd5b0de1eea9c0";
const poster = new URL(image, tariff).href;
const source = '<title>Priser</title><main><header><h1>Priser</h1></header>' +
  '<div class="umb-block-grid__layout-item"><h1>Prisoversigt</h1></div><div>' +
  '<img src="' + image + '" alt="Priser Them Hallerne Med Vand"></div></main>';
const digest = "465908250b79da7e3117a0bdb5d5b899f0df2f7ae6df58db136abac6129e736c";

test("Them requires both the visible reviewed ticket page and the original swimming tariff image", async () => {
  const f = venue(them), s = f.sections[0];
  const page = danishTicketPoster("dk", f, time, false, () => true);
  const original = structuredClone(s);
  const hits = [];
  let body = source;
  const request = async target => {
    const url = String(target);
    hits.push(url);
    const response = new Response(url === tariff ? body : "changed image", {
      headers: { "content-type": url === tariff ? "text/html" : "image/jpeg" },
    });
    Object.defineProperty(response, "url", { value: url });
    return response;
  };
  const altered = await page.readDocument(tariff, request);
  assert.deepEqual(hits, [tariff, poster]);
  assert.throws(() => applyDanishTicketPoster(page, s, altered, time), /Changed Them/u);
  for (body of [source.replace("<img", "<img hidden"), source.replace("quality=80", "quality=90"),
    source.replace("<img", '<img srcset="/new.jpg 2x"'), source.replace("</main>", "<p>Nye priser</p></main>")]) {
    hits.length = 0;
    await assert.rejects(page.readDocument(tariff, request), /changed/u);
    assert.deepEqual(hits, [tariff]);
  }
  body = source;
  const limited = danishTicketPoster("dk", f, time, false, () => false);
  await assert.rejects(limited.readDocument(tariff, request), /budget/u);
  assert.deepEqual(s, original);
  applyDanishTicketPoster(page, s, digest, time);
  assert.equal(s.admission[0].checkedAt, time);
  assert.equal(danishTicketPoster("dk", f, after(halfDay - 1), false), undefined);
  assert.deepEqual(s.admission[0].terms, ["Familiebillet: 2 voksne og højst 3 børn."]);
  assert.ok(danishTicketPoster("dk", f, after(halfDay), false));
  f.municipalityCode = "000";
  assert.equal(danishTicketPoster("dk", f, after(halfDay), true), undefined);
});

test("The catalogue planner exposes the two Danish price checks without downloading", async () => {
  const selected = { ...denmark, cardThumbnails: undefined, facilities: [venue(them), venue(id)] };
  const found = [];
  await refreshNordicCatalogue(selected, { reviewedSeed: selected, now: new Date(time),
    download: assert.fail, fetchImpl: assert.fail, plan(section, field, adapter, link, keys) {
      if (field === "admission" || keys?.includes("admission")) found.push([section, adapter, link]);
    } });
  assert.deepEqual(found, [[them, "danishTicketPoster", tariff], [id, "danish", url]]);
});

const dated = ["dk-dragoer-svoemmehal", "dk-holbaek-svoemmecenter", "dk-kalundborg-svoemmehal"];
const review = "2026-12-30T14:00:00.000Z";
const cutoff = "2026-12-30T23:00:00.000Z";
const newYear = "2026-12-31T23:00:00.000Z";

test("Danish 2026 ticket renewals preserve independent edits and expire before the next price year", () => {
  for (const id of dated) {
    const f = venue(id), s = f.sections[0];
    const old = "2026-12-11T13:00:00.000Z";
    assert.ok(recordDanishAdmission2026(s, old));
    const prior = structuredClone(s.admission[0]);
    const planned = at => danishAdmissionPage("dk", f, at, true);
    assert.equal(planned(review).url, prior.url);
    assert.equal(planned("2026-12-30T22:59:59Z").url, prior.url);
    assert.equal(planned(cutoff), undefined);
    assert.equal(recordDanishAdmission2026(s, cutoff), false);
    assert.deepEqual(s.admission, [prior]);
    assert.ok(recordDanishAdmission2026(s, review));
    assert.deepEqual(s.admission, [{ ...prior, checkedAt: review,
      ...(id === dated[2] && { scope: "Dagsbillet" }) }]);
    assert.equal(danishAdmissionPage("dk", f, review, false), undefined);
    s.admission[0].checkedAt = old;
    s.admission[0].terms.push("Egen rettelse");
    const independent = structuredClone(s);
    assert.equal(planned(review), undefined);
    assert.equal(recordDanishAdmission2026(s, review), false);
    assert.deepEqual(s, independent);
    s.admission = [prior, structuredClone(prior)];
    assert.equal(planned(review), undefined);
    s.admission = [prior];
    f.municipalityCode = "000";
    assert.equal(planned(review), undefined);
  }
});

test("Danish admission checks are planned independently of dated hours and never renew on a failed source", async () => {
  const fixtures = dated.map(venue);
  for (const f of fixtures) recordDanishAdmission2026(f.sections[0], "2026-12-11T13:00:00.000Z");
  const sample = { ...denmark, facilities: fixtures, cardThumbnails: undefined };
  const expected = structuredClone(fixtures.map(f => f.sections[0].admission));
  const planned = [];
  const now = new Date(review);
  await refreshNordicCatalogue(sample, { now, reviewedSeed: sample, download: assert.fail, fetchImpl: assert.fail,
    plan(id, field, adapter, url, keys) {
      if (adapter === "danishAdmission" && keys.includes("admission")) planned.push([id, url]);
    } });
  assert.deepEqual(planned, fixtures.map(f => [f.id, f.sections[0].admission[0].url]));
  const failed = await refreshNordicCatalogue(sample, { now, reviewedSeed: sample,
    fetchImpl: async () => new Response("No article", { status: 404 }), report() {} });
  assert.deepEqual(failed.facilities.map(f => f.sections[0].admission), expected);
  for (const f of fixtures) {
    const s = f.sections[0], page = danishAdmissionPage("dk", f, review, false);
    const changed = "<title>Priser</title><main><p>Priser 2027</p><p>Ændret adgang</p></main>";
    assert.throws(() => applyDanishAdmissionPage(page, s, changed, review), /Changed Danish ticket/u);
    assert.deepEqual(s.admission, expected[dated.indexOf(f.id)]);
  }
});

test("Holbæk requires the reviewed visible price link, deposit terms and exact 2026 poster", async () => {
  const f = venue(dated[1]), s = f.sections[0];
  const page = danishAdmissionPage("dk", f, review, false);
  const hits = [];
  const request = async target => {
    hits.push(String(target));
    const changed = '<title>Svømmecenter</title><main><a href="' + page.url + '" hidden>se priser her</a><p>Nye priser</p></main>';
    const response = new Response(changed, { headers: { "content-type": "text/html" } });
    Object.defineProperty(response, "url", { value: String(target) });
    return response;
  };
  await assert.rejects(page.readDocument(page.url, request), /public notices or pool details changed/u);
  assert.deepEqual(hits, [s.website]);
  assert.equal(s.admission, undefined);
  const digest = "563c43443d5606f2075b280f53dca9b7bcc187289cf4ffaf1d80532a0bcafaf3";
  applyDanishAdmissionPage(page, s, digest, review);
  assert.match(s.admission[0].terms[0], /50 DKK i depositum.*refunderes/u);
  const original = structuredClone(s.admission);
  assert.throws(() => applyDanishAdmissionPage(page, s, digest, cutoff), /validity/u);
  assert.deepEqual(s.admission, original);
});


test("Kalundborg changes to two supported 2027 prices only after verifying the municipal evidence", async () => {
  const f = venue(dated[2]), s = f.sections[0];
  recordDanishAdmission2026(s, "2026-12-11T13:00:00.000Z");
  const prior = structuredClone(s);
  const due = at => danishAdmissionPage("dk", f, at, false);
  assert.equal(due("2026-12-31T22:59:59Z"), undefined);
  const page = due(newYear);
  assert.match(page.url, /budget-2027-2030\.pdf$/u);
  const hits = [];
  await assert.rejects(page.readDocument(page.url, async target => {
    hits.push(String(target));
    const response = new Response("<title>Kalundborg Svømmehal</title><main>Nye adgangsvilkår</main>",
      { headers: { "content-type": "text/html" } });
    Object.defineProperty(response, "url", { value: String(target) });
    return response;
  }), /local ticket conditions/u);
  assert.deepEqual(hits, [s.website]);
  const digest = "f218d717866682f751546311fa8348a2f8d4e919fda891a93e48f9fb524e51bc";
  assert.throws(() => applyDanishAdmissionPage(page, s, digest.slice(1), newYear), /Changed Danish ticket/u);
  assert.deepEqual(s, prior);
  applyDanishAdmissionPage(page, s, digest, newYear);
  assert.equal(s.admission.length, 1);
  assert.equal(s.admission[0].url, page.url);
  assert.deepEqual(s.admission[0].prices, ["Voksen 55 DKK.", "Barn 30 DKK."]);
  assert.match(s.admission[0].terms[0], /ikke morgensvømning/u);
  assert.equal(due("2026-12-31T23:15:00Z"), undefined);
  assert.equal(due("2027-01-01T10:59:59Z"), undefined);
  assert.equal(due("2027-01-01T11:00:00Z").url, page.url);
  assert.equal(due("2027-01-01T11:30:00Z"), undefined);
  assert.equal(due("2027-12-30T23:00:00Z"), undefined);
  s.admission[0].prices.push("Uafhængig rettelse");
  assert.equal(due("2027-01-01T11:00:00Z"), undefined);
  assert.throws(() => applyDanishAdmissionPage(page, s, digest, "2027-01-01T11:00:00Z"), /validity/u);
});


test("Holbæk separates holiday pool calls, entry gates and the dated return to ordinary swimming", () => {
  const section = venue(dated[1]).sections[0];
  const checkedAt = "2026-12-30T14:15:00.000Z";
  const source = { url: section.website, checkedAt };
  const programme = holbaekWinterProgramme(source);
  section.hours = programme.hours;
  section.sources.hours = source;
  section.sources.hoursSupplement = programme.hoursSupplement;
  const rows = (idx, date) => hoursFor(section, section.hours[idx], date, "dk");
  const plan = (idx, date, minute) => plannedSwimWindows(section, section.hours[idx], new Date(checkedAt), { date, minute });
  assert.equal(programme.hoursSupplement.url, "https://holbaeksportsby.dk/aabningstider/");
  assert.deepEqual(rows(2, "2026-12-30"), [{ start: 360, end: 480 }, { start: 480, end: 1110 }]);
  assert.deepEqual(rows(3, "2026-12-31"), [{ start: 480, end: 660 }]);
  assert.equal(plan(2, "2026-12-31", 659)[0].end, 690);
  assert.deepEqual(plan(2, "2026-12-31", 660), []);
  assert.deepEqual(rows(2, "2027-01-01"), [{ start: 600, end: 930 }]);
  assert.deepEqual(rows(2, "2027-01-03"), [{ start: 480, end: 930 }]);
  assert.equal(rows(0, "2027-01-03"), null);
  assert.equal(rows(2, "2027-01-04"), null);
  assert.deepEqual(rows(0, "2027-01-04"), [{ start: 360, end: 1260 }]);
  assert.equal(plan(0, "2027-01-04", 1229)[0].lastEntry, 1230);
  assert.deepEqual(plan(0, "2027-01-04", 1230), []);
  assert.equal(rows(0, "2027-02-01"), null);
  const updated = at => holbaekWinterProgramme({ ...source, checkedAt: at });
  assert.equal(updated("2027-01-03T22:59:59Z").hours.length, 4);
  assert.equal(updated("2027-01-03T23:00:00Z").hours.length, 2);
});

test("Holbæk leaves existing ticket and visitor links alone on failed or redirected timetable downloads", async () => {
  const facility = venue(dated[1]), section = facility.sections[0];
  const pool = holbaekGriffenPools.find(entry => entry.id === facility.id);
  const source = { url: section.website, checkedAt: "2026-12-30T14:15:00.000Z" };
  recordDanishAdmission2026(section, "2026-12-11T13:00:00.000Z");
  section.visit.links.push({ title: "Offentlige bassin- og saunatider", url: "https://holbaeksportsby.dk/bassin-og-saunatider/" });
  const expected = structuredClone(section);
  const hits = [];
  const fetchImpl = async target => {
    hits.push(target);
    return new Response("moved", { status: 301, headers: { location: section.website + "unreviewed/" } });
  };
  await assert.rejects(pool.collect({ facility, section, source, fetchImpl }), /source redirected/u);
  assert.deepEqual(hits, [section.website]);
  assert.deepEqual(section, expected);
});
