import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with { type:"json" };
import { seasonalSaunaClosurePools } from "../scripts/fi-seasonal-sauna-closures.mjs";
const specs=seasonalSaunaClosurePools.filter(p=>p.id.startsWith("fi-pihlajasaaren"));
test("Pihlajasaari closures match exact rented saunas, not public shoreline or other evidence",()=>{
  assert.equal(specs.length,2);
  for(const p of specs){
    const f=structuredClone(seed.facilities.find(f=>f.id===p.id)),s=f.sections[0];
    assert.ok(p.matches(f,s)); assert.ok(p.ownsPrevious(s,{},new Date("2026-12-31T16:14:00Z")));
    assert.equal(p.matches(f,{...s,reservationOnly:false}),false);
    assert.equal(p.matches(f,{...s,environment:"outdoor"}),false);
    assert.equal(p.ownsPrevious({...s,sources:{...s.sources,hours:{url:p.url,checkedAt:"2026-12-29T12:00:00Z"}}},{},new Date()),false);
    assert.throws(()=>p.parse("<main>Saunat ovat käytössä kesäkaudella.</main>",{url:p.url,checkedAt:"2026-12-31T16:14:00Z"},p.id));
    const visitor=p.visitor(s,{url:p.url,checkedAt:"2026-12-31T16:14:00Z"});
    assert.equal(visitor.fields.closure.to,"2027-01-31"); assert.equal(visitor.fields.reservationOnly,undefined);
    assert.match(visitor.fields.closure.text,/tarkkoja saunavuoroja ei ole vahvistettu/);
  }
});
