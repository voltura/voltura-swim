import test from "node:test";
import assert from "node:assert/strict";
import {parseEspooCurrentCalendar} from "../scripts/fi-espoo-current-calendar.mjs";
import {saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {finnishCityPoolUrl} from "../scripts/finnish-icelandic-pool-hours.mjs";
import {hoursFor} from "../src/availability.ts";
const now="2026-12-31T15:40:00Z";
const html="<title>Pool</title><article>Reviewed municipal calendar</article>";
const normal=()=>[{start:660,end:1020}],women={start:540,end:630,restricted:true,note:"Naisten uintivuoro"};
function result(id,through,withWomen=false){
  const source={url:finnishCityPoolUrl(id),checkedAt:now};
  const parse=(_html,_source,_id,until)=>{
    assert.equal(until,through);
    return {hours:["swim","entry"].map(kind=>({kind,label:kind==="swim"?"Yleisöuinti":"Kassa",validFrom:"2026-12-31",validTo:through,source,notes:[],
      ...(kind==="swim"&&{facilityOnly:true}),week:Array.from({length:7},(_,i)=>i===6&&withWomen?[women,...normal()]:normal())})),
      exceptions:through==="2027-05-09"?[{from:"2027-03-13",to:"2027-03-13",kind:"swim",intervals:[]}]:[]};
  };
  const spec={through,proof:saunaDocument(html).digest},p=parseEspooCurrentCalendar(html,source,id,spec,parse);
  assert.throws(()=>parseEspooCurrentCalendar(html+"<p>New closure</p>",source,id,spec,parse));
  return {...p,holidays:[]};
}
test("Espoonlahti spring exact competition edition preserves unknown holidays and generic distance scope",()=>{
  const s=result("fi-espoonlahden-uimahalli","2027-05-09");
  assert.equal(s.hours[0].facilityOnly,true);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-03-13","fi"),[]);
  assert.equal(hoursFor(s,s.hours[0],"2027-03-29","fi"),null);
  assert.equal(hoursFor(s,s.hours[0],"2027-05-06","fi"),null);
});
test("Keski-Espoo women-only session resumes Jan10, not January3",()=>{
  const s=result("fi-keski-espoon-uimahalli","2027-01-31",true);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-03","fi"),normal());
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-03","fi"),normal());
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-10","fi"),[women,...normal()]);
});
test("Leppävaara official holiday banner confirms January1 closed without inventing January6",()=>{
  const s=result("fi-leppavaaran-uimahalli","2027-01-31");
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01","fi"),[]);
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-01","fi"),[]);
  assert.equal(s.exceptions.some(e=>e.from==="2027-01-06"),false);
});

test("Espoonlahti exact January successor retains future scoped competition rows and no elapsed December",()=>{
  const id="fi-espoonlahden-uimahalli",through="2027-05-09",time="2027-01-02T01:27:28.654Z",
    source={url:finnishCityPoolUrl(id),checkedAt:time},newHtml="<title>Pool</title><article>Reviewed January calendar</article>";
  const parse=()=>({hours:["swim","entry"].map(kind=>({kind,label:kind==="swim"?"Yleisöuinti":"Kassa",validFrom:"2026-12-07",validTo:through,
    source,notes:[],...(kind==="swim"&&{facilityOnly:true}),week:Array.from({length:7},normal)})),
    exceptions:[{from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[]},
      {from:"2027-03-13",to:"2027-03-13",kind:"swim",intervals:[]}]});
  const expected=parse();for(const h of expected.hours)h.validFrom="2027-01-01";
  expected.exceptions=expected.exceptions.filter(e=>e.from>="2027-01-01");
  for(const date of ["2027-03-29","2027-04-30","2027-05-01","2027-05-06"])
    for(const kind of ["swim","entry"])expected.exceptions.push({from:date,to:date,kind,unconfirmed:true});
  const spec={through,proof:saunaDocument(html).digest,successor:{checkedAt:time,
    proof:saunaDocument(newHtml).digest,key:saunaTimetableKey(expected)}};
  assert.deepEqual(parseEspooCurrentCalendar(newHtml,source,id,spec,parse),expected);
  assert.throws(()=>parseEspooCurrentCalendar(html,source,id,spec,parse));
  assert.throws(()=>parseEspooCurrentCalendar(newHtml,{...source,checkedAt:"2027-01-01T01:00:00Z"},id,spec,parse));
  assert.throws(()=>parseEspooCurrentCalendar(newHtml,source,id,spec,()=>{const p=parse();p.exceptions[1].intervals=normal();return p;}));
});

test("Keski-Espoo and Leppävaara current successor drops only elapsed December, retains future unknown holidays",()=>{
  for(const id of ["fi-keski-espoon-uimahalli","fi-leppavaaran-uimahalli"]){
    const time="2027-01-02T04:03:00Z",source={url:finnishCityPoolUrl(id),checkedAt:time},through="2027-01-31";
    const parse=()=>({hours:["swim","entry"].map(kind=>({kind,label:kind,source,notes:[],validFrom:"2026-12-31",validTo:through,
      week:Array.from({length:7},()=>normal())})),
      exceptions:[{from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[]},
        {from:"2027-01-06",to:"2027-01-06",kind:"swim",unconfirmed:true}]});
    const old={through,proof:saunaDocument(html).digest};
    const expected=parseEspooCurrentCalendar(html,source,id,old,parse);
    expected.hours.forEach(h=>h.validFrom="2027-01-01");
    expected.exceptions=expected.exceptions.filter(e=>e.from>="2027-01-01");
    const spec={...old,successor:{checkedAt:time,proof:saunaDocument(html).digest,key:saunaTimetableKey(expected)}};
    assert.deepEqual(parseEspooCurrentCalendar(html,source,id,spec,parse),expected);
    assert.throws(()=>parseEspooCurrentCalendar(html,source,id,spec,()=>{const p=parse();p.exceptions[1].unconfirmed=false;p.exceptions[1].intervals=[];return p;}),/timetable changed/);
  }
});
