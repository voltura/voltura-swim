import test from "node:test";
import assert from "node:assert/strict";
import {liikuttajatSpecs,liikuttajat90Pool,parseLiikuttajatSlots,scopedBookingExceptions,verifyLiikuttajatProduct} from "../scripts/fi-liikuttajat-90min-hours.mjs";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {availability,hoursFor} from "../src/availability.ts";
const stamp="2026-12-31T17:00:00.000Z";
const calendar={timeZoneIanaId:"Europe/Helsinki",lastReservationDateTime:"2027-02-05T19:03:27+02:00",allowedDates:["2027-01-01","2027-01-02","2027-01-03"],disabledDates:["2026-12-31"]};
function slot(spec,date,hour,free=2){const start=Date.parse(date)+hour*60000,fmt=ms=>new Date(ms).toISOString().replace(".000","");
  return {timeZoneIanaId:"Europe/Helsinki",startDateTime:fmt(start),endDateTime:fmt(start+5400000),
    isFullyReserved:!free,seatsLeftToBeReserved:free,maximumNumberOfSeatsThatCanBeReserved:spec.capacity,numberOfTimeSlots:spec.duration,
    productVariantCosts:[{productVariantId:spec.adult,unit:1,cost:spec.total,costInPoints:null}]};}
function product(spec){return {isAvailable:true,product:{productId:spec.productId,productName:spec.listingName,outOfStock:false,
  productReservable:{timeSlot:spec.timeSlot,timeSlotGenerationInterval:spec.step,maxSlotsPerOrder:spec.duration,minSlotsPerOrder:spec.duration},
  productVariants:[{name:spec.variantName,id:spec.adult,currency:"EUR",forSale:true,isAvailable:true,unitCost:spec.unitCost,
    soldOnlyWithLoyaltyPoints:false,soldOnlyWithDigitalGiftCard:false,reservableResourceLimit:{simultaneouslyReservationAmount:spec.capacity}}]}};}
function batches(spec){return [{date:"2027-01-01",rows:[slot(spec,"2027-01-01",600),slot(spec,"2027-01-01",600+spec.step),slot(spec,"2027-01-01",750,0)]},
  {date:"2027-01-02",rows:[slot(spec,"2027-01-02",600,0)]},{date:"2027-01-03",rows:[]}];}
for(const spec of liikuttajatSpecs)test(spec.name+" overlapping 90-min public booking offers stay exact, and unknown capacity does not become closure",()=>{
  const source={url:spec.url,checkedAt:stamp},rows=batches(spec),p=product(spec);
  assert.doesNotThrow(()=>verifyLiikuttajatProduct(spec,p));
  const parsed=parseLiikuttajatSlots(spec,calendar,rows,source);
  assert.deepEqual(parsed[1].week[4].map(v=>[v.start,v.end]),[[720,810],[720+spec.step,810+spec.step]]);
  assert.ok(parsed[1].facilityOnly&&parsed[1].bookingSlots);
  assert.equal(parsed[1].source.url,spec.booking);
  for(const g of [parsed[0],parsed[2],parsed[3]]){assert.equal(g.bookingSlots,undefined);assert.ok(g.week.every(d=>d===null));}
  const bad=structuredClone(rows);bad[0].rows[0].productVariantCosts[0].cost=0;assert.throws(()=>parseLiikuttajatSlots(spec,calendar,bad,source));
  const privateOffer=structuredClone(p);privateOffer.product.productVariants[0].id="other";assert.throws(()=>verifyLiikuttajatProduct(spec,privateOffer));
  assert.throws(()=>parseLiikuttajatSlots(spec,calendar,rows.slice(1),source));
  const main='<title>Official sauna</title><body><main><a href="'+spec.shop+'">Book sauna</a></main></body>',extra='<title>Finnish page</title><body>Sauna</body>';
  const review=saunaReviews.find(r=>r.id===spec.id);
  const old=saunaHours({...review,proof:saunaDocument(main).digest,...(review.supplement&&{supplement:{...review.supplement,proof:saunaDocument(extra).digest}})});
  const route=liikuttajat90Pool(spec,old),listing={itemDetails:[{catalogSlug:spec.catalog,productSlug:spec.slug,name:spec.listingName}]};
  const data={extra,listing,product:p,calendar,batches:rows};
  const result=route.parse(main,source,spec.id,data),section={id:spec.id,name:spec.name,address:spec.address,location:spec.point,website:spec.url,environment:spec.environment,reservationOnly:true,
    sources:{hours:source,facts:source,hoursSupplement:result.hoursSupplement},hours:result.hours,exceptions:result.exceptions,holidays:[],notices:[],pools:[]};
  const facility={id:spec.id,name:spec.name,operator:spec.operator,municipalityCode:spec.code,sections:[section]};
  assert.ok(route.matches(facility,section));assert.ok(route.ownsPrevious(section,result,stamp));
  const base=section.hours.find(h=>h.label===spec.baseLabel);
  assert.equal(hoursFor(section,base,"2027-01-01","fi"),null); // never display a generic window as an available seat
  if(spec.extra)assert.equal(hoursFor(section,base,"2027-01-07","fi")[0].start,870);
  else assert.deepEqual(section.hours[1].week[4],[{start:360,end:1290}]); // winter pass changing rooms unchanged
  const status=availability(facility,new Date(stamp),true,undefined,{date:"2027-01-01",minute:600,localToday:"2026-12-31"});
  assert.equal(status.kind,"booking");assert.deepEqual(status.bookingSlots,parsed[1].week[4].map(({start,end})=>({start,end})));
  const badSection=structuredClone(section);badSection.hours[0].notes.push("independent");assert.equal(route.ownsPrevious(badSection,result,stamp),false);
  assert.deepEqual(result.exceptions,scopedBookingExceptions(spec,parsed.map(h=>h.validFrom)));
});
