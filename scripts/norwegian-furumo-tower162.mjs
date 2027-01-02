import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://furumo-svommehall.no/",url=website+"om-oss-2/";
const architect="https://nilstveit.no/prosjekter/svommehall-og-idrett/furumo-svommehall/",photoSite="https://nilstveit.no/wp-content/uploads/2023/11/";
export const furumoTower162={
 sectionId:"no-furumo-svommehall",website,url,checkedAt:"2027-01-02T14:46:11.336Z",validTo:"2027-06-30",
 destination:["Furumo svømmehall","Furumo svømmehall","3316","Furumo svømmehall","Furumoveien, 3360 Geithus","indoor",false],
 location:[59.939,9.963],
 witnesses:[
  {url,checkedAt:"2027-01-02T14:46:09.756Z",digest:"f5651544a8a0c134bd7209d6dfec9ec573d0557ad49f2df4dbd9e69e21c6e00a",proof:"Current operator complete wet facility inventory: 25m pool, 12.5m pool, whirlpool, one flexible 1m diving board and 39m slide. No other diving installation described."},
  {url:architect,checkedAt:"2027-01-02T14:46:09.997Z",digest:"b6d4d811ed86204fef20d86b7951dbaacecf37642dc6a50a761b048bfe2e7bbc",proof:"Original architect documents built Modum municipal facility, exact address, two basins and slide, unchanged design at 30th anniversary. Multiple photos of main pool perimeter and slide stair; no fixed elevated diving platform."},
  {url:"https://www.drammen.no/opplev-drammensregionen/furumo-svommehall-p6351543",checkedAt:"2027-01-02T14:46:10.435Z",digest:"329ec7e3f82fba7942b33dc02ae78a8b47a5c9f52766036b284f74235e9833dd",proof:"Regional destination listing confirms exact address, slide and diving board; overview photo covers wet room and shows flexible board by starting blocks."}
 ],
 photos:[
  {url:photoSite+"IMG_8756-Edit.jpg",bytes:23628725,digest:"59aa182181c43efdc72df3bd30a0a4c2d08aa2326508487fe86aab3a2fa6a1d9"},
  {url:photoSite+"IMG_8740-Edit-Edit-min-789x1024.jpg",bytes:101418,digest:"61def5bb088530382d9f4498f4f00b974a8f4289825ebbec41342300b25c4155"},
  {url:photoSite+"IMG_8727-min-786x1024.jpg",bytes:136736,digest:"8369cca2bb5a2c39250ddb8d3e4c855cfa608b8c90883d108f23975d9fb9df3b"},
  {url:photoSite+"IMG_8775-Edit.jpg",bytes:17585528,digest:"91df1ef1d9656b5c78c4bde6ff8a82b9c58bea338ee67d33b2592419ad4c4066"},
  {url:photoSite+"IMG_8772.jpg",bytes:20839100,digest:"2ce9738791fd088ca5e1503ea2fecc1c20a140fc7bfeee5ff82806936a3382ab"},
  {url:photoSite+"IMG_8790.jpg",bytes:16069996,digest:"c9b98d0abf5685b7a1cedeed3dedfe95332bbc4c079ec525ec6b3bda1e270f34"},
  {url:"https://www.drammen.no/imageresizer/?action=ProductDetailProElite&image=%2Fdmsimgs%2FSkjermbilde_2022-08-15_kl._15.14.50_343830039.png",bytes:313747,digest:"98e4b6ab232de4e27168dd3e10833d036564f949c52df48e2dccd3c35f965ff9"}
 ],
 guidance:"Furumo oppgir ett 1 m sviktbrett. Anleggets komplette bassengoversikt, arkitektens bilder og regional turistinformasjon viser dette ved 25-metersbassenget; den høye trappen går til vannsklia. Ingen separat fast hevet stupeplattform i de dokumenterte bassengrommene. Gjelder fysisk fast stupetårn, ikke regler, sikkerhet eller dagens tilgjengelighet for sviktbrettet."
};
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const unknown=a=>a==null||same(a,{available:null});
function exact(s){return same(s.location,furumoTower162.location)&&s.pools?.some(p=>p.name==="Svømmebasseng"&&p.kind==="lap"&&p.length===25)&&s.pools.some(p=>p.name==="12,5 m basseng"&&p.length===12.5);}
export function applyFurumoTower162(market,f,s,entry,time){
 const r=furumoTower162,at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>r.validTo||f.sections.length!==1||f.sections[0]!==s||
 !isNordicReviewDestination(market,f,s,entry,r,time)||f.directory!=="https://badelandene.no/badeland/"||entry.facility.directory!==f.directory||!exact(s)||!exact(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance};
 return true;
}
