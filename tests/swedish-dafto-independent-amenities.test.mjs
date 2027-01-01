import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
const id = "dafto-resort-poolomrade";
const url = "https://www.dafto.se/gora/wellness-spa";
const gym = "https://www.dafto.se/gora/semester-med-aktiviteter";
const earlier = "2027-01-01T01:38:00Z";
const stamp = "2027-01-01T02:08:00Z";
const page = (u, title, body) => '<title>' + title + '</title><link rel="canonical" href="' + u + '"><main>' + body + '</main>';
const wellnessPage = page(url,"Wellness & Spa","<h1>Wellness & Spa</h1><h2>Wellnessavdelning</h2><p>Wellnessavdelningen bokas i sin helhet, så att du och ditt sällskap får njuta av jacuzzi, bastu och loungeavdelning själva.</p><p>Du bokar wellnessavdelningen under 2 timmar.</p>");
const gymPage = page(gym,"Semester på Västkusten med barn | Aktiviteter | Daftö","<h1>Semester full av aktiviteter på Västkusten</h1><p>Vi har ett härligt utegym som passar dem flesta. Kicka igång dagen med att träna och önskar du en gruppträningsinstruktör så fixar vi en instruktör som genomför passet.</p>");
const input = () => ({ id, sections:[{id, amenities:{sauna:{available:null},hotTub:{available:null},gym:{available:null}}, visit:{notes:[], links:[]}}] });
const read = async (f, prior, pages, date) => (await collectVerifiedSwedishFilters(f,prior,date, async u=>{
  const value=pages.get(u);
  if (!value) throw new Error("Offline");
  return value;
},async(_,fn)=>fn())).sections[0];

test("Daftö gym must not overwrite independently scoped sauna and jacuzzi or their booking notes",async()=>{
  const all = new Map([[url,wellnessPage],[gym,gymPage]]);
  const old = await read(input(),undefined,new Map([[url,wellnessPage]]),earlier);
  assert.deepEqual(old.amenities.sauna,{available:true,source:{url,checkedAt:earlier}});
  assert.equal(old.amenities.gym.available,null);
  const updated = await read(input(),old,all,stamp);
  assert.deepEqual(updated.amenities.sauna,{available:true,source:{url,checkedAt:stamp}});
  assert.deepEqual(updated.amenities.hotTub,{available:true,source:{url,checkedAt:stamp}});
  assert.deepEqual(updated.amenities.gym,{available:true,source:{url:gym,checkedAt:stamp}});
  assert.ok(updated.visit.notes.some(n=>n.includes("jacuzzi, bastu")&&n.includes("bokas separat")));
  assert.ok(updated.visit.notes.some(n=>n.includes("utegym")&&n.includes("daggäster")));
  assert.deepEqual(new Set(updated.visit.links.map(l=>l.url)),new Set([url,gym]));
  const stale = await read(input(),updated,new Map([[gym,gymPage]]),"2027-01-01T02:38:00Z");
  assert.deepEqual(stale.amenities.sauna,updated.amenities.sauna);
  assert.deepEqual(stale.amenities.hotTub,updated.amenities.hotTub);
  assert.equal(stale.amenities.gym.source.checkedAt,"2027-01-01T02:38:00Z");
  assert.deepEqual(new Set(stale.visit.links.map(l=>l.url)),new Set([url,gym]));
});
