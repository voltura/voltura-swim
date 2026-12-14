import {load} from "cheerio";
import assert from "node:assert/strict";
import test from "node:test";
import {parseSkutbergetSauna,skutbergetHours as url} from "../scripts/skutberget-sauna-hours.mjs";
const html=`<head><link rel="canonical" href="${url}"><meta property="article:modified_time" content="2026-12-08T15:17:01Z"></head>
<div class="page-content"><h1>Motionscentralens öppettider</h1><p>EXTRAÖPPET 9/12: 9-21</p>
<p>Måndagar, onsdagar, fredagar: 9-17</p><p>Tisdagar, torsdagar: 9-20</p><p>Lördagar, söndagar: 10-16</p>
<p>Bastun har öppet samma tider som motionscentralen men bastuaggregaten stängs av 30 minuter innan stängning. Caféet stänger 30 minuter innan stängning.</p>
<h2>Avvikande öppettider:</h2><p>Julafton: STÄNGT<br>Juldagen: STÄNGT<br>Annandagen: 10- 16<br>Nyårsafton: 9-16<br>Nyårsdagen: STÄNGT<br>Trettondagsafton: 9-20<br>Trettondagen: 10-16</p></div>`;
const run=(text,day="2026-12-13",prior)=>parseSkutbergetSauna(load(text),{}, {url},day,undefined,prior);
test("Skutberget confirms sauna access and holiday exceptions without clipping hours at the heater cutoff",()=>{
 const value=run(html);
 assert.equal(value.hours[0].label,"Bastu");assert.equal(value.hours[0].facilityOnly,true);
 assert.deepEqual(value.hours[0].week.map(w=>[w[0].start,w[0].end]),[[540,1020],[540,1200],[540,1020],[540,1200],[540,1020],[600,960],[600,960]]);
 assert.deepEqual(value.exceptions.map(e=>[e.from,...e.intervals.map(h=>[h.start,h.end])]),[
   ["2026-12-24"],["2026-12-25"],["2026-12-26",[600,960]],["2026-12-31",[540,960]],
   ["2027-01-01"],["2027-01-05",[540,1200]],["2027-01-06",[600,960]] ]);
 assert(!run(html,"2027-01-07").exceptions.length);
});
test("Skutberget requires the entire holiday block and the reviewed edition rather than annual repetition",()=>{
 const stale=html.replace("2026-12-08","2025-12-08");
 const incomplete=html.replace("Trettondagen: 10-16","Trettondagen: se webbplats");
 assert(!run(stale).exceptions.length);
 assert(!run(incomplete).exceptions.length);
 const old=run(html);
 assert.deepEqual(run(incomplete,"2026-12-13",{...old,sources:{hours:{url}}}).exceptions,old.exceptions);
 assert.throws(()=>run(html.replace("Bastun har öppet","Motionsbanan har öppet")),/sauna-specific/);
});
