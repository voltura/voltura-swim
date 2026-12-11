import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const target="dk-lalandia-sondervig";
const ids=[target,"dk-lalandia-rodby","dk-lalandia-billund"];
const info="https://lsticket.lalandia.dk/pages/priser-og-information";
const product="https://lsticket.lalandia.dk/products/ls-aq-billet";
const checkedAt="2026-12-11T05:06:30.000Z";
const at=new Date(checkedAt);
const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const reviewedSeed={...data, facilities:data.facilities.filter(f=>ids.includes(f.id))};
delete reviewedSeed.cardThumbnails;
const by=(x,id=target)=>x.facilities.find(f=>f.id===id).sections[0];
function previous() {
  const snapshot=structuredClone(reviewedSeed), section=by(snapshot);
  section.booking[0].url=info;
  delete section.sources.booking;
  section.visit.links=section.visit.links.filter(item=>item.url!==info);
  return snapshot;
}
const run=(snapshot,now=at)=>refreshNordicCatalogue(snapshot,{now,reviewedSeed,canStartSource:()=>false,report(){},
  fetchImpl:async url=>assert.fail("Booking migration must not fetch or update holiday hours: "+url)});

test("Søndervig booking opens the official ticket product and keeps prior holiday data and information links",async()=>{
  const before=previous(), old=by(before);
  const oldLink={title:"Ekstra bookinglink",url:"https://lsticket.lalandia.dk/products/cabana-sondervig"};
  old.booking.push(oldLink);
  const after=await run(before),s=by(after);
  assert.deepEqual(s.booking,[{title:"Book billetter",url:product},oldLink]);
  assert.deepEqual(s.sources.booking,{url:product,checkedAt});
  assert.deepEqual(s.visit.links,[...old.visit.links,{title:"Priser og information om Aquadome",url:info}]);
  assert.deepEqual(s.visit.notes,old.visit.notes);
  for (const key of ["hours","exceptions","holidays","pools","amenities","photos","reservationOnly","admission","notices"]) {
    assert.deepEqual(s[key],old[key],key);
  }
  assert.equal(s.exceptions.length,9);
  assert.ok(s.exceptions.every(row=>row.unconfirmed && row.intervals[0].restricted));
  assert.deepEqual(s.sources.hours,old.sources.hours);
  assert.deepEqual(s.sources.visit,old.sources.visit);
  for (const id of ids.slice(1)) assert.deepEqual(by(after,id),by(before,id),id);
  assert.deepEqual(by(await run(after)),s);
});

test("Søndervig migration leaves later evidence, existing product labels and other info links intact",async()=>{
  const future=previous();
  assert.deepEqual(by(await run(future,new Date("2026-12-11T05:06:29Z"))),by(future));
  const later=previous();
  by(later).sources.booking={url:info,checkedAt:"2026-12-11T05:07:00.000Z"};
  assert.deepEqual(by(await run(later,new Date("2026-12-11T05:08:00Z"))),by(later));
  const already=previous(),direct={title:"Køb dagsbillet",url:product},infoLink={title:"Officielle billetvilkår",url:info};
  by(already).booking.push(direct);
  by(already).visit.links.push(infoLink);
  const s=by(await run(already));
  assert.deepEqual(s.booking,[direct]);
  assert.deepEqual(s.visit.links,by(already).visit.links);
});
