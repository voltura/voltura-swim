import test from "node:test";
import assert from "node:assert/strict";
import { availability } from "../src/availability.ts";
import { collectVilanWarmHours, parseVilanWarmExport, vilanWarmExport, vilanWarmLink } from "../scripts/vilan-warm-water.mjs";

const date = "2026-12-13", stamp = date + "T12:00:00Z";
const official = '<link rel="canonical" href="' + vilanWarmLink + '"><main><h1>Allmänhetens tid i varmbassängen</h1>'
  + '<a href="' + vilanWarmExport.replaceAll("&", "&amp;") + '">Varmbassängen</a></main>';
const row = (programme, day, first, last) => '<tr class="rgRow"><td>Vilanbadet Varmbassäng</td>' +
  [programme, day, first, last].map(v => '<td>' + v + '</td>').join('') + '</tr>';
const grid = '<table id="RadGrid1_ctl00"><thead><tr><th>Lokal/Resurs</th><th>Info</th><th>Veckodag</th><th>Starttid</th><th>Sluttid</th></tr></thead><tbody>'
  + row("Allmänheten 130 cm", "Tisdag", "2026-12-15 06:30", "2026-12-15 09:00")
  + row("Allmänheten 80 cm", "Tisdag", "2026-12-15 09:00", "2026-12-15 17:45")
  + row("FUNKISTID med ledsagare", "Tisdag", "2026-12-15 17:45", "2026-12-15 18:15")
  + row("Allmänheten 130 cm - vuxenkväll 16 årsgräns från 18.00", "Tisdag", "2026-12-15 18:15", "2026-12-15 20:30")
  + row("Allmänheten 80 cm", "Torsdag", "2026-12-24 10:00", "2026-12-24 14:00")
  + row("Rehabbad 130 cm", "Tisdag", "2027-04-27 17:45", "2027-04-27 18:15") + '</tbody></table>';
const source = { url: vilanWarmLink, checkedAt: stamp }, primary = "Inomhusbadet";
const fixture = () => ({ id: "vilanbadet", sources: { hours: source }, pools: [{ name: "Varmbassäng", kind: "teaching" }],
  hours: [{ label: primary, kind: "swim", week: Array(7).fill(null), notes: [], source }],
  exceptions: [
    { from: "2026-12-15", to: "2026-12-15", label: primary, kind: "swim", intervals: [{ start: 390, end: 1200 }] },
    { from: "2026-12-24", to: "2026-12-24", label: primary, kind: "swim", intervals: [] },
  ], holidays: [], notices: [], schedules: [] });
const use = async (url, fn) => { assert.ok([vilanWarmLink, vilanWarmExport].includes(url)); try { return await fn(); } catch { return undefined; } };
const fetcher = async url => url === vilanWarmLink ? official : grid;

test("Vilanbadet retains distinct depths and restrictions without opening the whole venue", async () => {
  const section = fixture();
  const ordinary = { id: section.id, sections: [structuredClone(section)] };
  await collectVilanWarmHours(section, undefined, date, stamp, fetcher, use);
  const [scope] = section.schedules;
  assert.equal(section.hours.length, 1);
  assert.deepEqual({ url: scope.url, checkedAt: scope.checkedAt }, { url: vilanWarmExport, checkedAt: stamp });
  assert.equal(scope.from, "2026-12-15");
  assert.equal(scope.to, "2026-12-15");
  assert.deepEqual(scope.windows.map(w => [w.date, w.start, w.end, w.publicLanes]), [
    ["2026-12-15", 390, 540, null], ["2026-12-15", 540, 1065, null],
    ["2026-12-15", 1065, 1095, null], ["2026-12-15", 1095, 1200, null],
  ]);
  assert.ok(scope.windows[0].activities[0].endsWith("130 cm"));
  assert.ok(scope.windows[1].activities[0].endsWith("80 cm"));
  assert.ok(scope.windows[2].activities[0].includes("ledsagare"));
  assert.ok(scope.windows[3].activities[0].includes("från 16 år"));
  const at = { date: "2026-12-15", minute: 1170 };
  assert.deepEqual(availability({ id: section.id, sections: [section] }, new Date(stamp), true, [section], at),
    availability(ordinary, new Date(stamp), true, ordinary.sections, at));
});

test("Vilanbadet rejects foreign facilities, wrong dates and ambiguous access; outages retain the old source stamp", async () => {
  assert.throws(() => parseVilanWarmExport(grid.replace("Vilanbadet Varmbassäng", "Annat bad")), /Wrong resource/u);
  assert.throws(() => parseVilanWarmExport(grid.replace("Tisdag","Måndag")), /Wrong resource/u);
  assert.throws(() => parseVilanWarmExport(grid.replace("FUNKISTID med ledsagare", "Låst")), /Wrong resource/u);
  const prior = fixture();
  await collectVilanWarmHours(prior, undefined, date, stamp, fetcher, use);
  const fail = fixture();
  await collectVilanWarmHours(fail, prior, "2026-12-14", "2026-12-14T12:00:00Z",
    async url => { if (url === vilanWarmExport) throw Error("offline"); return official; }, use);
  assert.deepEqual(fail.schedules[0], prior.schedules[0]);
  const unlinked = fixture();
  await collectVilanWarmHours(unlinked, prior, date, stamp, async () => official.replace("exportservice.", "www."), use);
  assert.equal(unlinked.schedules.length, 0);
});

// The municipal Sitevision path migrated; its canonical is relative and the
// operator's export identity must remain exact.
test("Vilanbadet uses new canonical municipal route and exact public export",async()=>{
  assert.equal(vilanWarmLink,"https://www.skara.se/vilansfritidsomrade/vilanbadet/allmanhetenstidivarmbassangen.1403.html");
  const section=fixture();
  const relative=official.replace(vilanWarmLink,new URL(vilanWarmLink).pathname);
  await collectVilanWarmHours(section,undefined,date,stamp,async url=>url===vilanWarmLink?relative:grid,use);
  assert.equal(section.schedules.length,1);
  const confusable=fixture();
  await collectVilanWarmHours(confusable,undefined,date,stamp,async url=>url===vilanWarmLink?relative.replace("/vilanbadet/","/other/"):grid,use);
  assert.equal(confusable.schedules.length,0);
  const hidden=fixture();
  await collectVilanWarmHours(hidden,undefined,date,stamp,async url=>url===vilanWarmLink?relative.replace("<a href=","<a hidden href="):grid,use);
  assert.equal(hidden.schedules.length,0);
});
