import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {readHellulaugAccess,hellulaugAccessEvidence,hellulaugTicketReview as rule,
  hellulaugAccessUrl} from "../scripts/iceland-hellulaug-access.mjs";
import {applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const at="2027-01-01T09:17:00.000Z";
const urls=[hellulaugAccessUrl,"https://www.islandihnotskurn.is/place/hellulaug","https://guidetoiceland.is/travel-iceland/drive/hellulaug"];
const titles=["Discover Iceland’s Hellulaug Hot Spring - Íslandshótel","Hellulaug – Heit laug við strandlengju","Hellulaug Hot Spring Travel Guide | Guide to Iceland"];
const parts=["Hellulaug is unspoiled and completely free to visit. outside of a small village called Flókalundur.",
  "Aðgangur að Hellulauginni er ókeypis. ÓkeypisJá AðgangseyrirNei Upplýsingar síðast staðfestar: 11 september 2026",
  "The pool is open all year, and there's no entry fee. However, there's a cash box in the parking lot, and small donations are encouraged"];
const documents=urls.map((url,i)=>`<html><head><title>${titles[i]}</title><link rel="canonical" href="${url}"></head><body><main><p>${parts[i]}</p></main></body></html>`);
const fresh=()=>{const cat=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
  const f=cat.facilities.find(f=>f.id===rule.sectionId),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
  return {cat,f,s,entry};
};
test("free unstaffed natural pool ticket is an exact dated claim, not a parking or general access entitlement",()=>{
  const {cat,f,s,entry}=fresh(),before=structuredClone(s);
  assert.equal(applyNordicTicketReview("is",f,s,entry,"2027-01-01T08:36:00Z"),false);
  assert.ok(applyNordicTicketReview("is",f,s,entry,at));
  assert.deepEqual(s.admission,[{url:rule.url,checkedAt:rule.checkedAt,...rule.offer}]);
  assert.deepEqual({...s,admission:before.admission},{...before,admission:before.admission});
  assert.ok(isCatalogue(cat));
  assert.equal(applyNordicTicketReview("is",f,s,entry,"2027-01-02T09:00:00Z"),false);
  assert.equal(s.admission[0].checkedAt,rule.checkedAt);
  for(const mutate of [(f,s)=>{s.location=[0,0];},(f,s)=>{s.closure={reason:"Closed"};},(f)=>{f.operator="Different";},
    (f,s)=>{s.nonPublicAccess=true;},(f,s)=>{s.admission=[{url:"https://example.invalid/fee",checkedAt:at,title:"Other price",prices:["100 ISK"],terms:[]}];}]){
    const t=fresh();mutate(t.f,t.s);
    assert.equal(applyNordicTicketReview("is",t.f,t.s,t.entry,at),false);
  }
});
test("all three explicit independent public passages must be live, exact and visible",async()=>{
  const {f,s}=fresh(),page=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page);assert.deepEqual(page.keys,["admission"]);
  const seen=[];
  const fixture=async(url)=>{const u=String(url),i=urls.indexOf(u);assert.ok(i>=0);seen.push(u);const response=new Response(documents[i],{status:200,headers:{"content-type":"text/html"}});Object.defineProperty(response,"url",{value:u});return response;};
  const data=await page.readDocument(rule.url,fixture);
  assert.deepEqual(seen,urls);
  assert.ok(Buffer.isBuffer(data));assert.equal(data.includes("Aðgangur að Hellulauginni"),false);
  const digest=createHash("sha256").update(data).digest("hex"),candidate={...page,rules:[{...rule,digest}]};
  applyNordicReviewedArticle(candidate,s,data,at);
  assert.deepEqual(s.admission,[{url:rule.url,checkedAt:at,...rule.offer}]);
  for(let i=0;i<documents.length;i++){
    const bad=documents.map((d,j)=>j===i?d.replace("<p>","<p hidden>"):d);
    assert.throws(()=>hellulaugAccessEvidence(rule.url,bad));
  }
  assert.throws(()=>hellulaugAccessEvidence(rule.url,documents.slice(1)));
  const wrong=documents.slice();wrong[2]=wrong[2].replace("there's no entry fee.","entry is charged");
  assert.throws(()=>hellulaugAccessEvidence(rule.url,wrong));
  assert.throws(()=>applyNordicReviewedArticle(candidate,s,Buffer.from("changed"),at));
  s.location=[0,0];assert.throws(()=>applyNordicReviewedArticle(candidate,s,data,at));
  assert.ok(!nordicReviewedArticles("is",f,at,true).some(p=>p.url===rule.url));
  await assert.rejects(readHellulaugAccess("https://example.invalid",fixture));
  const blocked=async(url)=>{const response=new Response("not found",{status:404,headers:{"content-type":"text/html"}});Object.defineProperty(response,"url",{value:String(url)});return response;};
  await assert.rejects(readHellulaugAccess(rule.url,blocked),/Unverified/);
});
