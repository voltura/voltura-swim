import assert from "node:assert/strict";
import test from "node:test";
import { addDays, availability, weekday } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { copperhillDaySpa, copperhillEntrance, copperhillInventoryUrl, parseCopperhillAdultDates } from "../scripts/copperhill-adult-day-slots.mjs";
import seed from "../public/data/catalog.v1.json" with { type: "json" };

const today = "2026-12-14", checked = today + "T01:20:00Z";
const names = [
  ["69c3b7e2a35e5848590dc5b1","06:00","08:00",2],
  ["672e304be1ecf93861032435","08:00","10:00",2],
  ["672e3115df89688d840ad788","10:00","13:00",3],
  ["672e3269741e080631089be6","13:00","15:00",2],
  ["672e32b71747d105ee02a1fd","15:00","17:00",2],
];
const primary = '<link rel="canonical" href="' + copperhillDaySpa + '"><h1>Dagspa &amp; spapaket</h1>' +
  '<a href="' + copperhillEntrance + '">Boka spaentré</a>';
const root = new URL(copperhillEntrance).origin;
const category = "<h1>Spa Entrance</h1>" + names.map(([id,start,end,hours]) =>
  '<a href="'+root+"/items/"+id+"/external-"+start.replace(":","")+"-"+end.replace(":","")+
  '-adult"><span class="font-heading">External '+start+"-"+end+' | Adult</span><span class="text-gray-500">Lasts '+hours+" hours</span></a>").join("");
const rows=(allow=true) => ({meta:{currency:"sek"},data:Array.from({length:14},(_,i)=>({
  date:addDays(today,i),has_availability:allow && i<2,bookable_from:null,bookable_to:null,price_from:i<2 ? 29500 : null,
}))});
const guard = async (label, run) => {
  if (!/copperhill/iu.test(label)) return;
  try { return await run(); } catch { return; }
};

test("Copperhill validates the exact fourteen dates and adult product request", () => {
  assert.deepEqual(parseCopperhillAdultDates(rows(),today),[today,"2026-12-15"]);
  const shifted=rows(); shifted.data[8].date=shifted.data[0].date;
  assert.throws(()=>parseCopperhillAdultDates(shifted,today),/date availability/u);
  const invalid=rows(); invalid.data[0].bookable_from=today;
  assert.throws(()=>parseCopperhillAdultDates(invalid,today),/date availability/u);
  assert.throws(()=>copperhillInventoryUrl("unreviewed",today),/inventory key/u);
  const url=new URL(copperhillInventoryUrl(names[0][0],today));
  assert.equal(url.origin,root);
  assert.equal(url.searchParams.get("date_to"),"2026-12-27");
  assert.equal(url.searchParams.get("quantity"),"1");
});

test("Copperhill merges dated adult offers without implying walk-up or sitewide advance booking", async () => {
  const original = seed.facilities.find(f=>f.id==="copperhill-level-spa");
  assert.ok(original);
  const setup = (prior, categoryHtml, read, stamp=checked) => importRegistered(async url => {
    if(url===copperhillDaySpa) return primary;
    if(url===copperhillEntrance) return categoryHtml;
    throw Error("not a fixture source");
  }, guard, {facilities:[prior]}, stamp, today, undefined, {readCopperhillInventory:read})
    .then(items=>items.find(f=>f.id===original.id));
  const reads=[];
  const active=await setup(original,category,async id=>{reads.push(id);return rows();});
  assert.deepEqual(reads,names.map(x=>x[0]));
  assert.ok(isCatalogue({version:1,directories:[],generatedAt:checked,facilities:[active]}));
  const section=active.sections[0];
  const programme=facility=>facility.sections[0].hours.filter(g=>g.label==="Förbokad spaentré (vuxen)");
  const verified=programme(active);
  assert.equal(verified.length,2);
  assert.equal(verified[0].week[weekday(today)].length,5);
  assert.ok(verified[0].week[weekday(today)].every(i=>i.restricted&&i.publicBookable));
  assert.equal(section.reservationOnly,undefined);
  assert.equal(availability(active,new Date(checked),true).kind,"unconfirmed");
  assert.deepEqual(section.sources.hours,original.sections[0].sources.hours);
  const next=addDays(today,1)+"T01:15:00Z";
  const broken=await setup(active,category,async id=>{
    if(id===names[3][0]) throw Error("offline");
    return rows(false);
  },next);
  assert.deepEqual(programme(broken),verified);
  const conflict=await setup(active,category.replace("Lasts 3 hours","Lasts 4 hours"),async()=>assert.fail("Do not read conflicting product"),next);
  assert.deepEqual(programme(conflict),verified);
  const noSlots=await setup(active,category,async()=>rows(false),next);
  assert.deepEqual(programme(noSlots),[]);
  assert.equal(noSlots.sections[0].closure,undefined);
});

test("Copperhill family offers require both actual adult and child availability and exact duration",async()=>{
 const {collectCopperhillAdultSlots}=await import("../scripts/copperhill-adult-day-slots.mjs");
 const original=structuredClone(seed.facilities.find(f=>f.id==="copperhill-level-spa").sections[0]);
 const familyIds=["672e343c98e0a527710e95e4","672f2fb83f2a49883a0c53f8"];
 const child=(id,start,end,duration=2)=>'<a href="'+root+"/items/"+id+"/external-"+start.replace(":","")+"-"+end.replace(":","")+
 '-children"><span class="font-heading">External '+start+"-"+end+' | Children</span><span class="text-gray-500">Lasts '+duration+" hours</span></a>";
 const catalog=category+child(familyIds[0],"08:00","10:00")+child(familyIds[1],"15:00","17:00")+
 child("6a02da553b83502a240a2791","13:00","15:00",4);
 const spa='<link rel="canonical" href="https://www.copperhill.se/spa/"><p>Barn (3-14 år) i målsmans sällskap är välkomna kl. 08.00-10.00 samt 13.00-17.00. Småbarn behöver ha badblöja.</p>';
 const seen=[];
 const get=async u=>u===copperhillDaySpa?primary:u===copperhillEntrance?catalog:spa;
 const read=async id=>{seen.push(id);return rows(id!==names[1][0]);}; // no matching adult morning
 const section=await collectCopperhillAdultSlots(original,original,today,checked,get,guard,read);
 const family=section.hours.filter(g=>g.label.startsWith("Förbokad Kids Pool Club"));
 assert.equal(family.length,2);
 assert.deepEqual(family[0].week[weekday(today)].map(i=>[i.start,i.end]),[[900,1020]]);
 assert.equal(family[0].bookingSlots,undefined);
 const facility={...seed.facilities.find(f=>f.id==="copperhill-level-spa"),sections:[section]};
 assert.ok(isCatalogue({version:1,directories:[],generatedAt:checked,facilities:[facility]}));
 assert.equal(family[0].validFrom,today);
 assert.equal(family[0].validTo,today);
 const oldFamily={...family[0],bookingSlots:true};
 const prior={...section,hours:section.hours.map(group=>group===family[0]?oldFamily:group)};
 const retained=await collectCopperhillAdultSlots(original,prior,today,checked,async()=>{throw Error("offline");},guard,read);
 assert.ok(isCatalogue({version:1,directories:[],generatedAt:checked,facilities:[{...facility,sections:[retained]}]}));
 assert.deepEqual(retained.hours.filter(g=>g.label.startsWith("Förbokad Kids Pool Club")),family);
 assert.ok(family[0].week[weekday(today)].every(i=>i.restricted&&i.publicBookable&&i.note.includes("3–14")));
 assert.ok(!seen.includes("6a02da553b83502a240a2791"));
 assert.equal(section.reservationOnly,undefined);
 assert.deepEqual(section.sources.hours,original.sources.hours);
 assert.equal(availability({...seed.facilities.find(f=>f.id==="copperhill-level-spa"),sections:[section]},new Date(checked),true).kind,"unconfirmed");
});
