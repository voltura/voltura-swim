import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";
const venue=venues.find(v=>v.id==="vattenpalatset-monsteras");
const headings=["Motionssim","Äventyrsbad","Receptionens öppettider"];
const weekdays=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const rows=Array.from({length:21},(_,i)=>{
 const d=new Date(Date.UTC(2026,11,21+i)),name=weekdays[i%7],date=d.getUTCDate()+"/"+(d.getUTCMonth()+1);
 const times=[3,4,10,11].includes(i)?"STÄNGT STÄNGT": i===18?" ".repeat(65)+"09:00-20:30":
 i%7===1?"06:30-08:30, 19:00-20:30 09:00-19:00":"19:00-20:30 09:00-19:00";
 return name+" "+date+" "+times;
});
const html="<h1>Badets öppettider och priser</h1><h3>Anpassade öppettider v.52-v.1</h3>"+
 "<p>Mer äventyrsbad under jul och Nyår 2026/2027</p><p>Motionssim Äventyrsbad</p><p>"+rows.join("<br>")+"</p>"+
 "<h3>Ordinarie Öppettider</h3><p>gäller från och med måndag 11 januari.</p>"+
 headings.map(h=>"<h4>"+h+"</h4><ul>"+weekdays.map(d=>"<li>"+d+" kl. 12:00-16:00</li>").join("")+"</ul>").join("");
const parse=(source=html,date="2026-12-31")=>parseRegistered(venue,source,source,date,date+"T12:00:00Z").sections[0];
test("Mönsterås exact Christmas timetable supersedes future ordinary weekly hours",()=>{
 const s=parse();assert.equal(s.exceptions.length,63);
 for(const g of s.hours)for(const d of ["2026-12-31","2027-01-01"])assert.deepEqual(hoursFor(s,g,d),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04"),[{start:1140,end:1230}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-04"),[{start:540,end:1140}]);
 assert.equal(hoursFor(s,s.hours[2],"2027-01-04"),null);
 assert.equal(hoursFor(s,s.hours[0],"2027-01-08"),null);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-08"),[{start:540,end:1230}]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-11"),[{start:720,end:960}]);
 assert.equal(hoursFor(parse(html.replace(/ {65}/u," ")),s.hours[1],"2027-01-08"),null);
 assert.throws(()=>parse(html.replace("Nyår 2026/2027","Nyår 2025/2026")),/Unrecognized Mönsterås/);
 assert.equal(parse(html,"2027-01-11").exceptions.length,0);
});
