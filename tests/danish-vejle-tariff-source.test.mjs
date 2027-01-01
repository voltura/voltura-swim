import test from "node:test";
import assert from "node:assert/strict";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {verifyVejleBudgetLink,vejleTariffUrl} from "../scripts/danish-vejle-tariff-source.mjs";
import {danishTicketReviews} from "../scripts/danish-ticket-reviews.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {danishPoolReviews} from "../scripts/danish-pool-reviews.mjs";

const index="https://www.vejle.dk/da/om-os/aabenhed-og-indblik/kommunens-oekonomi/budget-2027/";
test("Vejle 2027 adopted tariff must be the exact live link in its openable named budget accordion",()=>{
 const html='<title>Budget 2027 - Vejle Kommune</title><link rel="canonical" href="'+index+'"><main><h1>Budget 2027</h1><p>Budgettet for 2027-2030 er vedtaget af Byrådet 30. september 2026.</p><button class="c-accordion-header" id="open" aria-controls="prices">Budget 2027 opdelt i afsnit</button><div class="c-accordion-panel" id="prices" role="region" style="display:none;"><a href="'+vejleTariffUrl+'">20. Takster</a></div></main>';
 verifyVejleBudgetLink(html);
 assert.throws(()=>verifyVejleBudgetLink(html.replace('id="open"','disabled id="open"')));
 assert.throws(()=>verifyVejleBudgetLink(html.replace("er vedtaget","forventes vedtaget")));
 assert.throws(()=>verifyVejleBudgetLink(html.replace(vejleTariffUrl,"https://www.vejle.dk/media/old/20-takster.pdf")));
});
test("2027 friluftsbade child price is explicit in 2027 column and shared season pass is not the 2026 amount",()=>{
 for(const id of ["dk-jelling-friluftsbad","dk-give-friluftsbad"]){
  const rule=danishTicketReviews.find(r=>r.sectionId===id&&r.from);
  assert.equal(rule.from,"2026-12-31T23:00:00Z");
  assert.equal(rule.pdfPage,38);
  assert.ok(rule.offer.prices.includes("Barn 3–14 år 40 kr."));
  assert.ok(rule.offer.prices.includes("Sæsonkort – Jelling og Give 500 kr."));
 }
});
test("Jelling's independently precise small pool stays minimum 28 while two approximate pool ranges arrive",()=>{
 const section=structuredClone(denmark.facilities.find(f=>f.id==="dk-jelling-friluftsbad").sections[0]),r=danishPoolReviews.find(r=>r.sectionId===section.id&&r.priorLayout);
 const old={url:r.url,checkedAt:r.priorLayout.checkedAt},source={url:r.url,checkedAt:r.checkedAt};
 section.pools=[{name:"Lille bassin",kind:"leisure",temperatureMinimum:28,temperatureMinimumSource:old}];
 section.sources.poolMeasurements=old;
 assert.equal(recordNordicPoolReview(section,r,source,true),true);
 assert.equal(section.pools[0].temperatureMinimum,28);
 assert.deepEqual(section.pools.slice(1).map(p=>p.temperatureRangeApproximate),[[25,26.5],[25,26.5]]);
 section.pools[1].temperatureRangeApproximate=[24,25];
 const before=structuredClone(section);
 assert.equal(recordNordicPoolReview(section,r,source,true),false);
 assert.deepEqual(section,before);
});
