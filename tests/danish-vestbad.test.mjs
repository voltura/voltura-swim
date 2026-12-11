import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { danishLocalSwimPools } from "../scripts/danish-local-swim-hours.mjs";

const adapter = danishLocalSwimPools.find(v => v.id === "dk-vestbad");
const facility = catalogue.facilities.find(f => f.id === adapter.id);
const single = {...catalogue, cardThumbnails:undefined, facilities:[facility]};
const now = new Date("2026-12-11T20:00:00Z");
const page = (heading, body) => `<title>Vestbad</title><div class="padding10"><h2>${heading}</h2>${body}</div>`;
const table = rows => "<table>" + rows.map(row =>
  "<tr>" + row.map(value => "<td>" + value + "</td>").join("") + "</tr>").join("") + "</table>";
const status = page("Driftstatus på bassiner", `
  <strong>25-meter svømmebassin - ÅBENT</strong>
  <strong>Friluftsbad (se særskilte tidspunkter under åbningstider) - 25 meter-bassin ÅBENT - Børnebassin ÅBEN</strong>`);
const normal = "Normal åbningstid";
const schedule = page("Åbningstider", "<li>Adgang til Svøm/Fitness lukker ½ time før lukketid</li>" +
  table([
    ["Vestbads åbningstider"], ["","Svøm","Fitness","Friluftsbad 25 m. bassin fra uge 36"],
    ...["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"].map((day, i) =>
      [day, i < 4 ? "06.30 - 20.30" : i === 4 ? "06.30 - 17.00" : "08.00 - 17.00",
        "6.00 - 22.00", ["06.30 - 09.00","16.30 - 19.30","16.30 - 19.30","06.30 - 09.00","LUKKET","08.00 - 10.00","LUKKET"][i]]),
    ["Helligdage","Se nedenfor"],
  ]) + table([["Åbningstider varmtvandsbassin"]]) + table([
    ["Skoleferier/Helligdage - åbningstider"], ["2026","","Svøm","Fitness"],
    ["10-18. Okt.","",normal], ["19. Dec.","",normal], ["23. Dec.","",normal],
    ["24. Dec.","Juleaftensdag","8.00 - 12.00","8.00 - 12.00"], ["25. Dec.","","LUKKET"],
    ["26. Dec.","","LUKKET"], ["27–30. Dec.","",normal], ["31. Dec.","","LUKKET","LUKKET"],
    ["2027","","Svøm","Fitness"], ["1. Jan.","","LUKKET"], ["2. Jan.","",normal], ["3. Jan.","",normal],
    ["Uge 7:13. – 21. Feb.","",normal], ["Uge 8:20. – 28. Feb.","",normal], ["Uge 12: 20-29. Mar.","",normal],
  ]));

async function replay(hours, drift, stamp = now) {
  const reports = [];
  const result = await refreshNordicCatalogue(single, {
    now:stamp, report:message => reports.push(message),
    fetchImpl:async url => {
      assert.ok(url === adapter.url || url === adapter.statusUrl);
      return new Response(url === adapter.url ? hours : drift);
    },
  });
  return { reports, updated:result.facilities[0] };
}

test("Vestbad separates swim, last entry, fitness and the outdoor pool over Christmas", async () => {
  const { reports, updated } = await replay(schedule,status);
  assert.deepEqual(reports,[]);
  const [hall, outdoor, wellness] = updated.sections;
  assert.deepEqual(wellness,facility.sections[2]);
  for (const section of [hall,outdoor]) {
    assert.deepEqual(section.sources.status,{url:adapter.statusUrl,checkedAt:now.toISOString()});
    assert.deepEqual(section.sources.hours,{url:adapter.url,checkedAt:now.toISOString()});
    assert.ok(section.hours.every(group=>group.validTo==="2027-03-19"));
  }
  assert.deepEqual(hall.hours[0].week[0],[{start:390,end:1230}]);
  assert.deepEqual(hall.hours[1].week[0],[{start:390,end:1200}]);
  assert.deepEqual(outdoor.hours[0].week[1],[{start:990,end:1170}]);
  assert.deepEqual(outdoor.hours[0].week[4],[]);
  assert.deepEqual(hall.exceptions[0].intervals,[{start:480,end:720}]);
  assert.deepEqual(hall.exceptions[1].intervals,[{start:480,end:690}]);
  assert.equal(hall.exceptions.length,10);
  assert.ok(hall.exceptions.slice(2).every(e=>e.intervals.length===0));
  assert.equal(outdoor.exceptions.length,5);
  assert.ok(outdoor.exceptions.every(e=>e.unconfirmed));
});

test("Vestbad retains the entire last-good venue on changed columns, holiday, pool status or stale edition", async () => {
  for (const args of [
    [schedule.replace("Svøm</td>","Fitness</td>"),status],
    [schedule.replace("24. Dec.","22. Dec."),status],
    [schedule,status.replace("25 meter-bassin ÅBENT","25 meter-bassin LUKKET")],
    [schedule,status.replace("<strong>",'<strong hidden>')],
    [schedule,status,new Date("2027-03-20T12:00:00Z")],
  ]) {
    const { updated, reports } = await replay(...args);
    assert.ok(reports.length);
    assert.deepEqual(updated,facility);
  }
});
