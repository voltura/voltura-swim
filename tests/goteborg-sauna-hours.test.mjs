import test from "node:test";
import assert from "node:assert/strict";
import { addDays } from "../src/availability.ts";
import { collectGoteborgSauna, goteborgSaunaSource } from "../scripts/goteborg-sauna-hours.mjs";

const id = "hammarbadet";
const source = goteborgSaunaSource(id);
const today = "2026-12-13";
const stamp = "2026-12-13T14:00:00Z";
const functionId = "636df570118251387cc65b75";
const html = `<link rel="canonical" href="https://goteborg.se/wps/portal?uri=gbglnk%3a2015711052442"><main><h1>Öppettider</h1>
<div class="component-control"><h2>Bastun</h2></div><div><div data-settings='{"id":"${functionId}","serviceUrl":"https://microservices.goteborg.se/ua/sdw-service/","type":"week","isFunction":true}'></div></div></main>`;
const calendar = () => ({ entries: Array.from({ length: 15 }, (_, i) => ({
  date: addDays(today, i),
  entries: [{ type: "function", name: "Bastu", visit: {
    open: i !== 0, times: i === 0 ? [] : [
      {start:"08:30",end:"16:30",comment:"Alla"}, {start:"17:00",end:"20:00",comment:"Endast kvinnor"},
    ],
  } }],
}))});
const swim = [{ label:"Motionsbassäng", kind:"swim", week:[] }];
const section = () => ({ hours: structuredClone(swim), exceptions:[], schedules:[], visit:{ notes:[], links:[] } });
const trySource = async (_, run) => { try { return await run(); } catch { return undefined; } };

test("Göteborg sauna uses the named function and keeps audience and closures out of swim hours", async () => {
  const s = section();
  const requests = [];
  await collectGoteborgSauna(s, undefined, id, today, stamp, async (url, kind) => {
    requests.push([url, kind]);
    return url === source ? html : calendar();
  }, trySource);
  assert.deepEqual(requests, [[source, undefined], [`https://microservices.goteborg.se/ua/sdw-service/calendar?functionId=${functionId}&date=${today}&daysForward=15`, "json"]]);
  assert.deepEqual(s.hours, swim);
  assert.deepEqual(s.exceptions, []);
  assert.equal(s.schedules[0].windows.length, 28);
  assert.equal(s.schedules[0].to, "2026-12-27");
  assert.deepEqual(s.schedules[0].windows[1], { date:"2026-12-14",start:1020,end:1200,publicLanes:null,activities:["Bastu","Endast kvinnor"] });
  assert.equal(s.visit.notes[0], "Bastun är stängd: 13/12.");
});

test("Göteborg sauna rejects function substitution and invalid dates, retaining last good without a new timestamp", async () => {
  const before = section(), after = section(), wrong = section();
  await collectGoteborgSauna(before, undefined, id, today, stamp, async url => url === source ? html : calendar(), trySource);
  await collectGoteborgSauna(after, before, id, today, "2026-12-13T15:00:00Z", async url => {
    if (url === source) return html;
    const c = calendar(); c.entries[3].date = c.entries[4].date; return c;
  }, trySource);
  let requests = 0;
  await collectGoteborgSauna(wrong, undefined, id, today, stamp, async () => {
    requests++; return html.replace(functionId, "123456789012345678901234");
  }, trySource);
  assert.equal(requests, 1);
  assert.deepEqual(wrong.schedules, []);
  assert.deepEqual(after.schedules, before.schedules);
  assert.deepEqual(after.visit, before.visit);
});

test("Göteborg sauna safely preserves a legacy section when the optional source fails", async () => {
  const legacy = { hours: structuredClone(swim), exceptions: [] };
  await collectGoteborgSauna(legacy, undefined, id, today, stamp, async () => { throw Error("offline"); }, trySource);
  assert.deepEqual(legacy, { hours: swim, exceptions: [] });
});

test("all-closed sauna dates survive repeated outages and expire without a schedule",async()=>{
  const s=section(), closed=calendar();
  for(const day of closed.entries) day.entries[0].visit={open:false,times:[]};
  const offline=async()=>{throw Error("offline");};
  await collectGoteborgSauna(s,undefined,id,today,stamp,async url=>url===source?html:closed,trySource);
  assert.deepEqual(s.schedules,[]);
  assert.match(s.visit.notes[0],/2026-12-27/u);
  for(let i=0;i<2;i++) await collectGoteborgSauna(s,s,id,"2026-12-27",stamp,offline,trySource);
  assert.deepEqual(s.visit.notes,["Bastun är stängd: 2026-12-27."]);
  await collectGoteborgSauna(s,s,id,"2026-12-28",stamp,offline,trySource);
  assert.deepEqual(s.visit.notes,[]);
});
