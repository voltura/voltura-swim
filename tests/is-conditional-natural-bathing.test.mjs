import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8")),now="2026-12-31T11:04:43Z";
const site=(d,id)=>d.facilities.find(f=>f.id===id),section=(d,id)=>site(d,id).sections[0];
const hell="is-hellulaug",reyk="is-reykjafjardarlaug",url="https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/sumarid-i-vesturbyggd/";
const legacy="Ferðavefir lýsa ókeypis baði með valfrjálsu framlagi. Enginn staðfestur fastur opnunartími liggur fyrir.";
test("Conditional natural bathing access repairs the exact old note without marking open now",async()=>{
 const prior=structuredClone(seed),s=section(prior,hell);
 s.visit.notes=s.visit.notes.filter(n=>!n.includes("Sveitarfélagið segir að Hellulaug sé opin"));
 s.visit.notes.push(legacy,"Unrelated visitor advice");
 s.visit.links=s.visit.links.filter(l=>l.url!==url);
 s.sources.visit={url:"https://www.flokalundur.is/is/blog/hellulaug",checkedAt:"2026-12-11T11:43:37.027Z"};
 const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const next=await refresh(prior),n=section(next,hell);
 assert.ok(!n.visit.notes.includes(legacy));assert.ok(n.visit.notes.includes("Unrelated visitor advice"));
 assert.ok(n.visit.notes.some(x=>x.includes("að því gefnu að vegir séu opnir")));
 assert.ok(n.visit.links.some(x=>x.url===url));assert.deepEqual(n.hours,[]);assert.deepEqual(section(next,reyk).hours,[]);
 assert.deepEqual(section(await refresh(next),hell).visit,n.visit);
});
test("Exact Reykjafjarðarlaug price does not transfer to the separate Hellulaug",()=>{
 const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission")),f=site(seed,reyk);
 assert.ok(pageFor(f));assert.equal(pageFor(site(seed,hell)),undefined);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Live regional authority confirms conditional access; directory separately confirms free voluntary-donation admission",{skip:process.env.IS_NATURAL_ACCESS_LIVE!=="1"},async()=>{
 const a=reviewedArticleFingerprint(await fetchNordicSource(url),url);
 assert.ok(a.text.includes("Reykjafjarðarlaug og Hellulaug eru opnar allan sólarhringinn að því gefnu að vegir séu opnir."));
 const f=site(seed,reyk),p=nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission")),s=structuredClone(f.sections[0]);
 applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
 assert.deepEqual(s.admission[0].prices,["Ókeypis"]);assert.ok(s.admission[0].terms[0].includes("frjáls framlög"));
 assert.equal(s.admission[0].url,"https://laug.is/laug/reykjafjardarlaug");assert.deepEqual(s.hours,[]);
});
