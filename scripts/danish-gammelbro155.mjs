import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://gammelbro.dk/oplevelser/badeland/";
export const gammelbro155={
 sectionId:"dk-gammelbro-camping-badeland",website,destination:["Gammelbro Camping Badeland","Gammelbro Camping","510","Gammelbro Camping Badeland","Gammelbrovej 62, 6100 Haderslev","indoor",false],
 url:"https://gammelbro.dk/praktisk/prisliste/",checkedAt:"2027-01-02T11:55:07.473Z",digest:"1db5fef832cbeeb3941baca83b76bab2a5b222e6b3c1a33af67c34d141a68abb",
 corroboration:{url:"https://www.dcu.dk/da/campingpladser/gammelbro-camping",checkedAt:"2027-01-02T11:55:34.136Z",digest:"9e1f4007518fbcc6b6c3c34c1a1046883c0b043c028baf718dbddf6d27dcf034"},
 opening:{url:"https://gammelbro.dk/om-os/aabningstider/",checkedAt:"2027-01-02T11:55:07.856Z",digest:"d4d8f03dd589f7cb8054565f2797b13fd72632d6f286dd46dc96e6721f279183"},
 winter:{url:"https://gammelbro.dk/praktisk/faq/",checkedAt:"2027-01-02T11:55:07.765Z",digest:"bc40fa7f92f358dcf7349a462f7d8151a46182a2d731c35765592daf864bb5d9"},
 guidance:"Gammelbro Campings prisliste 2027 har sauna som en særskilt campingaktivitet til 50 DKK. Dansk Camping Union angiver sauna blandt faciliteterne på samme adresse Gammelbrovej 62. Saunaens placering, åbningstider, booking og adgang for badelandets dagsgæster er ikke oplyst; spørg campingpladsen. Saunaen er ikke dokumenteret som en inkluderet del af badelandsbilletten.",
 note:"Badelandet er sæsonlukket ifølge operatørens åbningstidsside, kontrolleret 2. januar 2027. Campingpladsen har vintercamping, men oplyser, at svømmehallen er lukket om vinteren. Præcis genåbningsdato for selve badelandet i 2027 er ikke oplyst; spørg campingpladsen, før du tager af sted."
};
const pin=s=>s.poolCount===undefined&&same(s.location,[55.250772,9.710945])&&s.sources?.facts?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m bassin","lap",25]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applyGammelbro155(market,f,s,entry,time){
 const r=gammelbro155,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.corroboration.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 if(unknown(s.amenities.sauna)&&unknown(entry.section.amenities.sauna)){s.amenities.sauna={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 if(at<Date.parse("2027-02-01T00:00:00Z")&&Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.url)){s.visit.links.push({title:"Campingpladsens prisliste 2027",url:r.url});changed=true;}
 return changed;
}
