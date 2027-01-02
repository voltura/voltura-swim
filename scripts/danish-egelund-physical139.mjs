import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Municipal full facility inventory updated Aug 2026 lists one pool;
// the independent resident swimming club's comprehensive current course
// descriptions identify the same ordinary swimming hall and pool.
// Its 2027–28 dry expansion project is separately scoped, not current.
const row={
 sectionId:"dk-egelund-svoemmehal",
 website:"https://bmi-egelund.dk/svomning/abningstider/",
 destination:["Egelund Svømmehal","BMI Egelund","751","Egelund Svømmehal","Bredgade 5, 8340 Malling","indoor",false],
 poolNames:["25 m bassin"],
 url:"https://aarhus.dk/borger/kultur-natur-og-idraet/idraetsfaciliteter/idraetscentre/",
 checkedAt:"2027-01-02T04:33:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://aarhus.dk/borger/kultur-natur-og-idraet/idraetsfaciliteter/idraetscentre/","b7d40847ed5a91b001262b31119e1c2f80d61a81e62187106399a267370335b5"],
 ["https://bmi-egelund.dk/svomning/holdbeskrivelser/","4a85d3a2d7c5041f84fe06a8d649df6c2199baf31916d029c020826c07818140"],
 ["https://bmi-egelund.dk/forside/ny-egelund-2028/","723ff6b6f6594d447ddfd5add63c9e6de53b66f4b9ad8ea73fbc73a94abe586e"]
 ],
 amenities:{hotTub:"Aarhus Kommunes komplette centeroversigt, opdateret august 2026, angiver svømmehal med 25 m bassin; BMI Svømnings aktuelle brede holdprogram benytter det beskrevne bassin. Ny Egelund er et særskilt fremtidigt projekt med tørre idræts- og opholdsfaciliteter."},
 amenityGuidance:{hotTub:"Den dokumenterede almindelige svømmehal i Egelund Idrætscenter ved Bredgade 5 har et 25 m svømmebassin, ikke et særskilt varmt spabad i denne hal. Andre aktiviteter og det planlagte Ny Egelund er særskilte tilbud. Tjek den aktuelle adgang hos BMI Egelund."},
 absent:["hotTub"]
};
export const scopedEgelund139Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishEgelund139Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedEgelund139Tuples[row.sectionId])),danishEgelund139ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishEgelund139(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishEgelund139Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishEgelund139(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedEgelund139(section,review,source){
 const r=danishEgelund139Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishEgelund139ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
