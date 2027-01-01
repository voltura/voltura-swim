import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { danishVisitorReviews } from "../scripts/danish-visitor-reviews.mjs";
import { danishTicketReviews } from "../scripts/danish-ticket-reviews.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const before = "2027-01-01T03:20:00Z", at = "2027-01-01T03:48:00Z";
const fresh = r => r.checkedAt > before && r.checkedAt < at;
const visits = danishVisitorReviews.filter(fresh), tickets = danishTicketReviews.filter(fresh);
const organisers = swimOrganiserReviews.filter(r => r.market === "dk" && r.sectionId === "dk-slangerup-svoemmehal" && r.key === "babysim");
const source = r => ({ url: r.url, checkedAt: r.checkedAt });
function owner(c, r) {
  const facility = c.facilities.find(f => f.sections.some(s => s.id === r.sectionId));
  return { facility, section: facility.sections.find(s => s.id === r.sectionId) };
}
test("ninth-cohort scoped venue facts fill only unknown values or exactly pinned empty notes", () => {
  assert.equal(visits.length, 17);
  const c = structuredClone(seed);
  for (const r of visits) {
    const { facility, section: s } = owner(c, r);
    // Exact identity pin as seen on current production, not historical fixture website.
    s.website = r.website;
    assert.equal(isNordicReviewDestination("dk", facility, s, {facility,section:s}, r, before), false);
    assert.ok(isNordicReviewDestination("dk", facility, s, {facility,section:s}, r, at), r.sectionId);
    assert.equal(isNordicReviewDestination("dk", facility, {...s,address:"Other venue"}, {facility,section:s}, r, at), false);
    for (const key of Object.keys(r.amenities ?? {}))
      s.amenities[key] = r.unknownPrior?.[key] ? {available:null,source:r.unknownPrior[key]} : {available:null};
    if (r.note) {
      s.visit.notes = [];
      if (r.emptyVisit) { s.visit.links = structuredClone(r.emptyVisit.links); s.sources.visit = structuredClone(r.emptyVisit.source); }
      else delete s.sources.visit;
    }
    const old = structuredClone(s);
    assert.ok(recordNordicVisitorFacts(s, r, source(r)), r.sectionId);
    for (const key of Object.keys(r.amenities ?? {})) {
      assert.equal(s.amenities[key].available, true);
      assert.equal(s.amenities[key].guidance, r.amenityGuidance[key]);
      s.amenities[key] = {available:false,source:{url:"https://example.invalid/independent",checkedAt:at}};
    }
    if (r.note) {
      assert.deepEqual(s.visit.notes, [r.note]);
      assert.deepEqual(s.visit.links, old.visit.links);
      s.visit.notes = ["Independent confirmed visitor guidance"];
      s.sources.visit = {url:"https://example.invalid/independent",checkedAt:at};
    }
    const independent = structuredClone(s);
    recordNordicVisitorFacts(s, r, source(r));
    assert.deepEqual(s, independent);
    assert.deepEqual(s.hours, old.hours);
    assert.deepEqual(s.admission, old.admission);
    assert.deepEqual(s.pools, old.pools);
  }
  assert.ok(isCatalogue(c));
  assert.match(visits.find(r => r.sectionId === "dk-jetsmark-svoemmehal" && r.amenities.relaxArea).amenityGuidance.relaxArea, /særskilt/);
  assert.match(visits.find(r => r.sectionId === "dk-jyllinge-svoemmehal").note, /lukket for renovering frem til sommeren 2027/);
  assert.match(visits.find(r => r.sectionId === "dk-helsingoer-svoemmearena").note, /midlertidigt lukket/);
  assert.match(visits.find(r => r.sectionId === "dk-ganloese-friluftsbad").amenityGuidance.sauna, /ikke adgang til svømning/);
});
test("Hvidovre's public kiosk tab changes fingerprint and never opens unrelated answers", () => {
  const url = "https://friluftsbadet.hvidovre.dk/friluftsbadet/";
  const make = (head, label, name, text) => '<div class="section"><div class="section-header"><span role="button" aria-controls="'+name+'">'+head+'</span></div><div class="section-body" id="'+name+'"><div role="tabpanel" aria-hidden="true" aria-label="'+label+'">'+text+'</div></div></div>';
  const kiosk = make("Kiosken", "Kioskvarer", "kiosk", "Forfriskninger og is"),other=make("Andet","Andet","other","Unrelated hidden text");
  const html='<title>Friluftsbadet</title><div class="accordion-and-tabs">'+kiosk+other+'</div>';
  const page=reviewedArticleFingerprint(html,url);
  const rule=visits.find(r=>r.sectionId==="dk-hvidovre-friluftsbad");
  const {section}=owner(structuredClone(seed),rule);
  section.sources.visit=structuredClone(rule.supplementalVisit.prior);
  section.visit.notes=structuredClone(rule.supplementalVisit.priorNotes);
  section.amenities.cafe={available:null};
  assert.ok(recordNordicVisitorFacts(section,rule,source(rule)));
  assert.equal(section.amenities.cafe.available,null);
  assert.deepEqual(section.visit.notes,[...rule.supplementalVisit.priorNotes,rule.supplementalVisit.note]);
  assert.deepEqual(section.sources.visit,rule.supplementalVisit.prior);
  assert.match(page.text,/Forfriskninger og is/);
  assert.doesNotMatch(page.text,/Unrelated hidden text/);
  assert.notEqual(reviewedArticleFingerprint(html.replace("Forfriskninger og is","Kiosken er lukket"),url).digest,page.digest);
  for(const changed of [html.replace('aria-label="Kioskvarer"','aria-label="Forkert"'), html.replace('id="kiosk"','id="forkert"'), html.replace(kiosk,kiosk+kiosk),html.replace('role="button" aria-controls="kiosk"','role="button" aria-controls="kiosk" disabled')]) assert.throws(()=>reviewedArticleFingerprint(changed,url));
});
test("Broløkke prices only the named yoga/spa ticket; Slangerup's organiser dates retain their own expiry", () => {
  assert.equal(tickets.length,1);
  const [r]=tickets,c=structuredClone(seed),{facility,section:s}=owner(c,r);
  s.website=r.website;s.admission=[];
  assert.ok(isNordicReviewDestination("dk",facility,s,{facility,section:s},r,at));
  assert.ok(recordNordicTicket(s,r,source(r)));
  assert.match(s.admission[0].scope,/ikke almindelig spaentré/);
  assert.deepEqual(s.admission[0].prices,["250 kr. pr. gang – yoga og efterfølgende spa"]);
  assert.equal(recordNordicTicket(s,r,source(r)),false);
  assert.equal(organisers.length,1);
  const [o]=organisers,{facility:f,section:t}=owner(c,o);
  t.website=o.website;
  const {swimOrganiserPages}=swimOrganiserCollector([o]);
  assert.equal(swimOrganiserPages(f,t,"2027-01-01").length,0);
  assert.equal(swimOrganiserPages(f,t,"2027-01-04").length,1);
  assert.equal(swimOrganiserPages(f,t,"2027-02-01").length,0);
  assert.equal(swimOrganiserPages(f,{...t,address:"Wrong venue"},"2027-01-04").length,0);
});
