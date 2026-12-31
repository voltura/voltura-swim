import test from "node:test";
import assert from "node:assert/strict";
import {laineSelectableDates,parseLainePublicDays,lainePublicPool} from "../scripts/fi-lainesauna-public-dates.mjs";
const source={url:"https://www.lainesauna.fi/yleinen-sauna/",checkedAt:"2026-12-31T17:00:00Z"};
const months=[{month:"2026-12-01",rows:[[31,0]]},{month:"2027-01-01",rows:[[1,0],[2,0],[4,0],[5,1],[8,1],[9,1]]}];
const hours=end=>{
 const starttimes=Array.from({length:end-17},(_,i)=>(17+i)+".00");
 return {starttimes,endtimes:Object.fromEntries(starttimes.map(t=>[t,[(Number(t.slice(0,2))+1)+".00"]])),tuples:[[0,1020,0],[1020,end*60,1],[end*60,1440,0]]};
};
const days=[{date:"2027-01-05",data:hours(21)},{date:"2027-01-08",data:hours(22)},{date:"2027-01-09",data:hours(22)}];
test("Only selectable public ticket dates confer exact facility clocks; disabled dates stay unknown",()=>{
 assert.deepEqual(laineSelectableDates(months,source),days.map(d=>d.date));
 const groups=parseLainePublicDays(months,days,source);
 assert.equal(groups.length,10);
 assert.ok(groups.every(g=>g.facilityOnly));
 assert.equal(groups.filter(g=>g.week.some(d=>d?.length)).length,3);
 assert.ok(groups.find(g=>g.validFrom==="2027-01-02").week.every(d=>d===null));
 assert.deepEqual(groups.find(g=>g.validFrom==="2027-01-05").week.flat().filter(Boolean),[{start:1020,end:1260}]);
 assert.throws(()=>parseLainePublicDays(months,[...days,{date:"2027-01-02",data:hours(22)}],source),/Incomplete/);
 const broken=structuredClone(days);broken[0].data.endtimes["17.00"]=["19.00"];
 assert.throws(()=>parseLainePublicDays(months,broken,source),/hourly ticket changed/);
});
test("Explicit public walk-in product removes only reservation requirement and upgrades old exact link",()=>{
 const section={reservationOnly:true,booking:[{title:"Varaa saunavuoro",url:"https://visitoulu.fi/saunat-ja-saunalautat-oulussa/"}]};
 lainePublicPool().applyDetails({},section);
 assert.equal(section.reservationOnly,false);
 assert.equal(section.booking[0].url,lainePublicPool().extraUrl);
});
