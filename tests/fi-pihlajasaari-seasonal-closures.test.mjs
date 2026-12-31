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

test("Kaunissaari requires both named sauna source and current restaurant closure, preserving reservation scope",()=>{
  const pools=seasonalSaunaClosurePools.filter(p=>p.id.startsWith("fi-kaunissaaren"));
  assert.equal(pools.length,2);
  for(const p of pools){
    const f=structuredClone(seed.facilities.find(f=>f.id===p.id)),s=f.sections[0];
    assert.ok(p.matches(f,s));
    if(s.reservationOnly) {
      // The seed's broader historical closure is not this collector's proof.
      assert.equal(p.ownsPrevious(s,{},new Date("2026-12-31T16:27:00Z")),false);
      // The published current profile has already retired that seed exception.
      s.exceptions=[];
    }
    assert.ok(p.ownsPrevious(s,{},new Date("2026-12-31T16:27:00Z")));
    assert.equal(p.matches(f,{...s,reservationOnly:!s.reservationOnly}),false);
    assert.equal(p.ownsPrevious({...s,sources:{...s.sources,hoursSupplement:{url:"https://wrong.example",checkedAt:"2026-12-31T16:00:00Z"}}},{},new Date()),false);
    const v=p.visitor(s,{url:p.url,checkedAt:"2026-12-31T16:27:00Z"});
    assert.equal(v.fields.closure.url,p.extraUrl); assert.equal(v.sources.status.url,p.extraUrl);
    assert.equal(v.fields.closure.to,"2027-01-31");
    assert.match(v.fields.closure.text,/tarkkoja avauspäiviä ei ole ilmoitettu/);
  }
});

test("Ohrasaari exact dated blank predecessor and linked rules are restricted to rental sauna",()=>{
  const p=seasonalSaunaClosurePools.find(p=>p.id==="fi-ohrasaaren-sauna-sysma");
  const f=structuredClone(seed.facilities.find(f=>f.id===p.id)),s=f.sections[0];
  assert.ok(p.matches(f,s));
  assert.ok(p.ownsPrevious(s,{},new Date("2026-12-31T16:29:00Z")));
  assert.equal(p.ownsPrevious({...s,sources:{...s.sources,hours:{url:p.url,checkedAt:"2026-12-30T12:00:00Z"}}},{},new Date()),false);
  assert.equal(p.matches(f,{...s,reservationOnly:false}),false);
  const proof=p.visitor(s,{url:p.url,checkedAt:"2026-12-31T16:29:00Z"});
  assert.equal(proof.fields.closure.to,"2027-03-31");
  assert.equal(proof.sources.status.url,p.extraUrl);
  assert.match(proof.fields.closure.text,/hyväksytyllä varauksella klo 8–24/);
});
