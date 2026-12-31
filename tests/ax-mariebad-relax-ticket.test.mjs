import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { mariebadTariffPage, applyMariebadTariff, mariebadRelaxTariffPage, applyMariebadRelaxTariff } from "../scripts/aland-mariebad-tariff.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json",import.meta.url),"utf8"));
const venue=catalogue.facilities.find(f=>f.id==="ax-mariebad");
const now="2026-12-31T10:10:00Z";
const next="2026-12-31T10:11:00Z";
const ordinary=mariebadTariffPage("ax",venue,now,true),relax=mariebadRelaxTariffPage("ax",venue,now,true);
test("Mariebad private relax is a separate price source, not general swimming admission",()=>{
  assert.notEqual(ordinary.url,relax.url);
  const wrong=structuredClone(venue);wrong.sections[0].address="Different address";
  assert.equal(mariebadRelaxTariffPage("ax",wrong,now,true),undefined);
  const s=structuredClone(venue.sections[0]);
  assert.throws(()=>applyMariebadRelaxTariff(relax,s,"<title>Relaxavdelning</title><main>63 euro</main>",now),/changed/);
  assert.deepEqual(s,venue.sections[0]);
});
test("Live municipal price pages independently preserve swimming admission and private relax tariff",{skip:process.env.AX_MARIEBAD_RELAX_LIVE!=="1"},async()=>{
  const ordinaryHtml=await fetchNordicSource(ordinary.url);
  const relaxHtml=await fetchNordicSource(relax.url);
  for(const order of ["relax-first","ordinary-first"]){
    const section=structuredClone(venue.sections[0]);
    if(order==="relax-first"){
      applyMariebadRelaxTariff(relax,section,relaxHtml,now);
      applyMariebadTariff(ordinary,section,ordinaryHtml,now);
    }else{
      applyMariebadTariff(ordinary,section,ordinaryHtml,now);
      applyMariebadRelaxTariff(relax,section,relaxHtml,now);
    }
    assert.equal(section.admission.length,2);
    const swimming=section.admission.find(row=>row.url===ordinary.url);
    const privateOffer=section.admission.find(row=>row.url===relax.url);
    assert.ok(swimming.prices.includes("Vuxna 10,30 €"));
    assert.deepEqual(privateOffer.prices,["1–4 vuxna eller 1–6 barn och unga: 63 € per sällskap","5 vuxna eller fler: 16 € per vuxen","7 barn och unga eller fler (4–19 år): 11 € per person"]);
    applyMariebadTariff(ordinary,section,ordinaryHtml,next);
    assert.equal(section.admission.find(row=>row.url===ordinary.url).checkedAt,next);
    assert.equal(section.admission.find(row=>row.url===relax.url).checkedAt,now);
    applyMariebadRelaxTariff(relax,section,relaxHtml,next);
    assert.equal(section.admission.find(row=>row.url===relax.url).checkedAt,next);
    assert.deepEqual(section.hours,venue.sections[0].hours);
    const changed=structuredClone(section);
    changed.admission.find(row=>row.url===relax.url).prices=["Independent edited price"];
    const before=structuredClone(changed);
    applyMariebadRelaxTariff(relax,changed,relaxHtml,"2026-12-31T10:12:00Z");
    assert.deepEqual(changed,before);
  }
});
