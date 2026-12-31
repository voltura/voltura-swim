import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";
const rules=JSON.parse(readFileSync(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const fixtures=new Map([
  ["vilanbadet","vilan-price"],["varnamo-simhall","varnamo-price"],
  ["trelleborgs-badhus","trelleborg-price"],["grums-bad-och-sport","grums-price"],
].map(([id,path])=>[id,readFileSync(new URL("./fixtures/"+path+"-2026-12-30.html",import.meta.url),"utf8")]));
async function run(id,day,html=fixtures.get(id),previous,fail=false){
  const section={id}, failures=[];
  await refreshAdmission([{name:id,sections:[section]}],rules,new Map(previous?[[id,previous]]:[]),async url=>{
    const active=rules[id].filter(rule=>(!rule.validFrom||day>=rule.validFrom)&&(!rule.validTo||day<=rule.validTo));
    if(fail||(id==="trelleborgs-badhus" ? !active.some(rule=>url===rule.url&&rule.format!=="pdf") : url!==rules[id][0].url))throw Error("unavailable fixture");
    return html;
  },async(key,task)=>{try{return await task()}catch{failures.push(key);}},day+"T09:00:00Z",day);
  return {section,failures};
}
const price=(s,title="Priser och badentré")=>s.admission.find(a=>a.title===title);
test("Vilanbadet selects exact current calendar-year day and sauna tariffs",async()=>{
  const {section:old}=await run("vilanbadet","2026-12-31");
  const {section:next}=await run("vilanbadet","2027-01-01");
  assert.equal(price(old).scope,"Engångsentré 2026");
  assert.equal(price(next).scope,"Engångsentré 2027");
  assert.ok(price(old).prices.includes("Vuxen – 104 kronor"));
  assert.ok(price(next).prices.includes("Vuxen – 107 kronor"));
  assert.equal(price(next).prices.length,5);
  assert.match(price(next).terms[0],/1 vuxen \+ 4 barn/);
  assert.match(price(old,"Bastu Aufguss").prices[0],/20 kronor/);
  assert.match(price(next,"Bastu Aufguss").prices[0],/30 kronor/);
  const {section:failure}=await run("vilanbadet","2027-01-01",undefined,old,true);
  assert.deepEqual(price(failure).prices,[]);
  const {section:held}=await run("vilanbadet","2027-01-02",undefined,next,true);
  assert.deepEqual(price(held),price(next));
});
test("Värnamo's same caption exists in both accordions; retain exact local-year scope",async()=>{
  const {section:old}=await run("varnamo-simhall","2026-12-31");
  const {section:next}=await run("varnamo-simhall","2027-01-01");
  assert.ok(price(old).prices.includes("Vuxen från 18 år – 57 kr"));
  assert.ok(price(next).prices.includes("Vuxen från 18 år – 60 kr"));
  assert.ok(price(next).prices.includes("Ungdom från 7 år – 30 kr"));
  assert.ok(price(next).prices.includes("Pensionär från 67 år – 40 kr"));
  assert.equal(price(next).prices.length,7);
  const {section:failure}=await run("varnamo-simhall","2027-01-01",fixtures.get("varnamo-simhall").replace("Priser 2027 - Inträde","Priser 2026 - Inträde").replace(">Priser 2027 - Inträde<",">Priser 2026 - Inträde<"),old);
  assert.deepEqual(price(failure).prices,[]);
});
test("Trelleborg and Grums only publish the newly dated 2027 tariffs after local rollover",async()=>{
  const {section:oldTrelleborg}=await run("trelleborgs-badhus","2026-12-31");
  // The newly reviewed 2026 authority is a different PDF, not the 2027
  // HTML fixture. Without the matching PDF the prior date remains unknown.
  assert.ok(!oldTrelleborg.admission?.some(a=>a.prices?.length));
  const {section:oldGrums}=await run("grums-bad-och-sport","2026-12-31");
  assert.deepEqual(price(oldGrums).prices,[]);
  const {section:t}=await run("trelleborgs-badhus","2027-01-01");
  assert.ok(price(t).prices.includes("Vuxen (från 18 år) – Enkelbiljett: 80 kronor"));
  assert.equal(price(t).prices.length,5);
  const {section:g}=await run("grums-bad-och-sport","2027-01-01");
  assert.deepEqual(price(g).prices,["Vuxen: 60 kr","Pensionär: 50 kr","Barn och ungdom 6–19 år: 40 kr","Barn under 6 år: fritt inträde"]);
  const changed=fixtures.get("grums-bad-och-sport").replace("Från 1/1 6-19 år","Från 1/1 5-19 år");
  const {section:failure,failures}=await run("grums-bad-och-sport","2027-01-02",changed,g);
  assert.ok(failures.length);assert.deepEqual(price(failure),price(g));
});

test("Kallis and Pålsjöbaden switch published day-ticket age tiers only on 1 January", async () => {
  const sources = await import("../data/admission-sources.json", { with: { type: "json" } }).then(m => m.default);
  const oldRow = "Dagskort fram till och med 31 december 2026: vuxen 85 kronor, 13–15 år 40 kronor";
  const newRow = "Dagskort från och med 1 januari 2027: vuxen 90 kronor, 13–15 år 45 kronor";
  const html = '<main><h1>Kallbadhus</h1><h2>Priser</h2><p>' + oldRow + '<br>' + newRow +
    '<br>Klippkort 10 gånger: 750 kronor</p><p>Barn under 13 år går in gratis tillsammans med förälder.</p></main>';
  for (const id of ["kallis-helsingborg", "palsjobaden"]) {
    const read = async (date, body, prior) => {
      const current = { id };
      await refreshAdmission([{ name: id, sections: [current] }], sources, new Map([[id, prior]]),
        async () => { if (!body) throw Error("offline"); return body; },
        async (_, fn) => { try { return await fn(); } catch { return undefined; } }, date + "T12:00:00Z", date);
      return current;
    };
    const dec = await read("2026-12-31", html);
    assert.deepEqual(dec.admission.flatMap(item => item.prices), [oldRow]);
    const jan = await read("2027-01-01", html, dec);
    assert.deepEqual(jan.admission.flatMap(item => item.prices), [newRow]);
    assert.deepEqual((await read("2027-01-01", null, dec)).admission.flatMap(item => item.prices), []);
    assert.deepEqual((await read("2027-01-02", html.replace(newRow, ""), undefined)).admission.flatMap(item => item.prices), []);
    assert.deepEqual((await read("2028-01-01", html)).admission.flatMap(item => item.prices), []);
  }
});

test("Åkerbobadet outdoors uses the published 2027 summer column and not the winter tariff", async () => {
  const id = "akerbobadet-utomhus";
  const html = '<main><div class="page-content"><h1>Åkerbobadet</h1><h2>Priser 2027</h2>' +
    '<table><tr><th>Åkerbobadet</th><th>september-maj</th><th>juni-augusti</th></tr>' +
    '<tr><td>Vuxna</td><td>65 kronor</td><td>65 kronor</td></tr>' +
    '<tr><td>Barn</td><td>60 kronor</td><td>55 kronor</td></tr>' +
    '<tr><td>Pensionärer</td><td>60 kronor</td><td>55 kronor</td></tr>' +
    '<tr><td>Vattengymnastik</td><td>70 kronor</td><td>75 kronor</td></tr></table></div></main>';
  const before = (await run(id, "2026-12-31", html)).section;
  assert.deepEqual(before.admission.flatMap(item => item.prices), []);
  const after = (await run(id, "2027-01-01", html, before)).section;
  assert.deepEqual(after.admission.flatMap(item => item.prices), [
    "Vuxna (juni-augusti) – 65 kronor", "Barn (juni-augusti) – 55 kronor", "Pensionärer (juni-augusti) – 55 kronor",
  ]);
  assert.equal((await run(id, "2027-01-01", html.replace("juni-augusti", "oktober-mars"))).section.admission, undefined);
});
