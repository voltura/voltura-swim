import test from "node:test";
import assert from "node:assert/strict";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { brammingFitnessUrl as url, brammingFitnessArticle } from "../scripts/danish-bramming-fitness-source.mjs";

const proof="Fitness og hold medlemskab: Med dette medlemskab køber du i en afgrænset tidsperiode retten til frit at benytte fitnesscentret inden for gældende åbningstider.";
const address="Bramming Fitness<br>Idræts Allé 10<br>6740 Bramming";
const article=(content,attrs="")=>`<section class="av_textblock_section"><div class="avia_textblock" ${attrs}><p>Bramming Fitness har medlemsregler.</p><p>${content}</p></div></section>`;
function page(content=proof,contact=address,attrs=""){
  return `<!doctype html><html><head><title>Regler for medlemskab – Bramming Fitness</title><link rel="canonical" href="${url}"></head><body>
  <h1>Regler for medlemskab</h1><main><h1>Regler for medlemsskab</h1></main>
  <div id="av_section_2"><div class="post-entry-37"><div class="entry-content-wrapper"><div class="flex_column">${article(content,attrs)}</div></div></div></div>
  <div id="footer"><section id="text-5"><div class="textwidget">${contact}<span hidden>social icon</span></div></section></div></body></html>`;
}

test("Bramming recheck uses the visible named sibling article and exact operator address",()=>{
  const f=reviewedArticleFingerprint(page(),url);
  assert.ok(f.text.includes(proof));
  assert.ok(f.text.includes("Bramming Fitness Idræts Allé 10 6740 Bramming"));
  assert.equal(f.digest,brammingFitnessArticle(page(),url).digest);
  assert.notEqual(f.digest,brammingFitnessArticle(page(proof+" Alle vilkår kan ændres."),url).digest);
});

test("reject hidden, displaced, wrong venue or unrelated membership content",()=>{
  for(const h of [
    page(proof,address,"hidden"),
    page(proof,address,"style='display:none'"),
    page(proof,address,"style='opacity:0'"),
    page(`<span aria-hidden="true">${proof}</span>`),
    page(proof,`<span hidden>${address}</span>`),
    page(proof,`<script>${address}</script>`),
    page(proof,address.replace("Allé 10","Allé 12")),
    page(proof,address).replace("av_section_2","av_section_3"),
    page(proof,address).replace("Bramming Fitness</title>","Other Fitness</title>"),
    page("").replace("</body>",`<div>${proof}</div></body>`),
  ])assert.throws(()=>brammingFitnessArticle(h,url));
  assert.throws(()=>brammingFitnessArticle(page(),"https://www.brammingfitness.dk/"));
});
