import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const host="https://vigirbyenpuls.dk/",website=host+"svoemmehaller/gellerupbadet/",url=host+"svoemmehaller/gellerupbadet/bassiner-sauna-omklaedning-og-opholdsrum";
export const gellerup157={
 sectionId:"dk-gellerupbadet",website,directory:"https://svomning.dk/haller/",destination:["Gellerupbadet","Aarhus Kommune","751","Gellerupbadet","Dortesvej 43, 8220 Brabrand","indoor",false],url,
 checkedAt:"2027-01-02T12:28:40.954Z",verifiedAt:"2027-01-02T12:30:25Z",digest:"6e2286ee7c1ed2e75df1c11a9989f7edd08ef3d50b3f435ace758d3f064fdecd",
 depthsCm:[155,80,60],gallery:{url:website.slice(0,-1),checkedAt:"2027-01-02T12:30:03.463Z",digest:"7c877c008191fd39ae800a982d3bd2cba65e66f1aed18b6a7e329c51c97f6434",image:{url:host+"media/zzpad0iw/gellerupbadets-bassiner.jpg",sha256:"f56fffb078621b437f8da66ecb687aad1f8f6b18f8dbdec532ddb3ed0f231743"}},
 guidance:"Aarhus Kommunes aktuelle oversigt viser Gellerupbadets svømmebassin (155 cm), børnebassin (80 cm) og babybassin (60 cm). Kommunens oversigtsfoto viser alle tre bassiner, den lille rutsjebane og almindelige bassintrapper, men intet fast hoppe- eller udspringstårn. Oplysningen gælder det eksisterende Gellerupbadet, ikke det kommende Familiebad. Den er ikke en tilladelse til udspring."
};
const pin=s=>same(s.location,[56.1595088,10.1357948])&&s.poolCount===undefined&&s.sources?.facts?.url==="https://svomning.dk/haller/haller_info.php?id=179&tilf=111"&&(same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m bassin","lap",25]])||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m bassin","lap",25],["Børnebassin","leisure",null],["Babybassin","leisure",null]]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applyGellerup157(market,f,s,entry,time){
 const r=gellerup157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}