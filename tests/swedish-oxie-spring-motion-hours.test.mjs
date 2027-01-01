import test from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
import {parseOxieSpringMotion,refreshOxieSpringMotionHours} from "../scripts/oxie-spring-motion-hours.mjs";
registerHooks({resolve(specifier,context,next){if(context.parentURL?.includes("/src/")&&/^\.\/[a-z0-9-]+$/.test(specifier))return next(specifier+".ts",context);return next(specifier,context);}});
const {hoursFor,publicHoursFor}=await import("../src/availability.ts");
const base="https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/";
const mainUrl=base+"Oppettider--priser.html",motionUrl=base+"Traning--motionssim/Motionssim.html",morningUrl=base+"Relax--avkoppling/Morgonrelax-drop-in.html";
const schoolUrl="https://malmo.se/Bo-och-leva/Utbildning-och-forskola/Grundskola/For-elever-och-vardnadshavare-i-grundskolan/Lasar-och-lov-i-grundskolan.html";
const stamp="2027-01-01T07:35:00Z",today="2027-01-01";
const page=(url,title,body)=>'<head><title>'+title+' - Malmö stad</title><link rel="canonical" href="'+url+'"></head><main><h1>'+title+"</h1>"+body+"</main>";
const table=arr=>"<table>"+arr.map((row,i)=>"<tr>"+row.map(c=>i?"<td>"+c+"</td>":"<th>"+c+"</th>").join("")+"</tr>").join("")+"</table>";
const activity=`
Dag|Aktivitet|Tid|Plats
Måndag|Babybad: Kurs|10.30–11.00|Undervisningsbassängen
|Babybad: Drop in|11.10–11.40|Undervisningsbassängen
|Vattengympa*|11.45–12.30 och 19.30–20.15|Stora bassängen
Tisdag|Morgonrelax med aufguss|07.00–08.30 (bastu till 11.00)|Hela anläggningen
|Babybad: Kurs|13.45–14.15|Undervisningsbassängen
|Babybad: Drop in|14.20–14.50|Undervisningsbassängen
|Vattengympa*|14.30–15.15|Stora bassängen
|Stängt för simskola*|15.30–19.30|Hela anläggningen
|Vattengympa*|19.30–20.15|Hela anläggningen
Onsdag|Vattengympa*|08.15–09.00|Stora bassängen
|Relaxkväll med motionssim (endast vuxna 18 år och äldre)|16.30–21.00|Hela anläggningen
Torsdag|Morgonrelax med aufguss|07.00–08.30 (bastu till 11.00)|Hela anläggningen
|Uppföljningssimskola|08.30–13.00|Halva stora bassängen
|Minisim|16.00, 16.50, 17.40 och 18.30|Bana 4 i stora bassängen samt undervisningsbassängen
|Cirkelgympa*|19.35–20.20|Stora bassängen
Fredag|Vattengympa*|08.15–09.00|Stora bassängen
|Relax med motionssim (endast vuxna 18 år och äldre)|16.30–21.00|Hela anläggningen
|Familjerelax (sista fredagen varje månad)|16.30–21.00|Hela anläggningen`.trim().split("\n").map(row=>row.split("|"));
const main=page(mainUrl,"Öppettider & priser",`<p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december 2026. Under sommaren gäller andra öppettider – denna sida uppdateras i samband med att sommarens öppettider börjar gälla. Avvikelser sker även under skolloven.</p>
<div class="sv-text-portlet-content"><h2>Aktivitetsschema våren 2027</h2><p>Aktivitetsschemat gäller 11 januari–2 maj 2027. Observera att vissa aktiviteter har andra startdatum och uppehåll under perioden. Aktiviteter markerade med * innebär att resten av anläggningen är stängd för allmänheten under aktiviteten.</p>`
+table(activity)+"<h3>Motionssimning</h3>"+table([["Dag","Tid"],["Måndag","09.00–11.30 och 12.30–19.00"],["Tisdag","07.00–14.30"],["Onsdag","09.00–16.00"],["Torsdag","07.00–15.00 och 16.00–19.00"],["Fredag","09.00–21.00"]])
+"<h3>Perioder och uppehåll</h3><ul><li>Babybad och minisim: Start vecka 3. Uppehåll vecka 8 och 12 samt röda dagar.</li><li>Vattengympa: Vecka 3–17.</li><li>Relax: Vecka 2–17.</li></ul></div>");
const school=page(schoolUrl,"Läsår och lov i grundskolan",'<div><h2>Läsåret 2026/2027</h2><h3>Vårterminen</h3><p>11 januari–11 juni 2027</p><h3>Lovdagar:</h3><ul><li>Sportlov 22–26 februari (vecka 8)</li><li>Påsklov 22–28 mars ( vecka 12)</li><li>7 maj (klämdag efter Kristi himmelsfärdsdagen)</li></ul><h3>Studiedagar:</h3><ul><li>9 februari</li><li>19 maj</li></ul></div>');
const motion=page(motionUrl,"Motionssim",'<p>Att simma är en skonsam och effektiv träning för hela kroppen. Du stärker muskulatur, förbättrar kondition och rörlighet samtidigt som det ger skön avkoppling. Du kan motionssimma på Oxievångsbadet under ordinarie öppettider.</p><p>Du kan motionssimma i Oxevångsbadets stora bassäng som är 25 meter lång och består av fyra banor. Du kommer till stora bassängen direkt när du kommer ut från omklädningsrummen.</p>');
const morning=page(morningUrl,"Morgonrelax drop in",'<p>Badet är öppet för alla som vill ha en lugn start på dagen.</p>');
test("Oxie published spring lap timetable protects Friday relaxation, unknown weekends and school/holiday exceptions",()=>{
 const {group,exceptions}=parseOxieSpringMotion(main,school,motion,morning,stamp,today);
 assert.equal(group.validFrom,"2027-01-11");assert.equal(group.validTo,"2027-05-02");
 assert.deepEqual(group.week[0],[{start:540,end:690},{start:750,end:1140}]);
 assert.deepEqual(group.week[4],[{start:540,end:990}]);assert.equal(group.week[5],null);assert.equal(group.week[6],null);
 assert.equal(group.week[1][0].note,"Morgonrelax med motionssim");
 assert.deepEqual(exceptions.map(x=>[x.from,x.to,x.unconfirmed]),[["2027-02-09","2027-02-09",true],["2027-02-22","2027-02-26",true],["2027-03-22","2027-03-29",true]]);
 for(const wrong of [main.replace("2 maj 2027","2 maj 2026"),main.replace("09.00–21.00</td>","09.00–20.00</td>"),main.replace("16.30–21.00","16.00–21.00"),main.replace("Aktivitetsschema våren 2027","Aktivitetsschema hösten 2027")])assert.throws(()=>parseOxieSpringMotion(wrong,school,motion,morning,stamp,today),/programme/);
 assert.throws(()=>parseOxieSpringMotion(main,school.replace("22–26 februari","23–27 februari"),motion,morning,stamp,today),/calendar/);
 assert.throws(()=>parseOxieSpringMotion(main,school,motion,morning.replace("alla","medlemmar"),stamp,today),/access/);
});
test("Oxie supplemental programme never renews the expired gate or overwrites proven whole-hall holiday closures",async()=>{
 const source={url:mainUrl,checkedAt:stamp},week=Array.from({length:7},()=>[{start:540,end:1080}]);
 const s={id:"oxievangsbadet",hours:[{label:"Simhall",kind:"swim",validTo:"2026-12-31",week,source,notes:[]},{label:"Insläpp",kind:"entry",validTo:"2026-12-31",week,source,notes:[]}],exceptions:[{from:"2026-12-28",to:"2027-01-05",kind:"swim",label:"Simhall",intervals:[]}],sources:{hours:source}};
 const read=async url=>({[schoolUrl]:school,[motionUrl]:motion,[morningUrl]:morning})[url];
 const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
 const next=await refreshOxieSpringMotionHours(s,main,read,attempt,stamp,today),g=next.hours[2];
 assert.deepEqual(next.hours.slice(0,2),s.hours);assert.equal(g.kind,"swim");
 assert.equal(publicHoursFor(next,g,"2027-01-11"),null);
 assert.deepEqual(hoursFor(next,g,"2027-01-01"),[]);
 assert.equal(hoursFor(next,g,"2027-01-16"),null);assert.equal(hoursFor(next,g,"2027-03-26"),null);
 assert.deepEqual(await refreshOxieSpringMotionHours(next,undefined,read,attempt,stamp,today),next);
 assert.deepEqual(await refreshOxieSpringMotionHours(next,main.replace("2 maj 2027","2 maj 2026"),read,attempt,stamp,today),s);
});
test("registered import forwards the exact Oxie primary page to its spring supplement",async()=>{
 const {importRegistered}=await import("../scripts/registered.mjs");
 const {readFile}=await import("node:fs/promises");
 const venue=JSON.parse(await readFile(new URL("../data/registered-venues.json",import.meta.url),"utf8")).find(v=>v.id==="oxievangsbadet");
 const facts=page(venue.url,"Oxievångsbadet","<p>Välkommen till Oxievångsbadet.</p>");
 const oldStamp="2026-12-31T12:00:00Z";
 const prior={id:venue.id,name:venue.name,sections:[{id:venue.id,name:venue.name,hours:[{label:"Simhall",kind:"swim",validTo:"2026-12-31",week:Array.from({length:7},()=>[{start:540,end:1080}]),source:{url:mainUrl,checkedAt:oldStamp},notes:[]}],exceptions:[],holidays:[],schedules:[],amenities:{},sources:{hours:{url:mainUrl,checkedAt:oldStamp},facts:{url:venue.url,checkedAt:oldStamp}},visit:{notes:[],links:[]},photos:[]}]};
 const pages=new Map([[mainUrl,main],[schoolUrl,school],[motionUrl,motion],[morningUrl,morning],[venue.url,facts]]);
 const calls=[];
 const read=async url=>{calls.push(url);if(!pages.has(url))throw Error("offline fixture");return pages.get(url);};
 const attempt=async (label,fn)=>{if(label===venue.name||label.includes("Oxievångsbadet")||label.includes("Oxievangsbadet")||label===schoolUrl)try{return await fn()}catch{return undefined;}};
 const next=(await importRegistered(read,attempt,{facilities:[prior]},stamp,today)).find(f=>f.id===venue.id).sections[0];
 const group=next.hours.find(g=>g.validFrom==="2027-01-11"&&g.validTo==="2027-05-02");
 assert.ok(group,"production importer must publish the partial plan, not only direct helper calls");
 assert.equal(group.week[5],null);
 assert.ok(calls.includes(schoolUrl)&&calls.includes(motionUrl)&&calls.includes(morningUrl));
 assert.equal(calls.filter(u=>u===mainUrl).length>=1,true);
});
