import test from "node:test";
import assert from "node:assert/strict";
import {aurlahdenCalendarUrl,aurlahdenHolidayClocks,aurlahdenBookingClock} from "../scripts/fi-aurlahden-booking-clock.mjs";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
const url="https://aurlahdensauna.fi/",stamp="2026-12-31T17:00:00.000Z",source={url,checkedAt:stamp};
const dayAdd=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const fmt=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
function feed(today){const options={timezone:"Europe/Helsinki",today,last_bookable_date:"2027-03-30",opens_at:"06:00",closes_at:"22:30",closed_iso_weekday:null,
  opening_exceptions:today==="2026-12-31"?[{date:today,opens_at:"06:00",closes_at:"20:30"}]:[],shift_duration_minutes:90,shift_interval_minutes:15,women_capacity:7,men_capacity:7,total_capacity:14,weekday_price_cents:880,weekend_price_cents:980};
  const days=Array.from({length:7},(_,i)=>{const date=dayAdd(today,i),is_opening_exception=date==="2026-12-31",end=is_opening_exception?1230:1350,
    price=[0,6].includes(new Date(Date.parse(date)).getUTCDay())?980:880;
    return {date,is_closed:false,opens_at:"06:00",closes_at:fmt(end),is_opening_exception,
      shifts:Array.from({length:(end-360-90)/15+1},(_,i)=>({start_time:fmt(360+i*15),end_time:fmt(450+i*15),total_capacity:14,
        free_women:0,free_men:0,free_total:0,unit_price_cents:price,is_bookable:false}))};});
  return {options,days};}
test("Aurlahden independently dated booking clocks do not turn sold-out slots into closure or claim availability",()=>{
  const {options,days}=feed("2026-12-31"),result=aurlahdenHolidayClocks(options,days,source);
  assert.match(aurlahdenCalendarUrl(source),/from=2026-12-31&days=7$/u);
  assert.deepEqual(result.filter(x=>x.kind==="swim").map(x=>[x.from,x.intervals[0].start,x.intervals[0].end]),[["2026-12-31",360,1230],["2027-01-01",360,1350],["2027-01-06",360,1350]]);
  assert.ok(result.filter(x=>x.kind==="swim").every(x=>x.source.url===url+"varaa"&&x.intervals[0].restricted));
  assert.ok(result.filter(x=>x.kind==="entry").every(x=>x.unconfirmed));
  assert.throws(()=>aurlahdenHolidayClocks({...options,opening_exceptions:[]},days,source));
  const bad=structuredClone(days);bad[0].shifts.pop();assert.throws(()=>aurlahdenHolidayClocks(options,bad,source));
  const badPrice=structuredClone(days);badPrice[2].shifts[0].unit_price_cents=880;assert.throws(()=>aurlahdenHolidayClocks(options,badPrice,source));
});
test("Aurlahden later refresh retains old explicitly dated holiday source without restamping it",()=>{
  const page='<title>Aurlahden sauna</title><body><main><a href="/varaa">Varaa saunavuoro</a></main></body>';
  const review=saunaReviews.find(r=>r.id==="fi-aurlahden-sauna-lohja"),legacy=saunaHours({...review,proof:saunaDocument(page).digest});
  const route=aurlahdenBookingClock(legacy),first=route.parse(page,source,route.id,feed("2026-12-31"));
  const old={hours:first.hours,exceptions:first.exceptions,holidays:[],sources:{hours:source,hoursSupplement:first.hoursSupplement}};
  const next={url,checkedAt:"2027-01-01T10:00:00.000Z"},replacement=route.parse(page,next,route.id,feed("2027-01-01"));
  assert.ok(route.ownsPrevious(old,replacement,next.checkedAt));
  assert.equal(replacement.exceptions.find(x=>x.from==="2026-12-31"&&x.kind==="swim").source.checkedAt,stamp);
  assert.equal(replacement.exceptions.find(x=>x.from==="2027-01-01"&&x.kind==="swim").source.checkedAt,next.checkedAt);
  const tampered=structuredClone(old);tampered.exceptions[0].intervals[0].end=1350;
  assert.equal(route.ownsPrevious(tampered,replacement,next.checkedAt),false);
  assert.throws(()=>route.parse(page.replace('href="/varaa"','href="/other"'),source,route.id,feed("2026-12-31")));
});
