import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.idrottscenter.com/simhall/";
export const godbyTower150={sectionId:"ax-alands-idrottscenter",website,directory:website,destination:["Ålands Idrottscenter","Ålands Idrottscenter","060","Ålands Idrottscenter","Bärvägen 5, 22410 Godby","indoor",false],location:[60.224562,19.979174],url:website,checkedAt:"2027-01-02T09:39:13.361Z",digest:"fd9634cf8b731150c0dd99d936219730b16c683af5c3d545dd83e831ae2c1734",ownerCheckedAt:"2027-01-02T09:38:42.417Z",
 proof:"Complete inventory: motionsbassäng 1,2–1,8 m, undervisningsbassäng 1,2–1,6 m, barnbassäng 0,4–0,8 m.",
 tourism:{url:"https://visitaland.com/upplev/aktiv-utomhus/sport/",checkedAt:"2027-01-02T09:39:13.361Z",digest:"b771b4f32215fa23497a9e92a4d58736ff4d24d0d2be956469718c9f6b0af825"},
 booking:{url:"https://book.visitaland.com/alands-idrottscenter",checkedAt:"2027-01-02T09:39:11.409Z",digest:"2064eaa55c95431029f2af4c3a0eae12e03c02f0ed0d4992b9d07d940c157f52"},
 gallery:[
 {url:"https://visitaland.com/cdn-cgi/image/width=480,dpr=1.5,quality=80,format=auto/https://visitaland.wntr.io/uploads/2022/04/alands-idrottscenter-simhall-m18a7622m18a7622-scaled.jpg",bytes:55069,sha256:"505a20307245d596ff78c5eb2aac771cb447caafd40b3564844ccdea49831419",caption:"Main pool from starting block end, opposite deck and long sides"},
 {url:"https://images.citybreak.com/image.aspx?ImageId=26051600&width=1440&crop=1&scale=downscaleonly",bytes:192303,sha256:"3e64df7a064da47347af6d8ac8a1e49684126c96e1cc4333d0fa2cfa8be59f41",caption:"High resolution same main pool and surrounding deck"},
 {url:"https://images.citybreak.com/image.aspx?ImageId=26051598&width=1440&crop=1&scale=downscaleonly",bytes:144996,sha256:"a434b494baa76bfa1d3dec41441e71a54c4f5e76b068062adf0242efb14552a5",caption:"Starting block and lane deck from water level"}],
 guidance:"Ålands Idrottscenter beskriver samtliga tre bassänger: motionsbassäng med högst 1,8 m djup, terapibassäng med högst 1,6 m och barnbassäng med högst 0,8 m. Visit Ålands färdiga bassängbilder visar motionsbassängen med startpallar och flyttbar hinderbana, utan fast upphöjt hopptorn vid bassängkanterna. Barnbassängens rutschkana är inte ett hopptorn. Uppgiften avser den fasta anläggningen, inte tillåtelse att hoppa eller dagens drift. Ny kontroll senast 30 juni 2027."
};
const r=godbyTower150;
const unknown=a=>a===undefined||same(a,{available:null});
function exact(s){
 const p=s.pools;
 if(s.poolCount!==undefined||p?.length!==3||!same(s.location,r.location)||s.sources?.poolMeasurements?.url!==website)return false;
 return [["Motionsbassäng","lap",[1.2,1.8]],["Terapibassäng","teaching",[1.2,1.6]],["Barnbassäng","leisure",[0.4,0.8]]].every(([name,kind,depth])=>p.filter(a=>a.name===name&&a.kind===kind&&(a.depth===undefined||same(a.depth,depth))&&a.temperatureSource?.url===website&&(name!=="Motionsbassäng"||a.length===25&&a.lanes===8&&a.lanesSource?.url===website)).length===1);
}
export function applyGodbyTower150(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="ax"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+03:00")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
