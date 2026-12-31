import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {retireExpiredIcelandicPriceNotes} from "../scripts/iceland-expired-price-notes.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-skogarbod",f=seed.facilities.find(f=>f.id===id),s=f.sections[0],entry={facility:f,section:s};
const before="2026-12-31T23:59:59Z",after="2027-01-01T00:00:00Z";
const expected=s.visit.notes.map(n=>n.includes("handklæðaleiga 1.400 kr.")&&n.startsWith("Opið daglega")?"Opið daglega 10:00-24:00, úr vatni 23:30; handklæði eru til leigu.":n.startsWith("Warm single admission is 7,490 ISK.")?"Calm and Delight are separate packages.":n);
test("Retirement of exact expired Forest Lagoon prose occurs at the new year only",()=>{
 const t=structuredClone(s);
 assert.equal(retireExpiredIcelandicPriceNotes("is",f,t,entry,before),false);assert.deepEqual(t,s);
 assert.ok(retireExpiredIcelandicPriceNotes("is",f,t,entry,after));assert.deepEqual(t.visit.notes,expected);
 assert.deepEqual(t.visit.links,s.visit.links);assert.deepEqual(t.sources,s.sources);assert.deepEqual(t.admission,s.admission);
 assert.equal(retireExpiredIcelandicPriceNotes("is",f,t,entry,after),false);
 for(const change of [x=>{x.address="Other";},x=>{x.sources.visit.checkedAt=after;},x=>{x.sources.visit.url="https://example.org/independent";}]){
  const other=structuredClone(s);change(other);const untouched=structuredClone(other);
  assert.equal(retireExpiredIcelandicPriceNotes("is",f,other,entry,after),false);assert.deepEqual(other,untouched);
 }
});
test("Offline full refresh cannot resurrect retired price prose from seed",async()=>{
 const run=(d,now)=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(seed,before),b=await run(a,after),c=await run(b,after);
 const notes=d=>d.facilities.find(f=>f.id===id).sections[0].visit.notes;
 assert.ok(notes(a).some(n=>n.startsWith("Warm single admission is 7,490 ISK.")));
 const faqNote="Algengar spurningar Skógarbaðanna staðfesta merkt bílastæði og fullbúinn búningsklefa fyrir fatlaða gesti. Færsla ofan í vatnið er ekki útskýrð; óskið eftir upplýsingum hjá starfsfólki. Enska spurningasíðan gefur 37–39 °C í aðallauginni, 39–41 °C í heitari lauginni og um 12 °C í kalda pottinum; eldri íslenska lýsingin skráir báðar stóru laugarnar um 37 °C.";
 assert.deepEqual(notes(b),[...expected,faqNote]);assert.deepEqual(notes(c),[...expected,faqNote]);
});
test("Official direct page announces a New Year adjustment but no new numeric tariff",{skip:process.env.IS_FOREST_EXPIRY_LIVE!=="1"},async()=>{
 const url="https://www.forestlagoon.is/is",a=reviewedArticleFingerprint(await fetchNordicSource(url),url);
 assert.equal(a.digest,"c12244b3e89dbd69d21dc53bfd4ccbf72b90ea70713b126765d75409135a4a76");
 assert.ok(a.text.includes("Þrátt fyrir skattahækkunina mun verðskrá okkar um áramót taka lítillegum breytingum, en einungis í samræmi við áður áætlaða vísitöluhækkun."));
});
