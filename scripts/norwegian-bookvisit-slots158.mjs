import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {addDays,weekday} from "../src/availability.ts";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {fyriBooking158,romskogDayBooking158,romskogEveningBooking158,fyriOptions158} from "./norwegian-bookvisit-browser158.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from="2027-01-02",through="2027-01-31";
const fyri="https://fyrinorway.com/pool-club/",rom="https://romskogspa.no/dagspa/",romBookingList="https://book.romskogspa.no/our-extras/list?channelId=5f6ba67b-14d4-43de-889a-79a1cb542fc0";
const dateValid=s=>/^2027-01-\d\d$/u.test(s)&&s>=from&&s<=through&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export const bookvisit158=[
 {id:"no-fyri-pool-club",website:fyri,url:fyriBooking158,location:[60.86097696691249,8.53479582510142],
  destination:["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
  article:{checkedAt:"2027-01-02T12:47:55.218Z",title:"Pool Club in Hemsedal | Fýri Resort",digest:"2afe2b2b91bfaf9e1659b5d4063cd4fac305023a72bf20836ecf463990970f8f",rawDigest:"defaacc12fa05246b2f7d932d24abc98df97bc93bb7ea3ab07b64c2726580111",
   proof:["Not a guest, but in the mood for the Fýri feeling? Come for the day","children from 4 years (weekends only)","Your Pool Club time is set when you book"]},
  product:{checkedAt:"2027-01-02T12:48:09.621Z",rawDigest:"29159afe33ce0ea1c5659df63d0277980eaf0860784d1ab7bc988e868812dff5"},
  checkedAt:"2027-01-02T12:51:47.210Z",
  receipts:[
   ["2027-01-02",[],null],["2027-01-03",[],null],
   ["2027-01-04",["morning","day","evening"],"e52dd3355a8fb93aa52b6544e68752aad2fa2dcd21d9227309ae016351f46421"],
   ["2027-01-05",["morning","day","afternoon","evening"],"654ca2f001a70dbbfdeddf54d2d297a45c257acf3f544ef5484363bc51411c9b"],
   ["2027-01-06",["morning","day","afternoon","evening"],"1d3b7a112a14c96e349c4b5a852d053e84940dcdf3675fe7ec352e4cc1fd8485"],
   ["2027-01-07",["morning","day","evening"],"4b889ef3db8e8803c58111cc87e08dac85f6ad3de3a95d35b67e827decccfa72"],
   ["2027-01-08",["morning","day","afternoon","evening"],"734051e0f1c670b8a78e4b6997ad2fb22795aae3bed06968b5f165ee2a588814"]
  ]},
 {id:"no-romskog-spa",website:rom,url:romskogDayBooking158,extraUrl:romskogEveningBooking158,location:[59.7325785244814,11.743389795309259],
  destination:["Rømskog Spa","Rømskog Hotell Spa & Resort","3226","Rømskog Spa","Eikestadveien 95, 1950 Rømskog","mixed",true],
  article:{checkedAt:"2027-01-02T12:38:28.814Z",title:"Spa-pakker | Rømskog Hotell Spa & Resort",digest:"0706539ea0d528941e776d98b611692e94378ac8dee1d78c681e902774a52fff",rawDigest:"9fa6cc1067f55620ce1fcdb425b7015c8d9a5603a36a9d2a886caaeca8429a5d",
   proof:["Fire valgfrie timer i spa-avdelingen i tidsrommet kl 08.00–16.00","Tid: kl 14.00–20.00","Barn har kun tilgang til spa-området kl 08–16."]},
  checkedAt:"2027-01-02T12:52:43.379Z",
  receipts:[
   ["2027-01-02",["romEvening"],"1024ace71f94c0411626f4410b5c0645ce9e498c86638f68324a09b8c10731ff"],
   ["2027-01-03",["romDay","romEvening"],"09363b96a42ba3fdc19cca2a428044ff27170473c83ccb73818dec98877beec3"],
   ["2027-01-04",["romDay","romEvening"],"90ef9519b0d5c59290cc9946d297753082649658f44c8ebe0928ce591821c72b"],
   ["2027-01-05",["romDay","romEvening"],"ae68f54f962c53894a13418631c668b9db9b7274cc20743a28be7ca3ff6f8c2d"],
   ["2027-01-06",["romDay","romEvening"],"67498bfebc20297cf1cbbe32ebb8937df44013725c442f7c05d016e38113d60c"],
   ["2027-01-07",["romDay","romEvening"],"8e5bbb5e61a76016f7280ffe9f4fbdba6998b7ec52b0b5af96eb5bffb6476d7a"],
   ["2027-01-08",["romDay","romEvening"],"2041e82b4527074f81d4d96643b7eff1c4b145c861a40d5403cab4f4232486ca"]
  ]}
];
const fyKeys=fyriOptions158.map(x=>x.key),romKeys=["romDay","romEvening"];
const options={
 morning:{start:600,end:720,note:"Morning Daypass, kun utebassenget. Barn fra 4 år med voksen i helgene; minst én voksen 18+ per bestilling. Bekreft tilgjengelighet ved bestilling."},
 day:{start:780,end:960,note:"Daypass, fra 10 år med voksen. Minst én voksen 18+ per bestilling. Bekreft tilgjengelighet ved bestilling."},
 afternoon:{start:975,end:1155,note:"Afternoonpass, fra 10 år med voksen. Minst én voksen 18+ per bestilling. Bekreft tilgjengelighet ved bestilling."},
 evening:{start:1170,end:1380,note:"Eveningpass, fra 16 år med voksen. Minst én voksen 18+ per bestilling. Bekreft tilgjengelighet ved bestilling."},
 romDay:{start:480,end:960,note:"Dagspa med toretters lunsj: fire valgfrie timer i spaet innen kl. 08–16. Barn har kun adgang i dette tidsrommet. Bestill og bekreft dagens tilgjengelighet."},
 romEvening:{start:840,end:1200,note:"Kveldsspa med fireretters middag, annonsert tidsrom kl. 14–20. Barn har kun tilgang til spaområdet kl. 08–16. Bestill og bekreft dagens tilgjengelighet."},
};
function group(label,date,source,keys,bookingSlots){
 const week=Array.from({length:7},()=>null);
 week[weekday(date)]=keys.map(k=>({...options[k],restricted:true,publicBookable:true})).sort((a,b)=>a.start-b.start);
 return {label,kind:"swim",facilityOnly:true,...bookingSlots&&{bookingSlots:true},validFrom:date,validTo:date,week,notes:["Annonsert pakke med positiv offentlig booking ved siste kildekontroll. Ikke garanti for at ledige billetter fortsatt finnes."],source};
}
function fromRows(r,rows,checkedAt){
 const source={url:r.url,checkedAt},hours=[],isFyri=r.id==="no-fyri-pool-club";
 const valid=isFyri?fyKeys:romKeys;
 const extraSource=r.extraUrl&&{url:r.extraUrl,checkedAt};
 for(const {date,keys} of rows){
  if(!dateValid(date)||!Array.isArray(keys)||new Set(keys).size!==keys.length||keys.some(k=>!valid.includes(k)))throw Error("Invalid reviewed public date slots");
  if(isFyri){if(keys.length)hours.push(group("Daypass Pool Club",date,source,keys,true));}
  else{
   if(keys.includes("romDay"))hours.push(group("Dagspa – fire valgfrie timer",date,source,["romDay"],false));
   // The evening package is a distinct operator-defined time block. The
   // flexible daytime range is not misrepresented as one eight-hour slot.
   if(keys.includes("romEvening"))hours.push(group("Kveldsspa",date,extraSource,["romEvening"],true));
  }
 }
 return {hours,exceptions:[],...(extraSource&&{hoursSupplement:extraSource})};
}
export function reviewedBookvisit158(r){return fromRows(r,r.receipts.map(([date,keys])=>({date,keys})),r.checkedAt);}
function rowsMatch(r,section,source){
 if(!section.hours.length||section.hours.some(g=>g.source?.checkedAt!==source.checkedAt))return false;
 const rows=new Map();
 for(const g of section.hours){
  const date=g.validFrom;
  if(!dateValid(date)||date!==g.validTo||!Array.isArray(g.week)||g.week.length!==7)return false;
  const slots=g.week[weekday(date)];if(!Array.isArray(slots)||!slots.length)return false;
  const expected=g.label==="Daypass Pool Club"?fyKeys:g.label==="Dagspa – fire valgfrie timer"?["romDay"]:g.label==="Kveldsspa"?["romEvening"]:[];
  const keys=slots.map(s=>expected.find(k=>options[k].start===s.start&&options[k].end===s.end));
  if(keys.some(k=>!k))return false;
  const all=rows.get(date)??[];all.push(...keys);rows.set(date,all);
 }
 try{const p=fromRows(r,[...rows].sort(([a],[b])=>a.localeCompare(b)).map(([date,keys])=>({date,keys})),source.checkedAt);
 return same(section.hours,p.hours)&&same(section.exceptions,p.exceptions)&&same(section.sources.hoursSupplement,p.hoursSupplement);}
 catch{return false;}
}
function matches(r,f,s,at){
 if(f.id!==r.id||f.sections.length!==1||f.sections[0]!==s||s.id!==r.id||f.directory!==r.website||s.website!==r.website||s.reservationOnly!==true||
 !matchesNordicReviewPin(f,s,r.destination)||!same(s.location??null,r.location)||s.closure||s.nonPublicAccess&&s.nonPublicAccess!=="bookingRequired"||s.notices?.length||s.holidays?.length||s.statusRequired||s.outdoorStatusRequired)return false;
 const source=s.sources?.hours;if(!source)return false;
 if(source.url===r.website&&!source.checkedAt&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement&&!s.sources.booking)return true;
 return source.url===r.url&&Number.isFinite(Date.parse(source.checkedAt))&&Date.parse(source.checkedAt)<=at&&s.nonPublicAccess==="bookingRequired"&&same(s.sources.booking,source)&&rowsMatch(r,s,source);
}
function verifyArticle(r,html){
 const p=reviewedArticleFingerprint(html,r.website);
 if(p.title!==r.article.title||p.digest!==r.article.digest||r.article.proof.some(x=>!p.text.includes(x)))throw Error("Operator day spa programme changed");
 const $=load(html),normal=v=>v.replace(/\s+/gu," ").trim();
 const target=r.id==="no-fyri-pool-club"?r.url:romBookingList;
 if(!$("a[href]").toArray().some(a=>$(a).attr("href")===target&&!$(a).closest("[hidden],[inert],[aria-hidden=true i],template").length&&/Book Daypass Pool Club|Bestill din spa-pakke her/u.test(normal($(a).text()))))throw Error("Operator booking destination changed");
 // The exact Rømskog public product paths were bound through the named
 // Day & Evening Spa list during review; both product pages are verified
 // anew by the public browser collector. No redundant booking-list fetch.

}
function validatedRows(rows,first,last,allowed){
 if(!Array.isArray(rows)||rows.length!==Math.round((Date.parse(last)-Date.parse(first))/86400000)+1)throw Error("Incomplete BookVisit date edition");
 let date=first;
 for(const row of rows){if(row?.date!==date||!Array.isArray(row.keys)||new Set(row.keys).size!==row.keys.length||row.keys.some(k=>!allowed.includes(k)))throw Error("Unexpected BookVisit date result");date=addDays(date,1);}
 return rows;
}
function filterStarted(rows,checkedAt){
 const first=local.format(new Date(checkedAt)),parts=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(checkedAt)).map(p=>[p.type,p.value])),minute=Number(parts.hour)*60+Number(parts.minute);
 return rows.map(({date,keys})=>({date,keys:date===first?keys.filter(k=>k==="romDay"?minute<=720:options[k].start>=minute):keys}));
}
export async function collectBookvisit158(r,source,fetchImpl,{norwegianBrowser,canStartSource,sourceDeadline}){
 const at=Date.parse(source.checkedAt),first=local.format(new Date(at)),last=addDays(first,6)>through?through:addDays(first,6);
 if(!canStartSource()||source.url!==r.url||!dateValid(first)||at<Date.parse(r.checkedAt))throw Error("BookVisit edition or budget");
 const primary=await fetchNordicSource(r.website,{fetchImpl});
 if(!canStartSource())throw Error("BookVisit source budget exhausted");
 verifyArticle(r,primary);
 const cfg={first,last,canStartSource,sourceDeadline};
 let rows=validatedRows(await norwegianBrowser(r.url,"bookvisit","GET",cfg),first,last,r.extraUrl?["romDay"]:fyKeys);
 if(r.extraUrl){
  const eve=validatedRows(await norwegianBrowser(r.extraUrl,"bookvisit","GET",cfg),first,last,["romEvening"]);
  rows=rows.map((d,i)=>({date:d.date,keys:[...d.keys,...eve[i].keys]}));
 }
 return fromRows(r,filterStarted(rows,source.checkedAt),source.checkedAt);
}
export function norwegianBookvisit158Route(f,now){
 const r=bookvisit158.find(x=>x.id===f.id),at=now.getTime();
 if(!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>through)return;
 return {id:r.id,url:id=>id===r.id?r.url:undefined,extraUrl:r.extraUrl,through,
 matches:(f,s)=>matches(r,f,s,at),
 collectTimetable:(source,fetchImpl,ctx)=>collectBookvisit158(r,source,fetchImpl,ctx),
 applyAccess(s,parsed){s.nonPublicAccess="bookingRequired";s.sources.booking=parsed.hours[0].source.url===r.url?parsed.hours[0].source:{url:r.url,checkedAt:parsed.hours[0].source.checkedAt};}};
}
export function applyBookvisit158Receipt(candidate,reviewedSeed,checkedAt){
 if(candidate.market!=="no"||reviewedSeed?.market!=="no")return false;
 const at=Date.parse(checkedAt);let changed=false;
 for(const r of bookvisit158){
  if(!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at-Date.parse(r.checkedAt)>3*3600000||local.format(at)>through)continue;
  const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
  if(!f||!seed||!matches(r,f,f.sections[0],at)||!matches(r,seed,seed.sections[0],at))continue;
  const s=f.sections[0];if(s.hours.length||s.sources.hours.checkedAt)continue;
  const p=reviewedBookvisit158(r),source={url:r.url,checkedAt:r.checkedAt};
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,nonPublicAccess:"bookingRequired",sources:{...s.sources,hours:source,booking:source,...p.hoursSupplement&&{hoursSupplement:p.hoursSupplement}}});
  changed=true;
 }
 return changed;
}
