import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAabenraaPool, parseBovClosure, aabenraaPools } from "../scripts/aabenraa-pool-hours.mjs";
const id = "dk-tinglev-svoemmehal";
const source = {url:aabenraaPools.find(p=>p.id===id).url,checkedAt:"2026-12-10T20:00:00Z"};
const tinglev = `<main><h1>Åbningstider i Tinglev</h1><p>Vi kalder op af vandet 15 minutter før lukketid.</p>
<h3>Almindelige åbningstider frem til 31. januar 2027</h3><ul><li>Mandag: 6-8 og 17-21</li>
<li>Tirsdag: 6-8 og 8.30-9.30 (sidstnævnte er kun for pensionister)</li>
<li>Onsdag: 6-8 og 19-21.30</li><li>Torsdag: 6-8</li><li>Fredag: 6-8</li><li>Lørdag: Lukket</li><li>Søndag: 9-13*</li></ul>
<div><h3>Åbningstider i skolernes juleferie</h3><table>
<tr><td>Man</td><td>21/12</td><td>6-8 og 17-21</td></tr>
<tr><td>Tir-ons</td><td>22/12 til 23/12</td><td>6-8</td></tr>
<tr><td>Tor-lør</td><td>24/12 til 26/12</td><td>Lukket</td></tr>
<tr><td>Søn-ons</td><td>27/12 til 30/12</td><td>9-13</td></tr>
<tr><td>Tor-lør</td><td>31/12 til 2/1</td><td>Lukket</td></tr>
<tr><td>Søn</td><td>3/1</td><td>9-13</td></tr></table></div></main>`;
test("Tinglev excludes the pensioner session and applies Christmas closures and swim cutoff",()=>{
  const {hours,exceptions}=parseAabenraaPool(tinglev,source,id);
  assert.deepEqual(hours[0].week[1],[{start:360,end:465}]);
  assert.deepEqual(exceptions.find(e=>e.from==="2026-12-24"),{from:"2026-12-24",to:"2026-12-26",kind:"swim",intervals:[]});
  assert.deepEqual(exceptions.find(e=>e.from==="2026-12-27").intervals,[{start:540,end:765}]);
  assert.equal(exceptions.find(e=>e.from==="2026-12-31").to,"2027-01-02");
  assert.throws(()=>parseAabenraaPool(tinglev.replace("9-13</td>","10-13</td>"),source,id),/changed/);
  assert.throws(()=>parseAabenraaPool(tinglev,{...source,checkedAt:"2027-02-01T10:00:00Z"},id),/expired/);
});
test("Bov confirms only the current closure, not the expected reopening date",()=>{
  const html='<main><h3>OBS! Bov Svømmehal er lukket pga. renovering</h3><p>Bov Svømmehal er fortsat lukket grundet renovering. Forventet 1. februar 2027.</p></main>';
  const parsed=parseBovClosure(html,source);
  assert.equal(parsed.closure.to,"2026-12-10");
  assert.throws(()=>parseBovClosure(html,{...source,checkedAt:"2027-02-01T10:00:00Z"}),/reopening/);
});
