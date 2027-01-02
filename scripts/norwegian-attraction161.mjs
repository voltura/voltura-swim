import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.dyreparken.no/badelandet/";
const source="https://www.dyreparken.no/opplevelser/hoppetaarnet/";
export const dyreparkenTower161={
 sectionId:"no-badelandet-i-dyreparken",website,directory:"https://svom.no/svommehaller",
 destination:["Badelandet i Dyreparken","Badelandet i Dyreparken","4204","Badelandet i Dyreparken","Badelandet, Kardemomme By, Kristiansand, Norge","mixed",false],
 location:[58.1871986,8.146193],checkedAt:"2027-01-02T14:18:12.196Z",validTo:"2027-08-31",
 witnesses:[
  {url:source,checkedAt:"2027-01-02T14:18:11.273Z",digest:"0f77d9ff3e00e0de3d11f43348055563172f1fc9c2f5eea4a34d88688c9a573d",proof:"Utendørs Hoppetårnet; Her er det avsatser for hver halve meter."},
  {url:website,checkedAt:"2027-01-02T14:18:11.509Z",digest:"65f1965ee0765859ce94283d1071fc4f3da2baa247ecd7cbc4236409e5596dbf",proof:"Lagunen Beach Club – Megaløypa og hoppetårnet har aldersgrense 10 år, krever svømmedyktighet og minimumhøyde 120 cm."},
  {url:"https://www.dyreparken.no/historie/fire-nyheter-i-badelandet/",checkedAt:"2027-01-02T14:18:11.706Z",digest:"beb16ad152a8ed69a222a351bf23b1c79c76278d587c468ad1981b80aea2f539",proof:"Operator history identifies installed multi-level jumping tower next to Havbassenget."}
 ],
 guidance:"Det utendørs hoppetårnet ved Grashavet har faste avsatser for hver halve meter. Operatøren oppgir minst 10 år, minst 120 cm høyde og svømmedyktighet. Badelandet er sesongstengt fram til 1. mai 2027; sjekk dagsprogram, særskilt åpning og gjeldende regler før bruk. Gjelder den fysiske attraksjonen, ikke tilgjengelighet i dag."
};
const unknown=v=>v===undefined||same(v,{available:null});
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
function exact(s){return same(s.location,dyreparkenTower161.location)&&s.outdoorStatusRequired===true&&
 s.pools?.some(p=>p.name==="Havbassenget ute"&&p.kind==="lap"&&p.length===25)&&s.pools.some(p=>p.name==="Bølgen"&&p.kind==="leisure");}
export function applyDyreparkenTower161(market,f,s,entry,time){
 const r=dyreparkenTower161,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>r.validTo||
 !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
 f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section)||
 !unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:true,source:{url:source,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance};
 return true;
}
