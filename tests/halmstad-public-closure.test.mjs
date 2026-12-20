import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshAdmission } from "../scripts/admission.mjs";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { availability, hoursFor } from "../src/availability.ts";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(entry => entry.id === "actic-halmstad-simhallsbadet");
const date = "2026-12-10", stamp = "2026-12-10T21:00:00Z";
const regular = '<main><h1>Halmstad Simhallsbadet</h1><p>Bad öppet</p></main>';
const project = '<meta property="og:url" content="' + venue.hoursCalendarUrl + '"><main><h1>Renovering Actic Halmstad Simhallsbadet</h1>' +
  '<p>Lördagen den 19 december öppnar vi äntligen dörrarna.</p>' +
  '<ul><li>Vi erbjuder ett något begränsat utbud av aquapass under hela renoveringsperioden (i övrigt håller badet stängt mellan 16 november-18 december)</li></ul></main>';
const seeded = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8")).facilities.find(f => f.id === venue.id);
const prior = { ...seeded, sections: [{ ...seeded.sections[0], closure: undefined, hours: [{ label: "Bad", kind: "swim",
  source: { url: venue.hoursUrl, checkedAt: stamp }, week: Array.from({ length: 7 }, () => [{ start: 360, end: 1200 }]), notes: [] }] }] };
const collect = async (last, observed, today, checkedAt, standard = regular) => {
  const fetchOfficial = async url => {
    if (url === venue.hoursUrl && standard) return standard;
    if (url === venue.hoursCalendarUrl && observed) return observed;
    throw new Error("Unavailable");
  };
  const trySource = async (_label, read, fallback) => { try { return await read(); } catch { return fallback; } };
  return (await importRegistered(fetchOfficial, trySource, { facilities: [last] }, checkedAt, today)).find(f => f.id === venue.id);
};

test("Halmstad exact renovation source blocks public swim without advertising aquapass as public", async () => {
  const f = await collect(prior, project, date, stamp);
  const [s] = f.sections;
  assert.deepEqual(s.hours, []);
  assert.deepEqual(s.exceptions, []);
  assert.deepEqual(s.sources.hours, { url: venue.hoursCalendarUrl, checkedAt: stamp });
  assert.equal(s.closure.from, "2026-11-16");
  assert.equal(s.closure.to, "2026-12-18");
  assert.match(s.closure.text, /allmän simning.*vattenpass/u);
  for (const localDate of ["2026-11-16", "2026-12-18"]) {
    assert.equal(availability(f, new Date(stamp), true, f.sections, { date: localDate, minute: 600 }).kind, "closed");
  }
  assert.match(s.notices[0].text, /annonserar nyinvigning den 19 december.*inte bekräftade/u);
  const later = "2026-12-10T22:00:00Z";
  for (const fallback of [undefined, project.replace("18 december", "17 december")]) {
    const rc = await collect(f, fallback, date, later, null);
    assert.deepEqual(rc.sections[0].closure, s.closure);
    assert.deepEqual(rc.sections[0].sources.hours, s.sources.hours);
    assert.deepEqual(rc.sections[0].hours, []);
  }
  const cold = await collect(prior, undefined, date, later, null);
  assert.deepEqual(cold.sections[0].hours, []);
  assert.equal(cold.sections[0].closure, undefined);
  assert.equal(availability(cold, new Date(later), true, cold.sections, { date, minute: 600 }).kind, "unconfirmed");
  assert.equal(cold.sections[0].sources.hours.checkedAt, "");
});

test("Halmstad generic hours do not prove reopening and the same dated renovation never recurs", () => {
  for (const today of ["2026-12-19", "2026-12-20", "2027-11-17"]) {
    const f = parseRegistered(venue, regular, regular, today, today + "T10:00:00Z", undefined, prior.sections[0], project);
    const [s] = f.sections;
    assert.equal(s.closure, undefined);
    assert.deepEqual(s.hours, []);
    assert.deepEqual(s.exceptions, []);
    assert.equal(s.sources.hours.checkedAt, "");
    assert.equal(s.notices.length, today === "2026-12-19" ? 1 : 0);
  }
});

const halmstadTable = (type, rows) => '<section id="oppettider"><ul class="page-component-center-open-hours-item">' +
  '<li><span>'+type+'</span></li><li><ul>'+rows.map(row=>"<li>"+row+"</li>").join("")+'</ul></li></ul></section>';
const exact = (url, title, edits, content) => '<meta property="og:url" content="'+url+'"><meta property="article:modified_time" content="'+edits+'T16:53:57+00:00"><main><h1>'+title+'</h1>'+content+'</main>';
const bathTimes=["Måndag 06:30-20:30","Tisdag 06:30-20:30","Onsdag 06:30-20:30","Torsdag 06:30-20:30","Fredag 06:30-18:20","Lördag 08:15-14:30","Söndag 12:15-18:30"];
const homeProof=exact(venue.hoursUrl,"Gym &amp; bad Actic Halmstad, Simhallsbadet","2026-12-19",halmstadTable("BAD",bathTimes)+
 halmstadTable("GYM",["Söndag 12:00-19:00"])+halmstadTable("Avvikande tider",["23 Dec 08:00-15:00","24 Dec STÄNGT","25 Dec STÄNGT","31 Dec STÄNGT","1 Jan STÄNGT","6 Jan 12:00-19:00"]));
const bathProof=exact(venue.url,"Bada &amp; simma på Actic Simhallsbadet","2026-09-23",halmstadTable("BAD",bathTimes)+
 '<p>Från 16 år är det möjligt att betala engångsentré.</p>');
const reopenProof=exact(venue.hoursCalendarUrl,"Renovering Actic Halmstad Simhallsbadet","2026-12-19","<h2>Nyöppningserbjudande</h2>");
const post="2026-12-20T12:52:00Z";
const reopening = (home=homeProof,bath=bathProof,announcement=reopenProof,old=prior.sections[0],today="2026-12-20") =>
  parseRegistered(venue,home,home,today,post,undefined,old,announcement,bath);

test("Halmstad restores only the corroborated post-reopening bath timetable, never the gym clock",()=>{
  const f=reopening(); const s=f.sections[0], g=s.hours[0];
  assert.equal(g.validFrom,"2026-12-20");
  assert.deepEqual(g.week[6],[{start:735,end:1110}]);
  assert.deepEqual(g.week[0],[{start:390,end:1230}]);
  assert.equal(g.poolLength,25);
  assert.deepEqual(s.exceptions.find(e=>e.from==="2026-11-16").intervals,[]);
  assert.equal(s.exceptions.find(e=>e.from==="2026-12-23").unconfirmed,true);
  assert.deepEqual(s.exceptions.find(e=>e.from==="2026-12-24").intervals,[]);
  assert.equal(s.exceptions.find(e=>e.from==="2027-01-06").unconfirmed,true);
  assert.equal(hoursFor(s, g, "2026-12-19"), null);
  assert.equal(availability(f,new Date(post),true).kind,"open");
  assert.deepEqual(reopening(homeProof,null,reopenProof,s).sections[0].sources.hours,s.sources.hours);
});

test("Halmstad rejects stale edits, different pool tables, and other venues",()=>{
  for(const [home,bath,project] of [
    [homeProof.replace("2026-12-19T","2026-11-19T"),bathProof,reopenProof],
    [homeProof,bathProof.replace("12:15-18:30","12:00-19:00"),reopenProof],
    [homeProof,bathProof.replace(venue.url,"https://www.actic.se/annat-bad/"),reopenProof],
    [homeProof,bathProof,reopenProof.replace("2026-12-19T","2026-12-18T")],
  ]) assert.deepEqual(reopening(home,bath,project).sections[0].hours,[]);
});

test("Halmstad keeps the last verified reopening week, closures and original proof on partial HTTP 200", () => {
  const [verified] = reopening().sections;
  const next = "2026-12-21";
  for (const [home, bath] of [
    [homeProof, bathProof.replace("12:15-18:30", "12:00-19:00")],
    [homeProof, bathProof.replace("Från 16 år är det möjligt att betala engångsentré.", "Besökare behöver medlemskap för att bada.")],
    [homeProof.replace("<li>25 Dec STÄNGT</li>", ""), bathProof],
    [homeProof.replace("2026-12-19T", "2026-11-19T"), bathProof],
    [homeProof, "<main><h1>Tillfälligt fel</h1></main>"],
  ]) {
    const [retained] = parseRegistered(venue, home, home, next, next + "T12:00:00Z", undefined, verified, reopenProof, bath).sections;
    for (const field of ["hours", "exceptions", "notices"]) assert.deepEqual(retained[field], verified[field]);
    assert.deepEqual(retained.sources.hours, verified.sources.hours);
  }
});

test("Registered refresh leaves an HTTP 429 venue untouched while Halmstad advances", async () => {
  const ordinary = registry.find(entry => entry.id === "filborna-arena");
  const peer = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"))
    .facilities.find(f => f.id === ordinary.id);
  const old = reopening();
  const newer = "2026-12-21T12:15:00Z";
  const urls = new Map([[venue.hoursUrl, homeProof], [venue.url, bathProof], [venue.hoursCalendarUrl, reopenProof]]);
  const fetchOfficial = async url => {
    if (urls.has(url)) return urls.get(url);
    throw new Error(url === ordinary.hoursUrl || url === ordinary.url ? "HTTP 429" : "Unavailable");
  };
  const failed = [];
  const trySource = async (label, read, fallback) => {
    try { return await read(); } catch { failed.push(label); return fallback; }
  };
  const facilities = await importRegistered(fetchOfficial, trySource, { facilities: [peer, old] }, newer, "2026-12-21");
  const [retained] = facilities.find(f => f.id === peer.id).sections;
  const [before] = peer.sections;
  for (const key of ["hours", "exceptions", "sources", "amenities", "pools", "visit"]) assert.deepEqual(retained[key], before[key]);
  assert.ok(before.photos.every(photo => retained.photos.some(item => item.url === photo.url)));
  assert.ok(failed.includes(ordinary.name));
  assert.equal(facilities.find(f => f.id === venue.id).sections[0].sources.hours.checkedAt, newer);
});

test("Halmstad keeps the day-visitor price and original check on failed or truncated tariff HTML", async () => {
  const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
  const [rule] = rules[venue.id];
  const last = { title: rule.title, url: rule.url, prices: ["Engångsentré - 120 kr"], terms: [], checkedAt: post };
  const previous = new Map([[venue.id, { admission: [last] }]]);
  const trySource = async (_label, read) => {
    try { return await read(); } catch { return undefined; }
  };
  for (const fetchOfficial of [async () => { throw new Error("HTTP 429"); }, async () => "<main><h1>Bada &amp; simma på Actic Simhallsbadet</h1></main>"]) {
    const current = [{ name: venue.name, sections: [{ id: venue.id }] }];
    await refreshAdmission(current, rules, previous, fetchOfficial, trySource, "2026-12-21T12:00:00Z", "2026-12-21");
    assert.deepEqual(current[0].sections[0].admission, [last]);
  }
});
