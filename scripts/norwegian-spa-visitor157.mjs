import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T12:31:55.000Z",validTo="2027-06-30";
const noreHours="https://www.norefjellskiogspa.no/apningstider/",noreSpa="https://www.norefjellskiogspa.no/spa/",romDay="https://romskogspa.no/dagspa/",romRest="https://romskogspa.no/restaurant/";
export const spaVisitor157=[
 {sectionId:"no-norefjell-velvaere-spa",facilityId:"no-norefjell-velvaere-spa",sectionIds:["no-norefjell-velvaere-spa","no-norefjell-boseter-bad-trening"],website:noreHours,directory:noreHours,checkedAt,
 destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Norefjell Velvære Spa","Bøseterveien 155, 3536 Noresund","indoor",true],location:null,seedPools:[],pools:[],
 witnesses:[
 {url:noreSpa,checkedAt:"2027-01-02T12:31:54.056Z",digest:"8e8a462a7d3d6016b1fda67a33a1b462585d312dc6f887faf4cc4f684c6847a2",proof:"Exact Velvære Spa seventh floor operator inventory explicitly includes a spa bar with refreshments; normally age 18+."},
 {url:noreHours,checkedAt:"2027-01-02T12:31:54.050Z",digest:"213ef7d646fde8daaab10c5ff29449f2442aea1bba94738979af8b395056f476",proof:"Current seventh-floor Velvære Spa distinct from third-floor Bøseter Bad & Trening."}
 ],url:noreSpa,guidance:"Norefjell Velvære Spa oppgir egen spabar med forfriskninger i spaavdelingen i 7. etasje. Dette gjelder velværespaet og ikke det separate familiebadet Bøseter Bad & Trening i 3. etasje. Avklar dagens servering og eventuelle aldersgrenser ved bestilling."},
 {sectionId:"no-romskog-spa",facilityId:"no-romskog-spa",sectionIds:["no-romskog-spa"],website:romDay,directory:romDay,checkedAt,
 destination:["Rømskog Spa","Rømskog Hotell Spa & Resort","3226","Rømskog Spa","Eikestadveien 95, 1950 Rømskog","mixed",true],location:[59.7325785244814,11.743389795309259],seedPools:[],pools:[["Innendørs svømmebasseng","leisure",null],["Utendørs jacuzzi","leisure",null],["Utendørs varmkulp","leisure",null]],
 witnesses:[
 {url:romDay,checkedAt:"2027-01-02T12:31:53.910Z",digest:"9fa6cc1067f55620ce1fcdb425b7015c8d9a5603a36a9d2a886caaeca8429a5d",proof:"Exact hotel day spa package expressly includes two-course lunch during a four-hour spa visit."},
 {url:romRest,checkedAt:"2027-01-02T12:31:53.902Z",digest:"2d50c205dc08b5ae9855d4696fb144c0ee2c37e99fb8f05ae32cfb152b5c997b",proof:"Exact same hotel and restaurant at Eikestadveien 95 offers lunch and dinner; package lunch is at the hotel restaurant, not confirmed poolside café."}
 ],url:romDay,guidance:"Rømskog Spa tilbyr dagspa med toretters lunsj i hotellets restaurant. Dette er restaurantservering i et bestillbart spatilbud, ikke bekreftet egen kafé ved bassenget. Avklar dagens servering, pakke og ledig tid med spaet."}
];
const unknown=v=>v===undefined||same(v,{available:null});
const geom=(s,r,seed)=>same(s.location??null,r.location)&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),seed?r.seedPools:r.pools);
export function applySpaVisitor157(market,f,s,entry,time){
 const r=spaVisitor157.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),r.sectionIds)||!same(entry.facility.sections.map(x=>x.id),r.sectionIds)||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true)||
 !unknown(s.amenities.cafe)||!unknown(entry.section.amenities.cafe))return false;
 s.amenities.cafe={available:true,source:{url:r.url,checkedAt},validTo,guidance:r.guidance};return true;
}
