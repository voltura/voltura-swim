import test from "node:test";
import assert from "node:assert/strict";
import {pepparrotsRehabSchedule,pepparrotsRehabUrl} from "../scripts/pepparrotsbadet-rehab-se.mjs";
const today="2026-12-13", at="2026-12-13T06:55:00Z";
const row=(date,from,to,subtype,where="Pepparrotsbadet / Rehabbassäng")=>
  '<li><article><div><p><time datetime="'+date+'">'+date+'</time> Kl. <time datetime="'+from+'">'+from+
  '</time> - Kl. <time datetime="'+to+'">'+to+'</time></p></div><div><h3>Allmänhetens simning</h3>'+
  '<p class="activity">'+subtype+'</p></div><div><p>'+where+'</p></div></article></li>';
const markup=cards=>'<main><h1>Rehabbassängen</h1><h2>Öppettider för allmänheten</h2><ul>'+cards+'</ul></main>';
const open=row(today,"08:00","10:30","Allmänhetens tider");
const baby=row(today,"11:00","12:00","Babysim (0-3 år)");
const women=row(today,"16:30","18:00","Kvinnosim (endast kvinnor)");
const wrong=row(today,"10:30","12:00","Allmänhetens tider","Pepparrotsbadet / Undervisningsbassäng");
test("Pepparrotsbadet public rehab schedule excludes named age/gender uses and other basins",()=>{
 const schedule=pepparrotsRehabSchedule(markup(open+baby+women+wrong),undefined,today,at);
 assert.deepEqual(schedule.windows,[{date:today,start:480,end:630,publicLanes:null,activities:["Allmänhetens tider"]}]);
 const prior={schedules:[schedule]};
 const cover=pepparrotsRehabSchedule(markup(baby+women),prior,today,at);
 assert.equal(cover.url,pepparrotsRehabUrl);
 assert(!cover.windows);
 assert.equal(pepparrotsRehabSchedule(undefined,prior,today,"2026-12-13T07:25:00Z"),schedule);
 assert.equal(pepparrotsRehabSchedule(markup(open.replace('datetime="08:00"','datetime="07:00"')),prior,today,at),schedule);
 assert.equal(pepparrotsRehabSchedule(undefined,prior,"2026-12-14",at),undefined);
});
