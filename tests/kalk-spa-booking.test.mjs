import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

registerHooks({resolve(s,c,n){try{return n(s,c);}catch(e){if(s.startsWith(".")&&!/\.[a-z]+$/iu.test(s))return n(s+".ts",c);throw e;}}});
const { collectKalkPublicBookings, kalkBookingPage, kalkDateUrl, parseKalkAvailability, validateKalkPublicProduct } =
  await import("../scripts/kalk-spa-booking.mjs");
const date = "2026-12-13";
const source = {url:kalkDateUrl(date)};
const slot = {startsAt:"2026-12-13T11:00:00.000Z",localTime:"12:00",available:true};
const parse = json => parseKalkAvailability(json, source, date);
const product = `<main><h1>Boka tid</h1><button><h3>Spa-entré</h3>
  <p>4 timmars vistelse med pool, bastu och relax</p></button></main>`;

test("Kalk requires the exact four-hour public spa product", () => {
  validateKalkPublicProduct(product);
  assert.throws(()=>validateKalkPublicProduct(product.replace("4 timmars","3 timmars")), /four-hour/u);
  assert.throws(()=>validateKalkPublicProduct(product.replace("button>","button hidden>")), /four-hour/u);
});

test("Kalk separates overlapping four-hour public slots and a genuinely closed date", () => {
  const second = {startsAt:"2026-12-13T12:00:00.000Z",localTime:"13:00",available:true};
  assert.deepEqual(parse({open:true,slots:[second,slot]}),{closed:false,slots:[
    {start:720,end:960,restricted:true,publicBookable:true},{start:780,end:1020,restricted:true,publicBookable:true},
  ]});
  assert.deepEqual(parse({open:false,reason:"closed_date",slots:[]}),{closed:true,slots:[]});
  for (const empty of [
    {open:true,slots:[]},{open:true,slots:[{...slot,available:false}]},{open:false,reason:"outside_horizon",slots:[]},
  ]) assert.deepEqual(parse(empty),{closed:false,slots:[]});
});

test("Kalk rejects other dates or attendees, mismatched clocks and malformed booking data", () => {
  assert.throws(()=>kalkDateUrl("2026-02-31"),/date/u);
  assert.throws(()=>parseKalkAvailability({open:true,slots:[slot]},{url:source.url.replace("personer=1","personer=2")},date),/response/u);
  for (const bad of [{...slot,localTime:"11:00"},{...slot,startsAt:"2026-12-14T11:00:00.000Z"},{...slot,available:"true"}]) {
    assert.throws(()=>parse({open:true,slots:[bad]}),/slot|date/u);
  }
  assert.throws(()=>parse({open:true,slots:[slot,slot]}),/duplicate/u);
  assert.throws(()=>parse({open:false,slots:[]}),/closure/u);
});

test("Kalk bounds dates, keeps last-good proof on failure, and does not turn empty inventory into closure", async () => {
  const section = {id:"kalk-spa-face-fairy",reservationOnly:true,booking:[{url:kalkBookingPage}],hours:[],sources:{}};
  const safe = async (_url, read) => { try {return await read();} catch {return undefined;} };
  const stamp = "2026-12-13T01:00:00Z";
  const newer = "2026-12-13T01:30:00Z";
  const requested = [];
  const run = (prior,time,read) => collectKalkPublicBookings(section,prior,date,time,read,safe,read);
  const read = async url => {
    requested.push(url);
    if(url===kalkBookingPage)return product;
    if(url===source.url)return JSON.stringify({open:true,slots:[slot]});
    return JSON.stringify({open:true,slots:[]});
  };
  const first = await run(undefined,stamp,read);
  assert.equal(first.hours.length,1);
  assert.deepEqual(requested,[kalkBookingPage,source.url,kalkDateUrl("2026-12-14"),kalkDateUrl("2026-12-15")]);
  const outage = await run(first,newer,async()=>{throw Error("offline");});
  assert.deepEqual(outage,first);
  const rateLimited = [];
  const limited = await run(first,newer,async url=>{
    rateLimited.push(url);
    if(url===kalkBookingPage)return product;
    throw Error("HTTP 429");
  });
  assert.deepEqual(limited,first);
  assert.deepEqual(rateLimited,[kalkBookingPage,source.url]);
  const closed = await run(first,newer,async url=>
    url===kalkBookingPage?product:JSON.stringify({open:false,reason:"closed_date",slots:[]}));
  assert.equal(closed.closure?.from,date);
  assert.equal(closed.sources.hours.url,source.url);
  const empty = await run(first,newer,async url=>
    url===kalkBookingPage?product:JSON.stringify({open:true,slots:[]}));
  assert.equal(empty.hours.length,0);
  assert.equal(empty.closure,undefined);
  assert.equal(empty.sources.hours.checkedAt,"");
});
