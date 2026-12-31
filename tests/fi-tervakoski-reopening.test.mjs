import test from "node:test";
import assert from "node:assert/strict";
import {tervakoskiReopeningPool} from "../scripts/fi-tervakoski-reopening.mjs";
import {tervakoskiClosureUrl,tervakoskiClosureText,tervakoskiId,tervakoskiThrough} from "../scripts/fi-tervakoski-closure.mjs";
import {hoursEntry} from "../scripts/finnish-pool-hours-shared.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";

const now=new Date("2026-12-31T10:00:00Z");
const doc=(title,body)=>`<html><head><title>${title}</title></head><body><main><p>${body}</p></main></body></html>`;
const main=doc("Tervakosken uimahalli","Ma 15.00-20.30, ti 6.00-20.30");
const holiday=doc("Välipäivät","31.12. avoinna kello 12.00-18.00");
const reopen=doc("Uimahalli avautuu lauantaina","21.11.2026 vauriot korjattu");
const proof={main:winterDocument(main).digest,holiday:winterDocument(holiday).digest,reopen:winterDocument(reopen).digest};
const pool=tervakoskiReopeningPool(proof);
const source={url:pool.url,checkedAt:now.toISOString()};
const previous={url:tervakoskiClosureUrl,checkedAt:"2026-12-30T21:46:58.709Z"};
const s=()=>({hours:[hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),"2026-11-13",tervakoskiThrough,previous)],
  exceptions:[],holidays:[],closure:{from:"2026-11-13",text:tervakoskiClosureText,url:tervakoskiClosureUrl},
  sources:{hours:previous,status:previous,visit:previous},visit:{notes:[tervakoskiClosureText,"Unrelated"],links:[{title:"Closure",url:tervakoskiClosureUrl}]}});
test("Tervakoski exact reopening, holiday and season proofs are all required",()=>{
  for(const [a,b] of [[main.replace("15.00","16.00"),{holiday,reopen}],[main,{holiday:holiday.replace("18.00","19.00"),reopen}],
    [main,{holiday,reopen:reopen.replace("21.11","22.11")}],[main,{holiday}]])
    assert.throws(()=>pool.parse(a,source,tervakoskiId,b));
  const result=pool.parse(main,source,tervakoskiId,{holiday,reopen});
  const day=(date,kind)=>result.exceptions.find(e=>e.from===date&&e.kind===kind);
  assert.deepEqual(day("2026-12-31","swim").intervals,[{start:720,end:1050}]);
  assert.deepEqual(day("2026-12-31","entry").intervals,[{start:720,end:1020}]);
  assert.equal(day("2027-03-01","swim").unconfirmed,true);
  assert.deepEqual(day("2027-03-26","swim").intervals,[]);
  assert.deepEqual(result.hours[0].week[0],[{start:900,end:1200}]);
  assert.deepEqual(result.hours[0].week[6],[]);
  assert.equal(result.hours[0].validTo,"2027-05-30");
});
test("reopening supersedes only exact obsolete closure, keeps other visit facts and has repeat ownership",()=>{
  const result=pool.parse(main,source,tervakoskiId,{holiday,reopen});
  const section=s(),different=s();different.closure.text="New closure";
  assert.equal(pool.ownsPrevious(different,result,now),false);
  assert.equal(pool.ownsPrevious(section,result,now),true);
  Object.assign(section,{hours:result.hours,exceptions:result.exceptions,sources:{...section.sources,hours:source,hoursSupplement:result.hoursSupplement}});
  pool.applyDetails({},section,result);
  assert.equal(section.closure,undefined);
  assert.ok(section.sources.status.url.endsWith("/uimahalli-avautuu-lauantaina/"));
  assert.equal(section.visit.notes.includes("Unrelated"),true);
  assert.equal(section.visit.notes.includes(tervakoskiClosureText),false);
  assert.equal(pool.ownsPrevious(section,result,now),true);
  section.exceptions=[...section.exceptions,{from:"2027-01-08",to:"2027-01-08",kind:"swim",intervals:[]}];
  assert.equal(pool.ownsPrevious(section,result,now),false);
});
