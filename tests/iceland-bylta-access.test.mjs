import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {load} from "cheerio";
import {byltaAccessReview as rule} from "../scripts/iceland-bylta-access.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const at="2027-01-01T09:19:00Z";
const fresh=()=>{
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===rule.sectionId),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 return {cat,f,s,entry};
};
test("Byltu wheelchair WC is separately scoped and never a hot-tub or steam-room adaptation",()=>{
 const {cat,f,s,entry}=fresh();
 assert.equal(s.amenities.accessible?.available??null,null);
 applyNordicVisitorReview("is",f,s,entry,"2027-01-01T09:18:00Z");
 assert.equal(s.amenities.accessible?.available??null,null);
 assert.ok(applyNordicVisitorReview("is",f,s,entry,at));
 assert.equal(isCatalogue(cat),true);
 assert.equal(s.amenities.accessible.available,true);
 assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:rule.checkedAt});
 assert.equal(s.amenities.accessible.guidance,rule.amenityGuidance.accessible);
 assert.match(s.amenities.accessible.guidance,/ekki staðfesting á aðgengi að heita pottinum/u);
 assert.equal(s.visit.links.filter(l=>l.url===rule.url).length,1);
 for(const mutate of [(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.website="https://example.invalid";}]){
   const t=fresh();mutate(t.f,t.s);
   applyNordicVisitorReview("is",t.f,t.s,t.entry,at);
   assert.equal(t.s.amenities.accessible?.available??null,null);
   assert.ok(!nordicReviewedArticles("is",t.f,at,true).some(p=>p.url===rule.url));
 }
});
test("Byltu pinned municipality edition rejects changed rows before re-dating",()=>{
 const {f,s}=fresh(),p=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
 assert.ok(p);assert.ok(p.keys.includes("accessible"));
 assert.throws(()=>applyNordicReviewedArticle(p,s,"<title>Different</title><p>Salerni</p>",at));
 assert.equal(s.amenities.accessible?.available??null,null);
});
test("actual municipal table fixes Byltu WC to its own column, current operator remains same spa", {skip:process.env.VOLTURA_LIVE_IS_BYLTA!=="1"},async()=>{
 const fetchPage=async url=>{
   const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});
   assert.equal(r.status,200);assert.equal(r.url,url);
   return readSourceResponse(r,"html");
 };
 const html=await fetchPage(rule.url),$=load(html),tables=$("table").filter((_,el)=>$(el).text().includes("Salerni með aðgengi fyrir hjólastóla"));
 assert.equal(tables.length,1);
 const rows=$(tables[0]).find("tr").toArray().map(tr=>$(tr).children("th,td").toArray().map(td=>$(td).text().replace(/\s+/gu," ").trim()));
 assert.deepEqual(rows[0],["Aðstaða","Bylta","Skrímslasetrið","Völuvöllur","Auðir blettir í bænum"]);
 assert.deepEqual(rows.find(r=>r[0]==="Salerni með aðgengi fyrir hjólastóla"),["Salerni með aðgengi fyrir hjólastóla","Aðeins á opnunartíma Byltu","Nei","Nei","Ekki salerni"]);
 const p=reviewedArticleFingerprint(await fetchPage(rule.website),rule.website);
 assert.equal(p.title,"Bylta – Vesturbyggð");
 assert.ok(p.text.includes("Byltu á Bíldudal er íþróttasalur, þreksalur, heitur pottur og gufubað"));
 const {f,s}=fresh(),review=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
 applyNordicReviewedArticle(review,s,html,at);
 assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:at});
});
