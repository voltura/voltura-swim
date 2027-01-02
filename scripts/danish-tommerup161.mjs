import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://fyrtaarntommerup.dk/svoem-leg/",directory="https://svomning.dk/haller/";
export const tommerup161={sectionId:"dk-fyrtaarn-tommerup-svoemmehal",website,url:website,directory,checkedAt:"2027-01-02T14:21:16.219Z",verifiedAt:"2027-01-02T14:24:30Z",digest:"14fd979b65e506518f460be544c8e4e5fe50f589c96dc3080b3a66ac6230407b",destination:["Fyrtårn Tommerup Svømmehal","Fyrtårn Tommerup","420","Fyrtårn Tommerup Svømmehal","Tallerupvej 85, 5690 Tommerup","indoor",false],
 independent:{url:"https://www.visitfyn.dk/fyn/oplevelser/fyrtaarn-tommerup-svoemmehal-gdk678944",checkedAt:"2027-01-02T14:21:16.834Z",digest:"826e1c48d66672d904bdb0a66d03a9362722fdbf927f846d9ebd40fc91589ec7"},
 photos:[{sha256:"24d77b79d0c206857bbf8a8992247a0774c223d0d97f2bad9d6ece20df0f4743",scope:"Main hall with 25m swimming pool."},{sha256:"e49f838120b6d25aecc8031d69859af99620760cf0d6360e00dffcfbe0a2bfcd",scope:"Warm-water basin entry stairs and part of rectangular basin."}],
 guidance:"Fyrtårn Tommerup beskriver præcis to bassiner i svømmehallen: 25-meterbassinet og et særskilt 12-meter varmtvandsbassin med 80 cm dybde. De øvrige vådfaciliteter er dampbad og almindelige saunaer. VisitFyn bekræfter denne bassinoversigt. Der er ikke et særskilt varmt boblebad i den dokumenterede almindelige svømmehal; det varme bassin er fortsat tilgængeligt efter hallens aktuelle regler."
};
const main=[["25 m bassin","lap",25]],addition={name:"Varmtvandsbassin",kind:"teaching",length:12,depth:[0.8,0.8]},full=[...main,[addition.name,addition.kind,addition.length]];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s){return same(s.location,[55.3402282,10.1812082])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&[main,full].some(p=>same(shape(s),p));}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyTommerup161(market,f,s,entry,time){
 const r=tommerup161,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==directory||entry.facility.directory!==directory||!pin(s)||!pin(entry.section))return false;
 const source={url:r.url,checkedAt:r.checkedAt};
 if(s.sources.poolInventory&&!same(s.sources.poolInventory,source))return false;
 let changed=false;
 if(same(shape(s),main)){s.pools.push(structuredClone(addition));s.sources.poolInventory=source;changed=true;}
 if(unknown(s.amenities.hotTub)&&unknown(entry.section.amenities.hotTub)){s.amenities.hotTub={available:false,source,validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 return changed;
}
