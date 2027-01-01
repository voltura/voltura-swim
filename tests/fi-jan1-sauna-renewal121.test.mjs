import {test} from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
const at={checkedAt:"2027-01-01T22:30:00Z"};
const h="<html><head><title>Reviewed current named sauna</title></head><body><main><h1>Test sauna</h1><p>Verified current ordinary and holiday programme.</p></main></body></html>";
const e="<html><head><title>Reviewed independent supplement</title></head><body><main>Same sauna premises.</main></body></html>";
const katismaa=saunaRenewals.find(r=>r.id==="fi-katismaan-saaren-sauna-sakyla");
const inra=saunaReviews.find(r=>r.id==="fi-inra-majan-sauna-hausjarvi");
const cases=[
 [katismaa,"4b7d6d3538d5eb20323eae8cce97d74850edfb05496dc4b006651e690a207691","2027-02-28"],
 [inra,"cac4bba593e8858b7d745c67174f3705dcd77b27c5937f75ef7eac0181c640bc","2027-01-31"],
];
for(const [r,proof,through] of cases){
 test(r.id+" binds exact current native whole-document proof and refuses other editions",()=>{
  assert.equal(r.proof,proof);assert.equal(r.through,through);
  const source={...at,url:r.url},actual=saunaHours(r);
  assert.throws(()=>actual.parse(h,source,r.id,e),/needs review/);
  const scoped=saunaHours({...r,proof:saunaDocument(h,r).digest,supplement:r.supplement&&{...r.supplement,proof:saunaDocument(e).digest}});
  const out=scoped.parse(h,source,r.id,e);assert.ok(out.hours.every(x=>x.validTo===through));
  assert.ok(out.hours.find(x=>x.kind==="entry").week.every(x=>x===null));
  assert.ok(!Object.hasOwn(out,"admission"));
  assert.throws(()=>scoped.parse(h.replace("Verified current","Changed current"),source,r.id,e),/needs review/);
  if(r.supplement)assert.throws(()=>scoped.parse(h,source,r.id,e.replace("Same sauna","Other sauna")),/needs review/);
  assert.throws(()=>scoped.parse(h,{...source,checkedAt:"2027-07-01T00:00:00Z"},r.id,e),/needs review/);
  assert.throws(()=>scoped.parse(h,source,"fi-other",e),/needs review/);
  assert.ok(scoped.ownsPrevious({hours:out.hours,exceptions:out.exceptions,sources:{hours:source}},out,new Date(at.checkedAt)));
  assert.equal(scoped.ownsPrevious({hours:out.hours,exceptions:out.exceptions,sources:{hours:{...source,checkedAt:"2027-01-02T00:00:00Z"}}},out,new Date(at.checkedAt)),false);
 });
}
test("Katismaa holds established past Dec 31 and exact Jan 1/2/6 programme, INRA does not guess holiday entry",()=>{
 assert.equal(katismaa.supplement.proof,"c87afdeb589a054d0f3c238071643075e9b43fea1e8d3458e5ef057d7c8cad1a");
 assert.deepEqual(katismaa.changes,{"2026-12-31":"14-21.30","2027-01-01":"14-21.30","2027-01-02":"8-12+14-21.30"});
 assert.deepEqual(katismaa.normal,["2027-01-06"]);
 assert.equal(inra.sessions[0].times,"- - - - - 14-18 -");
 assert.ok(!inra.normal?.includes("2027-01-06"));
});
