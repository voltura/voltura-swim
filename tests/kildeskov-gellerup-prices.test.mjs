import {test} from "node:test";
import assert from "node:assert/strict";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const kildeskov=nordicTicketReviews.get("dk-kildeskovshallen")[0];
const gellerup=nordicTicketReviews.get("dk-gellerupbadet");
const labels=["Baby","Børn","Voksen","Pensionist","Studerende","Borgere med handicap"];
const panel=(title,i)=>'<div class="accordion__item"><h3><button class="accordion__trigger" id="control-'+i+'" aria-controls="item-'+i+'" aria-expanded="false">'+title+'</button></h3><div class="accordion__content richtext hidden" role="region" aria-hidden="true" id="item-'+i+'" aria-labelledby="control-'+i+'"><table><tr><td>'+title+' admission</td><td>Verified table '+i+'</td></tr></table></div></div>';
const html='<html><head><title>Entrépriser - Kildeskovshallen</title></head><body><main><h1>Entrépriser</h1><div class="accordion">'+labels.map(panel).join("")+'</div><div aria-hidden="true">Unrelated hidden price 999 kr.</div></main></body></html>';
test("Kildeskov fingerprint expands only exact public price panels; malformed controls or extra hidden content fail closed",()=>{
  const article=reviewedArticleFingerprint(html,kildeskov.url);
  for(const title of labels)assert.ok(article.text.includes(title+" admission"));
  assert.ok(!article.text.includes("Unrelated hidden price"));
  for(const changed of [
    html.replace('aria-controls="item-2"','aria-controls="item-3"'),
    html.replace('id="control-2"','id="control-3"'),
    html.replace('aria-labelledby="control-2"','aria-labelledby="control-3"'),
    html.replace('class="accordion__trigger" id="control-0"','class="accordion__trigger" id="control-0" disabled'),
    html.replace('class="accordion__item"','class="accordion__item" hidden'),
    html.replace('aria-hidden="true" id="item-1"','aria-hidden="true" style="display:none" id="item-1"'),
  ])assert.throws(()=>reviewedArticleFingerprint(changed,kildeskov.url),/Missing or changed Kildeskov/);
  assert.notEqual(reviewedArticleFingerprint(html.replace("Verified table 2","Changed tariff"),kildeskov.url).digest,article.digest);
});
test("Kildeskov published single price remains valid both years; disability closure preserved",()=>{
  const section={id:kildeskov.sectionId}, source={url:kildeskov.url,checkedAt:"2026-12-31T12:00:00Z"};
  assert.ok(recordNordicTicket(section,kildeskov,source,true));
  assert.ok(section.admission[0].prices.includes("Voksen fra 16 år 50 kr."));
  assert.ok(section.admission[0].terms.some(t=>t.includes("Handicapomklædningen er lukket")));
  assert.ok(section.admission[0].terms.some(t=>t.includes("Den normale handicapindgang er lukket")));
  assert.ok(!section.admission[0].terms.some(t=>t.includes("virker kun ved handicapindgangen")));
  const old={id:kildeskov.sectionId,admission:[structuredClone(kildeskov.previous)]};
  assert.ok(recordNordicTicket(old,kildeskov,source,true));
  assert.deepEqual(old.admission,section.admission);
  const next={...source,checkedAt:"2027-01-01T12:00:00Z"};
  assert.ok(recordNordicTicket(section,kildeskov,next,true));
  assert.equal(recordNordicTicket(section,kildeskov,{...next,checkedAt:"2027-12-31T23:00:00Z"},true),false);
});
test("Gellerup exact tariff transition at Denmark midnight protects independent offers",()=>{
  const [old,next]=gellerup.toSorted((a,b)=>Date.parse(a.from??a.checkedAt)-Date.parse(b.from??b.checkedAt));
  const section={id:old.sectionId},before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
  assert.ok(recordNordicTicket(section,old,{url:old.url,checkedAt:before},true));
  assert.equal(recordNordicTicket(section,next,{url:next.url,checkedAt:before},true),false);
  assert.equal(recordNordicTicket(section,old,{url:old.url,checkedAt:after},true),false);
  assert.ok(recordNordicTicket(section,next,{url:next.url,checkedAt:after},true));
  assert.ok(section.admission[0].prices.includes("Voksen 26–66 år 60 kr."));
  const changed={id:old.sectionId,admission:[{...old.offer,url:old.url,checkedAt:old.checkedAt,prices:["Independent tariff"]}]};
  assert.equal(recordNordicTicket(changed,next,{url:next.url,checkedAt:after},true),false);
});
test("Gellerup accessibility report provides a link, not a mobility certification",()=>{
  const r=nordicVisitorReviews.get("dk-gellerupbadet").find(x=>x.visitLinkTitle?.startsWith("Tilgængelighed"));
  const note="Existing swim pass detail",s={id:r.sectionId,amenities:{accessible:{available:null}},sources:{},visit:{notes:[note],links:[]}};
  assert.ok(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:"2026-12-31T12:00:00Z"},true));
  assert.deepEqual(s.visit.notes,[note]);assert.equal(s.amenities.accessible.available,null);
  assert.equal(s.visit.links[0].url,r.url);
});
