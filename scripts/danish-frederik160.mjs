import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://idraet.frederikssund.dk/Svoemmehaller/Aabningstider",url="https://www.frederikssundswim.dk/team/233";
export const frederik160={sectionId:"dk-frederikssund-svoemmehal",website,url,checkedAt:"2027-01-02T14:07:20.772Z",verifiedAt:"2027-01-02T14:08:18Z",digest:"1d95156ba7f827afc94e27977e3b0522e4f12dfde83a781f2d5c2c37786c126f",destination:["Frederikssund Svømmehal","Frederikssund Idrætsanlæg","250","Frederikssund Svømmehal","Kornvænget 2c, 3600 Frederikssund","indoor",false],
 operator:{url:"https://idraet.frederikssund.dk/Svoemmehaller/Faciliteter",checkedAt:"2027-01-02T14:07:20.118Z",digest:"defe255b66b7e83f90ec6f67b24193191aee99e3eedaf022c83ee63e2f676a4b"},
 contractor:{url:"https://www.troldtekt.dk/referencer/sport/frederikssund-svoemmehal/",checkedAt:"2027-01-02T14:07:41.262Z",digest:"1284619b686a7dca40cd0b619fc2fc574afb76cea1ea48bd19752a5d43ef58c0"},
 locations:{url:"https://www.frederikssundswim.dk/lokationer",checkedAt:"2027-01-02T14:07:41.337Z",digest:"85f3d8d288d49a825019ca444708cd13ea6c94c7b1947e38c9d188e9501db65b"},
 contact:{url:"https://idraet.frederikssund.dk/Kontakt/Frederikssund-Svoemmehal",checkedAt:"2027-01-02T14:08:17.157Z",digest:"fd32baf4abd25220e06bd2423861cdf400d0e1841cdf4cb1f67c80e545dcf76d"},
 guidance:"Frederikssund Svømmeklub tilbyder tilmeldt babysvømning for 6–12 måneder med én voksen i Wellnessbassinet i Frederikssund ny svømmehal, mandag 16.30–17.00, 30. november 2026–8. marts 2027. Annonceret fuld kursuspris 700 kr. Holdet var fuldt ved kontrollen den 2. januar; spørg klubben om nye hold eller venteliste. Ikke offentlig svømmetid.",
 note:"Kommunens facilitetsoversigt og den færdige 2020-bygnings referenceside dokumenterer et særskilt modstrømsbassin til teknisk træning for konkurrencesvømmere og genoptræning. Mål, temperatur og adgang for almindelige badegæster er ikke bekræftet.",
 addressNote:"Kommunens og svømmeklubbens aktuelle besøgsadresse er Bonderupvej 2c, 3600 Frederikssund. Følg kommunens anvisning til Idrætsbyen ved ankomst; kortets fysiske bygningsplacering er uændret."
};
const main=[["25 m bassin","lap",25],["Familiebassin","leisure",null],["Wellnessbassin","leisure",null]],full=[...main,["Modstrømsbassin","teaching",null]],addition={name:"Modstrømsbassin",kind:"teaching",restricted:true};
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s,seed){return same(s.location,[55.8296093,12.0923267])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(seed&&same(shape(s),[])||[main,full].some(p=>same(shape(s),p)));}
// The old reviewed café scope used three old catalogue labels
// whereas the hot-tub review already accepted all four. Admit only the exact newer
// fourth record with its independent inventory provenance. This preserves
// the older assertions on a rebuilt catalogue without widening other venues.
export function exactFrederik160FourthPool(section){
 return section.id===frederik160.sectionId&&section.name===frederik160.destination[3]&&section.address===frederik160.destination[4]&&section.website===website&&section.environment==="indoor"&&pin(section,false)&&same(shape(section),full)&&same(section.pools[3],addition)&&same(section.sources.poolInventory,{url:frederik160.operator.url,checkedAt:frederik160.operator.checkedAt});
}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyFrederik160(market,f,s,entry,time){
 const r=frederik160,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!pin(s,false)||!pin(entry.section,true))return false;
 let changed=false;
 if(at<Date.parse("2027-03-09T00:00:00Z")&&unknown(s.amenities.babysim)&&unknown(entry.section.amenities.babysim)){s.amenities.babysim={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-08",guidance:r.guidance};changed=true;}
 const source={url:r.operator.url,checkedAt:r.operator.checkedAt};
 if(same(shape(s),main)&&(!s.sources.poolInventory||same(s.sources.poolInventory,source))){s.pools.push(structuredClone(addition));s.sources.poolInventory=source;changed=true;}
 if(Array.isArray(s.visit?.notes))for(const note of [r.note,r.addressNote])if(!s.visit.notes.includes(note)){s.visit.notes.push(note);changed=true;}
 if(Array.isArray(s.visit?.links))for(const [url,title] of [[r.operator.url,"Svømmehallens bassiner"],[r.contact.url,"Kommunens besøgsadresse"]])if(!s.visit.links.some(x=>x.url===url)){s.visit.links.push({url,title});changed=true;}
 return changed;
}
