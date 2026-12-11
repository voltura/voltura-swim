import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { roykenbadetPool as pool } from "../scripts/norwegian-roykenbadet-hours.mjs";
import { porsgrunnPools } from "../scripts/norwegian-porsgrunn-pool-hours.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
const sibling = porsgrunnPools.find(x=>x.id==="no-stridsklevhallen");
const url = pool.url(pool.id), siblingUrl = sibling.url(sibling.id);
const stamp = "2026-12-11T05:30:00Z", at = new Date(stamp), next = new Date("2026-12-11T06:30:00Z");
const fixture = await readFile(new URL("./fixtures/roykenbadet/operator-hours.html",import.meta.url),"utf8");
const read = (html=fixture,source={url,checkedAt:stamp}) => pool.parse(html,source,pool.id);
const section = (data,p)=>data.facilities.find(f=>f.id===p.id).sections[0];

test("Røykenbadet imports only ordinary facility water time, the explicit exit rule, and admits no universal last entry",()=>{
  assert.equal(norwegianPools.filter(x=>x.id===pool.id).length,1);
  const x = read(), [swim,entry] = x.hours;
  assert.equal(swim.facilityOnly,true);
  assert.equal(swim.poolKind,undefined);
  assert.equal(swim.poolLength,undefined);
  assert.deepEqual(swim.week,[[{start:540,end:1245}],[{start:390,end:1245}],[{start:540,end:1245}],
    [{start:390,end:1245}],[{start:540,end:1245}],[{start:540,end:1065}],[{start:540,end:1065}]]);
  assert.match(swim.notes.join(" "),/15 minutter/u);
  assert.match(entry.notes.join(" "),/Billettsalget stenger en time/u);
  assert.deepEqual(entry.week,Array(7).fill(null));
  assert.deepEqual(x.exceptions,[]);
  assert.deepEqual(plannedSwimWindows(x,swim,at,{date:"2026-12-11",minute:800,duration:20}),[]);
  for (const date of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]) {
    assert.equal(hoursFor(x,swim,date),null);
  }
  for(const time of ["2026-12-10T22:59:00Z","2026-12-22T23:00:00Z"]) {
    assert.throws(()=>read(fixture,{url,checkedAt:time}),/ordinary edition/u);
  }
});

test("Røykenbadet rejects changed rules, public-column/accordion drift and competing visible notices",()=>{
  for (const [before,after] of [
    ["Billettsalg stenger 1 time","Billettsalg stenger 2 timer"],
    ["bassengene 15 min","bassengene 30 min"],
    ["<td>09:00 - 21:00</td>","<td>08:00 - 21:00</td>"],
    ["Badeanlegg","Treningsrom"],
    ["Lille julaften","Lille julaften 2027"],
  ]) {
    const changed = fixture.replace(before,after);
    assert.notEqual(changed,fixture);
    assert.throws(()=>read(changed),/changed/u);
  }
  for (const claim of ["Ingen publikumsbading.","Badet er åpent 12–16.","12–16"]) {
    const changed = fixture.replace("</body>","<aside role=alert><h3>Røykenbadet, 16. desember</h3><div>"+claim+"</div></aside></body>");
    assert.throws(()=>read(changed),/visible operational notice/u);
  }

  for (const claim of ["Badet holder åpent mellom 12 og 16.", "Alle må opp av bassengene kl. 16.", "Ingen bading.", "12 til 16"]) {
    const changed = fixture.replace("</body>","<aside><h4>16. desember</h4><div><p>"+claim+"</p></div></aside></body>");
    assert.throws(()=>read(changed),/visible operational notice/u);
  }
  const gym = "<aside><h3>Treningssenter, 16. desember</h3><div><p>Stengt om morgenen. Åpent mellom 12 og 16.</p></div></aside>";
  const lf = fixture.replace(/\r\n/gu,"\n");
  for (const original of [lf,lf.replace(/\n/gu,"\r\n")]) {
    const withGym = original.replace(/<\/div>\r?\n<\/body>/u,closing=>gym+closing);
    assert.notEqual(withGym,original);
    assert.deepEqual(read(withGym),read());
    assert.throws(()=>read(withGym.replace("Treningssenter,","Treningssenter og bad,")),/visible operational notice/u);
  }
  const mixedFacility = fixture.replace("</body>",`<aside role="alert"><h4>Badeanlegg og klatring 16. desember</h4><div><p>12 til 16</p></div></aside></body>`);
  assert.throws(()=>read(mixedFacility),/visible operational notice/u);
  assert.deepEqual(read(fixture.replace("07:00 - 19:30","08:00 - 18:30")),read());
  assert.doesNotThrow(()=>read(fixture.replace("</body>","<aside hidden>Ingen publikumsbading.</aside></body>")));
});

test("standard NO collector preserves Røykenbadet's last good section and independent dated facts",async()=>{
  const base = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url),"utf8"));
  const otherHall = await readFile(new URL("./fixtures/porsgrunn-hours/hours.html",import.meta.url),"utf8");
  base.facilities = base.facilities.filter(f=>[pool.id,sibling.id].includes(f.id));
  delete base.cardThumbnails;
  const prior = section(base,pool);
  const separate = {from:"2026-12-19",to:"2026-12-19",kind:"swim",intervals:[]};
  prior.exceptions = [separate];
  const run = (snapshot,now,body,status=200)=>refreshNordicCatalogue(snapshot,{now,report(){},fetchImpl:async requested=>{
    assert.ok([url,siblingUrl].includes(requested),requested);
    return new Response(requested===url?body:otherHall,{status:requested===url?status:200,headers:{"content-type":"text/html"}});
  }});
  const first = await run(base,at,fixture);
  assert.deepEqual(section(first,pool).exceptions,[separate]);
  assert.equal(section(first,pool).sources.hours.checkedAt,at.toISOString());
  for (const k of ["visit","amenities","photos","holidays","pools","admission","booking","notices"]) {
    assert.deepEqual(section(first,pool)[k],prior[k]);
  }
  const mutant = fixture.replace("</body>","<aside role=alert><h3>Røykenbadet</h3><p>Ingen publikumsbading.</p></aside></body>");
  for (const failed of [await run(first,next,mutant),await run(first,next,"missing",404)]) {
    assert.deepEqual(section(failed,pool),section(first,pool));
    assert.equal(section(failed,sibling).sources.hours.checkedAt,next.toISOString());
  }
});
