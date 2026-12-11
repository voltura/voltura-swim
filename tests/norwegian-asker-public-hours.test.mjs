import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const [ris, hol] = ["no-risenga-svommehall","no-holmen-svommehall"].map(id => norwegianPools.find(x => x.id === id));
const url = ris.url(ris.id), at = new Date("2026-12-11T05:30:00Z");
const future = new Date("2026-12-15T05:30:00Z");
const [holiday, risenga, holmen] = await Promise.all(["holiday","risenga","holmen"].map(name =>
  readFile(new URL(`./fixtures/asker-public-hours/${name}.html`,import.meta.url),"utf8")));
const getHours = (pool, regular, dated = holiday, now = at) => pool.parse(dated,{url,checkedAt:now.toISOString()},pool.id,regular);
const window = (start,end) => [{start,end}];
const section = (data,pool) => data.facilities.find(f=>f.id===pool.id).sections[0];

test("Asker keeps the existing holiday and competition coverage and adds only reviewed whole-hall water periods", () => {
  const r = getHours(ris,risenga), h = getHours(hol,holmen);
  assert.deepEqual(r.hours[0].week,[window(540,1245),window(390,1245),window(540,1245),window(390,1245),window(540,1245),window(540,1050),window(540,1050)]);
  assert.deepEqual(h.hours[0].week,[window(360,1245),window(360,1005),window(360,1245),window(360,1200),window(360,1245),window(540,1065),window(540,1065)]);
  for (const [pool,value] of [[ris,r],[hol,h]]) {
    const [swim,entry] = value.hours;
    assert.equal(swim.source.url,pool.extraUrl);
    assert.equal(swim.facilityOnly,true);
    assert.equal(swim.poolLength,undefined);
    assert.equal(swim.poolKind,undefined);
    assert.deepEqual(entry.week,Array(7).fill(null));
    assert.deepEqual(hoursFor(value,swim,"2026-12-24"),[]);
    assert.deepEqual(hoursFor(value,swim,"2027-01-01"),[]);
    assert.equal(hoursFor(value,swim,"2027-01-02"),null);
    assert.deepEqual(plannedSwimWindows(value,swim,at,{date:"2026-12-22",minute:720,duration:20}),[]);
  }
  for(const date of ["2026-12-11","2026-12-12","2026-12-13"]) assert.deepEqual(hoursFor(h,h.hours[0],date),[]);
  assert.deepEqual(getHours(hol,holmen,holiday,future).exceptions,h.exceptions);
  assert.deepEqual(hoursFor(r,r.hours[0],"2026-12-23"),window(540,1050));
  assert.deepEqual(hoursFor(r,r.hours[0],"2026-12-26"),window(540,1050));
  assert.deepEqual(hoursFor(h,h.hours[0],"2026-12-26"),[]);
  assert.throws(()=>getHours(ris,risenga,holiday,new Date("2027-01-01T23:00:00Z")),/edition/u);
});

test("Asker refuses changed visible weeks, banners and alternate dated notices, but not another named hall's notice", () => {
  const notice = (body,s) => body.replace("</main>",s+"</main>");
  assert.throws(()=>getHours(ris,risenga.replace("09.00 - 20.45","09.00 - 17.45")),/ordinary hours block/u);
  assert.throws(()=>getHours(hol,holmen.replace("Svømmehallen stengt for stevne hele dagen","Svømmehallen åpen for stevne hele dagen")),/competition banner/u);
  assert.throws(()=>getHours(ris,risenga,holiday.replace("2026/2027:","2027/2028:")),/holiday scope/u);
  for (const text of ["Ingen publikumsbading.","Badet er åpent 12–16.","12–16"]) {
    const extra = "<aside><h3>Risenga svømmehall, 23. desember</h3><div><p>"+text+"</p></div></aside>";
    assert.throws(()=>getHours(ris,notice(risenga,extra)),/visible operational notice/u);
    assert.throws(()=>getHours(ris,risenga,notice(holiday,extra)),/visible operational notice/u);
    assert.doesNotThrow(()=>getHours(hol,holmen,notice(holiday,extra)));
  }
  const both = "<aside><h3>23. desember</h3><p>Askerbadene stengt hele dagen.</p></aside>";
  assert.throws(()=>getHours(ris,risenga,notice(holiday,both)),/visible operational notice/u);
  assert.throws(()=>getHours(hol,holmen,notice(holiday,both)),/visible operational notice/u);
});

test("standard NO collector retains entire last-good Asker hall on either source failure while healthy sibling advances", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  snapshot.facilities = snapshot.facilities.filter(f=>f.id===ris.id||f.id===hol.id);
  delete snapshot.cardThumbnails;
  const run = (base,now,risHtml,holidayHtml=holiday,regularStatus=200) => refreshNordicCatalogue(base,{
    now,report(){},fetchImpl:async requested=>{
      assert.ok([url,ris.extraUrl,hol.extraUrl].includes(requested),requested);
      const text = requested === url ? holidayHtml : requested === ris.extraUrl ? risHtml : holmen;
      return new Response(text,{status:requested===ris.extraUrl?regularStatus:200,headers:{"content-type":"text/html"}});
    },
  });
  const published = structuredClone(snapshot);
  applyReviewedPhotos(published.facilities);
  const healthy = await run(snapshot,at,risenga);
  for (const p of [ris,hol]) {
    const before = section(published,p), after = section(healthy,p);
    assert.equal(after.sources.hours.url,url);
    assert.equal(after.sources.hours.checkedAt,at.toISOString());
    for (const key of ["pools","booking","photos","admission","visit","amenities","closure","holidays"]) assert.deepEqual(after[key],before[key]);
  }
  const rival = holiday.replace("</main>","<aside><h3>Risenga svømmehall 23. desember</h3><p>Ingen publikumsbading.</p></aside></main>");
  for(const result of [await run(healthy,future,risenga,rival), await run(healthy,future,"missing",holiday,404)]) {
    assert.deepEqual(section(result,ris),section(healthy,ris));
    assert.equal(section(result,hol).sources.hours.checkedAt,future.toISOString());
  }
});
