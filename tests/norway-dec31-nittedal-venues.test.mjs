import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nittedalCalendarFingerprint, parseNittedalCalendar, nittedalUrl, nittedalCalendar } from "../scripts/norwegian-nittedal-calendar.mjs";

const ids=["no-libadet","no-elvetangenbadet"], date=new Date("2026-12-31T13:00:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Nittedal's two public folkebad are distinct from Rotnesbadet, with precise public facility addresses",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"f2446d587f7fc318129d2760154b1e35d36e731b1827a2098825515afae2cfea");
  assertNorwegianReplay(old);
  assert.deepEqual(seed.facilities.filter(f=>f.municipalityCode==="3232").map(f=>f.id),ids);
  for(const id of ids) {
    const f=get(id),s=f.sections[0],route=nordicRoute("no",f,date).norwegian;
    assert.ok(route.matches(f,s));assert.equal(route.extraUrl,nittedalCalendar);
    for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.hours[0].week[0]=[]}]) {
      const other=get(id);
      // The Elvetangen Monday is already closed: mutate the Tuesday instead.
      mutate(other,other.sections[0]);
      if(JSON.stringify(other)===JSON.stringify(f))other.sections[0].hours[0].week[1]=[];
      assert.equal(route.matches(other,other.sections[0]),false);
    }
    assert.equal(s.amenities.divingTower.available,null);
    assert.equal(s.reservationOnly,undefined);
    assert.equal(s.admission[0].prices[0],"Voksen 120 kr");
  }
  assert.equal(get(ids[0]).sections[0].pools[0].temperature[0],28);
  assert.equal(get(ids[0]).sections[0].amenities.accessible,undefined);
  assert.equal(get(ids[1]).sections[0].amenities.accessible.available,true);
  assert.deepEqual(get(ids[1]).sections[0].pools.map(p=>[p.length,p.width]),[[25,12.5],[12.5,9.5]]);
});

test("Municipal holiday overrides take priority over the shared public calendar, and exact January windows expire",()=>{
  const li=get(ids[0]).sections[0],el=get(ids[1]).sections[0];
  const windows=(s,kind,day)=>hoursFor(s,s.hours.find(h=>h.kind===kind),day)?.map(x=>[x.start,x.end]);
  for(const day of ["2026-12-31","2027-01-01","2027-01-02"]) for(const section of [li,el])
    assert.deepEqual(windows(section,"swim",day),[]);
  assert.deepEqual(windows(li,"swim","2027-01-03"),[]);
  assert.deepEqual(windows(el,"swim","2027-01-03"),[[660,960]]);
  assert.deepEqual(windows(el,"entry","2027-01-03"),[[660,930]]);
  assert.deepEqual(windows(li,"swim","2027-01-04"),[[960,1260]]);
  assert.deepEqual(windows(li,"entry","2027-01-04"),[[960,1230]]);
  assert.deepEqual(windows(el,"swim","2027-01-05"),[[960,1260]]);
  assert.equal(windows(el,"swim","2027-02-02"),undefined);
  assert.equal(nordicRoute("no",get(ids[0]),new Date("2027-02-01T10:00:00Z")).norwegian,undefined);
});

test("Public-event semantic fingerprint ignores unrelated rentals, detects changed public periods and rejects malformed calendars",()=>{
  const event=(summary,time="160000")=>["BEGIN:VEVENT","SUMMARY:"+summary,"DTSTART;TZID=Europe/Oslo:20270104T"+time,"DTEND;TZID=Europe/Oslo:20270104T210000","STATUS:CONFIRMED","END:VEVENT"].join("\r\n");
  const calendar=(...events)=>["BEGIN:VCALENDAR","X-WR-TIMEZONE:Europe/Oslo",...events,"END:VCALENDAR"].join("\r\n");
  const base=nittedalCalendarFingerprint(calendar(event("Åpent på Libadet")));
  assert.equal(base.count,1);
  assert.deepEqual(nittedalCalendarFingerprint(calendar(event("Åpent på Libadet"),event("Private rental"))),base);
  assert.notEqual(nittedalCalendarFingerprint(calendar(event("Åpent på Libadet","150000"))).digest,base.digest);
  assert.notEqual(nittedalCalendarFingerprint(calendar(event("Åpent på Libadet"),event("Stengt"))).digest,base.digest);
  assert.throws(()=>nittedalCalendarFingerprint(calendar(event("Åpent på Libadet")).replace("Europe/Oslo","UTC")),/calendar zone/);
  assert.throws(()=>parseNittedalCalendar("<main>Changed</main>",calendar(event("Åpent på Libadet")),ids[0],{url:nittedalUrl,checkedAt:date.toISOString()}),/changed municipal edition|Missing or ambiguous venue article identity/);
});
