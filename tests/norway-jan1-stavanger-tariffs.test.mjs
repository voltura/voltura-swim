import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianTicketReviews} from "../scripts/norwegian-ticket-reviews.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {matchesStavangerTariff121,stavangerSingleTariff121} from "../scripts/norwegian-stavanger-tariffs121.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now="2027-01-01T22:30:00Z";
const ids=["no-gamlingen","no-kvernevik-svommehall","no-stavanger-svommehall"];
const rules=norwegianTicketReviews.filter(r=>ids.includes(r.sectionId));
const html=(r,body=stavangerSingleTariff121,extra="")=>`<title>${r.destination[0]} | Stavanger kommune</title>${extra}<main><h1>${r.destination[0]}</h1><p>Ukeplan: monday 12–16.</p><p>${body}</p></main>`;
test("exact Stavanger single-ticket scope survives unrelated weekly schedule changes without restamping unrelated site rules",()=>{
 for(const r of rules){
  const f=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0];
  s.admission=[{url:r.url,checkedAt:"2026-12-31T20:00:00Z",...structuredClone(r.offer)}];
  const before=structuredClone(s),page=nordicReviewedArticles("no",f,now,true).find(p=>p.url===r.url);
  assert.ok(page.rules.length>1);
  assert.equal(matchesStavangerTariff121(r,html(r),now),true);
  applyNordicReviewedArticle(page,s,html(r),now);
  assert.deepEqual(s.admission,[{url:r.url,checkedAt:now,...r.offer}]);
  const after=structuredClone(s);after.admission=before.admission;assert.deepEqual(after,before);
  validateMarketCatalogue("no",{...seed,facilities:[f],cardThumbnails:undefined});
  const altered=html(r,stavangerSingleTariff121.replace("100 kroner","110 kroner"));
  assert.throws(()=>applyNordicReviewedArticle(page,s,altered,now));
  assert.equal(matchesStavangerTariff121(r,html(r), "2026-12-31T22:30:00Z"),false);
  assert.equal(matchesStavangerTariff121(r,html(r,stavangerSingleTariff121.replace("bortsett fra Gamlingen og Stavanger svømmehall","")),now),false);
  assert.equal(matchesStavangerTariff121(r,html(r,stavangerSingleTariff121,'<link rel="canonical" href="https://other.invalid/">'),now),false);
  assert.equal(matchesStavangerTariff121(r,html(r,stavangerSingleTariff121+" "+stavangerSingleTariff121),now),false);
  assert.equal(matchesStavangerTariff121(r,html(r,"<span hidden>"+stavangerSingleTariff121+"</span>"),now),false);
 }
});
