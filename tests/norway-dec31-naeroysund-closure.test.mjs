import test from "node:test";
import assert from "node:assert/strict";
import {naeroysundClosureRequired,naeroysundClosureUrl,holidayExceptions,verifyNaeroysundClosure} from "../scripts/norwegian-naeroysund-pair.mjs";
const at="2026-12-31T14:35:13.861Z",before="2026-12-31T14:34:25.395Z";
test("Both Nærøysund swimming halls close, including entry, on the four newly confirmed dates",()=>{
  assert.equal(naeroysundClosureRequired(before),false);
  assert.equal(naeroysundClosureRequired(at),true);
  assert.equal(naeroysundClosureRequired("2027-01-03T22:59:59Z"),true);
  assert.equal(naeroysundClosureRequired("2027-01-03T23:00:00Z"),false);
  const closed=[{kind:"swim",from:"2026-12-31",to:"2027-01-03",intervals:[],source:{url:naeroysundClosureUrl,checkedAt:at}},
    {kind:"entry",from:"2026-12-31",to:"2027-01-03",intervals:[],source:{url:naeroysundClosureUrl,checkedAt:at}}];
  for(const id of ["k","r"]){
    const previous=holidayExceptions(id,before),fresh=holidayExceptions(id,at);
    assert.deepEqual(previous.filter(x=>x.from==="2026-12-31"),[{kind:"swim",from:"2026-12-31",to:"2027-01-03",unconfirmed:true}]);
    assert.deepEqual(fresh.filter(x=>x.from==="2026-12-31"),closed);
    assert.deepEqual(fresh.filter(x=>x.from!=="2026-12-31"),previous.filter(x=>x.from!=="2026-12-31"));
    assert.deepEqual(holidayExceptions(id,at,false),previous);
    assert.deepEqual(holidayExceptions(id,"2027-01-03T23:00:00Z"),[]);
  }
});
test("A wrong, missing or merely similar article cannot prove the shared municipal closure",()=>{
  assert.throws(()=>verifyNaeroysundClosure(undefined));
  assert.throws(()=>verifyNaeroysundClosure("<title>Åpningstider i julen 2026 - Nærøysund kommune</title><article><h1>Åpningstider i julen 2026</h1><p>Svømmehallene: Stengt 31. desember–3. januar.</p></article>"),/closure changed/u);
  assert.throws(()=>verifyNaeroysundClosure("<title>Åpningstider i julen 2026 - Nærøysund kommune</title><article><h1>Åpningstider i julen 2026</h1><p>Bibliotekene: Stengt 31. desember–3. januar.</p></article>"),/closure changed/u);
});
