import assert from "node:assert/strict";
import test from "node:test";
import registry from "../data/registered-venues.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import admission from "../data/admission-sources.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
import {gallery,facilityThumbnails} from "../src/photos.ts";

const id="strand-hotel-visby-relax";
const venue=registry.find(v=>v.id===id);
const stamp="2026-12-14T02:19:00Z";
const body=`<link rel="canonical" href="${venue.url}"><main><h1>Välkommen till relaxen</h1>
<p>Du som inte övernattar på hotellet är lika välkommen till vår relaxavdelning och betalar då 195:- (handduk ingår).</p>
<p>Öppettider relaxen: 09:00-21:00 alla dagar i veckan.<br>Öppettider minigym: 06:00-21:00 alla dagar i veckan.</p></main>`;
const parse=(html)=>parseRegistered(venue,html,html,"2026-12-14",stamp);

test("Strand Hotel uses the nonresident relax clock, not the separate gym clock",()=>{
 const f=parse(body), sec=f.sections[0];
 assert.deepEqual(sec.hours[0].week,Array.from({length:7},()=>[{start:540,end:1260}]));
 assert.equal(sec.reservationOnly,undefined);
 assert.notEqual(sec.amenities.gym?.available,true);
 assert.throws(()=>parse(body.replace("Du som inte övernattar","Du som övernattar")));
 assert.throws(()=>parse(body.replace(venue.url,"https://www.strandhotel.se/kontakt/")));
});

test("Strand Hotel verifies the nonresident fee and selects the credited exact facade",async()=>{
 const f=parse(body);
 await refreshAdmission([f],admission,new Map(),async u=>{
   assert.equal(u,venue.url);return body;
 },async(_,read)=>read(),stamp,"2026-12-14");
 assert.equal(f.sections[0].admission.length,1);
 assert.ok(f.sections[0].admission[0].prices[0].includes("195:- (handduk ingår)"));
 assert.equal(applyReviewedPhotos([f],{[id]:photos[id]}),1);
 const [p]=gallery(f);
 assert.equal(p.credit,"Bengt A Lundberg / Riksantikvarieämbetet");
 assert.equal(p.license.name,"CC BY 2.5");
 assert.deepEqual(facilityThumbnails([f]).get(id),p);
});
