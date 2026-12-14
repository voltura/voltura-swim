import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { farnaDaySpa } from "../scripts/farna-day-spa.mjs";
import { parseSpaDayHours } from "../scripts/swedish-spa-season.mjs";
import { collectValhallaCompetition } from "../scripts/valhalla-juldopp.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const stamp = "2026-12-12T11:58:46.993Z";
const today = "2026-12-12";
const farna = venues.find(v => v.id === "farna-herrgard-spa");
const page = '<main><div class="col-inner"><p>Spaentré behöver alltid förbokas.</p><h4>Öppettider för spaentré</h4>' +
 '<p>Tisdag-lördag förmiddag: 09.00-12.30</p><p>Måndag-lördag eftermiddag: 12.30-16.00</p></div><p>Sköna Söndag: 09.00-14.00</p></main>';
const offer = '<link rel="canonical" href="' + farna.hoursCalendarUrl + '"><section><div><h1>Spaentré helg</h1>' +
 '<p>Förmiddag: 09:00 – 12:30</p><p>Eftermiddag: 12:30 – 16:00 (ej söndag)</p><p>Bokningsbart: fre-sön</p></div></section>';
const parse = (a = page, b = offer) => farnaDaySpa(load(a), farna, { url: farna.url, checkedAt: stamp }, today, b && load(b), parseSpaDayHours);

test("Färna includes the standalone Sunday morning, not Sunday afternoon or holiday inventory", () => {
  const result = parse();
  const [hours] = result.hours;
  assert.equal(result.reservationOnly, true);
  assert.equal(hours.facilityOnly, true);
  assert.equal(hours.bookingSlots, undefined);
  const a = { start: 540, end: 750, restricted: true, publicBookable: true };
  const b = { start: 750, end: 960, restricted: true, publicBookable: true };
  assert.deepEqual(hours.week,[ [b], [a,b], [a,b], [a,b], [a,b], [a,b], [a] ]);
  assert.deepEqual(parse(page.replace("</div>", "<p>Söndag: 09.00-14.00</p></div>")).hours[0].week[6], [a]);
  assert.equal(parse(page.replace("</div>", "<p>Söndag: 10.00-14.00</p></div>")).hours[0].week[6], null);
  assert.equal(parse(page.replace("</div>", "<p>Söndag: stängt</p></div>")).hours[0].week[6], null);
  assert.ok(result.exceptions.some(r => r.from === "2026-12-25" && r.unconfirmed && r.intervals === undefined));
  assert.throws(() => parse(page, ""), /Missing Färna/u);
  assert.throws(() => parse(page, offer.replace("09:00 – 12:30", "09:00 – 13:30")), /Conflicting Färna/u);
  assert.throws(() => parse(page, offer.replace("fre-sön", "fre-lör")), /weekend scope/u);
  assert.throws(() => parse(page.replace("Spaentré behöver alltid förbokas.", "Välkommen på drop-in.")), /Missing Färna/u);
});
const u = "https://gotevent.se/arenor/valhallabadet/tavlingskalender/";
const exact = "Söndag 20 december är 25M-hallen (25M-bassäng, barnbassäng och plaskpool) stängd för genomförandet av Göteborg-Sim juldopp.";
const op = '<link rel="canonical" href="' + u + '"><main><h1>Tävlingskalender</h1><div class="rich-text"><p>' + exact + '</p></div></main>';
const club = '<main><p>20/12-2026 (Juldopp)</p></main>';
const input = () => ({ id: "valhallabadet", hours: [{ label: "Simhall" }], schedules: [], notices: [] });
const safe = async (_, fn) => { try { return await fn(); } catch { return undefined; } };

test("Valhallabadet uses the dated independent meet proof only on the 25m hall", async () => {
  const section = input();
  await collectValhallaCompetition(section, undefined, async url => url === u ? op : club, safe, stamp, today);
  assert.deepEqual(section.hours,input().hours);
  assert.deepEqual(section.notices[0].unavailableAmenities,["divingTower"]);
  assert.deepEqual(section.schedules[0].windows.map(x=>[x.date,x.publicLanes]),[["2026-12-20",0]]);
  assert.equal(section.schedules[0].length,25);
  const fallback=input();
  await collectValhallaCompetition(fallback,section,async()=>{throw Error("offline");},safe,"2026-12-12T12:28:46.993Z",today);
  assert.deepEqual(fallback,section);
  const contradicted=input();
  await collectValhallaCompetition(contradicted,section,async url=>url===u?op:club.replace("2026","2025"),safe,stamp,today);
  assert.deepEqual(contradicted,input());
  const expired=input();
  await collectValhallaCompetition(expired,section,async url=>url===u?op:club,safe,stamp,"2026-12-21");
  assert.deepEqual(expired,input());
});
