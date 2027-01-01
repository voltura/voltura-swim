import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";

const at = "2027-01-01T07:40:00Z";
const id = "fi-siltamaen-uimahalli";
const url = "https://www.urheiluhallit.fi/aukioloajat/siltamaki/";
const get = ()=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply = (f,t=at)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},t);

test("Siltamäki lift outage is an ongoing equipment warning, not a global closure",()=>{
  const f=get(),s=f.sections[0],before=structuredClone(s);
  apply(f);
  const notice=s.notices.find(n=>n.url===url);
  assert.equal(notice.ongoing,true);
  assert.equal(notice.to,undefined);
  assert.match(notice.text,/Allashissi.*toistaiseksi pois käytöstä/);
  for(const key of ["pools","admission","hours","schedules","exceptions","closure","unavailableAmenities","amenities"])
    assert.deepEqual(s[key],before[key]);
  const pages=finnishVisitorPages("fi",f,at,true);
  assert.ok(pages.some(p=>p.keys.includes("visitor")&&p.url===url));
  apply(f);
  assert.equal(s.notices.filter(n=>n.url===url).length,1);
  const wrong=get();wrong.sections[0].address="Wrong road";
  apply(wrong);assert.ok(!wrong.sections[0].notices.some(n=>n.url===url));
  const premature=get();apply(premature,"2027-01-01T07:20:00Z");
  assert.ok(!premature.sections[0].notices.some(n=>n.url===url));
});

test("Paanu dedicated sauna yoga is scoped to self-guided exercise, not the main spa",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id==="fi-harman-kylpyla"));
  const s=f.sections.find(s=>s.id==="fi-paanu-relax-spa");
  const main=f.sections.find(s=>s.id==="fi-harman-kylpyla");
  // Existing visitor proofs may add geometry/main spa facts; test only
  // the new class guidance against the exact section and its source.
  const source="https://harmankylpyla.fi/paanun-saunat/";
  const before=structuredClone(s), mainBefore=structuredClone(main);
  apply(f);
  assert.deepEqual(s.amenities.classes,before.amenities.classes);
  assert.deepEqual(s.sources.visit,before.sources.visit);
  assert.deepEqual(s.visit.notes.slice(0,-1),before.visit.notes);
  assert.match(s.visit.notes.at(-1),/omatoimisesti/);
  assert.match(s.visit.notes.at(-1),/ohjaajan vetämät tunnit eivät ole vahvistettuja/);
  assert.deepEqual(s.visit.links.slice(0,-1),before.visit.links);
  assert.equal(s.visit.links.at(-1).url,source);
  assert.deepEqual(main.amenities.classes,mainBefore.amenities.classes);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.sectionId===s.id&&p.keys.includes("visitor")&&!p.keys.includes("classes")&&p.url===source));
  apply(f);assert.equal(s.visit.notes.filter(n=>n.includes("joogasaunassa")).length,1);
  const wrong=structuredClone(seed.facilities.find(f=>f.id==="fi-harman-kylpyla"));
  wrong.sections.find(s=>s.id==="fi-paanu-relax-spa").website="https://example.invalid/";
  apply(wrong);
  assert.ok(!wrong.sections.find(s=>s.id==="fi-paanu-relax-spa").visit.links.some(l=>l.url===source));
});

for(const [id,available,url,phrase] of [
  ["fi-vesannon-talviuintipaikka",true,"https://vesanto.fi/hyvinvointi/liikunta-ja-ulkoilu/puistot-ja-uimarannat/talviuintipaikka/",/siirrettävä saunakärry/],
  ["fi-sahanlammen-talviuintipaikka",false,"https://www.suomi.fi/palvelut/uimarannat-ja-avannot-seinajoen-kaupunki/5299ba45-4ceb-461e-a732-b4239af850ac",/talviuintipaikka on saunaton/],
]) {
  test(id+" sauna availability keeps exact site and distinct visit terms",()=>{
    const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],before=structuredClone(s);
    apply(f);
    assert.equal(s.amenities.sauna.available,available);
    assert.equal(s.amenities.sauna.source.url,url);
    assert.match(s.amenities.sauna.note,phrase);
    for(const key of ["pools","admission","hours","schedules","exceptions","closure","unavailableAmenities"])assert.deepEqual(s[key],before[key]);
    assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("sauna")&&p.url===url));
    const wrong=structuredClone(seed.facilities.find(f=>f.id===id));wrong.sections[0].address="Wrong road";
    apply(wrong);assert.notEqual(wrong.sections[0].amenities.sauna?.source?.url,url);
  });
}

test("Aurinkolahti future sauna project is not an open sauna or swim closure",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id==="fi-aurinkolahden-talviuintipaikka-helsinki")),s=f.sections[0],before=structuredClone(s);
  apply(f);
  const source="https://omastadi.hel.fi/results/178";
  const n=s.notices.find(n=>n.url===source);
  assert.equal(n.ongoing,true);
  assert.match(n.text,/alkuvuodesta 2027/);
  assert.match(n.text,/tarkkaa avauspäivää ei ole vahvistettu/);
  for(const key of ["pools","admission","hours","schedules","exceptions","closure","unavailableAmenities","amenities"])assert.deepEqual(s[key],before[key]);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("visitor")&&p.url===source));
});
