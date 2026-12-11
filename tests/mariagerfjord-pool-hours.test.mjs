import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { get } from "node:https";
import test from "node:test";
import { ardenChristmas, ardenHours, ardenPosters, hobroChristmas, hobroHome, hobroHours, hobroPoster, hobroPricePoster, venues } from "../scripts/mariagerfjord-pool-hours.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows, timetableHoursFor } from "../src/availability.ts";

const [arden,hobro] = venues;
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const sibling = "dk-hadsund-svoemmehal";
const scoped = snapshot => ({...snapshot,cardThumbnails:undefined,facilities:snapshot.facilities.filter(f => [arden.id,hobro.id,sibling].includes(f.id))});
const now = new Date("2026-12-11T11:05:00Z");
const nextCheck = new Date("2026-12-11T11:20:00Z");
const record = (catalogue,id) => catalogue.facilities.find(f => f.id === id);
const section = (catalogue,id) => record(catalogue,id).sections[0];
const fetchNone = async () => new Response(null,{status:404});
const run = (snapshot,fetchImpl = fetchNone,at = now,diagnostics = []) =>
  refreshNordicCatalogue(scoped(snapshot),{now:at,fetchImpl,report:line => diagnostics.push(line)});
const span = (start,end) => [{start,end}];
const hours = (section,date) => hoursFor(section,section.hours[0],date);

test("Mariagerfjord verified visitor layer stays independent of failing hours, unchanged photos and existing flags",async () => {
  const prior = scoped(seed);
  const aBefore = section(prior,arden.id), hBefore = section(prior,hobro.id);
  const result = await run(prior);
  for (const id of [arden.id,hobro.id]) {
    const s = section(result,id), old = section(prior,id);
    for (const key of ["hours","exceptions","photos","admission","booking","schedules","closure"]) assert.deepEqual(s[key],old[key]);
    assert.deepEqual(s.sources.hours,old.sources.hours);
    assert.equal(s.pools.length,1);
    assert.ok(s.amenities.sauna.available);
    assert.equal(s.amenities.divingTower?.available ?? null,null);
  }
  const a = section(result,arden.id), h = section(result,hobro.id);
  assert.equal(a.amenities.accessible.available,true);
  assert.match(a.visit.notes.join(" "),/Lift med stol og båre til både det store bassin og varmtvandsbassinet/u);
  assert.ok(a.visit.links.some(x => x.url.endsWith("/Handicapmuligheder.aspx")));
  assert.ok(a.visit.links.some(x => /svømmehalsfoto/u.test(x.title)));
  assert.match(h.visit.notes.join(" "),/forskellige vandtemperaturer/u);
  assert.match(h.visit.notes.join(" "),/overlapper ved 15 år/u);
  assert.equal(h.amenities.accessible?.available ?? null,null);
  assert.equal(h.amenities.cafe.available,true);
  assert.deepEqual(h.pools[0].temperature,[28,28]);
  assert.deepEqual(h.pools[0].lanesSource,hBefore.pools[0].lanesSource);
  assert.deepEqual(a.pools,aBefore.pools);
  assert.deepEqual(record(result,sibling),record(prior,sibling));
  assert.deepEqual(await run(result),result);
  validateMarketCatalogue("dk",result);

  const updatedByOperator = structuredClone(result);
  const updatedVisit = section(updatedByOperator,arden.id);
  updatedVisit.amenities.accessible = {available:false, source:{url:"https://www.arden-hallerne.dk/",checkedAt:nextCheck.toISOString()}};
  updatedVisit.visit.notes = ["Aktuel visit information"];
  updatedVisit.sources.visit = {url:"https://www.arden-hallerne.dk/",checkedAt:nextCheck.toISOString()};
  const latest = await run(updatedByOperator,fetchNone,nextCheck);
  assert.deepEqual(section(latest,arden.id),updatedVisit);
  const changed = structuredClone(prior);
  record(changed,arden.id).operator = "Replacement Aquatics";
  section(changed,hobro.id).address = "Different address 23";
  const output = await run(changed);
  for (const id of [arden.id,hobro.id,sibling]) assert.deepEqual(record(output,id),record(changed,id));
});

const live = url => new Promise((resolve,reject) => {
  const req = get(url,{headers:{"accept-encoding":"identity"}},r => {
    const parts = [];
    r.on("data",chunk => parts.push(chunk));
    r.on("error",reject);
    r.on("end",() => resolve(new Response(Buffer.concat(parts),{status:r.statusCode,headers:r.headers})));
  });
  req.on("error",reject);
  req.setTimeout(12000,() => req.destroy(new Error("Direct official source timed out")));
});
const expectedEndpoints = [
  ardenHours,ardenChristmas,...ardenPosters,hobroHours,hobroHome,hobroPoster,hobroPricePoster,hobroChristmas,
];
test("Mariagerfjord nine exact official endpoints and latest immutable DK protected replay",
  {skip:!process.env.MARIAGERFJORD_LIVE},async () => {
    const root = "https://voltura.se/swim/data/dk/";
    const pointer = await (await live(root + "current.v1.json")).json();
    const release = process.env.MARIAGERFJORD_RELEASE ?? pointer.release;
    const hosted = await live(root + "releases/" + release + "/catalog.v1.json");
    assert.equal(hosted.status,200);
    assert.match(hosted.headers.get("cache-control"),/immutable/u);
    const baseline = await hosted.json();
    validateMarketCatalogue("dk",baseline,true);
    const observations = new Map(), diagnostics = [];
    const direct = async url => {
      if (!observations.has(url)) observations.set(url,live(url));
      const r = await observations.get(url);
      assert.equal(r.status,200,url);
      assert.match(r.headers.get("content-type"),/\.(?:png|jpg)$/u.test(url) ? /^image\//iu : /^text\/html/iu);
      return r.clone();
    };
    const first = await run(baseline,direct,now,diagnostics);
    assert.equal(diagnostics.length,0,diagnostics.join("\n"));
    assert.deepEqual(new Set(observations.keys()),new Set(expectedEndpoints));
    const a = section(first,arden.id), h = section(first,hobro.id);
    for (const [s,v] of [[a,arden],[h,hobro]]) {
      assert.equal(s.sources.hours.checkedAt,now.toISOString());
      assert.equal(s.hours[0].facilityOnly,true);
      assert.deepEqual(s.hours[1].week,Array(7).fill(null));
      assert.deepEqual(s.photos,section(baseline,v.id).photos);
      for (const k of ["reservationOnly","memberSwimming","closure","booking","admission","schedules","holidays"]) {
        assert.deepEqual(s[k],section(baseline,v.id)[k]);
      }
      assert.equal(hours(s,"2027-01-11"),null);
      assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-22",minute:490,duration:20}),[]);
      assert.deepEqual(timetableHoursFor(s,s.hours[0],"2026-12-22"),hours(s,"2026-12-22"));
      for (const date of ["2026-12-24","2026-12-25","2026-12-26","2027-01-01"]) assert.deepEqual(hours(s,date),[]);
    }
    assert.equal(a.sources.hoursSupplement.url,ardenChristmas);
    assert.equal(h.sources.hoursSupplement.url,hobroChristmas);
    assert.deepEqual(hours(a,"2026-12-14"),[]);
    assert.deepEqual(hours(a,"2026-12-17"),[{start:360,end:480},{start:1080,end:1200}]);
    assert.deepEqual(hours(a,"2026-12-21"),span(480,720));
    assert.deepEqual(hours(a,"2026-12-30"),[]);
    assert.deepEqual(hours(a,"2026-12-31"),[]);
    assert.deepEqual(hours(a,"2027-01-03"),span(480,720));
    assert.equal(hours(h,"2026-12-14"),null);
    assert.deepEqual(hours(h,"2026-12-16"),span(1140,1320));
    assert.deepEqual(hours(h,"2026-12-23"),span(840,1080));
    assert.deepEqual(hours(h,"2026-12-28"),span(600,900));
    assert.deepEqual(hours(h,"2026-12-29"),span(360,780));
    assert.deepEqual(hours(h,"2026-12-31"),span(600,840));
    assert.deepEqual(hours(h,"2027-01-03"),span(600,840));
    assert.deepEqual(record(first,sibling),record(baseline,sibling));
    validateMarketCatalogue("dk",first);
    const repeated = await run(first,direct,nextCheck);
    for (const v of venues) assert.equal(section(repeated,v.id).sources.hours.checkedAt,nextCheck.toISOString());

    for (const [v,url,change] of [
      [arden,ardenChristmas,s => s.replace("Mandag den 21/12","Mandag den 20/12")],
      [arden,ardenPosters[0],null],
      [hobro,hobroPoster,null],
      [hobro,hobroPricePoster,null],
      [hobro,hobroChristmas,null],
      [hobro,hobroHome,s => s.replaceAll(hobroChristmas,oldImage())],
      ...venues.map(v => [v,v.url,s => s.replace(/<\/body>/iu,
        "<aside role='alert'><h2>16. december</h2><p>Ingen offentlig svømning.</p></aside></body>")]),
    ]) {
      const altered = async src => {
        const response = await direct(src);
        if (src !== url) return response;
        if (change) {
          const s = await response.text(), changed = change(s);
          assert.notEqual(changed,s);
          return new Response(changed,{headers:{"content-type":response.headers.get("content-type")}});
        }
        const bytes = new Uint8Array(await response.arrayBuffer());
        bytes[bytes.length - 1] ^= 1;
        return new Response(bytes,{headers:{"content-type":response.headers.get("content-type")}});
      };
      const rejected = await run(first,altered,nextCheck);
      assert.deepEqual(section(rejected,v.id),section(first,v.id),url);
      const other = v === arden ? hobro : arden;
      assert.equal(section(rejected,other.id).sources.hours.checkedAt,nextCheck.toISOString());
    }
    for (const [v,url] of [[arden,ardenHours],[arden,ardenChristmas],[hobro,hobroHours],[hobro,hobroHome]]) {
      const decorated = (notice,hidden = false) => async src => {
        const response = await direct(src);
        if (src !== url) return response;
        const html = await response.text();
        assert.match(html,/<\/body>/iu);
        const block = "<article" + (hidden ? " hidden" : "") +
          "><h3>23. december</h3><div><p>" + notice + "</p></div></article>";
        return new Response(html.replace(/<\/body>/iu,block + "</body>"),{headers:{"content-type":"text/html"}});
      };
      for (const notice of ["Svømmehallen holder lukket hele dagen.","Lukket hele dagen.","Svømmehallen er åben kl. 12–16."]) {
        const changed = decorated(notice);
        const empty = await run(baseline,changed,now);
        assert.equal(section(empty,v.id).hours.length,0,url);
        assert.deepEqual(section(empty,v.id).sources.hours,section(baseline,v.id).sources.hours,url);
        const retained = await run(first,changed,nextCheck);
        assert.deepEqual(section(retained,v.id),section(first,v.id),url);
        const other = v === arden ? hobro : arden;
        assert.equal(section(retained,other.id).sources.hours.checkedAt,nextCheck.toISOString());
      }
      for (const variant of [decorated("Caféen holder lukket hele dagen."),decorated("Caféen er åben kl. 12–16."),decorated("Svømmehallen holder lukket hele dagen.",true)]) {
        const unchanged = await run(first,variant,nextCheck);
        assert.equal(section(unchanged,v.id).sources.hours.checkedAt,nextCheck.toISOString(),url);
        assert.deepEqual(section(unchanged,v.id).photos,section(first,v.id).photos);
      }
    }
    for (const v of venues) {
      const withOverride = structuredClone(first), protectedSection = section(withOverride,v.id);
      protectedSection.exceptions.push({from:"2026-12-16",to:"2026-12-16",kind:"swim",label:protectedSection.hours[0].label,intervals:[]});
      assert.deepEqual(section(await run(withOverride,direct,nextCheck),v.id),protectedSection);
    }
    console.log("Mariagerfjord evidence replay over immutable release " + release);
  });
function oldImage() {
  return hobroChristmas.replace("-3.png","-replacement.png");
}
