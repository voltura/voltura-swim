import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {documentedAmenity} from "../src/model.ts";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-01T05:47:00Z";
const stord="https://stordsvomming.no/om-stord-symjing/";
const html='<html><head><title>Stord Svømming | Om oss</title><title>Om oss – Stord Svømming</title><link rel="canonical" href="'+stord+'"></head><body><main><article><h1 class="entry-title">Om oss</h1><div class="entry-content"><p>Me er ein god gjeng med små og store symjarar, inndelt i rekruttparti, aspirantparti og satsing. Me trenar i bassenget i Kulturhuset.</p><p>Symjeskulen vår held til i rehabiliteringsbassenget i Myro.</p></div></article></main></body></html>';
test("Stord's exact duplicate-title exception refuses foreign, hidden or ambiguous venue articles",()=>{
 const p=reviewedArticleFingerprint(html,stord);
 assert.ok(p.text.includes("Me trenar i bassenget i Kulturhuset."));
 assert.ok(p.text.includes("rehabiliteringsbassenget i Myro"));
 for(const changed of [
   html.replace("Om oss – Stord Svømming","Another title"),
   html.replace("Me trenar i bassenget i Kulturhuset.","Me trenar i anna basseng."),
   html.replace('<p>Me er','<p hidden>Me er'),
   html.replace(stord,"https://other.invalid/"),
   html.replace("</article>","<h1 class='entry-title'>Om oss</h1></article>"),
 ])assert.throws(()=>reviewedArticleFingerprint(changed,stord),/Changed/);
 assert.notEqual(reviewedArticleFingerprint(html.replace("Myro","another location"),stord).digest,p.digest);
});
const pairs=[
 ["no-vestfossen-folkebad","https://www.oesk.no/svommeklubben/treningspartier/treningstider","Vestfossen"],
 ["no-djupet-aukra-kulturhus","https://aukrakulturhus.no/bassenget","Aukra Revmatikerforening"],
 ["no-smia-svommehall","https://leksvikil.no/svomming/svommetrening","TRENINGSTIDER"],

 ["no-drag-svommebasseng","https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng","Barnesvøm, Drag svømmeklubb"],
 ["no-fyresdal-symjehall","https://fyresdal.frivilligsentral.no/aktivitet?symje-trening-for-vaksne&Id=14327","instruksjon av trenar"],
 ["no-stord-svommehall",stord,"Me trenar i bassenget i Kulturhuset."],
 ["no-tingvoll-svommehall","https://www.tingvoll.kommune.no/tjenester/helse-og-omsorg/familie-barn-ungdom-og-forebygging/fysio-og-ergoterapi-hjelpemidler/treningsgrupper/","Bassenggrupper"],
 ["no-hetlandshallen","https://www.frisinn.no/treningogkonkurranse","Hetland"],
];
for(const [id,url,changed] of pairs){
 const rule=nordicVisitorReviews.get(id).find(r=>r.url===url&&r.amenities?.classes),seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),source={url,checkedAt:rule.checkedAt};
 test(id+" exact named structured aquatic training preserves independent evidence",()=>{
  const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!isNordicReviewDestination("no",{...f,operator:"Foreign"},s,entry,rule,at));
  assert.ok(!isNordicReviewDestination("no",f,{...s,address:"Foreign"},entry,rule,at));
  s.amenities.classes={available:null};assert.ok(recordNordicVisitorFacts(s,rule,source));assert.equal(s.amenities.classes.available,true);
  s.amenities.classes={available:false,source:{url:"https://other.invalid/independent",checkedAt:at}};
  assert.ok(!recordNordicVisitorFacts(s,rule,source));assert.equal(s.amenities.classes.available,false);
  const c=structuredClone(catalogue),x=c.facilities.find(f=>f.id===id).sections[0];
  x.amenities.classes={available:null};assert.ok(recordNordicVisitorFacts(x,rule,source));validateMarketCatalogue("no",c,true);
 });
 if(process.env.VOLTURA_LIVE_NORWAY)test(id+" actual public route and altered article refusal",async()=>{
  const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
  const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);assert.equal(r.url,url);
  const body=await r.text();s.amenities.classes={available:null};applyNordicReviewedArticle(page,s,body,at);assert.equal(s.amenities.classes.available,true);
  assert.ok(body.includes(changed));s.amenities.classes={available:null};assert.throws(()=>applyNordicReviewedArticle(page,s,body.replaceAll(changed,"different facility"),at));assert.equal(s.amenities.classes.available,null);
 });
}
test("Frisinn 2026–27 programme uses a conservative January revalidation cutoff, not a purported season-end date",()=>{
 const f=structuredClone(catalogue.facilities.find(f=>f.id==="no-hetlandshallen")),s=f.sections[0];
 const rule=nordicVisitorReviews.get(s.id).find(r=>r.courseValidTo==="2027-01-31"),source={url:rule.url,checkedAt:rule.checkedAt};
 assert.equal(recordNordicVisitorFacts(s,rule,source),true);
 assert.equal(documentedAmenity(s,"classes","2027-01-31").available,true);
 assert.equal(documentedAmenity(s,"classes","2027-02-01").available,null);
 assert.equal(nordicReviewedArticles("no",f,rule.until,true).some(p=>p.url===rule.url),false);
 s.amenities.classes={available:null};
 assert.equal(recordNordicVisitorFacts(s,rule,{...source,checkedAt:"2027-02-01T00:00:00Z"},true),false);
 assert.equal(s.amenities.classes.available,null);
 assert.equal(recordNordicVisitorFacts(s,{...rule,digest:"bad"},source),false);
});
