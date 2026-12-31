import test from "node:test";
import assert from "node:assert/strict";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {pajulahtiCurrentPool,pajulahtiCurrentUrl} from "../scripts/fi-pajulahti-current-hours.mjs";
import {finnishPools} from "../scripts/finnish-pool-hours-registry.mjs";
import {hoursFor} from "../src/availability.ts";
const now=new Date("2026-12-31T14:30:00Z");
const id="fi-pajulahden-uimahalli",name="Pajulahden uimahalli";
const html="<!doctype html><html><head><title>Pajulahden uimahalli</title></head><body><main><h1>Pajulahden uimahalli</h1><p>Uimahallin iltauinnit</p><p>Tiistaisin ja torstaisin 18–21, uintiaika päättyy 20.30.</p><p>Lauantaisin 19–21.30, uintiaika päättyy 21.</p><p>Ei iltauintia 31.12.2026.</p></main></body></html>";
function prior(){
  const s={id,name,environment:"indoor",address:"Pajulahdentie 167, 15560 Nastola",website:"https://www.kolmekampusta.fi/en/leisure/activities/pajulahti-swimming-hall",hours:[],exceptions:[],holidays:[],sources:{facts:{url:"https://api.lipas.fi/v1/sports-places/505933"},hours:{url:"https://pajulahti.com/wp-content/uploads/2025/01/Yleishinnasto_2025_2.pdf#page=4",checkedAt:""}}};
  return {id,name,operator:"",municipalityCode:"398",sections:[s]};
}
test("Pajulahti adopts only current Finnish ordinary public evening swims, not contingent aqua aerobics or building hours",()=>{
  const f=prior(),s=f.sections[0],route=pajulahtiCurrentPool(saunaDocument(html).digest);
  const source={url:pajulahtiCurrentUrl,checkedAt:now.toISOString()},result=route.parse(html,source,id);
  assert.ok(finnishPools.some(e=>e.id===id&&e.url===pajulahtiCurrentUrl));
  assert.ok(route.matches(f,s));
  assert.ok(route.ownsPrevious(s,result,now));
  const unknown=structuredClone(s);unknown.exceptions.push({from:"2027-01-06",to:"2027-01-06",kind:"swim",intervals:[]});
  assert.equal(route.ownsPrevious(unknown,result,now),false);
  assert.equal(route.matches(f,{...s,address:"Another hall"}),false);
  Object.assign(s,result,{sources:{...s.sources,hours:source}});
  assert.ok(route.ownsPrevious(s,result,now));
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-31","fi"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-05","fi"),[{start:1080,end:1230}]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02","fi"),[{start:1140,end:1260}]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04","fi"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06","fi"),[]);
  assert.equal(hoursFor(s,s.hours[1],"2027-01-05","fi"),null);
  assert.throws(()=>route.parse(html+"<p>New closure</p>",source,id),/needs review/);
  assert.throws(()=>route.parse(html,{...source,checkedAt:"2027-02-01T10:00:00Z"},id),/needs review/);
});
