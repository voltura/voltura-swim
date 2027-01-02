import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller",url="https://dn-nordsjaelland.dk/kalender/noegensvoemning-i-engholm-badet-2026-2027/2027-01-17/";
export const engholm157={
 sectionId:"dk-engholm-svoemmehal",website,directory:website,destination:["Engholm Svømmehal","Allerød Kommune","201","Engholm Svømmehal","Rådhusvej 5, 3450 Allerød","indoor",false],url,
 checkedAt:"2027-01-02T12:32:14.413Z",verifiedAt:"2027-01-02T12:32:40Z",digest:"2a9709a47a53ee616b105c252d624e6836c0e0c945d9edcfd24c43a21b7d5a0b",
 municipal:{url:website,checkedAt:"2027-01-02T12:32:14.455Z",digest:"67289ea548159730a3d4c191b3cfa145a8d048723fbe07e0741be8f83c282c6e"},
 organizer2025:{url:"https://dn-nordsjaelland.dk/blog/2025/10/26/svoemning-i-engholm-svoemmehal-og-hygge-paa-kro/",checkedAt:"2027-01-02T12:28:40.886Z",digest:"cda3054b4af0c2c5b83815771f1cdd591619ff4975c5558d0e56958afddc8c3a",scope:"25m pool, one 1m springboard, entry Lærkenborg Allé 1a"},
 image:{url:"https://dn-nordsjaelland.dk/wp-content/uploads/sites/23/Engholm-Svoemmehal-2.webp",sha256:"7b0cd74247e61d38d8b85b67abd989b526079d3aee45de58c2b68201729fe097"},
 guidance:"Foreningen Danske Naturister Nordsjælland har beskrevet Engholm Svømmehals ene 25 m bassin med en 1 m vippe. Det aktuelle sæsonarrangement i januar 2027 viser samme bassin, vippe og startskamler samt hallens fulde bredde og længde, uden særskilt fast springtårn. Vippen er ikke et fast springtårn. Dette gælder den eksisterende Engholm Svømmehal, ikke eventuelle fremtidige ombygninger eller tilladelse til udspring."
};
const pin=s=>same(s.location,[55.8645898,12.3390949])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(same(s.pools,[])||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m bassin","lap",25]]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applyEngholm157(market,f,s,entry,time){
 const r=engholm157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-05-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-04-30",guidance:r.guidance};return true;
}