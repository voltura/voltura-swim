import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { kallbadhusetHoursUrl, parseBastadKallbadhuset } from "../scripts/bastad-kallbadhuset.mjs";

const normal = '<p><strong>Ordinarie öppettider:</strong><br>Måndag–söndag 07.00–19.00 (hotellgäster)<br>' +
  'Externa gäster måndag–fredag 07.00–16.00 samt lördag–söndag 10.00–16.00 i mån av plats</p>';
const holiday = '<p><strong>En liten paus före jul:</strong><br>13 december: 07.00–16.00<br>14–15 december: Stängt<br>' +
  '16–18 december: 08.00–16.00<br>19 december: 08.00–19.00</p>' +
  '<p><strong>Jul och nyår:</strong><br>23 december: 07.00–15.00<br>24 december: 07.00–11.00<br>' +
  '25 december: 11.00–17.00<br>31 december: 07.00–11.00<br>1 januari: 11.00–17.00<br>' +
  '<em>(Ovan tider gäller för externa gäster, inte övernattande hotellgäster)</em></p>';
const source = {url:kallbadhusetHoursUrl,checkedAt:"2026-12-12T23:10:00.000Z"};
const venue = {groups:[{label:"Kallbadhuset",kind:"swim"}]};
const read = (today, block = normal + holiday, year = 2026, previous) => parseBastadKallbadhuset(load(
  '<link rel="canonical" href="' + source.url + '"><meta property="article:modified_time" content="' + year +
  '-12-10T12:00:00Z"><main><h3>SPA</h3>' + normal + '<h3><strong>KALLBADHUSET</strong></h3>' +
  block + '<h3>GYM</h3>' + holiday + '</main>'), venue, source, today, undefined, previous);

test("Båstad bathhouse keeps public hours, separates hotel and sibling hours, and expires Christmas 2026", () => {
  const result = read("2026-12-13");
  assert.deepEqual(result.hours[0].week[0], [{start:420,end:960}]);
  assert.deepEqual(result.hours[0].week[6], [{start:600,end:960}]);
  assert.equal(result.exceptions.length,12);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2026-12-14").intervals, []);
  assert.deepEqual(result.exceptions.at(-1), {
    from:"2027-01-01",to:"2027-01-01",label:"Kallbadhuset",kind:"swim",intervals:[{start:660,end:1020}],
  });
  assert.deepEqual(read("2027-01-02",undefined,2026,result).exceptions,[]);
  assert.throws(()=>read("2026-12-13",normal,2026,result),/Could not reverify/u);
  assert.throws(()=>read("2027-12-13",undefined,2027),/Unverified/u);
  assert.throws(()=>read("2026-12-13",normal.replace(/Externa gäster[^<]+/u,"")),/Missing public/u);
  assert.throws(()=>read("2026-12-13",normal+holiday.replace("24 december: 07.00–11.00<br>","")),/Incomplete/u);
});
