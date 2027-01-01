import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseCloudSpaAdmission } from "../scripts/cloud-spa-admission.mjs";
import { cloudSpaSourceReader } from "../scripts/cloud-spa-pool-facts.mjs";
import { hotelSpaBrowserSource } from "../scripts/hotel-spa-browser-source.mjs";
import { cloudSpaDayVisitUrl } from "../scripts/cloud-spa-day-visit.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const id="hotell-ostersund-cloud-spa", rule=rules[id][0];
const page='<html><head><title>Spa i Östersund – Cloud Spa på taket | Hotell Östersund</title><link rel="canonical" href="'+rule.url+'"></head><body><h1>Cloud Spa</h1><div><div><p>Dagspa</p><h3>En hel dag på Cloud</h3>' +
  '<div><p>Sön – tors</p><p>395 kr</p></div><div><p>Fre – lör</p><p>495 kr</p></div><p>Slottider</p><div><span>09 – 12</span><span>12 – 16</span><span>16 – 20</span><span>20 – 22</span></div>' +
  '<p>Fre – lör erbjuds sista slottiden 20 – 23. Tider kan variera under sommaren — stäm av med receptionen.</p><a href="'+cloudSpaDayVisitUrl+'">Boka dagspa</a></div>' +
  '<div><h3>Vi har öppet</h3><span>Barn upp till 15 år välkomna 09 – 12.</span><span>Spaentré barn — boende 95 kr / icke-boende 165 kr.</span><span>Hotellgäst — spaentré 250 kr (ingår i spapaket).</span></div></div><p>Dubbla jacuzzis inomhus</p></body></html>';

test("Cloud day entry separates standard published day pass from child and hotel-guest conditions",()=>{
  const parse=html=>parseCloudSpaAdmission(html,rule);
  const a=parse(page);
  assert.deepEqual(a.prices,["Dagspa söndag–torsdag – 395 kr","Dagspa fredag–lördag – 495 kr","Barn, icke-boende enligt prisöversikten – 165 kr","Barn, hotellgäster – 95 kr","Hotellgäst – 250 kr (ingår i spapaket)"]);
  assert.match(a.terms.join(" "),/upp till 15 år.*09–12.*specificerar inte undantag.*pris.*15-åringar/);
  assert.throws(()=>parse(page.replace("395 kr","från 395 kr")),/tariff/);
  assert.throws(()=>parse(page.replace("495 kr","från 495 kr")),/tariff/);
  assert.throws(()=>parse(page.replace("icke-boende 165","boende 165")),/conditions/);
  assert.throws(()=>parse(page.replace("15 år","14 år")),/conditions/);
  assert.throws(()=>parse(page.replace("<span>Spaentré barn","<span hidden>Spaentré barn")),/conditions/);
  assert.throws(()=>parse(page.replace(cloudSpaDayVisitUrl,"https://example.test/")),/day entry/);
  assert.throws(()=>parse(page.replace("<p>395 kr","<p><del>395 kr</del>")),/tariff/);
});

test("collector reuses rendered Cloud page and preserves existing booking-specific visitor notes",async()=>{
  let renders=0;
  // The global per-run source cache has already rendered this document.
  const sourceReader=cloudSpaSourceReader(async()=>page,(url,html)=>hotelSpaBrowserSource(url,html,()=>{renders++;throw Error("second renderer");}));
  assert.equal(await sourceReader(rule.url),page);
  assert.equal(renders,0);
  const visit={notes:["Separat dagspa för barn: 165 kr för barn 5–14 år. Barn under 5 år går in gratis."],links:[]};
  const f={id,sections:[{id,visit:structuredClone(visit)}]},wrong={id:"wrong",sections:[{id}]};
  const failures=[];
  const attempt=async(label,run)=>{try{return await run();}catch(e){failures.push(e.message);}};
  await refreshAdmission([f,wrong],rules,new Map(),sourceReader,attempt,"2027-01-01T08:30:00Z","2027-01-01");
  assert.deepEqual(f.sections[0].visit,visit);
  assert.equal(f.sections[0].admission[0].prices.length,5);
  assert.equal(wrong.sections[0].admission,undefined);
  assert.match(failures[0],/Incorrect Cloud Spa/);
  assert.equal(renders,0);
});
