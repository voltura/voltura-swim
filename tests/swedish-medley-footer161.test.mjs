import test from "node:test";
import assert from "node:assert/strict";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";

const url="https://www.medley.se/skarblackabadet/";
const page=`<html><head><title>Skärblackabadet - Bad, simskola, vattenträning & badkalas – Medley</title><link rel="canonical" href="${url}"></head><body><h1>Skärblackabadet BAD & VATTENTRÄNING</h1><main><p>Unrelated content</p></main><article class="post-footer"><h3>Skärblackabadet driftas av Medley på uppdrag av Norrköpings kommun</h3><p>Här finns två bassänger, ett litet fik, bastu och en stor åskådareläktare.</p><p>Skärblackabadet drivs av Medley på uppdrag av Norrköpings kommun.</p></article><footer>Unrelated footer</footer></body></html>`;
test("exact visible Skärblackabadet operator article outside main is normalized narrowly",()=>{
  const result=swedishAmenityArticle(page,url);
  assert.match(result.text,/stor åskådareläktare/);
  assert.doesNotMatch(result.text,/Unrelated/);
  for(const changed of [
    page.replace('class="post-footer"','class="post-footer" hidden'),
    page.replace('<p>Här','<p aria-hidden="true">Här'),
    page.replace('href="'+url+'"','href="https://www.medley.se/other/"'),
    page.replace('Norrköpings kommun</h3>','Annan kommun</h3>'),
    page.replace('</body>','<article class="post-footer"></article></body>'),
    page.replace('<body>','<body style="display:none">')
  ]) assert.throws(()=>swedishAmenityArticle(changed,url),/Unverified/);
  assert.doesNotMatch(swedishAmenityArticle(page,"https://www.medley.se/other/").text,/åskådareläktare/);
});
