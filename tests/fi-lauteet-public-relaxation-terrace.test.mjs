import test from "node:test";
import assert from "node:assert/strict";
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
const id="fi-avantosauna-lauteet-siilinjarvi",url="https://lauteetsauna.fi/ohjeet-saunomaan-tulijalle/saunaetiketti/",at="2027-01-01T09:56:00Z";
const get=(idArg=id)=>structuredClone(seed.facilities.find(f=>f.id===idArg));
const apply=f=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
test("Lauteet Siilinjärvi offers a public outdoor rest terrace, not the other venue or indoor room",()=>{
 const f=get(),s=f.sections.find(x=>x.id===id),before=structuredClone(s);apply(f);
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.source.url,url);
 assert.match(s.amenities.relaxArea.note,/ulkoterassi/);assert.match(s.amenities.relaxArea.note,/Erillistä sisäoleskelutilaa ei ole vahvistettu/);
 for(const key of ["hours","exceptions","closure","pools"])assert.deepEqual(s[key],before[key]);
 const page=finnishVisitorPages("fi",f,at,true).find(p=>p.url===url&&p.keys.includes("relaxArea"));assert.ok(page);
 const wrong=get();wrong.sections[0].address="Other street 2";apply(wrong);assert.notEqual(wrong.sections[0].amenities.relaxArea?.available,true);
 const h=get("fi-lauteet-hameenlinna");apply(h);assert.notEqual(h.sections[0].amenities.relaxArea?.source?.url,url);
 const old=structuredClone(s.amenities.relaxArea);assert.throws(()=>applyFinnishVisitorPage(page,s,"<title>Changed article</title><article>New edition</article>",at),/changed/);assert.deepEqual(s.amenities.relaxArea,old);
});
test("Halkoniemi's post-renovation current city listing verifies only the outdoor cooling seating",()=>{
 const idArg="fi-halkoniemen-sauna-nokia",f=get(idArg),s=f.sections.find(x=>x.id===idArg),u="https://visitnokia.fi/kohteet/halkoniemen-sauna/";
 s.amenities.relaxArea={available:null}; // production collector did not substantiate old seed flag
 apply(f);assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.source.url,u);
 assert.match(s.amenities.relaxArea.note,/terassi ja penkkejä vilvoitteluun/);assert.match(s.amenities.relaxArea.note,/erillistä sisäloungea ei ole vahvistettu/);
 const source=finnishVisitorPages("fi",f,at,true).find(p=>p.url===u&&p.keys.includes("relaxArea"));assert.ok(source);
 const wrong=get(idArg);wrong.sections[0].amenities.relaxArea={available:null};wrong.sections[0].address="Other street 2";apply(wrong);assert.notEqual(wrong.sections[0].amenities.relaxArea?.available,true);
 const old=structuredClone(s.amenities.relaxArea);assert.throws(()=>applyFinnishVisitorPage(source,s,"<title>Changed article</title><article>New edition</article>",at),/changed/);assert.deepEqual(s.amenities.relaxArea,old);
});
