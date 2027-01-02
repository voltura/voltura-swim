import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://rudersdal.dk/kultur-og-fritid/svoemmehaller/rundforbi-svoemmehal",directory="https://svomning.dk/haller/";
export const rundforbi160={sectionId:"dk-rundforbi-svoemmehal",website,directory,url:website,checkedAt:"2027-01-02T13:59:00.247Z",verifiedAt:"2027-01-02T13:59:31Z",digest:"56b48e8e818f2ae316fa79a001036fa5a585a9ae0e92bea0238fc07e68036e45",destination:["Rundforbi Svømmehal","Rudersdal Kommune","230","Rundforbi Svømmehal","Egebækvej 118, 2850 Nærum","indoor",false],
 facility:{url:"https://rudersdal.dk/kultur-og-fritid/idraetsanlaeg/rundforbi-idraetsanlaeg",checkedAt:"2027-01-02T13:58:27.658Z",digest:"7aed94caf84c297023d4938ac9f8459538920aa8e7d89c67af42ce9e346d2463"},
 architect:{url:"https://www.arkitekturbilleder.dk/bygning/rundforbihallen",checkedAt:"2027-01-02T13:59:30.501Z",digest:"6e239ec464fcdff7fb8d63db2927bed5d63b0bfe2ec5d2dc216e5e583b6c5dac"},
 photos:[{sha256:"24def285cdcecd49c587caf224fe2737e4fa09f114d08ab0d9e554a04b6786",scope:"Main lap basin along axis from springboard end, long edges and far wall."},{sha256:"52d0aea4e0bfcf3c56430186ce8d1539027cc1e04acff8392d5abb8017f54835",scope:"Opposite view showing family basin adjoining main pool and the full pool hall."},{sha256:"726663b505466c12e90c55567c5a2f273ece139a3d2ab248315215363377a331",scope:"Main pool opposite side, springboards and perimeter."},{sha256:"6e98003d4a16f508588b21272c0dd9e8c34b1e18e4f2eb4a4e75611064eb3e81",scope:"Temporary inflatable activity and springboard end under mural; no fixed platform."}],
 diving:"Rudersdal Kommune angiver præcis en 1-meter og en 3-meter vippe ved 25-meterbassinet. Kommunens aktuelle fotos viser begge vipper og hele bassinhallen fra modsatte ender. Intet fast udspringstårn. Den oppustelige forhindringsbane er ikke et fast tårn. Dagens adgang til vipperne er ikke bekræftet.",
 hot:"Kommunens afgrænsede aktuelle bassinoversigt omfatter 25-meterbassinet og familiebassinet, vist sammen i hallens fotos. Ingen separat varm boblepool eller badetønde i dette dokumenterede almindelige bassinområde. Det betyder ikke, at familiebassinet ikke har varmt vand, og siger ikke noget om midlertidigt udstyr.",
 note:"Rundforbi Idrætsanlæg har også et særskilt indendørs vægttræningslokale. Kommunen oplyser, at godkendte foreninger kan låne lokaler og private kan leje mod betaling. Kontakt idrætsanlægget om adgang og eventuel booking af netop træningslokalet; adgang er ikke dokumenteret som en del af svømmehallens billet."
};
const main=[["25 m bassin","lap",25]],full=[...main,["Familiebassin","leisure",null]];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
function pin(s,seed){return same(s.location,[55.8256478,12.5423741])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(seed&&same(shape(s),main)||same(shape(s),full));}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyRundforbi160(market,f,s,entry,time){
 const r=rundforbi160,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==directory||entry.facility.directory!==directory||!pin(s,false)||!pin(entry.section,true))return false;
 let changed=false;
 for(const [key,guidance] of [["divingTower",r.diving],["hotTub",r.hot]])if(unknown(s.amenities[key])&&unknown(entry.section.amenities[key])){s.amenities[key]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.facility.url)){s.visit.links.push({url:r.facility.url,title:"Vægttræningslokale i idrætsanlægget"});changed=true;}
 return changed;
}
