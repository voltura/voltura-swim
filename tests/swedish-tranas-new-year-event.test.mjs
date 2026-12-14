import test from "node:test";
import assert from "node:assert/strict";
import {collectTranasNewYearEvent,parseTranasNewYearEvent,tranasNewYearEvent} from "../scripts/tranas-new-year-event.mjs";

const html='<main><time class="date" datetime="2026-12-31T10:30:00+02:00">31 dec kl 10:30-11:30</time>'+
  '<article><h1 class="wp-block-post-title">Vattenträning på nyår</h1>'+
  '<p class="wp-block-paragraph">Insläppet öppnar kl. 10 och vattenträningen startar kl. 10.30.</p>'+
  '<p class="wp-block-paragraph">Ingen föranmälan krävs, det är bara att dyka upp.</p>'+
  '<p class="wp-block-paragraph">Ordinarie pris 82 kr eller 10-kort.</p></article></main>';
const today="2026-12-13";
const safe=async(u,f)=>{try{return await f()}catch{return undefined;}};
test("Tranås New Year's Eve exercise is a dated notice, never a normal swim or admission window",async()=>{
 const section={hours:[{label:"Motionssim"}],exceptions:[],notices:[]};
 const untouched=JSON.stringify(section.hours);
 const get=async(u,t,o)=>{assert.equal(u,tranasNewYearEvent);assert.equal(o.redirect,"error");return html;};
 await collectTranasNewYearEvent(section,undefined,today,get,safe);
 assert.deepEqual(section.notices,[parseTranasNewYearEvent(html)]);
 assert.equal(section.notices[0].from,"2026-12-31");
 assert.match(section.notices[0].text,/10\.30–11\.30.*82 kr/);
 assert.equal(JSON.stringify(section.hours),untouched);
 assert.deepEqual(section.exceptions,[]);
 const prior=structuredClone(section);
 const offline=async()=>{throw Error("HTTP 503");};
 await collectTranasNewYearEvent(section,prior,today,offline,safe);
 assert.deepEqual(section,prior);
 assert.equal(parseTranasNewYearEvent(html.replace("2026-12-31","2027-12-31")),null);
 assert.equal(parseTranasNewYearEvent(html.replace("82 kr","28 kr")),null);
 await collectTranasNewYearEvent(section,prior,"2027-01-01",get,safe);
 assert.deepEqual(section.notices,[]);
});

test("Tranås complete outage retains same-object fallback only through December 31", async () => {
 const notice = parseTranasNewYearEvent(html);
 const section = { hours: [{ label: "Motionssim" }], notices: [notice] };
 const offline = async () => { throw Error("HTTP 503"); };
 await collectTranasNewYearEvent(section, section, "2026-12-31", offline, safe);
 assert.deepEqual(section.notices, [notice]);
 assert.deepEqual(section.hours, [{ label: "Motionssim" }]);
 await collectTranasNewYearEvent(section, section, "2027-01-01", offline, safe);
 assert.deepEqual(section.notices, []);
 assert.deepEqual(section.hours, [{ label: "Motionssim" }]);
});
