import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

registerHooks({resolve(s,c,n){try{return n(s,c);}catch(e){if(s.startsWith(".")&&!/\.[a-z]+$/iu.test(s))return n(s+".ts",c);throw e;}}});
const {oresundSpaVisit,collectOresundSpaVisit}=await import("../scripts/oresund-spa-visit.mjs");
function fixture(spaUrl="/spa/sverige/landskrona/rooftop-spa/", duplicate=false) {
  const vars=[[]];
  const make=x=>vars.push(x)-1;
  const days = [
    ["Måndag - Torsdag","08:00 - 20:00"],["Fredag","08:00 - 22:00"],
    ["Lördag","09:00 - 22:00"],["Söndag","09:00 - 18:00"],
  ];
  const row=([a,b])=>make({heading:make(a),value:make(b)});
  const spa=make({facilityCode:make("FC13"),heading:make("Spa"),openingHoursRows:make(days.map(row))});
  const gym=make({facilityCode:make("FC12"),heading:make("Gym"),openingHoursRows:make([row(["Måndag - Söndag","05:00 - 00:00"])])});
  const affiliate=make({name:make("Rooftop Spa"),url:make(spaUrl)});
  const panel=make({facilities:make([gym,spa]),spas:make([affiliate])});
  vars[0]=duplicate?[panel,panel]:[panel];
  return `<link rel="canonical" href="https://www.strawberry.se/hotell/sverige/landskrona/quality-hotel-oresund/">`
    + `<h1>Quality Hotel™ Öresund</h1><script id="js-islands-props" type="application/json">${JSON.stringify(vars)}</script>`;
}

test("Öresund reads the exact rooftop spa panel, not the gym or another hotel",()=>{
  const note=oresundSpaVisit(fixture());
  assert.match(note,/mån–tors 08[.]00–20[.]00, fre 08[.]00–22[.]00, lör 09[.]00–22[.]00, sön 09[.]00–18[.]00/u);
  assert.match(note,/Kontakta hotellet för aktuella tider och dagspa/u);
  assert.throws(()=>oresundSpaVisit(fixture("/gym/")),/spa hours/u);
  assert.throws(()=>oresundSpaVisit(fixture(undefined,true)),/spa hours/u);
  assert.throws(()=>oresundSpaVisit(fixture().replace("Quality Hotel™ Öresund","Quality Hotel Other")),/hotel data/u);
});

test("Öresund preserves its scoped venue-hours note on outage without inventing public hours",async()=>{
  const section={id:"quality-hotel-oresund-rooftop-spa",hours:[],reservationOnly:true};
  const safe=async (_url,run)=>{try{return await run();}catch{return undefined;}};
  const before=structuredClone(section);
  await collectOresundSpaVisit(section,undefined,async()=>fixture(),safe);
  assert.deepEqual(section.hours,[]);
  assert.equal(section.reservationOnly,true);
  await collectOresundSpaVisit(before,section,async()=>{throw Error("offline");},safe);
  assert.deepEqual(before,section);
});
