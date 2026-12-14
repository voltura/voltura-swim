import { applyJornLucia,jornLuciaListed,jornEventIndex,jornLuciaPoster } from "../scripts/jorn-lucia-event.mjs";
import {hoursFor} from "../src/availability.ts";
import test from "node:test";
import assert from "node:assert/strict";
const event='<link rel="canonical" href="'+jornEventIndex+'"><main class="entry-content"><p><strong>söndag 13 december</strong><br><strong>kl. 13:00 – 15:00</strong></p><div class="wp-block-image"><figure><a href="'+jornLuciaPoster+'"><img class="wp-image-14357"></a></figure></div></main>';
const make=()=>({hours:[{label:"Allmäntbad",kind:"swim",week:Array(7).fill([])}],exceptions:[],notices:[]});
test("Jörn dated poster invitation adds public water until 14:30, not the event's 15:00 departure",()=>{
  assert.equal(jornLuciaListed(event),true);assert.equal(jornLuciaListed(event.replace("söndag 13","måndag 14")),false);
  const known=make();applyJornLucia(known,undefined,"2026-12-13",true);
  assert.deepEqual(hoursFor(known,known.hours[0],"2026-12-13"),[{start:780,end:870}]);
  applyJornLucia(known,known,"2026-12-13",true);assert.equal(known.notices.length,1);
  const outage=make();applyJornLucia(outage,known,"2026-12-13",undefined);
  assert.deepEqual(outage.exceptions,known.exceptions);
  const changed=make();applyJornLucia(changed,known,"2026-12-13",false);assert.equal(changed.exceptions.length,0);
  const ended=make();applyJornLucia(ended,known,"2026-12-14",undefined);assert.equal(ended.notices.length,0);
});
