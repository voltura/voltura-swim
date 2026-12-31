import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { danish42Pools } from "../scripts/danish-42-pool-hours.mjs";
import { hoursFor } from "../src/availability.ts";
const fixture=name=>read(new URL("./fixtures/danish-2026-12-31/"+name+".html",import.meta.url),"utf8");
const check="2026-12-31T03:04:00Z";
const get=(id,page,extra)=>{const entry=danish42Pools.find(p=>p.id===id);return {
  entry,source:{url:entry.url,checkedAt:check},page:fixture(page),supplement:extra&&fixture(extra)
};};
const result=p=>({...p.entry.parse(p.page,p.source,p.entry.id,p.supplement),holidays:[]});
const times=(s,label,day)=>hoursFor(s,s.hours.find(g=>g.label===label),day,"dk");
const publicSwim="Offentlig svømning",entry="Billetsalg – sidste adgang ikke oplyst";
test("Bjerringbro's reviewed year-end swim column is distinct from sauna and its quiet-session rules",()=>{
  const p=get("dk-bjerringbro-svoemmehal","bjerringbro"),s=result(p),quiet="Stillesvømning (+15 år)";
  assert.deepEqual(times(s,publicSwim,"2026-12-31"),[]);
  assert.deepEqual(times(s,publicSwim,"2027-01-01"),[{start:660,end:885}]);
  assert.deepEqual(times(s,publicSwim,"2026-12-29"),[{start:600,end:1185}]);
  assert.deepEqual(times(s,quiet,"2026-12-28"),[]);
  assert.deepEqual(times(s,quiet,"2027-01-04"),[{start:1080,end:1245,restricted:true,note:"stillesvømning (+15 år)"}]);
  assert.equal(times(s,entry,"2027-01-01"),null);
  assert.throws(()=>result({...p,page:p.page.replace("15 minutter før lukketid","30 minutter før lukketid")}));
});
test("Ikast's current and next-week evidence agree, with New Year closure and adult quiet evening separate",()=>{
  const p=get("dk-ikast-svoemmecenter","ikast","ikast-extra"),s=result(p);
  assert.deepEqual(times(s,publicSwim,"2026-12-31"),[{start:600,end:780}]);
  assert.deepEqual(times(s,publicSwim,"2027-01-01"),[]);
  assert.deepEqual(times(s,publicSwim,"2027-01-04"),[{start:360,end:465},{start:600,end:1140}]);
  assert.deepEqual(times(s,publicSwim,"2027-01-07"),[{start:360,end:465},{start:600,end:1110}]);
  assert.equal(times(s,publicSwim,"2027-01-11"),null);
  assert.equal(times(s,entry,"2027-01-04"),null);
  const quiet=s.hours.find(g=>g.label.startsWith("Stilleaften"));
  assert.equal(hoursFor(s,quiet,"2027-01-07","dk")[0].restricted,true);
  assert.throws(()=>result({...p,supplement:p.supplement.replace("1. januar","2. januar")}));
  assert.throws(()=>result({...p,page:p.page.replace("Uge 53","Uge 54")}));
});
