import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianTariffRoute,norwegianTariffFingerprint,applyVerifiedNorwegianTariff,verifyNorwegianTariff } from "../scripts/norwegian-reviewed-admission.mjs";
const url="https://www.fetsk.no/folkebad/",id="no-dalen-svommehall";

test("Dalen rechecks only its exact prior price after local reopening, not retired swimming facts",async()=>{
  const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0];
  const old=structuredClone(s),before=new Date("2027-01-09T22:59:59Z"),after=new Date("2027-01-09T23:00:00Z");
  assert.equal(norwegianTariffRoute(f,before),undefined);
  assert.deepEqual(norwegianTariffRoute(f,after),[url]);
  const wrong=structuredClone(f);wrong.sections[0].address="Other address";
  assert.equal(norwegianTariffRoute(wrong,after),undefined);
  const html='<title>Folkebad</title><main><p>kr 20,- <del>kr 40,-</del> kr 30,- <del>kr 60,-</del> kr 70,- <del>kr 130,-</del></p></main>';
  assert.ok(norwegianTariffFingerprint(f,html).page);
  assert.throws(()=>norwegianTariffFingerprint(f,html.replace("kr 130,-","kr 131,-")),/Fet retired prices changed/);
  await assert.rejects(verifyNorwegianTariff([url],async()=>html,undefined,()=>true),/Tariff or conditions changed/);
  applyVerifiedNorwegianTariff(s,[url],before.toISOString());
  assert.deepEqual(s,old);
  applyVerifiedNorwegianTariff(s,[url],after.toISOString());
  assert.equal(s.admission[0].checkedAt,after.toISOString());
  for(const key of ["hours","exceptions","pools","booking","amenities","sources"]) assert.deepEqual(s[key],old[key]);
  assert.equal(norwegianTariffRoute(f,new Date("2027-01-31T23:00:00Z")),undefined);
});
