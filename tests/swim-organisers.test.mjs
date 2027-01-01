import { createHash } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import { swimOrganiserCollector, swimOrganiserPages } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { isAdultEducationCourse } from "../scripts/fi-adult-education-swim.mjs";
import { documentedAmenity, sectionAmenity } from "../src/model.ts";

const url = "https://school.example/course";
const website = "https://pool.example/";
const proof = "Infant group with instructor";
const article = `<title>Course registration</title><link rel="canonical" href="${url}"><main><h1>Small pool</h1>
  <p>${proof} on Tuesdays.</p><p>Adult group class on Fridays. Open registration.</p></main>`;
const at = "2026-12-30T06:00:00.000Z";
const due = "2026-12-31T00:08:00.000Z"; // Thursday, first UTC half hour of the weekly rotation.
const today = "2026-12-31";
const validTo = "2027-01-15";
const source = { url, checkedAt: at };
const evidence = { available: true, source, validTo };
const attempt = async (_, read) => read();
const noRequest = async () => assert.fail("Unexpected course download");

function setup(market = "se") {
  const section = { id: market + "-pool", name: "Small pool", website, environment: "indoor",
    amenities: { classes: { available: null } }, notices: [] };
  const sibling = { ...structuredClone(section), id: market + "-park", name: "Water park", environment: "outdoor" };
  const facility = { id: market + "-centre", name: "Centre", municipalityCode: "1", sections: [section, sibling] };
  const rule = { ...source, market, proof, digest: swimOrganiserArticle(article, url).digest, validTo,
    website, facilityId: facility.id, sectionId: section.id, key: "babysim",
    destination: ["Centre", "", "1", "Small pool", null, "indoor", false] };
  const classes = { ...rule, key: "classes", proof: "Adult group class", validTo: undefined };
  const api = swimOrganiserCollector([rule, classes]);
  return { section, sibling, facility, rule, ...api };
}

test("organised swimming uses the exact destination and preserves explicit visitor information", async () => {
  const { facility, section, sibling, refreshSwimOrganisers, swimOrganiserPages: pages } = setup();
  const conflict = { available: false, source: { url: website, checkedAt: at } };
  section.amenities.classes = conflict;
  assert.equal(pages(facility, section, today).length, 2);
  assert.deepEqual(pages(facility, section, "2026-12-29"), []);
  assert.deepEqual(pages(facility, sibling, today), []);
  for (const change of [{ website: url }, { name: "Other pool" }, { reservationOnly: true },
    { address: "Other street" }, { environment: "outdoor" }]) {
    assert.deepEqual(pages(facility, { ...section, ...change }, today), []);
  }
  assert.deepEqual(pages({ ...facility, id: "different-parent" }, section, today), []);
  assert.deepEqual(pages({ ...facility, operator: "different operator" }, section, today), []);
  await refreshSwimOrganisers([facility], new Map(), noRequest, attempt, "2026-12-30T09:00:00Z", "2026-12-30");
  assert.deepEqual(section.amenities.babysim, evidence);
  assert.equal(section.amenities.classes, conflict);
  assert.equal(sibling.amenities.babysim, undefined);
});

test("shared course evidence is downloaded once per weekly recheck and expires by local date", async () => {
  const { facility, section, refreshSwimOrganisers, swimOrganiserPages: pages } = setup();
  let requests = 0;
  await refreshSwimOrganisers([facility], new Map(), async requested => {
    requests++;
    assert.equal(requested, url);
    return article;
  }, attempt, due, today);
  assert.equal(requests, 1);
  assert.equal(section.amenities.classes.source.checkedAt, due);
  assert.equal(section.amenities.babysim.source.checkedAt, due);
  assert.equal(sectionAmenity(section, "babysim", validTo).available, true);
  assert.equal(documentedAmenity(section, "babysim", "2027-01-16").available, null);
  assert.deepEqual(pages(facility, section, "2027-01-16").flatMap(p => p.keys), ["classes"]);
  await refreshSwimOrganisers([facility], new Map(), noRequest, attempt, "2027-01-16T13:00:00Z", "2027-01-16");
  assert.deepEqual(section.amenities.babysim, { available: null });
  assert.equal(section.amenities.classes.source.checkedAt, due);
});

test("changed, hidden or unavailable evidence never renews earlier observations", async () => {
  const { facility, section, refreshSwimOrganisers } = setup();
  const prior = { ...evidence, source: { url, checkedAt: "2026-12-30T20:00:00.000Z" } };
  const previous = new Map([[section.id, { amenities: { babysim: prior } }]]);
  const problems = [];
  const trySource = async (label, check) => {
    try { return await check(); }
    catch (error) { problems.push({ label, reason: error.message }); }
  };
  for (const html of [article.replace("Small pool", "Other pool"), article.replace("Open registration", "Cancelled"),
    article.replace("<p>", "<p hidden>"), article.replace("Tuesdays", "Tuesdays until 2024"),
    article.replace(url, website), article.replace("<main>", '<meta http-equiv="refresh" content="0"><main>'), undefined]) {
    await refreshSwimOrganisers([facility], previous, async () => {
      if (!html) throw new Error("HTTP 503");
      return html;
    }, trySource, due, today);
    assert.deepEqual(section.amenities.babysim, prior);
    assert.equal(section.amenities.classes.source.checkedAt, at);
  }
  assert.equal(problems.length, 7);
  assert.ok(problems.every(p => p.label.includes("Small pool") && p.label.includes(url)));
});

test("Nordic collector plans without side effects, respects the download budget and checks the approved seed", async () => {
  const { facility, section, refreshNordicSwimOrganisers } = setup("fi");
  const candidate = { market: "fi", facilities: [facility] };
  const reviewedSeed = structuredClone(candidate);
  const routes = [];
  const args = { candidate, checkedAt: due, sharedDownload: noRequest, report: assert.fail, canStartSource: () => false };
  assert.equal(await refreshNordicSwimOrganisers({ ...args, plan: (...route) => routes.push(route) }), false);
  assert.equal(routes.length, 2);
  assert.deepEqual(routes[0], ["fi-pool", "filters", "swimOrganisers", url, ["babysim"], validTo]);
  assert.equal(await refreshNordicSwimOrganisers(args), false);
  const changedSeed = structuredClone(reviewedSeed);
  changedSeed.facilities[0].name = "Different Centre";
  assert.equal(await refreshNordicSwimOrganisers({ ...args, reviewedSeed: changedSeed }), false);
  assert.deepEqual(candidate, reviewedSeed);
  assert.equal(await refreshNordicSwimOrganisers({ ...args, reviewedSeed }), true);
  assert.deepEqual(section.amenities.babysim, evidence);
  const reports = [];
  const run = { ...args, reviewedSeed, canStartSource: () => true, report: message => reports.push(message) };
  assert.equal(await refreshNordicSwimOrganisers({ ...run, sharedDownload: async () => "Maintenance" }), false);
  assert.equal(reports.length, 1);
  assert.ok(reports[0].includes(url));
  assert.deepEqual(section.amenities.babysim, evidence);
  assert.equal(await refreshNordicSwimOrganisers({ ...run, sharedDownload: async () => article }), true);
  assert.equal(section.amenities.babysim.source.checkedAt, due);
  assert.equal(await refreshNordicSwimOrganisers({ ...run, checkedAt: "2027-01-15T22:08:00Z" }), true);
  assert.deepEqual(section.amenities.babysim, { available: null });
});

test("Aqua Barn's displaced document identity must still identify the exact swimming pool", () => {
  const page = "https://aquabarn.se/project/valhallabadet/";
  const withPixel = `<head><img src="logo"><title>Pool</title><link rel="canonical" href="${page}"></head>
    <body><main>Monday baby swimming</main></body>`;
  const parsed = swimOrganiserArticle(withPixel, page);
  assert.equal(parsed.canonical, page);
  assert.equal(parsed.title, "Pool");
  assert.throws(() => swimOrganiserArticle(withPixel, page + "sibling/"));
  assert.throws(() => swimOrganiserArticle(withPixel.replace("</title>", "</title><title>Other</title>"), page));
});

test("reviewed course data has one source per section and field, scoped to an approved activity", () => {
  const typed = new Set();
  const frederikssundToken="dk/dk-frederikssund-svoemmehal/babysim";
  const terms=swimOrganiserReviews.filter(r=>[r.market,r.sectionId,r.key].join("/")===frederikssundToken);
  assert.deepEqual(terms.map(r=>[r.url,r.validFrom,r.validTo]),[
    ["https://www.frederikssundswim.dk/lokationer","2027-01-04","2027-01-31"],
    ["https://www.frederikssundswim.dk/team/276","2027-02-01","2027-03-08"],
    ["https://www.frederikssundswim.dk/team/237","2027-03-17","2027-06-16"]
  ]);
  assert.match(terms[0].guidance,/2–6 og 6–12 måneder/u);
  assert.match(terms[1].guidance,/2–6 måneder/u);
  assert.match(terms[2].guidance,/6–12 måneder/u);
  for(const [index,term] of terms.entries()){
    assert.deepEqual(term.destination,terms[0].destination);
    assert.equal(term.website,terms[0].website);
    assert.equal(term.facilityId,term.sectionId);
    if(index)assert.ok(terms[index-1].validTo < term.validFrom);
  }
  for (const review of swimOrganiserReviews) {
    const { market, facilityId, sectionId, key, website: site, destination, checkedAt, validTo: limit } = review;
    const token = [market, sectionId, key].join("/");
    if (token===frederikssundToken) assert.ok(terms.includes(review),token);
    else assert.ok(!typed.has(token), token);
    typed.add(token);
    if (key === "sauna") {
      // Only a Finnish live adult-education swimming course can document
      // its explicitly described, separately scoped sauna access here.
      // Require matching baby-swim primary course proof and identical
      // destination, source digest and expiry, not a generic amenity key.
      assert.equal(market,"fi");
      assert.equal(review.available ?? true,true);
      assert.ok(isAdultEducationCourse(review.url));
      assert.ok(limit);
      assert.match(review.proof,/saunomaan/u);
      const course=swimOrganiserReviews.find(r=>r.market===market && r.sectionId===sectionId &&
        r.key==="babysim" && r.url===review.url);
      assert.ok(course,token);
      assert.equal(review.digest,course.digest);
      assert.equal(review.validTo,course.validTo);
      assert.deepEqual(review.destination,course.destination);
    } else assert.ok(["classes", "babysim"].includes(key));
    assert.match(review.digest, /^[a-f0-9]{64}$/u);
    assert.match(review.url, /^https:\/\//u);
    assert.ok(review.proof.trim());
    assert.equal(new Date(checkedAt).toISOString(), checkedAt);
    if (limit) {
      assert.equal(new Date(limit).toISOString().slice(0, 10), limit);
      assert.ok(limit >= checkedAt.slice(0, 10));
    }
    const [name, operator, municipalityCode, pool, address, environment, reservationOnly] = destination;
    const f = { id: facilityId, name, operator, municipalityCode };
    const s = { id: sectionId, website: site, name: pool, address, environment, reservationOnly };
    const initialDay = checkedAt.slice(0, 10);
    if (review.validFrom) {
      assert.equal(new Date(review.validFrom).toISOString().slice(0,10),review.validFrom);
      assert.ok(review.validFrom >= initialDay && (!limit || review.validFrom <= limit));
      if (review.validFrom > initialDay) assert.ok(!swimOrganiserPages(f,s,initialDay).some(row=>row.keys.includes(key)&&row.url===review.url),token);
    }
    const pages = swimOrganiserPages(f, s, review.validFrom ?? initialDay);
    assert.ok(pages.some(row => row.keys.includes(key) && row.url === review.url), token);
  }
});

test("an operator's reviewed street correction does not admit a third address or a different pool", async () => {
  const { facility, section, rule } = setup("fi");
  const oldAddress = "Mäkeläntie 10, 40950 Muurame";
  const alternateAddress = "Nisulantie 5, 40950 Muurame";
  rule.destination[4] = oldAddress;
  rule.alternateAddress = alternateAddress;
  section.address = oldAddress;
  const reviewedSeed = { market: "fi", facilities: [facility] };
  const { refreshNordicSwimOrganisers, swimOrganiserPages: pages } = swimOrganiserCollector([rule]);
  assert.equal(pages(facility, section, today).length, 1);
  assert.equal(pages(facility, { ...section, address: alternateAddress }, today).length, 1);
  assert.deepEqual(pages(facility, { ...section, address: "Nisulantie 15, 40950 Muurame" }, today), []);
  assert.deepEqual(pages(facility, { ...section, name: "Other", address: alternateAddress }, today), []);
  const candidate = structuredClone(reviewedSeed);
  candidate.facilities[0].sections[0].address = alternateAddress;
  await refreshNordicSwimOrganisers({ reviewedSeed, candidate, checkedAt: at, sharedDownload: noRequest });
  assert.deepEqual(candidate.facilities[0].sections[0].amenities.babysim, evidence);
});

test("reviewed LIPAS migration accepts only the named municipal page and original pool", async () => {
  const { facility, section, rule } = setup("fi");
  rule.website = section.website = "https://api.lipas.fi/v1/sports-places/505994";
  const alternateWebsite = "https://city.example/places/small-pool/";
  rule.alternateWebsite = alternateWebsite;
  const reviewedSeed = { market: "fi", facilities: [facility] };
  const { refreshNordicSwimOrganisers, swimOrganiserPages: pages } = swimOrganiserCollector([rule]);
  assert.equal(pages(facility, section, today).length, 1);
  assert.equal(pages(facility, { ...section, website: alternateWebsite }, today).length, 1);
  for (const other of ["https://city.example/places/other-pool/", "https://other.example/places/small-pool/",
    "https://api.lipas.fi/v1/sports-places/505995", undefined]) {
    assert.deepEqual(pages(facility, { ...section, website: other }, today), []);
  }
  assert.deepEqual(pages(facility, { ...section, website: alternateWebsite, address: "Other" }, today), []);
  const candidate = structuredClone(reviewedSeed);
  candidate.facilities[0].sections[0].website = alternateWebsite;
  await refreshNordicSwimOrganisers({ reviewedSeed, candidate, checkedAt: at, sharedDownload: noRequest });
  assert.deepEqual(candidate.facilities[0].sections[0].amenities.babysim, evidence);
});

test("reviewed operator changes are paired with the original or replacement website", async () => {
  const { facility, section, rule } = setup("fi");
  rule.alternateWebsite = "https://city.example/pool/";
  rule.alternateOperator = "Pool municipality";
  const updatedFacility = { ...facility, operator: rule.alternateOperator };
  const updatedSection = { ...section, website: rule.alternateWebsite };
  const { refreshNordicSwimOrganisers, swimOrganiserPages: pages } = swimOrganiserCollector([rule]);
  assert.equal(pages(facility, section, today).length, 1);
  assert.equal(pages(updatedFacility, updatedSection, today).length, 1);
  assert.deepEqual(pages(facility, updatedSection, today), []);
  assert.deepEqual(pages(updatedFacility, section, today), []);
  assert.deepEqual(pages({ ...facility, operator: "Other" }, updatedSection, today), []);
  const reviewedSeed = { market: "fi", facilities: [{ ...updatedFacility, sections: [updatedSection] }] };
  await refreshNordicSwimOrganisers({ reviewedSeed, candidate: { market: "fi", facilities: [facility] },
    checkedAt: at, sharedDownload: noRequest });
  assert.deepEqual(section.amenities.babysim, evidence);
});

test("Finnish directory keeps providers with their local pool despite reused accordion ids", () => {
  const page = "https://suh.fi/toiminta/vauva-ja-perheuinti/turvallinen-vauva-ja-perheuintitoiminta/";
  const listing = (pool, city, provider) => `<div class="accordion-outer show">
    <a class="accordion-item toggle-trigger" id="heading" aria-controls="panel" aria-expanded="false">
      <span class="accordion-text">${pool}</span></a>
    <div class="accordion-content toggle-container" aria-hidden="true" id="panel" aria-labelledby="heading">
    <h2>Kunta</h2><p>${city}</p><h2>Maakunta</h2><p>Region</p>
    <p><strong>Järjestäjä</strong><br>${provider}<br><strong>Yhteyshenkilö</strong><br>Contact</p></div></div>`;
  const html = `<title>Directory</title><link rel="canonical" href="${page}"><main>
    <p>kaudelle 2026-2027 saaneet vauvauintipaikat</p>
    ${listing("A pool", "A city", "A organiser")}${listing("B pool", "B city", "B organiser")}</main>`;
  const verified = swimOrganiserArticle(html, page);
  assert.equal(verified.text, "A pool | A city | A organiser\nB pool | B city | B organiser");
  const changed = swimOrganiserArticle(html.replace("B organiser", "New provider"), page);
  assert.notEqual(changed.digest, verified.digest);
  assert.doesNotMatch(changed.text, /B organiser/u);
  const unrelated = swimOrganiserArticle(html.replace('aria-labelledby="heading"', 'aria-labelledby="other"'), page);
  assert.equal(unrelated.text, "B pool | B city | B organiser");
  assert.throws(() => swimOrganiserArticle(html.replace("2026-2027", "2024-2025"), page));
});

test("federation rechecks ignore only changing vacancies at the same Norwegian course", () => {
  const page = "https://www.tryggivann.no/kursinfo.aspx?kursid=123";
  const html = `<title>Course</title><form id="form1" method="post" action="./kursinfo.aspx?kursid=123">
    <div><span id="lblKursnavn">Baby class</span></div>
    <div><span id="lblArrangor">Club</span></div>
    <div><span id="lblKurstype">Babysvømming</span></div>
    <div><span id="lblKurssted">Small pool</span></div>
    <div><span id="lblKursperiode">10.01.2027-15.02.2027</span></div>
    <div><span id="lblAntallPlasser">12</span></div>
    <div><span id="lblAntallLedigLede">Antall ledig</span>
      <span id="lblAntallLedig"><font face="Roboto">8</font></span></div></form>`;
  const fingerprint = text => swimOrganiserArticle(text, page).digest;
  const digest = fingerprint(html);
  assert.equal(fingerprint(html.replace(">8<", ">7<")), digest);
  assert.equal(fingerprint(html.replace(">8<", ">0<")), digest);
  assert.notEqual(fingerprint(html.replace(">12<", ">11<")), digest);
  assert.notEqual(fingerprint(html.replace("Small pool", "Other pool")), digest);
  assert.notEqual(fingerprint(html.replace("15.02", "15.03")), digest);
  assert.notEqual(fingerprint(html + "<p>Kurset er avlyst.</p>"), digest);
  for (const changed of [html.replace("kursid=123", "kursid=124"), html.replace(">8<", ">13<"),
    html.replace(">8<", ">Avlyst<"), html.replace("Antall ledig", "Deltakere"),
    html.replace('id="lblKurssted"', 'hidden id="lblKurssted"'),
    html.replace("</form>", '<span id="lblAntallLedig">1</span></form>')]) {
    assert.throws(() => fingerprint(changed));
  }
  assert.notEqual(swimOrganiserArticle(html, url).digest, swimOrganiserArticle(html.replace(">8<", ">6<"), url).digest);
});

test("Norwegian waitlists retain the reviewed programme, pool and registration identity", () => {
  const page = "https://tryggivann.no/ventelisteinfo.aspx?ventelisteid=-23";
  const html = `<title>Waitlist</title><form id="form1" method="post" action="./ventelisteinfo.aspx?ventelisteid=-23">
    <div><span id="lblVentelistenavn">Water confidence</span></div>
    <div><span id="lblArrangor">Club</span></div>
    <div><span id="lblKurstype">Hvalmerket</span></div>
    <div><span id="lblKurssted">Small pool</span></div>
    <div><span id="lblOppstartEtter">01.02.2027</span></div></form>`;
  const verified = swimOrganiserArticle(html, page);
  assert.match(verified.text, /Water confidence.*Small pool/u);
  assert.notEqual(swimOrganiserArticle(html.replace("Club", "Other"), page).digest, verified.digest);
  assert.throws(() => swimOrganiserArticle(html, page.replace("-23", "-24")));
  assert.throws(() => swimOrganiserArticle(html.replace("lblOppstartEtter", "other"), page));
});

function programmePdf() {
  const stream = "BT /F1 8 Tf 10 80 Td (Small pool) Tj 0 -12 Td (Infant swimming) Tj ET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 640 100] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((item, index) => {
    const start = pdf.length.toString().padStart(10, "0");
    pdf += `${index + 1} 0 obj\n${item}\nendobj\n`;
    return start + " 00000 n \n";
  });
  const position = pdf.length;
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.join("")}trailer\n`;
  return new TextEncoder().encode(pdf + `<< /Size 6 /Root 1 0 R >>\nstartxref\n${position}\n%%EOF\n`);
}

test("a swimming PDF must retain its URL, media type, exact bytes and reviewed pool page", async () => {
  const { facility, section, rule } = setup("is");
  const documentUrl = "https://school.example/schedule.pdf";
  const bytes = programmePdf();
  const digest = createHash("sha256").update(documentUrl).update("\n").update(bytes).digest("hex");
  const review = { ...rule, url: documentUrl, proof: "1 · Infant swimming", digest };
  const { refreshNordicSwimOrganisers } = swimOrganiserCollector([review]);
  const candidate = { market: "is", facilities: [facility] };
  const reviewedSeed = structuredClone(candidate);
  const reports = [];
  const args = { candidate, reviewedSeed, checkedAt: due, report: message => reports.push(message),
    ordinaryDownload: true, sharedDownload: noRequest };
  const response = (body = bytes, type = "application/pdf", final = documentUrl, status = 200, length = body.length) => {
    const value = new Response(body, { status, headers: { "content-type": type, "content-length": String(length) } });
    return Object.defineProperty(value, "url", { value: final });
  };
  await refreshNordicSwimOrganisers({ ...args, fetchImpl: async requested => {
    assert.equal(requested, documentUrl);
    return response();
  } });
  assert.equal(reports.length, 0);
  assert.deepEqual(section.amenities.babysim.source, { url: documentUrl, checkedAt: due });
  const prior = structuredClone(section.amenities.babysim);
  const retry = { ...args, checkedAt: "2027-01-07T00:08:00.000Z" };
  for (const fetchImpl of [() => response(bytes, "text/html"), () => response(bytes, "application/pdfx"),
    () => response(bytes, "application/pdf", url), () => response(bytes, "application/pdf", documentUrl, 206),
    () => response(bytes, "application/pdf", documentUrl, 200, 10_000_001), () => response(bytes.slice(0, -1))]) {
    await refreshNordicSwimOrganisers({ ...retry, fetchImpl });
    assert.deepEqual(section.amenities.babysim, prior);
  }
  const otherPage = swimOrganiserCollector([{ ...review, proof: "2 · Infant swimming" }]);
  await otherPage.refreshNordicSwimOrganisers({ ...retry, fetchImpl: () => response() });
  assert.deepEqual(section.amenities.babysim, prior);
  assert.equal(reports.length, 7);
  assert.ok(reports.every(message => message.includes(documentUrl)));
});
