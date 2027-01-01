import test from "node:test";
import assert from "node:assert/strict";
import { parseUmeaAdoptedSummerHours, refreshUmeaAdoptedSummerHours } from "../scripts/umea-adopted-summer-hours.mjs";
const schoolUrl="https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const serviceRoot="https://www.umea.se/kommunochpolitik/serviceochkvalitetsarbete/kvalitetsdeklarationer/fritidbad/";
const venueRoot="https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/";
const today="2027-01-01",stamp=today+"T07:13:00Z";
const page=(url,title,body)=>'<html><head><link rel="canonical" href="'+url+'"></head><main><h1>'+title+'</h1>'+body+'</main></html>';
const school=page(schoolUrl,"Läsårstider och lov",`
 <div><h2>Grundskola 2026/2027</h2><h3>Vårterminen 2027</h3><p>Elever: 2027-01-11–2027-06-09<br>Lärare: 2027-01-08–2027-06-16</p></div>
 <div><h2>Gymnasieskola 2026/2027</h2><h3>Vårterminen 2027</h3><p>Elever: 2027-01-11–2027-06-10<br>Lärare: 2027-01-08–2027-06-17</p></div>
 <div><h2>Grundskola 2027/2028</h2><h3>Höstterminen 2027</h3><p>Elever: 2027-08-23–2027-12-22<br>Lärare: 2027-08-16–2027-12-22</p></div>
 <div><h2>Gymnasieskola 2027/2028</h2><h3>Höstterminen 2027</h3><p>Elever: 2027-08-25–2027-12-22<br>Lärare: 2027-08-16–2027-12-22</p></div>`);
const config={
 obbolabadet:{name:"Obbolabadet",service:serviceRoot+"servicenivaerobbolabadet.4.62b6e32a18c2f891142778b.html",url:"https://www.umea.se/obbolabadet",canonical:venueRoot+"obbolabadet.4.27a2de8b172da059ace1c50.html",old:"2026-08-17: Obbolabadet har stängt för säsongen. Tack för denna sommar!",
 season:"Obbolabadet har öppet under grundskolans sommarlov, från 10 juni till och med helgen innan skolan börjar igen.",
 hours:"<p>Måndag–söndag: 11.00–17.00 (avvikande öppettider midsommarhelgen).</p>"},
 umelagun:{name:"Umelagun",service:serviceRoot+"servicenivaerumelagun.4.62b6e32a18c2f89114285cd.html",url:"https://www.umea.se/umelagun",canonical:venueRoot+"umelagun.4.27a2de8b172da059ace1c6a.html",old:"Umelagun är stängt för sommaren. Tack för denna sommar, vi ses nästa år!",
 season:"Umelagun har öppet under grundskolans sommarlov, från 10 juni till och med helgen innan skolorna börjar igen.",
 hours:"<ul><li>Badet: 10.00–19.00, midsommarafton och midsommardagen 10.00–13.00</li><li>Receptionen: 10.00–18.00</li><li>Restaurangen: 10.00–18.00</li><li>Omklädningsrummen: 10.00–18.00</li></ul>"}
};
const service=id=>{const c=config[id];return page(c.service,"Servicenivåer "+c.name,
  "<p>Anläggningen är öppen måndag till söndag med tid både för allmänt bad och motionssim.</p><h2>Öppettider</h2><p>"+c.season+"</p>"+c.hours+"<p>Fastställd av fritidsnämnden 2026-11-18.</p>");};
const oldPage=id=>{const c=config[id];return page(c.canonical,c.name,"<p>"+c.old+"</p><time>2026-08-17</time>");};
const section=id=>({id,hours:[],exceptions:[],sources:{hours:{url:config[id].url,checkedAt:stamp},facts:{url:config[id].url,checkedAt:stamp}},closure:{url:config[id].url,text:"Stängt för säsongen"},notices:[{url:config[id].url,text:"Independent visitor notice"}]});
const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
const reader=(id,s=service(id),c=school)=>async url=>{assert.ok([config[id].service,schoolUrl].includes(url));return url===schoolUrl?c:s;};

test("Adopted Umeå summer service plans use the Grundskola 2027 pupil dates only, with distinct midsummer scope",()=>{
 const a=parseUmeaAdoptedSummerHours("obbolabadet",service("obbolabadet"),school,stamp,today);
 const b=parseUmeaAdoptedSummerHours("umelagun",service("umelagun"),school,stamp,today);
 for(const x of [a,b]){assert.equal(x.group.validFrom,"2027-06-10");assert.equal(x.group.validTo,"2027-08-22");assert.equal(x.schoolSource.url,schoolUrl);}
 assert.ok(a.group.week.every(d=>d[0].start===660&&d[0].end===1020));
 assert.ok(b.group.week.every(d=>d[0].start===600&&d[0].end===1140));
 assert.deepEqual(a.exceptions,[{from:"2027-06-25",to:"2027-06-27",label:"Bad",kind:"swim",unconfirmed:true}]);
 assert.deepEqual(b.exceptions,[{from:"2027-06-25",to:"2027-06-26",label:"Bad",kind:"swim",intervals:[{start:600,end:780}]}]);
 assert.match(b.group.notes[1],/Reception och omklädningsrum/);
 const changed=school.replace("2027-08-23–2027-12-22","2027-08-16–2027-12-22");
 assert.equal(parseUmeaAdoptedSummerHours("obbolabadet",service("obbolabadet"),changed,stamp,today).group.validTo,"2027-08-15");
 for(const bad of [school.replace("Grundskola 2027/2028","Gymnasieskola 2027/2028"),school.replace("2027-06-09","2027-06-10"),school.replace(schoolUrl,"https://other.invalid"),school.replace("2027-08-23–2027-12-22","2027-08-32–2027-12-22")]){
   assert.throws(()=>parseUmeaAdoptedSummerHours("obbolabadet",service("obbolabadet"),bad,stamp,today),/calendar|Grundskola|pupil/u);
 }
 for(const bad of [service("obbolabadet").replace("2026-11-18","2025-11-19"),service("obbolabadet").replace("allmänt bad","skolbad"),service("obbolabadet").replace("avvikande öppettider midsommarhelgen","stängt midsommarafton"),service("obbolabadet").replace("<p>Måndag","<p hidden>Måndag")]){
   assert.throws(()=>parseUmeaAdoptedSummerHours("obbolabadet",bad,school,stamp,today),/service/);
 }
 assert.throws(()=>parseUmeaAdoptedSummerHours("umelagun",service("obbolabadet"),school,stamp,today),/service/);
 assert.throws(()=>parseUmeaAdoptedSummerHours("umelagun",service("umelagun"),school,stamp,"2028-01-01"),/edition/);
});

test("Future summer plan bounds the exact old seasonal notice and preserves previously verified dates without restamping on transport failure",async()=>{
 for(const id of Object.keys(config)){
   const current=section(id);
   const fresh=await refreshUmeaAdoptedSummerHours(current,current,oldPage(id),reader(id),attempt,stamp,today);
   assert.equal(fresh.hours.length,1);assert.equal(fresh.closure.to,"2027-06-09");
   assert.equal(fresh.closure.url,config[id].service);
   assert.deepEqual(fresh.notices,current.notices);
   assert.equal(fresh.sources.hours.checkedAt,stamp);
   assert.equal(fresh.sources.schoolCalendar.checkedAt,stamp);
   const later="2027-01-02T07:13:00Z",offline=async()=>{throw Error("transport");};
   const retained=await refreshUmeaAdoptedSummerHours(current,fresh,oldPage(id),offline,attempt,later,"2027-01-02");
   assert.deepEqual(retained.hours,fresh.hours);assert.deepEqual(retained.exceptions,fresh.exceptions);
   assert.equal(retained.sources.hours.checkedAt,stamp);
   const retainedWithoutMain=await refreshUmeaAdoptedSummerHours(fresh,fresh,undefined,offline,attempt,later,"2027-01-02");
   assert.deepEqual(retainedWithoutMain.hours,fresh.hours);
   const invalidEdition=await refreshUmeaAdoptedSummerHours(current,fresh,oldPage(id),reader(id,service(id).replace("2026-11-18","2025-11-19")),attempt,later,"2027-01-02");
   assert.equal(invalidEdition.hours.length,0);assert.equal(invalidEdition.closure,undefined);
   const noNewProof=await refreshUmeaAdoptedSummerHours(current,undefined,oldPage(id),offline,attempt,later,"2027-01-02");
   assert.equal(noNewProof.hours.length,0);assert.equal(noNewProof.closure,undefined);
   assert.equal(noNewProof.sources.hours.checkedAt,"");
   const started=await refreshUmeaAdoptedSummerHours(current,fresh,oldPage(id),reader(id),attempt,later,"2027-06-10");
   assert.equal(started.hours.length,0);assert.equal(started.closure,undefined);
 }
});

test("Current operating timetable, updated direct venue page, independent safety closure and unrelated ID supersede the planning fallback",async()=>{
 const id="umelagun",current=section(id);
 const fresh=await refreshUmeaAdoptedSummerHours(current,current,oldPage(id),reader(id),attempt,stamp,today);
 let reads=0;
 const forbidden=async()=>{reads++;throw Error("Must not fetch old plan");};
 const newer={...current,hours:[{label:"Bad",kind:"swim",source:{url:config[id].url,checkedAt:stamp},week:Array.from({length:7},()=>[{start:660,end:1020}]),notes:[]}]};
 assert.deepEqual(await refreshUmeaAdoptedSummerHours(newer,fresh,oldPage(id),forbidden,attempt,stamp,today),newer);
 const safety={...current,closure:{text:"Stängt för reparation",url:config[id].url}};
 assert.deepEqual(await refreshUmeaAdoptedSummerHours(safety,fresh,oldPage(id),forbidden,attempt,stamp,today),safety);
 assert.deepEqual(await refreshUmeaAdoptedSummerHours(current,fresh,oldPage(id).replace("2026-08-17","2027-01-01"),forbidden,attempt,stamp,today),current);
 const wrong={...current,id:"vallabadet"};
 assert.deepEqual(await refreshUmeaAdoptedSummerHours(wrong,fresh,oldPage(id),forbidden,attempt,stamp,today),wrong);
 assert.equal(reads,0);
});
