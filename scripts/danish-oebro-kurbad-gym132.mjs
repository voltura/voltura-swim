import {isDeepStrictEqual} from "node:util";
import {oebroKurbadMap} from "./danish-oebro-kurbad-map.mjs";

const destination=["Øbro-Hallen","Københavns Kommune","101","Øbro-Hallens Kurbad","Gunnar Nu Hansens Plads 3, 2100 København Ø","indoor",true];
export const oebroKurbadGym132Review={
 facilityId:"dk-oebro-hallen",sectionId:"dk-oebro-hallen-kurbad",
 website:"https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/oebro-hallen/spa",
 destination,url:oebroKurbadMap,oebroKurbadMap:true,oebroKurbadGym132:true,pdfPage:1,
 checkedAt:"2027-01-02T01:41:00Z",digest:"2a6a1ae864615722501d05859b8d2d23f18bb90fb7b466431cb8e149074844f3",
 validTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["gym"],
 amenities:{gym:"Kommunens aktuelt linkede kort over Kurbadets faciliteter viser den særskilte spa, varmtvandsbassin, lounge, varme liggestole, saunaer, dampbad, caldarium, lysterapi, fodterapi, omklædning og to gymnastikribber. Den aktuelle kommunale kurbadsside beskriver de samme kurbadsfunktioner. Der er ikke et særskilt motionscenter med træningsmaskiner i det dokumenterede kurbadsområde."},
 amenityGuidance:{gym:"Kurbadets aktuelle kommunale kort viser to gymnastikribber, men ikke et særskilt motionscenter med træningsudstyr i selve det bookede Kurbad. Det udelukker ikke øvelser ved ribberne, særskilt tilmeldt varmtvandstræning eller faciliteter i den øvrige Øbro-Hal; almindelig svømmehal er en anden afdeling."}
};
export function recordOebroKurbadGym132(section,review,source,evaluatedAt=source.checkedAt){
 const r=oebroKurbadGym132Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==r.website||section.environment!==destination[5]||section.reservationOnly!==true||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)<Date.parse(r.until)))return false;
 if(section.amenities.gym?.source||section.amenities.gym?.available!=null)return false;
 section.amenities.gym={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.gym};
 return true;
}
