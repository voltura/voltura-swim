import assert from "node:assert/strict";
import test from "node:test";
import {danishArndalBrolokkeGrenaaProgramme as programme,arndalHoursDigest} from "../scripts/danish-arndal-brolokke-grenaa-hours.mjs";
import {grenaaProgrammeFingerprint} from "../scripts/danish-grenaa-source.mjs";
import {hoursFor} from "../src/availability.ts";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";

test("Arndal's 2027 winter SPA timetable excludes earlier fitness opening",()=>{
  const p=programme("dk-arndal-spa",{url:"https://arndalspa.dk/spa/",checkedAt:"2026-12-31T11:36:08.886Z"});
  assert.equal(p.hours[0].facilityOnly,true);assert.equal(p.hours[0].week[0][0].start,450);
  assert.equal(p.hours[0].week[4][0].end,1200);assert.equal(p.exceptions[0].intervals[0].end,840);
  assert.deepEqual(p.exceptions[1].intervals,[]);
  const html='<div class="col"><p>Åbningstider </p><p class="wp-block-paragraph"><strong>Fra 1. januar 2027</strong>Vintertider til og med 30. april</p></div>';
  assert.match(arndalHoursDigest(html),/^[a-f\d]{64}$/);
  assert.throws(()=>arndalHoursDigest(html.replace('class="col"','class="col" hidden')));
});
test("Broløkke does not turn conflicting Friday/Saturday closing times into facts",()=>{
  const p=programme("dk-brolokke",{url:"https://brolokke.dk/ophold/dagsspa/",checkedAt:"2026-12-31T11:35:56.646Z"});
  const g=p.hours[0];assert.deepEqual(g.week[0],[]);assert.equal(g.week[1][0].start,900);
  assert.equal(g.week[4],null);assert.equal(g.week[5],null);assert.equal(g.week[6][0].end,780);
  assert.equal(p.exceptions[0].unconfirmed,true);assert.equal(g.facilityOnly,true);
});
test("Grenaa seasonal public and warm pool programmes, holiday closure and separately scoped tariff",()=>{
  const src={url:"https://www.grenaaic.dk/",checkedAt:"2026-12-31T11:37:45.574Z"},p=programme("dk-grenaa-svoemmehal",src);
  assert.equal(p.hours[0].validFrom,"2027-01-04");assert.equal(p.hours[0].week[1][0].start,480);
  assert.equal(p.hours[1].week[1][0].start,900);assert.deepEqual(p.exceptions[0].intervals,[]);
  assert.equal(p.exceptions[1].label,"Svømmehal");assert.equal(p.exceptions[1].intervals[0].start,600);
  assert.equal(p.hours[1].poolKind,"leisure");
  assert.deepEqual(hoursFor({...p,holidays:[]},p.hours[2],"2027-01-02","dk"),[{start:600,end:960}]);
  assert.equal(hoursFor({...p,holidays:[]},p.hours[3],"2027-01-02","dk"),null);
  assert.equal(p.exceptions[2].label,"Varmtvandsbassin");assert.equal(p.exceptions[2].unconfirmed,true);
  const section={id:"dk-grenaa-svoemmehal"},rule=nordicTicketReviews.get(section.id)[0];
  assert.equal(recordNordicTicket(section,rule,src,true),true);
  assert.deepEqual(section.admission[0].prices,["Svømmehal 55 kr.","Badstue 95 kr."]);
  const old={id:section.id,admission:[{checkedAt:src.checkedAt,url:src.url,title:"Independent",prices:["Voksen 100 kr."],terms:[]}]};
  assert.equal(recordNordicTicket(old,rule,src,true),false);
  const row=t=>'<div class="row">'+t+'</div>',anchor='<a id="aabningstider-i-svoemmehallen"></a>';
  const html='<h1>Djurslands Bank GRENAA ARENA</h1>'+[
    anchor+'Åbningstider i svømmehal',"Gælder fra 10/08/26-25/06/27","Svømmehal & Badstue",
    anchor+"Juleferien","Dato","PrislisteSVØMMEHAL 55 kr."
  ].map(row).join("");
  assert.match(grenaaProgrammeFingerprint(html).digest,/^[a-f\d]{64}$/);
  assert.throws(()=>grenaaProgrammeFingerprint(html.replace("Juleferien","Andet")));
  assert.throws(()=>grenaaProgrammeFingerprint(html.replace('class="row"','class="row" hidden')));
  assert.notEqual(grenaaProgrammeFingerprint(html.replace("55 kr.","56 kr.")).digest,grenaaProgrammeFingerprint(html).digest);
});
