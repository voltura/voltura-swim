import test from "node:test";
import assert from "node:assert/strict";
import {vestbadEvents,vestbadEventsFingerprint} from "../scripts/danish-vestbad-event-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const rows=[
 ["43737","Hverdags Wellness (kun online booking)","Man 4. jan 2027","18:00 - 20:00","DKK 175,00","Wellness: Wellnesslokale"],
 ["44848","Formiddags wellness (kun online booking)","Tir 5. jan 2027","10:00 - 12:00","DKK 149,00","Wellness: Wellnesslokale"],
 ["43738","Hverdags Wellness (kun online booking)","Ons 6. jan 2027","18:30 - 20:30","DKK 175,00","Wellness: Wellnesslokale"],
 ["44849","Formiddags wellness (kun online booking)","Tor 7. jan 2027","10:00 - 12:00","DKK 149,00","Wellness: Wellnesslokale"],
 ["43413","Vandgymnastik","Tir 5. jan 2027","06:45 - 07:30","DKK 85,00","Svømmehal: Morskabs - bassin"],
 ["43414","Vandgymnastik","Tor 7. jan 2027","06:45 - 07:30","DKK 85,00","Svømmehal: Morskabs - bassin"]
];
const doc=()=>'<title>Vestbad</title><table>'+rows.map(([id,name,date,time,price,place])=>
  '<tr id="item'+id+'" class="infinite-item"><td class="liste_wide min992"><span class="strong">'+name+
  '</span>'+date+time+'</td><td class="liste_wide min992 holdinfo">'+place+time+'2 ledige pladser<span class="strong">'+price+
  '</span></td><td><div class="holdinfo"><span class="strong">'+name+'</span>'+date+time+place+'2 ledige pladser<span class="strong">'+price+'</span></div></td></tr>').join("")+'</table>';
test("Vestbad booking projection pins each date, time, location and price but not seat counts",()=>{
 const p=vestbadEventsFingerprint(doc());
 assert.equal(p.digest,"786752de23f95b201288b6881a50c22f5ea32765d311b8d750450d781bf3d582");
 assert.equal(vestbadEventsFingerprint(doc().replaceAll("2 ledige pladser","5 ledige pladser")).digest,p.digest);
 assert.throws(()=>vestbadEventsFingerprint(doc().replace("DKK 175,00","DKK 200,00")));
 assert.throws(()=>vestbadEventsFingerprint(doc().replace("2 ledige pladser","Aflyst")));
 assert.throws(()=>vestbadEventsFingerprint(doc().replace("item43737","item43739")));
 assert.throws(()=>vestbadEventsFingerprint(doc().replace('class="infinite-item"','class="infinite-item" hidden')));
});
test("Vestbad's same public swim tariff includes outdoor only when open, not booked wellness",()=>{
 for(const id of ["dk-vestbad","dk-vestbad-friluftsbad"]){
   const r=nordicTicketReviews.get(id)[0],s={id};
   assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T11:49:00Z"},true),true);
   assert.ok(s.admission[0].terms[0].includes("når det er åbent"));
   assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T23:00:00Z"},true),false);
 }
 const id="dk-vestbad-wellness",r=nordicTicketReviews.get(id)[0],s={id};
 assert.equal(recordNordicTicket(s,r,{url:vestbadEvents,checkedAt:"2026-12-31T11:49:00Z"},true),true);
 assert.equal(s.admission[0].prices.length,4);
 assert.equal(recordNordicTicket(s,r,{url:vestbadEvents,checkedAt:"2027-01-07T09:00:00Z"},true),false);
});
