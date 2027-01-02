// Final, renewed three-basin inventory, supported by current municipal rental photos.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const old="https://www.fritidivefsn.no/aktivitet/svommehall/";
const owner="https://kippermoen.no/artikler/velkommen-til-v%C3%A5re-nyrenoverte-basseng";
const rental="https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-06-30-vil-du-leie-plass-pa-torget";
const list="https://www.bookup.no/api/public/list/?clientId=undefined&configId=&DateFrom=&DateTo=&ClientIds%5B%5D=70237&SearchWord=Sv%C3%B8mmehallen&Config=&People=0";
const book="https://www.bookup.no/utleie/Index/6163";
const pic="https://prokomsaas.blob.core.windows.net/bookup/Private/ktqqavqakr/";
const checkedAt="2027-01-02T11:29:43.000Z";
const seedPools=[["25 m basseng","lap",25]];
const pools=[...seedPools,["Barnebassenget","leisure",undefined],["Terapibassenget","leisure",undefined]];
export const kippermoen154={
 sectionId:"no-kippermoen-idrettssenter",website:old,directory:old,checkedAt,
 destination:["Kippermoen folkebad","Vefsn kommune","1824","Kippermoen folkebad","Kippermovegen 30, 8661 Mosjøen","indoor",false],location:[65.8291804,13.2256478],seedPools,pools,
 witnesses:[
 {url:owner,checkedAt:"2027-01-02T11:29:41.867Z",digest:"77bacc4d814b5e12922925d8baf870d2303293de1a9adbd4582ab28f7ae6deaf",proof:"Post-renovation owner article published 10 March 2026 explicitly describes completed 25m main pool, shallow children's basin with fountain, therapy pool and slide. Three pool facilities described; springboards on main pool."},
 {url:rental,checkedAt:"2027-01-02T11:29:41.882Z",digest:"ceb25513c0ad694e2b03dce8bf7496d3dc62b1e69e0d97ae0a6996648fd8e27d",proof:"Vefsn municipality identifies public BookUp rental of Kippermoen facilities."},
 {url:list,checkedAt:"2027-01-02T11:29:42.116Z",digest:"62cf1bf84ebe9e85d484f0514621c8d09310a3e84317da47a9de2aa2ec8cd561",proof:"Active exact public object 6163 Kippermoen pool, address Kippermoevegen 36, Mosjøen, created 27 February and changed 29 May 2026 after renovation. Same three basins and detailed depths, warm-water pool ramp/lift, slide."}
 ],
 gallery:[
 {url:pic+"IMG_0031_43e536.JPG",source:book,bytes:4608867,sha256:"c62710c1158e81f67a1097bf3b83ab665a25e47e8ebe17078be6b3fc0c4cfb17"},
 {url:pic+"IMG_0034_811e7f.JPG",source:book,bytes:4591190,sha256:"3ea81f4e9dd4998cc3dec72d85a91713fa80bcf6322368370be4017e1669dcc7"},
 {url:pic+"IMG_0033_dab701.JPG",source:book,bytes:4736922,sha256:"872f72d5ecf72a092aa4764d7a11c6ebd2cf8db46bf17a519de4fce938f62a7b"},
 {url:pic+"IMG_0029_889b1a.JPG",source:book,bytes:5080038,sha256:"5d8d081ef4506613734e0544221e804f155f8b8800393dde8ba7219e026ddffb"},
 {url:pic+"IMG_0032_ed98e6.JPG",source:book,bytes:5359852,sha256:"6db34d67ebeba9af4d7ea513f69f5ef0b0270e9e4345580abbdad6138c5cd4d9"},
 {url:pic+"IMG_0030_bbb529.JPG",source:book,bytes:5506295,sha256:"38b1eb0ec8fe964fa122ab05e535952eacf983b462cfe6b3abd9d0dc6a54e89a"}
 ],
 guidance:"Kippermoens egen beskrivelse av det nyrenoverte anlegget i 2026 og kommunens utleiebilder dokumenterer hovedbasseng, barnebasseng med fontene og terapibasseng. Et eget varmt boblekar eller boblebasseng er ikke del av det dokumenterte anlegget. Fontenen i barnebassenget er ikke boblebad. Gjelder ikke vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."
};
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,seed){const r=kippermoen154,p=s.pools?.map(p=>[p.name,p.kind,p.length]);return same(s.location,r.location)&&Array.isArray(p)&&(s.poolCount==null||s.poolCount===p.length)&&!s.pools.some(p=>p.depth!==undefined||p.depthMaximum!==undefined)&&(same(p,seed?r.seedPools:r.pools)||!seed&&same(p,r.seedPools));}
export function applyKippermoen154(market,f,s,entry,time){
 const r=kippermoen154,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,false)||!geom(entry.section,true)||!unknown(s.amenities.hotTub)||!unknown(entry.section.amenities.hotTub))return false;
 s.amenities.hotTub={available:false,source:{url:owner,checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
