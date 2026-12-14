import assert from "node:assert/strict";
import test from "node:test";
import { hoursFor } from "../src/availability.ts";
import { collectYstadLucia, ystadLuciaCity, ystadLuciaClub } from "../scripts/ystad-lucia-event.mjs";

const date = "2026-12-14";
const make = () => ({ hours: [["Motionsbassäng","swim",480,1170],["Familjebad","swim",720,1170],["Reception","entry",480,1140]]
  .map(([label,kind,start,end]) => ({label,kind,week:[[{start,end}]],source:{url:"https://ystad.se/",checkedAt:date+"T08:00:00Z"}})),
exceptions:[],notices:[] });
const city = '<main><h1>YSS Lucia 2026</h1><p class="preamble">Måndag den 14 december kl.18.30 är det dags för YSS årliga Luciatåg!</p>' +
  '<p class="normal">Motionsbassängen stänger kl. 18.15 denna dag.<br>Alla är välkomna!</p></main>';
const club = '<div id="main"><div class="NewsItem"><div class="news-content"><div class="news-excerpt"><p>Lucia måndag den 14 december 2026 kl.18.30.</p></div>' +
  '<p>De äger rum nere på Ystad Arena Bad måndagen den 14 december 18.30 startar tåget.</p></div></div></div>';
const get = (u, changed = club) => u === ystadLuciaCity ? city : u === ystadLuciaClub ? changed : assert.fail(u);
const trySource = async (_url,run) => run();
const windows = section => section.hours.map(group => hoursFor(section,group,date));
test("Ystad Lucia narrows only the dated lap pool, validates two sources, and retains exact last-good evidence on outages", async () => {
  const next=make();
  await collectYstadLucia(next,undefined,date,get,trySource);
  assert.deepEqual(windows(next),[[{start:480,end:1095}],[{start:720,end:1170}],[{start:480,end:1140}]]);
  assert.equal(next.notices.length,1);
  await collectYstadLucia(next,undefined,date,get,trySource);
  assert.equal(next.exceptions.length,1);
  const outage=make();
  await collectYstadLucia(outage,next,date,get,async()=>undefined);
  assert.deepEqual(outage,next);
  const wrong=make();
  await collectYstadLucia(wrong,next,date,u=>get(u,club.replace("december 2026","december 2025")),trySource);
  assert.deepEqual(wrong,make());
  const expired=make();
  await collectYstadLucia(expired,next,"2026-12-15",()=>assert.fail("event should not be fetched after expiry"),trySource);
  assert.deepEqual(expired,make());
});

