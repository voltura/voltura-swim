import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// The municipality's complete four-pool inventory and post-compilation
// photographs from the architect, owner and pool safety installer describe
// the same finished ordinary swimming hall. A flexible board isn't a tower.
const website="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oerestad-svoemmehal";
export const oerestadTower150={
 sectionId:"dk-oerestad-svoemmehal",website,directory:"https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller",
 destination:["Ørestad Svømmehal","Københavns Kommune","101","Ørestad Svømmehal","Hannemanns Allé 30A, 2300 København","indoor",false],
 url:website,checkedAt:"2027-01-02T09:22:38.373Z",
 owner:{checkedAt:"2027-01-02T09:18:38.250Z",digest:"56aae117cc7d4778e2122d8b46afa39ae47bbbc5b48e985384aca20eb619b2d4",
 proof:"25m bassin med 10 baner; dybde 1,1 - 3,5m; 1 m vippe; den dybe ende muliggør spring fra 1-meter vippe"},
 architect:{url:"https://nordicarch.com/dk/projects/arenakvarteret-skole",checkedAt:"2027-01-02T09:21:43.211Z",digest:"3a8cb09cd0a842ae4ce7ffc10e1e3302c8b97b534f0088ae2d71bbab4f48a371"},
 gallery:[
 {url:"https://i1.vrs.gd/nordic/uploads/images/Laura_Stamer_1N9A2203.jpg?width=800&height=534&quality=80&crop=2398%2C1601%2C1%2C0",sha256:"b7d155dad6ca05783415de4c9a4982c17b22f6306625939726056a29ea35cfb9",bytes:98505,caption:"Indoor swimming pool in a spacious building with high windows and exposed steel trusses"},
 {url:"https://i1.vrs.gd/nordic/uploads/images/Laura_Stamer_1N9A2336.jpg?width=800&height=534&quality=80&crop=2398%2C1601%2C1%2C0",sha256:"69c2eee917b304be3afaae81f3c41619e2afd20e7ccb3f2d05cc06469bbd1eea",bytes:95167,caption:"Indoor swimming pool with lap lanes, starting blocks, and windows along one side"},
 {url:"https://svoemkbh.kk.dk/sites/default/files/styles/hero_desktop_fallback/public/2026-12/16-9_1.jpg?itok=Prfz9XDg",sha256:"b68edc2805a7618c7abfd93725e3e417d3a9ac504d267577237fda14be0e17d3",caption:"Owner's hero photograph shows flexible board"},
 {url:"https://angeleye.tech/wp-content/uploads/2026/11/15-12-2026-AngelEye-LinkedIn_FB-1200x627-px-1-1024x535.png",sha256:"5ff52107ed51d3e158dfe54ff89a320ba445fd34608cb9997243130ca84677d0",bytes:517200,caption:"Shallow warm water pool"}
 ],
 installer:{url:"https://angeleye.tech/us/us-arena-skole-og-fritid-copenhagen/"},
 opening:{url:"https://svoemkbh.kk.dk/nyheder/oerestad-svoemmehal-aabner",checkedAt:"2027-01-02T09:18:38.472Z",digest:"3e331c64bd26bff07c83a93d4bb93191cc11d8d2673cbe7efc4ae8aea55a1fed"},
 guidance:"Ørestad Svømmehals fire dokumenterede bassiner og de færdige bassinfotos fra arkitekten, kommunen og bassinleverandøren viser én 1 m fleksibel vippe ved motionsbassinet og ingen fast udspringsplatform. Varmtvands-, undervisnings- og soppebassinerne er højst 1,2 m dybe. Dette er ikke et udsagn om åbning, brug af vippen eller tilladelse til udspring. Ny kontrol senest 30. juni 2027."
};
const r=oerestadTower150;
const prior={available:null,source:{url:website,checkedAt:"2026-12-30T08:40:10.287Z"}};
const unknown=a=>a===undefined||same(a,{available:null})||same(a,prior);
const pinnedSource=(source,at)=>source?.url===website&&Date.parse(source.checkedAt)>=Date.parse("2026-12-07T18:34:10.479Z")&&Date.parse(source.checkedAt)<=at;
function exact(s,at){
 const pools=s.pools;
 if(s.poolCount!==undefined||pools?.length!==4||!pinnedSource(s.sources?.poolMeasurements,at))return false;
 for(const [name,kind,length,t] of [["Motionsbassin","lap",25,26.6],["Undervisningsbassin","teaching",10.4,28.5],["Soppebassin","leisure",4.5,28.5],["Varmtvandsbassin","leisure",6.15,33.9]]){
  const found=pools.filter(p=>p.name===name&&p.kind===kind&&p.length===length&&same(p.temperature,[t,t])&&pinnedSource(p.temperatureSource,at));
  if(found.length!==1||name==="Motionsbassin"&&(found[0].lanes!==10||!pinnedSource(found[0].lanesSource,at)))return false;
 }
 return true;
}
export function applyOerestadTower150(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="dk"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,at)||!exact(entry.section,at)||
   !unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
