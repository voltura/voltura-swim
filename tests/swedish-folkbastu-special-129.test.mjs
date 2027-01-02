import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {isRegisteredBooking127,parseRegisteredBooking127} from "../scripts/swedish-registered-booking-admission-127.mjs";
const all=JSON.parse(fs.readFileSync(new URL("../data/admission-sources.json",import.meta.url)));
const url="https://folkbastu.se/se/specialpass-1";
const html=`<html><head><title>Specialpass | Folkbastu</title><link rel="canonical" href="${url}"></head><body><h1>Specialpass</h1><p>Barnvagnsbastu Datum: Varje Tisdag 13:00-14:45 i Castor och Pollux, Skanstull Varje Torsdag 13:00-14:45 i Eldhästen, Söder Mälarstrand Pris: 154 kr Beskrivning: Detta bastupass är för er med barn i barnvagn. Barnen sover i sin barnvagn på terrassen.</p></body></html>`;
for(const [id,day] of [["folkbastu-castor-pollux","Tisdag"],["folkbastu-eldhasten","Torsdag"]])test(id+" exact private/shared stroller sauna special price scope",()=>{
 const r=all[id].find(r=>r.url===url);
 assert.ok(isRegisteredBooking127(id,id,r));assert.equal(isRegisteredBooking127("other",id,r),false);
 const result=parseRegisteredBooking127(html,r);
 assert.deepEqual(result.prices,["Barnvagnsbastu: 154 kr"]);assert.ok(result.terms[0].startsWith(day));assert.match(result.terms[0],/inte babysim/);
 assert.throws(()=>parseRegisteredBooking127(html.replace("154 kr","200 kr"),r));
 assert.throws(()=>parseRegisteredBooking127(html.replace(day==="Tisdag"?"Varje Tisdag 13:00-14:45 i Castor och Pollux, Skanstull":"Varje Torsdag 13:00-14:45 i Eldhästen, Söder Mälarstrand","Changed"),r));
 assert.throws(()=>parseRegisteredBooking127(html,{...r,venue:"other"}));
});
