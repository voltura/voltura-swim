import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://flaa.kommune.no/meny/kultur-og-fritid/svommehall/";
const url="https://flaa.kommune.no/media/pages/filer/siteassets/kultur-og-fritid/a776b0449b-1793605382/retningslinjer-basseng_ny.pdf#page=2";
export const flaaSafety132={
 sectionId:"no-fla-svommehall",website,url,checkedAt:"2027-01-02T01:29:04.379Z",sha256:"b85b81078ae416243cd8970f4f6b4d71d9c55c2bf514564a3637d48038c440b3",pdfPage:2,
 destination:["Flå svømmehall","Flå kommune","3320","Flå svømmehall","Sentrumsvegen 24, 3539 Flå","indoor",false],
 location:[60.4304315,9.4625672],
 owner:{url:website,checkedAt:"2027-01-02T01:28:27.762Z",sha256:"cd44a7188ab5232e68d91d114f55f86663147a7a35854a2918ab52db1241d5b7"},
 prior:{url,checkedAt:"2026-12-12T10:25:21.450Z"},
 guidance:"Kommunens gjeldende lenkede bassengregler sier uttrykkelig at bassenget ikke er tilpasset bevegelseshemmede. Dette gjelder selve bassenget, ikke en verifisert vurdering av inngang, garderober, toalett eller øvrige bygningsruter. Kontakt badevakten før et besøk dersom du trenger tilrettelegging. Ny kontroll senest 30. juni 2027."
};
export function applyFlaaSafety132(market,f,s,entry,checkedAt){
 const r=flaaSafety132,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,{...r,url:website},checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   s.pools.length!==1||s.poolCount!==undefined||!isDeepStrictEqual(s.sources.poolMeasurements,r.prior)||!s.visit?.notes||!s.visit?.links)return false;
 const p=s.pools[0];
 if(p.name!=="Svømmebasseng"||p.length!==12||p.temperatureApproximate!==28.3||!isDeepStrictEqual(p.temperatureSource,r.prior))return false;
 let changed=false;
 if(p.width===undefined){p.width=10;changed=true;}
 if(p.depth===undefined&&p.depthApproximate===undefined&&p.depthMaximum===undefined){p.depth=[1,1.8];changed=true;}
 if(s.amenities.accessible===undefined||isDeepStrictEqual(s.amenities.accessible,{available:null})){
  s.amenities.accessible={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
  if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
  changed=true;
 }
 if(changed&&!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Kommunens bassengregler – mål og tilrettelegging, side 2",url:r.url});
 return changed;
}
