import test from "node:test";
import assert from "node:assert/strict";
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
const id="fi-harman-kylpyla",urls=["https://harmankylpyla.fi/kylpyla/","https://harmankylpyla.fi/altaat-ja-saunat/"],at="2027-01-01T09:43:00Z";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply=(f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);
test("Härmä maintenance notices retain both exact periods and affect neither other pools nor Paanu",()=>{
 const f=get(),s=f.sections.find(x=>x.id===id),paanu=f.sections.find(x=>x.id==="fi-paanu-relax-spa");
 apply(f,"2026-12-29T00:00:00Z");
 const priorPaanu=structuredClone(paanu);const before=structuredClone(s);
 apply(f);const notices=s.notices.filter(n=>urls.includes(n.url));
 assert.deepEqual(notices.map(n=>[n.from,n.to]),[["2027-01-04","2027-01-10"],["2027-01-18","2027-01-24"]]);
 assert.match(notices[0].text,/Keidasallas ja sen lastenallas/);assert.match(notices[1].text,/16 metrin allas/);
 for(const n of notices)assert.match(n.text,/Muut altaat ovat käytössä/);
 for(const key of ["amenities","hours","exceptions","closure"])assert.deepEqual(s[key],before[key]);
 // Independent prior Paanu review may populate its own facts; our two
 // sources and planned notices must never appear on that separate section.
 assert.deepEqual(paanu.notices,priorPaanu.notices);assert.deepEqual(paanu.hours,priorPaanu.hours);
 const pages=finnishVisitorPages("fi",f,at,true).filter(p=>urls.includes(p.url)&&p.keys.includes("visitor"));assert.equal(pages.length,2);
 const unchanged=structuredClone(s.notices);assert.throws(()=>applyFinnishVisitorPage(pages[0],s,"<title>Changed article</title><article>New edition</article>",at),/changed/);assert.deepEqual(s.notices,unchanged);
 const later=get();apply(later,"2027-01-11T00:00:00Z");assert.equal(later.sections.find(x=>x.id===id).notices.filter(n=>urls.includes(n.url)).length,1);
 const expired=get();apply(expired,"2027-01-25T00:00:00Z");assert.equal(expired.sections.find(x=>x.id===id).notices.filter(n=>urls.includes(n.url)).length,0);
});
