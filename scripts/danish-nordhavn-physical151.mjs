import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://saunahouse.dk/en/locations/nordhavn";
export const nordhavnPhysical151={
 sectionId:"dk-sauna-house-nordhavn",website,directory:website,destination:["Sauna House Nordhavn","Sauna House","101","Sauna House Nordhavn","Dunkerquegade 31, 2150 København","indoor",false],location:[55.709484,12.596241],url:website,checkedAt:"2027-01-02T09:52:56.881Z",digest:"4e3393936bafa5f50c75295a1b1b9e9550f995c71a9f996b8f348d951480ee05",ownerCheckedAt:"2027-01-02T09:52:56.493Z",
 scope:"Location-specific whole ordinary membership/day-pass inventory: three saunas, cold-water zone, changing facilities and lounge; guided workouts are expressly activities, not a conventional gym floor.",
 danish:{url:"https://saunahouse.dk/lokationer/nordhavn",checkedAt:"2027-01-02T09:52:56.322Z",digest:"aa05498778a1f6dd0931a1edddc01e106bf165225948e577b0eee6fe03ddc666"},
 info:{url:"https://saunahouse.dk/en/info",checkedAt:"2027-01-02T09:52:56.682Z",digest:"a0f5d8cdf3776e8af8e9d1a5b2fe19b4263496771f408a256a06c8741734f449"},
 membership:{url:"https://saunahouse.dk/bliv-medlem-kbh",checkedAt:"2027-01-02T09:52:43.265Z",digest:"28287d5af4c6489ba2a28f45c87e292a2a195b15085db2db9d923e45f26ef6ee"},
 classes:{url:"https://saunahouse.dk/en/saunagus",checkedAt:"2027-01-02T09:52:56.881Z",digest:"6c833975f7c2bf5541e15f2e14e196f081adb43077f7f98e99369e33ef9f1196"},
 gallery:[
 {url:"https://saunahouse.dk/files/media/variants/1de68253f47a320e/poster-1080.webp",bytes:65290,sha256:"9d81d1fe988422c41ab6f7a6da0d9283193319c7c5479f90072048caeb82a561",caption:"Actual cold-plunge tub in wellness facility"},
 {url:"https://saunahouse.dk/files/media/variants/a16b73d90fa9a389/800.webp",bytes:73234,sha256:"dfcf7598aa942f78457791d44b9909be792b49636dc8cd703209158a6e2b66d1",caption:"Sauna interior"},
 {url:"https://saunahouse.dk/files/media/variants/9d637a66f7824e52/900.webp",bytes:38444,sha256:"145aac28c39e03ed8ec0dcb3982fb3ea3fa087be7356595f4654973de2c7f1f8",caption:"Changing facilities"},
 {url:"https://saunahouse.dk/files/media/variants/9fdedcf7ed746416/1080.webp",bytes:125284,sha256:"0aae6e69ed99f34d28e3e98793c12d35ba922808c74374149b0abc7f7e03ab33",caption:"Ordinary terrace/lounge"}],
 guidance:{
  hotTub:"Sauna House Nordhavn beskriver de ordinære medlems- og dagsfaciliteter som tre saunaer, et koldtvandsområde, omklædning og lounge. Koldtvandskar, kolde brusere eller havdyp er ikke varme spabade; der er ikke et varmt spabad i det beskrevne ordinære tilbud. Gælder Nordhavn, ikke kommende Aarhus Ø. Ny kontrol senest 30. juni 2027.",
  gym:"Sauna House Nordhavns almindelige faciliteter er tre saunaer, et koldtvandsområde, omklædning og lounge. De bookbare guidede yoga-, løbe- og bevægelsestilbud er særskilte aktiviteter, ikke et udstyret motionscenter til almindelig fri træning. Gælder kun Nordhavn og dets beskrevne saunaadgang. Ny kontrol senest 30. juni 2027."
 }
};
const r=nordhavnPhysical151,unknown=a=>a===undefined||same(a,{available:null});
function exact(s){return s.poolCount===undefined&&same(s.pools,[])&&same(s.location,r.location)&&s.sources?.facts?.url===website&&s.amenities.sauna?.available===true&&s.amenities.sauna?.source?.url===website;}
export function applyNordhavnPhysical151(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="dk"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section))return false;
 let changed=false;
 for(const field of ["gym","hotTub"])if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:false,source:{url:website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[field]};changed=true;}
 return changed;
}
