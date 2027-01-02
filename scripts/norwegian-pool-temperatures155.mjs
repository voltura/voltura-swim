// Named pools: current participant/provider, official operator profile and recent federation meet receipts.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const dir="https://svom.no/svommehaller";
const gaustad="https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/gaustadbadet-svoemmehall/";
const gaustadProfile="https://www.govserv.org/NO/Fredrikstad/214931878570881/Gaustadbadet-Fredrikstad";
const elvet="https://www.nittedal.kommune.no/artikkel/folkebadet";
const elvetSource="http://www.nittedalbabysvomming.no/hakadalsbadet/";
const elvetProfile="https://www.govserv.org/NO/Skytta/1510076599263859/Folkebadet-Nittedal";
const lier="https://www.lier.kommune.no/kultur-og-fritid/lierhallen/";
const lierProfile="https://www.localgymsandfitness.com/NO/Lier/142564366368109/Sv%C3%B8mmehallen-i-Lier";
const lierPlan="https://www.lier.kommune.no/politikk-og-samfunnsutvikling/samfunnsutvikling/anleggsplan-fysisk-aktivitet-friluftsliv-idrett/";
const kongs="https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall";
const med="https://www.medley.no/dokumenter/innbydelser/";
const checkedAt="2027-01-02T11:42:44.000Z",validTo="2027-06-30";
const gaustadPools=[{name:"Svømmebasseng",length:25,kind:"lap"}];
const elvetPools=[{name:"Treningsbasseng",length:25,kind:"lap",width:12.5},{name:"Opplæringsbasseng",length:12.5,kind:"teaching",width:9.5}];
const lierPools=[{name:"Svømmebasseng",length:25}];
const kongsPools=[{name:"Svømmebasseng",length:25,kind:"lap",width:12.5}];
export const poolTemperature155=[
 {sectionId:"no-gaustadbadet",website:gaustad,directory:dir,checkedAt,
 destination:["Gaustadbadet","Fredrikstad kommune","3107","Gaustadbadet","Lervikveien 9, 1626 Fredrikstad","indoor",false],location:[59.26612205849393,10.773155623684769],seedLocation:[59.2229,10.9419],seedPools:gaustadPools,pools:gaustadPools,
 witnesses:[
 {url:gaustad,checkedAt:"2027-01-02T11:40:28.317Z",digest:"1fc0584fb48e7f9c1a907e0991e11de3cc2a4b9f6dd16f30ef8719309338eef9",proof:"Exact current municipal public bath, one pool and bath access."},
 {url:gaustadProfile,checkedAt:"2027-01-02T11:39:27.416Z",digest:"52ac929164693bda8bcbcc250111301cfa4927def9b34cdd0c9504e9972e0149",proof:"Mirrored operator public profile, same Lervikveien 9, 25m pool at 28 degrees; active 2026 operator posts."},
 {url:"https://www.barnasnorge.no/aktiviteter/gaustadhallen-svommehall",checkedAt:"2027-01-02T11:39:53.298Z",digest:"f1a798e4db40a143803db47200559d1486248f10299da6b2edc345beab4443ec",proof:"Separate venue listing confirms approximately 28 degrees at the 25m Gaustad basin. Do not copy its outdated hours or prices."}
 ],
 temps:[["temperatureApproximate",28,gaustadProfile]],note:"Den gjengitte badehallprofilen oppgir ca. 28 °C for 25-metersbassenget på Gaustadbadet. Dagens vanntemperatur kan variere; opplysningen gjelder ikke Kongstenbadet."},
 {sectionId:"no-elvetangenbadet",website:elvet,directory:elvet,checkedAt,
 destination:["Elvetangenbadet","Nittedal kommune","3232","Elvetangenbadet","Sloraveien 9, 1488 Hakadal","indoor",false],location:[60.11217413796914,10.849942524894919],seedPools:elvetPools,pools:elvetPools,
 witnesses:[
 {url:elvet,checkedAt:"2027-01-02T11:39:27.490Z",digest:"c1a5a4a78bbf11b4646ca5560b509d0885ec42660ad510f38b6dc25d85dbb66c",proof:"Exact municipal public bath two named pools."},
 {url:"https://www.gif-svomming.no/sv%C3%B8mmehaller",checkedAt:"2027-01-02T11:39:27.306Z",digest:"573efd21bd0f7450a33ebd0b2d44633ecabf90048690e500d8a23dd694b046c9",proof:"Exact local swimming club matches both basin kinds, address Sloraveien 9 and moving floor."},
 {url:elvetSource,checkedAt:"2027-01-02T11:39:53.293Z",digest:"4023a404c79eccdb1deace713cb9c7dbbaf6fa468117dd2afe45489779b2f76d",proof:"Primary Nittedal swimming provider, HTTP receipt because its TLS certificate is invalid; exact Elvetangen school small adjustable-floor basin approximately 30°C and large 25m basin around 28°C; same site footer gives Sloraveien 9."},
 {url:elvetProfile,checkedAt:"2027-01-02T11:39:27.406Z",digest:"a2a030ed200bf19cc990ac9a14ae5914770f7b35a21db5822f86ed51f45ac48a",proof:"Independent copy of the exact municipal swimming operator public profile confirms 25m basin 28°C and 12.5m basin 30°C."}
 ],
 temps:[["temperatureApproximate",28,elvetProfile],["temperatureApproximate",30,elvetProfile]],note:"Nittedal Svømming og Livredning oppgir ca. 28 °C i det store treningsbassenget og ca. 30 °C i det mindre opplæringsbassenget; folkebadets publiserte profil bekrefter dette. Aktuell vanntemperatur kan variere."},
 {sectionId:"no-lier-svommehall",website:lier,directory:dir,checkedAt,
 destination:["Lier svømmehall","Lier kommune","3312","Lier svømmehall","Jensvollveien 44, 3400 Lier, Norge","indoor",false],location:[59.7598463,10.2377353],seedPools:[],pools:lierPools,
 witnesses:[
 {url:lier,checkedAt:"2027-01-02T11:40:27.764Z",digest:"292600c120b198f0e2bbd0f06112c7b84cc06bb45330b6e12d3c115bf8bed33f",proof:"Exact active owner public bath destination."},
 {url:lierPlan,checkedAt:"2027-01-02T11:39:53.518Z",digest:"a1107cf4ee10c903141d6084a5190a4a61788893cf634ee11b69636dd44b7784",proof:"Municipal adopted 2022–26 plan identifies existing Lierhallen pool and explicitly describes lower weekday and higher weekend water temperature for swimming vs rehab."},
 {url:lierProfile,checkedAt:"2027-01-02T11:40:28.214Z",digest:"0706bb6cde0704da55af5ac82893498a67b9d6fd686b4d952b3ad0eacaad2369",proof:"Mirror of operator public profile and updates through 2 November 2026; explicitly gives 28–29 weekday and 31–32 weekend, own trim room with exercise machines available for bath guests. Do not use the older printed tariffs/hours in profile."},
 {url:"https://www.krogsveen.no/kjope/boliger-til-salgs/3DB8B6C8-3062-4E01-A09E-E6D7E6D07DA6",checkedAt:"2027-01-02T11:42:43.458Z",digest:"94a0b178f3421bea86a303af5ac288a8c0b0bf664bd10bd925793a7139be03c3",proof:"Independent recent local listing corroborates same Lierhallen swimming and sports hall's own trim room."}
 ],
 temps:[["temperature",[28,32],lierProfile]],note:"Badehallens gjengitte profil oppgir 28–29 °C midt i uken og 31–32 °C lørdag og søndag. Kommunens anleggsplan bekrefter at helgevannet varmes opp for rehabilitering. Sjekk aktuell temperatur og eventuelle særprogram før besøk.",
 gym:{available:true,source:{url:lierProfile,checkedAt},validTo,guidance:"Badehallens gjengitte profil beskriver trimrommet i Lierhallen med treningsapparater for badegjester. Avklar adgang, åpningstid og eventuell aldersgrense med svømmehallen; dette er ikke opplysninger om separat Reistad Arena."}},
 {sectionId:"no-kongsberg-svommehall",website:kongs,directory:kongs,checkedAt,
 destination:["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false],location:[59.6715924,9.6420318],seedPools:kongsPools,pools:kongsPools,
 witnesses:[
 {url:kongs,checkedAt:"2027-01-02T11:39:27.550Z",digest:"7537d2a9d6f4b35c5c40d8da14dafbbcf11b673702e5128b38658bee2bedcc46",proof:"Current municipal 25 x 12.5m pool at Glabak 14."},
 {url:med+"2026/Oktober/20261010BergkamerateneBergmannsvOmI.pdf",checkedAt:"2027-01-02T11:41:11.855Z",digest:"ec8dc118082878c89bc6bc2ce5b9dea92398c52694efcba90977f87bdb5c8235",proof:"Exact October 2026 NSF-approved Bergmannsvøm invitation, Glabak 14, 25m six lanes, water approximately 27°C."},
 {url:med+"2026/Januar/20260117BergkamerateneBergkameratenerekruttstevneI.pdf",checkedAt:"2027-01-02T11:41:12.076Z",digest:"a46cdce9834fcd35ead8e661612ce0b086ce12248c5685bde45043c31449c3bd",proof:"Same Kongsberg exact pool January 2026 event, approximately 28°C."},
 {url:med+"2027/Januar/20270116BergkamerateneBKRekruttstevneI.pdf",checkedAt:"2027-01-02T11:43:53.933Z",digest:"13af049b82307885275d9f2ba64dcd324ec559eb27fcf977f01a3b3c3d9b9b6f",proof:"Exact forthcoming January 2027 organizer event confirms same 25m six-lane Kongsberg pool and approximately 28°C."}
 ],
 temps:[["temperatureRangeApproximate",[27,28],med+"2026/Oktober/20261010BergkamerateneBergmannsvOmI.pdf"]],note:"BK-Svømming beskriver 25-metersbassenget med ca. 27 °C ved oktoberstevnet 2026 og ca. 28 °C ved januarstevnet 2026. Dette er publiserte stevneverdier, ikke garanti for temperatur ved dagens folkebad."}
];
const unknown=v=>v===undefined||same(v,{available:null});
const tempFields=["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureMaximum","temperatureApproximate","temperatureRangeApproximate"];
function bare(p){const c={...p};for(const k of tempFields)delete c[k];return c;}
function geom(s,r,seed){return (same(s.location,r.location)||same(s.location,r.seedLocation))&&Array.isArray(s.pools)&&
 (s.poolCount==null||s.poolCount===s.pools.length)&&
 (same(s.pools.map(bare),seed?r.seedPools:r.pools)||!seed&&same(s.pools.map(bare),r.seedPools));}
export function applyPoolTemperatures155(market,f,s,entry,time){
 const r=poolTemperature155.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true))return false;
 let changed=false;
 if([...s.pools,...entry.section.pools].every(p=>tempFields.every(k=>p[k]===undefined))){
  if(!s.pools.length)s.pools=structuredClone(r.pools);
  for(const [i,p] of s.pools.entries()){const [field,value,url]=r.temps[i];p[field]=value;p.temperatureSource={url,checkedAt};}
  if(!s.visit?.notes?.includes(r.note)){s.visit={...s.visit,notes:[...(s.visit?.notes??[]),r.note]};}
  changed=true;
 }
 if(r.gym&&unknown(s.amenities.gym)&&unknown(entry.section.amenities.gym)){s.amenities.gym=structuredClone(r.gym);changed=true;}
 return changed;
}
