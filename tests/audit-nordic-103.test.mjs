import {registeredThermalPrior131} from "../scripts/norwegian-registered-pools.mjs";
import {nordnesAdoptedAutumnOffer} from "../scripts/norwegian-nordnes-owner-tariff131.mjs";
import {breivikRental130Links} from "../scripts/norwegian-breivikbotn-rental130.mjs";
import {migrateNordicSite} from "../scripts/nordic-site-moves.mjs";
import { isDeepStrictEqual } from "node:util";
import { createHash } from "node:crypto";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hiltonCurrentUrl,migrateHiltonSpaOperator } from "../scripts/iceland-hilton-transition.mjs";
import { applySvendborgLocation } from "../scripts/danish-reviewed-locations.mjs";
import {applyOdenseUniversityLocation} from "../scripts/odense-university-location.mjs";
import { applyJessheimLocation } from "../scripts/norwegian-reviewed-location.mjs";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import iceland from "../public/pilots/is/catalog.v1.json" with { type: "json" };
import norway from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyCopenhagenPoolFilters, copenhagenPoolFilterSource } from "../scripts/copenhagen-pool-filters.mjs";
import { applyMunicipalPoolFilters, municipalPoolFilterSource } from "../scripts/danish-municipal-pool-filters.mjs";
import { danishContactReviews } from "../scripts/danish-contact-reviews.mjs";
import { norwegianContactReviews } from "../scripts/norwegian-contact-reviews.mjs";
import { icelandContactReviews } from "../scripts/iceland-contact-reviews.mjs";
import { danishBoardReviews, retireDanishBoardClaim } from "../scripts/danish-diving-reviews.mjs";
import { danishVisitorReviews } from "../scripts/danish-visitor-reviews.mjs";
import { danishDestinationAmenities } from "../scripts/danish-destination-reviews.mjs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { icelandVisitorReviews } from "../scripts/iceland-visitor-reviews.mjs";
import { reviewSlot, ticketReviewSlots, weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { applyNordicPoolReview, nordicPoolReviews, recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { applyNordicTicketReview, nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { applyNordicVisitorReview, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { applyNordicContactReview } from "../scripts/nordic-reviewed-contacts.mjs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { phoneContacts } from "../src/phone.ts";

// End-of-year review fixture, after the day’s newly observed facts but before local midnight.
const scopedGym117Urls = {
  "no-kulturbadet-sandnessjoen.gym": "https://l2.no/prosjekt/sandnessjoen-bad-og-kulturhus",
  "no-boler-bad.gym": "https://www.ingenia.no/prosjekter/boler-bad",
  "no-kjenn-folkebad.gym": "https://www.hkark.no/prosjekter/offentlig/kjenn-folkebad",
  "no-fjellhamar.gym": "https://pob.no/alle-prosjekter/fjellhamar-skole-og-flerbrukshall/",
  "no-nannestad-svommehall.gym": "https://nordengen.no/referanser/nannestad-svommehall",
  "no-ulsteinbadet.gym": "https://www.lsa.no/prosjekter/offentlig/ulstein-arena",
  "no-toyenbadet.gym": "https://www.afgruppen.no/prosjekter/bygg/nye-toyenbadet/"
};
const after = "2026-12-31T22:00:00Z";
const before = "2026-12-01T12:00:00Z";
// The public catalogue requires a reservation for these day spas. Its
// December edition has a stricter entry condition than the historical seed.
function publicDaySpaAccess(section) {
  if (["dk-aire", "dk-lubker", "dk-rox"].includes(section.id)) section.reservationOnly = true;
}

for (const [seed, contacts] of [[denmark, danishContactReviews], [norway, norwegianContactReviews], [iceland, icelandContactReviews]]) {
  test(seed.market + " reviewed operator contacts reach the right section with their original evidence", () => {
    const candidate = structuredClone(seed);
    for (const [id, review] of Object.entries(contacts)) {
      const section = candidate.facilities.find(f => f.id === (review.facilityId ?? id))?.sections.find(s => s.id === id);
      assert.ok(section, id);
      delete section.contact;
      delete section.sources.contact;
      assert.equal(section.website, review.website ?? review.url, id);
      assert.equal(new URL(review.url).protocol, "https:");
      assert.ok(review.phone || review.email, id);
      if (review.phone) {
        const numbers = phoneContacts(review.phone, seed.market);
        assert.equal(numbers.length, 1, id);
        assert.match(numbers[0].number, /^\+(?:(?:45|47)\d{8}|354\d{7})$/u, id);
      }
      if (review.email) assert.match(review.email, /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/iu, id);
    }
    applyReviewedSections(candidate, seed, after);
    for (const [id, review] of Object.entries(contacts)) {
      const owner = candidate.facilities.find(f => f.id === (review.facilityId ?? id));
      const section = owner.sections.find(s => s.id === id);
      if (seed.market === "no" && ["no-kyrksaeterora-svommehall","no-skuret-sauna"].includes(id)) {
        assert.equal(section.contact, undefined, "later exact contact must not leak into December");
        const originalOwner = seed.facilities.find(f => f.id === owner.id);
        const originalSection = originalOwner.sections.find(s => s.id === id);
        assert.equal(applyNordicContactReview("no",owner,section,{facility:originalOwner,section:originalSection},"2027-01-02T05:30:00Z"),true);
      }
      for (const key of ["phone", "email"]) {
        if (!review[key]) continue;
        assert.equal(section.contact?.[key], review[key], id);
        assert.equal(section.contact?.[key + "Source"], review.url, id);
      }
    }
    validateMarketCatalogue(seed.market, candidate);
  });
}

test("Contact reviews keep existing fields, reject changed identities and never refresh their own date", () => {
  const id = "dk-aire";
  const review = danishContactReviews[id];
  const owner = denmark.facilities.find(f => f.id === id);
  const entry = { facility: owner, section: owner.sections[0] };
  const draft = structuredClone(owner);
  const section = draft.sections[0];
  const apply = (when = after) => applyNordicContactReview("dk", draft, section, entry, when);
  assert.equal(apply(before), false);
  for (const [target, key] of [[draft, "operator"], [draft, "id"], [section, "website"], [section, "address"], [section, "name"]]) {
    const original = target[key];
    target[key] = "other";
    assert.equal(apply(), false);
    target[key] = original;
  }
  section.contact = { phone: "12 34 56 78", phoneSource: "https://example.org/" };
  section.sources.contact = { url: section.contact.phoneSource, checkedAt: after };
  assert.equal(apply(), false);
  delete section.sources.contact;
  assert.equal(apply(), true);
  assert.equal(section.contact.phone, "12 34 56 78");
  assert.equal(section.contact.phoneSource, "https://example.org/");
  assert.equal(section.contact.email, "copenhagen@beaire.com");
  assert.deepEqual(section.sources.contact, { url: review.url, checkedAt: review.checkedAt });
  const result = structuredClone(draft);
  assert.equal(apply("2027-01-03T11:00:00Z"), false);
  assert.deepEqual(draft, result);
});

test("Different entrance and postal addresses must match the pinned Danish venue and stay unchanged", () => {
  const owner = denmark.facilities.find(f => f.id === "dk-grindsted-svoemmehal");
  const entry = { facility: owner, section: owner.sections[0] };
  const draft = structuredClone(owner);
  const section = draft.sections[0];
  const apply = () => applyNordicContactReview("dk", draft, section, entry, after);
  delete section.contact;
  delete section.sources.contact;
  section.address = "Tinghusgade 11A, 7200 Grindsted";
  section.location[0] += 0.00001;
  assert.equal(apply(), false);
  section.location = [...entry.section.location];
  assert.equal(apply(), true);
  assert.equal(section.address, "Tinghusgade 11A, 7200 Grindsted");
  assert.deepEqual(section.location, entry.section.location);
  assert.equal(section.contact.email, "kontakt@magion.dk");
});

for (const [seed, reviews] of [[denmark, danishVisitorReviews], [norway, norwegianVisitorReviews], [iceland, icelandVisitorReviews]]) {
  test(seed.market + " section-specific operator evidence only fills unknown answers", () => {
    const seen = new Set();
    for (const review of reviews) {
      // A late-evening observation cannot be applied at the older common test clock.
      const observed = new Date(Math.max(Date.parse(after), Date.parse(review.checkedAt))).toISOString();
      const owner = seed.facilities.find(f => f.id === (review.facilityId ?? review.sectionId));
      const entry = { facility: owner, section: owner.sections.find(s => s.id === review.sectionId) };
      const draft = structuredClone(owner);
      const section = draft.sections.find(s => s.id === review.sectionId);
      if (section.id === "dk-svendborg-svoemmeland" && review.destination?.[4] === "Ryttervej 70, 5700 Svendborg")
        assert.ok(applySvendborgLocation(draft,section,entry,observed));
      if (section.id === "dk-universitetet-svoemmehal" && review.danishScopedPhysical116ValidTo)
        assert.ok(applyOdenseUniversityLocation(draft,section,entry,observed));
      publicDaySpaAccess(section);
      if(section.id==="dk-snejbjerg-svoemmehal"&&review.danishSnejbjerg140ValidTo){
        // Archived federation record is not the current verified address.
        // Confirm the scope rejects it, then use actual collector identity.
        assert.equal(section.address,"Skolesvinget 3, Snejbjerg, 7400 Herning");
        const old=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,{url:review.url,checkedAt:review.checkedAt}),false);
        assert.deepEqual(section,old);
        section.address="Skolesvinget 1, 7400 Herning";
      }
      if(section.id==="no-jessheimbadet"&&review.publicGymValidTo){
        // The archived address predates the independently verified
        // location correction. Reject it, then use the exact established
        // runtime address for this current ordinary bath scope.
        assert.equal(section.address,"Aktivitetsveien 11, 2050 Jessheim");
        const old=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,{url:review.url,checkedAt:review.checkedAt}),false);
        assert.deepEqual(section,old);
        assert.ok(applyJessheimLocation(draft,section,entry,observed));
        assert.equal(section.address,"Kanalvegen 100, 2069 Jessheim");
      }
      if(review.nordnesGym131===true){
        const source={url:review.url,checkedAt:review.checkedAt};
        assert.equal(section.id,"no-nordnes-sjobad");
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,observed));
        section.amenities.gym={available:null};const before=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,source),true);
        before.amenities.gym={available:true,source,validTo:review.validTo,guidance:review.amenityGuidance.gym};
        assert.deepEqual(section,before);
        assert.equal(recordNordicVisitorFacts(section,review,source),false);
        continue;
      }
      if(review.norwegianBreivikRental130===true){
        const source={url:review.url,checkedAt:review.checkedAt},before=structuredClone(section);
        assert.equal(section.id,"no-breivikbotn-folkebad");
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,observed));
        assert.equal(recordNordicVisitorFacts(section,review,source),true);
        before.visit.notes.push(review.nota);before.visit.links.push(...breivikRental130Links);
        assert.deepEqual(section,before);
        assert.equal(recordNordicVisitorFacts(section,review,source),false);
        continue;
      }
      if(review.haraldslundAccess136===true){
        const source={url:review.url,checkedAt:review.checkedAt},before=structuredClone(section);
        assert.equal(section.id,"dk-haraldslund-vand-og-kulturhus");
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,observed));
        assert.equal(recordNordicVisitorFacts(section,review,source),true);
        before.visit.notes.push(review.note);before.visit.links.push(...review.visitLinks);
        assert.deepEqual(section,before);
        assert.equal(recordNordicVisitorFacts(section,review,source),false);
        continue;
      }
      if(review.sydthyYoga136===true){
        const source={url:review.url,checkedAt:review.checkedAt};
        assert.equal(section.id,"dk-sydthy");
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,review.from));
        section.amenities.classes={available:null};
        const before=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,observed),false);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,review.from),true);
        before.amenities.classes={available:true,source,validTo:review.validTo,guidance:review.amenityGuidance.classes};
        assert.deepEqual(section,before);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,review.from),false);
        continue;
      }
      if(review.breivikbotnProgramme132ValidTo){
        const source={url:review.url,checkedAt:review.checkedAt}, key=Object.keys(review.amenities)[0];
        assert.equal(section.id,"no-breivikbotn-folkebad");
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,review.from));
        section.amenities[key]={available:null};
        const before=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,observed),false);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,review.from),true);
        before.amenities[key]={available:true,source,validTo:review.breivikbotnProgramme132ValidTo,guidance:review.amenityGuidance[key]};
        assert.deepEqual(section,before);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,review.from),false);
        continue;
      }
      if(review.norwegianNewVenue130ValidTo){
        const source={url:review.url,checkedAt:review.checkedAt}, key=Object.keys(review.amenities)[0], at=review.from??observed;
        assert.ok(["no-breivikbotn-folkebad","no-kyrksaeterora-svommehall","no-skuret-sauna"].includes(section.id));
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,at));
        section.amenities[key]={available:null};
        const before=structuredClone(section);
        if(review.from)assert.equal(recordNordicVisitorFacts(section,review,source,false,observed),false);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,at),true);
        before.amenities[key]={available:true,source,validTo:review.norwegianNewVenue130ValidTo,guidance:review.amenityGuidance[key]};
        if(section.id==="no-breivikbotn-folkebad"&&!before.sources.poolMeasurements){
          before.pools=[{name:"Basseng",kind:"leisure",length:12.5,width:8.5},{name:"Boblebasseng",kind:"leisure"}];
          before.sources.poolMeasurements=source;
        }
        assert.deepEqual(section,before);
        assert.equal(recordNordicVisitorFacts(section,review,source,false,at),false);
        continue;
      }
      if(review.norwegianNewVenue129ValidTo){
        const source={url:review.url,checkedAt:review.checkedAt}, key=Object.keys(review.amenities)[0];
        assert.ok(["no-sandviken-sjobad","no-halsa-svommehall"].includes(section.id));
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,observed));
        section.amenities[key]={available:null};
        const before=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,source),true);
        before.amenities[key]={available:!review.absent.includes(key),source,validTo:"2027-06-30",guidance:review.amenityGuidance[key]};
        if(section.id==="no-halsa-svommehall"&&before.pools[0].width===undefined&&before.sources.poolMeasurements?.url==="https://www.heimsvommeklubb.no/omklubben"){
          before.pools[0].width=8;before.sources.poolMeasurements=source;
        }
        assert.deepEqual(section,before);
        assert.equal(recordNordicVisitorFacts(section,review,source),false);
        continue;
      }
      if(review.norwegianScoped118){
        assert.equal(seed.market,"no");assert.equal(section.id,"no-kippermoen-idrettssenter");
        assert.equal(section.website,"https://www.fritidivefsn.no/aktivitet/svommehall/");
        const old=structuredClone(section),receipt={url:review.url,checkedAt:review.checkedAt};
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);assert.deepEqual(section,old);
        assert.ok(migrateNordicSite(seed.market,draft,section,entry,observed));
        assert.equal(section.website,"https://kippermoen.no/");
        assert.ok(isNordicReviewDestination(seed.market,draft,section,entry,review,observed));
        assert.ok(nordicReviewedArticles(seed.market,draft,observed,true).some(p=>p.rules.includes(review)));
        const prior=structuredClone(section);assert.ok(recordNordicVisitorFacts(section,review,receipt));
        prior.amenities.gym={available:false,source:receipt,validTo:"2027-06-30",guidance:review.amenityGuidance.gym};
        assert.deepEqual(section,prior);assert.equal(recordNordicVisitorFacts(section,review,receipt),false);
        section.amenities.gym={available:true,source:{url:"https://example.test/independent-gym",checkedAt:observed}};
        const independent=structuredClone(section);assert.equal(recordNordicVisitorFacts(section,review,receipt),false);assert.deepEqual(section,independent);
        continue;
      }
      assert.equal(section.website, review.website ?? review.url);
      assert.equal(new URL(review.url).protocol, "https:");
      const apply = when => applyNordicVisitorReview(seed.market, draft, section, entry, when);
      // These two independently verified operational notices preserve the
      // exact previous visitor note or ongoing closure instead of filling
      // an artificially emptied visitor note.
      if(review.stordTowerNotice===true){
        assert.equal(seed.market,"no");assert.equal(section.id,"no-stord-svommehall");
        assert.ok(review.visitProof.trim());
        const source={url:review.url,checkedAt:review.checkedAt},early=new Date(Date.parse(review.checkedAt)-1).toISOString();
        assert.deepEqual(section.pools,[]);
        const incomplete=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,source),false);assert.deepEqual(section,incomplete);
        apply(early);
        const original=structuredClone(section);
        assert.deepEqual(original.pools.map(p=>[p.name,p.length,p.temperature]),[["25 m basseng",25,[28,28]],["Barnebasseng",undefined,[32,32]]]);
        assert.deepEqual(original.visit.notes,["Ein symjedyktig vaksen over 18 år kan ha med seg høgst tre born under 10 år."]);
        assert.equal(original.sources.visit.url,review.url);
        assert.equal(apply(early),false);assert.deepEqual(section,original);
        assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,review,early),false);
        assert.ok(!nordicReviewedArticles(seed.market,draft,early,true).some(p=>p.rules.includes(review)));
        section.website="https://example.org/";
        assert.equal(apply(observed),false);
        section.website=original.website;
        assert.equal(apply(observed),true);
        original.visit.notes.push(review.note);
        assert.deepEqual(section,original);
        assert.equal(apply(observed),false);assert.deepEqual(section,original);
        continue;
      }
      if(review.adoOperationalNotice===true||review.frognerClosureProject===true){
        assert.equal(seed.market,"no");
        assert.ok(review.visitProof.trim());
        const early=new Date(Date.parse(review.checkedAt)-1).toISOString();
        // Bring independently verified older pool facts to their original
        // state before exercising the new operation-specific clock gate.
        apply(early);
        const original=structuredClone(section);
        assert.equal(apply(early),false);assert.deepEqual(section,original);
        assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,review,early),false);
        assert.ok(!nordicReviewedArticles(seed.market,draft,early,true).some(p=>p.rules.includes(review)));
        section.website="https://example.org/";
        assert.equal(apply(observed),false);
        section.website=original.website;
        assert.equal(apply(observed),true);
        if(review.adoOperationalNotice){
          assert.equal(section.id,"no-ado-arena");
          assert.deepEqual(original.visit.notes,["Sjekk banetider og avvik for det enkelte bassenget."]);
          assert.equal(original.sources.visit,undefined);
          original.visit.notes.push(review.note);
          original.visit.links.push({title:review.visitLinkTitle,url:review.url});
        }else{
          assert.equal(section.id,"no-frognerbadet");
          assert.equal(original.closure.from,"2026-12-07");assert.equal(original.closure.ongoing,true);
          assert.deepEqual(original.sources.status,{url:review.url,checkedAt:"2026-12-07T16:31:03.525Z"});
          original.closure.text=review.note;
          original.sources.status={url:review.url,checkedAt:review.checkedAt};
        }
        assert.deepEqual(section,original);
        assert.equal(apply(observed),false);assert.deepEqual(section,original);
        continue;
      }
      if(review.senjahopenRepairNotice===true){
        // A dated repair plan appends only visitor guidance, not a current
        // closure or replacement of the prior independent visit receipt.
        assert.equal(seed.market,"no");assert.equal(section.id,"no-senjahopen-svommehall");
        assert.ok(review.visitProof.trim());
        const early=new Date(Date.parse(review.checkedAt)-1).toISOString();
        apply(early);
        const original=structuredClone(section);
        assert.equal(original.closure,undefined);
        assert.equal(original.pools.length,1);assert.equal(original.pools[0].length,12.5);
        assert.ok(original.visit.links.some(l=>l.url===review.website));
        assert.equal(apply(early),false);assert.deepEqual(section,original);
        assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,review,early),false);
        assert.ok(!nordicReviewedArticles(seed.market,draft,early,true).some(p=>p.rules.includes(review)));
        section.website="https://example.test/other";
        assert.equal(apply(observed),false);
        section.website=original.website;
        assert.equal(apply(observed),true);
        original.visit.notes.push(review.note);
        original.visit.links.push({title:review.visitLinkTitle,url:review.url});
        assert.deepEqual(section,original);
        assert.equal(apply(observed),false);assert.deepEqual(section,original);
        continue;
      }
      if(review.norwegianCafeScope125===true){
        // Three separately scoped current bars/restaurants are exact
        // source-owned corrections, not new amenities or whole-site absence.
        assert.equal(seed.market,"no");
        assert.ok(["no-roros-hotell-badeanlegg","no-norefjell-boseter-bad-trening","no-norefjell-velvaere-spa"].includes(section.id));
        const prior=review.withdraw.cafe,receipt={url:review.url,checkedAt:review.checkedAt};
        assert.equal(prior.url,review.url);
        const tooEarly=new Date(Date.parse(review.checkedAt)-1).toISOString();
        assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,review,tooEarly),false);
        section.amenities.cafe={available:true,source:{url:prior.url,checkedAt:prior.checkedAt},...(prior.guidance?{guidance:prior.guidance}:{})};
        const original=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,{url:review.url,checkedAt:tooEarly}),false);
        assert.deepEqual(section,original);
        section.website="https://example.test/other";
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);
        section.website=original.website;
        assert.ok(recordNordicVisitorFacts(section,review,receipt));
        original.amenities.cafe={available:null};
        if(!original.visit.notes.includes(review.note))original.visit.notes.push(review.note);
        if(!original.visit.links.some(x=>x.url===review.visitLinkUrl))original.visit.links.push({url:review.visitLinkUrl,title:review.visitLinkTitle});
        assert.deepEqual(section,original);
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);
        section.amenities.cafe={available:true,source:{url:"https://example.test/independent-cafe",checkedAt:observed}};
        const independent=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);assert.deepEqual(section,independent);
        continue;
      }
      if(review.fyriCafeScope123===true){
        // Own restaurant-package receipt only; preserve independent facts and
        // separate food guidance instead of treating it as a new café.
        assert.equal(seed.market,"no");assert.equal(section.id,"no-fyri-pool-club");
        assert.equal(review.withdraw.cafe.url,review.url);
        assert.equal(review.withdraw.cafe.proof,"Breakfast & Pool Club Ease into the day with a mountain-view breakfast at Restaurant Liv");
        const receipt={url:review.url,checkedAt:review.checkedAt};
        const tooEarly=new Date(Date.parse(review.checkedAt)-1).toISOString();
        assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,review,tooEarly),false);
        section.amenities.cafe={available:true,source:{url:review.url,checkedAt:review.withdraw.cafe.checkedAt}};
        const original=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,{url:review.url,checkedAt:tooEarly}),false);
        assert.deepEqual(section,original);
        section.website="https://example.test/other";
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);
        section.website=original.website;
        assert.ok(recordNordicVisitorFacts(section,review,receipt));
        original.amenities.cafe={available:null};
        if(!original.visit.notes.includes(review.note))original.visit.notes.push(review.note);
        if(!original.visit.links.some(x=>x.url===review.visitLinkUrl))original.visit.links.push({url:review.visitLinkUrl,title:review.visitLinkTitle});
        assert.deepEqual(section,original);
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);
        section.amenities.cafe={available:true,source:{url:"https://example.test/independent-cafe",checkedAt:observed}};
        const independent=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);assert.deepEqual(section,independent);
        continue;
      }
      if(review.romskogCafeScope121===true){
        // A restaurant-only false positive is an exact owned-value correction,
        // not an ordinary new visitor-note proof. Keep historical and independent
        // evidence rather than artificially clearing the section.
        assert.equal(seed.market,"no");assert.equal(section.id,"no-romskog-spa");
        assert.equal(review.withdraw.cafe.url,review.url);
        assert.equal(review.withdraw.cafe.checkedAt,review.checkedAt);
        assert.equal(review.withdraw.cafe.proof,"Lunsj kl 12–16 À la carte / Middag kl 18:00–21:00");
        const receipt={url:review.url,checkedAt:review.checkedAt};
        const tooEarly=new Date(Date.parse(review.checkedAt)-1).toISOString();
        assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,review,tooEarly),false);
        section.amenities.cafe={available:true,source:receipt};
        const original=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,{url:review.url,checkedAt:tooEarly}),false);
        assert.deepEqual(section,original);
        section.website="https://example.test/other";
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);
        section.website=original.website;
        assert.ok(recordNordicVisitorFacts(section,review,receipt));
        original.amenities.cafe={available:null};
        if(!original.visit.notes.includes(review.note))original.visit.notes.push(review.note);
        if(!original.visit.links.some(x=>x.url===review.url&&x.title===review.visitLinkTitle))original.visit.links.push({url:review.url,title:review.visitLinkTitle});
        assert.deepEqual(section,original);
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);
        section.amenities.cafe={available:true,source:{url:"https://example.test/independent-cafe",checkedAt:observed}};
        const independent=structuredClone(section);
        assert.equal(recordNordicVisitorFacts(section,review,receipt),false);assert.deepEqual(section,independent);
        continue;
      }
      if (review.note) {
        section.visit = { ...section.visit, notes: [] };
        delete section.sources.visit;
      }
      const linkOnly = review.visitLinkTitle && !review.note && !Object.keys(review.amenities ?? {}).length;
      if (linkOnly) section.visit.links = section.visit.links.filter(link => link.url !== review.url);
      const links = structuredClone(section.visit?.links);
      for (const key of Object.keys(review.amenities ?? {})) section.amenities[key] = { available: null };
      assert.equal(apply(before), false);
      if (Date.parse(review.checkedAt) > Date.parse(after)) {
        const early = new Date(Date.parse(review.checkedAt)-1).toISOString();
        assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,review,early),false);
        if (review.digest) assert.ok(!nordicReviewedArticles(seed.market,draft,early,true)
          .some(page=>page.rules.includes(review)));
      }
      section.website = "https://example.org/";
      assert.equal(apply(observed), false);
      section.website = entry.section.website;
      assert.equal(apply(observed), true, section.id);
      if (linkOnly) {
        const linkedReviews = seed.market === "dk" ? [...reviews, ...danishDestinationAmenities] : reviews;
        const extra = linkedReviews.filter(other => other.sectionId === review.sectionId && other.visitLinkTitle &&
          Date.parse(other.checkedAt) <= Date.parse(observed) && !links.some(link => link.url === other.url)).filter((other, index, list) => list.findIndex(first => first.url === other.url) === index).map(other => ({ title: other.visitLinkTitle, url: other.url }));
        assert.deepEqual(section.visit.links, [...links, ...extra]);
      }
      if (review.note) {
        assert.ok(review.visitProof.trim());
        if (section.id === "no-vannkanten-badeland") {
          const supplement = reviews.find(other => other.sectionId === section.id &&
            other.url === "https://www.sats.no/treningssenter/bergen/vestkanten")?.supplementalVisit;
          assert.deepEqual(supplement.prior, {url: review.url, checkedAt: review.checkedAt});
          assert.deepEqual(supplement.priorNotes, [review.note]);
          assert.deepEqual(section.visit.notes, [review.note, supplement.note]);
        } else if (section.id === "no-finnoy-svommebasseng") {
          const supplement = reviews.find(other => other.sectionId === section.id &&
            other.url === section.website && other.supplementalVisit)?.supplementalVisit;
          assert.deepEqual(supplement.prior, {url: review.url, checkedAt: review.checkedAt});
          assert.deepEqual(supplement.priorNotes, [review.note]);
          assert.deepEqual(section.visit.notes, [review.note, supplement.note]);
        } else assert.deepEqual(section.visit.notes, [review.note]);
        const linkedReviews = seed.market === "dk" ? [...reviews, ...danishDestinationAmenities] : reviews;
        const extra = linkedReviews.filter(other => other.sectionId === review.sectionId && other.visitLinkTitle &&
          Date.parse(other.checkedAt) <= Date.parse(observed) && !links.some(link => link.url === other.url)).filter((other, index, list) => list.findIndex(first => first.url === other.url) === index).map(other => ({ title: other.visitLinkTitle, url: other.url }));
        assert.deepEqual(section.visit.links, extra.length ? [...links, ...extra] : links);
        assert.deepEqual(section.sources.visit, { url: review.url, checkedAt: review.checkedAt });
        section.visit.notes = ["Independent visitor note."];
      }
      for (const [key, proof] of Object.entries(review.amenities ?? {})) {
        const name = section.id + "." + key;
        assert.ok(proof.trim(), name);
        assert.equal(seen.has(name), false, name);
        seen.add(name);
        if (review.physicalReviewValidTo !== undefined) {
          if(name==="no-elnesvagen-svommehall.sauna"){
            assert.equal(review.url,"https://hustadvika.kommune.no/tjenester/kultur-og-fritid/tur-og-friluftsliv/aktiv-pa-dagtid/");
            assert.equal(review.physicalReviewValidTo,"2027-03-19");
            assert.equal(review.until,"2027-03-19T23:00:00Z");
          }else if(name==="no-lier-svommehall.sauna"){
            assert.equal(review.url,"https://www.naturist.no/event/naturistbading-i-lier/2027-04-10/");
            assert.equal(review.physicalReviewValidTo,"2027-04-10");
            assert.equal(review.until,"2027-04-10T22:00:00Z");
          }else if(name==="dk-tinglev-svoemmehal.sauna"){
            assert.equal(review.url,"https://aktivaabenraa.dk/svoemmehaller/tinglev-svoemmehal/bevaegelse-i-vand-i-tinglev-svoemmehal");
            assert.equal(review.physicalReviewValidTo,"2027-02-28");
            assert.equal(review.until,"2027-02-28T23:00:00Z");
          }else if(name==="dk-engholm-svoemmehal.sauna"){
            assert.equal(review.url,"https://dn-nordsjaelland.dk/kalender/noegensvoemning-i-engholm-badet-2026-2027/2027-01-17/");
            assert.equal(review.physicalReviewValidTo,"2027-01-17");
            assert.equal(review.until,"2027-01-17T23:00:00Z");
          }else if(name==="dk-islands-brygge.sauna"){
            assert.equal(review.url,"https://www.vinterbadbryggen.com/gaester-og-private-arrangement");
            assert.equal(review.physicalReviewValidTo,"2027-03-31");
            assert.equal(review.until,"2027-03-31T22:00:00Z");
          }else if(name==="dk-svoemmecenter-nordvest.accessible"){
            assert.equal(review.nordvestAccess,true);
            assert.ok(review.url.startsWith("https://cdn.moliri.dk/image/moliri-public/silkeborgkommune/"));
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(["dk-egelund-svoemmehal.sauna","dk-naeshoejskolens-svoemmehal.sauna","dk-tilst-skole-svoemmehal.sauna"].includes(name)){
            assert.equal(review.aarhusBookingSauna,true);
            assert.equal(review.url,"https://aarhus.dk/media/mouphfcp/booking-af-kommunale-svoemmefaciliteter-i-aarhus.pdf");
            assert.equal(review.pdfPage,name==="dk-tilst-skole-svoemmehal.sauna"?3:2);
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(["dk-nibe-svoemmebad.sauna","dk-vadum-svoemmehal.sauna"].includes(name)){
            assert.equal(review.aalborgPublicSauna,true);
            assert.equal(review.url,"https://apps.aalborgkommune.dk/aakReferater/Pdf.aspx?pdfid=24712&pdfnavn=2024-04-10+15.00.pdf&type=moede");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-braendesgaardshaven.relaxArea"){
            assert.equal(review.braendesgaardRest,true);
            assert.equal(review.url,"https://www.braendesgaardshaven.com/cdn/shop/t/54/assets/w-terrasse.webp?v=17868247707072488151796028376&width=900&quality=70");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-koege-svoemmeland.relaxArea"){
            assert.equal(review.koegeRest,true);
            assert.equal(review.url,"https://files.guidedanmark.org/files/473/199927_Svmmeland---Panorama.jpg");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-hilleroed-svoemmehal.divingTower"){
            assert.equal(review.hillerodTower,true);
            assert.equal(review.url,"https://files.guidedanmark.org/files/408/207838_Hilsvom5.jpg");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-lyseng-svoemmebad.divingTower"){
            assert.equal(review.lysengTower,true);
            assert.equal(review.url,"https://files.guidedanmark.org/files/484/161555_Lyseng-Svmmebad-3-Aarhus-Kommunes-Idrtcentre.jpg");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-nyborg-svoemme-og-badeland.relaxArea"){
            assert.equal(review.nyborgRest,true);
            assert.equal(review.url,"https://ni-f.dk/wp-content/uploads/2025/04/Badeland-2-1024x768.jpg");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-vestbad-friluftsbad.divingTower"){
            assert.equal(review.vestbadTower,true);
            assert.equal(review.url,"https://cdn.rk.dk/roedovrekommune/Media/639177281981005259/vestbad.jpg?width=480");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(["dk-jelling-friluftsbad.sauna","dk-jelling-friluftsbad.divingTower"].includes(name)){
            assert.equal(review.jellingGallery,true);
            assert.ok(review.url.startsWith("https://www.vejle.dk/media/"));
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(["dk-give-friluftsbad.sauna","dk-give-friluftsbad.relaxArea"].includes(name)){
            assert.equal(review.giveGallery,true);
            assert.ok(review.url.startsWith("https://www.vejle.dk/media/"));
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-bogense-soebad.relaxArea"){
            assert.equal(review.url,"https://www.visitdenmark.dk/danmark/explore/bogense-soebad-gdk942904");
            assert.equal(review.physicalReviewValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="dk-blovstroed-svoemmehal.sauna"){
            assert.equal(review.url,"https://lofkurser.dk/kurser/motion-sundhed/bevaegelse-i-vand/gyldenspjaet-vandgymnastik-blovstrod-id-54952/");
            assert.equal(review.physicalReviewValidTo,"2027-05-28");
            assert.equal(review.until,"2027-05-28T22:00:00Z");
          }else{
            assert.equal(name,"no-smia-svommehall.sauna");
            assert.equal(review.url,"https://leksvikil.no/svomming/folkebad-hostvinter-2025");
            assert.equal(review.physicalReviewValidTo,"2027-03-31");
            assert.equal(review.until,"2027-03-31T22:00:00Z");
          }
        }
        if(review.danishScopedPhysical111ValidTo!==undefined){
          assert.ok(["dk-kai-vandkulturhuset-papiroeen.hotTub","dk-kai-vandkulturhuset-papiroeen.divingTower","dk-kai-vandkulturhuset-papiroeen-varmtvand.divingTower","dk-kai-vandkulturhuset-papiroeen-wellness.divingTower","dk-oerestad-svoemmehal.hotTub","dk-stevnsbadet.hotTub","dk-stevnsbadet.divingTower","dk-tingbjerg.hotTub","dk-tingbjerg.divingTower","dk-emdrup-bad.hotTub","dk-frankrigsgade.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical111ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.danishScopedPhysical112ValidTo!==undefined){
          assert.ok(["dk-fisketorvet.hotTub","dk-islands-brygge.hotTub","dk-sluseholmen.hotTub","dk-kastrup-sobad.hotTub","dk-fisketorvet.gym","dk-islands-brygge.gym","dk-sluseholmen.gym","dk-kastrup-sobad.gym","dk-odense-havnebad.hotTub","dk-odense-havnebad.gym"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical112ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.danishScopedPhysical113ValidTo!==undefined){
          assert.ok(["dk-valhal-havbad.hotTub","dk-valhal-havbad.gym","dk-ugerloese-friluftsbad.hotTub","dk-bogense-soebad.hotTub","dk-jelling-friluftsbad.hotTub","dk-ruds-vedby-friluftsbad.hotTub","dk-ganloese-friluftsbad.hotTub","dk-fladsaa-svoemmehal.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical113ValidTo,["dk-ugerloese-friluftsbad","dk-jelling-friluftsbad","dk-ganloese-friluftsbad"].includes(section.id)?"2027-05-31":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical113ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical114ValidTo!==undefined){
          assert.ok(["dk-haarby-svoemmehal.hotTub","dk-tinglev-svoemmehal.hotTub","dk-bavnehoej.hotTub","dk-roedekro-svoemmehal.hotTub","dk-oelgod-svoemmehal.hotTub","dk-dgi-huset-aabybro.hotTub","dk-roskildebadet.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical114ValidTo,section.id==="dk-bavnehoej"?"2027-05-31":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical114ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical115ValidTo!==undefined){
          assert.ok(["dk-struer-svoemmehal.hotTub","dk-durup-svoemmehal.hotTub","dk-forum-faaborg-svoemmehal.hotTub","dk-svoemmecenter-nordfalster.hotTub","dk-taastrup-svoemmehal.hotTub","dk-herfoelge-svoemmehal.hotTub","dk-aarhus-svoemmestadion.hotTub","dk-gellerupbadet.hotTub","dk-lyseng-svoemmebad.hotTub","dk-dronning-ingrid-hallerne.hotTub","dk-hilleroedgade.hotTub","dk-valby.hotTub","dk-bellahoej-svoemmestadion.hotTub","dk-oebro-hallen.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical115ValidTo,section.id==="dk-herfoelge-svoemmehal"?"2027-05-31":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical115ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical119ValidTo!==undefined){
          assert.ok(["dk-djurs.accessible","dk-djurs.hotTub","dk-herlufmagle-friluftsbad.hotTub"].includes(name));
          assert.equal(review.absent.includes(key),key==="hotTub");
          assert.equal(review.danishScopedPhysical119ValidTo,"2027-05-31");
          assert.equal(review.until,"2027-05-31T22:00:00Z");
        }
        if(review.danishScopedPhysical126ValidTo!==undefined){
          assert.ok(["dk-haderslev-svoemmehal.sauna","dk-haderslev-svoemmehal.hotTub","dk-haderslev-svoemmehal.divingTower","dk-nakskov-svoemmecenter.hotTub"].includes(name));
          assert.equal(review.absent.includes(key),key!=="sauna");
          assert.equal(review.danishScopedPhysical126ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.oebroKurbadGym132===true){
          assert.equal(name,"dk-oebro-hallen-kurbad.gym");
          assert.ok(review.absent.includes(key));
          assert.equal(review.validTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.erritsoePool135===true){
          assert.equal(name,"dk-erritsoe-idraetscenter.hotTub");
          assert.ok(review.absent.includes(key));
          assert.equal(review.validTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.faxePool135===true){
          assert.equal(name,"dk-faxe-svoemmehal.hotTub");
          assert.ok(review.absent.includes(key));
          assert.equal(review.validTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.baerumDiving134===true){
          assert.equal(name,"no-baerum-idrettspark-svommehall.divingTower");
          assert.ok(review.absent.includes(key));
          assert.equal(review.validTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.randabergPool133===true){
          assert.equal(name,"no-randaberghallen.hotTub");
          assert.ok(review.absent.includes(key));
          assert.equal(review.validTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.klosterbakkenTower133===true){
          assert.equal(name,"dk-klosterbakken-svoemmehal.divingTower");
          assert.ok(review.absent.includes(key));
          assert.equal(review.validTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.brolokkeGym132===true){
          assert.equal(name,"dk-brolokke.gym");
          assert.ok(review.absent.includes(key));
          assert.equal(review.validTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.danishScopedPhysical129ValidTo!==undefined){
          assert.equal(name,"dk-bagsvaerd-svoemmehal.hotTub");
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical129ValidTo,"2027-04-30");
          assert.equal(review.until,"2027-04-30T22:00:00Z");
        }
        if(review.danishScopedPhysical128ValidTo!==undefined){
          assert.ok(["dk-grindsted-svoemmehal.hotTub","dk-frederikssund-svoemmehal.cafe","dk-kastrup-sobad.sauna","dk-sydthy-svoemmebad.gym"].includes(name));
          assert.equal(review.absent.includes(key),true);
          const validTo=section.id==="dk-grindsted-svoemmehal"?"2027-04-30":"2027-06-30";
          assert.equal(review.danishScopedPhysical128ValidTo,validTo);
          assert.equal(review.until,validTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical127ValidTo!==undefined){
          assert.ok(["dk-gammelbro-camping-badeland.divingTower","dk-haderslev-svoemmehal.cafe","dk-haderslev-svoemmehal.relaxArea","dk-ebeltoft-svoemmehal.hotTub","dk-hornslet-svoemmehal.hotTub"].includes(name));
          assert.equal(review.absent.includes(key),true);
          const validTo=review.sectionId==="dk-hornslet-svoemmehal"?"2027-04-30":review.sectionId==="dk-gammelbro-camping-badeland"?"2027-05-31":"2027-06-30";
          assert.equal(review.danishScopedPhysical127ValidTo,validTo);
          assert.equal(review.until,validTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical125ValidTo!==undefined){
          assert.ok(["dk-jyderup-svoemmehal.hotTub","dk-jyderup-svoemmehal.gym","dk-moens-svoemmehal.hotTub","dk-vig-svoemmehal.hotTub","dk-asnaes-svoemmehal.hotTub","dk-dgi-huset-vordingborg.accessible"].includes(name));
          assert.equal(review.absent.includes(key),name!=="dk-dgi-huset-vordingborg.accessible");
          assert.equal(review.danishScopedPhysical125ValidTo,section.id==="dk-moens-svoemmehal"?"2027-05-31":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical125ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical124ValidTo!==undefined){
          assert.ok(["dk-bagsvaerd-svoemmehal.gym","dk-stevnsbadet.gym","dk-dragoer-svoemmehal.gym","dk-emdrup-bad.gym","dk-hilleroedgade.gym","dk-kastrup-sobad.cafe","dk-odense-havnebad.cafe","dk-sluseholmen.cafe"].includes(name));
          assert.equal(review.absent.includes(key),name!=="dk-bagsvaerd-svoemmehal.gym");
          assert.equal(review.danishScopedPhysical124ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.danishScopedPhysical123ValidTo!==undefined){
          assert.ok(["dk-vandhuset-hjoerring.gym","dk-flintholm-svoemmehal.divingTower","dk-flintholm-svoemmehal-kurbad.divingTower","dk-sydthy.gym","dk-kurbad-limfjorden.gym","dk-laeso.gym","dk-give-friluftsbad.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical123ValidTo,["dk-laeso","dk-give-friluftsbad"].includes(section.id)?"2027-05-31":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical123ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical122ValidTo!==undefined){
          assert.ok(["dk-spjald-fritidscenter.hotTub","dk-spjald-fritidscenter.divingTower","dk-blovstroed-svoemmehal.hotTub","dk-engholm-svoemmehal.hotTub","dk-snedsted-hallen.hotTub","dk-braedstrup-svoemmehal.hotTub","dk-gudskov-svoemmehal-fyzfit.hotTub","dk-gudskov-svoemmehal-fyzfit.relaxArea","dk-arndal-spa.hotTub","dk-arndal-spa.divingTower"].includes(name));
          assert.equal(review.absent.includes(key),key!=="relaxArea"&&name!=="dk-arndal-spa.hotTub");
          assert.equal(review.danishScopedPhysical122ValidTo,section.id==="dk-engholm-svoemmehal"?"2027-04-30":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical122ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical121ValidTo!==undefined){
          assert.ok(["dk-manon.hotTub","dk-la-banchina.hotTub","dk-skagen-kultur-og-fritidscenter.hotTub","dk-vejlefjord.hotTub","dk-nimat-spa.divingTower"].includes(name));
          assert.equal(review.absent.includes(key),section.id!=="dk-vejlefjord");
          assert.equal(review.danishScopedPhysical121ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.danishScopedPhysical120ValidTo!==undefined){
          assert.equal(name,"dk-amazing-space-angleterre.hotTub");
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical120ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.danishScopedPhysical118ValidTo!==undefined){
          assert.ok(["dk-hinnerupbadet.hotTub","dk-alhede-hallernes-svoemmehal.hotTub","dk-skals-idraetscenter.hotTub","dk-vestamager-svoemmehal.hotTub","dk-greve-svoemmehal.hotTub","dk-kastrup-svoemmehal.hotTub","dk-egtved-svoemmehal.hotTub","dk-dgi-huset-vordingborg.hotTub","dk-ulfborg-svoemmehal.hotTub","dk-vestbad-friluftsbad.hotTub","dk-maglegaardsbadet.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical118ValidTo,section.id==="dk-greve-svoemmehal"?"2027-04-30":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical118ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical117ValidTo!==undefined){
          assert.ok(["dk-spektrum-odder-svoemmehal.hotTub","dk-flintholm-svoemmehal.hotTub","dk-frederikssund-svoemmehal.hotTub","dk-ringsted-svoemmeland.hotTub","dk-tilst-skole-svoemmehal.hotTub","dk-dragoer-svoemmehal.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical117ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.danishScopedPhysical116ValidTo!==undefined){
          assert.ok(["dk-bellahoej.hotTub","dk-gladsaxe-svoemmehal.hotTub","dk-kildeskovshallen.hotTub","dk-bolbro-svoemmehal.hotTub","dk-hoejme-svoemmehal.hotTub","dk-universitetet-svoemmehal.hotTub","dk-hilleroed-svoemmehal.hotTub"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical116ValidTo,section.id==="dk-bellahoej"?"2027-05-31":["dk-kildeskovshallen","dk-hilleroed-svoemmehal"].includes(section.id)?"2027-04-30":"2027-06-30");
          assert.equal(review.until,review.danishScopedPhysical116ValidTo+"T22:00:00Z");
        }
        if(review.danishScopedPhysical110ValidTo!==undefined){
          assert.ok(["dk-lem-svoemmebad.hotTub","dk-lem-svoemmebad.divingTower","dk-hvidovre-friluftsbad.gym","dk-vandhalla.hotTub","dk-vandhalla.divingTower"].includes(name));
          assert.ok(review.absent.includes(key));
          assert.equal(review.danishScopedPhysical110ValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if(review.sofiebadetScopeValidTo!==undefined){
          assert.ok(["dk-sofiebadet.gym","dk-sofiebadet.divingTower"].includes(name));
          assert.deepEqual(review.absent,["gym","divingTower"]);
          assert.equal(review.sofiebadetScopeValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
        }
        if (review.publicGymValidTo !== undefined) {
          assert.deepEqual(review.absent,["gym"]);
          if(name==="dk-naestved-svoemmehal.gym"){
            assert.equal(review.url,"https://www.naestved.dk/media/jsta143h/bilag-5-tegningsmateriale_forpagter_nksvoem.pdf");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
            assert.equal(review.pdfPage,1);
          }else if(name==="no-bybadet.gym"){
            assert.equal(review.url,"https://bybadet.no/om-bybadet");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-naeroysund-arena-svommehall.gym"){
            assert.equal(review.url,"https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/idrettshaller/naroysund-arena/");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-kongsbadet.gym"){
            assert.equal(review.url,"https://www.kongsvinger.kommune.no/kultur-idrett-fritid/kongsbadet-svommehall/");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-oppdal-kulturhus-badeanlegg.gym"){
            assert.equal(review.url,"https://oppdalkulturhus.no/utleie");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-vossabadet.gym"||name==="no-fron-badeland.gym"){
            assert.equal(review.url,name==="no-vossabadet.gym"?"https://vossabadet.no/aktivitetar/":"https://fronbadeland.no/om-oss/");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-kvinabadet.gym"){
            assert.equal(review.url,"https://kvinabadet.no/informasjon/innhold-i-badet/");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-norefjell-velvaere-spa.gym"){
            assert.equal(review.url,"https://www.norefjellskiogspa.no/aktiviteter/badogtrening/");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
            assert.equal(review.destination.at(-1),true);
          }else if(name==="no-ortun.gym"){
            assert.equal(review.url,"https://www.ulveseth.no/prosjekter/ortun-badeanlegg/");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-meretes-garden-badehus.gym"){
            assert.equal(review.url,"https://meretesgarden.no/om/");
            assert.equal(review.destination.at(-1),true);
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(name==="no-jessheimbadet.gym"||name==="no-lustrabadet.gym"){
            assert.equal(review.url,name==="no-jessheimbadet.gym"?"https://vindveggen.no/prosjekter/jessheimbadet":"https://www.lustrabadet.no/fasilitetar");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else if(Object.hasOwn(scopedGym117Urls,name)){
            assert.equal(review.url,scopedGym117Urls[name]);
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
            assert.equal(review.destination.at(-1),name==="no-kjenn-folkebad.gym");
          }else if(name==="no-tropicana-badeland.gym"){
            assert.equal(review.url,"https://pers.no/aktiviteter/");
            assert.equal(review.publicGymValidTo,"2027-06-30");
            assert.equal(review.until,"2027-06-30T22:00:00Z");
          }else{
            assert.equal(name,"no-baerum-idrettspark-svommehall.gym");
            assert.equal(review.publicGymValidTo,"2027-03-31");
            assert.equal(review.until,"2027-03-31T22:00:00Z");
          }
        }
        if (review.norwegianStandaloneSaunaValidTo !== undefined) {
          assert.ok(["no-fryserie-badehus","no-kjole-haet","no-oppkok-villsaugarden","no-oppkok-molde-fjordhotell","no-oppkok-valldal","no-oppkok-sagafjord","no-oppkok-kviltorp-camping","no-oppkok-geiranger","no-oppkok-andalsnes","no-oppkok-nausta","no-oppkok-lubbenes","no-oppkok-elnesvagen","no-bud-sauna","no-oppkok-drammen"].includes(review.sectionId));
          assert.ok(["hotTub","gym"].includes(key));
          assert.equal(review.norwegianStandaloneSaunaValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
          assert.equal(review.destination.at(-1),true);
        }
        if (review.norwegianOrdinaryPoolValidTo !== undefined) {
          assert.ok(["no-solabadet.hotTub","no-narvik-svommehall.hotTub","no-hap-i-havet.hotTub","no-hardangerbadet.hotTub","no-holmen-svommehall.hotTub","no-tysvaertunet-badeanlegg.hotTub","no-nesodden-folkebad.hotTub","no-baerum-idrettspark-svommehall.hotTub","no-holmlia-bad.hotTub","no-bomlo-symjehall.hotTub","no-skjak-svommehall.hotTub","no-boler-bad.hotTub","no-hitrahallen-svommebasseng.hotTub","no-austevollbadet.hotTub","no-austratt-svommehall.hotTub","no-naeroysund-arena-svommehall.hotTub","no-smia-svommehall.hotTub","no-mjosbadet.hotTub","no-vossabadet.hotTub","no-otta-svommehall.hotTub","no-heidal-svommehall.hotTub","no-as-svommehall.hotTub","no-revetal-svommehall.hotTub","no-sivdammen-helsebasseng.hotTub","no-smola-svommehall.hotTub","no-rennesoyhallen.hotTub","no-nesset-folkebad.hotTub","no-kjolnesbadet.hotTub","no-hjeltefjorden-arena-svommehall.hotTub","no-elverum-svommehall.hotTub","no-hokksund-svommehall.hotTub","no-ostersund-svommehall.hotTub","no-senjahopen-svommehall.hotTub","no-husoy-svommebasseng.hotTub","no-vangsvik-svommebasseng.hotTub","no-gibostad-svommebasseng.hotTub","no-ortun.hotTub","no-dalebadet.hotTub","no-elvetangenbadet.hotTub","no-tastahallen.hotTub","no-furuset-bad.hotTub","no-romsas-bad.hotTub","no-hatlestrand-svommehall.hotTub","no-rosendal-svommehall.hotTub","no-oyatun-svommehall.hotTub","no-fyri-pool-club.hotTub","no-frolandia-bad.hotTub","no-kongstenbadet.hotTub","no-moheia-bad.hotTub","no-agotnes.hotTub","no-andalsnes-svommehall.hotTub","no-drag-svommebasseng.hotTub","no-bykle-samfunnshus-symjehall.hotTub","no-sor-odal-svommehall.hotTub","no-sunndal-svommehall.hotTub","no-stord-svommehall.hotTub","no-tynset-svommehall.hotTub","no-sor-aurdal-folkebad.hotTub","no-snasa-svommebasseng.hotTub","no-stemmemyren-svommehall.hotTub","no-rorvikhallen.hotTub","no-rakkestad-folkebad.hotTub","no-stinta-svommehall.hotTub","no-undarheim-svommehall.hotTub","no-stavanger-svommehall.hotTub","no-fjord-line-hallen.hotTub"].includes(name));
          assert.equal(review.norwegianOrdinaryPoolValidTo,name==="no-undarheim-svommehall.hotTub"?"2027-05-30":"2027-06-30");
          assert.equal(review.until,name==="no-undarheim-svommehall.hotTub"?"2027-05-30T22:00:00Z":"2027-06-30T22:00:00Z");
          assert.deepEqual(review.absent,["hotTub"]);
        }
        if (review.norwegianOutdoorPoolValidTo !== undefined) {
          assert.ok(["no-nordnes-sjobad.hotTub","no-gamlingen.hotTub","no-sorenga-sjobad.hotTub","no-tafjord-friluftsbad.hotTub"].includes(name));
          assert.equal(review.norwegianOutdoorPoolValidTo,name==="no-tafjord-friluftsbad.hotTub"?"2027-05-31":"2027-06-30");
          assert.equal(review.until,name==="no-tafjord-friluftsbad.hotTub"?"2027-05-31T22:00:00Z":"2027-06-30T22:00:00Z");
          assert.deepEqual(review.absent,["hotTub"]);
        }
        if (review.norwegianCoolPoolValidTo !== undefined) {
          assert.ok(["no-tananger-svommehall.hotTub","no-finnoy-svommebasseng.hotTub","no-okern-bad.hotTub","no-bjerkvik-svommehall.hotTub","no-nordby-svommehall.hotTub","no-remmen-svommehall.hotTub","no-skjetten-svommehall.hotTub","no-volla-svommehall.hotTub","no-langhusbadet.hotTub","no-knapstad-svommehall.hotTub","no-riska-svommehall.hotTub","no-asnes-svommehall.hotTub","no-hetlandshallen.hotTub","no-kvernevik-svommehall.hotTub","no-hundvag-svommehall.hotTub","no-dysjaland-svommehall.hotTub","no-bryne-svommehall.hotTub","no-fjellhamar.hotTub","no-sarpsborg-svommehall.hotTub","no-grevlingen-svommehall.hotTub","no-grimstad-svommehall.hotTub","no-horten-svommehall.hotTub","no-kjenn-folkebad.hotTub","no-libadet.hotTub","no-ardalshallen.hotTub","no-bokemoa-svommehall.hotTub","no-vestfossen-folkebad.hotTub"].includes(name));
          assert.equal(review.norwegianCoolPoolValidTo,"2027-06-30");
          assert.equal(review.until,"2027-06-30T22:00:00Z");
          assert.deepEqual(review.absent,["hotTub"]);
          // The archived Skjetten seed has no pool inventory at all; its
          // earlier temperature review requires the already identified
          // basin from production collection. Missing prerequisite must
          // remain unknown, not be transformed into a false absence.
          if(name==="no-skjetten-svommehall.hotTub"){
            assert.deepEqual(section.pools,[]);
            assert.deepEqual(section.amenities[key],{available:null});
            continue;
          }
          if(name==="no-vestfossen-folkebad.hotTub"){
            assert.deepEqual(section.pools,[]);
            assert.deepEqual(section.amenities[key],{available:null});
            continue;
          }
          if(name==="no-bokemoa-svommehall.hotTub"){
            assert.deepEqual(section.pools[0].temperatureRangeApproximate,[26,28]);
            assert.equal(section.pools[0].temperature,undefined);
          }
          if(name==="no-bryne-svommehall.hotTub"){
            assert.equal(section.pools[0].name,"Hovedbasseng");
            assert.equal(section.pools[0].length,25);
            assert.equal(section.pools[0].temperature,undefined);
            assert.equal(section.pools[0].temperatureSource,undefined);
            assert.deepEqual(section.amenities[key],{available:null});
            continue;
          }
        }
        // Archived Kolvereid seed intentionally contains only the lap pool.
        // The separate recurring exact municipality handler supplies the
        // teaching basin in current actual; never infer its absence here.
        if(name==="no-naeroysund-arena-svommehall.hotTub"&&section.pools.length===1){
          assert.equal(section.pools[0].name,"Hovedbasseng");
          assert.equal(section.pools[0].length,25);assert.equal(section.pools[0].lanes,6);
          assert.deepEqual(section.amenities[key],{available:null});
          continue;
        }
        if(name==="no-elverum-svommehall.hotTub"&&section.pools.length===1){
          assert.equal(section.pools[0].name,"Svømmebasseng");
          assert.equal(section.pools[0].length,25);
          assert.equal(section.pools[0].width,12.5);
          assert.equal(section.pools[0].temperatureApproximate,27);
          assert.equal(section.sources.poolMeasurements.checkedAt,"2026-12-30T07:58:20.624Z");
          assert.deepEqual(section.amenities[key],{available:null});
          continue;
        }
        if(name==="no-tysvaertunet-badeanlegg.hotTub"&&section.pools.length===0){
          // Historical seed has no physical basin inventory. The current
          // ordinary pool records and their owner receipts are mandatory;
          // the focused actual-shaped test covers this finite absence.
          assert.equal(section.sources.poolMeasurements,undefined);
          assert.deepEqual(section.amenities[key],{available:null});
          continue;
        }
        if(name==="no-rorvikhallen.hotTub"){
          // The historical seed has no basin inventory, while the
          // dedicated current normal snapshot contains the two exact
          // ordinary named pools from the completed reused facility.
          assert.deepEqual(section.pools,[]);
          assert.equal(section.sources.poolMeasurements,undefined);
          assert.deepEqual(section.amenities[key],{available:null});
          continue;
        }
        if(name==="no-drag-svommebasseng.hotTub"){
          // Historical seed has no independent basin measurement;
          // the dedicated actual109 scope test carries the verified
          // 25m prior and proves the finite negative independently.
          assert.deepEqual(section.pools,[]);
          assert.equal(section.sources.poolMeasurements,undefined);
          assert.deepEqual(section.amenities[key],{available:null});
          continue;
        }
        if(name==="no-hokksund-svommehall.hotTub"&&section.pools.length===1){
          assert.equal(section.pools[0].name,"Konkurransebasseng");
          assert.equal(section.pools[0].length,25);
          assert.equal(section.pools[0].lanes,6);
          assert.deepEqual(section.amenities[key],{available:null});
          continue;
        }
        assert.deepEqual(section.amenities[key], {
          available: !review.absent?.includes(key), source: { url: review.url, checkedAt: review.checkedAt },
          ...(review.courseValidTo && {validTo:review.courseValidTo}),
          ...(name==="no-smia-svommehall.sauna" && {validTo:"2027-03-31"}),
          ...(name==="no-lier-svommehall.sauna" && {validTo:"2027-04-10"}),
          ...(name==="dk-tinglev-svoemmehal.sauna" && {validTo:"2027-02-28"}),
          ...(name==="dk-engholm-svoemmehal.sauna" && {validTo:"2027-01-17"}),
          ...(name==="dk-islands-brygge.sauna" && {validTo:"2027-03-31"}),
          ...(name==="dk-blovstroed-svoemmehal.sauna" && {validTo:"2027-05-28"}),
          ...(name==="dk-bogense-soebad.relaxArea" && {validTo:"2027-06-30"}),
          ...(["dk-give-friluftsbad.sauna","dk-give-friluftsbad.relaxArea"].includes(name)&&{validTo:"2027-06-30"}),
          ...(["dk-egelund-svoemmehal.sauna","dk-naeshoejskolens-svoemmehal.sauna","dk-tilst-skole-svoemmehal.sauna","dk-nibe-svoemmebad.sauna","dk-vadum-svoemmehal.sauna","dk-braendesgaardshaven.relaxArea","dk-koege-svoemmeland.relaxArea","dk-hilleroed-svoemmehal.divingTower","dk-lyseng-svoemmebad.divingTower","dk-nyborg-svoemme-og-badeland.relaxArea","dk-svoemmecenter-nordvest.accessible","dk-vestbad-friluftsbad.divingTower","dk-jelling-friluftsbad.sauna","dk-jelling-friluftsbad.divingTower"].includes(name)&&{validTo:"2027-06-30"}),
          ...(name==="no-elnesvagen-svommehall.sauna" && {validTo:"2027-03-19"}),
          ...(review.danishScopedPhysical111ValidTo&&{validTo:"2027-06-30"}),
          ...(review.danishScopedPhysical112ValidTo&&{validTo:"2027-06-30"}),
          ...(review.danishScopedPhysical113ValidTo&&{validTo:review.danishScopedPhysical113ValidTo}),
          ...(review.danishScopedPhysical114ValidTo&&{validTo:review.danishScopedPhysical114ValidTo}),
          ...(review.danishScopedPhysical115ValidTo&&{validTo:review.danishScopedPhysical115ValidTo}),
          ...(review.danishScopedPhysical116ValidTo&&{validTo:review.danishScopedPhysical116ValidTo}),
          ...(review.danishScopedPhysical117ValidTo&&{validTo:review.danishScopedPhysical117ValidTo}),
          ...(review.danishScopedPhysical118ValidTo&&{validTo:review.danishScopedPhysical118ValidTo}),
          ...(review.danishScopedPhysical119ValidTo&&{validTo:review.danishScopedPhysical119ValidTo}),
          ...(review.danishScopedPhysical120ValidTo&&{validTo:review.danishScopedPhysical120ValidTo}),
          ...(review.danishScopedPhysical121ValidTo&&{validTo:review.danishScopedPhysical121ValidTo}),
          ...(review.danishScopedPhysical122ValidTo&&{validTo:review.danishScopedPhysical122ValidTo}),
          ...(review.danishScopedPhysical123ValidTo&&{validTo:review.danishScopedPhysical123ValidTo}),
          ...(review.danishScopedPhysical124ValidTo&&{validTo:review.danishScopedPhysical124ValidTo}),
          ...(review.danishScopedPhysical125ValidTo&&{validTo:review.danishScopedPhysical125ValidTo}),
          ...(review.danishScopedPhysical126ValidTo&&{validTo:review.danishScopedPhysical126ValidTo}),
          ...(review.danishScopedPhysical127ValidTo&&{validTo:review.danishScopedPhysical127ValidTo}),
          ...(review.danishScopedPhysical128ValidTo&&{validTo:review.danishScopedPhysical128ValidTo}),
          ...(review.danishScopedPhysical129ValidTo&&{validTo:review.danishScopedPhysical129ValidTo}),
          ...(review.danishScopedPhysical137ValidTo&&{validTo:review.danishScopedPhysical137ValidTo}),
          ...(review.danishBosei137ValidTo&&{validTo:review.danishBosei137ValidTo}),
          ...(review.danishAeroe138ValidTo&&{validTo:review.danishAeroe138ValidTo}),
          ...(review.danishVorbasse138ValidTo&&{validTo:review.danishVorbasse138ValidTo}),
          ...(review.danishMaribo138ValidTo&&{validTo:review.danishMaribo138ValidTo}),
          ...(review.danishEgelund139ValidTo&&{validTo:review.danishEgelund139ValidTo}),
          ...(review.danishHumlehoej139ValidTo&&{validTo:review.danishHumlehoej139ValidTo}),
          ...(review.danishNaeshoej139ValidTo&&{validTo:review.danishNaeshoej139ValidTo}),
          ...(review.danishSolbjerg139ValidTo&&{validTo:review.danishSolbjerg139ValidTo}),
          ...(review.danishVirum139ValidTo&&{validTo:review.danishVirum139ValidTo}),
          ...(review.danishFrederiksvaerk140ValidTo&&{validTo:review.danishFrederiksvaerk140ValidTo}),
          ...(review.danishHoersholm140ValidTo&&{validTo:review.danishHoersholm140ValidTo}),
          ...(review.danishRoenne140ValidTo&&{validTo:review.danishRoenne140ValidTo}),
          ...(review.danishSnejbjerg140ValidTo&&{validTo:review.danishSnejbjerg140ValidTo}),
          ...(review.danishStoevring140ValidTo&&{validTo:review.danishStoevring140ValidTo}),
          ...(review.danishStrib140ValidTo&&{validTo:review.danishStrib140ValidTo}),
          ...(review.danishSydthy141ValidTo&&{validTo:review.danishSydthy141ValidTo}),
          ...(review.danishFrederikshavn142ValidTo&&{validTo:review.danishFrederikshavn142ValidTo}),
          ...(name==="dk-east-kilbride-badet.gym"&&{validTo:"2027-06-30"}),
          ...(name==="dk-noerre-nebel-svoemmehal.babysim"&&{validTo:"2027-03-18"}),
          ...(review.danishTerndrup140ValidTo&&{validTo:review.danishTerndrup140ValidTo}),
          ...(review.erritsoePool135===true&&{validTo:review.validTo}),
          ...(review.faxePool135===true&&{validTo:review.validTo}),
          ...(review.baerumDiving134===true&&{validTo:review.validTo}),
          ...(review.randabergPool133===true&&{validTo:review.validTo}),
          ...(review.klosterbakkenTower133===true&&{validTo:review.validTo}),
          ...(review.brolokkeGym132===true&&{validTo:review.validTo}),
          ...(review.oebroKurbadGym132===true&&{validTo:review.validTo}),
          ...(review.danishScopedPhysical110ValidTo&&{validTo:"2027-06-30"}),
          ...(review.sofiebadetScopeValidTo&&{validTo:"2027-06-30"}),
          ...(review.norwegianCoolPoolValidTo && {validTo:"2027-06-30"}),
          ...(review.norwegianOutdoorPoolValidTo && {validTo:review.norwegianOutdoorPoolValidTo}),
          ...(review.norwegianOrdinaryPoolValidTo && {validTo:name==="no-undarheim-svommehall.hotTub"?"2027-05-30":"2027-06-30"}),
          ...(review.norwegianStandaloneSaunaValidTo && {validTo:"2027-06-30"}),
          ...(name==="no-baerum-idrettspark-svommehall.gym" && {validTo:"2027-03-31"}),
          ...(name==="dk-naestved-svoemmehal.gym" && {validTo:"2027-06-30"}),
          ...(name==="no-bybadet.gym" && {validTo:"2027-06-30"}),
          ...(name==="no-naeroysund-arena-svommehall.gym" && {validTo:"2027-06-30"}),
          ...(name==="no-kongsbadet.gym" && {validTo:"2027-06-30"}),
          ...(name==="no-oppdal-kulturhus-badeanlegg.gym" && {validTo:"2027-06-30"}),
          ...(["no-vossabadet.gym","no-fron-badeland.gym","no-kvinabadet.gym"].includes(name) && {validTo:"2027-06-30"}),
          ...(["no-norefjell-velvaere-spa.gym","no-tropicana-badeland.gym","no-meretes-garden-badehus.gym","no-ortun.gym","no-jessheimbadet.gym","no-lustrabadet.gym","no-kulturbadet-sandnessjoen.gym","no-boler-bad.gym","no-kjenn-folkebad.gym","no-fjellhamar.gym","no-nannestad-svommehall.gym","no-ulsteinbadet.gym","no-toyenbadet.gym"].includes(name) && {validTo:"2027-06-30"}),
          ...(review.amenityGuidance?.[key] && {guidance:review.amenityGuidance[key]}),
        }, name);
        section.amenities[key].available = !section.amenities[key].available;
      }
      // Thyregod's archived seed has no pool inventory. A first pass adds
      // its measured lap basin; a subsequent independent pool review can
      // then add the separately documented leisure basin. Preserve that
      // exact prerequisite sequence while verifying the sauna is not changed.
      if(section.id==="dk-center-thyregod"&&review.url==="https://saunakortet.dk/sauna/center-thyregod-vejle/"){
        const sauna=structuredClone(section.amenities.sauna);
        assert.deepEqual(section.pools.map(p=>p.name),["25 m bassin"]);
        assert.equal(apply(observed),true);
        assert.deepEqual(section.pools.map(p=>p.name),["25 m bassin","Badelandets tropiske bassin"]);
        assert.deepEqual(section.amenities.sauna,sauna);
      }
      const result = structuredClone(draft);
      assert.equal(apply(observed), false, section.id + " " + review.url);
      assert.deepEqual(draft, result);
    }
  });
}

test("Farsø membership link is withheld until its observed time and pinned to the exact hall", () => {
  const owner = denmark.facilities.find(f => f.id === "dk-dronning-ingrid-hallerne");
  const entry = { facility: owner, section: owner.sections[0] };
  const draft = structuredClone(owner), section = draft.sections[0];
  const rule = danishVisitorReviews.find(r => r.sectionId === section.id &&
    r.url === "https://www.farsoemotionsklub.dk/" && r.amenities?.gym);
  assert.ok(rule);
  section.amenities.gym = { available: null };
  section.visit.links = section.visit.links.filter(link => link.url !== rule.url);
  const old = new Date(Date.parse(rule.checkedAt)-1).toISOString();
  applyNordicVisitorReview("dk",draft,section,entry,old);
  assert.ok(!section.visit.links.some(link=>link.url===rule.url));
  assert.equal(section.amenities.gym.available,null);
  const incorrect = structuredClone(draft);
  incorrect.sections[0].address = "Different address";
  applyNordicVisitorReview("dk",incorrect,incorrect.sections[0],entry,rule.checkedAt);
  assert.ok(!incorrect.sections[0].visit.links.some(link=>link.url===rule.url));
  assert.equal(incorrect.sections[0].amenities.gym.available,null);
  const priorVisit = structuredClone(section.visit.notes);
  const priorOwner = structuredClone(section.sources.visit);
  assert.ok(applyNordicVisitorReview("dk",draft,section,entry,rule.checkedAt));
  assert.ok(section.visit.links.some(link=>link.url===rule.url && link.title===rule.visitLinkTitle));
  assert.deepEqual(section.amenities.gym,{available:true,source:{url:rule.url,checkedAt:rule.checkedAt},guidance:rule.amenityGuidance.gym});
  assert.deepEqual(section.visit.notes,priorVisit);
  assert.deepEqual(section.sources.visit,priorOwner);
});

test("Only the exact historical springboard observation loses its unsupported tower claim", () => {
  for (const [id, review] of Object.entries(danishBoardReviews)) {
    const owner = denmark.facilities.find(f => f.id === id);
    const entry = { facility: owner, section: owner.sections[0] };
    const draft = structuredClone(owner);
    const section = draft.sections[0];
    const apply = when => applyNordicVisitorReview("dk", draft, section, entry, when);
    assert.match(review.proof, /vippe/iu, id);
    assert.doesNotMatch(review.proof, /platform|tårn/iu, id);
    const active = { available: true, source: { url: review.url, checkedAt: review.prior } };
    section.amenities.divingTower = active;
    apply(before);
    assert.equal(section.amenities.divingTower, active, id);
    apply(after);
    assert.deepEqual(section.amenities.divingTower,
      { available: null, source: { url: review.url, checkedAt: review.checkedAt } }, id);
    for (const previous of [{ ...active, available: false },
      { ...active, source: { ...active.source, checkedAt: after } },
      { ...active, source: { ...active.source, url: "https://example.org/" } }]) {
      section.amenities.divingTower = previous;
      apply(after);
      assert.equal(section.amenities.divingTower, previous, id);
    }
  }
});

test("Later springboard observations need the reviewed wording on a freshly verified page", () => {
  const section = structuredClone(denmark.facilities.find(f => f.id === "dk-emdrup-bad").sections[0]);
  const review = danishBoardReviews[section.id];
  const source = { url: review.url, checkedAt: after };
  const old = { available: true, source: { url: review.url, checkedAt: "2026-12-30T22:00:00Z" } };
  section.amenities.divingTower = old;
  for (const [page, text] of [[source, "a different list"], [source, review.proof + " og 5m springtårn"],
    [source, review.proof + " og en udspringsplatform"], [{ ...source, url: "https://example.org/" }, review.proof],
    [{ ...source, checkedAt: before }, review.proof]]) {
    retireDanishBoardClaim(section, page, text);
    assert.equal(section.amenities.divingTower, old);
  }
  retireDanishBoardClaim(section, source, review.proof + " Lille livreddertårn til leg og læring");
  assert.deepEqual(section.amenities.divingTower, { available: null, source });
  retireDanishBoardClaim(section, { ...source, checkedAt: "2027-01-02T00:00:00Z" }, review.proof);
  assert.deepEqual(section.amenities.divingTower, { available: null, source });
});

test("Copenhagen redirects keep measurements attached to their own centre and springboards separate from towers", () => {
  for (const [id, rows] of [
    ["dk-bellahoej-svoemmestadion", ["50m med 8 baner|50x20m|1.000|2,0m|26,5",
      "25m med udspring|25x12m|300|3,8m|26,5", "Undervisning|12x5m|60|0,8m|28,0"]],
    ["dk-frankrigsgade", ["25m, 6 baner|25x12,5m|312|1,2-3,8m|26,5", "Undervisning|10x6m|60|0,9m|27,5"]],
    ["dk-tingbjerg", ["25m, 6 baner|25x10,5m|162|0,9-3,6m|26,5"]],
  ]) {
    const facility = structuredClone(denmark.facilities.find(f => f.id === id));
    const section = facility.sections[0];
    const adapter = copenhagenPoolFilterSource("dk", facility, section);
    const url = "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/" + id.slice(3);
    const table = ["Bassin|Mål|M²|Dybde|°C", ...rows].map(row =>
      "<tr><td>" + row.replaceAll("|", "</td><td>") + "</td></tr>").join("");
    const page = '<link rel="canonical" href="' + url + '"><main><h1>' + facility.name + "</h1><table>" +
      table + "</table><ul><li>1 og 3m vipper</li><li>Lille livreddertårn til leg og læring</li></ul></main>";
    delete section.amenities.divingTower;
    applyCopenhagenPoolFilters(adapter, section, page, after);
    assert.deepEqual(section.sources.poolMeasurements, { url, checkedAt: after }, id);
    assert.equal(section.amenities.divingTower, undefined);
    assert.throws(() => applyCopenhagenPoolFilters(adapter, section, page.replace(url, url + "-elsewhere"), after),
      /source identity changed/u);
    applyCopenhagenPoolFilters(adapter, section, page.replace("1 og 3m vipper", "1m vippe og 3m springtårn"), after);
    assert.deepEqual(section.amenities.divingTower, { available: true, source: { url, checkedAt: after } });
  }
});

test("Skansen basin groups keep adult-only cold water separate from the family and therapy pools", () => {
  const centre = structuredClone(denmark.facilities.find(f => f.id === "dk-skansen-svoemmehal"));
  const section = centre.sections[0];
  const adapter = municipalPoolFilterSource("dk", centre, section);
  const page = '<link rel="canonical" href="' + adapter.url + '"><h1>Svømmehal til længder, leg og ro</h1><ul>' +
    "<li><h3>Fun: leg for hele familien</h3><ul><li>Familiebassin</li><li>Strømbassin</li><li>Småbørns- og babybassin</li></ul></li>" +
    "<li><h3>Relax: ro for voksne fra 18 år</h3><ul><li>Varmtvandsbassin</li><li>”Svends Kar” (13 til 14 grader)</li>" +
    "<li>Biosauna</li><li>Udendørs varmtvandsbassin (åbner kl. 14.00 på hverdage)</li></ul></li>" +
    "<li><h3>50-meterbassin: motion og vipper</h3><ul><li>8 svømmebaner</li><li>1 og 3 meter vippe</li></ul></li>" +
    "<li><h3>Terapibassin: 35 grader til de mindste</h3><ul><li>35 grader varmt vand</li></ul></li></ul>";
  delete section.amenities.divingTower;
  applyMunicipalPoolFilters(adapter, section, page, after);
  const source = { url: adapter.url, checkedAt: after };
  const expected = structuredClone(section);
  applyMunicipalPoolFilters(adapter, section, page, after);
  assert.deepEqual(section, expected);
  assert.equal(section.amenities.divingTower, undefined);
  assert.deepEqual(section.sources.poolMeasurements, source);
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.temperature]), [
    ["50 m bassin", undefined], ["Terapibassin", [35, 35]], ["Familiebassin", undefined],
    ["Strømbassin", undefined], ["Småbørns- og babybassin", undefined], ["Varmtvandsbassin (18+)", undefined],
    ["Svends Kar (18+)", [13, 14]], ["Udendørs varmtvandsbassin (18+, hverdage fra kl. 14)", undefined],
  ]);
  assert.deepEqual(section.pools[6].temperatureSource, source);
  for (const changed of [page.replace("13 til 14", "13 til 17"), page.replace("18 år", "15 år"),
    page.replace("<li>Familiebassin", "<li hidden>Familiebassin"), page.replace("8 svømmebaner", "6 svømmebaner")]) {
    assert.throws(() => applyMunicipalPoolFilters(adapter, section, changed, after), /Missing Skansen basin details/u);
    assert.deepEqual(section, expected);
  }
});

for (const catalogue of [denmark, norway, iceland]) {
  const market = catalogue.market;
  test(market + " individual basin evidence survives refresh without reassigning or restamping existing data", () => {
    for (const [id, reviews] of nordicPoolReviews) {
      if (!id.startsWith(market + "-")) continue;
      for (const rule of reviews) {
        const owner = catalogue.facilities.find(f => f.id === (rule.facilityId ?? id));
        const original = owner.sections.find(s => s.id === id);
        const facility = structuredClone(owner);
        const section = facility.sections.find(s => s.id === id);
        const entry = { facility: owner, section: original };
        publicDaySpaAccess(section);
        section.website = id === "is-skeidalaug" ? original.website : rule.website ?? rule.url;
        if (rule.geometryOelgodPermit) {
          // The exact approved DK permit extends a separately reviewed
          // two-basin inventory, not the generic synthetic new URL fixture.
          assert.equal(id,"dk-oelgod-svoemmehal");
          const heat={url:"https://www.oelgod-hallerne.dk/svm/nr-du-har-baby-med-i-svmmehallen",checkedAt:"2026-12-30T04:56:05.901Z"};
          section.sources.poolMeasurements={url:"https://www.oelgod-hallerne.dk/svm/bningstider1",checkedAt:"2026-12-11T09:00:00.000Z"};
          section.pools=[{name:"25m konkurrencebassin",kind:"lap",length:25,lanes:6},
            {name:"Børne-/opvarmet bassin",kind:"leisure",temperatureApproximate:33,temperatureSource:heat}];
          delete section.poolCount;
          const initial=structuredClone(section),stamp=rule.checkedAt,source={url:rule.url,checkedAt:stamp};
          const early=new Date(Date.parse(stamp)-1).toISOString();
          assert.equal(applyNordicPoolReview(market,facility,section,entry,early),false);
          assert.deepEqual(section,initial);
          assert.ok(!nordicReviewedArticles(market,facility,early,true).some(page=>page.rules.includes(rule)));
          assert.equal(applyNordicPoolReview(market,facility,section,entry,stamp),true);
          assert.deepEqual(section.pools,[{...initial.pools[0],width:12.5,depth:[1.1,2],lanesSource:{url:"https://svomning.dk/haller/hallerne.php",checkedAt:stamp}},
            {...initial.pools[1],length:12.5,width:6,depth:[0.65,0.8]}]);
          assert.deepEqual(section.sources.poolMeasurements,source);
          const comparable=structuredClone(section);comparable.pools=initial.pools;comparable.sources.poolMeasurements=initial.sources.poolMeasurements;
          assert.deepEqual(comparable,initial);
          const published=structuredClone(section);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,stamp),false);
          assert.deepEqual(section,published);
          const refreshed=new Date(Date.parse(stamp)+86400000).toISOString();
          assert.equal(recordNordicPoolReview(section,rule,{url:rule.url,checkedAt:refreshed},true),true);
          assert.deepEqual(section.pools,published.pools);
          assert.deepEqual(section.sources.poolMeasurements,{url:rule.url,checkedAt:refreshed});
          continue;
        }
        if (rule.saudahallenOutdoorGeometry) {
          // This exact inventory extension depends on the supplier's
          // observation and the existing four independently named basins.
          assert.equal(id,"no-saudahallen");
          const initial=structuredClone(section);
          const early=new Date(Date.parse(rule.checkedAt)-1).toISOString();
          assert.equal(applyNordicPoolReview(market,facility,section,entry,early),false);
          assert.deepEqual(section,initial);
          assert.ok(!nordicReviewedArticles(market,facility,early,true).some(page=>page.rules.includes(rule)));
          const stamp=rule.checkedAt,source={url:rule.url,checkedAt:stamp};
          assert.equal(applyNordicPoolReview(market,facility,section,entry,stamp),true);
          assert.deepEqual(section.pools.slice(0,3),initial.pools.slice(0,3));
          assert.deepEqual(section.pools[3],{...initial.pools[3],length:14.5,width:8.5,depth:[1.2,1.2]});
          assert.deepEqual(section.pools.slice(4),[
            {name:"Barnebasseng ute (sesong)",kind:"leisure",length:14,width:3,depth:[0.2,0.4]},
            {name:"Hoppebasseng ute (sesong)",kind:"diving",depth:[3.6,3.6]},
          ]);
          assert.equal(section.poolCount,initial.poolCount);
          assert.deepEqual(section.sources.poolMeasurements,source);
          const comparable=structuredClone(section);comparable.pools=initial.pools;comparable.sources.poolMeasurements=initial.sources.poolMeasurements;comparable.visit=initial.visit;
          assert.deepEqual(comparable,initial);
          const published=structuredClone(section);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,stamp),false);
          assert.deepEqual(section,published);
          continue;
        }
        if (rule.liveOnly && rule.geometryPrior) {
          // A dedicated operator detail can add geometry but must leave
          // static predecessor records and independent basin dates intact.
          assert.ok(["no-fjellhamar","no-bjorkebadet"].includes(id));
          const initial = structuredClone(section);
          const source = {url:rule.url,checkedAt:after};
          assert.equal(recordNordicPoolReview(section,rule,source),false);
          assert.deepEqual(section,initial);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,after),false);
          assert.deepEqual(section,initial);
          assert.equal(recordNordicPoolReview(section,rule,source,true),true);
          for (const [i,pool] of section.pools.entries()) {
            const observation=rule.pools[i];
            assert.equal(pool.length,observation.measuredLength);
            assert.equal(pool.width,observation.width);
            assert.deepEqual(pool.depth,observation.depth);
            for(const field of ["temperature","temperatureApproximate","temperatureSource","lanes","lanesSource"])
              assert.deepEqual(pool[field],initial.pools[i][field]);
          }
          assert.deepEqual(section.sources.poolMeasurements,source);
          const published=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,source,true),true);
          assert.deepEqual(section,published);
          continue;
        }
        if (rule.liveOnly) {
          // A separate operator may enrich the exact existing municipal
          // observation only after its own article has been rechecked.
          assert.equal(id, "no-nannestad-svommehall");
          const predecessor = reviews.find(x => x.url === original.website);
          assert.ok(predecessor);
          section.pools = [{name:"25 m basseng",length:25,kind:"lap"}];
          section.sources.poolMeasurements = {url:predecessor.url,checkedAt:predecessor.checkedAt};
          const initial = structuredClone(section);
          const source = {url:rule.url,checkedAt:after};
          assert.equal(recordNordicPoolReview(section,rule,source),false);
          assert.deepEqual(section,initial);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,after),false);
          assert.deepEqual(section,initial);
          assert.equal(recordNordicPoolReview(section,rule,source,true),true);
          assert.deepEqual(section.pools.map(pool=>[pool.name,pool.length,pool.depth,pool.temperature]),[
            ["25 m basseng",25,[1.3,4],[28,28]],
            ["Opplæringsbasseng",12.5,undefined,[33,33]],
          ]);
          assert.deepEqual(section.sources.poolMeasurements,source);
          assert.ok(section.pools.every(pool=>isDeepStrictEqual(pool.temperatureSource,source)));
          const published = structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,source,true),true);
          assert.deepEqual(section,published);
          continue;
        }
        // These two multi-document inventories are live-only; the exact
        // original geometry and child-source temperatures are separately
        // validated, never assigned by an unverified static seed pass.
        if(rule.compositeFrederiksberg){
          section.pools=structuredClone(rule.priorGeometry);
          section.sources.poolMeasurements=structuredClone(rule.priorSource);
          const source={url:rule.url,checkedAt:after};
          const old=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,source),false);
          assert.deepEqual(section,old);
          assert.equal(recordNordicPoolReview(section,rule,source,true),true);
          for(const p of rule.pools){
            const observed=section.pools.find(x=>x.name===p.name);
            assert.deepEqual(observed.depth,p.depth);
            if(p.temperature!==undefined||p.temperatureApproximate!==undefined)
              assert.equal(observed.temperatureSource.url,rule.details[p.detail][0]);
          }
          const published=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,source,true),true);
          assert.deepEqual(section,published);
          continue;
        }
        if (id === "dk-vandhalla" && rule.url === "https://www.vandhalla.dk/aktivitetsmuligheder") {
          const federation = {url:"https://svomning.dk/haller/haller_info.php?id=253",checkedAt:"2026-12-31T02:15:00.000Z"};
          const operator = {url:rule.url,checkedAt:rule.checkedAt};
          const lap = {name:"25 m bassin",kind:"lap",length:25,lanes:4,lanesSource:federation};
          if (!rule.inventory.length) {
            section.pools = [];
            delete section.sources.poolMeasurements;
            assert.equal(recordNordicPoolReview(section,rule,operator),true);
            assert.deepEqual(section.pools,[
              {...lap,lanesSource:operator,depthMaximum:1.8},
              {name:"Varmtvandsbassin",kind:"leisure",depth:[0.5,1.8],temperatureApproximate:34,temperatureSource:operator},
            ]);
            assert.deepEqual(section.sources.poolMeasurements,operator);
          }
          // The aggregate static review first sees the independent
          // federation lap basin; adding warm water cannot retime it.
          section.pools=[structuredClone(lap)];
          section.sources.poolMeasurements=federation;
          const prior=structuredClone(section);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,before),false);
          assert.deepEqual(section,prior);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,after),true);
          assert.deepEqual(section.pools,[lap,{name:"Varmtvandsbassin",kind:"leisure",temperatureApproximate:34,temperatureSource:operator}]);
          assert.deepEqual(section.sources.poolMeasurements,federation);
          const retained=structuredClone(section);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,after),false);
          assert.deepEqual(section,retained);
          continue;
        }
        if (rule.hrunalaugPhysicalGeometry || rule.hellulaugPhysicalGeometry) {
          // A physical survey may enrich only its exact incumbent inventory,
          // not the generic synthetic basin built for ordinary article rows.
          const hrunalaug = rule.hrunalaugPhysicalGeometry;
          section.pools = hrunalaug
            ? ["Þvottapollur (Laundry pool, c.1890)","Fjárpollur (Sheep pool, 1935)","Ferðamannapollur (Tourists pool, 2017, rebuilt 2023)"].map(name=>({name,kind:"leisure"}))
            : [{name:"Náttúrulaugin",kind:"leisure",depthApproximate:0.6}];
          section.sources.poolMeasurements = hrunalaug
            ? {url:"https://hrunalaug.is/faq.html",checkedAt:"2026-12-10T22:30:00.000Z"}
            : {url:"https://www.vestfjardaleidin.is/is/moya/travel-vest/place/hellulaug",checkedAt:"2026-12-31T12:13:43.635Z"};
          if (hrunalaug) {
            section.pools[2].temperatureRangeApproximate=[37,38];
            section.pools[2].temperatureSource={url:"https://www.south.is/en/travel-info/newsblog/hrunalaug-a-family-run-hot-spring-with-130-years-of-history",checkedAt:"2027-01-01T00:11:45.639Z"};
          }
          const initial=structuredClone(section),at=rule.checkedAt,source={url:rule.url,checkedAt:at};
          assert.equal(recordNordicPoolReview(section,rule,{...source,checkedAt:new Date(Date.parse(at)-1).toISOString()}),false,id);
          assert.deepEqual(section,initial,id);
          assert.equal(recordNordicPoolReview(section,rule,source),true,id);
          assert.deepEqual(section.pools[0],{...initial.pools[0],length:rule.pools[0].measuredLength,width:rule.pools[0].width,depthApproximate:rule.pools[0].depthApproximate},id);
          assert.deepEqual(section.pools.slice(1),initial.pools.slice(1),id);
          assert.deepEqual(section.sources.poolMeasurements,source,id);
          const retained=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,source),false,id);
          assert.deepEqual(section,retained,id);
          continue;
        }
        if(id==="dk-fredericia-idraetscenter"&&rule.checkedAt==="2027-01-01T04:25:05.756Z"){
          const earlier=reviews.find(r=>r.url===rule.url&&r.digest===rule.digest&&r.checkedAt<rule.checkedAt);
          assert.ok(earlier,id);
          const lap={name:"25 m bassin",kind:"lap",length:25};
          section.pools=[structuredClone(lap)];
          const independent={url:"https://example.org/verified-pool-geometry",checkedAt:"2027-01-01T04:20:00Z"};
          section.sources.poolMeasurements=structuredClone(independent);
          const initial=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,earlier,{url:earlier.url,checkedAt:earlier.checkedAt}),false,id);
          assert.deepEqual(section,initial,id);
          assert.equal(recordNordicPoolReview(section,rule,{url:rule.url,checkedAt:rule.checkedAt}),true,id);
          assert.deepEqual(section.pools,[lap,{name:rule.pools[0].name,kind:"leisure",temperature:[35,35],temperatureSource:{url:rule.url,checkedAt:rule.checkedAt}}],id);
          assert.deepEqual(section.sources.poolMeasurements,independent,id);
          const retained=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,{url:rule.url,checkedAt:rule.checkedAt}),false,id);
          assert.deepEqual(section,retained,id);
          continue;
        }
        if(rule.heidarborgPhysicalGeometry||rule.fjorubodinTemperature){
          // Independent exact physical observations can only fill the
          // previously attributed basin inventory, not arbitrary synthetic geometry.
          const source={url:rule.url,checkedAt:rule.checkedAt};
          const previous=rule.heidarborgPhysicalGeometry
            ? {url:"https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-heidarborg",checkedAt:"2026-12-10T21:30:00.000Z"}
            : {url:"https://www.fjorubodin.is/hauganes-beach",checkedAt:"2026-12-10T21:30:00.000Z"};
          section.sources.poolMeasurements=structuredClone(previous);
          section.pools=rule.heidarborgPhysicalGeometry?[{name:"Innisundlaug",kind:"lap"}]:[];
          delete section.poolCount;
          const initial=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,{...source,checkedAt:new Date(Date.parse(rule.checkedAt)-1).toISOString()}),false,id);
          assert.deepEqual(section,initial,id);
          assert.equal(recordNordicPoolReview(section,rule,source),true,id);
          if(rule.heidarborgPhysicalGeometry){
            assert.deepEqual(section.pools,[{...initial.pools[0],length:12.5}],id);
            assert.deepEqual(section.sources.poolMeasurements,source,id);
          }else{
            assert.deepEqual(section.pools,[{name:rule.pools[0].name,kind:"leisure",temperature:[38,40],temperatureSource:source}],id);
            assert.deepEqual(section.sources.poolMeasurements,previous,id);
          }
          const retained=structuredClone(section);
          assert.equal(recordNordicPoolReview(section,rule,source),false,id);
          assert.deepEqual(section,retained,id);
          continue;
        }
        if(rule.andebuDetail130||rule.registryNominal130||rule.registryNominal131){
          // These exact newer observations extend the already attributed
          // width-only Andebu pool or named/blank registered school pool.
          // Preserve the historical generic test on each predecessor.
          if(rule.andebuDetail130){
            assert.equal(id,"no-andebu-svommehall");
            section.pools=[{name:"Svømmebasseng",width:10}];
            section.sources.poolMeasurements={url:rule.url,checkedAt:"2027-01-01T10:58:31.351Z"};
          }else if(rule.registryNominal131){
            const prior=registeredThermalPrior131(id);assert.ok(prior,id);section.pools=prior.pools;section.sources.poolMeasurements=prior.poolMeasurements;
          }else if(id==="no-oyatun-svommehall"){
            section.pools=[{name:"Opplæringsbasseng",kind:"teaching"}];
            section.sources.poolMeasurements={url:"https://www.kvinnherad.kommune.no/download/18.790e625d194d84c07a2153/1739189700392/Reglar_og_rutinar_i_symjebassenga_2024.pdf",checkedAt:"2027-01-01T17:33:20.837Z"};
          }else{
            assert.ok(["no-tingvoll-svommehall","no-eide-svommehall","no-skiptvet-folkebad","no-lenangen-svommehall"].includes(id));
            section.pools=[];delete section.sources.poolMeasurements;
          }
          delete section.poolCount;
          const source={url:rule.url,checkedAt:rule.checkedAt},initial=structuredClone(section);
          const early=new Date(Date.parse(rule.checkedAt)-1).toISOString();
          assert.equal(recordNordicPoolReview(section,rule,{...source,checkedAt:early}),false,id);
          assert.deepEqual(section,initial,id);
          assert.ok(!nordicReviewedArticles(market,facility,early,true).some(page=>page.rules.includes(rule)),id);
          const independent=structuredClone(section);
          independent.pools=[{name:"Independent geometry",kind:"lap",length:25}];
          const preserved=structuredClone(independent);
          assert.equal(recordNordicPoolReview(independent,rule,source),false,id);
          assert.deepEqual(independent,preserved,id);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,rule.checkedAt),true,id);
          const r=rule.pools[0];
          const expected=rule.registryNominal131?{...initial.pools[0],length:r.measuredLength,width:r.width}:rule.andebuDetail130?{name:r.name,width:r.width,length:r.measuredLength,temperatureRangeApproximate:r.temperatureRangeApproximate,temperatureSource:source}:
             {name:r.name,kind:r.kind,length:r.measuredLength,width:r.width};
          assert.deepEqual(section.pools,[expected],id);
          assert.deepEqual(section.sources.poolMeasurements,source,id);
          const comparable=structuredClone(section);comparable.pools=initial.pools;comparable.sources=initial.sources;
          if(initial.visit===undefined)delete comparable.visit;else comparable.visit=initial.visit;
          assert.deepEqual(comparable,initial,id);
          const published=structuredClone(section);
          assert.equal(applyNordicPoolReview(market,facility,section,entry,rule.checkedAt),false,id);
          assert.deepEqual(section,published,id);
          continue;
        }
        section.pools = (rule.inventory ?? []).map(name => ({ name }));
        const existing = rule.pools.filter(p => !p.add);
        for (const observation of existing) {
          const { name, kind, length, restricted } = observation;
          const previous = section.pools.find(p => p.name === name);
          if (previous) Object.assign(previous, { kind, length, restricted });
          else section.pools.push({ name, kind, length, restricted });
          if (observation.qualifiedPrior) {
            section.pools.find(p => p.name === name).temperature = Array(2).fill(observation.temperatureApproximate ?? observation.temperatureMinimum);
          }
          if (observation.documentedTemperature) {
            const field = ["temperature", "temperatureMinimum", "temperatureApproximate"].find(k => observation[k] != null);
            section.pools.find(p => p.name === name)[field] = structuredClone(observation[field]);
          }
        }
        if (rule.preservedTemperature) {
          const prior = rule.preservedTemperature;
          section.pools = [{ ...structuredClone(prior.basin), temperatureSource: { url: prior.source.url, checkedAt: prior.checkedAt } }];
          section.sources.poolMeasurements = structuredClone(prior.source);
        } else if (rule.geometryPrior) {
          section.pools = structuredClone(rule.geometryPrior);
          if (rule.geometryPriorSource) section.sources.poolMeasurements = structuredClone(rule.geometryPriorSource);
          else delete section.sources.poolMeasurements;
        } else if (rule.unmeasuredPrior) {
          section.pools = structuredClone(rule.unmeasuredPrior);
          if(id==="dk-landal-ronbjerg"&&rule.url==="https://www.landal.dk/tema/badeland/badeland-danmark")
            section.sources.poolMeasurements={url:"https://www.landal.dk/park/ronbjerg/dagsgaester/boernefoedselsdag",checkedAt:"2026-12-11T04:04:00.000Z"};
          else delete section.sources.poolMeasurements;
        } else if (rule.greatNorthernGeometry) {
          assert.equal(id,"dk-great-northern");
          const source={url:"https://greatnorthern.dk/en/spa/aqua-spa/",checkedAt:"2026-12-30T04:21:56.199Z"};
          section.pools=[["Infinity Pool",32],["Isbad",6],["Varmt bad",40]].map(([name,value])=>({name,kind:"leisure",temperature:[value,value],temperatureSource:source}));
          section.sources.poolMeasurements=source;
          delete section.poolCount;
        } else if (rule.jesperhusGeometry) {
          assert.equal(id,"dk-jesperhus");
          const source={url:"https://www.jesperhus.dk/aktiviteter/feriecenter/badeland/",checkedAt:"2026-12-30T06:03:49.266Z"};
          section.pools=[{name:"Børnebassin",kind:"leisure",temperature:[28,28],temperatureSource:source},
            {name:"Soppebassin",kind:"leisure",temperature:[32,32],temperatureSource:source},
            {name:"Spabad",kind:"leisure",temperatureApproximate:37,temperatureSource:source}];
          section.sources.poolMeasurements=source;
          delete section.poolCount;
        } else if (rule.fordehusetNamedExpansion116) {
          assert.equal(id,"no-fordehuset-svommehall");
          section.pools=[{name:"Svømmebasseng",kind:"lap",length:25,width:12.5,temperatureApproximate:27,
            temperatureSource:{url:"https://www.medley.no/dokumenter/innbydelser/2026/Juni/20260606FOrdeILSymjingMinisprintenI.pdf",checkedAt:"2027-01-01T13:49:16.410Z"}}];
          section.sources.poolMeasurements={url:"https://www.sunnfjord.kommune.no/_f/p1/i6f9a0d13-bb66-42dc-b99f-76cc912e0fb6/okonomiplan-2021-2024-ajourfort-i-samsvar-med-kommunestyrevedtak.pdf",checkedAt:"2026-12-31T13:15:01.216Z"};
          delete section.poolCount;
        } else if (rule.froyaTherapyExpansion) {
          assert.equal(id,"no-froya-svommehall");
          section.pools=[{name:"Hovedbasseng",kind:"lap",length:25}];
          section.sources.poolMeasurements={url:"https://visitfroya.no/opplevelser/sv%C3%B8mmehallen",checkedAt:"2026-12-31T13:32:42.222Z"};
          delete section.poolCount;
        } else if (rule.elverumChildExpansion) {
          assert.equal(id,"no-elverum-svommehall");
          section.pools=[{name:"Svømmebasseng",length:25,width:12.5,temperatureApproximate:27,
            temperatureSource:{url:"https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205ElverumSvOmmingJulesvOm2026I.pdf",checkedAt:"2027-01-01T13:36:49.717Z"}}];
          section.sources.poolMeasurements={url:rule.url,checkedAt:"2026-12-30T07:58:20.624Z"};
          delete section.poolCount;
        } else if (rule.kellersExpansion) {
          assert.equal(id,"dk-kellers-park");
          const source={url:"https://www.comwell.com/hoteller/comwell-hotel-kellers-park/spa",checkedAt:"2026-12-30T04:23:15.253Z"};
          section.pools=[{name:"Varmvandspool",kind:"leisure",temperature:[32,32],temperatureSource:source},
            {name:"Udendørs boblebad",kind:"leisure",temperature:[38,38],temperatureSource:source}];
          section.sources.poolMeasurements=source;
          delete section.poolCount;
        } else if (rule.inventory?.length === 0) delete section.sources.poolMeasurements;
        else section.sources.poolMeasurements = { url: rule.url, checkedAt: before };
        const apply = date => applyNordicPoolReview(market, facility, section, entry, date);
        const initial = structuredClone(section);
        assert.equal(apply(before), false, id);
        assert.deepEqual(section, initial);
        // Verify a superseded evidence edition during its own valid
        // observation period; a later independently verified edition of
        // the same basin may otherwise win on an unproven test basin.
        const observed = new Date(Math.max(Date.parse(after), Date.parse(rule.checkedAt),
          rule.norwegianSpaInventory126&&id==="no-son-spa" ? Date.parse(rule.supplementalOwner.checkedAt) : 0)).toISOString();
        if (Date.parse(rule.checkedAt) > Date.parse(after)) {
          const early = new Date(Date.parse(rule.checkedAt)-1).toISOString();
          assert.equal(isNordicReviewDestination(market,facility,section,entry,rule,early),false,id);
          assert.ok(!nordicReviewedArticles(market,facility,early,true).some(page=>page.rules.includes(rule)),id);
        }
        const at = rule.until && Date.parse(rule.until) <= Date.parse(observed)
          ? new Date(Date.parse(rule.until) - 1).toISOString() : observed;
        assert.equal(apply(at), true, id);
        const result = structuredClone(section);
        if(rule.froyaTherapyExpansion){assert.deepEqual(section.pools.slice(0,1),initial.pools);assert.deepEqual(section.sources.poolMeasurements,initial.sources.poolMeasurements);}
        if(rule.fordehusetNamedExpansion116){
          assert.deepEqual(section.pools,[...initial.pools,{name:"Stupebasseng",kind:"diving"},{name:"Barnebasseng",kind:"leisure"}]);
          assert.deepEqual(section.sources.poolMeasurements,initial.sources.poolMeasurements);
        }
        if(rule.elverumChildExpansion) assert.deepEqual(section.pools.slice(0,1),initial.pools,id+" independent predecessor basin");
        if (rule.kellersExpansion) assert.deepEqual(section.pools.slice(0,2),initial.pools,id+" independent predecessor basins");
        if (rule.jesperhusGeometry) assert.deepEqual(section.pools.slice(0,3),initial.pools,id+" independent predecessor temperatures");
        assert.equal(apply(at), false, id);
        assert.deepEqual(section, result, id);
        if (at !== observed) {
          // A newer edition may not restamp the already proven historical
          // basin through a static seed application.
          assert.equal(apply(observed), false, id);
          assert.deepEqual(section, result, id);
          assert.ok(!nordicReviewedArticles(market, facility, rule.until, true)
            .some(page => page.rules.includes(rule)), id);
        }
        for (const observation of rule.pools) {
          const pool = section.pools.find(p => p.name === observation.name);
          assert.ok(pool, id + " " + observation.name);
          // An unchanged sibling without geometry is deliberately retained,
          // not represented as a new measurement from the reviewed page.
          const priorBasin = (rule.geometryPrior??rule.unmeasuredPrior)?.find(p => p.name === observation.name);
          const newGeometry = ["measuredLength","width","depth","depthMaximum","depthApproximate","swimLength"].filter(key => observation[key] !== undefined);
          if (rule.unmeasuredPrior&&priorBasin&&!observation.proof) {
            assert.deepEqual(pool,priorBasin,id+" unchanged independently named basin");
          } else if (!rule.geometryPrior || newGeometry.some(key =>
            !isDeepStrictEqual(priorBasin?.[key === "measuredLength" ? "length" : key], observation[key]))) {
            assert.ok(typeof observation.proof === "string" && observation.proof.length > 4, id + " " + observation.name);
          } else if (newGeometry.length && !observation.proof) {
            assert.ok(rule.geometryPriorSource?.url === rule.url, id + " unchanged geometry must retain its exact source");
          }
          if (observation.quantity) assert.equal(pool.quantity, observation.quantity);
          const source = { url: rule.url, checkedAt: rule.checkedAt };
          for (const field of ["temperature", "temperatureApproximate", "temperatureRangeApproximate", "temperatureMinimum", "lanes",
            "measuredLength", "width", "depth", "depthMaximum", "depthApproximate", "swimLength"]) {
            if (observation[field] === undefined) continue;
            const key = field === "measuredLength" ? "length" : field;
            assert.deepEqual(pool[key], observation[field], id + " " + key);
            const evidence = ["length", "width", "depth", "depthMaximum", "depthApproximate", "swimLength"].includes(key) ? section.sources.poolMeasurements :
              pool[(["temperatureApproximate", "temperatureRangeApproximate"].includes(key) ? "temperature" : key) + "Source"];
            assert.deepEqual(evidence, source, id);
          }
        }
      }
    }
  });
}

test("A changed pool inventory or source correction cannot gain an unrelated temperature", () => {
  const owner = denmark.facilities.find(f => f.id === "dk-dgi-huset-aabybro");
  const facility = structuredClone(owner);
  const section = facility.sections[0];
  const entry = { facility: owner, section: owner.sections[0] };
  const existing = { url: "https://example.org/previous", checkedAt: before };
  section.pools[0].temperature = [26, 27];
  section.pools[0].temperatureSource = existing;
  section.pools.push({ name: "Other", kind: "leisure" });
  const expected = structuredClone(section);
  assert.equal(applyNordicPoolReview("dk", facility, section, entry, after), false);
  assert.deepEqual(section, expected);
  section.pools = [{ name: "25 m bassin", kind: "teaching", length: 10 }];
  section.website += "?changed";
  assert.equal(applyNordicPoolReview("dk", facility, section, entry, after), false);
  assert.equal(section.pools[0].temperatureApproximate, undefined);
});

test("Only a matching operator article can reconfirm a pool temperature or a visitor instruction", () => {
  const centre = structuredClone(denmark.facilities.find(f => f.id === "dk-dgi-huset-aabybro"));
  const section = centre.sections[0];
  const pages = nordicReviewedArticles("dk", centre, after, true);
  const known = pages.find(page => page.url === section.website);
  assert.ok(known);
  const page = structuredClone(known);
  const html = "<title>Badet</title><main><h1>Svøm en tur i DGI Badet</h1>" +
    "<p>Temperaturen ligger kontinuerligt på ca. 25,8 grader.</p>" +
    "<p>Et varmtvandsbassin, på 8 x 12 meter, med massagedyser, en temperatur på 33 grader.</p></main>";
  for (const rule of page.rules) rule.digest = nordicPageFingerprint(html, page.url).digest;
  const source = { url: page.url, checkedAt: after };
  applyNordicReviewedArticle(page, section, html, after);
  const pool = section.pools.find(p => p.name === "25 m bassin");
  assert.equal(pool.temperatureApproximate, 25.8);
  assert.deepEqual(pool.temperatureSource, source);
  const prior = structuredClone(section);
  const later = "2027-01-08T11:00:00Z";
  for (const altered of [html.replace("25,8", "26,5"), html.replace("Badet", "A different centre"),
    html.replace("<p>", "<p hidden>"), html.replace("</main>", "<p>Bassinet er lukket.</p></main>")]) {
    assert.throws(() => applyNordicReviewedArticle(page, section, altered, later), /article changed/u);
    assert.deepEqual(section, prior);
  }
  applyNordicReviewedArticle(page, section, html, later);
  assert.equal(pool.temperatureSource.checkedAt, later);
  pool.temperatureApproximate = 26;
  applyNordicReviewedArticle(page, section, html, "2027-01-12T11:00:00Z");
  assert.equal(pool.temperatureApproximate, 26);
  assert.equal(pool.temperatureSource.checkedAt, later);
  section.address += " 2";
  assert.deepEqual(nordicReviewedArticles("dk", centre, later, true), []);
});

test("The collector plans reviewed pages offline and spreads each URL over a week of half-hour runs", () => {
  const start = Date.parse("2027-01-06T00:15:00Z");
  for (const market of [denmark, norway, iceland]) {
    const byUrl = new Map();
    for (const owner of market.facilities) {
      const activeByUrl = new Map(), observed = [], expected = [];
      for (let n = 0; n < 336; n++) {
        const at = new Date(start + n * 1_800_000).toISOString();
        for (const page of nordicReviewedArticles(market.market, owner, at)) observed.push([page.sectionId,page.url,page.slot,n]);
        // A booking can become valid OR expire during the tested week.
        // Query the independent planning route at each half-hour, then
        // compute due slots ourselves; don't assume all beginning-of-week
        // routes remain valid or that future routes are absent.
        for (const page of nordicReviewedArticles(market.market, owner, at, true)) {
          assert.match(page.url, /^https:\/\//u);
          assert.equal(byUrl.get(page.url) ?? page.slot, page.slot);
          byUrl.set(page.url,page.slot);
          assert.ok(page.rules.every(rule => /^[a-f0-9]{64}$/u.test(rule.digest)
            && Date.parse(rule.checkedAt)<=Date.parse(at)
            && (!rule.from || Date.parse(at)>=Date.parse(rule.from))
            && (!rule.until || Date.parse(at)<Date.parse(rule.until))));
          const routeKey=page.sectionId+"\n"+page.url;
          const previous=activeByUrl.get(routeKey);
          if(previous)assert.equal(previous.interval,page.interval);
          activeByUrl.set(routeKey,{interval:page.interval,slot:page.slot,steps:(previous?.steps??0)+1});
          if(reviewSlot(at)%page.interval===page.slot)expected.push([page.sectionId,page.url,page.slot,n]);
        }
      }
      assert.deepEqual(observed, expected);
      for(const [routeKey,route] of activeByUrl)
        if(route.steps===336)assert.equal(observed.filter(([sectionId,url])=>sectionId+"\n"+url===routeKey).length,336/route.interval);
      assert.deepEqual(nordicReviewedArticles(market.market, owner, before, true), []);
    }
    const bySlot = Map.groupBy(byUrl.keys(), url => byUrl.get(url));
    for (const urls of bySlot.values()) assert.ok(urls.length <= Math.ceil(byUrl.size / 24) + 1);
  }
});

test("Weekly operator checks deduplicate shared pages and cap work per published cycle", () => {
  const keys = Array.from({ length: 1_000 }, (_, i) => "https://example.org/venue/" + i);
  const slots = weeklyReviewSlots([...keys, ...keys]);
  assert.deepEqual(slots, weeklyReviewSlots(keys.toReversed()));
  const counts = Map.groupBy(slots.values(), slot => slot);
  assert.equal(counts.size, 336);
  assert.equal(new Set(ticketReviewSlots(keys).values()).size, 24);
  assert.ok([...counts.values()].every(group => group.length === 2 || group.length === 3));
  assert.equal(reviewSlot("2027-01-08T01:15:00Z"), reviewSlot("2027-01-15T01:15:00Z"));
  assert.notEqual(reviewSlot("2027-01-08T01:15:00Z"), reviewSlot("2027-01-08T01:45:00Z"));
});

for (const seed of [denmark, norway, iceland]) {
  test(seed.market + " operator tariffs keep admission conditions and independent prices intact", () => {
    for (const [id, rules] of nordicTicketReviews) {
      if (!id.startsWith(seed.market + "-")) continue;
      // An operator may publish successive, non-overlapping editions of
      // the same tariff. Check every edition independently.
      const ordered = [...rules].sort((a,b)=>Date.parse(a.from ?? a.checkedAt)-Date.parse(b.from ?? b.checkedAt));
      for (let i=1;i<ordered.length;i++) {
        if(id==="no-nordnes-sjobad"&&ordered[i-1].nordnes2027Tariff===true&&ordered[i].nordnesOwnerTariff131===true)continue;
        assert.ok(ordered[i-1].until && Date.parse(ordered[i-1].until) <= Date.parse(ordered[i].from ?? ordered[i].checkedAt),id);
      }
      for (const rule of ordered) {
        // A successor tenant has its own exact destination. Exercise that
        // rule against the explicitly migrated fixture, not the former name.
        const fixture = rule.url===hiltonCurrentUrl ? structuredClone(seed) : seed;
        if (rule.url===hiltonCurrentUrl) assert.ok(migrateHiltonSpaOperator(fixture,rule.checkedAt));
        const owner = fixture.facilities.find(f => f.id === (rule.facilityId ?? id));
        const entry = { facility: owner, section: owner.sections.find(s => s.id === id) };
        const draft = structuredClone(owner);
        const section = draft.sections.find(s => s.id === id);
        publicDaySpaAccess(section);
        if(rule.nordnesOwnerTariff131===true){
          assert.equal(id,"no-nordnes-sjobad");
          const adopted=ordered.find(x=>x.nordnes2027Tariff===true),prior={...adopted.offer,url:adopted.url,checkedAt:adopted.checkedAt};
          section.admission=[structuredClone(prior)];const before=structuredClone(section),source={url:rule.url,checkedAt:rule.checkedAt};
          assert.equal(recordNordicTicket(section,rule,source),true);
          const autumn={...nordnesAdoptedAutumnOffer,url:adopted.url,checkedAt:prior.checkedAt};
          before.admission=[{...source,...rule.offer},autumn];assert.deepEqual(section,before);
          assert.equal(recordNordicTicket(section,rule,source),false);
          assert.equal(recordNordicTicket(section,adopted,{url:adopted.url,checkedAt:rule.checkedAt},false),false);
          assert.equal(recordNordicTicket(section,adopted,{url:adopted.url,checkedAt:rule.checkedAt},true),true);
          before.admission[1].checkedAt=rule.checkedAt;assert.deepEqual(section,before);
          continue;
        }
        if(rule.forestStanding145===true){
          assert.equal(id,"is-skogarbod");
          const source={url:rule.url,checkedAt:rule.checkedAt},early=new Date(Date.parse(rule.checkedAt)-1).toISOString();
          delete section.admission;
          assert.equal(applyNordicTicketReview(seed.market,draft,section,entry,source.checkedAt),false);
          section.admission=[structuredClone(rule.previous)];
          const prior=structuredClone(section);
          assert.equal(applyNordicTicketReview(seed.market,draft,section,entry,early),false);
          assert.deepEqual(section,prior);
          assert.equal(applyNordicTicketReview(seed.market,draft,section,entry,source.checkedAt),true);
          prior.admission=[{...source,...rule.offer}];assert.deepEqual(section,prior);
          assert.equal(recordNordicTicket(section,rule,source),false);
          section.admission[0].prices=["Independent correction"];
          const changed=structuredClone(section),later={...source,checkedAt:new Date(Date.parse(source.checkedAt)+1000).toISOString()};
          assert.equal(recordNordicTicket(section,rule,later,true),false);
          assert.deepEqual(section,changed);
          continue;
        }
        if(rule.sagenePass123===true){
          assert.equal(seed.market,"no");assert.equal(id,"no-sagene-folkebad");
          const historical=ordered.find(candidate=>candidate!==rule);
          assert.ok(historical.until&&Date.parse(historical.until)<Date.parse(rule.checkedAt));
          const old={...historical.offer,url:historical.url,checkedAt:historical.checkedAt};
          section.admission=[structuredClone(old)];
          const original=structuredClone(section);
          const early=new Date(Date.parse(rule.checkedAt)-1).toISOString();
          assert.equal(applyNordicTicketReview(seed.market,draft,section,entry,early),false);
          assert.ok(!nordicReviewedArticles(seed.market,draft,early,true).some(page=>page.rules.includes(rule)));
          assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
          const current={...rule.offer,url:rule.url,checkedAt:rule.checkedAt};
          assert.deepEqual(section.admission,[old,current]);
          original.admission=[old,current];assert.deepEqual(section,original);
          assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:rule.checkedAt},true),false);
          const later=new Date(Date.parse(rule.checkedAt)+1000).toISOString();
          assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:later},true),true);
          assert.deepEqual(section.admission,[old,{...current,checkedAt:later}]);
          section.admission[1].prices=["Independent correction"];
          const prior=structuredClone(section);
          assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:later},true),false);
          assert.deepEqual(section,prior);
          continue;
        }
        delete section.admission;
        const apply = at => applyNordicTicketReview(seed.market, draft, section, entry, at);
        assert.equal(apply(before), false);
        if (rule.until) {
          // The expired rule must be absent at its cutoff. A successor
          // directly observed at that time (rather than a future tariff
          // requiring recheck) may legitimately supply its own static offer.
          assert.ok(!nordicReviewedArticles(seed.market, draft, rule.until, true)
            .some(page => page.rules.includes(rule)), id);
          const successor = ordered.find(candidate => candidate !== rule && !candidate.from &&
            Date.parse(candidate.checkedAt) <= Date.parse(rule.until) &&
            (!candidate.until || Date.parse(rule.until) < Date.parse(candidate.until)) &&
            isNordicReviewDestination(seed.market,draft,section,entry,candidate,rule.until));
          assert.equal(apply(rule.until), Boolean(successor), id);
          if (successor) {
            assert.deepEqual(section.admission, [{ url: successor.url, checkedAt: successor.checkedAt, ...successor.offer }], id);
            delete section.admission;
          }
        }
        section.website += "?replaced";
        assert.equal(apply(after), false);
        section.website = entry.section.website;
        // A superseded edition can end before the common test clock.
        // Test the historical rule while it was valid, not after its cutoff.
        const observed = new Date(Math.max(Date.parse(after), Date.parse(rule.checkedAt))).toISOString();
        if (Date.parse(rule.checkedAt) > Date.parse(after)) {
          const early = new Date(Date.parse(rule.checkedAt)-1).toISOString();
          assert.equal(isNordicReviewDestination(seed.market,draft,section,entry,rule,early),false,id);
          assert.ok(!nordicReviewedArticles(seed.market,draft,early,true).some(page=>page.rules.includes(rule)),id);
        }
        const at = rule.from ?? (rule.until && Date.parse(rule.until) <= Date.parse(observed)
          ? new Date(Date.parse(rule.until) - 1).toISOString() : observed);
        if (rule.from) {
          const early = new Date(Date.parse(rule.from) - 1).toISOString();
          const planned = date => nordicReviewedArticles(seed.market, draft, date, true)
            .some(page => page.rules.includes(rule));
          assert.equal(planned(early), false);
          assert.equal(planned(at), true);
          const preceding = ordered.find(candidate => candidate !== rule && !candidate.from &&
            Date.parse(candidate.checkedAt) <= Date.parse(early) &&
            (!candidate.until || Date.parse(early) < Date.parse(candidate.until)));
          // Immediately before a future edition, the previous still-valid
          // static tariff may be applied, but the future edition itself must not.
          assert.equal(apply(early), Boolean(preceding));
          if (preceding) {
            assert.deepEqual(section.admission,[{url:preceding.url,checkedAt:preceding.checkedAt,...preceding.offer}],id);
            delete section.admission;
          }
          assert.equal(apply(at), false);
          assert.equal(recordNordicTicket(section, rule, { url: rule.url, checkedAt: early }, true), false);
          assert.equal(recordNordicTicket(section, rule, { url: rule.url, checkedAt: at }, true), true, id);
        } else {
          assert.equal(apply(at), true, id);
        }
        assert.deepEqual(section.admission, [{ url: rule.url, checkedAt: rule.from ?? rule.checkedAt, ...rule.offer }], id);
        assert.ok(rule.proofs.length && rule.offer.prices.length && rule.offer.scope.trim());
        assert.equal(apply(observed), false);
        const source = { url: rule.url, checkedAt: at };
        assert.equal(recordNordicTicket(section, rule, source, true), true);
        assert.equal(section.admission[0].checkedAt, at);
        section.admission[0].prices = ["Independent correction"];
        const prior = structuredClone(section);
        assert.equal(recordNordicTicket(section, rule, source, true), false);
        assert.deepEqual(section, prior);
      }
    }
  });
}

test("First basin inventories only refresh as a complete, unchanged measurement set", () => {
  const [review] = nordicPoolReviews.get("no-jessheimbadet");
  const source = { url: review.url, checkedAt: review.checkedAt };
  const create = { id: review.sectionId, sources: {}, pools: [] };
  assert.equal(recordNordicPoolReview(create, review, source), true);
  assert.deepEqual(create.pools[0].depth, [1.85, 1.85]);
  assert.equal(create.pools[0].lanes, 8);
  assert.equal(create.pools[0].width, 21);
  const later = { url: source.url, checkedAt: after };
  const fresh = structuredClone(create);
  assert.equal(recordNordicPoolReview(fresh, review, later, true), true);
  assert.deepEqual(fresh.sources.poolMeasurements, later);
  assert.deepEqual(fresh.pools[0].lanesSource, later);
  for (const edit of [
    section => { section.pools[0].depth[1] = 2; },
    section => { section.pools[0].lanes = 4; },
    section => { section.pools[0].temperature = [26, 26]; },
    section => { section.pools[0].width = 15; },
    section => { section.pools[0].temperatureSource = { ...source, url: source.url + "/other" }; },
    section => { section.pools.pop(); },
    section => { section.poolCount = 10; },
    section => { section.sources.poolMeasurements = { ...source, url: source.url + "/other" }; },
  ]) {
    const changed = structuredClone(create);
    edit(changed);
    const expected = structuredClone(changed);
    assert.equal(recordNordicPoolReview(changed, review, later, true), false);
    assert.deepEqual(changed, expected);
  }
  const [stord] = nordicPoolReviews.get("no-stord-svommehall");
  const unknown = { id: stord.sectionId, sources: {}, pools: [] };
  assert.equal(recordNordicPoolReview(unknown, stord, { url: stord.url, checkedAt: stord.checkedAt }), true);
  assert.equal(unknown.pools[0].length, 25);
  assert.equal(unknown.pools[0].kind, undefined);
});

test("A matching draft and seed cannot overrule the venue identity captured in an operator review", () => {
  const id = "no-jessheimbadet";
  const [review] = nordicPoolReviews.get(id);
  const owner = norway.facilities.find(f => f.id === id);
  for (const edit of [
    (f, s) => { s.address += " 2"; },
    (f, s) => { s.environment = "outdoor"; },
    (f, s) => { s.reservationOnly = true; },
    (f, s) => { s.name += " annex"; },
    f => { f.name += " annex"; },
    f => { f.operator += " other"; },
    f => { f.municipalityCode = "0000"; },
  ]) {
    const seed = structuredClone(owner);
    const original = seed.sections.find(s => s.id === id);
    delete original.sources.poolMeasurements;
    original.pools = [];
    edit(seed, original);
    const draft = structuredClone(seed);
    const section = draft.sections.find(s => s.id === id);
    assert.equal(applyNordicPoolReview("no", draft, section, { facility: seed, section: original }, after), false);
    assert.deepEqual(section, original);
    assert.ok(!nordicReviewedArticles("no", draft, after, true).some(page => page.url === review.url));
  }
});

test("Jessheimbadet visitor directions replace only the known directory point and retain scheduled reviews", () => {
  const facility = norway.facilities.find(f => f.id === "no-jessheimbadet");
  const entry = { facility, section: facility.sections[0] };
  const draft = structuredClone(facility);
  const section = draft.sections[0];
  const apply = at => applyJessheimLocation(draft, section, entry, at);
  assert.equal(apply(before), false);
  section.location[0] += 0.001;
  assert.equal(apply(after), false);
  section.location = [...entry.section.location];
  section.sources.location = { url: section.website, checkedAt: before };
  assert.equal(apply(after), false);
  delete section.sources.location;
  const pages = nordicReviewedArticles("no", draft, after, true);
  assert.ok(pages.some(page => page.keys.includes("admission")));
  assert.equal(apply(after), true);
  assert.equal(section.address, "Kanalvegen 100, 2069 Jessheim");
  assert.deepEqual(section.location, [60.1483297, 11.1912798]);
  assert.equal(section.sources.location.url, "https://www.jessheimbadet.no/faq/");
  assert.deepEqual(nordicReviewedArticles("no", draft, after, true), pages);
  assert.equal(apply(after), false);
  section.location[0] += 0.001;
  assert.deepEqual(nordicReviewedArticles("no", draft, after, true), []);
});

test("An identical published temperature can gain missing proof, never a conflicting one", () => {
  const [review] = nordicPoolReviews.get("dk-arrild-svoemmehal");
  const rule = review.pools.find(pool => pool.documentedTemperature);
  const proof = { url: review.url, checkedAt: review.checkedAt };
  const clean = { id: review.sectionId, sources: {}, pools: [{ name: rule.name, kind: rule.kind, temperature: [34, 34] }] };
  for (const edit of [
    section => { section.pools[0].temperature = [33, 35]; },
    section => { section.pools[0].temperatureMinimum = 32; },
    section => { section.pools[0].temperatureSource = { url: "https://example.org/", checkedAt: before }; },
    section => { section.sources.poolMeasurements = { url: review.url, checkedAt: after }; },
  ]) {
    const changed = structuredClone(clean);
    edit(changed);
    const previous = structuredClone(changed);
    assert.equal(recordNordicPoolReview(changed, review, proof), false);
    assert.deepEqual(changed, previous);
  }
  assert.equal(recordNordicPoolReview(clean, review, proof), true);
  assert.deepEqual(clean.pools[0].temperatureSource, proof);
  assert.deepEqual(clean.pools[0].temperature, [34, 34]);
});

test("Only a new article match may replace a rechecked, otherwise identical old ticket", () => {
  const review = [...nordicTicketReviews.values()].flat().find(rule => rule.previous && !rule.from);
  const old = { ...review.previous, checkedAt: "2027-01-03T08:30:00Z" };
  const draft = { id: review.sectionId, admission: [old] };
  const fresh = { url: review.url, checkedAt: "2027-01-03T09:00:00Z" };
  assert.equal(recordNordicTicket(draft, review, fresh), false);
  assert.equal(recordNordicTicket(draft, review, { ...fresh, checkedAt: after }, true), false);
  const changed = structuredClone(draft);
  changed.admission[0].terms = ["Independent correction"];
  assert.equal(recordNordicTicket(changed, review, fresh, true), false);
  assert.deepEqual(draft.admission, [old]);
  assert.equal(recordNordicTicket(draft, review, fresh, true), true);
  assert.deepEqual(draft.admission, [{ ...fresh, ...review.offer }]);
});

test("Dampsaga ties the association description to the member link and street address", () => {
  const url = "https://badelandene.no/badeland/dampsaga-bad-gym/";
  const html = '<title>Dampsaga Bad &amp; Gym | Badelandene</title>' +
    '<body class="content-name-dampsaga-bad-gym"><div class="container-main"><header>' +
    '<h1>Dampsaga Bad &amp; Gym</h1><p class="lead">Trimrom og velværeavdeling</p></header>' +
    '<p>Sagmesterveien 2B 7725 Steinkjer</p><a href="http://dampsaga-bad.no/">Dampsaga</a></div></body>';
  const proof = reviewedArticleFingerprint(html, url);
  assert.match(proof.text, /Trimrom og velværeavdeling/u);
  assert.notEqual(reviewedArticleFingerprint(html.replace("Trimrom og", "Stengt"), url).digest, proof.digest);
  assert.notEqual(reviewedArticleFingerprint(html.replace("2B", "3"), url).digest, proof.digest);
  assert.doesNotMatch(reviewedArticleFingerprint(html.replace("<header>", "<header hidden>"), url).text, /Trimrom/u);
  assert.throws(() => reviewedArticleFingerprint(html.replace("dampsaga-bad.no", "example.org"), url));
  assert.doesNotMatch(reviewedArticleFingerprint(html, "https://example.org/").text, /Trimrom/u);
});

test("Only a labelled, openable city answer reaches the reviewed pool article", () => {
  const url = "https://alesund.kommune.no/kultur-idrett-og-fritid/idrett-friluftsliv-og-fysisk-aktivitet/svommehallar/";
  const make = (name, id, proof) => '<div class="faq"><div class="divFaqSporsmal">' +
    '<button type="button" class="js-toggle-faq-button" aria-expanded="false" aria-controls="' + id + '">' +
    '<span>' + name + '</span></button></div><div class="divFaqSvar" aria-hidden="true" id="' + id + '">' + proof + '</div></div>';
  const main = make("Moa svømmehall", "moa-swim", "Varmebasseng med rullestolrampe");
  const other = make("Håp i havet, Finnøy", "finnoy", "Dampbad og trimrom");
  const html = '<title>Svømmeanlegg</title><article class="artikkel"><div class="faqWrapper js-faq">' +
    main + other + '</div></article>';
  const page = reviewedArticleFingerprint(html, url);
  assert.match(page.text, /Varmebasseng med rullestolrampe/u);
  assert.doesNotMatch(page.text, /Dampbad og trimrom/u);
  assert.doesNotMatch(nordicPageFingerprint(html, url).text, /rullestolrampe/u);
  assert.notEqual(reviewedArticleFingerprint(html.replace("med rullestolrampe", "stengt"), url).digest, page.digest);
  for (const changed of [html.replace(main, main + main), html.replace('id="moa-swim"', 'id="other"'),
    html.replace("Moa svømmehall", "Annen svømmehall"), html.replace("<button ", "<button disabled ")]) {
    assert.throws(() => reviewedArticleFingerprint(changed, url));
  }
  assert.doesNotMatch(reviewedArticleFingerprint(html.replace('id="moa-swim"', 'id="moa-swim" hidden'), url).text,
    /rullestolrampe/u);
});

test("The Avedøre tabs keep the complete published price list and reject missing panels", () => {
  const url = "https://aic.hvidovre.dk/svoemmehallen";
  const make = (heading, label, name, notes) => '<div class="section"><div class="section-header">' +
    '<span role="button" aria-controls="' + name + '">' + heading + '</span></div>' +
    '<div class="section-body" id="' + name + '">' + notes.map(note =>
      '<div role="tabpanel" aria-hidden="true" aria-label="' + label + '">' + note + '</div>').join("") + '</div></div>';
  const labels = ["Kort", "Børn", "Voksne", "Pensionister", "Vilkår", "Gyldighed", "Betaling", "Forbehold"];
  const html = '<title>Svømmehallen</title><div class="accordion-and-tabs">' +
    make("Billetpriser", "Priser", "rates", labels) +
    make("Bassiner, saunaer, spa, dampkabine mm", "Bassiner mm", "pools", ["25 meter bassin"]) +
    make("Ordensregler i svømmehallen", "Praktiske oplysninger", "rules", ["Børn under 7 år"]) +
    make("Salg", "Salg", "store", ["Tilbud i butikken"]) + '</div>';
  const page = reviewedArticleFingerprint(html, url);
  for (const term of [...labels, "25 meter bassin", "Børn under 7 år"]) assert.ok(page.text.includes(term));
  assert.doesNotMatch(page.text, /Tilbud i butikken/u);
  assert.notEqual(reviewedArticleFingerprint(html.replace("Vilkår", "Nye vilkår"), url).digest, page.digest);
  assert.throws(() => reviewedArticleFingerprint(html.replace('aria-label="Priser"', 'aria-label="Udgår"'), url));
  assert.throws(() => reviewedArticleFingerprint(html.replace('id="rates"', 'id="rates2"'), url));
});

test("Haslev keeps the accessibility source and distinct event instructions without duplicate links", () => {
  const centre = denmark.facilities.find(f => f.id === "dk-haslev-svoemmehal");
  const entry = { facility: centre, section: centre.sections[0] };
  const draft = structuredClone(centre);
  const section = draft.sections[0];
  const existing = structuredClone(section.visit.links);
  const apply = () => applyNordicVisitorReview("dk", draft, section, entry, after);
  assert.equal(apply(), true);
  assert.match(section.visit.notes[0], /selvhjulpen/u);
  assert.match(section.sources.visit.url, /generel-information\/handicap$/u);
  const link = section.visit.links.at(-1);
  assert.match(link.url, /foedselsdag-klassearrangement-mm$/u);
  assert.match(link.title, /medbring selv/u);
  assert.deepEqual(section.visit.links.slice(0, -1), existing);
  link.title = "Original event title";
  assert.equal(apply(), false);
  assert.deepEqual(section.visit.links, [...existing, { title: "Original event title", url: link.url }]);
});

test("the live Odense harbour thermometer cannot invalidate unchanged prices or hide new restrictions", () => {
  const url = "https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad";
  const article = (reading, terms = "Gratis adgang") =>
    '<title>Information om Odense Havnebad</title><h1>Odense Havnebad</h1>' +
    '<div class="col-sm-4"><small>Vandtemperaturen lige nu</small><h3>' + reading + "</h3></div><p>" + terms + "</p>";
  const digest = html => reviewedArticleFingerprint(html, url).digest;
  assert.equal(digest(article("7,3° C")), digest(article("7,2° C")));
  assert.notEqual(digest(article("7,3° C")), digest(article("7,2° C", "Kun for medlemmer")));
  assert.throws(() => digest(article("7,2° C Fra 10 kr.")), /Odense/u);
  assert.throws(() => digest(article("<del>7,2° C</del>")), /Odense/u);
  assert.throws(() => digest(article("7° C").repeat(2)), /Odense/u);
  const timetable = (week, row) => article("7,3° C") +
    '<div id="week-carousel"><div class="carousel-inner"><div class="item"><h3>Uge: ' + week +
    '</h3><ul class="opening-hours"><li class="open-hours-day">' + row + "</li></ul></div></div></div>";
  const monday = digest(timetable(53, "mandag (28/12) 06:00 - 09:30"));
  assert.equal(monday, digest(timetable(1, "mandag (04/01) 08:00 - 10:30")));
  assert.notEqual(monday, digest(timetable(1, "mandag (04/01) 08:00 - 10:30 20 kr.")));
});

test("Fýri's new English title must accompany its own heading and visible sauna and relaxation room", () => {
  const facility = norway.facilities.find(candidate => candidate.id === "no-fyri-pool-club");
  const section = structuredClone(facility.sections[0]);
  const rule = amenityPages("no", facility).find(page => page.url === "https://fyrinorway.com/pool-club/");
  const html = "<title>Pool Club in Hemsedal | Fýri Resort</title><h1>Fýri Resort Pool Club</h1>" +
    "<p>Heated pools, sauna, and 35°C water with the mountains all around.</p>" +
    "<p>Pool Club: heated pools indoors and out, a sauna, a relaxation room, and music playing</p>";
  section.amenities = {};
  for (const [invalid, error] of [
    [html.replace("Hemsedal", "Oslo"), /identity/u],
    [html.replace("Fýri Resort Pool Club", "Pool Club"), /identity/u],
    [html.replace("<p>", "<p hidden>"), /sauna/u],
    [html.replace("a relaxation room", "coffee"), /relaxArea/u]
  ]) {
    assert.throws(() => applyAmenityPage(rule, section, invalid, after), error);
    assert.deepEqual(section.amenities, {});
  }
  applyAmenityPage(rule, section, html, after);
  const known = { available: true, source: { url: rule.url, checkedAt: after } };
  assert.deepEqual(section.amenities, { sauna: known, relaxArea: known });
  section.amenities.sauna = { available: false, source: { url: rule.url, checkedAt: before } };
  applyAmenityPage(rule, section, html, after);
  assert.equal(section.amenities.sauna.available, false);
});

test("Thy's approximate lap-pool temperature corrects only the same unproven point estimate", () => {
  const sectionId = "dk-thyhallens-svoemmecenter";
  const review = nordicPoolReviews.get(sectionId).find(item => item.url === "https://www.thyhallen.dk/faciliteter/svoemmecenter");
  const source = { url: review.url, checkedAt: after };
  const make = changes => ({
    id: sectionId, sources: { poolMeasurements: { url: review.website, checkedAt: before } },
    pools: [{ name: "25-meter bassin", kind: "lap", length: 25, temperature: [27, 27], ...changes }]
  });
  const corrected = make({});
  assert.equal(recordNordicPoolReview(corrected, review, source), true);
  assert.equal(corrected.pools[0].temperature, undefined);
  assert.equal(corrected.pools[0].temperatureApproximate, 27);
  assert.deepEqual(corrected.pools[0].temperatureSource, source);
  assert.equal(recordNordicPoolReview(corrected, review, source), false);
  for (const prior of [
    { temperature: [26, 27] }, { temperature: [28, 28] }, { temperatureSource: source },
    { temperatureMinimumSource: source }, { temperatureMinimum: 25 }, { temperatureRangeApproximate: [26, 28] },
    { length: 50 }, { name: "Børnebassin" }
  ]) {
    const section = make(prior);
    assert.equal(recordNordicPoolReview(section, review, source), false);
    assert.deepEqual(section, make(prior));
  }
  const newer = make({});
  newer.sources.poolMeasurements.checkedAt = "2027-01-02T00:00:00Z";
  assert.equal(recordNordicPoolReview(newer, review, source), false);
  assert.equal(recordNordicPoolReview(make({}), review, { ...source, url: review.website }), false);
});

test("Vesthimmerland keeps the warm pool's own temperature source when the 50 m and children's pools arrive", () => {
  const sectionId = "dk-aars-svoemmehal";
  const review = nordicPoolReviews.get(sectionId).find(rule => rule.preservedTemperature);
  const prior = review.preservedTemperature;
  const evidence = { url: prior.source.url, checkedAt: prior.checkedAt };
  const make = () => ({
    id: sectionId,
    pools: [{ ...structuredClone(prior.basin), temperatureSource: evidence }],
    sources: { poolMeasurements: structuredClone(prior.source) }
  });
  const source = { url: review.url, checkedAt: review.checkedAt };
  for (const change of [
    section => { section.pools[0].length = 10; },
    section => { section.pools[0].temperature = [33, 35]; },
    section => { delete section.pools[0].temperatureSource; },
    section => { section.sources.poolMeasurements.checkedAt = after; },
    section => { section.pools.push({ name: "Separate pool" }); }
  ]) {
    const section = make();
    change(section);
    const beforeChange = structuredClone(section);
    assert.equal(recordNordicPoolReview(section, review, source), false);
    assert.deepEqual(section, beforeChange);
  }
  const section = make();
  assert.ok(recordNordicPoolReview(section, review, source));
  assert.deepEqual(section.pools.map(pool => pool.name),
    ["Varmtvandsbassin", "Svømmebassin (ofte delt i 23 og 25 m)", "Børnebassin"]);
  assert.equal(section.pools[1].length, 50);
  assert.deepEqual(section.pools[2].depth, [0.2, 0.4]);
  assert.ok(recordNordicPoolReview(section, review, { ...source, checkedAt: after }, true));
  assert.deepEqual(section.pools[0], make().pools[0]);
  assert.equal(section.pools[1].temperatureSource.checkedAt, after);
  section.pools[2].depth = [0.2, 0.5];
  assert.equal(recordNordicPoolReview(section, review, { ...source, checkedAt: "2027-01-02T00:00:00Z" }, true), false);
  assert.equal(section.pools[1].temperatureSource.checkedAt, after);
});

test("Sportium annual temperature excludes a seasonal target and retains independent observations", () => {
  const id = "dk-sportium-svoemmehal";
  const review = nordicPoolReviews.get(id).find(rule => rule.seasonal);
  const make = () => {
    const pools = review.inventory.map(name => ({ name }));
    pools[3] = structuredClone(review.seasonal.basin);
    return { id, pools, sources: { poolMeasurements: structuredClone(review.seasonal.source) } };
  };
  assert.match(review.seasonal.proof, /Fra maj til oktober.+cirka 22 °C/u);
  const source = { url: review.url, checkedAt: review.checkedAt };
  const section = make();
  assert.equal(recordNordicPoolReview(section, review, source), true);
  assert.equal(section.pools[3].temperature, undefined);
  assert.equal(section.pools[3].length, 12.5);
  assert.deepEqual(section.pools.at(-1).temperature, [35, 35]);
  assert.equal(recordNordicPoolReview(section, review, source), false);
  for (const updated of [
    { temperature: [22, 23] }, { temperature: [20, 20] }, { temperatureSource: source },
    { name: "New outdoor pool" }, { length: 10 }
  ]) {
    const changed = make();
    Object.assign(changed.pools[3], updated);
    const prior = structuredClone(changed.pools[3]);
    recordNordicPoolReview(changed, review, source);
    assert.deepEqual(changed.pools[3], prior);
  }
});

test("Sel and Hammerfest tariff rechecks continue after timetable expiry without changing the last good hours", async () => {
  const ids = ["no-breidablikk-svommebasseng", "no-isbjornhallen", "no-heidal-svommehall", "no-otta-svommehall"];
  const catalogue = structuredClone(norway);
  delete catalogue.cardThumbnails;
  catalogue.facilities = catalogue.facilities.filter(f => ids.includes(f.id));
  const now = new Date("2027-02-01T08:30:00Z");
  const plan = async sample => {
    const planned = [];
    await refreshNordicCatalogue(sample, { now, plan: (...args) => planned.push(args), report() {},
      fetchImpl: () => assert.fail("Planning did not require a live request") });
    return planned;
  };
  const routes = await plan(catalogue);
  for (const id of ids) {
    const [review] = nordicTicketReviews.get(id);
    const tariffs = routes.filter(([key, , adapter]) => key === id && adapter === "nordicReviewedArticle");
    assert.ok(tariffs.some(([, , , url, keys]) => url === review.url && keys.includes("admission")), id);
    assert.ok(!routes.some(([key, , adapter]) => key === id && ["hammerfest", "selPools"].includes(adapter)), id);
  }
  const drift = structuredClone(catalogue);
  for (const facility of drift.facilities) facility.sections[0].website += "?changed";
  assert.ok(!(await plan(drift)).some(([, , adapter]) => adapter === "nordicReviewedArticle"));
  const [sample] = catalogue.facilities;
  const [review] = nordicTicketReviews.get(sample.id);
  const event = nordicReviewedArticles("no", sample, now.toISOString(), true).find(page => page.url === review.url);
  const slots = (event.slot - reviewSlot(now.toISOString()) % event.interval + event.interval) % event.interval;
  now.setTime(now.getTime() + slots * 1_800_000);
  const requested = [];
  const result = await refreshNordicCatalogue(catalogue, { now, report() {}, download: async url => {
    requested.push(url);
    return "<title>Moved</title><p>Temporary page</p>";
  } });
  assert.ok(requested.includes(review.url));
  for (const beforeFacility of catalogue.facilities) {
    const afterFacility = result.facilities.find(candidate => candidate.id === beforeFacility.id);
    assert.deepEqual(afterFacility.sections[0].hours, beforeFacility.sections[0].hours);
    assert.deepEqual(afterFacility.sections[0].admission, beforeFacility.sections[0].admission);
  }
});

test("Reykjavík EDITION prices keep the exact booking conditions when Marriott's copyright year rolls over", () => {
  const url = "https://www.marriott.com/en-us/hotels/rekeb-the-reykjavik-edition/experiences/";
  const markup = '<title>Curated Experiences | The Reykjavik EDITION</title><main id="main">' +
    '<p>Spa access is available to guests aged 18 and over, with an access fee of ISK 4,350 for hotel guests and ISK 10,000 for non-hotel guests.</p>' +
    '<div class="footer"><div class="mt-copyright-component__copyright-text">' +
    "<p>© 1996 – 2026 Marriott International, Inc. All rights reserved. Marriott Proprietary Information</p></div></div></main>";
  const digest = html => reviewedArticleFingerprint(html, url).digest;
  const next = markup.replace("2026", "2027");
  assert.equal(digest(next), digest(markup));
  for (const [from, to] of [["18 and over", "20 and over"], ["4,350", "4,900"], ["10,000", "11,000"],
    ["All rights reserved.", "Advance booking required."], ["2027", "<s>2027</s>"], ["footer", "old-footer"]]) {
    assert.notEqual(digest(next.replace(from, to)), digest(markup));
  }
});

test("Aabenraa fills empty notes only for the unchanged operator link and booking pair", () => {
  for (const id of ["dk-roedekro-svoemmehal", "dk-tinglev-svoemmehal"]) {
    const rule = danishVisitorReviews.find(item => item.sectionId === id && item.emptyVisit);
    const prior = rule.emptyVisit;
    const source = { url: rule.url, checkedAt: rule.checkedAt };
    const original = {
      visit: { notes: [], links: prior.links },
      sources: { visit: prior.source },
      amenities: {},
    };
    const section = structuredClone(original);
    assert.equal(recordNordicVisitorFacts(section, rule, source), true);
    assert.deepEqual(section.visit.links, prior.links);
    assert.deepEqual(section.visit.notes, [rule.note]);
    assert.deepEqual(section.sources.visit, source);
    for (const modify of [
      draft => { draft.visit.notes = ["Independent guidance"]; },
      draft => { draft.visit.links[1].url += "?changed"; },
      draft => { draft.sources.visit.checkedAt = after; },
      draft => { draft.sources.visit.url += "?changed"; },
    ]) {
      const current = structuredClone(original);
      modify(current);
      const stable = structuredClone(current);
      assert.equal(recordNordicVisitorFacts(current, rule, source), false);
      assert.deepEqual(current, stable);
    }
  }
});

test("Øygarden keeps its two public pools distinct when a single municipal inventory covers both", async () => {
  const centre = id => structuredClone(norway.facilities.find(facility => facility.id === id));
  const first = centre("no-hjeltefjorden-arena-svommehall");
  const second = centre("no-agotnes");
  const article = facility => nordicReviewedArticles("no", facility, after, true).find(page => page.readDocument);
  const a = article(first);
  const b = article(second);
  assert.equal(a.url, b.url);
  assert.equal(a.slot, b.slot);
  assert.ok(a.rules.every(rule => rule.pdfPage === 18));
  assert.deepEqual(new Set(a.keys), new Set(["dimensions", "sauna", "divingTower"]));
  assert.deepEqual(b.keys, ["dimensions"]);
  const bytes = Buffer.from("%PDF-1.6\nReviewed Øygarden inventory\n%%EOF");
  const digest = createHash("sha256").update(bytes).digest("hex");
  const withDigest = page => ({ ...page, rules: page.rules.map(rule => ({ ...rule, digest })) });
  const reply = (url, headers = { "content-type": "application/pdf" }) =>
    Object.defineProperty(new Response(bytes, { headers }), "url", { value: url });
  const result = await a.readDocument(a.url, async () => reply(a.url));
  assert.deepEqual(Buffer.from(result), bytes);
  for (const invalid of [
    () => reply(a.url + "?other"),
    () => reply(a.url, { "content-type": "text/html" }),
    () => reply(a.url, { "content-type": "application/pdf", refresh: "0" }),
  ]) {
    await assert.rejects(a.readDocument(a.url, async () => invalid()), /Unverified Nordic visitor document/);
  }
  const section = first.sections[0];
  const old = structuredClone(section);
  const page = withDigest(a);
  for (const wrong of [
    { ...page, url: page.url + "?other" },
    { ...page, rules: withDigest(b).rules },
  ]) assert.throws(() => applyNordicReviewedArticle(wrong, section, result, after), /changed/);
  assert.throws(() => applyNordicReviewedArticle(page, section, result.slice(0, -1), after), /changed/);
  assert.deepEqual(section, old);
  applyNordicReviewedArticle(page, section, result, after);
  const other = second.sections[0];
  applyNordicReviewedArticle(withDigest(b), other, result, after);
  assert.equal(section.pools[0].length, 25);
  assert.equal(other.pools[0].length, 25);
  assert.equal(section.amenities.divingTower.available, true);
  assert.equal(section.amenities.sauna.available, true);
  assert.ok(other.amenities.divingTower?.available == null);
  assert.ok(other.amenities.sauna?.available == null);
});

test("Laugaskarði needs a fresh matching 2027 fee document before replacing the 2026 resident discount", () => {
  const centre = structuredClone(iceland.facilities.find(facility => facility.id === "is-sundlaugin-laugaskardi"));
  const section = centre.sections[0];
  const [rule] = nordicTicketReviews.get(section.id);
  section.admission = [structuredClone(rule.previous)];
  const prior = structuredClone(section.admission);
  const before = "2026-12-31T23:59:59Z";
  const valid = "2027-01-01T00:00:00Z";
  const planned = date => nordicReviewedArticles("is", centre, date, true).find(page => page.url === rule.url);
  assert.equal(planned(before), undefined);
  const page = planned(valid);
  assert.ok(page.readDocument && rule.pdfPage === 1);
  const bytes = Buffer.from("%PDF-1.6\nFullorðnir kr. 1.540.- Börn (til 18 ára aldurs) kr. 0.-\n%%EOF");
  const verified = { ...page, rules: [{ ...rule, digest: createHash("sha256").update(bytes).digest("hex") }] };
  assert.throws(() => applyNordicReviewedArticle(verified, section, bytes, before), /changed/);
  assert.throws(() => applyNordicReviewedArticle(verified, section, bytes.slice(0, -1), valid), /changed/);
  assert.deepEqual(section.admission, prior);
  applyNordicReviewedArticle(verified, section, bytes, valid);
  assert.deepEqual(section.admission, [{ url: page.url, checkedAt: valid, ...rule.offer }]);
  assert.match(section.admission[0].prices.join(" "), /1\.540 ISK.*18 ára aldurs frítt.*67 ára og eldri frítt/);
  assert.equal(planned(rule.until), undefined);
});

test("Copenhagen 2026/27 green-time, cards, and separate baby rates stay venue-specific", () => {
  const lookup = id => nordicTicketReviews.get(id).find(rule => rule.url.endsWith("nye-priser-i-2027"));
  const ordinary = lookup("dk-emdrup-bad"), weekend = lookup("dk-oebro-hallen"), tingbjerg = lookup("dk-tingbjerg");
  const section = { id: ordinary.sectionId, admission: [structuredClone(ordinary.previous)] };
  assert.equal(recordNordicTicket(section, ordinary, { url: ordinary.url, checkedAt: after }, true), true);
  assert.match(section.admission[0].prices.join(" "), /12 klip voksen 592 kr.*609 kr/);
  assert.match(section.admission[0].prices.join(" "), /Årskort grøn tid voksen 1.202 kr.*1.236 kr/);
  assert.ok(ordinary.offer.terms.some(term => term.includes("første morgentime")));
  assert.ok(!weekend.offer.prices.some(price => price.startsWith("12 klip voksen")));
  assert.ok(weekend.offer.terms.some(term => term.includes("Særskilt billet til babybassinet")));
  assert.ok(!tingbjerg.offer.prices.some(price => price.includes("Grøn tid")));
  assert.ok(tingbjerg.offer.terms.some(term => term.includes("gælder ikke i weekenden")));
  assert.ok(!lookup("dk-sundby-bad").offer.prices.some(price => price.includes("12 klip")));
  const baby = danishVisitorReviews.find(rule => rule.sectionId === weekend.sectionId && rule.amenities?.babysim);
  assert.match(baby.visitLinkTitle, /30 minutter.*under 3 år.*booking/);
  assert.equal(baby.amenities.babysim, "Babysvømning på egen hånd Babybassinet kræver særskilt billet");
});

test("Sæby requires both 2027 posters and Badesøen prices do not reopen the outdoor season", async () => {
  const { saebyTariffArticle, saebyTariffUrl, saebyPosterNames } = await import("../scripts/danish-saeby-tariff-source.mjs");
  const directory="https://www-static.saebysvoemmebad.dk/wp-content/uploads/2026/12/";
  const html='<head><title>Priser – Sæby Svømmebad &amp; Wellness</title><link rel="canonical" href="'+saebyTariffUrl+'"></head><body><article><h1>Priser &amp; Betalingsløsninger</h1><h1>Gælder fra 1. januar 2027</h1>'+
    saebyPosterNames.map((name,i)=>'<img src="'+directory+name+'-scaled.png" alt="'+(i?name:"Design_B_Master_1_Priser_2027_Godkendt")+'" srcset="'+["-scaled.png 2037w","-1280x1810.png 1280w","-980x1386.png 980w","-480x679.png 480w"].map(s=>directory+name+s).join(", ")+'">').join("")+
    '</article></body>';
  assert.match(saebyTariffArticle(html),/^[a-f0-9]{64}$/);
  assert.throws(()=>saebyTariffArticle(html.replace("Praktiske_oplysninger_2027_Godkendt-480x679","old-price")),/poster link changed/);
  assert.throws(()=>saebyTariffArticle(html.replace("<img ","<img hidden ")),/poster link changed/);
  assert.throws(()=>saebyTariffArticle(html.replace("1. januar 2027","1. januar 2026")),/article changed/);
  const sim="2026-12-31T23:01:00Z";
  for(const id of ["dk-saeby-svoemmebad","dk-friluftsbadet-badesoeen"]){
    const f=structuredClone(denmark.facilities.find(f=>f.id===id)),s=f.sections[0],rule=nordicTicketReviews.get(id)[0];
    assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(rule)));
    const page=nordicReviewedArticles("dk",f,sim,true).find(p=>p.rules.includes(rule));
    assert.ok(page);
    const old=structuredClone(s);
    assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:after},true),false);
    assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:sim},true),true);
    assert.deepEqual(s.hours,old.hours);
    assert.deepEqual(s.closure,old.closure);
    if(id==="dk-saeby-svoemmebad"){
      assert.ok(page.readDocument);
      assert.match(s.admission[0].terms.join(" "),/76|fra kl. 14/);
      assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("missing poster"),sim),/changed/);
    }else assert.match(s.admission[0].terms.join(" "),/ikke sæsonens åbningsdatoer/);
  }
});

test("Vorbasse's live linked from-2025 poster and Falster's shared fares retain their exact scope",()=>{
  const at=after;
  for(const id of ["dk-vorbasse-svoemmehal","dk-svommecenter-falster"]){
    const f=structuredClone(denmark.facilities.find(f=>f.id===id)),s=f.sections[0],r=nordicTicketReviews.get(id)[0];
    const p=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
    assert.ok(p);
    const old=structuredClone(s);
    assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:at},true),true);
    assert.deepEqual(s.hours,old.hours);
    if(id==="dk-vorbasse-svoemmehal"){
      assert.ok(p.readDocument);
      assert.match(s.admission[0].scope,/gældende fra 1. januar 2025/);
      assert.match(s.admission[0].terms.join(" "),/voksen 2 klip.*2027-ændringer er endnu ikke bekræftet/);
      assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("changed poster"),at),/changed/);
    }else{
      assert.match(s.admission[0].prices.join(" "),/Barn 4–14 år 45 kr.*Børn under 4 år gratis/);
      assert.ok(!s.admission[0].prices.some(p=>p.includes("wellness")));
      assert.match(s.admission[0].terms.join(" "),/ledsager gratis/);
    }
  }
});
