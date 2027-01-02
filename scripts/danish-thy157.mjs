import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.thyhallen.dk/aabningstider",url="https://www.thyhallen.dk/faciliteter/svoemmecenter",cdn="https://cdn2.gopublic.dk/thistedkommune/Media/";
export const thy157={
 sectionId:"dk-thyhallens-svoemmecenter",website,directory:"https://svomning.dk/haller/",destination:["Thyhallens Svømmecenter","Thyhallen","787","Thyhallens Svømmecenter","Lerpyttervej 50, 7700 Thisted","indoor",false],url,
 checkedAt:"2027-01-02T12:40:27.681Z",verifiedAt:"2027-01-02T12:42:00Z",digest:"6780ea4fdf2913582fc5a1ef9f5bc24bfd5e286b54b9aced73d8d422993591c0",
 scope:"Six pools including ambient outdoor 8×4m, two indoor pools with integrated bubbles or massage jets, only 1m and 3m flexible springboards on main 25m pool",
 photos:[
 {url:cdn+"638689942336794770/Lokaler-25-1600px.jpg",sha256:"71fafc524032555f8d141b24bc1b2717a71d35664f3fde7ec8f015f3a2395f52",scope:"1m and 3m springboards with visible fulcrums"},
 {url:cdn+"638803040626347676/Design%20uden%20navn%20(3).png",sha256:"f9c79ef5ed7a0810a4d9b59bec20aec70a43c6a44a3591e1e9fb29f0bde20c8e",scope:"Main hall and diving end"},
 {url:cdn+"638689942340202203/Lokaler-26-1600px.jpg",sha256:"adcb9a46268d99e4062beb201f89591b0758d4fa80fbf9c5f4f45984442ef34e",scope:"Family and child pools"},
 {url:cdn+"638803036954324750/Design%20uden%20navn%20(2).png",sha256:"a00c457cacefd8fd86f084e8d025b1aa05a15c9156f61af9a18cfa4d8c5fdf8f",scope:"Teaching pool"},
 {url:cdn+"638803042328466195/Design%20uden%20navn%20(4).png",sha256:"fc6ffa6a0f2fd34916a774aadfcbe7cc3412119969427ed00e224f6930097559",scope:"Wading pool"},
 {url:cdn+"638803045856064785/Design%20uden%20navn%20(6).png",sha256:"d24e71605573afced277d75b50fd7ef92429396e9431c75bc2b1491b1092dfe9",scope:"Therapy pool"},
 {url:cdn+"638876569496800934/6683A10B-80B2-47FC-9E2C-B60973AA11FD.jpeg",sha256:"d829d6cb12eedaf73605a3f29a1d627747123ed883a8057c67626e84a727063e",scope:"Outdoor seasonal basin"}
 ],
 fields:{
  hotTub:"Thy Hallens aktuelle fulde oversigt over seks bassiner og billeder adskiller bobler og vandturbiner i familiebassinet samt boblebænk og massageturbin i terapibassinet fra et særskilt spabad. Årstidsbassinet udendørs er et 8 × 4 m bassin, der følger udetemperaturen. Der er ikke et særskilt varmt spabad i denne dokumenterede svømmehal; de integrerede boblefunktioner er stadig til stede.",
  divingTower:"Thy Hallens komplette aktuelle oversigt beskriver 1 og 3 meter vipper i 25 m bassinet. Hallens egne fotos viser begge vipper med fleksible brædder og vippelejer samt hele springenden. Der er ikke et særskilt fast springtårn. Vipperne er fortsat til stede; kontroller springtider og personalets anvisninger."
 }
};
const pin=s=>same(s.location,[56.9677256,8.6981893])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25-meter bassin","lap",25],["Familiebassin",null,null],["Øvebassin","teaching",8],["Soppebassin",null,null],["Terapibassin",null,null],["Udendørs årstidsbassin",null,8]]);
const unknown=a=>a===undefined||same(a,{available:null});
const legacyTower=a=>same(a,{available:true,source:{url:website,checkedAt:"2026-12-11T09:00:00.000Z"}})||same(a,{available:null,source:{url:website,checkedAt:"2026-12-30T04:22:01.648Z"}});
export function applyThy157(market,f,s,entry,time){
 const r=thy157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 for(const [field,guidance]of Object.entries(r.fields)){
  const allowed=a=>unknown(a)||field==="divingTower"&&legacyTower(a);
  if(!allowed(s.amenities[field])||!allowed(entry.section.amenities[field]))continue;
  s.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};changed=true;
 }
 return changed;
}