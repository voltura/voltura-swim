import {isDeepStrictEqual} from "node:util";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
// Current dedicated geothermal soaking spa with sauna, steam, cool-mist
// and private relaxation cabanas. Independent completed installed scope:
// https://www.irisceramica.com/projects/iceland-parliament-hotel-curio-collection-by-hilton
// reviewed 2027-01-01T20:24:03.689Z digest da35f8cb6e3b71a654fcfea7fe7d303bf14c439a44236d7b2a200f3a8d77ec82.
// The exact completed architect interview identifies a geothermal
// whirlpool volume, not a swimming platform:
// https://www.internimagazine.com/architecture/iceland-parliament-hotel-architettura-e-design-come-narrazione/
export const icelandScopedPhysical121Reviews=[{
  sectionId:"is-parliament-spa",destination:["Parliament Spa","Iceland Parliament Hotel","0000","Parliament Spa",
    "Thorvaldsensstræti 2, 101 Reykjavík","indoor",false],
  url:"https://www.icelandhotelcollectionbyberjaya.com/en/hotels/reykjavik/iceland-parliament-hotel/parliament-spa",
  website:"https://www.icelandhotelcollectionbyberjaya.com/en/hotels/reykjavik/iceland-parliament-hotel/parliament-spa",
  checkedAt:"2027-01-01T20:24:03.955Z",digest:"0c1ad65a69a6a354f1a413c99b9cdac443366d8b79aa5f9cc1ed2625f295814a",
  poolNames:[],scopedPhysical121:true,validTo,until,absent:["divingTower"],
  amenities:{divingTower:"geothermal hot tub"},
  amenityGuidance:{divingTower:"Í afmörkuðu Parliament Spa er jarðhitapottur, sauna, eimbað og slökunarrými. Enginn sérstakur fastur stökkturn eða stökkpallur er hluti af þessari heilsulind. Þetta á ekki við um önnur rými hótelsins og staðfestir ekki aðgengi eða öryggi við sund eða köfun."},
}];
export function recordIcelandScopedPhysical121(section,review,source){
  const pin=icelandScopedPhysical121Reviews[0];
  if(section.id!==pin.sectionId||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6]||
      section.website!==pin.website||section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||source.url!==pin.url||
      !(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(pin.until))||
      section.amenities.divingTower!==undefined)return false;
  section.amenities.divingTower={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},validTo:pin.validTo,
    guidance:pin.amenityGuidance.divingTower};
  return true;
}
