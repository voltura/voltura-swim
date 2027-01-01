import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {olafsfjordurRampReview as rule,olafsfjordurRampEvidence,readOlafsfjordurRamp} from "../scripts/iceland-olafsfjordur-ramp.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-01T10:43:00Z";
const fresh=()=>{
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===rule.sectionId),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 return {cat,f,s,entry};
};
test("Ólafsfjörður completed entrance ramp answers only scoped accessibility",()=>{
 const {cat,f,s,entry}=fresh();
 assert.equal(s.amenities.accessible?.available??null,null);
 applyNordicVisitorReview("is",f,s,entry,"2027-01-01T10:42:00Z");
 assert.equal(s.amenities.accessible?.available??null,null);
 assert.ok(applyNordicVisitorReview("is",f,s,entry,at));
 assert.equal(isCatalogue(cat),true);
 assert.equal(s.amenities.accessible.available,true);
 assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:rule.checkedAt});
 assert.match(s.amenities.accessible.guidance,/31\. maí 2023/u);
 assert.match(s.amenities.accessible.guidance,/aðgengi í vatnið, sundklefa eða salerni.*ekki staðfest/u);
 for(const mutate of [(f,s)=>{s.address="Other address";},f=>{f.operator="Other";},(f,s)=>{s.website="https://example.invalid";}]){
   const t=fresh();mutate(t.f,t.s);
   applyNordicVisitorReview("is",t.f,t.s,t.entry,at);
   assert.equal(t.s.amenities.accessible?.available??null,null);
 }
 const t=fresh();t.s.amenities.accessible={available:false,source:{url:"https://other.invalid",checkedAt:at}};
 applyNordicVisitorReview("is",t.f,t.s,t.entry,at);
 assert.equal(t.s.amenities.accessible.available,false);
});
const page=(title,h1,text,canonical="")=>`<html><head><title>${title}</title>${canonical?`<link rel="canonical" href="${canonical}">`:""}</head><body><main><h1>${h1}</h1><p>${text}</p></main></body></html>`;
const historical=page("Rampur númer 550 í Fjallabyggð | Trölli.is","Rampur númer 550 í Fjallabyggð",
 "02.06.2023 Íþróttamiðstöð Fjallabyggðar í Ólafsfirði fékk þann heiður að fá ramp númer 550. Vígsla rampsins fór fram miðvikudaginn 31. maí við Íþróttamiðstöðina. Myndir og heimild/Fjallabyggð",rule.url);
const current=page("Íþróttamiðstöðvar / sundlaugar | Fjallabyggð","Íþróttamiðstöðvar Fjallabyggðar",
 "Íþróttamiðstöðvar eru í báðum byggðakjörnum, í Ólafsfirði er útisundlaug og líkamsrækt. Sundlaugin í Ólafsfirði Tjarnarstíg 1 Sími: 464 9250");
test("Ólafsfjörður ramp witness rejects different venue, missing completion or hidden identity",()=>{
 assert.ok(Buffer.isBuffer(olafsfjordurRampEvidence(rule.url,[historical,current])));
 for(const docs of [[historical.replace("Vígsla rampsins fór fram","Vígsla verður"),current],[historical,current.replace("Tjarnarstíg 1","Other address")],[historical,current.replace("<p>","<p hidden>")],[historical.replace("Ólafsfirði","Siglufirði"),current]])
   assert.throws(()=>olafsfjordurRampEvidence(rule.url,docs),/Changed Ólafsfjörður/);
 const {f,s}=fresh(),p=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
 assert.ok(p.keys.includes("accessible"));assert.equal(p.readDocument,readOlafsfjordurRamp);
 assert.throws(()=>applyNordicReviewedArticle(p,s,olafsfjordurRampEvidence(rule.url,[historical,current]),at),/Operator article changed/);
 assert.equal(s.amenities.accessible?.available??null,null);
});
test("actual completed ramp report and current municipal identity", {skip:process.env.VOLTURA_LIVE_IS_OLAFSFJORDUR!=="1"},async()=>{
 const data=await readOlafsfjordurRamp(rule.url);
 assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
 const {f,s}=fresh(),review=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
 applyNordicReviewedArticle(review,s,data,at);
 assert.deepEqual(s.amenities.accessible.source,{url:rule.url,checkedAt:at});
});
