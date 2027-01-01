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
