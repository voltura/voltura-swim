import test from "node:test";
import assert from "node:assert/strict";
import { collectLudvikaRelax, ludvikaRelaxUrl, parseLudvikaRelax } from "../scripts/ludvika-relax-hours.mjs";

const day = "2026-12-13", at = day + "T13:40:00Z";
const row = (date, time, access = "Mix med badkläder") => "<tr><td>" + date + "</td><td>" + time + "</td><td>" + access + "</td></tr>";
const html = '<link rel="canonical" href="' + ludvikaRelaxUrl + '"><main><h1>Öppettider och priser Sporthallen</h1>'
  + '<time datetime="2026-12-10T11:46:44+01:00"></time><div class="sv-text-portlet"><h2 id="h-RelaxensavvikandeoppettiderJulNyar">Relaxens avvikande öppettider Jul &amp; Nyår</h2></div>'
  + '<div><p>Julafton/juldagen/annandag jul samt Nyår och nyårsdagen - STÄNGT</p><table>'
  + '<tr><th>Dag</th><th>Tid</th><th>Damer/Herrar/Mix</th></tr>'
  + row("Onsdag 23 december","08.00–15.00") + row("Måndag 28 december","09.00–19.00")
  + row("Tisdag 29 december","09.00–19.00") + row("Onsdag 30 december","09.00-15.00")
  + row("Tisdag 5 januari","08.00-15.00") + row("Onsdag 6 januari Trettondedag jul","10.30-12.30<br>13.00-15.00")
  + '</table></div><div class="sv-text-portlet"><h3>Priser för besök på relaxen</h3><ul><li>Vuxen ordinarie badpris 80 kr + 25 kr</li></ul></div></main>';
const section = () => ({ hours: [{ label: "Simhall" }], exceptions: [{ label: "Simhall" }], schedules: [], visit: { notes: [], links: [] } });
const use = async (url, read) => { assert.equal(url, ludvikaRelaxUrl); try { return await read(); } catch { return undefined; } };

test("Ludvika keeps separate mixed Relax holiday times, closures and inclusive price", async () => {
  const s = section();
  await collectLudvikaRelax(s, undefined, day, at, async () => html, use);
  const [detail] = s.schedules;
  assert.equal(detail.windows.length, 7);
  assert.deepEqual(detail.windows.filter(w => w.date === "2027-01-06").map(w => [w.start, w.end, w.publicLanes]), [[630,750,null],[780,900,null]]);
  assert.ok(detail.windows.every(w => w.activities[0] === "Relax, Mix med badkläder"));
  assert.deepEqual(s.visit.notes, ["Relaxen är stängd: 24/12, 25/12, 26/12, 31/12, 1/1.", "Vuxenentré med Relax: 105 kr, inklusive badentré."]);
  assert.deepEqual(s.hours, section().hours);
  assert.deepEqual(s.exceptions, section().exceptions);
});

test("Ludvika refuses an unknown audience or wrong holiday year and retains only exact last-good schedules", async () => {
  assert.throws(() => parseLudvikaRelax(html.replace("Damer/Herrar/Mix","Tillträde"), day), /Incomplete/u);
  assert.throws(() => parseLudvikaRelax(html.replace("Mix med badkläder","X"), day), /Unrecognized/u);
  assert.equal(parseLudvikaRelax(html,"2027-04-01"), null);
  const old = section(), current = section();
  await collectLudvikaRelax(old, undefined, day, at, async () => html, use);
  await collectLudvikaRelax(current, old, "2026-12-14", "2026-12-14T12:00:00Z", async () => { throw Error("offline"); }, use);
  assert.deepEqual(current.schedules, old.schedules);
  assert.deepEqual(current.visit.notes, old.visit.notes);
});

test("Ludvika revised Relax board publishes the private booking separately and retains dates when partial", async () => {
  const late="2026-12-20";
  const updated=html.replace("2026-12-10T","2026-12-17T")
    .replace(row("Onsdag 23 december","08.00–15.00"),
      row("Måndag 21 decemcer","08.00–17.30")+row("Tisdag 22 december","08.00-19.00","Herrar")+row("Onsdag 23 december","08.00–15.00"))
    .replace(row("Tisdag 5 januari","08.00-15.00"),row("Lördag 2 januari","Abonnerat","Abonnerat")
      +row("Måndag 4 januari","08.00-17.30")+row("Tisdag 5 januari","08.00-15.00"));
  const old=section(), next=section();
  await collectLudvikaRelax(old,undefined,late,at,async()=>updated,use);
  assert.equal(old.schedules[0].windows.length,10);
  assert.ok(old.visit.notes.includes("Relaxen är privatbokad: 2 januari."));
  assert.ok(!old.schedules[0].windows.some(w=>w.date==="2027-01-02"));
  const damaged=updated.replace(row("Tisdag 22 december","08.00-19.00","Herrar"),"");
  await collectLudvikaRelax(next,old,late,"2026-12-20T14:00:00Z",async()=>damaged,use);
  assert.deepEqual(next.schedules,old.schedules);
  assert.deepEqual(next.visit.notes,old.visit.notes);
});
