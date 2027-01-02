import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {addDays,weekday} from "../src/availability.ts";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const from="2027-01-02",through="2027-01-31",checkedAt="2027-01-02T13:21:23.363Z";
const oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const dateValid=s=>/^2027-01-\d\d$/u.test(s)&&s>=from&&s<=through&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const title="Drop-in – individuell bestilling";
const note="Individuell plass i 90 minutters fellesbadstue, bestill i operatørens kalender. Oppført ledig ved siste kildekontroll, ikkje garanti for at ledige billettar framleis finst. Gjelder ikkje privat leie.";
const fullKjole=Array.from({length:10},(_,i)=>480+i*90);
const fullSus=Array.from({length:11},(_,i)=>390+i*90);
export const flake159=[
 {id:"no-kjole-haet",website:"https://hellandbadstue.no/",seedHours:"https://hellandbadstue.no/",asset:"8391acf2-715f-4d41-9242-518e41ccd00d",assetName:"Kjøle Hæt",capacity:10,privatePriceType:"step",
 destination:["Kjøle Hæt","Helland badstuforening","1535","Kjøle Hæt","Hagneset, 6390 Vestnes","indoor",true],
 operatorProof:{title:"Hellandbadstue.no Vestnes Møre og Romsdal",rawDigest:"bc941434a46a980bd4b8af1c498e2d82f0fd5d605507585ca10bca6c3e83d037",checkedAt:"2027-01-02T13:20:02.585Z",text:["KJØLE HÆT","KAN NÅ OGSÅ BESTILLES FOR 1 PERSON","ordinær pris kr 200"]},
 receipt:[
 ["2027-01-02",[1020,1110,1200,1290],"6b2b426f30376ae80e2e97f9b7ab7ec7c0d3dc83cf60076082ab344a9c9a0b5c"],
 ["2027-01-03",fullKjole,"37e26c7b9f14df2d7a305b591929213a8dfb965e89a8aefba265eb62f40e2119"],
 ["2027-01-04",fullKjole,"c14c2bdf556f64fe6291ba57284d96ae8bbca1c756ecd9a8440a34635b36ccaf"],
 ["2027-01-05",fullKjole,"941a2e30d5d4e2217882a6800dfbc71a5db0c0fde23ee3e901e65f66ce8c020e"],
 ["2027-01-06",fullKjole,"259a8c8c90dd3ce90b64e1e3955408965f0d472a09734dd266f365f6ed48c8a5"],
 ["2027-01-07",fullKjole,"12f09a5c6b8745ce92d871b99c7ae32b685cd79d39d835071276749b96acddbc"],
 ["2027-01-08",fullKjole.filter(x=>x!==930),"9760283accca345ee85a20d1691ba2a79ffdc3fb19d9e1db205ccf6e2147cfb4"]
 ]},
 {id:"no-sus-sauna-vestnes",website:"https://sussauna.no/asset/vestnes",seedHours:"https://sussauna.no/",asset:"a1f118a8-66f4-4f6b-a141-dffc2124c9a3",assetName:"Vestnes",capacity:10,privatePriceType:"fixed",
 destination:["Sus Sauna Vestnes","Sus Sauna","1535","Sus Sauna Vestnes","Livneset bobilparkering, 6390 Vestnes","indoor",true],
 operatorProof:{title:"Badstue på Vestnes-unik opplevelse på Livneset",rawDigest:"22e32b988b10e67fb5f00ea257640f9a4e9cda98778dd40e365269d7c8ebe17a",checkedAt:"2027-01-02T13:20:03.364Z",text:["Sus Sauna Vestnes","Livneset bobilparkering","Drop-in eller privat badstue","enten du kommer alene"]},
 receipt:[
 ["2027-01-02",[1020,1110,1200,1290],"79a517ca61ce2782e4c6192b53a969428777e7b4547e5f28c24b4a30d3b5554e"],
 ["2027-01-03",fullSus,"65e0ac689f63bba0a1dda501ad0b1dd34a367579f6f95e28b12590d75f5f0167"],
 ["2027-01-04",fullSus,"5194c7b2e7cdb3bb0a3777fb3d3a195c2b924f683aa67e860b8337e811b10a27"],
 ["2027-01-05",fullSus,"5b72a6ce1d2b87123ecaaaa26b734721862ab3e23052026667152ae9c86e3e6f"],
 ["2027-01-06",fullSus,"cbbd2c3b0db8ad260abd7f78088705a5c65836fad89bd202ad60201a54ded418"],
 ["2027-01-07",fullSus,"65003850872713f22cf9ff32368aaaefbdc3f4c585a04f7c89ee9040a5617e7b"],
 ["2027-01-08",fullSus,"c3452e27c006f492ffa05d27167c53c72f18e920adc182dda1d1c3fd1c55c199"]
 ]}
];
const clockRx=/^(?:[01]\d|2[0-3]):[0-5]\d$/u,uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/u;
const min=x=>Number(x.slice(0,2))*60+Number(x.slice(3));
const normal=x=>x.replace(/\s+/gu," ").trim();
export function flakeTimetableUrl159(r,date){
 if(!flake159.some(x=>x.id===r.id&&x.asset===r.asset)||!dateValid(date))throw Error("Unknown Flake asset or date");
 return "https://www.flake.no/api/timetable/"+r.asset+"?date="+date;
}
export function verifyFlakeOperator159(r,html,date){
 const $=load(html);
 if($("title").length!==1||normal($("title").text())!==r.operatorProof.title||!dateValid(date))throw Error("Flake operator identity changed");
 const body=normal($("body").clone().find("script,style,noscript,svg,template,[hidden]").remove().end().text());
 if(r.operatorProof.text.some(x=>!body.toLowerCase().includes(x.toLowerCase())))throw Error("Flake public individual venue scope changed");
 // Public asset identifier is explicitly named and selected by the
 // operator's normal page. The raw page is never persisted.
 const identity='id:"'+r.asset+'",name:"'+r.assetName+'"';
 const query='assetId:"'+r.asset+'",date:"'+date+'"';
 if(!html.includes(identity)||!html.includes(query)||!html.includes('"timetable-for-asset"'))throw Error("Flake public asset identity changed");
}
export function parseFlakeTimetable159(r,date,rows){
 flakeTimetableUrl159(r,date);
 if(!Array.isArray(rows)||!rows.length||rows.length>64)throw Error("Flake public calendar edition changed");
 const starts=[],ids=new Set(),pairs=new Set();
 for(const x of rows){
  if(!uuid.test(x?.timeslotId??"")||ids.has(x.timeslotId)||!["DROPIN","PRIVATE"].includes(x.type)||typeof x.unavailable!=="boolean"||
   !Number.isSafeInteger(x.capacity)||x.capacity!==r.capacity||!Number.isSafeInteger(x.capacityLeft)||x.capacityLeft<0||x.capacityLeft>x.capacity||
   !clockRx.test(x.from??"")||!clockRx.test(x.to??"")||min(x.to)-min(x.from)!==90||min(x.to)>1380||!Number.isFinite(x.price?.initial)||x.price.initial<1||
   !Array.isArray(x.tags)||pairs.has(x.type+" "+x.from)||x.unavailable&&x.capacityLeft>0)throw Error("Flake invalid or contradictory public calendar row");
  ids.add(x.timeslotId);pairs.add(x.type+" "+x.from);
  if(x.type!=="DROPIN"){if(x.price.type!==r.privatePriceType)throw Error("Flake private product type changed");continue;}
  if(x.price.type!=="per-person"||x.tags.length)throw Error("Flake public individual price or membership scope changed");
  if(!x.unavailable&&x.capacityLeft>0)starts.push(min(x.from));
 }
 starts.sort((a,b)=>a-b);
 if(starts.some((x,i)=>i&&starts[i-1]+90>x))throw Error("Flake overlapping public individual slots");
 return starts;
}
function group(r,date,starts,checkedAt){
 const week=Array.from({length:7},()=>null);
 week[weekday(date)]=starts.map(start=>({start,end:start+90,restricted:true,publicBookable:true,note}));
 return {kind:"swim",label:title,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,source:{url:flakeTimetableUrl159(r,date),checkedAt},notes:[note],week};
}
export function reviewedFlake159(r){return r.receipt.filter(([,a])=>a.length).map(([date,starts])=>group(r,date,starts,checkedAt));}
function owns(r,s,at){
 const source=s.sources?.hours;
 if(s.nonPublicAccess&&s.nonPublicAccess!=="bookingRequired"||s.closure||s.holidays?.length||s.exceptions?.length||s.notices?.length||s.sources.hoursSupplement||s.sources.specialHours||s.statusRequired||s.outdoorStatusRequired)return false;
 if(!s.hours.length&&!source?.checkedAt&&source?.url===r.seedHours&&!s.sources.booking)return true;
 return source?.url===r.website&&Number.isFinite(Date.parse(source.checkedAt))&&Date.parse(source.checkedAt)<=at&&same(s.sources.booking,source)&&s.nonPublicAccess==="bookingRequired"&&s.hours.every(g=>{
  const date=g.validFrom;if(!dateValid(date)||g.validTo!==date||g.kind!=="swim"||g.label!==title||g.facilityOnly!==true||g.bookingSlots!==true||!same(g.notes,[note])||
   g.source.url!==flakeTimetableUrl159(r,date)||g.source.checkedAt!==source.checkedAt||g.week.length!==7)return false;
  return g.week.every((d,i)=>i===weekday(date)?Array.isArray(d)&&d.length&&d.every((s,j)=>s.restricted===true&&s.publicBookable===true&&s.note===note&&s.start>=360&&s.end<=1380&&s.end-s.start===90&&(!j||d[j-1].end<=s.start)):d===null);
 });
}
function matches(r,f,s,at){
 return f?.id===r.id&&f.directory===r.website&&f.sections.length===1&&f.sections[0]===s&&s.id===r.id&&s.website===r.website&&s.reservationOnly===true&&s.location==null&&
 matchesNordicReviewPin(f,s,r.destination)&&owns(r,s,at);
}
async function readDate(r,date,fetchImpl,canStartSource){
 if(!canStartSource())throw Error("Flake source budget exhausted");
 const url=flakeTimetableUrl159(r,date),res=await fetchImpl(url,{headers:{Accept:"application/json"},redirect:"error",credentials:"omit",signal:AbortSignal.timeout(8000)});
 if(res.status!==200||res.url!==url||res.redirected||!/^application\/json\b/iu.test(res.headers.get("content-type")??""))throw Error("Flake public timetable response changed");
 const reader=res.body?.getReader();if(!reader)throw Error("Flake timetable missing");const chunks=[];let total=0;
 try{for(let next;!(next=await reader.read()).done;){total+=next.value.byteLength;if(total>100000){await reader.cancel();throw Error("Flake timetable too large");}chunks.push(next.value);}}finally{reader.releaseLock();}
 return parseFlakeTimetable159(r,date,JSON.parse(Buffer.concat(chunks,total).toString("utf8")));
}
export async function collectFlake159(r,source,fetchImpl,canStartSource){
 const now=new Date(source.checkedAt),first=oslo.format(now),last=addDays(first,6)>through?through:addDays(first,6);
 if(!dateValid(first)||source.url!==r.website||!canStartSource())throw Error("Flake edition or budget changed");
 const html=await fetchNordicSource(r.website,{fetchImpl});verifyFlakeOperator159(r,html,first);
 const minute=min(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(now)),hours=[];
 for(let date=first;date<=last;date=addDays(date,1)){
  let starts=await readDate(r,date,fetchImpl,canStartSource);
  if(date===first)starts=starts.filter(s=>s>=minute);
  if(starts.length)hours.push(group(r,date,starts,source.checkedAt));
 }
 return {hours,exceptions:[]};
}
export function norwegianFlake159Route(f,now){
 const r=flake159.find(x=>x.id===f.id),at=now.getTime();
 if(!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||oslo.format(at)>through)return;
 return {id:r.id,url:id=>id===r.id?r.website:undefined,through,matches:(f,s)=>matches(r,f,s,at),
 collectTimetable:(source,fetchImpl,ctx)=>collectFlake159(r,source,fetchImpl,ctx.canStartSource),
 applyAccess(s,parsed){s.nonPublicAccess="bookingRequired";s.sources.booking={url:r.website,checkedAt:parsed.hours[0].source.checkedAt};}};
}
export function applyFlake159Receipt(candidate,reviewedSeed,at){
 const t=Date.parse(at),age=t-Date.parse(checkedAt);
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000)return false;
 let changed=false;
 for(const r of flake159){const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
  if(!f||!seed||!matches(r,f,f.sections[0],t)||!matches(r,seed,seed.sections[0],t))continue;
  const s=f.sections[0];if(s.hours.length||s.sources.hours.checkedAt)continue;
  const source={url:r.website,checkedAt};
  s.hours=reviewedFlake159(r);s.nonPublicAccess="bookingRequired";s.sources.hours=source;s.sources.booking=source;changed=true;
 }
 return changed;
}
