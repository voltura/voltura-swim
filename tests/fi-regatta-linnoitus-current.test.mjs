import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { spaAdditions } from "../scripts/fi-spa-additions.mjs";
import { finnishYearEndRoute } from "../scripts/finnish-year-end-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { hoursFor } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import facilities from "./fixtures/fi-regatta-linnoitus-current-2026-12-31/facilities.json" with {type:"json"};
const now=new Date("2026-12-31T05:30:00Z");
const get=id=>structuredClone(facilities.find(f=>f.id===id));
const html=name=>read(new URL("./fixtures/fi-regatta-linnoitus-current-2026-12-31/"+name+".html",import.meta.url),"utf8");
const windows=(s,date,i=0)=>hoursFor(s,s.hours[i],date,"fi")?.map(({start,end})=>[start,end]);
function verify(route,f,content){
  const source={url:route.url,checkedAt:now.toISOString()},s=f.sections[0];
  assert.ok(route.matches(f,s));
  const result=route.parse(content,source,f.id);
  assert.ok(route.ownsPrevious(s,result,now));
  const bad=structuredClone(s);
  bad.exceptions.push({from:"2027-01-03",to:"2027-01-03",kind:"swim",intervals:[]});
  assert.equal(route.ownsPrevious(bad,result,now),false);
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.ok(route.ownsPrevious(s,route.parse(content,source,f.id),now));
  return s;
}
test("Regatta's exact public New Year opening notice renews both dates, not Epiphany or hotel-only hours",()=>{
  const f=get("fi-regatta-spa"),route=spaAdditions.find(x=>x.id===f.id),content=html("regatta");
  const s=verify(route,f,content);
  assert.deepEqual(windows(s,"2026-12-31"),[[660,1200]]);
  assert.deepEqual(windows(s,"2027-01-01"),[[660,1200]]);
  assert.deepEqual(windows(s,"2027-01-02"),[[600,840]]);
  assert.equal(windows(s,"2027-01-06"),undefined);
  assert.throws(()=>route.parse(content.replace("11:00 – 20:00","10:00 – 20:00"),{url:route.url,checkedAt:now.toISOString()},f.id));
  assert.throws(()=>route.parse(content.replace("Pimenevien","Suljettu. Pimenevien"),{url:route.url,checkedAt:now.toISOString()},f.id));
});
test("Linnoitus' exact current winter edition renews the New Year timetable, retaining ticket cutoffs before and after January 2",()=>{
  const f=get("fi-linnoituksen-uimahalli"),route=finnishYearEndRoute(finnishPools.find(x=>x.id===f.id),now),content=html("linnoitus");
  const s=verify(route,f,content);
  assert.deepEqual(windows(s,"2026-12-31"),[[390,810]]);
  assert.deepEqual(windows(s,"2026-12-31",1),[[390,780]]);
  assert.deepEqual(windows(s,"2027-01-01"),[]);
  assert.deepEqual(windows(s,"2027-01-02"),[[600,1050]]);
  assert.deepEqual(windows(s,"2027-01-02",1),[[600,1005]]);
  assert.throws(()=>route.parse(content.replace("Lauantaisin klo 10-18","Lauantaisin klo 9-18"),{url:route.url,checkedAt:now.toISOString()},f.id));
});
