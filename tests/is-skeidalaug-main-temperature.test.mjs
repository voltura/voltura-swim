import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import test from "node:test";
import {getDocumentProxy} from "unpdf";
import {recoverSkeidalaugTemperature} from "../scripts/is-skeidalaug-temperature-recovery.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {readNordicVisitorDocument} from "../scripts/nordic-visitor-document.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-skeidalaug",find=d=>d.facilities.find(f=>f.id===id),f=find(seed),s=f.sections[0],entry={facility:f,section:s},now="2026-12-31T13:15:09Z";
const source=s.pools[0].temperatureSource;
const without=s=>{const t=structuredClone(s);delete t.pools[0].temperature;delete t.pools[0].temperatureSource;return t;};
test("Recover exact existing dated main-pool temperature independently of geometry",()=>{
 const prior=without(s),t=structuredClone(prior);t.pools[0].width=8;t.pools[0].lanes=4;t.pools[0].lanesSource={url:"https://example.org/independent-lanes",checkedAt:now};
 const expected=structuredClone(t);expected.pools[0].temperature=[30,32];expected.pools[0].temperatureSource=source;
 assert.ok(recoverSkeidalaugTemperature("is",f,t,entry,now));assert.deepEqual(t,expected);
 assert.equal(recoverSkeidalaugTemperature("is",f,t,entry,now),false);
 for(const change of [x=>{x.pools[0].temperature=[28,29];},x=>{x.pools[0].temperatureSource={url:"https://example.org/independent",checkedAt:now};},x=>{x.pools[0].width=9;},x=>{x.pools[0].length=17;},x=>{x.sources.poolMeasurements.url="https://example.org/geometry";},x=>{x.address="Other site";}]){
  const other=without(s);change(other);const old=structuredClone(other);assert.equal(recoverSkeidalaugTemperature("is",f,other,entry,now),false);assert.deepEqual(other,old);
 }
 const wrong=structuredClone(entry);wrong.section.pools[0].temperature=[28,29];assert.equal(recoverSkeidalaugTemperature("is",f,without(s),wrong,now),false);
});
test("Full offline replay restores missing seed/live temperature only, preserving original 2026 proof into 2027",async()=>{
 const missing=structuredClone(seed),m=find(missing).sections[0];m.pools=without(m).pools;
 const run=(d,at)=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(at),canStartSource:()=>false,report:()=>{}});
 const a=await run(missing,now),b=await run(a,"2027-01-01T00:01:00Z");
 for(const t of [find(a).sections[0],find(b).sections[0]]){
  assert.deepEqual(t.pools[0].temperature,[30,32]);assert.deepEqual(t.pools[0].temperatureSource,source);assert.equal(t.pools[0].width,8);
 }
});
test("Direct official 2026 PDF confirms the historical main temperature range",{skip:process.env.IS_SKEIDA_TEMP_LIVE!=="1"},async()=>{
 const b=await readNordicVisitorDocument(source.url,fetch);assert.equal(createHash("sha256").update(b).digest("hex"),"498ccdb4a50533fe2f6770a29332a3dbd12510eabf1d54446832599463d41a5a");
 const doc=await getDocumentProxy(new Uint8Array(b),{verbosity:0,isEvalSupported:false});const page=await doc.getPage(1);
 const text=(await page.getTextContent()).items.map(x=>x.str).join(" ").replace(/\s+/g," ");
 assert.ok(text.includes("Sundlaug: 30-32° - Heitir pottar: 38-41° - Kaldur pottur: 4-6°"));
});
