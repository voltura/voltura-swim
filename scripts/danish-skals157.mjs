import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.skalsidraetscenter.dk/",url=website+"svommehal";
export const skals157={
 sectionId:"dk-skals-idraetscenter",website,directory:"https://svomning.dk/haller/",destination:["Skals Idrætscenter","","791","Skals Idrætscenter","Kærvej 9, 8832 Skals","indoor",false],url,
 checkedAt:"2027-01-02T12:38:14.454Z",verifiedAt:"2027-01-02T12:39:15Z",digest:"69566a9efb2be41a701f9d40a24d460ff143d22b82ca98ef3cde5d4a27e4fec5",
 galleryContext:{digest:"084ad3a86aae19b45c4f62a8bf2a53c9be607e0204850e47c3e1ee01a48e21a0",scope:"Same swimming-hall gallery groups svh1–5.png, omk1–2.png, Sauna.png"},
 image:{url:website+"images/nicepage-images/Sauna.png",sha256:"31cf3e42ae1afee39122c4b17d9bd8dd0aef041d0bb6d72f62e0522490598e1f",scope:"Wooden sauna benches and electric rock heater"},
 audit:{url:"https://godadgang.dk/faktaark/skals-idraetscenter-svoemmehal-14115/data",checkedAt:"2027-01-02T12:38:14.495Z",digest:"13626cc467fd1fca9bda6db431f3a50b3fdca9ded38718aebc3efd3452cc12ff",scope:"Same two-basin swimming hall"},
 guidance:"Skals Idrætscenters aktuelle svømmehalsside viser en sauna med træbænke og stenovn i det samme billedgalleri som svømmehallens to bassiner og omklædningsrum. Saunaens aktuelle driftstid, adgangsregler og eventuelle særskilte betaling skal bekræftes med centret."
};
const pin=s=>same(s.location,[56.5556049,9.4064463])&&s.poolCount===undefined&&[website+"svommehal/abningstider","https://svomning.dk/haller/haller_info.php?id=212&tilf=111"].includes(s.sources?.facts?.url)&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m bassin","lap",25],["Varmtvandsbassin",null,null]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applySkals157(market,f,s,entry,time){
 const r=skals157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.sauna)||!unknown(entry.section.amenities.sauna))return false;
 s.amenities.sauna={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}