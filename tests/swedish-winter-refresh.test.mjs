import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

function parse(id, page, holiday) {
  const venue = venues.find(v => v.id === id);
  return parseRegistered(venue, page, page, "2026-12-11", "2026-12-11T21:00:00.000Z", holiday).sections[0];
}

test("Boxholm's replacement notice closes the pools and reception but leaves the tag gym alone", () => {
  const table = ["Receptionen","Motionssim","Lek i halva stora","Lek i lilla","Gymmet med tagg"]
    .map(label => "<tr><td>" + label + "</td>" + "<td>10.00-17.00</td>".repeat(7) + "</tr>").join("");
  const html = "<main><table>" + table + "</table></main>";
  const notice = '<div class="sv-text-portlet-content"><h2>Simhallen/Receptionen håller stängt följande dagar i jul och nyår!</h2>' +
    "<p>23,24,25 och 26 december 2026</p><p>30 och 31 december 2026</p><p>1 januari 2027</p><p>5 och 6 januari 2027</p></div>";
  const pool = parse("boxholms-simhall", html, notice);
  assert.equal(pool.exceptions.length,36);
  assert.deepEqual(hoursFor(pool,pool.hours[1],"2026-12-23"),[]);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2027-01-06"),[]);
  assert.deepEqual(hoursFor(pool,pool.hours[4],"2027-01-06"),[{start:600,end:1020}]);
  assert.throws(() => parse("boxholms-simhall",html,notice.replace("stängt","öppet")),/closure notice/);
  assert.throws(() => parse("boxholms-simhall",html,notice.replace("5 och 6","5 till 6")),/holiday dates/);
});

test("Norsjö scopes dated sessions across New Year and applies the pool cutoff only at closing", () => {
  const page = '<meta property="article:modified_time" content="2026-12-11T11:11:19+00:00"><main>' +
    "<p>Observera! Bassäng, gym, kassa och barnpool stänger 30 minuter före stängning.</p>" +
    "<h2><strong>Vecka 50</strong></h2><p>Fredag 11/12<br>07.00-08.00 Motionssim<br>12.00-17.00 Allmänbad, Barnpool</p>" +
    "<h2>Vecka 52</h2><p>Måndag 21/12<br>09.00-15.00 Allmänbad</p><p>Onsdag 23/12<br>09.00-15.00 Julkul</p>" +
    "<h2>Vecka 1</h2><p>Måndag 4/1<br>09.00-15.00 Allmänbad</p></main>";
  const pool = parse("norsjo-simhall",page);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2026-12-11").map(t=>[t.start,t.end]),[[420,480],[720,990]]);
  assert.deepEqual(hoursFor(pool,pool.hours[1],"2026-12-11"),[]);
  assert.equal(hoursFor(pool,pool.hours[0],"2026-12-23"),null);
  assert.equal(hoursFor(pool,pool.hours[0],"2027-01-04")[0].end,870);
  assert.throws(() => parse("norsjo-simhall",page.replace("Måndag 4/1","Måndag 5/1")),/session date/);
  assert.throws(() => parse("norsjo-simhall",page.replace("Vecka 1","Vecka 1 Stängt")),/notice/);
});

test("Valhallabadet dated family sessions never recur after the holiday timetable", () => {
  const page = '<main><h2>Familjebad i varmbadet</h2><div class="rich-text">' +
    "<p>Minst en vuxen med max tre barn under sju år.</p><p>Ordinarie öppettider</p>" +
    "<p>Fredag 11 december kl. 14.00-19.00</p><p>Söndag 13 december kl. 12.00-15.00</p>" +
    "<p>Bassängtid en halvtimme därefter.</p><p>Ändrade öppettider för Familjebad V 51 - V 3 (14 december- 22 januari)</p>" +
    "<p>Tisdag kl. 09.00 - 13.00</p><p>Torsdag kl. 09.00 - 13.00</p><p>Bassängtid en halvtimme därefter.</p>" +
    "<p>Dagar med ändrade öppettider</p><p>Torsdag 24/12 Julafton Stängt</p></div></main>";
  const pool = parse("valhallabadet-varmbadet",page);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2026-12-11"),[{start:840,end:1170}]);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2026-12-24"),[]);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2027-01-05"),[{start:540,end:810}]);
  assert.equal(hoursFor(pool,pool.hours[0],"2027-01-29"),null);
  assert.throws(() => parse("valhallabadet-varmbadet",page.replace("11 december","12 december")),/Ambiguous/);
});

test("Gävle checks each printed weekday on the yearless holiday list across New Year", () => {
  const days = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
  const list = (title,rows) => '<div class="opening-list-section"><h4 class="opening-section-title">' + title +
    '</h4><div class="opening-list">' + rows.map(day=>"<div><p>"+day+"</p><p>10.00-17.00</p></div>").join("") + "</div></div>";
  const page = "<main>" + ["Reception","Simhall","Familjebad"].map(name =>
    '<div class="place-info"><h3>' + name + " Fjärran Höjderbadet</h3>" + list("Öppettider",days) +
    list("Avvikande öppettider",["Torsdag 24 december","Fredag 1 januari"]) + "</div>").join("") + "</main>";
  const pool = parse("fjarran-hojderbadet",page);
  assert.equal(pool.exceptions.length,6);
  assert.deepEqual(pool.exceptions.slice(0,2).map(row=>row.from),["2026-12-24","2027-01-01"]);
  assert.throws(() => parse("fjarran-hojderbadet",page.replace("Fredag 1","Lördag 1")),/Ambiguous/);
});

const days = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const table = rows => "<table>" + rows.map(([label,value]) =>
  "<tr><td>" + label + "</td><td>" + value + "</td></tr>").join("") + "</table>";

test("Pilängsbadet keeps separate weekly and dated columns for each pool", () => {
  const panel = (name, rows) => '<div class="Preview_column__x"><div><h2>' + name + "</h2></div><div>" + table(rows) + "</div></div>";
  const week = days.map(day => [day, "11.00-18.00"]);
  const page = "<main>" + panel("Stora bassängen &amp; bastu", [["Ons 23/12","6.30-14.45"]]) +
    panel("Lilla bassängen", [["Ons 23/12","8.30-14.45"]]) + panel("Stora bassängen", week) +
    panel("Lilla bassängen",week) + panel("Reception",week) + "</main>";
  const pool = parse("pilangsbadet",page);
  assert.deepEqual(pool.hours.map(group=>hoursFor(pool, group,"2026-12-23")),[
    [{start:390,end:885}],[{start:510,end:885}],null,
  ]);
  assert.equal(pool.hours[1].week[0][0].start,660);
  assert.throws(() => parse("pilangsbadet",page.replace("Ons 23/12","Fre 23/12")),/holiday date/);
});

test("Högevall follows a nested layout to the adjacent adventure pass table only", () => {
  const page = '<main><h3>Receptionens öppettider</h3><p>Måndag till fredag: 7–20</p><p>Lördag till söndag: 8–18</p>' +
    "<h3>Motionssimmets öppettider</h3>" + table([["Dag","Tid"], ...days.map(day=>[day,"10–15"])]) +
    "<h4>Vardagar</h4>" + table([["Dag","Tid"], ...days.slice(0,5).map(day=>[day,"11–19"])]) +
    '<div class="sv-layout"><div class="sv-text-portlet"><h4>Helger, helgdagar och lov</h4></div></div>' +
    '<div class="sv-layout">' + table([["Pass 1","9–12"],["Pass 2","12.30-15.30"],["Pass 3","16–19"]]) + "</div></main>";
  assert.equal(parse("hogevall",page).hours[1].week[5].length,3);
  assert.throws(()=>parse("hogevall",page.replace("Pass 2","Hopptorn")),/adventure pool/);
});

test("Vetlanda collapsible holiday programme spans New Year without asserting rehab access", () => {
  const list = rows => "<ul>" + rows.map(row=>"<li>"+row+"</li>").join("") + "</ul>";
  const holidayWeek = (week, names) => "<p>Vecka " + week + "</p>" + list(names.map(name =>
    name + (days.includes(name) ? ": Motionssim 10–14" : ": Stängt")));
  const page = '<main><div class="sv-collapsible-content"><h3>Bad Vetlanda</h3><h4>Ordinarie öppettider</h4>' +
    list(days.map(day=>day+": Allmänbad 7–16")) + "<h4>Rehabbassängen</h4><p>Morgonbad varje måndag klockan 6.15–8.</p>" +
    list(["Lördag 10–14 – Allmänbad"]) +
    "<h4>Jultider</h4><p>Veckorna 52, 53 och 1 är det jullov i Vetlanda kommun. Dessa öppettider gäller för stora bassängen i Vetlanda.</p>" +
    holidayWeek(52,[...days.slice(0,3),"Julafton","Juldagen","Annandagen"]) +
    holidayWeek(53,[...days.slice(0,3),"Nyårsafton","Nyårsdagen","Lördag"]) +
    holidayWeek(1,["Måndag","Trettondagsafton","Trettondagen",...days.slice(3,6)]) + "</div></main>";
  const pool = parse("vetlanda-badhus",page);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2027-01-01"),[]);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2027-01-04"),[{start:600,end:840,note:"Motionssim"}]);
  assert.equal(hoursFor(pool,pool.hours[1],"2027-01-04"),null);
  assert.throws(()=>parse("vetlanda-badhus",page.replace("Nyårsdagen","Julafton")),/Christmas dates/);
});

test("Solbergabadet distinguishes whole-pool play from actual lap sessions", () => {
  const policy = '<main><h1>Solbergabadet</h1><div id="svid12_2a31ecad18df246f1198c999">' +
    '<p>Bad och lek är i hela bassängen, och båda svikterna samt hopptornet är tillgängliga.</p>' +
    '<p>Allmänbad innebär två banor avsedda för motionssim och de tre resterande banorna är för bad och lek.</p>' +
    '<p>Motionssim innebär en snabbana och resterande är motionssimsbanor.</p></div></main>';
  const data = { openHours: Array.from({ length: 7 }, () => [
    { open: "09:00", close: "10:00", text: "Bad och lek" }, { open: "10:00", close: "11:00", text: "Allmänbad" }]),
    deviantHours: [{ date: "2026-12-31", closed: true }, { date: "2027-01-02", open: "15:00", close: "17:00", text: "Bad och Lek",
      open2: "17:00", close2: "18:00", text2: "Motionssim" }, { date: "2027-01-03", open: "15:00", close: "17:00", text: "Bad och Lek" }],
    currentWeek: { timestamp: "2026-12-07T00:00:00Z" }, nextWeeks: [{ year: 2027, week: 4 }] };
  const page = policy + "<script>registerInitialState('12.2a31ecad18df246f1198c7af', " + JSON.stringify(data) + ");</script>";
  const pool = parse("solbergabadet", page);
  assert.equal(pool.hours[0].facilityOnly, true);
  assert.equal(pool.hours[0].poolKind, undefined);
  assert.equal(pool.hours[1].poolLength, 25);
  assert.deepEqual(pool.hours[1].week[0], [{ start: 600, end: 660, note: "Allmänbad – två banor för motionssim" }]);
  assert.deepEqual(hoursFor(pool, pool.hours[1], "2027-01-02"), [{ start: 1020, end: 1080, note: "Motionssim" }]);
  assert.deepEqual(hoursFor(pool, pool.hours[1], "2027-01-03"), []);
  const unsafe = parse("solbergabadet", page.replace("hela bassängen", "delar av bassängen"));
  assert.equal(unsafe.hours.length, 1);
  assert.equal(unsafe.hours[0].facilityOnly, true);
  const unknown = parse("solbergabadet", page.replaceAll("Allmänbad\"", "Privat aktivitet\"").replaceAll("Bad och lek\"", "Annan aktivitet\""));
  assert.equal(unknown.hours[1].week[0], null);
});

test("Fjärran Höjderbadet's teaching pool follows Sundays and independently verified municipal winter break", () => {
  const venue = venues.find(v=>v.id==="fjarran-hojderbadet");
  const list=(title,rows)=>'<div class="opening-list-section"><h4 class="opening-section-title">'+title+
    '</h4><div class="opening-list">'+rows.map(([day,clock])=>'<div><p>'+day+'</p><p>'+clock+'</p></div>').join("")+'</div></div>';
  const main='<main><section class="accordion-section"><h3>Familjebad</h3><div class="accordion-content"><ul><li>'+
    'Undervisningsbassängen är öppen för allmänheten under skollov och på söndagar klockan 12.00–16.00.</li></ul></div></section>'+
    ["Reception","Simhall","Familjebad"].map(name=>'<div class="place-info"><h3>'+name+' Fjärran Höjderbadet</h3>'+
      list("Öppettider",days.map(day=>[day,"10.00-17.00"]))+
      list("Avvikande öppettider",[["Torsdag 31 december","06.30-11.30"],["Fredag 1 januari","10.00-17.00"]])+
      '</div>').join("")+'</main>';
  const calendar='<link rel="canonical" href="'+venue.hoursCalendarUrl+'"><main><h1>Läsårsdata för grundskola och anpassad grundskola</h1>'+
    '<h2>Höstterminen 2026</h2><p>Onsdag 19 aug–tisdag 22 dec</p><h2>Vårterminen 2027</h2><p>Torsdag 7 januari– tisdag 8 juni</p></main>';
  const run = body=>parseRegistered(venue,main,main,"2026-12-31","2026-12-31T12:00:00Z",undefined,undefined,body).sections[0];
  const s=run(calendar), pool=s.hours.find(group=>group.poolKind==="teaching");
  assert.deepEqual(hoursFor(s,pool,"2026-12-31"),[]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-04"),[{start:720,end:960}]);
  assert.deepEqual(hoursFor(s,pool,"2027-01-10"),[{start:720,end:960}]);
  assert.equal(hoursFor(s,pool,"2027-01-07"),null);
  for (const body of [undefined,calendar.replace("7 januari","8 januari")]) {
    const cautious=run(body), teaching=cautious.hours.find(group=>group.poolKind==="teaching");
    assert.equal(hoursFor(cautious,teaching,"2027-01-04"),null);
    assert.deepEqual(hoursFor(cautious,teaching,"2027-01-10"),[{start:720,end:960}]);
  }
});

test("Piteå named lap programmes exclude dedicated play without closing public bathing", () => {
  const holiday = '<main><h2>Öppettider</h2><p>MÅNDAG 4/1<br>MUNKSUND<br>12.00-18.00 Hinderbad<br>18.00-21.00 Simma<br>' +
    'ÖJEBYN<br>08.00-10.00 Simma<br>10.00-14.00 Leka<br>VARMBADET<br>10.00-14.00 Leka</p>' +
    '<p>TISDAG 5/1<br>MUNKSUND<br>10.00-14.00 Hinderbad<br>ÖJEBYN<br>10.00-14.00 Leka</p></main>';
  const labels = '<p>Beskrivningar<br>Simma<br>Träningstid endast för att simma, ingen lek i bassängen är tillåten.<br>Leka<br>Lek, hopp och dyk för alla åldrar.</p>';
  const hours = days.map(day => '<p>' + day + '<br>08.00-10.00 Simma<br>10.00-11.00 Lunchsim<br>11.00-14.00 Leka</p>').join("");
  for (const id of ["munksunds-simhall", "ojeby-simhall"]) {
    const venue = venues.find(v=>v.id===id);
    const page = '<main class="mainbody">' + venue.groups.map(g=>'<p>' + g.heading + '</p><p>31 augusti - 28 maj 2027</p>'+hours+'<p>Beskrivningar</p>').join("") + labels + '</main>';
    const pool = parse(id,page,holiday);
    const lap = pool.hours.find(group=>group.label==="Motionssim");
    const broad = pool.hours[0];
    assert.equal(broad.facilityOnly,true);
    assert.equal(lap.poolLength,25);
    assert.deepEqual(lap.week[0], [{start:480,end:600,note:"Motionssim"},{start:600,end:660,note:"Lunchsim"}]);
    assert.deepEqual(hoursFor(pool,lap,"2027-01-04"),id==="munksunds-simhall" ? [{start:1080,end:1260,note:"Motionssim"}] : [{start:480,end:600,note:"Motionssim"}]);
    assert.deepEqual(hoursFor(pool,lap,"2027-01-05"),[]);
    assert.equal(hoursFor(pool,broad,"2027-01-05").length,1);
  }
});
