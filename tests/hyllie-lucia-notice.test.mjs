import { parseRegistered } from "../scripts/registered.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(x=>x.id==="hylliebadet");
const ordinary="<main><h2>Ordinarie öppettider</h2><p>Måndag–söndag 09:00–18:00</p><p>60 minuter innan stängning: insläpp. </p>"+
    "<p>30 minuter innan stängning: bassänger. </p><h2>Avvikande öppettider</h2></main>";
const event='<main><h1>Luciafirande på Hylliebadet</h1><time datetime="2026-12-13">13 december</time>'+
    '<p>Bassängerna Simmet och Vågen stänger kl. 15.30 inför luciafirandet.</p></main>';
test("Only Simmet and Vågen have a same-day Lucia notice at Hylliebadet, without shortening the whole hall",()=>{
    const parse=(today,e,prior)=>parseRegistered(venue,ordinary,ordinary,today,today+"T08:00:00Z",undefined,prior,e).sections[0];
    const today="2026-12-13", known=parse(today,event), baseline=parse(today,undefined);
    assert.deepEqual(known.hours,baseline.hours);
    assert.deepEqual(known.exceptions,baseline.exceptions);
    assert.deepEqual(known.notices,[{from:today,to:today,url:venue.hoursCalendarUrl,text:"Simmet och Vågen stänger 15.30 inför luciafirandet."}]);
    assert.deepEqual(parse(today,undefined,known).notices,known.notices);
    assert.equal(parse(today,event.replace("2026-12-13","2025-12-13")).notices.length,0);
    assert.equal(parse("2026-12-14",event,known).notices.length,0);
});
