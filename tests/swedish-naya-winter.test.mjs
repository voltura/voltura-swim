import {load} from "cheerio";
import assert from "node:assert/strict";
import test from "node:test";
import {nayaWinter,nayaWinterSource as winter} from "../scripts/naya-winter-access.mjs";
const url="https://www.nayaretreat.se/spa-pa-oland/";
const spa = load(`<head><link rel="canonical" href="${url}"></head><main><p>Ja, de dagar hotellet har öppet. Bastun, jacuzzin och poolen är som allra bäst under kalla, mörka kvällar.</p></main>`);
const current = `<head><link rel="canonical" href="${winter}"><meta property="article:modified_time" content="2026-11-23T05:08:16Z"></head><main>
 <p>Stora delar av året. Stängt måndag–onsdag till 30 april, tisdag från 4 maj till 25 maj, 21–27 december och 2–31 januari. Bokningen visar vilka datum som är öppna.</p></main>`;
const run=(html,day,prior)=>nayaWinter(spa,html&&load(html),{url},day,prior);

test("Naya closes only the verified dates and preserves matching last-good notice",()=>{
 const dec=run(current,"2026-12-13");
 assert.deepEqual([dec.from,dec.to],["2026-12-21","2026-12-27"]);
 assert.deepEqual(run(undefined,"2026-12-24",{closure:dec}),dec);
 const jan=run(current,"2026-12-28");
 assert.deepEqual([jan.from,jan.to],["2027-01-02","2027-01-31"]);
 assert.deepEqual(run(undefined,"2027-01-12",{closure:jan}),jan);
 assert.equal(run(current,"2027-02-01"),undefined);
 assert.equal(run(current.replace("21–27 december","21–30 december"),"2026-12-13"),undefined);
 assert.equal(run(current.replace("2026-11-23","2025-11-23"),"2026-12-13"),undefined);
});
