import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
import {hoursFor} from "../src/availability.ts";
const now=new Date("2026-12-31T15:10:00Z");
const doc="<title>Public visitor programme</title><article>Reviewed water and sauna</article>";
function result(id){
  const review=[...saunaReviews,...saunaRenewals].find(r=>r.id===id);
  const r=saunaHours({...review,proof:saunaDocument(doc).digest});
  const p=r.parse(doc,{url:r.url,checkedAt:now.toISOString()},id);
  return {...p,holidays:[]};
}
test("Haikusauna exact winter dip dates, uncertain weather and summer gender sessions",()=>{
  const s=result("fi-haikusauna-muurame");
  const [sauna,water,women,mixed]=s.hours;
  assert.equal(sauna.facilityOnly,true);
  assert.equal(water.facilityOnly,undefined);
  assert.deepEqual(hoursFor(s,water,"2027-01-02","fi"),[{start:1020,end:1260}]);
  assert.deepEqual(hoursFor(s,water,"2027-02-06","fi"),[{start:1020,end:1260}]);
  assert.equal(hoursFor(s,water,"2027-03-06","fi"),null);
  assert.deepEqual(hoursFor(s,sauna,"2027-03-06","fi"),[{start:1020,end:1260}]);
  assert.deepEqual(hoursFor(s,sauna,"2027-05-01","fi"),[{start:1020,end:1260}]);
  assert.equal(hoursFor(s,women,"2027-06-02","fi")[0].restricted,true);
  assert.deepEqual(hoursFor(s,women,"2027-06-16","fi"),[]);
  assert.deepEqual(hoursFor(s,mixed,"2027-06-16","fi"),[{start:1020,end:1260}]);
});
test("Arajärvi published paid winter swim season contains exactly 26 Wednesday/Sunday sessions",()=>{
  const s=result("fi-arajarven-sauna-akaa"),g=s.hours[0];
  assert.equal(g.facilityOnly,undefined);
  let count=0;for(let d=new Date("2027-01-03");d<=new Date("2027-03-31");d.setUTCDate(d.getUTCDate()+1)){
    if(hoursFor(s,g,d.toISOString().slice(0,10),"fi")?.length)count++;
  }
  assert.equal(count,26);
});
for(const id of ["fi-kauhtuan-sauna-hameenkyro","fi-rantalan-sauna-lempaala","fi-jarvela-lieto","fi-merimaskun-rantamakasiini-naantali"])test(id+" named paid visit includes public swimming",()=>{
  const s=result(id);assert.ok(s.hours.filter(g=>g.kind==="swim").every(g=>!g.facilityOnly));
});
