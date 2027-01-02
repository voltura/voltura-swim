import test from "node:test";
import assert from "node:assert/strict";
import { reviewSlot, weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { reviewedFilterArticles } from "../scripts/reviewed-filter-articles.mjs";
import { swedishAmenityArticle, swedishAmenityPages } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews, swedishPartialAccessNotes } from "../scripts/swedish-amenity-reviews.mjs";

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

test("Dorotea municipal event and Kvänum association sessions establish only physical sauna equipment", async () => {
  for (const id of ["dorotea-simhall","nastegardsbadet"]) {
    const review = swedishAmenityReviews.find(row => row.sectionId === id && row.key === "sauna");
    assert.ok(review.available);
    assert.match(review.guidance,/inte bekräftad/u);
    const at = "2027-01-01T11:15:00Z";
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
    const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{}};
    const sibling = {...structuredClone(section), id:"another-pool"};
    const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
    const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
    assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
    assert.deepEqual(section.amenities.sauna,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance,validTo:review.validTo});
    assert.deepEqual(sibling.amenities,{});
    const expired = "2027-04-12T11:15:00Z";
    assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, expired, expired.slice(0,10)),true);
    assert.deepEqual(section.amenities.sauna,{available:null});
    section.amenities.sauna = {available:false,source:{url,checkedAt}};
    assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),false);
    assert.equal(section.amenities.sauna.available,false);
  }
  const target = "https://www.dorotea.se/nyheter/seniordagen-2026/";
  const title = "<title>Seniordagen 2026 | Dorotea Kommun</title><title>Seniordagen 2026</title>";
  const body = title + '<link rel="canonical" href="' + target + '"><main><h1>Seniordagen 2026</h1><p>Simhallen öppen, bastun är varm</p></main>';
  assert.match(swedishAmenityArticle(body,target).text,/bastun är varm/u);
  assert.throws(() => swedishAmenityArticle(body.replace("Seniordagen 2026</title>","Ett annat evenemang</title>"),target));
});

test("Vilhelmina building inventory adds only the sauna and never replaces an existing hot tub fact", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "vilhelmina-simhall" && row.key === "sauna");
  assert.ok(review.available);
  assert.match(review.proof,/bubbelpool och bastu/u);
  const at = "2027-01-01T11:22:00Z";
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const hotTub = {available:true,source:{url,checkedAt}};
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub}};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.sauna,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.deepEqual(section.amenities.hotTub,hotTub);
});

test("Malmabadet venue-specific sauna rules do not fill unknown hot tub or any sibling", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "malmabadet" && row.key === "sauna");
  assert.ok(review.available);
  assert.match(review.proof,/Sitt på en handduk i bastun/u);
  const at = "2027-01-01T11:19:00Z";
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.sauna,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.deepEqual(section.amenities.hotTub,{available:null});
  assert.equal(sibling.amenities.sauna,undefined);
});

test("Upper House outdoor pool has integrated bubbles, not a separately verified tub", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "upper-house-spa" && row.key === "hotTub");
  assert.ok(review.available);
  assert.match(review.proof,/slå på härliga bubblor/u);
  assert.match(review.guidance,/Ett separat bubbelkar.*inte bekräftade/u);
  const at = "2027-01-01T11:25:00Z";
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{sauna:{available:null}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.deepEqual(section.amenities.sauna,{available:null});
  assert.equal(sibling.amenities.hotTub,undefined);
  section.amenities.hotTub = {available:false,source:{url,checkedAt}};
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),false);
  assert.equal(section.amenities.hotTub.available,false);
});

test("Frösö Park private spa suite bubble bath never implies ordinary spa entry", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "froso-park-spa" && row.key === "hotTub");
  assert.ok(review.available);
  assert.match(review.proof,/eget bubbelbad.*spaentré ingår ej/u);
  assert.match(review.guidance,/privata, separat bokningsbara.*ordinarie.*inte bekräftad/u);
  const at = "2027-01-01T11:26:00Z";
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{sauna:{available:null}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.deepEqual(section.amenities.sauna,{available:null});
  assert.equal(sibling.amenities.hotTub,undefined);
});

test("Named spa guided activities are exact dated packages and expire independently", async () => {
  const ids = ["strand-oland-the-treat-club","mossebergs-kurort-spa"];
  for (const id of ids) {
    const review = swedishAmenityReviews.find(row => row.sectionId === id && row.key === "classes");
    assert.ok(review.available && review.validTo);
    assert.match(review.guidance,/Separat bokad|separat bokade/u);
    const at = "2027-01-01T11:30:00Z";
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
    const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
    const sibling = {...structuredClone(section), id:"another-pool"};
    const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
    const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
    assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
    assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
    assert.deepEqual(sibling.amenities.classes,{available:null});
    const expired = "2027-01-21T11:30:00Z";
    assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, expired, expired.slice(0,10)),true);
    assert.deepEqual(section.amenities.classes,{available:null});
  }
});

test("IKSU sport only membership lists its physical hot tub, not a chain-wide facility promise", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "iksu-sport" && row.key === "hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},sauna:{available:true}}};
  const sibling = {...structuredClone(section), id:"iksu-spa"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T11:40:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.match(review.guidance,/separat dagentré/);
  assert.deepEqual(section.amenities.sauna,{available:true});
  assert.deepEqual(sibling.amenities.hotTub,{available:null});
});

test("Arena Moliden sauna evidence from its former name is exact and finite", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "arena-moliden-simhall" && row.key === "sauna");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{sauna:{available:null},divingTower:{available:true}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T11:42:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.sauna,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.divingTower,{available:true});
  assert.deepEqual(sibling.amenities.sauna,{available:null});
  const expired="2027-04-01T11:42:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, expired, expired.slice(0,10)),true);
  assert.deepEqual(section.amenities.sauna,{available:null});
});

test("Strömstad saltwater swimming hall sauna never transfers to the separately described kallbadhus", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "stromstads-badanstalt" && row.key === "sauna");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{sauna:{available:null}}};
  const sibling = {...structuredClone(section), id:"stromstad-kallbadhus"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T11:45:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.sauna,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.sauna,{available:null});
});

test("Nynäs Havsbad integrated indoor pool bubbles are not a standalone or outdoor tub", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "nynas-havsbad-spa" && row.key === "hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},sauna:{available:true}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T11:45:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.deepEqual(section.amenities.sauna,{available:true});
  assert.deepEqual(sibling.amenities.hotTub,{available:null});
});

test("Pachanga Pilates spa events are separated from ordinary opening and expire after Jan17", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "jacyz-pachanga-pool-club" && row.key === "classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T11:48:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  const expired="2027-01-18T11:48:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, expired, expired.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Björkängsbadet standing association class is scoped to the named pool and a finite review", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "bjorkangsbadet" && row.key === "classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T11:55:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.match(review.guidance,/hösten 2026/u);
  assert.deepEqual(sibling.amenities.classes,{available:null});
  const expired="2027-04-01T11:55:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, expired, expired.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Kaitum member-only scheduled water exercise adds exact dated notes without class inference", async () => {
  const reviews = swedishPartialAccessNotes.filter(row => row.sectionId === "kaitumbadet");
  assert.equal(reviews.length,2);
  const review = reviews[0];
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}},visit:{notes:["Independent note"],links:[]},sources:{}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles(reviews, swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T11:55:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:null});
  assert.deepEqual(section.visit.notes,["Independent note",review.guidance]);
  assert.equal(section.visit.links.length,2);
  assert.deepEqual(sibling.visit.notes,["Independent note"]);
});

test("Horisont outdoor champagne bubbles never transfer to Stora Blå or its outdoor pool", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "tanumstrand-spa-horisont" && row.key === "hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null}}};
  const sibling = {...structuredClone(section), id:"stora-bla-tanumstrand-utomhus"};
  const family = {...structuredClone(section), id:"stora-bla-tanumstrand", amenities:{hotTub:{available:true}}};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling,family]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T12:18:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:review.url,checkedAt:review.checkedAt},guidance:review.guidance});
  assert.deepEqual(sibling.amenities.hotTub,{available:null});
  assert.deepEqual(family.amenities.hotTub,{available:true});
});

test("Hedens by association sauna is scoped to the named facility and its review horizon", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "bassangen-pa-hedens-by" && row.key === "sauna");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{sauna:{available:null},classes:{available:true}}};
  const sibling = {...structuredClone(section), id:"another-rehab-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T12:18:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.sauna,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(sibling.amenities.sauna,{available:null});
});

test("Kaitum dated member programme now has independent leader corroboration without recurring class inference", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "kaitumbadet" && row.key === "classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling = {...structuredClone(section), id:"another-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T12:18:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue], new Map(), assert.fail, read, "2027-01-22T00:00:00Z","2027-01-22");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Landskrona temporary single-basin building excludes a separate warm whirlpool within its review scope", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "landskrona-tillfalliga-simhall" && row.key === "hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null}}};
  const sibling = {...structuredClone(section), id:"citadellbadet"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.hotTub,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-04-01T00:00:00Z","2027-04-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
  const contradictory={available:true,source:{url:"https://pool.example/update",checkedAt:at}};
  section.amenities.hotTub=contradictory;
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),false);
  assert.deepEqual(section.amenities.hotTub,contradictory);
});

test("Björna IF spring 2027 courses are scoped to this existing hall and do not infer public hours", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "bjorna-simhall" && row.key === "classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}},hours:{weekly:null}};
  const sibling = {...structuredClone(section), id:"bjorna-replacement-hall"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.hours,{weekly:null});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-01-29T00:00:00Z","2027-01-29");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("SLS Gotland exact title-less programme still requires canonical and visible heading; scope is the sole public Fårösund hall", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "kustparksbadet" && row.key === "classes");
  const url=review.url;
  const html='<head><link rel="canonical" href="'+url+'"></head><main><h1>Simskola</h1><p>'+review.proof+'</p></main>';
  assert.ok(swedishAmenityArticle(html,url).text.includes(review.proof));
  for (const bad of [html.replace(url,"https://other.example/"),html.replace("<h1>","<h1 hidden>"),html.replace("Simskola</h1>","Other</h1>"),html.replace("</head>","<title>Other</title></head>")]) {
    assert.throws(()=>swedishAmenityArticle(bad,url));
  }
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling = {...structuredClone(section), id:"hemsebadet"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
});

test("Karlstad annual outdoor swim school is scoped to the named Parkbadet, not confirmed 2027 course dates", async () => {
  const review = swedishAmenityReviews.find(row => row.sectionId === "parkbadet-kronan" && row.key === "classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly] = review.destination;
  const section = {id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling = {...structuredClone(section), id:"another-outdoor-pool"};
  const venue = {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden} = reviewedFilterArticles([review], swedishAmenityArticle, "swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue], new Map(), assert.fail, read, at, at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Falköping's standing summer swim schools are scoped independently to Floby and Stenstorp", async () => {
  const reviews=swedishAmenityReviews.filter(row=>["flobybadet","stenstorpsbadet"].includes(row.sectionId)&&row.key==="classes");
  assert.equal(reviews.length,2);
  const venues=reviews.map(review=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
    const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
    return {id:review.facilityId,name,operator,municipalityCode,sections:[section,{...structuredClone(section),id:section.id+"-other"}]};
  });
  const {refreshSweden}=reviewedFilterArticles(reviews,swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden(venues,new Map(),assert.fail,read,at,at.slice(0,10)),true);
  for(const [i,venue] of venues.entries()){
    const review=reviews[i];
    assert.deepEqual(venue.sections[0].amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
    assert.deepEqual(venue.sections[1].amenities.classes,{available:null});
  }
  await refreshSweden(venues,new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.ok(venues.every(v=>v.sections[0].amenities.classes.available===null));
});

test("Parkbadet's two-basin inventory excludes a separate warm whirlpool but not other bath or water features", async () => {
  const review = swedishAmenityReviews.find(row=>row.sectionId==="parkbadet-kronan"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true}}};
  const sibling={...structuredClone(section),id:"sundstabadet",amenities:{hotTub:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(sibling.amenities.hotTub,{available:true});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
});

test("Järvabadet standing Spårvägen summer programme does not promise a 2027 season or sibling pool", async () => {
  const review = swedishAmenityReviews.find(row=>row.sectionId==="jarvabadet"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"other-pool"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Hälleviksbadet standing municipal summer school is not a renewed course or open enrolment",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="halleviksbadet"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"other-pool"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Strömsnäsbadet recurring municipal summer class is scoped separately from school swimming",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="stromsnasbadet"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"hannabadet",name:"Hannabadet",environment:"indoor"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Nackstabadet standing association class is distinct from sponsorship, admission and sibling facilities",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="nackstabadet"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"malandsbadet",name:"Malandsbadet"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T12:48:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Bråhögsbadet FAQ expands exactly the linked public course answer",()=>{
  const r=swedishAmenityReviews.find(row=>row.sectionId==="brahogsbadet-friluftsbad"&&row.key==="classes");
  const question="Jag skulle vilja anmäla mina barn till simskola hos er. Men även jag som förälder skulle vilja gå en simkurs. Hur många lektionstillfälle är era simkurser? Hur går jag tillväga?";
  const html='<title>FAQ - Kultur och förening - Staffanstorps kommun</title><link rel="canonical" href="'+r.url+'"><main><h1>FAQ – Kultur och förening</h1><h2>Bråhögsbadet</h2><div><div class="c-accordion"><div class="c-accordion__section" id="question"><a class="c-accordion__button" href="#question" aria-controls="answer" aria-expanded="false">'+question+'</a><div class="c-accordion__content" id="answer" aria-hidden="true">Synthetic course answer.</div><div aria-hidden="true">Hidden unrelated</div></div></div></div></main>';
  const a=swedishAmenityArticle(html,r.url);
  assert.match(a.text,/Synthetic course answer/u);
  assert.doesNotMatch(a.text,/Hidden unrelated/u);
  for(const changed of [html.replace('aria-controls="answer"','aria-controls="wrong"'),html.replace('<h2>Bråhögsbadet','<h2>Other pool'),html.replace('id="answer"','id="wrong"'),html.replace('aria-expanded="false"','aria-expanded="true"')])
    assert.throws(()=>swedishAmenityArticle(changed,r.url),/Unverified Bråhögsbadet/u);
});

test("Bråhögsbadet standing outdoor courses cannot set indoor sibling evidence",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="brahogsbadet-friluftsbad"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"brahogsbadet",name:"Bråhögsbadet",environment:"indoor"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Skurup delegated standing outdoor swim school is not the future indoor facility or 2027 enrolment",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="skurups-friluftsbad"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"vattnets-hus-skurup",name:"Vattnets Hus Skurup",environment:"indoor"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Landskrona current 2027 summer programme scopes both independently identified outdoor facilities",async()=>{
  const reviews=swedishAmenityReviews.filter(row=>["citadellbadet","harslovsbadet"].includes(row.sectionId)&&row.key==="classes");
  assert.equal(reviews.length,2);
  const venues=reviews.map(review=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
    const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
    return {id:review.facilityId,name,operator,municipalityCode,sections:[section,{...structuredClone(section),id:"landskrona-tillfalliga-simhall",environment:"indoor"}]};
  });
  const {refreshSweden}=reviewedFilterArticles(reviews,swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden(venues,new Map(),assert.fail,read,at,at.slice(0,10)),true);
  for(const [i,venue] of venues.entries()){
    const review=reviews[i];
    assert.deepEqual(venue.sections[0].amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
    assert.deepEqual(venue.sections[1].amenities.classes,{available:null});
  }
  await refreshSweden(venues,new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.ok(venues.every(v=>v.sections[0].amenities.classes.available===null));
});

test("Lugnet's recurring outdoor school does not extend an expired term or alter indoor sibling",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="lugnets-utebad"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"lugnets-badhus",name:"Lugnets badhus",environment:"indoor",amenities:{classes:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:true});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Kosta Bad & Camping municipal summer school is scoped, without projecting operator or admission",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="kosta-bad-och-camping"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
  const sibling={...structuredClone(section),id:"kosta-lodge-poolomrade"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Kosta Bad single ordinary outdoor basin does not imply jets or wellness at the distinct lodge",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="kosta-bad-och-camping"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true}},pools:[{name:"Ordinary pool",length:25,temperature:[25,28]}]};
  const sibling={...structuredClone(section),id:"kosta-lodge-poolomrade",amenities:{hotTub:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(sibling.amenities.hotTub,{available:true});
  assert.deepEqual(section.pools,[{name:"Ordinary pool",length:25,temperature:[25,28]}]);
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
});

test("Citadellbadet complete cool-purpose pool inventory excludes separate warm whirlpool but not children's play bubbles",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="citadellbadet"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true}},pools:[{name:"Children pool",features:["Play bubbles"]}]};
  const sibling={...structuredClone(section),id:"harslovsbadet",amenities:{hotTub:{available:null}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(sibling.amenities.hotTub,{available:null});
  assert.deepEqual(section.pools,[{name:"Children pool",features:["Play bubbles"]}]);
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
});

test("Lund's five exact named recurring outdoor schools are independently scoped, not projected summer dates",async()=>{
  const ids=["dalbybadet","genarpsbadet","kallbybadet","sandbybadet","veberodsbadet"];
  const reviews=swedishAmenityReviews.filter(row=>ids.includes(row.sectionId)&&row.key==="classes");
  assert.equal(reviews.length,5);
  const venues=reviews.map(review=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
    const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null}}};
    const sibling={...structuredClone(section),id:"unreviewed-"+section.id};
    return {id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  });
  const {refreshSweden}=reviewedFilterArticles(reviews,swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden(venues,new Map(),assert.fail,read,at,at.slice(0,10)),true);
  for(const [i,venue] of venues.entries()){
    const review=reviews[i];
    assert.deepEqual(venue.sections[0].amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
    assert.deepEqual(venue.sections[1].amenities.classes,{available:null});
  }
  await refreshSweden(venues,new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  for(const venue of venues)assert.deepEqual(venue.sections[0].amenities.classes,{available:null});
});

test("Two complete ordinary outdoor inventories exclude separate warm whirlpools without inferring jets or sibling equipment",async()=>{
  for(const id of ["ardalabadet","tangabadet"]){
    const review=swedishAmenityReviews.find(row=>row.sectionId===id&&row.key==="hotTub");
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
    const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true}},pools:[{name:"Ordinary pool"},{name:"Children pool"}]};
    const sibling={...structuredClone(section),id:"unreviewed-"+section.id,amenities:{hotTub:{available:true}}};
    const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
    const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
    const at="2027-01-01T13:18:00Z";
    assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
    assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
    assert.deepEqual(section.amenities.classes,{available:true});
    assert.deepEqual(sibling.amenities.hotTub,{available:true});
    assert.deepEqual(section.pools,[{name:"Ordinary pool"},{name:"Children pool"}]);
    await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
    assert.deepEqual(section.amenities.hotTub,{available:null});
  }
});

test("Tångabadet's separately announced 2027 badge course does not update ordinary admission",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="tangabadet"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null},hotTub:{available:false}},admission:{prices:[]}};
  const sibling={...structuredClone(section),id:"vargarda-simhall",environment:"indoor",amenities:{classes:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.hotTub,{available:false});
  assert.deepEqual(sibling.amenities.classes,{available:true});
  assert.deepEqual(section.admission,{prices:[]});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Brottet's completed three cool-pool inventory is distinct from other Halmstad outdoor halls and their towers",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="simstadion-brottet"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true},divingTower:{available:null}},pools:[{name:"Large pool"},{name:"Teaching pool"},{name:"Children pool"}]};
  const sibling={...structuredClone(section),id:"getingebadet",amenities:{hotTub:{available:null},divingTower:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.divingTower,{available:null});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(sibling.amenities,{hotTub:{available:null},divingTower:{available:true}});
  assert.equal(section.pools.length,3);
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
});

test("Lugnet outdoor ordinary pool inventory preserves a warm toddler fountain and separate indoor hot tub",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="lugnets-utebad"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true}},pools:[{name:"Children pool",temperature:34,features:["Fountain"]}]};
  const sibling={...structuredClone(section),id:"lugnets-relax",environment:"indoor",amenities:{hotTub:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(sibling.amenities.hotTub,{available:true});
  assert.deepEqual(section.pools,[{name:"Children pool",temperature:34,features:["Fountain"]}]);
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
});

test("Hälleviksbadet complete three ordinary outdoor basins do not override existing classes or sauna",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="halleviksbadet"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true},sauna:{available:true}},pools:[{name:"Ordinary pool",temperature:26},{name:"Teaching pool"},{name:"Children pool"}]};
  const sibling={...structuredClone(section),id:"unreviewed-"+section.id,amenities:{hotTub:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:18:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(section.amenities.sauna,{available:true});
  assert.deepEqual(sibling.amenities.hotTub,{available:true});
  assert.equal(section.pools.length,3);
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
});

test("complete named public outdoor inventories never populate nearby hot tubs or alter pool geometry",async()=>{
  const keys=["guldkroksbadet","ekuddens-utebassanger","norr-malarstrands-bassang","soder-malarstrands-badbrygga","marieviksbadet","inre-hamnens-bassangbad",
    "lundbybadet-mjolby-utomhus","byske-utebad","spjutstorpsbadet","smedstorpsbadet","billingebadet","valkebobadet","backagardsbadet","kungabergsbadet",
    "tobisviksbadet","sankt-olofsbadet","bara-badsjo","svedala-friluftsbad",
    "midgardsbadet-outdoor","alundabadet","fjardhundrabadet","flammabadet","kumlabybadet","brunstorpsbadet","landbadet-uddevalla",
    "vara-utomhusbad","flogstabadet","skantzobadet",
    "arkelstorpsbadet","forsakarsbadet","tollarpsbadet","vabadet","torsebrobadet","gamlegardsbadet",
    "jarvabadet","kampementsbadet","vanadisbadet","eriksdalsbadets-utomhusbassanger","nytorpsbadet",
    "dalbybadet","genarpsbadet","kallbybadet","sandbybadet","veberodsbadet","segevangsbadet","lindangsbadet","karlsrobadet-utomhusbad","vinslovs-friluftsbad","medley-svedenbadet","medley-tinnerbacksbadet-utomhusbad","kvarnbadet","kvidinge-friluftsbad","ljungbyheds-friluftsbad","valbobadet-utomhus","nackstabadet","framnasbadet","skultunabadet","drottninghogsbadet","kvarnparksbadet","balingebadet","lammhultsbadet","sjovikens-badanlaggning-atran","melonenbadet","terra-novabadet","vaggabadet-utomhus","hargebadets-utomhuspool","first-camp-orsa-utomhusbad","rostanga-friluftsbad","mellanselsbadet","hassela-aventyrsland","breviksbadet","sannabadet","vannasbadet","soderkopings-friluftsbad","utebadet-kungalv","himmelstalundsbadet","tjarnhedsbadet","parydsbadet","medley-norskogsbadet","medley-logarangsbadet-utomhusbad","delsbo-utebad","malenbadet","medley-simstadion","ugglebadet-utomhus","ratansbadet","hallstavik-utomhusbad"];
  const reviews=swedishAmenityReviews.filter(row=>keys.includes(row.sectionId)&&row.key==="hotTub");
  assert.equal(reviews.length,keys.length);
  const at="2027-01-01T15:18:00Z";
  for(const review of reviews){
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
    const pools=[{name:"Ordinary pool",temperature:25,features:["Water play"]}];
    const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true},sauna:{available:true}},pools:structuredClone(pools)};
    const sibling={...structuredClone(section),id:"unreviewed-"+section.id,environment:"indoor",amenities:{hotTub:{available:true}}};
    const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
    const {pages,refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
    assert.ok(pages(venue,section,at.slice(0,10)).some(x=>x.url===review.url&&x.keys.includes("hotTub")));
    assert.deepEqual(pages(venue,{...section,address:address+" ändrad"},at.slice(0,10)),[]);
    assert.deepEqual(pages(venue,sibling,at.slice(0,10)),[]);
    assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
    assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
    assert.deepEqual(section.amenities.classes,{available:true});
    assert.deepEqual(section.amenities.sauna,{available:true});
    assert.deepEqual(section.pools,pools);
    assert.deepEqual(sibling.amenities.hotTub,{available:true});
    await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
    assert.deepEqual(section.amenities.hotTub,{available:null});
    section.amenities.hotTub={available:true,source:{url:"https://example.test/independent",checkedAt:at}};
    await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10));
    assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:"https://example.test/independent",checkedAt:at}});
  }
});

test("Hammerdal standing association class applies only to its named swim hall and expires",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="hammerdals-simhall"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null},hotTub:{available:null}}};
  const sibling={...structuredClone(section),id:"hotings-simhall"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {pages,refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T13:47:00Z";
  assert.ok(pages(venue,section,at.slice(0,10)).some(x=>x.url===review.url&&x.keys.includes("classes")));
  assert.deepEqual(pages(venue,sibling,at.slice(0,10)),[]);
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.hotTub,{available:null});
  assert.deepEqual(sibling.amenities.classes,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-04-01T00:00:00Z","2027-04-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Kvidinge standing summer swimming school is venue-specific and does not promise 2027 enrolment",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="kvidinge-friluftsbad"&&row.key==="classes");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{classes:{available:null},hotTub:{available:false}},admission:[]};
  const sibling={...structuredClone(section),id:"other-pool",environment:"indoor",amenities:{classes:{available:null}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T14:47:00Z";
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.match(review.guidance,/2027 års kursdatum, avgifter, behörighet, platser och anmälan är inte bekräftade/);
  assert.deepEqual(sibling.amenities.classes,{available:null});
  assert.deepEqual(section.amenities.hotTub,{available:false});
  assert.deepEqual(section.admission,[]);
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-06-01T00:00:00Z","2027-06-01");
  assert.deepEqual(section.amenities.classes,{available:null});
});

test("Nordpoolen standing association infant offering does not imply a January course or general entry",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="nordpoolen"&&row.key==="babysim");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{babysim:{available:null},classes:{available:true}},admission:[]};
  const sibling={...structuredClone(section),id:"other-pool"};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {pages,refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T15:18:00Z";
  assert.ok(pages(venue,section,at.slice(0,10)).some(x=>x.url===review.url&&x.keys.includes("babysim")));
  assert.deepEqual(pages(venue,sibling,at.slice(0,10)),[]);
  assert.deepEqual(pages(venue,{...section,address:address+" ändrad"},at.slice(0,10)),[]);
  assert.equal(await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10)),true);
  assert.deepEqual(section.amenities.babysim,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance});
  assert.deepEqual(section.amenities.classes,{available:true});
  assert.deepEqual(section.admission,[]);
  assert.deepEqual(sibling.amenities.babysim,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-04-01T00:00:00Z","2027-04-01");
  assert.deepEqual(section.amenities.babysim,{available:null});
});


test("Completed indoor ordinary basin inventories exclude separate warm whirlpools only at exact reviewed venues",async()=>{
  for(const id of ["rimnersbadet","uppsala-simarena","medley-solna-simhall","burlovsbadet","boras-simarena","filborna-arena","hogdalens-simhall","tensta-simhall","forsgrenska-badet","medley-nackenbadet","akeshovs-simhall","lidkopings-badhus","strandbadet-karlskoga","sjoparksbadet","hertso-badhus","larslunda-simhall","medley-lidingo-simhall","sundbybergs-simhall","gottsundabadet","karra-simhall","stenungsund-arena","medley-nacka-simhall","simhallsbadet-malmo","arbra-simhall","vaggeryds-simhall","haparanda-simhall","furuboda-simhall"]){
    const review=swedishAmenityReviews.find(row=>row.sectionId===id&&row.key==="hotTub");
    assert.ok(review);
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
    const pools=[{name:"Warm teaching pool",temperature:34,features:["Water play"]}];
    const section={id,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},sauna:{available:true}},pools:structuredClone(pools)};
    const sibling={...structuredClone(section),id:id+"-other",environment:"outdoor",amenities:{hotTub:{available:true}}};
    const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
    const {pages,refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
    const at="2027-01-01T15:48:00Z";
    assert.ok(pages(venue,section,at.slice(0,10)).some(x=>x.url===review.url&&x.keys.includes("hotTub")));
    assert.deepEqual(pages(venue,{...section,address:address+" ändrad"},at.slice(0,10)),[]);
    assert.deepEqual(pages(venue,sibling,at.slice(0,10)),[]);
    await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10));
    assert.deepEqual(section.amenities.hotTub,{available:false,source:{url:review.url,checkedAt:review.checkedAt},validTo:"2027-06-30",guidance:review.guidance});
    assert.deepEqual(section.amenities.sauna,{available:true});
    assert.deepEqual(section.pools,pools);
    assert.deepEqual(sibling.amenities.hotTub,{available:true});
    await refreshSweden([venue],new Map(),assert.fail,read,"2027-07-01T00:00:00Z","2027-07-01");
    assert.deepEqual(section.amenities.hotTub,{available:null});
    section.amenities.hotTub={available:true,source:{url:"https://example.test/independent",checkedAt:at}};
    await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10));
    assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:"https://example.test/independent",checkedAt:at}});
  }
});


test("Ystad separately priced familybad warm hydromassage is scoped and expires",async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="ystad-arena-bad"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null},classes:{available:true}},pools:[{name:"Ordinary pool"}],admission:[]};
  const sibling={...structuredClone(section),id:"ystad-other",amenities:{hotTub:{available:null}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {pages,refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-01T15:48:00Z";
  assert.ok(pages(venue,section,at.slice(0,10)).some(x=>x.url===review.url&&x.keys.includes("hotTub")));
  assert.deepEqual(pages(venue,sibling,at.slice(0,10)),[]);
  await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10));
  assert.deepEqual(section.amenities.hotTub,{available:true,source:{url:review.url,checkedAt:review.checkedAt},validTo:"2027-06-30",guidance:review.guidance});
  assert.match(review.guidance,/luftbubblor är inte bekräftade/);
  assert.match(review.guidance,/Familjebadet kräver särskild entré/);
  assert.deepEqual(section.admission,[]);
  assert.deepEqual(section.pools,[{name:"Ordinary pool"}]);
  assert.deepEqual(sibling.amenities.hotTub,{available:null});
  await refreshSweden([venue],new Map(),assert.fail,read,"2027-07-01T00:00:00Z","2027-07-01");
  assert.deepEqual(section.amenities.hotTub,{available:null});
});

test("Himlabadet ordinary outdoor pool inventory does not include separate relax whirlpool", async()=>{
  const review=swedishAmenityReviews.find(row=>row.sectionId==="himlabadet-utebad"&&row.key==="hotTub");
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const pools=[{name:"Motionsbassäng",length:50,temperature:[28,28]},{name:"Mellanbassäng"},{name:"Plaskbassäng"}];
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{hotTub:{available:null}},pools:structuredClone(pools)};
  const sibling={...structuredClone(section),id:"himlabadet",environment:"indoor",amenities:{hotTub:{available:true}}};
  const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
  const {pages,refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
  const at="2027-01-02T12:05:00Z";
  assert.ok(pages(venue,section,at.slice(0,10)).some(x=>x.url===review.url));
  assert.deepEqual(pages(venue,sibling,at.slice(0,10)),[]);
  await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10));
  assert.equal(section.amenities.hotTub.available,false);
  assert.equal(sibling.amenities.hotTub.available,true);
  assert.deepEqual(section.pools,pools);
});

test("summer facility inventory and seating respect each exact reviewed destination",async()=>{
  for(const [id,key,expected] of [["forshedabadet","hotTub",false],["forshedabadet","divingTower",false],["forshedabadet","relaxArea",true],["nackstabadet","relaxArea",true],["malandsbadet","hotTub",false],["fjarran-hojderbadet-utomhus","divingTower",false],["fjarran-hojderbadet-utomhus","hotTub",false],["kopings-bad-och-sport-utebad","hotTub",false],["kantarellbadet","divingTower",false],["vabadet","divingTower",false],["gamlegardsbadet","divingTower",false],["cape-east-utomhuspool","gym",true],["veingebadet","hotTub",false],["veingebadet","relaxArea",true],["fjardhundrabadet","relaxArea",true]]){
    const review=swedishAmenityReviews.find(row=>row.sectionId===id&&row.key===key);
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
    const pools=[{name:"Motionsbassäng",length:25,temperature:[27,27]},{name:"Barnpool"}];
    const section={id,name:sName,address,environment,reservationOnly,website:review.website,amenities:{[key]:{available:null}},pools:structuredClone(pools)};
    const sibling={...structuredClone(section),id:id+"-other",amenities:{[key]:{available:true}}};
    const venue={id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]};
    const {pages,refreshSweden}=reviewedFilterArticles([review],swedishAmenityArticle,"swedishAmenities");
    const at=new Date(Date.parse(review.checkedAt)+3600000).toISOString();
    assert.ok(pages(venue,section,at.slice(0,10)).some(x=>x.url===review.url));
    assert.deepEqual(pages(venue,sibling,at.slice(0,10)),[]);
    await refreshSweden([venue],new Map(),assert.fail,read,at,at.slice(0,10));
    assert.equal(section.amenities[key].available,expected);
    assert.deepEqual(sibling.amenities,{[key]:{available:true}});
    assert.deepEqual(section.pools,pools);
  }
});
