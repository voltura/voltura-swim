import test from "node:test";
import assert from "node:assert/strict";
import {refreshBorgholmJanuaryNotices} from "../scripts/registered.mjs";
const alert='<header class="wp-block-template-part"><p class="has-text-align-center">Barnpoolen avstängd 2/1 samt 3/1 pga fekalieolycka</p><p class="has-text-align-center">Vecka 1 har motionssimmet även öppet 06-11 på vardagar.<br>Juluppehåll vattenaktiviteter: vecka 52-1. Start 11 januari 2027</p></header><main><h1>Öppettider</h1></main>';
const base={id:"borgholms-badhus",notices:[{text:"Bubbelpoolen är ur funktion",url:"https://borgholmsbadhus.se/driftstatus/",ongoing:true}],hours:[{label:"Motionssim",week:[]}],exceptions:[{from:"2027-01-01",to:"2027-01-01",intervals:[]}],amenities:{hotTub:{available:false}}};
test("date-specific Borgholm header alerts do not close other basins or alter ordinary hours",()=>{
 const x=structuredClone(base);
 refreshBorgholmJanuaryNotices(x,base,alert,"2027-01-01");
 assert.equal(x.notices.length,3);
 assert.deepEqual(x.notices[0],base.notices[0]);
 assert.deepEqual(x.notices.slice(1).map(n=>[n.from,n.to]),[["2027-01-02","2027-01-03"],["2027-01-04","2027-01-08"]]);
 assert.match(x.notices[1].text,/inte hela badhuset/);
 assert.match(x.notices[2].text,/Kontrollera helgdagar/);
 assert.deepEqual({...x,notices:base.notices},base);
 const retained=structuredClone(base);
 refreshBorgholmJanuaryNotices(retained,x,undefined,"2027-01-04");
 assert.equal(retained.notices.length,2);
 assert.equal(retained.notices[1].from,"2027-01-04");
 refreshBorgholmJanuaryNotices(retained,x,alert,"2027-01-09");
 assert.deepEqual(retained.notices,base.notices);
});
test("year and venue scope reject unrelated and hidden-body notices; current cancellation is respected",()=>{
 for(const page of [alert.replace("2027","2026"),alert.replace("header class","div class").replace("</header>","</div>"),alert.replace("<h1>Öppettider</h1>","<h1>Other</h1>")]){
  const x=structuredClone(base);refreshBorgholmJanuaryNotices(x,base,page,"2027-01-01");assert.deepEqual(x.notices,base.notices);
 }
 const y={...structuredClone(base),id:"other"};refreshBorgholmJanuaryNotices(y,base,alert,"2027-01-01");assert.deepEqual(y.notices,base.notices);
 const x=structuredClone(base);refreshBorgholmJanuaryNotices(x,base,alert,"2027-01-01");
 const removed=alert.replace("Barnpoolen avstängd 2/1 samt 3/1 pga fekalieolycka","Barnpoolen åter öppen");
 refreshBorgholmJanuaryNotices(x,x,removed,"2027-01-02");assert.equal(x.notices.length,2);assert(!x.notices.some(n=>n.from==="2027-01-02"));
});
