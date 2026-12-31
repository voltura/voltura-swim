
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { registerHooks } from "node:module";
import { addDays, availability, hoursFor, plannedSwimWindows, weekday } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { parseRegistered } from "../scripts/registered.mjs";
import { load } from "cheerio";
import { hagadalSchoolHolidayHold } from "../scripts/hagadal-christmas.mjs";
import { retainedOrkelljungaHoliday } from "../scripts/orkelljunga-terms.mjs";
import { refreshOrnahallenChristmas } from "../scripts/ornahallen-christmas.mjs";

const registry = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const find = id => registry.find(venue => venue.id === id);
const stamp = date => date + "T09:00:00+01:00";
const canonical = url => '<link rel="canonical" href="' + url + '">';
const parse = (venue, opening, date, holiday, prior) =>
  parseRegistered(venue, opening, opening, date, stamp(date), holiday, prior).sections[0];
const dates = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const cell = (section, label, date) => hoursFor(section, section.hours.find(group => group.label === label), date);
const tbl = (rows, open = "<table>", wrap = x => x) => open + rows.map(row =>
  "<tr>" + row.map(value => "<td>" + wrap(value) + "</td>").join("") + "</tr>").join("") + "</table>";

function orkelljunga(venue, play = false) {
  const ordinary = canonical(venue.hoursUrl.replace("www.", "")) +
    "<h3>Öppettider Simhall</h3><h3>17 augusti - 19 december</h3>" +
    tbl(dates.slice(0, 6).map(day => [day, day === "Lördag" ? "10-15" : "16-20"]), "<table>", value => "<p>" + value + "</p>") +
    "<p>Uppstigning ur bassäng 30 min innan stängning.</p>";
  const table = rows => tbl(rows, "<table>", value => "<p>" + value + "</p>");
  const specials = canonical(venue.exceptionsUrl.replace("www.", "")) +
    "<h1>Öppettider Jul &amp; Nyår 2026/2027</h1><h1>Simhall/Bowling/Sol/Gym (utan tagg)</h1><h1>21 dec - 9 jan</h1>" +
    "<h3>21-26 dec</h3><h3>vecka 52</h3>" + table([["Måndag","16-19"],["Tisdag","16-19"],["Ons-lör","Stängt God jul!"]]) +
    "<h3>28 dec-2 jan</h3><h3>vecka 53</h3>" + table([...(play ? [["Mån","10-19 Lekbad m Bläckis och endast motionssim efter kl 16"],["Tis-ons","10-19 Lekbad m Bläckis till kl 15,30"]] : [["Mån-ons","10-19"]]), ["Tors-fre","Stängt Gott nytt år"],["Lördag",play ? "10-15 Lekbad m Bläckis till kl 14,30" : "10-15"]]) +
    "<h3>4 jan-9 jan</h3><h3>vecka 1</h3>" + table([["Måndag","10-19"],["Tis-ons","Stängt"],["Tors-fre","10-19"],["Lördag","10-15"]]) +
    "<h2>Happenings Jullov</h2><p>Lovbiljett till och med 10 januari</p>" + (play ? "<p>Bada med Bläckis under jullovet mellan kl 10-15,30, (lördagar mellan kl 10-14,30). Vi har lek i hela bassängen, trevlig musik och tävlingar!</p>" : "") + table([["Söndag","08-20"]]);
  return { ordinary,specials };
}

test("Örkelljunga pins its undated term and never treats omitted holiday Sundays as closures", () => {
  const venue = find("orkelljunga-simhall"), { ordinary,specials } = orkelljunga(venue);
  const dec=parse(venue,ordinary,"2026-12-19",specials), jan=parse(venue,ordinary,"2027-01-01",specials);
  assert.equal(jan.hours[0].validFrom,"2026-08-17");
  assert.equal(jan.hours[0].validTo,"2026-12-19");
  assert.deepEqual(dec.exceptions, jan.exceptions);
  assert.equal(dec.exceptions.length,18);
  assert.equal(dec.exceptions.filter(row=>row.intervals.length===0).length,8);
  assert.deepEqual(cell(jan,"Bassäng","2026-12-19"),[{start:600,end:870}]);
  assert.deepEqual(cell(jan,"Bassäng","2026-12-21"),[{start:960,end:1110}]);
  assert.deepEqual(cell(jan,"Bassäng","2026-12-23"),[]);
  assert.deepEqual(cell(jan,"Bassäng","2027-01-09"),[{start:600,end:870}]);
  for(const date of ["2026-12-20","2026-12-27","2027-01-03","2027-01-10","2027-01-11","2027-08-18"]) assert.equal(cell(jan,"Bassäng",date),null);
  const malformed=specials.replace("Ons-lör","Ons-sön");
  const invalid=parse(venue,ordinary,"2026-12-24",malformed);
  assert.equal(invalid.sources.status,undefined);
  assert.deepEqual(invalid.exceptions,[]);
  const legacy={...jan,exceptions:[...jan.exceptions,{from:"2026-12-27",to:"2026-12-27",kind:"swim",label:"Bassäng",intervals:[]}]};
  const retained=parse(venue,ordinary,"2026-12-24",malformed,legacy);
  assert.equal(retained.sources.status.checkedAt,jan.sources.status.checkedAt);
  assert.deepEqual(retained.exceptions,jan.exceptions);
  const old = parse(venue,ordinary,"2026-12-12",specials);
  const partial = parse(venue,ordinary,"2026-12-19",malformed,old);
  assert.equal(partial.hours[0].source.checkedAt,old.sources.status.checkedAt);
  assert.deepEqual(plannedSwimWindows(partial,partial.hours[0],new Date(stamp("2026-12-19")),
    {date:"2026-12-21",minute:1020,duration:20}),[]);
  assert.deepEqual(retainedOrkelljungaHoliday(venue,legacy,"2026-12-27").exceptions,jan.exceptions);
  assert.deepEqual(retainedOrkelljungaHoliday(venue,legacy,"2027-01-10").exceptions,[]);
  const next=parse(venue,ordinary.replace("17 augusti - 19 december","11 januari - 10 april 2027"),"2027-01-11");
  assert.notEqual(cell(next,"Bassäng","2027-01-11"),null);
  assert.equal(next.statusRequired,false);
  assert.throws(()=>parse(venue,ordinary.replace("17 augusti","18 augusti"),"2027-01-11"), /Unverified Örkelljunga timetable year/);
});

test("Örkelljunga keeps family play open without advertising 25 m lap sessions", async () => {
  const venue = find("orkelljunga-simhall"), { ordinary, specials } = orkelljunga(venue, true);
  const hook = registerHooks({ resolve: (specifier, context, next) => next(
    context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context) });
  let directory;
  try { directory = await import("../src/directory.ts"); } finally { hook.deregister(); }
  const { findFacilities, initialFilters } = directory;
  const facility = date => parseRegistered(venue, ordinary, ordinary, date, stamp(date), specials);
  assert.ok(isCatalogue({ version: 1, directories: [], generatedAt: stamp("2026-12-22"), facilities: [facility("2026-12-22")] }));
  const plan = (date, minute, length, value = facility(date), clock = stamp(date)) => findFacilities(
    [value], { ...initialFilters(), length, plan: { date, minute, duration: 20, length } }, "availability", undefined, new Date(clock), true);
  const dec28 = facility("2026-12-28");
  const section = dec28.sections[0];
  const general = section.hours.find(group => group.facilityOnly);
  const lap = section.hours.find(group => group.poolLength === 25);
  assert.notEqual(general.label, lap.label);
  assert.equal(plan("2026-12-28", 660, 0).length, 1);
  assert.equal(plan("2026-12-28", 660, 25).length, 0);
  assert.equal(plan("2026-12-28", 945, 25).length, 0);
  assert.equal(plan("2026-12-28", 960, 25).length, 1);
  assert.equal(plan("2026-12-29", 1000, 0).length, 1);
  assert.equal(plan("2026-12-29", 1000, 25).length, 0);
  assert.equal(plan("2026-12-22", 975, 25).length, 1);
  assert.equal(plan("2027-01-02", 660, 0).length, 1);
  assert.equal(plan("2027-01-02", 660, 25).length, 0);
  assert.equal(plan("2027-01-02", 870, 0).length, 0);
  assert.deepEqual(hoursFor(section, general, "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, lap, "2026-12-25"), []);
  for (const date of ["2026-12-27", "2027-01-03", "2027-01-10"]) {
    assert.equal(hoursFor(section, general, date), null);
    assert.equal(hoursFor(section, lap, date), null);
    assert.equal(plan(date, 660, 0).length, 0);
  }
  const outage = parseRegistered(venue, ordinary, ordinary, "2026-12-28", "2026-12-28T15:00:00+01:00", "", section);
  assert.equal(outage.sections[0].sources.status.checkedAt, section.sources.status.checkedAt);
  assert.deepEqual(outage.sections[0].exceptions, section.exceptions);
  assert.equal(plan("2026-12-28", 960, 25, outage, "2026-12-28T15:00:00+01:00").length, 0);
});

function hagadal(venue) {
  const ordinary = tbl(dates.map(day=>[day, "10.00–20.00", ""]));
  const rows = [["","Simhall","Friskotek"]];
  for(let i=0;i<17;i++){
    const date=addDays("2026-12-21",i);
    if(date==="2026-12-27") continue;
    const label=dates[weekday(date)]+" "+Number(date.slice(8))+" "+(date.slice(5,7)==="12"?"dec":"jan");
    const closed=["2026-12-24","2026-12-25","2026-12-31","2027-01-01"].includes(date);
    rows.push([label, closed?"Stängt":"10.00–12.00",closed?"":"07.00–22.00"]);
    if(date==="2026-12-21")rows.push(["","15.00–20.45",""]);
  }
  return canonical(venue.url)+'<meta property="article:modified_time" content="2026-12-03T11:11:30+01:00">' +
    '<article class="single"><h1>Simhallens öppettider</h1><h2>Öppettider i simhallen 31 augusti – 29 april</h2>' +
    '<p>Gäller inte under lov, se särskilda öppettider.</p>' + ordinary +
    '<p>Kassan stänger 30 minuter före badtidens slut.</p>' +
    '<details><summary>Julöppet</summary>' + tbl(rows) + '</details></article>';
}

test("Hagadal uses exact water rows and separate last entry for its Christmas schedule", () => {
  const venue=find("hagadal-simhall"),page=hagadal(venue);
  const result=parse(venue,page,"2026-12-21");
  assert.equal(result.exceptions.length,34);
  assert.deepEqual(cell(result,"Bad","2026-12-21"),[{start:600,end:720},{start:900,end:1245}]);
  assert.deepEqual(cell(result,"Insläpp","2026-12-21"),[{start:600,end:690},{start:900,end:1215}]);
  assert.deepEqual(cell(result,"Bad","2026-12-24"),[]);
  assert.equal(cell(result,"Bad","2026-12-27"),null);
  assert.equal(cell(result,"Insläpp","2026-12-27"),null);
  const sunday = "<tr><td>Söndag 27 dec</td><td>13.00 – 16.45</td><td>9.00 – 17.00</td></tr>";
  const revised = page.replace("2026-12-03T11:11:30","2026-12-17T15:04:53")
    .replace("<tr><td>Måndag 28 dec",sunday+"<tr><td>Måndag 28 dec");
  const complete = parse(venue,revised,"2026-12-22",undefined,result);
  assert.deepEqual(cell(complete,"Bad","2026-12-27"),[{start:780,end:1005}]);
  assert.deepEqual(cell(complete,"Insläpp","2026-12-27"),[{start:780,end:975}]);
  assert.notEqual(complete.sources.hours.checkedAt,result.sources.hours.checkedAt);
  for (const partial of [revised.replace(sunday,""),page,revised.replace("Måndag 28 dec","Tisdag 28 dec")]) {
    const kept = parse(venue,partial,"2026-12-23",undefined,complete);
    assert.deepEqual(kept.exceptions,complete.exceptions);
    assert.equal(kept.sources.hours.checkedAt,complete.sources.hours.checkedAt);
  }
  const malformed=page.replace("Måndag 21 dec","Tisdag 21 dec");
  const retained=parse(venue,malformed,"2026-12-24",undefined,result);
  assert.deepEqual(retained.exceptions,result.exceptions);
  assert.equal(retained.sources.hours.checkedAt,result.sources.hours.checkedAt);
  assert.deepEqual(parse(venue,malformed,"2027-01-07",undefined,result).exceptions,[]);
  const notice = canonical(venue.hoursCalendarUrl) + '<article class="single"><h1>Läsårstider 2026/2027 grundskola och Hultsfreds gymnasium</h1>' +
    "<p>Eleverna börjar fredagen den 8 januari 2027 (lovdag 8 januari) och slutar fredagen den 11 juni 2027.</p></article>";
  const rows = hagadalSchoolHolidayHold(load(notice),"2027-01-07");
  assert.equal(rows.length,4);
  assert(rows.every(row=>row.unconfirmed && ["2027-01-07","2027-01-08"].includes(row.from)));
  assert.deepEqual(hagadalSchoolHolidayHold(load(notice.replace("lovdag 8 januari","terminsdag 8 januari")),"2027-01-07"),[]);
  assert.deepEqual(hagadalSchoolHolidayHold(undefined,"2027-01-07",{exceptions:rows}),rows);
});

test("Örnahallen refuses an unverified poster and does not restamp last-good image-dependent dates", async () => {
  const venue=find("ornahallens-halsocenter"),url=venue.hoursUrl;
  const asset="https://www.hylte.se/images/18.2924d86a1a22b7cc1fd5746/1796291255623/%C3%84ndrade%20%C3%B6ppettider%20i%20jul%20(1920%20x%201080%20px)%20(2).png";
  const page=canonical(url)+'<main><h1>Kontakt och öppettider</h1><h2>Öppettider höstterminen 2026</h2>' +
    '<div class="sv-image-portlet" id="svid12_2924d86a1a22b7cc1fd5748"><img src="' + asset + '"></div></main>';
  const hours=[["Simhall","swim"],["Reception","entry"]].map(([label,kind])=>({label,kind,validTo:"2026-12-21"}));
  const latest={id:venue.id,hours,exceptions:[],sources:{hours:{url,checkedAt:stamp("2026-12-28")}}};
  const former={...latest,sources:{hours:{url,checkedAt:stamp("2026-12-23")},status:{url:asset,checkedAt:stamp("2026-12-23")}},
    exceptions:["2026-12-28","2027-01-04"].flatMap(date=>hours.map(({label,kind})=>({from:date,to:date,label,kind,intervals:[]})))};
  const simulated=async (_url,fn)=>fn();
  let called=0;
  const bytes=async (url,format)=>{ assert.equal(url,asset);assert.equal(format,"bytes");called++;return new Uint8Array([5,6]);};
  const noProof=structuredClone(latest);
  await refreshOrnahallenChristmas(noProof,undefined,page,bytes,simulated,stamp("2026-12-28"),"2026-12-28");
  assert.equal(called,1);
  assert.deepEqual(noProof.exceptions,[]);
  const retained=structuredClone(latest);
  await refreshOrnahallenChristmas(retained,former,page,bytes,simulated,stamp("2026-12-28"),"2026-12-28");
  assert.deepEqual(retained.exceptions,former.exceptions);
  assert.deepEqual(retained.sources,former.sources);
  const newer=structuredClone(latest);
  newer.exceptions.push({from:"2026-12-28",to:"2026-12-28",kind:"swim",label:"Simhall",intervals:[{start:720,end:840}]});
  await refreshOrnahallenChristmas(newer,former,page,bytes,simulated,stamp("2026-12-28"),"2026-12-28");
  assert.equal(newer.exceptions.find(row=>row.kind==="swim"&&row.from==="2026-12-28").unconfirmed,true);
  await refreshOrnahallenChristmas(noProof,former,page,bytes,simulated,stamp("2027-01-07"),"2027-01-07");
  assert.deepEqual(noProof.exceptions,[]);
});

test("Sturebadet needs separately scoped restaurant and class evidence on the exact day pass", () => {
  const venue=find("sturebadet"), route=new URL(venue.url).pathname;
  const key="window.HOMEPAGE_CONFIG = ";
  const make=(restaurant,training,name="Sturebadsdag")=>"<script>"+key+JSON.stringify({config:{routes:[{props:{path:route,name,config:[
    {html:"<h2>Bassängbad</h2><p>14 meter långa bassäng med en temperatur på 29 grader</p><p>din bokade tid</p>"},
    {html:restaurant},{html:training},
  ]}}]}})+";</script>";
  const restaurant='<h2>Restaurang</h2><p>På plan 3 hittar du Sturebadets sociala nav med utsikt över den ikoniska bassängen.</p><p><a href="https://sturebadet.se/restaurangen">Mer</a></p>';
  const training="<h2>Träning</h2><p>Under din Sturebadsdag har du tillgång till gym.</p><p>Vi erbjuder även över 90 gruppträningsklasser i veckan.</p><p>Prata med vår reception för att delta i mån av plats.</p>";
  const date="2026-12-12",section=parse(venue,make(restaurant,training),date);
  assert.equal(section.amenities.cafe.available,true);
  assert.equal(section.amenities.classes.available,true);
  assert.equal(section.amenities.classes.source.checkedAt,stamp(date));
  assert.equal(section.reservationOnly,true);
  assert.deepEqual(section.hours,[]);
  assert.equal(availability({sections:[section]},new Date(stamp(date)),true).kind,"unconfirmed");
  const wrong=parse(venue,make(restaurant.replace("Restaurang","Champagne"),training.replace("Träning","Medlemskap")),date);
  assert.notEqual(wrong.amenities.cafe?.available,true);
  assert.notEqual(wrong.amenities.classes?.available,true);
  assert.throws(()=>parse(venue,make(restaurant,training,"Medlemskap"),date),/Missing Sturebadet day pass/);
});


test("Sturebadet keeps exact hydromassage water temperature separate from its main swimming pool", () => {
  const venue=find("sturebadet"), route=new URL(venue.url).pathname, date="2026-12-13";
  const page=(heading, reading) => '<script>window.HOMEPAGE_CONFIG = '+JSON.stringify({config:{routes:[{props:{path:route,name:"Sturebadsdag",config:[
    {html:"<h2>Bassängbad</h2><p>14 meter långa bassäng med en temperatur på 29 grader</p><p>din bokade tid</p>"},
    {html:'<h3>'+heading+'</h3><p></p><p>Glid ner i det '+reading+'-gradiga vattnet och låt de välgörande jetstrålarna massera kroppen.</p>'},
  ]}}]}})+';</script>';
  const current=parse(venue,page("Hydromassage",38),date);
  assert.deepEqual(current.pools.map(p=>[p.name,p.temperature]),[["Simbassäng",[29,29]],["Hydromassagepool",[38,38]]]);
  assert.equal(current.pools[1].temperatureSource.url,venue.url);
  assert.deepEqual(current.hours,[]);
  assert.equal(current.reservationOnly,true);
  assert.equal(parse(venue,page("Bastu",38),date).pools.length,1);
  assert.equal(parse(venue,page("Hydromassage",78),date).pools.length,1);
});

test("Hagadal applies both published age-restriction spellings to the pool and entry", () => {
  const venue = find("hagadal-simhall");
  const page = hagadal(venue).replace("<td>Torsdag</td><td>10.00–20.00</td><td></td>",
    "<td>Torsdag</td><td>12.00–13.00</td><td>Lunchsim åldersgräns 16 år</td></tr><tr><td></td><td>19.00–20.45</td><td>Relaxsim åldergräns 16 år</td>");
  const result = parse(venue, page, "2026-12-17");
  assert.deepEqual(cell(result, "Bad", "2026-12-17").map(({start,end,restricted}) => [start,end,restricted]),
    [[720,780,true],[1140,1245,true]]);
  assert.deepEqual(cell(result, "Insläpp", "2026-12-17").map(({start,end,restricted}) => [start,end,restricted]),
    [[720,750,true],[1140,1215,true]]);
});

test("Sturebadet uses only the visible minimum age on its actual day pass", () => {
  const venue = find("sturebadet"), route = new URL(venue.url).pathname, date = "2026-12-31";
  const policy = "<p>Lite längre ner på sidan ser du allt härligt som ingår under din Sturebadsdag.<br><strong>OBS:</strong> Åldersgräns 18 år.</p>";
  const page = age => '<script>window.HOMEPAGE_CONFIG = ' + JSON.stringify({config:{routes:[{props:{path:route,name:"Sturebadsdag",config:[
    {html:"<h2>Bassängbad</h2><p>14 meter långa bassäng med en temperatur på 29 grader</p><p>din bokade tid</p>"},
    {html:age},
  ]}}]}}) + ';</script>';
  assert.deepEqual(parse(venue, page(policy), date).amenities.babysim, { available: false, source: { url: venue.url, checkedAt: stamp(date) } });
  for (const invalid of ["",policy.replace("18 år","0 år"),policy.replace("<p>","<p hidden>"),policy + policy]) {
    assert.notEqual(parse(venue,page(invalid),date).amenities.babysim?.available,false);
  }
});
