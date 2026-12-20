import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

test("Hedens by classifies municipal booking-only access and retains its booking link", () => {
  const venue = venues.find(v => v.id === "bassangen-pa-hedens-by");
  const page = '<main><p>Varje timma är bokad för olika grupper och föreningar.</p>' +
    '<h3>Terminstider:</h3><p>Hösttermin 2026</p><p>Höstterminen startar vecka 34, måndag 17 augusti.</p>' +
    '<p>Vi stänger för jul- och nyårsuppehåll från och med vecka 51, måndag 14 december.</p>' +
    '<a href="https://minasidor.ockero.se/hedensbybassang">Boka bassängen Länk till annan webbplats.</a></main>';
  const collect = html => parseRegistered(venue, html, html, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];
  const s = collect(page);
  assert.equal(s.reservationOnly, true);
  assert.equal(s.booking[0].url, "https://minasidor.ockero.se/hedensbybassang");
  assert(s.visit.links.some(l => l.title.includes("Terminstider")));
  assert(s.hours[0].week.every(day => day === null));
  assert.equal(collect(page.replace("Varje timma är bokad", "Några tider är bokade")).reservationOnly, undefined);
});

test("Hedens by reads the complete annual edition and retains the verified current winter break", () => {
  const venue = venues.find(v => v.id === "bassangen-pa-hedens-by");
  const url = venue.url, day = "2026-12-20";
  const page = '<link rel="canonical" href="'+url+'"><main><h1>Bassängen på Hedens by</h1>'+
    '<p>Varje timma är bokad för olika grupper och föreningar.</p><h3>Terminstider 2027:</h3>'+
    '<p>Vårterminen startar den 2027-01-11 (måndag vecka 2)</p>'+
    '<p>Stängda dagar: 26 mars Långfredagen, 27 mars Påskafton, 28 mars Påskdagen, 29 mars Annandag påsk, 1 maj, 6 maj Kristi Himmelsfärdsdag och 6 juni Nationaldagen.</p>'+
    '<p>Vi stänger för sommaruppehåll den 2027-06-21 (stängt från och med måndag vecka 25)</p>'+
    '<p>Höstterminen startar den 23 augusti (måndag vecka 34)</p>'+
    '<p>Vi stänger över jul och nyår den 20 december (stängt från och med måndag vecka 51)</p>'+
    '<h3>Bokning</h3><a href="https://minasidor.ockero.se/hedensbybassang">Boka bassängen</a></main>';
  const last = { closure: {from:"2026-12-14",to:"2027-01-10",text:"Stängt för jul- och nyårsuppehåll",url},sources:{hours:{url,checkedAt:"2026-12-18T12:08:00Z"}} };
  const parse = html => parseRegistered(venue, html, html, day, day+"T16:22:00Z", undefined, last).sections[0];
  const section = parse(page);
  assert.deepEqual(section.closure,last.closure);
  assert.deepEqual(section.exceptions.map(e=>e.from),["2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-05-01","2027-05-06","2027-06-06"]);
  assert.deepEqual(section.notices.map(n=>[n.from,n.to]),[["2027-06-21","2027-08-22"],["2027-12-20",undefined]]);
  assert.equal(section.reservationOnly,true);
  assert(section.hours[0].week.every(value=>value===null));
  assert.throws(()=>parse(page.replace("2027-06-21","2027-06-31")),/Invalid Hedens by annual timetable date/u);
  assert.throws(()=>parse(page.replace("Höstterminen startar","Simskolan startar")),/Missing unique Hedens by annual on or off date/u);
  assert.throws(()=>parse(page.replace(url,'https://example.test/')),/Unrecognized Hedens by annual timetable page/u);
});
