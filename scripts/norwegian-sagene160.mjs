import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {addDays,weekday} from "../src/availability.ts";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const from="2027-01-02",through="2027-01-16",checkedAt="2027-01-02T13:43:43.577Z";
const oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const dateValid=s=>/^2027-01-\d\d$/u.test(s)&&s>=from&&s<=through&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const normal=s=>s.replace(/\s+/gu," ").trim();
const clock=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const fmt=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
const full=starts=>starts.map(start=>[start,start+90,start,start+90,"all"]);
const morning=[390,570,390,510,"all"];
const weekdayEvenings=[960,990,1050,1080,1140,1170,1230,1260];
export const sagene160={
 id:"no-sagene-folkebad",owner:"https://oslobadstuforening.no/sagene-folkebad/",
 product:"https://minside.periode.no/eventlist/1cKim9HkbQPgrbXOr8ad/z9EB35Q55a9evA4CoK40",
 destination:["Sagene Folkebad","Oslo Badstuforening","0301","Sagene Folkebad","Sandakerveien 3, 0473 Oslo","indoor",false],location:[59.9314009804829,10.759245082930647],
 ownerProof:{title:"Oslo Badstuforening - Sagene Folkebad",digest:"d8af42302c1b0351aeaf14f784c9ec95a1c5cfb04d0ee5344cdf218e98d50470",rawDigest:"65597dc617514d929c16203399b58179fe46a640747cff6b7410b7a9d55f8f40",checkedAt:"2027-01-02T13:42:21.944Z",proof:["Ekstra mye bassengtid fra 17. desember til 16. januar! Se oversikt HER.","tilgang til et klassisk svømmebasseng (12,5 x 6 m) under mange av badstuøktene.","Torsdag er nakendag","første økt på søndager er kun for kvinner/hen."]},
 productProof:["Sagene Folkebad - fellesbadstue","Bassenget er tilgjengelig når det er markert i kalenderen ved bestilling.","Her ser du alle tilgjenglige økter."],
 receipt:[
 ["2027-01-02",full([900,...weekdayEvenings]),"c4167c057e47fd870cb4484dcd94b340daf8212fa32666ce1b6b441281604c16"],
 ["2027-01-03",[[540,630,540,630,"women"],[570,660,570,660,"women"],[660,780,660,780,"family"],...full([810,870,900,...weekdayEvenings])],"02b906b2ebb4c7299a003fa5b08e4c0b095d3df6464dd3a280ce5b7385d66e8b"],
 ["2027-01-04",[morning,...full(weekdayEvenings)],"c2eb6861d3102c4c8bbe3da43342ab2cc377047395ac894adbbbd681e54f558a"],
 ["2027-01-05",[morning,[960,1050,960,1020,"all"],...full([1140,1170,1230,1260])],"c6a4a46d41095106a9d03b8f030d6421d34a020bd33604114a2edd312127ef95"],
 ["2027-01-06",[morning,...full(weekdayEvenings)],"b1cb616cf0127f99d91f829d1221c895247c289c0fbe45160615493bd0cee366"],
 ["2027-01-07",[[390,570,390,510,"naked"],[1260,1350,1275,1335,"naked"]],"0e5ecf5c80d98c6c1076a934ba16bcbbde28622fcab247179f4524a35e0ddfba"],
 ["2027-01-08",[morning,...full([900,...weekdayEvenings])],"27344fbb62be92127017a6039933df3d0700f8a8e4084ae8c101f80ac392c2a6"]
 ]
};
export function verifySagene160Owner(html){
 const r=sagene160,p=reviewedArticleFingerprint(html,r.owner);
 if(p.title!==r.ownerProof.title||p.digest!==r.ownerProof.digest||r.ownerProof.proof.some(x=>!p.text.includes(x)))throw Error("Sagene seasonal pool programme changed");
 const $=load(html),link=$("a[href]").filter((_,e)=>normal($(e).text())==="HER."&&$(e).parent().parent().text().includes("Ekstra mye bassengtid fra 17. desember til 16. januar!")&&!$(e).closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template").length);
 if(link.length!==1||new URL(link.attr("href"),r.owner).href!==r.product)throw Error("Sagene seasonal booking link changed");
}
export function parseSagene160Cards(date,cards){
 if(!dateValid(date)||!Array.isArray(cards)||!cards.length||cards.length>40)throw Error("Sagene calendar edition changed");
 const seen=new Set(),out=[];
 for(const raw of cards){
  if(typeof raw?.text!=="string"||typeof raw.header!=="string")throw Error("Malformed Sagene calendar card");
  const parts=raw.text.split("\n").map(x=>x.trim()).filter(Boolean),[name,day,mark,range,capacity]=parts;
  const title=name==="Sagene Folkebad - fellesbadstue",naked=name==="Sagene Folkebad - fellesbadstue - NAKEN",family=name==="Sagene Folkebad - FAMILIEBADING";
  if(parts.length!==5||raw.header!==name+"\n"+date||day!==date||!(title||naked||family)||!/^([01]\d|2[0-3]):[0-5]\d - ([01]\d|2[0-3]):[0-5]\d$/u.test(range)||
    !/^(?:\(\d{1,2}\)|\d{1,2} ledige plasser)$/u.test(capacity))throw Error("Sagene exact public card identity changed");
  const n=Number(capacity.match(/\d+/u)[0]),start=clock(range),end=clock(range.slice(8)),key=raw.header+" "+range+" "+mark;
  if(seen.has(key)||n>50||end<=start||start<360||end>1380||naked!==(weekday(date)===3)||family&&end-start!==120)throw Error("Sagene contradictory public calendar card");
  seen.add(key);
  if(mark==="KUN BADSTUE")continue;
  let poolStart=start,poolEnd=end,kind=naked?"naked":family?"family":"all";
  if(mark==="KVINNER/HEN - BASSENG"){if(!title||weekday(date)!==6)throw Error("Sagene restricted edition changed");kind="women";}
  else if(mark==="Bassengtid 6.30-8.30"){if(start!==390||end!==570||family)throw Error("Sagene morning pool portion changed");poolEnd=510;}
  else if(mark==="Bassengtid kl. 16-17"){if(start!==960||end!==1050||!title)throw Error("Sagene afternoon pool portion changed");poolEnd=1020;}
  else if(mark==="Bassengtid 21.15-22.15"){if(start!==1260||end!==1350||!naked)throw Error("Sagene late pool portion changed");poolStart=1275;poolEnd=1335;}
  else if(mark==="Basseng fra 21.15"){if(start!==1230||end!==1320||!naked)throw Error("Sagene ambiguous late pool portion changed");continue;}
  else if(mark!=="BASSENG")throw Error("Unknown Sagene pool label");
  if(mark==="BASSENG"||mark==="KVINNER/HEN - BASSENG"){if(end-start!==(family?120:90))throw Error("Sagene ordinary ticket duration changed");}
  if(n>0)out.push([start,end,poolStart,poolEnd,kind]);
 }
 return out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
}
const groupNote="Bestill fellesbadstue med basseng. Oppført ledig ved siste kildekontroll, ikkje garanti for plass no. Tida nedanfor er den oppgitte bassengdelen av ei booka økt, ikkje fri drop-in eller samanhengande symjetid for fleire overlappande bestillingar.";
const kindNote={all:"Badetøy, alle vanlege offentlege fellesøkter.",family:"Familiebading; sjekk barnevilkår og bestill også eventuell gratis barnebillett.",women:"Kun kvinner/hen.",naked:"Nakendag – badetøy kan ikkje brukast."};
export function sagene160Programme(rows,source){
 const r=sagene160,hours=[];
 for(const {date,slots} of rows){
  if(!dateValid(date))throw Error("Sagene unreviewed date");
  for(const [a,b,start,end,kind] of slots){
   const note=groupNote+" "+kindNote[kind]+" Billett "+fmt(a)+"–"+fmt(b)+".";
   const week=Array.from({length:7},()=>null);
   week[weekday(date)]=[{start,end,restricted:true,...["all","naked"].includes(kind)&&{publicBookable:true},note}];
   hours.push({kind:"swim",label:"Sagene – "+(kind==="family"?"familiebading":kind==="women"?"kvinner/hen":kind==="naked"?"nakendag":"fellesbadstue")+" "+fmt(a),facilityOnly:true,
    validFrom:date,validTo:date,notes:[note],source:{url:r.product+"/"+date,checkedAt:source.checkedAt},week});
  }
 }
 return {hours,exceptions:[],hoursSupplement:{url:r.product,checkedAt:source.checkedAt}};
}
function validSlots(slots){
 return Array.isArray(slots)&&slots.length<=40&&slots.every((s,i)=>Array.isArray(s)&&s.length===5&&s.slice(0,4).every(Number.isInteger)&&s[0]>=360&&s[0]<=s[2]&&s[2]<s[3]&&s[3]<=s[1]&&s[1]<=1380&&["all","women","family","naked"].includes(s[4])&&(!i||slots[i-1][0]<=s[0]));
}
function matches(f,s,at){
 const r=sagene160,source=s.sources?.hours;
 if(f.id!==r.id||f.sections.length!==1||f.sections[0]!==s||s.id!==r.id||f.directory!==r.owner||s.website!==r.owner||s.reservationOnly||s.nonPublicAccess||
 !matchesNordicReviewPin(f,s,r.destination)||!same(s.location,r.location)||s.closure||s.notices?.length||s.holidays?.length||s.exceptions?.length||s.statusRequired||s.outdoorStatusRequired||s.sources?.specialHours||source?.url!==r.owner)return false;
 if(!source.checkedAt&&!s.hours.length&&!s.sources.hoursSupplement)return true;
 if(!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>at||!same(s.sources.hoursSupplement,{url:r.product,checkedAt:source.checkedAt})||!s.hours.length)return false;
 return s.hours.every(g=>{
  const date=g.validFrom,d=g.week?.[weekday(date)];
  return dateValid(date)&&g.validTo===date&&g.kind==="swim"&&g.label.startsWith("Sagene – ")&&g.facilityOnly===true&&g.bookingSlots===undefined&&g.source?.url===r.product+"/"+date&&g.source.checkedAt===source.checkedAt&&g.week.length===7&&g.week.every((x,i)=>i===weekday(date)?Array.isArray(x)&&x.length===1&&x[0].restricted===true&&x[0].note?.startsWith(groupNote):x===null)&&same(g.notes,[d[0].note]);
 });
}
export async function readSagene160(product,{first,last,canStartSource=()=>true,sourceDeadline=Infinity}={}){
 const r=sagene160;if(product!==r.product||!dateValid(first)||!dateValid(last)||first>last||last>addDays(first,6))throw Error("Unexpected Sagene calendar date range");
 const budget=()=>{const left=sourceDeadline-performance.now();if(!canStartSource()||left<1000)throw Error("Sagene source budget exhausted");return Math.min(14000,left);};
 const {chromium}=await import("playwright"),b=await chromium.launch({headless:true,timeout:budget()});
 try{
  const p=await b.newPage({locale:"nb-NO",timezoneId:"Europe/Oslo",serviceWorkers:"block"}),rows=[];let current;
  await p.route("**/*",route=>{
   const q=route.request(),u=new URL(q.url()),method=q.method();
   if(q.resourceType()==="document"&&q.frame()===p.mainFrame())return q.url()===current&&method==="GET"?route.continue():route.abort();
   if(u.hostname==="firestore.googleapis.com"&&!["GET","OPTIONS"].includes(method))return method==="POST"&&u.pathname==="/google.firestore.v1.Firestore/Listen/channel"?route.continue():route.abort();
   if(/stripe\.com|paypal\.com/iu.test(u.hostname)&&method==="POST")return route.abort();
   if(["image","font","media"].includes(q.resourceType()))return route.abort();
   return route.continue();
  });
  for(let date=first;date<=last;date=addDays(date,1)){
   current=product+"/"+date;const res=await p.goto(current,{waitUntil:"domcontentloaded",timeout:budget()});
   if(!res?.ok()||p.url()!==current)throw Error("Sagene exact public calendar URL changed");
   const cell=p.locator('td.ant-picker-cell-selected[title="'+date+'"]');await cell.waitFor({state:"visible",timeout:budget()});
   await p.locator(".ant-card").first().waitFor({state:"visible",timeout:budget()});
   if(await cell.count()!==1)throw Error("Sagene date selection changed");
   const text=normal(await p.locator("body").innerText());
   if(r.productProof.some(t=>!text.includes(t)))throw Error("Sagene pool marker or public calendar identity changed");
   const cards=await p.locator(".ant-card").evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({text:e.innerText,header:e.querySelector(".ant-card-head")?.innerText})));
   rows.push({date,slots:parseSagene160Cards(date,cards)});
  }
  return rows;
 }finally{await b.close();}
}
export async function collectSagene160(source,fetchImpl,ctx){
 const r=sagene160,now=new Date(source.checkedAt),first=oslo.format(now),last=addDays(first,6)>through?through:addDays(first,6);
 if(!dateValid(first)||source.url!==r.owner||!ctx.canStartSource())throw Error("Sagene edition/budget changed");
 verifySagene160Owner(await fetchNordicSource(r.owner,{fetchImpl}));
 const rows=await ctx.norwegianBrowser(r.product,"sagene-date","GET",{first,last,canStartSource:ctx.canStartSource,sourceDeadline:ctx.sourceDeadline});
 const expected=Math.round((Date.parse(last)-Date.parse(first))/86400000)+1;
 if(!Array.isArray(rows)||rows.length!==expected||rows.some((r,i)=>r.date!==addDays(first,i)||!validSlots(r.slots)))throw Error("Incomplete Sagene date results");
 const minute=clock(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(now));
 return sagene160Programme(rows.map(r=>r.date===first?{...r,slots:r.slots.filter(s=>s[0]>=minute)}:r),source);
}
export function norwegianSagene160Route(f,now){
 const r=sagene160,at=now.getTime();
 if(f.id!==r.id||!Number.isFinite(at)||at<Date.parse(checkedAt)||oslo.format(at)>through)return;
 return {id:r.id,url:id=>id===r.id?r.owner:undefined,extraUrl:r.product,through,matches:(f,s)=>matches(f,s,at),collectTimetable:collectSagene160};
}
export function applySagene160Receipt(candidate,reviewedSeed,at){
 const t=Date.parse(at),age=t-Date.parse(checkedAt),r=sagene160;
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000||oslo.format(t)>through)return false;
 const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
 if(!f||!seed||!matches(f,f.sections[0],t)||!matches(seed,seed.sections[0],t))return false;
 const s=f.sections[0];if(s.hours.length||s.sources.hours.checkedAt)return false;
 const source={url:r.owner,checkedAt},p=sagene160Programme(r.receipt.map(([date,slots])=>({date,slots})),source);
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 return true;
}
