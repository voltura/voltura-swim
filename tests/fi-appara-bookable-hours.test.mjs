import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {apparaDays,apparaAvailableDays,parseApparaSlots,verifyApparaProduct,apparaBookablePool} from "../scripts/fi-appara-bookable-hours.mjs";
const source={url:"https://www.appara.fi/ahveniston-rantasauna",checkedAt:"2026-12-31T17:00:00.000Z"};
const adult="af44bf73-8947-4e35-b1b2-6d4642f275b5";
const calendar={timeZoneIanaId:"Europe/Helsinki",lastReservationDateTime:"2027-02-05T19:03:27+02:00",allowedDates:["2027-01-01","2027-01-02","2027-01-03","2027-01-06"],disabledDates:["2026-12-31"]};
function slot(date,hour,free=2){const start=Date.parse(date)+hour*3600000,fmt=ms=>new Date(ms).toISOString().replace(".000","");
  return {timeZoneIanaId:"Europe/Helsinki",startDateTime:fmt(start),endDateTime:fmt(start+3600000),
    isFullyReserved:!free,seatsLeftToBeReserved:free,maximumNumberOfSeatsThatCanBeReserved:12,numberOfTimeSlots:1,
    productVariantCosts:[{productVariantId:adult,unit:1,cost:990,costInPoints:null}]};}
const rows=[{date:"2027-01-01",rows:[slot("2027-01-01",9),slot("2027-01-01",10,0),slot("2027-01-01",21)]},
  {date:"2027-01-02",rows:[slot("2027-01-02",9,0)]},{date:"2027-01-03",rows:[]}];
test("Appara inventory is date-bounded, local civil time, positive public adult seats only",()=>{
  assert.deepEqual(apparaDays(source),["2026-12-31","2027-01-01","2027-01-02","2027-01-03"]);
  assert.deepEqual(apparaAvailableDays(calendar,source),["2027-01-01","2027-01-02","2027-01-03"]);
  const hours=parseApparaSlots(calendar,rows,source);
  assert.equal(hours.length,4);assert.ok(hours.every(h=>h.facilityOnly&&h.validFrom===h.validTo));
  assert.deepEqual(hours[1].week[4],[{start:660,end:720,restricted:true,note:"Varaus vaaditaan",publicBookable:true},{start:1380,end:1440,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.equal(hours[1].bookingSlots,true);
  for(const h of [hours[0],hours[2],hours[3]]){assert.equal(h.bookingSlots,undefined);assert.ok(h.week.every(d=>d===null));}
});
test("Appara malformed dates, unexpected product price, duplicate or wrong product and sold out cannot become availability",()=>{
  assert.throws(()=>apparaAvailableDays({...calendar,disabledDates:[...calendar.disabledDates,"2027-01-01"]},source));
  assert.throws(()=>parseApparaSlots(calendar,rows.slice(1),source));
  for(const change of [r=>r.productVariantCosts[0].productVariantId="other",r=>r.productVariantCosts[0].cost=0,r=>r.seatsLeftToBeReserved=0,r=>r.timeZoneIanaId="UTC",r=>r.endDateTime=r.startDateTime]){
    const bad=structuredClone(rows);change(bad[0].rows[0]);assert.throws(()=>parseApparaSlots(calendar,bad,source));}
  const bad=structuredClone(rows);bad[0].rows.push(bad[0].rows[0]);assert.throws(()=>parseApparaSlots(calendar,bad,source));
});
test("Appara binds one public paid 60-min adult product rather than private hire or loyalty",()=>{
  const publicVariant={name:"Kertalippu aikuinen (yleinen vuoro)",id:adult,currency:"EUR",forSale:true,isAvailable:true,unitCost:990,
    soldOnlyWithLoyaltyPoints:false,soldOnlyWithDigitalGiftCard:false,reservableResourceLimit:{simultaneouslyReservationAmount:12}};
  const product={isAvailable:true,product:{productId:"40a77b44-2b5b-4090-8603-0dbdf54f14e0",productName:"Rantasauna - kertavaraus",
    outOfStock:false,productReservable:{timeSlot:60,timeSlotGenerationInterval:60,maxSlotsPerOrder:1,minSlotsPerOrder:1,
      allowReservationForAlreadyStartedTime:false},productVariants:[publicVariant,{name:"Yksityinen vuoro"}]}};
  assert.doesNotThrow(()=>verifyApparaProduct(product));
  for(const change of [p=>p.product.productVariants[0].soldOnlyWithLoyaltyPoints=true,p=>p.product.productVariants[0].id="other",p=>p.product.productReservable.timeSlot=30,p=>p.product.outOfStock=true]){
    const bad=structuredClone(product);change(bad);assert.throws(()=>verifyApparaProduct(bad));}
});
test("Appara only migrates exact older ownership and does not replace independent swim programme",()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  const pool=apparaBookablePool(),f=seed.facilities.find(f=>f.id===pool.id),s=f.sections[0];
  const result={hours:[...s.hours,...parseApparaSlots(calendar,rows,source)],exceptions:s.exceptions};
  assert.ok(pool.matches(f,s));assert.ok(pool.ownsPrevious(s,result,source.checkedAt));
  const bad=structuredClone(s);bad.hours[0].week[0]=[{start:600,end:660}];assert.equal(pool.ownsPrevious(bad,result,source.checkedAt),false);
  const updated={...s,hours:result.hours,sources:{...s.sources,hours:source,hoursSupplement:{url:pool.extraUrl,checkedAt:source.checkedAt}}};
  assert.ok(pool.ownsPrevious(updated,result,source.checkedAt));
  updated.hours.push({kind:"swim",source,week:[[{start:600,end:660}]]});assert.equal(pool.ownsPrevious(updated,result,source.checkedAt),false);
});
