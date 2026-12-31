import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyNordicTicketReview, nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const at="2026-12-31T12:00:00Z";
function target(id) {
  const seed=catalogue.facilities.find(f=>f.id===id);
  const facility=structuredClone(seed), section=facility.sections[0];
  return {facility,section,entry:{facility:seed,section:seed.sections[0]}};
}
const ids=["no-sor-aurdal-folkebad","no-gulset-svommehall","no-pirbadet"];
for(const id of ids) test(id+" adds only the named verified admission and retains the rest of the venue",()=>{
  const {facility,section,entry}=target(id);
  const rule=nordicTicketReviews.get(id)[0];
  const before=structuredClone(section);
  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  assert.ok(applyNordicTicketReview("no",facility,section,entry,at));
  assert.deepEqual(section.admission,[{...rule.offer,url:rule.url,checkedAt:rule.checkedAt}]);
  for(const key of ["hours","exceptions","notices","booking","pools","amenities","reservationOnly"]) assert.deepEqual(section[key],before[key]);
  const wrong=target(id);wrong.facility.operator="Another operator";
  assert.equal(applyNordicTicketReview("no",wrong.facility,wrong.section,wrong.entry,at),false);
  const unrelated=target(id);
  const other=[{title:"Different offer",scope:"Different tariff",url:"https://example.test/other",checkedAt:at,prices:["100 kr"],terms:[]}];
  unrelated.section.admission=other;
  assert.equal(applyNordicTicketReview("no",unrelated.facility,unrelated.section,unrelated.entry,at),false);
  assert.deepEqual(unrelated.section.admission,other);
  const h="<title>Admission</title><main><h1>Public payment conditions</h1><p>Verified reception ticket 150 kr.</p></main>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(h,rule.url).digest}]};
  const after=structuredClone(section);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,section,h.replace("150 kr","200 kr"),at),/Operator article changed/u);
  assert.deepEqual(section,after);
});

test("Grevlingen access means step-free hall, not unverified pool entry, and scoped school offer is not generic admission",()=>{
  const {facility,section,entry}=target("no-grevlingen-svommehall");
  const admission=section.admission;
  assert.ok(applyNordicVisitorReview("no",facility,section,entry,at));
  assert.equal(section.amenities.accessible.available,true);
  assert.ok(section.visit.notes.some(x=>x.includes("adgang ned i vannet er ikke bekreftet")&&x.includes("1.–3. trinn")));
  assert.deepEqual(section.admission,admission);
  assert.ok(section.visit.notes[0].includes("barn under 10 år"));
  // A real prior published note must retain the important child-safety rule
  // while gaining the newly reviewed conditions from the same official page.
  const legacy=target(facility.id);
  legacy.section.visit.notes=["En voksen må holde oppsyn med barn under 10 år. Hvis barna ikke svømmer godt, må den voksne være i bassenget sammen med dem."];
  legacy.section.sources.visit={url:"https://www.vestby.kommune.no/tjenester/kultur-og-idrett/svommehall",checkedAt:"2026-12-30T04:22:04.822Z"};
  assert.ok(applyNordicVisitorReview("no",legacy.facility,legacy.section,legacy.entry,at));
  assert.deepEqual(legacy.section.visit.notes,section.visit.notes);
  const unrelated=target(facility.id);
  unrelated.section.visit.notes=["Independent note"];
  unrelated.section.sources.visit=legacy.section.sources.visit;
  applyNordicVisitorReview("no",unrelated.facility,unrelated.section,unrelated.entry,at);
  assert.deepEqual(unrelated.section.visit.notes,["Independent note"]);

  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.keys.includes("accessible"));
  assert.ok(page);
  const other=target(facility.id);
  const independent={available:false,source:{url:"https://example.test/other",checkedAt:at}};
  other.section.amenities.accessible=independent;
  applyNordicVisitorReview("no",other.facility,other.section,other.entry,at);
  assert.deepEqual(other.section.amenities.accessible,independent);
});
