import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered,importRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue = venues.find(v=>v.id==="bergsjo-simhall");
const autumn = '<div class="sv-text-portlet-content"><h2>Öppettider simhallen, från 9 september 2026</h2><p>Onsdagar 18.00–21.00 – Öppet endast för motionssim och aromabastu.</p><p>Fredagar 17.00–21.00 – Öppet för allmänt bad.</p><p>Lördagar 10.00–14.00 – Öppet för allmänt bad.</p><p>Lördag 19 december är sista baddagen för säsongen.</p></div>';
const spring = '<div><div class="sv-text-portlet"><div class="sv-text-portlet-content"><p>Påsk-, sommar- och jullov är simhallen stängd.</p><h2>Vårterminen 2027</h2><p>Fredag 8 januari öppnar simhallen efter juluppehållet.</p></div></div>'+
  '<div class="sv-text-portlet"><div class="sv-text-portlet-content"><h3>Onsdagar 18.00–21.00</h3><p>Öppet endast för motionssim och aromabastu. Alla simkunniga är välkomna. Det är inget hopp och lek under kvällen utan endast motionssimning.</p><p>För att räknas som simkunnig ska du kunna simma 200 meter, varav 50 meter på rygg.</p></div></div></div>';
const page='<head><link rel="canonical" href="'+venue.url+'"></head><main><h1>Bergsjö simhall</h1>'+autumn+spring+'</main>';
const school='<head><link rel="canonical" href="'+venue.hoursCalendarUrl+'"></head><main><h1>Läsårstider</h1><table><caption>Elevernas läsårstider 2026–2027</caption>'+
  '<tr><td>Höstterminen 2026</td><td>onsdag 19 augusti – fredag 18 december</td></tr><tr><td>Vårterminen 2027</td><td>måndag 11 januari – torsdag 10 juni</td></tr>'+
  '<tr><td>Sportlov</td><td>vecka 10, måndag 8 mars – fredag 12 mars</td></tr><tr><td>Påsklov</td><td>vecka 13, tisdag 30 mars – fredag 2 april</td></tr></table></main>';
const run=(date,p=page,c=school)=>parseRegistered(venue,p,undefined,date,date+"T12:00Z",undefined,undefined,c).sections[0];

test("spring reopening supersedes later school break and partial Wednesdays never inherit old autumn clocks",()=>{
 const s=run("2027-01-01");
 assert.equal(s.closure.to,"2027-01-07");
 assert.equal(s.hours.length,1);
 const [group]=s.hours;
 assert.equal(group.validFrom,"2027-01-08");
 assert.equal(group.validTo,"2027-06-10");
 assert.equal(group.kind,"swim");
 assert.equal(group.week.filter(day=>day!==null).length,1);
 assert.deepEqual(hoursFor(s,group,"2027-01-07"),[]);
 for(const d of ["2027-01-08","2027-01-09","2027-01-15","2027-03-10","2027-06-16"])assert.equal(hoursFor(s,group,d),null);
 assert.deepEqual(hoursFor(s,group,"2027-01-13"),[{start:1080,end:1260,restricted:true,note:"Motionssim och aromabastu för simkunniga (200 m, varav 50 m på rygg)."}]);
 assert.deepEqual(hoursFor(s,group,"2027-03-31"),[]);
 assert.match(s.visit.notes.join(" "),/Övriga klockslag.*inte bekräftade/);
 assert.equal(run("2027-01-08").closure,undefined);
 assert.ok(!run("2027-06-11").hours.length);
});
test("date identity and exact adjacent spring session and school calendar required",()=>{
 const wrongDay=run("2027-01-01",page.replace("Fredag 8 januari","Torsdag 8 januari"));
 assert.equal(wrongDay.closure.to,"2027-01-10");
 assert.equal(wrongDay.hours.length,0);
 for(const altered of [
   page.replace("Onsdagar 18.00–21.00</h3>","Fredagar 18.00–21.00</h3>"),
   page.replace("200 meter, varav 50","100 meter, varav 50"),
   page.replace("Vårterminen 2027","Vårterminen 2026"),
 ]) assert.equal(run("2027-01-01",altered).hours.length,0);
 const wrongSchool=run("2027-01-01",page,school.replace(venue.hoursCalendarUrl,"https://wrong.example/"));
 assert.equal(wrongSchool.closure.to,"2027-01-07");
 assert.equal(wrongSchool.hours.length,0);
 const wrongHoliday=run("2027-01-01",page,school.replace("vecka 13, tisdag","vecka 12, tisdag"));
 assert.equal(wrongHoliday.closure.to,"2027-01-07");
 assert.equal(wrongHoliday.hours.length,0);
});

test("registered refresh forwards the exact school page and does not restore stale hours",async()=>{
 const prior=parseRegistered(venue,page.replace("Vårterminen 2027","Vårterminen 2026"),undefined,"2027-01-01","2027-01-01T08:00Z",undefined,undefined,school);
 const allowed=new Map([[venue.url,page],[venue.hoursCalendarUrl,school]]);
 const result=await importRegistered(async url=>{
   if(!allowed.has(url))throw Error("Other source omitted from targeted test");
   return allowed.get(url);
 },async(_,action)=>{try{return await action();}catch{/* other sources out of scope */}},
 {facilities:[prior]},"2027-01-01T09:00Z","2027-01-01");
 const s=result.find(f=>f.id===venue.id).sections[0];
 assert.equal(s.closure.to,"2027-01-07");
 assert.equal(s.hours.length,1);
 assert.equal(hoursFor(s,s.hours[0],"2027-01-08"),null);
 assert.equal(hoursFor(s,s.hours[0],"2027-01-13")[0].start,1080);
 assert.ok(s.visit.links.some(x=>x.url===venue.hoursCalendarUrl));
});
