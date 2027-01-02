
import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {isRegisteredBooking127,parseRegisteredBooking127} from "../scripts/swedish-registered-booking-admission-127.mjs";
test("Exact shared operator range includes named Eld wagon independently of stroller special",()=>{
 const id="folkbastu-eldhasten",rule=rules[id].find(r=>r.url==="https://folkbastu.se/");
 const html='<html><head><title>Folkbastu</title></head><body><h2>Castor &amp; Pollux i Skanstull</h2><h2>Eldhästen på Söder Mälarstrand</h2><p>Eldhästen står på Söder Mälarstrand 250</p><p>154-224 kronor för bokning av en plats på ett gemensamt bastupass och 1540-2240 kronor för bokning av en hel bastu.</p></body></html>';
 assert.ok(isRegisteredBooking127(id,id,rule));assert.ok(!isRegisteredBooking127("other",id,rule));
 assert.deepEqual(parseRegisteredBooking127(html,rule).prices,["Plats på gemensamt bastupass: 154–224 kr","Hel bastu: 1 540–2 240 kr"]);
 assert.throws(()=>parseRegisteredBooking127(html.replace("Eldhästen står på Söder Mälarstrand 250","Other address"),rule));
 assert.throws(()=>parseRegisteredBooking127(html.replace("154-224","150-200"),rule));
 assert.throws(()=>parseRegisteredBooking127(html,{...rule,venue:"other"}));
 assert.equal(rules[id].length,2);assert.ok(rules[id].some(r=>r.url.endsWith("specialpass-1")));
});
