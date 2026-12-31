import test from "node:test";
import assert from "node:assert/strict";
import {parseEspooCurrentCalendar} from "../scripts/fi-espoo-current-calendar.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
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
