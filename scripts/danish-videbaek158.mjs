import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const host="https://kraftvaerket-videbaek.dk/",website=host+"traen-bevaeg-dig/svoemmehal/",url=host+"om-kraftvaerket/organisation-vedtaegter-regnskab/",media=host+"wp-content/smush-webp/2026/09/";
export const videbaek158={
 sectionId:"dk-kraftvaerket-videbaek-svoemmehal",website,directory:"https://svomning.dk/haller/",destination:["Kraftværket Videbæk Svømmehal","Kraftværket Videbæk","760","Kraftværket Videbæk Svømmehal","Vestervang 28, 6920 Videbæk","indoor",false],url,
 checkedAt:"2027-01-02T13:16:43.098Z",verifiedAt:"2027-01-02T13:17:30Z",digest:"1727241593c55b4072aee6abe20f0e0a1c2b23760e668b55ea195d91fbb71119",
 owner:{url:website,checkedAt:"2027-01-02T13:16:23.772Z",digest:"5290529f75992cca3d4618b529a46b9f181eeaf933e34ff3af5400565e779ade"},
 rebrand:{url:host+"om-kraftvaerket/fra-vifc-til-kraftvaerket/",checkedAt:"2027-01-02T13:16:23.820Z",digest:"a4b313dc2757270fac6284dd73a586e3e3ba0a67b77657493af186a46c345d45"},
 photos:[{url:media+"20260929-FOM-7392-1024x683.jpg.webp",sha256:"0f70684ff122bdd0a80c140f99e640dddd4e6da39a712a8600d42a722d9dbcda",scope:"Distinct square diving basin at tower and flexible boards, separated from 25m lap basin"},{url:media+"20260929-FOM-7423-1024x683.jpg.webp",sha256:"37e1d880a9c20d7360bba911b1c55dc28f61c2ab90da6c77054d92578994f5df",scope:"Full long axis showing separate main and diving basins and separate small child basin left behind tables"},{url:media+"20260929-FOM-7416-1024x683.jpg.webp",sha256:"4326f3642494981d874aa6346ff31b159b4cbce48bff567929e65685aa977ed7",scope:"Opposite lap basin and waterslide side"},{url:media+"20260929-FOM-7396-1024x683.jpg.webp",sha256:"81db8bf6d0c1c5a11eb000846f90eabbb4b56bf5846cb5d44adabbffbfb06612",scope:"Opposite diving basin side, the two main basin perimeters and no separate spa in the room"}],
 additions:[{name:"Udspringsbassin",kind:"diving"},{name:"Børnebassin",kind:"leisure"}],
 guidance:"Kraftværkets egen aktuelle facilitetsbeskrivelse og fotos fra september 2026 viser det afgrænsede svømmerum med 25 m bassin, særskilt udspringsbassin og et lille børnebassin, samt sauna som anden facilitet. Der ses ikke et særskilt varmt boblebad på det dokumenterede badeområde. Svømmehallen er midlertidigt lukket; kontrollér genåbning og aktuelle faciliteter hos operatøren.",
 note:"Kraftværket dokumenterer et særskilt udspringsbassin med udspringstårn og et separat børnebassin ved siden af svømmebassinet. Mål og vandtemperaturer i de to ekstra bassiner er ikke bekræftet. Genåbning efter den offentliggjorte lukkedato 29. januar 2027 er ikke bekræftet."
};
const main=[["25 m bassin","lap",25]],full=[...main,["Udspringsbassin","diving",null],["Børnebassin","leisure",null]];
const shape=s=>s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);
const pin=s=>same(s.location,[56.091697,8.613293])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&[main,full].some(p=>same(shape(s),p));
const unknown=a=>a===undefined||same(a,{available:null});
export function applyVidebaek158(market,f,s,entry,time){
 const r=videbaek158,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 if(same(shape(s),main)&&(!s.sources.poolInventory||same(s.sources.poolInventory,{url:r.url,checkedAt:r.checkedAt}))){s.pools.push(...structuredClone(r.additions));s.sources.poolInventory={url:r.url,checkedAt:r.checkedAt};changed=true;}
 if(unknown(s.amenities.hotTub)&&unknown(entry.section.amenities.hotTub)){s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.url&&x.title==="Børnebassin og udspringsbassin hos Kraftværket")){s.visit.links.push({url:r.url,title:"Børnebassin og udspringsbassin hos Kraftværket"});changed=true;}
 return changed;
}
