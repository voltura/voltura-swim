import test from "node:test";
import assert from "node:assert/strict";
import { reviewSlot, weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { reviewedFilterArticles } from "../scripts/reviewed-filter-articles.mjs";
import { swedishAmenityArticle, swedishAmenityPages } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";

const url = "https://pool.example/admission";
const proof = "Family swim from age seven";
const html = "<title>Admission</title><main><h1>Pool and spa</h1><p>" + proof + ".</p></main>";
const checkedAt = "2026-12-30T06:10:00Z";
const due = "2026-12-31T00:08:00Z";
const day = due.slice(0, 10);
const read = async (_, fn) => fn();
function setup() {
  const section = { id:"spa", name:"Spa", website:url, environment:"indoor", amenities:{} };
  const sibling = { ...structuredClone(section), id:"family", name:"Family pool" };
  const venue = { id:"resort", name:"Resort", sections:[section,sibling] };
  const rule = { market:"se", facilityId:venue.id, sectionId:section.id, key:"babysim", available:false,
    destination:["Resort","","","Spa",null,"indoor",false], website:url, url, checkedAt,
    proof, digest:swedishAmenityArticle(html,url).digest };
  const { refreshSweden, pages } = reviewedFilterArticles([rule], swedishAmenityArticle, "swedishAmenities");
  return { section, sibling, venue, refreshSweden, pages };
}

test("minimum ages apply only to the named pool and an unchanged visible policy", async () => {
  const { section, sibling, venue, refreshSweden, pages } = setup();
  assert.equal(pages(venue,section,day).length,1);
  assert.deepEqual(pages(venue,sibling,day),[]);
  assert.deepEqual(pages(venue,{...section,environment:"outdoor"},day),[]);
  const previous = new Map();
  await refreshSweden([venue],previous,async () => html,read,due,day);
  const known = { available:false, source:{url,checkedAt:due} };
  assert.deepEqual(section.amenities.babysim,known);
  assert.deepEqual(sibling.amenities,{});
  previous.set(section.id,structuredClone(section));
  const later = "2027-01-07T00:08:00Z";
  const changed = [
    html.replace("</main>","<p>New infant group on Thursdays</p></main>"),
    html.replace("<p>","<p hidden>"),html.replace("seven","three months"),"<title>Moved</title>"
  ];
  for (const article of changed) {
    section.amenities = {};
    let failed = false;
    await refreshSweden([venue],previous,async () => article,async (label,fn) => {
      assert.ok(label.includes(url));
      await assert.rejects(fn);
      failed = true;
    },later,later.slice(0,10));
    assert.ok(failed);
    assert.deepEqual(section.amenities.babysim,known);
  }
});

test("contrary courses, a previous positive and a future source prevent a negative claim", async () => {
  for (const conflict of ["course","prior","future","current"]) {
    const { section, venue, refreshSweden } = setup();
    const previous = new Map();
    const source = {url,checkedAt};
    if (conflict==="course") venue.babysim = source;
    if (conflict==="prior") previous.set(section.id,{amenities:{babysim:{available:true,source}}});
    if (conflict==="current") section.amenities.babysim = {available:true,source};
    const at = conflict==="future" ? "2026-12-30T05:30:00Z" : due;
    assert.equal(await refreshSweden([venue],previous,assert.fail,read,at,day),false);
    assert.notEqual(section.amenities.babysim?.available,false);
  }
});

test("Hotel Fratelli's duplicate title must name the same FAQ with the exact canonical address", () => {
  const target = "https://hotelfratelli.se/faq/";
  const title = "<title>FAQ - Hotel Fratelli</title>";
  const body = title + title + '<link rel="canonical" href="' + target + '"><main>Family hours</main>';
  assert.equal(swedishAmenityArticle(body,target).text,"Family hours");
  for (const bad of [body.replace(title,""),body.replace(title,"<title>Another hotel</title>"),body.replace(target,url)]) {
    assert.throws(() => swedishAmenityArticle(bad,target));
  }
});

test("each Swedish review has a unique section and filter, HTTPS article and weekly download", () => {
  const seen = new Set();
  const slots = weeklyReviewSlots(swedishAmenityReviews.map(r => r.url));
  assert.equal(reviewSlot(due),0);
  for (const r of swedishAmenityReviews) {
    const token = r.sectionId + "/" + r.key;
    assert.ok(!seen.has(token),token);
    seen.add(token);
    assert.match(r.digest,/^[a-f0-9]{64}$/u);
    assert.match(r.url,/^https:\/\//u);
    assert.ok(slots.get(r.url) >= 0 && slots.get(r.url) < 336);
    assert.equal(typeof r.available,"boolean");
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = r.destination;
    const facility = {id:r.facilityId,name,operator,municipalityCode};
    const section = {id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website};
    assert.ok(swedishAmenityPages(facility,section,r.checkedAt.slice(0,10))
      .some(page => page.url === r.url && page.keys.includes(r.key)),token);
  }
});

test("Eyrabadet external baby programme preserves conflicting ages and does not infer a class date", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "eyrabadet" && row.key === "babysim");
  assert.ok(review.available);
  assert.match(review.guidance,/3–18 månader.*12–24 månader/u);
  assert.match(review.guidance,/aktuell åldersgrupp, kursstart och plats/u);
  const at = "2027-01-01T10:52:00Z";
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.babysim,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.deepEqual(sibling.amenities,{});
  assert.equal(venue.babysim,undefined);
  section.amenities.babysim = {available:false,source:{url,checkedAt}};
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),false);
  assert.equal(section.amenities.babysim.available,false);
});

test("Arena Moliden historical physical inventory is scoped, expires and cannot override contrary evidence", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "arena-moliden-simhall" && row.key === "divingTower");
  assert.ok(review.available);
  assert.match(review.proof,/hopptorn och svikt/u);
  assert.match(review.guidance,/19 maj 2026.*separat svikt/u);
  assert.match(review.guidance,/kontrollera aktuell tillgång och hopphöjd/u);
  const at = "2027-01-01T11:08:00Z";
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.divingTower,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance,validTo:review.validTo});
  assert.deepEqual(sibling.amenities,{});
  const expired = "2027-04-01T11:08:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, expired, expired.slice(0,10)),true);
  assert.deepEqual(section.amenities.divingTower,{available:null});
  section.amenities.divingTower = {available:false,source:{url,checkedAt}};
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),false);
  assert.equal(section.amenities.divingTower.available,false);
});
