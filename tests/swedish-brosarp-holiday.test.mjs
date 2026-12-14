import {load} from "cheerio";
import assert from "node:assert/strict";
import test from "node:test";
import {brosarpHoliday} from "../scripts/brosarp-holiday.mjs";

const url = "https://www.gastis.se/kontakt-oppettider";
const html = `<head><link rel="canonical" href="${url}"></head><main><div id="comp-lcl2pojc">
  <p>Avvikande öppettider (reception och bokning)</p><p>23-25 december håller vi julstängt</p>
  <p>VÅRT SPA</p><p>Avvikande öppettider (SPA)</p>
  <p>3-6 april, 1 maj, 14-15 maj samt 26-30 december 2026 - 09:00-19:00</p>
  <p>22-25 december - Julstängt</p><p>26 december - 10:00-19:00</p><p>31 december - 09:00-18:00</p>
  </div></main>`;
test("Brösarp imports only the dated spa closure, not conflicting venue hours as entry slots",()=>{
  const ready=brosarpHoliday(load(html),"2026-12-13");
  assert.deepEqual([ready.closure.from,ready.closure.to],["2026-12-22","2026-12-25"]);
  assert.deepEqual(ready.exceptions,[{from:"2026-12-26",to:"2026-12-31",label:"Spa",kind:"swim",unconfirmed:true}]);
  assert.equal(ready.notices.length,1);
  assert.deepEqual(brosarpHoliday(undefined,"2026-12-22",ready),ready);
  assert.equal(brosarpHoliday(load(html),"2026-12-26").closure,undefined);
  assert.deepEqual(brosarpHoliday(load(html),"2027-01-01",ready),{});
  assert.deepEqual(brosarpHoliday(load(html.replace("26-30 december 2026","26-30 december 2027")),"2026-12-13"),{});
  assert.deepEqual(brosarpHoliday(load(html.replace("22-25 december - Julstängt","Kontakta oss")),"2026-12-13"),{});
});
