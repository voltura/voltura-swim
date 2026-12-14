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

const { load } = await import("cheerio");
const { parseRegistered } = await import("../scripts/registered.mjs");
const { default: registry } = await import("../data/registered-venues.json", { with: { type: "json" } });
const { fetchGullringenOpening, gullringenReviewedOrdinary } = await import("../scripts/gullringen-holiday-edition.mjs");
const g = registry.find(v => v.id === "gullringens-simhall");
const current = `<link rel="canonical" href="${g.hoursUrl}"><h2>Välkomna till Gullringens Simhall</h2>` +
  `<p>Hemsidan uppdaterades 10 December 2026</p><img src="${gullringenHolidayImage}">` +
  "<div><p>Ordinarie Öppertider</p><p>Gå upp ur bassängen senast 30 minuter innan stängning</p>" +
  "<p>Månd 14,00 - 18:00 Vuxensim &amp; Crawl</p><p>18,00 - 19,00 Vattengympa</p>" +
  "<p>Tisd 08,00 - 11,00 Bad och motionssim</p><p>11,00 - 12,00 Vattengympa</p><p>12,00 - 20,00 Bad och motionssim</p>" +
  "<p>Onsd 13:00 - 18:00 Bad och motionssim</p><p>18,00 - 20,00 Simma lugnt (För vuxna 16 år)</p>" +
  "<p>Torsd 13,00 - 14,00 Bad och motionssim</p><p>14,00 - 15,00 Vattengympa</p><p>15,00 - 19,00 Bad och motionssim</p>" +
  "<p>Fred 13,00 - 19:00 Bad och motionssim</p><p>Lörd 09,00 - 13,00 Bad och motionssim</p><p>Sönd STÄNGT</p></div>";

test("Gullringen accepts the reviewed undated ordinary heading only after the holiday edition", async () => {
  assert.ok(gullringenReviewedOrdinary(load(current), g.hoursUrl));
  await assert.rejects(() => fetchGullringenOpening(g.hoursUrl, async (_url, mode) =>
    mode === "bytes" ? new Uint8Array(29_364) : current), /Unreviewed Gullringen holiday image/u);
  assert.throws(() => parseRegistered(g, current.replace("10 December 2026", "10 December 2025"), undefined,
    "2026-12-13", source.checkedAt), /reviewed ordinary edition/u);
  const parsed = parseRegistered(g, current, undefined, "2026-12-13", source.checkedAt).sections[0];
  const [ordinary] = parsed.hours;
  assert.equal(ordinary.validFrom, "2027-01-18");
  assert.deepEqual(ordinary.week[1], [{ start: 480, end: 660 }, { start: 720, end: 1170 }]);
  assert.equal(ordinary.week[2][1].restricted, true);
  assert.equal(ordinary.week[2][1].end, 1170);
  assert.deepEqual(ordinary.week[6], []);
});
