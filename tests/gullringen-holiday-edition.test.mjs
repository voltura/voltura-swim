import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

registerHooks({resolve(s,c,n){try{return n(s,c);}catch(e){if(s.startsWith(".")&&!/\.[a-z]+$/iu.test(s))return n(s+".ts",c);throw e;}}});
const {collectGullringenHoliday,gullringenHolidayImage,verifyGullringenHolidayImage} =
  await import("../scripts/gullringen-holiday-edition.mjs");
const source={url:gullringenHolidayImage,checkedAt:"2026-12-13T01:00:00Z"};
const hours={label:"Simhall",kind:"swim",week:Array.from({length:7},()=>[]),source,notes:[],
  validFrom:"2026-12-25", validTo:"2026-12-25"};
const offline=async()=>{throw new Error("offline");};
const safe=async(_url,fn)=>{try{return await fn();}catch{return undefined;}};

test("Gullringen keeps the exact dated holiday closure on outage, including a shared fallback object",async()=>{
  const value={id:"gullringens-simhall",hours:[hours],sources:{hours:source}};
  await collectGullringenHoliday(value,value,"2026-12-25","2026-12-25T02:00:00Z",offline,safe);
  assert.deepEqual(value.hours,[hours]);
  assert.deepEqual(value.sources.hours,source);
  assert.equal(value.closure.from,"2026-12-25");
  await collectGullringenHoliday(value,value,"2027-01-17","2027-01-17T02:00:00Z",offline,safe);
  assert.deepEqual(value.hours,[]);
  assert.equal(value.closure,undefined);
});

test("Gullringen never accepts an altered or unrelated holiday image", () => {
  const html=`<h1>Välkomna till Gullringens Simhall</h1><img src="${gullringenHolidayImage}">`;
  assert.throws(()=>verifyGullringenHolidayImage(html,new Uint8Array(29_364)),/Unreviewed Gullringen/u);
  assert.throws(()=>verifyGullringenHolidayImage(html.replace("Välkomna","Café"),new Uint8Array(29_364)),/Unreviewed Gullringen/u);
});
