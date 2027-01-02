import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from="2027-01-02",through="2027-01-31";
const rivieraMorning="https://hotelriviera.no/en/packages/riviera-morning-break",rivieraAfternoon="https://hotelriviera.no/en/packages/riviera-afternoon-break";
const farris="https://farrisbad.no/en/day-spa",sonSoft="https://sonspa.no/en/packages/soft-start",sonDay="https://sonspa.no/en/packages/daydream";
export const daySpa157=[
 {id:"no-farris-bad",website:"https://farrisbad.no/en/day-packages",url:farris,reviewedAt:"2027-01-02T12:39:09.133Z",location:[59.049709641063416,10.019720843104809],
 destination:["Farris Bad Spa","Farris Bad","3909","Farris Bad Spa","Fritzøe Brygge 2, 3264 Larvik","indoor",true],
 article:{title:"Day Spa at Farris Bad | Day Spa near Oslo | Farris Bad",digest:"8c38dc627364a04c605b0d9f2edfeb6650dfc7dc4723bc6fdad02b98b18e8c7c",rawDigest:"3958280a156c3d632d4b9a89d50f068a644d7328bf9d6e37f9c6b5689aadb37a",proof:["Day visit to the spa - every day.","ALL SPA VISITS MUST BE PRE-BOOKED!","spa access from 07:00-19:00 (every day)","Mon-Thu 6:00 PM-10:00 PM Fri-Sun 7:00 PM-11:00 PM","minimum age limit of 16 years"],bookingText:"From NOK 995,- per person",bookingPath:"/en/book/"}},
 {id:"no-son-spa",website:"https://sonspa.no/en/spa-and-fitness/day-spa",url:sonSoft,extraUrl:sonDay,reviewedAt:"2027-01-02T12:40:28.787Z",location:null,
 destination:["Son Spa","Son Spa","3216","Son Spa","Hollandveien 30, 1555 Son","mixed",true],
 article:{checkedAt:"2027-01-02T12:39:08.251Z",title:"Soft Start | Son Spa",digest:"f7409fe67c962bacdd9239bc8d163fed2eaaa1c18a83d4f2a86bd565ce753c04",rawDigest:"19ce144204d1366f3b4635eef9bfe8c701967ef3418e75208457cf7dcd67ec50",proof:["From 07:00 to 13:00","Saturday and Sunday: 795,- per person","Applies every day.","Age limit 16 years."],bookingText:"Book package",bookingPath:"/en/book"},
 extra:{checkedAt:"2027-01-02T12:40:28.787Z",rawDigest:"b9adce1f11e9f8c127e6f3ec8b0b631d814121134af24d4d9ce6cc9ac802f810",title:"Daydream | Son Spa",digest:"7b22f93847d28c6cded8196691d4fe3135cfdb8284f95222cc68c913c5e76247",proof:["From 10:00 to 19:00","Saturday and Sunday 895,- per person","access to the spa for five hours, and you choose the arrival time","Age limit 16 years."],bookingText:"Book package",bookingPath:"/en/book"},
 corroboration:{url:"https://sonspa.no/en/spa-and-fitness/day-spa",reviewedAt:"2027-01-02T12:39:08.666Z",digest:"fea726ff54c44452b7270cdd63c2d6f017f38e3a404d16f0ea19187b8d00803d",proof:"Public day packages for guests without hotel rooms, available daily; drop-in not offered Friday afternoon or Saturday. Named details explicitly include weekends."}},
 {id:"no-riviera-pool-wellness",website:"https://hotelriviera.no/en/day-spa",url:rivieraMorning,extraUrl:rivieraAfternoon,reviewedAt:"2027-01-02T12:47:55.092Z",location:[59.43928375235575,10.663257177786722],
 destination:["Riviera Pool & Wellness","Hotel Riviera","3103","Riviera Pool & Wellness","Bernt Ankers gate 2, 1534 Moss","mixed",true],
 article:{title:"Riviera Morning Break | Hotel Riviera",digest:"ddd8378cc7777a0b5a44cb1083b7fe519dd3830eb26cd3d4aedab2cc55db1118",rawDigest:"6ae6ef12d0b1c787972f364b68626576f79574b3c9055909e6816498cf414ee7",proof:["access to Riviera Pool & Wellness from 10 AM to 12 PM","Pool & Wellness is unattended during this time.","Pool & Wellness is available to guests aged 18 and over. Offered Monday to Sunday."],bookingText:"Book",bookingPath:"/en/book/",bookingPathOnly:true},
 extra:{checkedAt:"2027-01-02T12:47:54.974Z",title:"Riviera Afternoon Break | Hotel Riviera",digest:"40a8827b67a92a31461c6344a79024e1e2fbb61977dd483b4617b01ddc121b23",rawDigest:"8adf001ea06ad3aaa3afde95bdaf984d2829e13dfb0d2b3529d691b5ce192a9e",proof:["Riviera Pool & Wellness awaits from 3 PM to 5 PM.","Pool & Wellness is available to guests aged 18 and over. Offered Monday to Sunday."],bookingText:"Book",bookingPath:"/en/book/",bookingPathOnly:true},
 corroboration:{url:"https://hotelriviera.no/en/day-spa",reviewedAt:"2027-01-02T12:47:54.849Z",digest:"afa2be3b455070d23bed9a7dc838f7c74160df0a82119612d79477f110618cb1",rawDigest:"41b88c9890a6c8533afcac27bca841afc833ae2810d0a403076852fd2da2657b",proof:"Explicitly available to non-hotel guests. Separate restaurant meals before public bookable pool times. Evening package has dinner time but no exact pool window; not inferred."}}
];
function group(label,source,week,note){return {kind:"swim",label,facilityOnly:true,week,validFrom:from,validTo:through,source,notes:[note]};}
const days=(start,end,note)=>Array.from({length:7},()=>[{start,end,restricted:true,publicBookable:true,note}]);
export function daySpa157Programme(r,source){
 if(r.id==="no-farris-bad"){
  const dayNote="Premium Day Spa – bestilles på forhånd, 16 års aldersgrense. Dette er pakkens annonserte tidsrom, ikke ledig kapasitet eller spaets fulle åpningstid.";
  const eveningNote="Evening Spa – bestilles på forhånd, 16 års aldersgrense. Bekreft tilgjengelighet og eventuelle arrangementer.";
  return {hours:[group("Premium Day Spa",source,days(420,1140,dayNote),dayNote),
    group("Evening Spa",source,Array.from({length:7},(_,i)=>[{start:i<4?1080:1140,end:i<4?1320:1380,restricted:true,publicBookable:true,note:eveningNote}]),eveningNote)],exceptions:[]};
 }
 if(r.id==="no-riviera-pool-wellness"){
  const morningNote="Morning Break med frokost kl. 09–10 og Pool & Wellness kl. 10–12. 18-årsgrense; spaet er ubemannet i dette tidsrommet. Bestill pakken; ikke bekreftet ledig booking.";
  const afternoonNote="Afternoon Break med lunsj kl. 13 og Pool & Wellness kl. 15–17. 18-årsgrense. Bestill pakken; ikke bekreftet ledig booking.";
  const extraSource={url:r.extraUrl,checkedAt:source.checkedAt};
  return {hours:[group("Riviera Morning Break",source,days(600,720,morningNote),morningNote),
   group("Riviera Afternoon Break",extraSource,days(900,1020,afternoonNote),afternoonNote)],exceptions:[],hoursSupplement:extraSource};
 }
 const softNote="Soft Start med frokost – bestill pakken, 16 års aldersgrense. Annonsert tidsrom, ikke en bekreftet ledig booking.";
 const dayNote="Daydream med lunsj – fem timer med valgt ankomst innen det annonserte tidsrommet, 16 års aldersgrense. Bestill pakken; ikke bekreftet ledig tid.";
 const extraSource={url:r.extraUrl,checkedAt:source.checkedAt};
 return {hours:[group("Soft Start",source,days(420,780,softNote),softNote),
   group("Daydream",extraSource,days(600,1140,dayNote),dayNote)],exceptions:[],hoursSupplement:extraSource};
}
function prove(html,url,article){
 const fingerprint=reviewedArticleFingerprint(html,url);
 if(fingerprint.title!==article.title||fingerprint.digest!==article.digest||article.proof.some(x=>!fingerprint.text.includes(x)))throw Error("Named day spa programme changed");
 const $=load(html);
 const links=$("a[href]").toArray().filter(a=>$(a).text().replace(/\s+/gu," ").trim()===article.bookingText&&!$(a).closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template").length&&(!article.bookingPathOnly||new URL($(a).attr("href"),url).pathname===article.bookingPath));
 if(links.length!==1)throw Error("Day spa booking link missing or repeated");
 const u=new URL($(links[0]).attr("href"),url);
 if(u.origin!==new URL(url).origin||u.pathname!==article.bookingPath)throw Error("Day spa booking destination changed");
}
export function parseDaySpa157(r,html,source,id,extra){
 const at=Date.parse(source?.checkedAt);
 if(r.id!==id||source?.url!==r.url||!Number.isFinite(at)||at<Date.parse(r.reviewedAt)||local.format(at)>through)throw Error("Wrong day spa venue or edition");
 prove(html,r.url,r.article);
 if(r.extra)prove(extra,r.extraUrl,r.extra);
 return daySpa157Programme(r,source);
}
function matches(r,f,s,at){
 if(f.id!==r.id||f.sections.length!==1||f.sections[0]!==s||s.id!==r.id||f.directory!==r.website||s.website!==r.website||s.reservationOnly!==true||
 !matchesNordicReviewPin(f,s,r.destination)||!same(s.location??null,r.location)||s.closure||s.nonPublicAccess&&s.nonPublicAccess!=="bookingRequired"||s.notices?.length||s.holidays?.length||s.statusRequired||s.outdoorStatusRequired)return false;
 const source=s.sources?.hours;
 if(!source)return false;
 if(source.url===r.website&&!source.checkedAt&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
 if(source.url!==r.url||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>at)return false;
 const previous=daySpa157Programme(r,source);
 return same(s.hours,previous.hours)&&same(s.exceptions,previous.exceptions)&&same(s.sources.hoursSupplement,previous.hoursSupplement)&&s.nonPublicAccess==="bookingRequired";
}
export function norwegianDaySpa157Route(facility,now){
 const r=daySpa157.find(x=>x.id===facility.id),at=now.getTime();
 if(!r||!Number.isFinite(at)||at<Date.parse(r.reviewedAt)||local.format(now)>through)return;
 return {id:r.id,url:id=>id===r.id?r.url:undefined,extraUrl:r.extraUrl,through,
 matches:(f,s)=>matches(r,f,s,at),parse:(html,source,id,extra)=>parseDaySpa157(r,html,source,id,extra),
 applyAccess(s,parsed){s.nonPublicAccess="bookingRequired";s.sources.booking=parsed.hours[0].source;}};
}
// One reviewed observation can seed the originally empty programme without
// network in the staging comparator; future refresh still uses the strict parser.
export function applyDaySpa157Receipt(candidate,reviewedSeed,checkedAt){
 if(candidate.market!=="no"||reviewedSeed?.market!=="no")return false;
 const at=Date.parse(checkedAt);let changed=false;
 for(const r of daySpa157){
  if(!Number.isFinite(at)||at<Date.parse(r.reviewedAt)||at-Date.parse(r.reviewedAt)>3*3600000||local.format(at)>through)continue;
  const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
  if(!f||!seed||!matches(r,f,f.sections[0],at)||!matches(r,seed,seed.sections[0],at))continue;
  const s=f.sections[0];if(s.hours.length||s.sources.hours.checkedAt)continue;
  const source={url:r.url,checkedAt:r.reviewedAt},p=daySpa157Programme(r,source);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,nonPublicAccess:"bookingRequired",sources:{...s.sources,hours:source,booking:source,...p.hoursSupplement&&{hoursSupplement:p.hoursSupplement}}});
  changed=true;
 }
 return changed;
}
