import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://fyzfit.dk/svoemning/",url="https://flipper-gudskov.dk/bassinet";
export const gudskov160={sectionId:"dk-gudskov-svoemmehal-fyzfit",website,url,checkedAt:"2027-01-02T14:02:34.186Z",verifiedAt:"2027-01-02T14:03:36Z",digest:"b3278931a50e4473125653639d9dea4bea3743f7882294910f2ede4a85040dbd",destination:["Gudskov Svømmehal · FyzFit","FyzFit Spa & Wellness","480","Gudskov Svømmehal · FyzFit","Grusgyden 66, 5450 Otterup","indoor",false],
 operator:{url:website,checkedAt:"2027-01-02T14:02:34.273Z",digest:"da92e703511437361be6d6318f326fd92809fee5d6fe8898840ba18d7c63ae47"},
 sauna:{url:"https://fyzfit.dk/saunagus/",checkedAt:"2027-01-02T14:02:34.599Z",digest:"8efee1c22f188579570add40f02a91abdd6a099043375e8602b804cf11963b25"},
 outdoor:{url:"https://gosauna.dk/saunagus/fyzfit-spa-wellness",checkedAt:"2027-01-02T14:03:35.790Z",digest:"33b564775fca286c9bc00176bd5d20faf8c40417ca72c181850818cc319cf9af"},
 privateHire:{url:"https://fyzfit.dk/leje-af-svoemmehal/",checkedAt:"2027-01-02T14:01:58.920Z",digest:"94e1dbd4a6bd2b88385bbc29d831dfcf05c39b2923045e36fbe3477164eb5611"},
 photos:[{sha256:"aa9b8b3d5b753c384be6a0f19dd498d466585a0bb23e75eda980fdd362521de1",scope:"Indoor lap pool at club page; low roof, single flexible springboard, corroborates exact deep-end listing."},{sha256:"a55c144feeca51687f9358faa6a0d083dadbb532ccf2f7e257dc7bad429c01da",scope:"Outdoor cooling basin with metal steps and deck, operator photo."},{sha256:"693b5269b832909a2e37b29ee3bb3e0bee2d331c6b4be979d4fd2002461b00d3",scope:"Operator-credited GoSauna photo of entire small rectangular outdoor cooling tank from sauna window."}],
 guidance:"Svømmeklubben Flipper beskriver ét 20 m indendørs bassin med fire baner; udstyret i den dybe ende er én 1-meter vippe og fire startskamler. Det særskilte gusområde har et lille udendørs afkølingsbassin, som ses med trappe og terrasse på operatørens fotos. Ikke et fast udspringstårn. Oplysningen gælder disse dokumenterede badeområder; den er ikke en tilladelse til udspring.",
 note:"Gudskov Svømmehal og cafeterialokale kan lejes til private arrangementer, og arrangøren må medbringe mad eller bestille den udefra. Det er ikke bekræftet, at der sælges cafévarer til almindelige svømmere."
};
const unknown=a=>a===undefined||same(a,{available:null});
function pin(s,seed){const p=s.pools?.[0];return s.location===undefined&&s.poolCount===undefined&&s.sources?.facts?.url===website&&s.pools?.length===1&&p.name==="Motionsbassin"&&p.kind==="lap"&&(seed&&p.length===undefined||p.length===20&&p.lanes===4&&p.lanesSource?.url===url);}
export function applyGudskov160(market,f,s,entry,time){
 const r=gudskov160,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!pin(s,false)||!pin(entry.section,true))return false;
 let changed=false;
 if(unknown(s.amenities.divingTower)&&unknown(entry.section.amenities.divingTower)){s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.privateHire.url)){s.visit.links.push({url:r.privateHire.url,title:"Privat leje af svømmehal og cafeterialokale"});changed=true;}
 return changed;
}
