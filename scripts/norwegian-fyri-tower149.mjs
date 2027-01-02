import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://fyrinorway.com/pool-club/";
export const fyriTower149={
 sectionId:"no-fyri-pool-club",website,directory:website,
 destination:["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
 location:[60.86097696691249,8.53479582510142],
 url:website,checkedAt:"2027-01-02T09:14:59.844Z",articleCheckedAt:"2027-01-02T09:14:05.490Z",digest:"defaacc12fa05246b2f7d932d24abc98df97bc93bb7ea3ab07b64c2726580111",
 proof:"Heated pools inside and out",
 construction:{url:"https://abinvest.no/prosjekter/fyri-resort-of-hemsedal",checkedAt:"2027-01-02T09:14:59.565Z",digest:"9bfda837c93c6980284aeab9e135a4a69d02f946e2f0b0bc1a54c84067646a19"},
 contractor:{url:"https://www.weber-norge.no/referanser/fyri-resort-en-perle-i-hemsedal",checkedAt:"2027-01-02T09:14:59.741Z",digest:"6e6c8cbcbdc534a74c5676c1e058f3726083ac5e00ccd0c16429e6e6f9a084c2"},
 skiStar:{url:"https://www.skistar.com/no/overnatting/fyri-hemsedal/",checkedAt:"2027-01-02T09:14:59.843Z",digest:"26205c22efe5e213d48b5a927603b0bd24ac62965e49290a56a2fe3095390061"},
 tourism:{url:"https://hemsedal.com/f%C3%BDri-resort-of-hemsedal/f%C3%BDri-pool-club",checkedAt:"2027-01-02T09:14:25.200Z",digest:"93b802f1ab4b2e9eda9d637b504e6f6660ddeaae8f43b2f4cb8396b099efe13a"},
 gallery:[
  {url:"https://fyriresort.com/wp-content/uploads/2025/11/fyri-resort-hemsedal-fjellhotell-utendors-pool-norge.webp",bytes:150448,sha256:"4db1a45a04a2feef2197923a934bb3b1e671bf146dd6b2cdc1e2429681a7d2ca"},
  {url:"https://fyriresort.com/wp-content/uploads/2025/09/Pool-club-6.jpg",bytes:215569,sha256:"93998d53c8e01423a3a0d21e5692a6c5e12e945350a543ebf30574bc48b82ff3"},
  {url:"https://hemsedal.com/imager/images/Bedrifter/F%C3%BDri-Resort-of-Hemsedal/12982/20-fyri-resort-hemsedal-pool-club-gallery-food_67aac0b38b5099d9c61f81ede08c1f0e.webp",bytes:64870,sha256:"5acb127d10d4a04359e38ad339053a37bba0db6561eb2c17d439ece75ca68f6a"},
  {url:"https://hemsedal.com/imager/images/Bedrifter/F%C3%BDri-Resort-of-Hemsedal/368223/DJI_0662_67aac0b38b5099d9c61f81ede08c1f0e.webp",bytes:88956,sha256:"043399b65b1e93a8008ce2d71f33e2d33bbc3fd0012dde20a9645f019f5f81de"},
  {url:"https://hemsedal.com/imager/images/Bedrifter/F%C3%BDri-Resort-of-Hemsedal/110645/953A7349_67aac0b38b5099d9c61f81ede08c1f0e.webp",bytes:62412,sha256:"054ffbe2d6e94fb51b56ca9340328b66f3709c3e86fb85f5d7c43f36573a8ed4"},
  {url:"https://hemsedal.com/imager/images/Bedrifter/F%C3%BDri-Resort-of-Hemsedal/110637/953A7347_67aac0b38b5099d9c61f81ede08c1f0e.webp",bytes:59170,sha256:"b4645213a77e9319247223570276cd1b277063892a3ecf4c4de9146b8bca025d"}
 ],
 guidance:"Fýri Resort, byggherren og SkiStar dokumenterer dei to ordinære bassenga, eitt inne og eitt ute. Dei aktuelle bassengfotoa frå Fýri og Hemsedal si reiselivside viser basseng ved peis, solsenger og møblerte bassengkantar, med trappetrinn og utan eige fast heva stupetårn. Gjelder ordinær Pool Club, ikkje reglar for stuping, løyve, tryggleik eller dagens drift. Ny kontroll seinast 30. juni 2027."
};
function exact(s){
 const p=s.pools;
 return s.poolCount===undefined&&p?.length===2&&p[0].name==="Innebasseng"&&p[0].kind==="leisure"&&p[1].name==="Utebasseng"&&p[1].kind==="leisure"&&same(s.sources?.poolMeasurements,{url:website,checkedAt:"2026-12-12T10:55:33.538Z"});
}
const unknown=value=>value===undefined||same(value,{available:null});
export function applyFyriTower149(market,f,s,entry,time){
 const r=fyriTower149,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
   !exact(s)||!exact(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
