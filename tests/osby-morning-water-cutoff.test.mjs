import test from "node:test";
import assert from "node:assert/strict";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const plans=[["osby-simhall","onsdagar","Onsdag",2],["lonsboda-simhall","tisdagar","Tisdag",1]];
for(const [id,dayLabel,day,index] of plans){
  const venue=venues.find(v=>v.id===id);
  const primary="<main><div class='sv-tab-pane'><p>Detta är våra ordinarie öppettider</p><p>Kassan/insläpp stänger 1 timme före stängning</p>"+
    "<p>Måndag</p><p>18.00-20.00 Motionssim</p><p>"+day+"</p><p>06.00-09.00 Morgonsim</p>"+
    "<p>Fredag</p><p>06.00-09.00 Morgonsim</p></div></main>";
  const secondary='<link rel="canonical" href="'+venue.hoursCalendarUrl+'"><main><h1>Aktiviteter i '+venue.name+
    '</h1><h2>Morgonsim</h2><p>På '+dayLabel+' och fredagar mellan 06.00-09.00 (bassängen stänger 08.30) erbjuder vi motionssimning.</p></main>';
  const parse=html=>parseRegistered(venue,primary,primary,"2026-12-13","2026-12-13T10:01:00Z",undefined,undefined,html).sections[0];
  test(venue.name+" keeps the 08:00 gate separate from the 08:30 water cutoff",()=>{
    const s=parse(secondary);
    assert.deepEqual(s.hours[1].week[index],[{start:360,end:510}]);
    assert.deepEqual(s.hours[1].week[0],[{start:1080,end:1200}]);
    assert.deepEqual(s.hours[2].week[index],[{start:360,end:480}]);
    assert.throws(()=>parse(undefined),/Missing .* morning swim/);
    assert.throws(()=>parse(secondary.replace(venue.name,"Other pool")),/Unrecognized Osby morning/);
  });
}
