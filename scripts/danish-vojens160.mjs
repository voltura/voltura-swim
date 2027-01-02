import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://vojenshallerne.dk/svommehal/",url="https://www.visitdenmark.dk/danmark/explore/badeland-i-vojens-svoemmehal-gdk1096108",directory="https://svomning.dk/haller/",facts=directory+"haller_info.php?id=165&tilf=111";
export const vojens160={sectionId:"dk-vojens-svoemmehal",website,url,checkedAt:"2027-01-02T14:05:39.515Z",verifiedAt:"2027-01-02T14:05:40Z",digest:"60c7069708c53b6a6be599413a2b88e523f159f93561bcbb686b62e6eb9e0e36",destination:["Vojens Svømmehal","","510","Vojens Svømmehal","Stadionparken 8, 6500 Vojens","indoor",false],
 operator:{url:website,checkedAt:"2027-01-02T14:05:38.086Z",digest:"17830e2ad187fe55d682c4a0a218f6e4c81297266b1db99a9c690f9f840fbb27"},
 rules:{url:website+"reglerogsikkerhed/",checkedAt:"2027-01-02T14:05:39.395Z",digest:"0da58a02bc2aa798a9cb48227a7acaaff07aa412df140a2a3f0b5beef597fe62"},
 photos:[{sha256:"bac046eb8ad48f69a8a0e4931f7118c575ef003476fa0ceb750e5602cd140a2f",scope:"VisitHaderslev photograph of the flexible 1m and 3m springboards at main pool end."},{sha256:"ee9d8c3fe5a26ae8bb882046fad2c7c4a044b47a5fa94cfe38da05c097efd632",scope:"Opposite main pool view showing long edge and surrounding enclosure."},{sha256:"cffeb5f58e911bfcbc270c8fec65b0cb5b152b96364a88e2f20b8e5031d83a7d",scope:"Warm activity basin with jets, adjacent slide and public pool areas."}],
 guidance:"VisitHaderslev beskriver 25-meterbassinet med 1- og 3-meter vipper. Destinationens fotos viser begge fleksible vipper og den eksisterende hal, og svømmehallens aktuelle sikkerhedsregler bekræfter 3-meter-vippen. Ikke et fast udspringstårn. Oplysningen gælder den eksisterende badeafdeling før det planlagte nye terapibassin, som operatøren forventer klar sommer 2027; dagens adgang til vipperne er ikke bekræftet."
};
const main=[["25 m bassin","lap",25],["Varmtvandsbassin","teaching",null]],full=[...main,["Spabad","leisure",null]];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s,seed){return same(s.location,[55.2515108,9.3136592])&&s.poolCount===undefined&&s.sources?.facts?.url===facts&&(seed&&same(shape(s),main)||same(shape(s),full));}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyVojens160(market,f,s,entry,time){
 const r=vojens160,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-06-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==directory||entry.facility.directory!==directory||!pin(s,false)||!pin(entry.section,true)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-05-31",guidance:r.guidance};return true;
}
