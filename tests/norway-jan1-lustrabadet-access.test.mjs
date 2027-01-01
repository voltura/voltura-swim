import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {lustrabadetAccessUrl,lustrabadetAccessProof,lustrabadetAccessProjection,readLustrabadetAccess} from "../scripts/norwegian-lustrabadet-access.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-lustrabadet",rule=nordicVisitorReviews.get(id).find(r=>r.url===lustrabadetAccessUrl);
const at="2027-01-01T08:53:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const html=(url,title,heading,proof)=>`<html><head><title>${title}</title><link rel="canonical" href="${url}"></head><body><main>${heading?`<h1>${heading}</h1>`:""}<p>${proof.join(" ")}</p></main></body></html>`;
const docs=[
  html(lustrabadetAccessUrl,"Lustrabadet - Fjord Norway","Lustrabadet",[lustrabadetAccessProof,"Kontakt Adresse: Øyagata 7B 6868 Gaupne Telefon: 57 68 56 80","Nettside: www.lustrabadet.no"]),
  html("https://www.lustrabadet.no/fasilitetar","Fasilitetar — Lustrabadet",null,["Her på Lustrabadet har me varmebasseng med benkar med luft og vatnmassasje.","Garderobe, dusj og WC Me har herregarderobe, damegarderobe og 2 fleirbruksgarderobar. Alle garderobane har dusjar."]),
  html("https://www.lustrabadet.no/kontakt","Kontakt — Lustrabadet",null,["LEVERINGS- OG BESØKSADRESSE Lustrabadet KF Rådhusvegen 7B 6868 Gaupne","Resepsjon: 57 68 56 80 post@lustrabadet.no"]),
];
test("Lustrabadet verifies adapted rooms and links older listing only to exact current public owner",()=>{
  const data=lustrabadetAccessProjection(rule.url,docs);assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
  for(let i=0;i<docs.length;i++){const bad=[...docs];bad[i]=bad[i].replace("<p>","<p hidden>");assert.throws(()=>lustrabadetAccessProjection(rule.url,bad));}
  assert.throws(()=>lustrabadetAccessProjection("https://example.invalid",docs));
  const f=seed(),s=f.sections[0],before=structuredClone(s);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.equal(page.readDocument,readLustrabadetAccess);
  applyNordicReviewedArticle(page,s,data,at);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/Heis eller rampe.*ikkje stadfesta/u);
  before.amenities.accessible=structuredClone(s.amenities.accessible);assert.deepEqual(s,before);
  s.address="Øyagata 7B";assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Lustrabadet missing accessibility gains precise adaptations without changing other facts",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
  assert.ok(s.amenities.accessible?.available==null);
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  before.amenities.accessible=structuredClone(s.amenities.accessible);assert.deepEqual(s,before);
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live regional and current operator changing-room evidence is exact",async()=>{
  assert.equal(createHash("sha256").update(await readLustrabadetAccess(rule.url)).digest("hex"),rule.digest);
});
