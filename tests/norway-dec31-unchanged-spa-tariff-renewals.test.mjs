import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianTariffRoute, verifyNorwegianTariff, applyVerifiedNorwegianTariff } from "../scripts/norwegian-reviewed-admission.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const at = new Date("2026-12-31T17:20:00Z");
for (const id of ["no-kragero-resort-spa","no-sunnmorsbadet-fosnavag-as","no-the-well"]) {
  const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
  test(id+" renews only the unchanged pinned tariff",async()=>{
    const f=venue(),s=f.sections[0],prior=structuredClone(s);
    s.admission[0].checkedAt="2026-12-30T00:00:00Z";
    const urls=norwegianTariffRoute(f,at);
    assert.ok(urls?.length);
    if(id==="no-kragero-resort-spa")assert.deepEqual(urls,[s.admission[0].url,"https://www.krageroresort.no/en/spa-2/"]);
    await assert.rejects(verifyNorwegianTariff(urls,async()=>"<title>changed</title><article>Not a price list</article>",assert.fail,()=>true),/Tariff or conditions changed/u);
    s.admission[0].terms.push("Different offer");
    assert.equal(norwegianTariffRoute(f,at),undefined);
    s.admission[0].terms.pop();
    applyVerifiedNorwegianTariff(s,urls,at.toISOString());
    assert.deepEqual(s.admission,[{...prior.admission[0],checkedAt:at.toISOString()}]);
    for(const key of ["hours","exceptions","pools","booking","visit","amenities"])assert.deepEqual(s[key],prior[key]);
  });

  test(id+" current operator pages still match the reviewed rates and conditions",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
    const f=venue(),s=f.sections[0];s.admission[0].checkedAt="2026-12-30T00:00:00Z";
    const urls=norwegianTariffRoute(f,at);
    assert.ok(urls?.length);
    assert.equal(await verifyNorwegianTariff(urls,u=>fetchNordicSource(u,{retries:0}),assert.fail,()=>true),true);
  });
}
