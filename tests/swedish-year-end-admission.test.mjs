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
    if(fail||url!==rules[id][0].url)throw Error("unavailable fixture");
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
  for(const id of ["trelleborgs-badhus","grums-bad-och-sport"]){
    const {section:old}=await run(id,"2026-12-31");
    assert.deepEqual(price(old).prices,[]);
  }
  const {section:t}=await run("trelleborgs-badhus","2027-01-01");
  assert.ok(price(t).prices.includes("Vuxen (från 18 år) – Enkelbiljett: 80 kronor"));
  assert.equal(price(t).prices.length,5);
  const {section:g}=await run("grums-bad-och-sport","2027-01-01");
  assert.deepEqual(price(g).prices,["Vuxen: 60 kr","Pensionär: 50 kr","Barn och ungdom 6–19 år: 40 kr","Barn under 6 år: fritt inträde"]);
  const changed=fixtures.get("grums-bad-och-sport").replace("Från 1/1 6-19 år","Från 1/1 5-19 år");
  const {section:failure,failures}=await run("grums-bad-och-sport","2027-01-02",changed,g);
  assert.ok(failures.length);assert.deepEqual(price(failure),price(g));
});
