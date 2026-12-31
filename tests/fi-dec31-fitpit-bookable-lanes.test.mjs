import test from "node:test";
import assert from "node:assert/strict";
import {fitpitAvailableLanes,fitpitLanePool} from "../scripts/fi-fitpit-bookable-lanes.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
const url="https://www.fitpit.fi/fi/kilon-uimahalli",source={url,checkedAt:"2026-12-31T15:50:00Z"};
const booking="https://shop.fitpit.fi/fitpit/reservations2/reservations/11/52/18/-/-/-";
const row=(id,start,end,extra={})=>({reservation_event_group_id:id,name:"Uimaradan vuokraus 60min",service_id:11,reservation_group_id:18,reservation_group_name:"Uimaradan vuokraus",
  location_id:52,location:"Kilon uimahalli (Espoo, Kilo)",location_address:"Kutojantie 2 E, 02630 Espoo",access_area:"Kilo (Espoo)",start,end,is_reservable:1,capacity:3,reserved:1,free:2,
  is_restricted_by_agreement:false,age_group_id:null,age_group_min_age:null,age_group_max_age:null,required_tag_group_ids:null,is_dob_required_for_reservation:0,event_number:1,is_reserve_remaining:0,
  public_reservation_start:null,public_reservation_end:null,public_visibility_start:null,public_visibility_end:null,
  fare_products:[{price:2200,agreement_id:null,customer_group_id:null,tag_ids:[],min_age:null,max_age:null,name:"Uimaradan vuokraus 60min"}],...extra});
const rows=[row(1,"2026-12-31 16:00:00","2026-12-31 17:00:00"),row(2,"2027-01-04 08:00:00","2027-01-04 09:00:00"),
  row(3,"2027-01-04 09:00:00","2027-01-04 10:00:00",{reserved:3,free:0}),row(4,"2027-01-04 10:00:00","2027-01-04 11:00:00",{is_restricted_by_agreement:true}),
  row(5,"2027-01-04 11:00:00","2027-01-04 12:00:00",{name:"10km uinti 3 rataa"}),row(6,"2027-01-07 08:00:00","2027-01-07 09:00:00"),row(9,"2027-01-03 12:00:00","2027-01-03 13:00:00",{name:"10km uinti 3 rataa",capacity:0,reserved:0,free:0})];
test("FitPit publishes only future positive public private-lane availability, not general swim hours",()=>{
  const result=fitpitAvailableLanes(rows,source),published=result.hours.filter(g=>g.bookingSlots);
  assert.equal(published.length,1);
  assert.equal(published[0].validFrom,"2027-01-04");
  assert.deepEqual(published[0].week[0],[{start:480,end:540,restricted:true,note:"Varaus vaaditaan; yksityinen uimarata",publicBookable:true}]);
  assert.equal(result.hours.length,7);
  assert.ok(result.hours.filter(g=>!g.bookingSlots).every(g=>g.week.every(v=>v===null)));
  assert.throws(()=>fitpitAvailableLanes([...rows,row(7,"2027-01-04 14:00:00","2027-01-04 15:00:00",{location_id:999})],source));
  assert.throws(()=>fitpitAvailableLanes([...rows,row(8,"2027-01-04 08:30:00","2027-01-04 09:30:00")],source));
});
test("FitPit exact policy, identity and prior scope prevent unrelated programme replacement",()=>{
  const html='<title>Kilon uimahalli Espoossa — FitPit Oy</title><link rel="canonical" href="'+url+'"><main><p>Uimaan pääsee vain etukäteen varatulla vuorolla.</p><p>Radalla voi uida 1–7 henkilöä yhden varauksen hinnalla, ja uinninvalvonta sisältyy.</p><a href="'+booking+'">Varaa oma uimarata</a></main>';
  const pool=fitpitLanePool(winterDocument(html).digest),r=pool.parse(html,source,pool.id,rows);
  const old={id:pool.id,name:"Kilon uimahalli",address:"Kutojantie 2, 02630 Espoo",location:[60.2102593688806,24.7490244465813],website:url,environment:"indoor",reservationOnly:true,hours:[],exceptions:[],holidays:[],sources:{hours:{url,checkedAt:""},facts:{url:"https://api.lipas.fi/v1/sports-places/529056"}}};
  const f={id:pool.id,name:old.name,operator:"FitPit Oy",municipalityCode:"049",sections:[old]};
  assert.equal(pool.matches(f,old),true);
  assert.equal(pool.ownsPrevious(old,r,new Date(source.checkedAt)),true);
  Object.assign(old,r,{sources:{...old.sources,hours:source,hoursSupplement:r.hoursSupplement}});
  assert.equal(pool.ownsPrevious(old,r,new Date(source.checkedAt)),true);
  assert.equal(pool.matches({...f,operator:"Other"},old),false);
  assert.throws(()=>pool.parse(html.replace("Varaa oma uimarata","Buy something else"),source,pool.id,rows));
});
