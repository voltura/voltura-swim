import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import {importRegistered, parseRegistered} from "../scripts/registered.mjs";

const venue=venues.find(x=>x.id==="kristinedals-simhall");
const day="2026-12-20", before=day+"T09:00:00Z", after=day+"T14:00:00Z";
const holiday='<h3>JUL OCH NYÅR</h3><h6>Reception</h6><p>23 december: 6–19</p>'
  + '<h6>Simhall</h6><p>23 december: 6–18.30</p><p>Julafton: Stängt</p><p>Trettondedag jul: 9–15.30</p>'
  + '<h6>Padel</h6><p>23 december: 6–19.30</p>';
const pool='<h3>Ordinarie öppettider</h3><h6>Gym</h6><p>Alla dagar: 5–22</p><h6>Reception</h6><p>Söndag: 10–19</p>'
  + '<h6>Simhall</h6><p>Måndag till torsdag: 6–20.30</p><p>Fredag: 6–18.30</p><p>Lördag: 9–15.30</p><p>Söndag: 10–18.30</p>';
const html='<div class="theme"><h1>Öppettider</h1><div class="quart-article-text__inner"><ul>'
  + '<li><em>Sista insläpp till badets omklädningsrum är 30 min före simhallens stängning.</em></li></ul></div>'
  + '<div class="quart-article-text__inner">'+holiday+'</div><div class="quart-article-text__inner">'+pool+'</div></div>';
const parse=(raw, stamp, prior)=>parseRegistered(venue,raw,raw,day,stamp,undefined,prior);
const row=(section, date, label)=>section.exceptions.find(x=>x.from===date&&x.label===label)?.intervals;

test("Kristinedal scopes current opening and the 30-minute admission cutoff to the pool",()=>{
  const [s]=parse(html,before).sections;
  assert.deepEqual(s.hours.map(x=>x.week[6]),[[{start:600,end:1110}],[{start:600,end:1080}]]);
  assert.deepEqual(row(s,"2026-12-23","Simhall"),[{start:360,end:1110}]);
  assert.deepEqual(row(s,"2026-12-23","Insläpp"),[{start:360,end:1080}]);
  assert.deepEqual(row(s,"2026-12-24","Simhall"),[]);
  assert.deepEqual(row(s,"2027-01-06","Insläpp"),[{start:540,end:900}]);
  assert.throws(()=>parse(html.replace(/<li><em>Sista.*?<[/]li>/u,""),after,s),/Missing Kristinedal last admission/u);
  assert.throws(()=>parse(html.replace("<p>Söndag: 10–18.30</p>",""),after,s),/Incomplete/u);
});

test("Kristinedal preserves exact last-good hours and stamps after partial or failed fetches",async()=>{
  const prior=parse(html,before);
  const scope=async(label,run)=>{
    if (label!==venue.name) return;
    try{return await run();}catch{return undefined;}
  };
  const broken=html.replace("<p>Julafton: Stängt</p>","");
  assert.throws(()=>parse(broken,after,prior.sections[0]),/Missing previously verified/u);
  for (const fetchOfficial of [async()=>broken, async()=>{throw new Error("HTTP 503");}]) {
    const next=(await importRegistered(fetchOfficial,scope,{facilities:[prior]},after,day)).find(x=>x.id===venue.id).sections[0];
    assert.deepEqual(next.hours,prior.sections[0].hours);
    assert.deepEqual(next.exceptions,prior.sections[0].exceptions);
    assert.deepEqual(next.sources.hours,prior.sections[0].sources.hours);
  }
});
