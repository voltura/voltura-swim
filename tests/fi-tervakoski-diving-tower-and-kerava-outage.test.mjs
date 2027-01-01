import test from "node:test";
import assert from "node:assert/strict";
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
const at="2027-01-01T09:53:00Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply=f=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
test("Tervakoski confirms tower exists but not its height or repair completion",()=>{
 const id="fi-tervakosken-uimahalli",f=get(id),s=f.sections.find(x=>x.id===id),before=structuredClone(s),url=s.website;apply(f);
 assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.divingTower.source.url,url);
 assert.match(s.amenities.divingTower.note,/korjauksen valmistumista ei ole vahvistettu/);
 for(const key of ["hours","exceptions","closure","pools"])assert.deepEqual(s[key],before[key]);
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.url===url&&p.keys.includes("divingTower"));assert.ok(page);
 const wrong=get(id);wrong.sections[0].address="Other street 2";apply(wrong);assert.notEqual(wrong.sections[0].amenities.divingTower?.available,true);
 const old=structuredClone(s.amenities.divingTower);assert.throws(()=>applyFinnishVisitorPage(page,s,"<title>Changed article</title><article>New edition</article>",at),/changed/);assert.deepEqual(s.amenities.divingTower,old);
});
test("Kerava visitor notice names only the two temporary outages, preserves indoor and outdoor services",()=>{
 const id="fi-keravan-uimahalli",f=get(id),s=f.sections.find(x=>x.id===id),out=f.sections.find(x=>x.id==="fi-keravan-maauimala");
 const before=structuredClone(s),beforeOut=structuredClone(out);apply(f);
 const n=s.notices.find(n=>n.url===s.website);assert.equal(n.from,"2026-12-22");assert.equal(n.ongoing,true);
 assert.match(n.text,/miesten höyrysauna/);assert.match(n.text,/Keijo-kuntosali/);assert.match(n.text,/29.12.2026/);assert.match(n.text,/ei ole vahvistettu/);assert.equal(n.to,undefined);
 for(const key of ["hours","exceptions","closure"])assert.deepEqual(s[key],before[key]);
 assert.deepEqual(s.amenities.sauna,before.amenities.sauna);assert.deepEqual(s.amenities.gym,before.amenities.gym);
 assert.deepEqual(out.notices,beforeOut.notices);assert.deepEqual(out.hours,beforeOut.hours);
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.url===s.website&&p.keys.includes("visitor"));assert.ok(page);
 const old=structuredClone(s.notices);assert.throws(()=>applyFinnishVisitorPage(page,s,"<title>Changed article</title><article>New edition</article>",at),/changed/);assert.deepEqual(s.notices,old);
});
