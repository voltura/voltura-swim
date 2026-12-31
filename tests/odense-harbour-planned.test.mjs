import test from "node:test";
import assert from "node:assert/strict";
import dk from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {parseOdensePool} from "../scripts/odense-pool.mjs";
import {availability,hoursFor} from "../src/availability.ts";

test("Odense Havnebad scheduled public calendar does not claim current outdoor operation",()=>{
  const f=structuredClone(dk.facilities.find(x=>x.id==="dk-odense-havnebad")),s=f.sections[0];
  const now=new Date("2026-12-31T13:30:00Z");
  assert.ok(nordicRoute("dk",f,now,false).odense);
  assert.ok(!nordicRoute("dk",f,new Date("2026-12-31T13:20:36.757Z"),false)?.odense);
  const altered=structuredClone(f);altered.sections[0].outdoorStatusRequired=false;
  assert.ok(!nordicRoute("dk",altered,now,false)?.odense);
  const days=["mandag","tirsdag","onsdag","torsdag","fredag","lørdag","søndag"];
  const rows=["28/12","29/12","30/12","31/12","01/01","02/01","03/01"].map((date,i)=>'<li class="open-hours-day">'+days[i]+' ('+date+')<span class="pull-right">'+(i===4?"Lukket":"08:00 - 10:30")+'</span></li>').join("");
  const doc='<h1>Odense Havnebad</h1><p>Adresse: Gamle Havnekaj 3 (se kort)</p><div id="openinghour"><div id="week-carousel"><div class="carousel-inner"><div class="item active"><ul class="opening-hours">'+rows+'</ul></div></div></div></div>';
  const source={url:s.website,checkedAt:now.toISOString()};
  const [hours]=parseOdensePool(doc,source);
  assert.throws(()=>parseOdensePool(doc.replace("Gamle Havnekaj 3","Other road"),source),/Wrong Odense/u);
  s.hours=[hours];s.sources.hours=source;
  assert.equal(hours.facilityOnly,true);
  assert.deepEqual(hoursFor(s,hours,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(s,hours,"2027-01-02","dk"),[{start:480,end:630}]);
  assert.equal(availability(f,now,true,f.sections,{date:"2027-01-02",minute:540,localToday:"2026-12-31"}).kind,"unconfirmed");
  assert.equal(s.sources.status,undefined);
  assert.equal(s.sources.directory,undefined);
});
