import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {vogarAccessReview as rule,vogarHistoricalAccessAudit} from "../scripts/iceland-vogar-access.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-01T10:02:00Z";
const fresh=()=>{
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===rule.sectionId),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 return {cat,f,s,entry};
};
test("Vogar completed ramp is a scoped accessibility adaptation, not confirmed pool transfer",()=>{
 const {cat,f,s,entry}=fresh();
 assert.equal(s.amenities.accessible?.available??null,null);
 applyNordicVisitorReview("is",f,s,entry,"2027-01-01T10:00:00Z");
 assert.equal(s.amenities.accessible?.available??null,null);
 assert.ok(applyNordicVisitorReview("is",f,s,entry,at));
 assert.equal(isCatalogue(cat),true);
 assert.equal(s.amenities.accessible.available,true);
 assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:rule.checkedAt});
 assert.match(s.amenities.accessible.guidance,/2014/u);
 assert.match(s.amenities.accessible.guidance,/aðgengi ofan í laugina er ekki staðfest/u);
 for(const mutate of [(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.website="https://example.invalid";}]){
   const t=fresh();mutate(t.f,t.s);
   applyNordicVisitorReview("is",t.f,t.s,t.entry,at);
   assert.equal(t.s.amenities.accessible?.available??null,null);
 }
 const t=fresh();t.s.amenities.accessible={available:false,source:{url:"https://other.invalid",checkedAt:at}};
 applyNordicVisitorReview("is",t.f,t.s,t.entry,at);
 assert.equal(t.s.amenities.accessible.available,false);
});
test("Vogar changed municipal edition does not refresh reviewed accessibility",()=>{
 const {f,s}=fresh(),p=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
 assert.ok(p);assert.ok(p.keys.includes("accessible"));
 assert.throws(()=>applyNordicReviewedArticle(p,s,"<title>Different</title><p>Rampur</p>",at));
 assert.equal(s.amenities.accessible?.available??null,null);
});
test("actual Vogar municipality, pool shared location and historical audit independently confirm scope",{skip:process.env.VOLTURA_LIVE_IS_VOGAR!=="1"},async()=>{
 const fetchPage=async url=>{
   const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});
   assert.equal(r.status,200);assert.equal(r.url,url);
   return readSourceResponse(r,"html");
 };
 const html=await fetchPage(rule.url),p=reviewedArticleFingerprint(html,rule.url);
 assert.equal(p.digest,rule.digest);
 assert.ok(p.text.includes(rule.amenities.accessible));assert.ok(p.text.includes("10. maí 2024"));
 const pool=reviewedArticleFingerprint(await fetchPage(rule.website),rule.website);
 assert.equal(pool.title,"Íþróttamiðstöð og sundlaug | Vogar");
 assert.ok(pool.text.includes("Hafnargata 17, 190 Vogar"));
 const audit=reviewedArticleFingerprint(await fetchPage(vogarHistoricalAccessAudit),vogarHistoricalAccessAudit);
 assert.ok(audit.text.includes("Við aðalinngang inn í sundlaug og íþróttahús er rafknúin rennihurð með hreyfiskynjara og engum þröskuldi."));
 assert.ok(audit.text.includes("Engin aðgengileg snyrting í búningsklefa sundlaugar."));
 assert.ok(audit.text.includes("Aðgengileg snyrting er á 1. hæð við hlið afgreiðsluborðs."));
 assert.ok(audit.text.includes("Opdateret: 30-04-2014"));
 const {f,s}=fresh(),review=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
 applyNordicReviewedArticle(review,s,html,at);
 assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:at});
});
