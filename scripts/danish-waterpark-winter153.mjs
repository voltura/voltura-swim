import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const sand="https://www.sandagernaes.dk/dagsgaest/",sandHours="https://www.sandagernaes.dk/praktisk/info/aabningstider/",sandPool="https://www.sandagernaes.dk/aktiviteter/badeland/",has="https://firstcamp.dk/destinationer/hasmark-strand-fyn/badeland",sam="https://feriecentersamso.dk/aktiviteter/",samPool=sam+"gratis-aktiviteter/";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
export const waterparkWinter153=[
 {id:"dk-sandager-naes-badeland",website:sand,url:sandHours,destination:["Sandager Næs Badeland","Sandager Næs Camping","420","Sandager Næs Badeland","Strandgårdsvej 12, 5610 Assens","outdoor",false],statusRequired:true,checkedAt:"2027-01-02T10:43:13.617Z",through:"2027-05-04",
  closure:{url:sandHours,from:"2027-01-02",to:"2027-05-04",text:"Badelandet er sæsonlukket. Operatørens tre aktuelle sider angiver åbning 5. maj 2027; daglige tider uden for højsæsonen er ikke bekræftet."},
  pages:[{url:sandHours,digest:"5853c9569c8a21c0c4f153c5f1dbd51666cb3957432a56baf0b4207ad10fb7b8",proof:"Badeland Åbningsperiode: 5. maj til 11. september 2027"},
   {url:sandPool,digest:"b1b21c9238c32eec6020042c98e15c90bbad8f9ee23c92b9b43d1c0b9acc4b0f",proof:"Badelandet er åbent fra den 5. maj til og med den 11. september."},
   {url:sand,digest:"58f8d49c756bbc868ed024f8b8762d4c5f4e3493b73b918626da0206f3fa4be5",proof:"Badelandet er åbent fra den 5. maj til og med den 11. september."}]},
 {id:"dk-hasmark-strand-badeland",website:has,url:has,destination:["Hasmark Strand Badeland","First Camp","480","Hasmark Strand Badeland","Strandvejen 205, 5450 Otterup","indoor",false],statusRequired:false,checkedAt:"2027-01-02T10:43:00.727Z",through:"2027-03-18",
  closure:{url:has,text:"Badelandet har vinterlukket til og med 18. marts 2027.",from:"2026-11-08",to:"2027-03-18"},
  pages:[{url:has,digest:"714a91c7d88d48b4ed97c2f81c7f6f05a093cc5cd8abc3e7fcdab869a659b7bf",proof:"Badelandet har vinterlukket 8/11 2026 – 18/3 2027."}]},
 {id:"dk-feriecenter-samso",website:sam,url:sam,destination:["Camping og Feriecenter Samsø","Camping og Feriecenter Samsø","741","Camping og Feriecenter Samsø","Kåsenvejen 5, 8305 Samsø","outdoor",false],statusRequired:false,checkedAt:"2027-01-02T10:44:16.343Z",through:"2027-05-31",
  closure:{text:"Poolen er sæsonlukket. Se feriecentrets aktivitetskalender.",url:sam,from:"2026-09-01",to:"2027-05-31"},
  pages:[{url:sam,digest:"3d652c67297c876e22a72bb48609ca9e424e81155a99e8b5b8a1db4bf6a377ab",proof:"Swimmingpool 16 meter i diameter, vanddybde 140 cm. og 70 cm. og opvarmet af solpaneler. Åben fra 1. juni til 31. august."},
   {url:samPool,digest:"2055e0ca3d1ca1e14f7b4c8de2477ec992b250cf0fd1509360ff37ca4b933f6c",proof:"Poolen er åben fra 1. juni til 31. august."}]}
];
export function verifyWaterparkWinter153(page,fingerprint){
 if(fingerprint.digest!==page.digest||!fingerprint.text.includes(page.proof))throw Error("Reviewed waterpark closure source changed");
}
export function danishWaterparkWinter153Route(f,now){
 const r=waterparkWinter153.find(x=>x.id===f.id),at=+now;
 if(!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(now)>r.through||local.format(now)<r.closure.from)return;
 const matches=(facility,s)=>{
   if(facility.id!==r.id||facility.sections?.length!==1||facility.sections[0]!==s||s.id!==r.id||s.website!==r.website||facility.directory!==r.website||
     !matchesNordicReviewPin(facility,s,r.destination)||Boolean(s.outdoorStatusRequired)!==r.statusRequired||s.memberSwimming||
     s.hours.length||s.exceptions.length||s.holidays.length||s.notices?.length||s.sources?.hoursSupplement||s.sources?.specialHours||
     !same(s.sources?.hours,{url:r.website,checkedAt:""}))return false;
   if(!s.closure&&!s.sources.status)return r.id==="dk-sandager-naes-badeland";
   return same(s.closure,r.closure)&&(!s.sources.status&&r.id==="dk-feriecenter-samso"||
       s.sources.status?.url===r.url&&Number.isFinite(Date.parse(s.sources.status.checkedAt))&&Date.parse(s.sources.status.checkedAt)<=at);
 };
 return {id:r.id,url:r.url,through:r.through,statusOnly:true,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==r.url||!Number.isFinite(Date.parse(source.checkedAt))||
     Date.parse(source.checkedAt)<Date.parse(r.checkedAt)||local.format(new Date(source.checkedAt))>r.through)throw Error("Waterpark seasonal closure ownership changed");
   for(const p of r.pages)verifyWaterparkWinter153(p,reviewedArticleFingerprint(await fetchNordicSource(p.url,{fetchImpl}),p.url));
   // Current closure only; do not renew or infer a future weekly timetable.
   return {hours:[],closure:structuredClone(r.closure),identity:{name:r.destination[0],address:r.destination[4]}};
 }};
}
