import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {addDays,weekday} from "../src/availability.ts";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const from="2027-01-02",through="2027-01-31",checkedAt="2027-01-02T13:26:32.072Z";
const oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const dateValid=s=>/^2027-01-\d\d$/u.test(s)&&s>=from&&s<=through&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const normal=s=>s.replace(/\s+/gu," ").trim();
const min=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const label="Fellesbadstue – individuell bestilling";
const heitFull=Array.from({length:8},(_,i)=>570+90*i),fryFull=Array.from({length:11},(_,i)=>360+90*i),svettFull=Array.from({length:9},(_,i)=>360+120*i);
export const periode159=[
 {id:"no-heit-sunde",website:"https://heitsauna.no/sunde",product:"https://minside.periode.no/booking/UDOGo1XdzS9GDrRBZi2P/iTC0Ae4EbmzsCLfhxls2",
 destination:["Heit Sunde Sauna","Heit Sauna","1531","Heit Sunde Sauna","Sundevegen 164, 6037 Eidsnes","mixed",true],
 name:"HEIT SUNDE",productProof:["Common lessons","Here you share the sauna with others.","Ticket adult"],owner:{title:"Heit Sauna Sunde — HeitSauna.no",digest:"1cf64c8403a900216a5d96d5f529d3b905b5522ac0179a8885ff79a507359925",rawDigest:"a3c7344ab5fe3053c32c5eae313909e2843562fb7b158bc4deb6e369b939202b",text:["Alle timer, både enkeltplasser og privat booking, må bestilles på forhånd via nettsiden.","Hver dag 09:00 - 22:00"]},
 duration:80,max:14,floor:540,cap:1320,linkText:"Book felles sauna",
 note:"Individuell fellesbadstue, annonserte økter på 80 min. Bestill på førehand, ingen drop-in ved døra. Berre økter innan operatørens oppgitte 09–22 er viste; sjekk ledig plass direkte.",
 receipt:[
 ["2027-01-02",[],"88c9926fdecdd442e86dfcbfef2b20a3b9713af76c46978bb977c884325179cf"],
 ["2027-01-03",[570,660,1020],"d086ff479540fdb22ce2bbd9fe821330c553f74aea9c9f4a0e2ec7c82e466e22"],
 ...Array.from({length:5},(_,i)=>[addDays("2027-01-04",i),heitFull,"3229a3a4a414ae57f811d3fdf7d998bf3ef2ae0abf6e63d354d833b6cf574894"])
 ]},
 {id:"no-fryserie-badehus",website:"https://fryserie.no/",product:"https://minside.periode.no/booking/YnyhQJNk56ysCyzuSTsG/RfbX8bHMlxDWp8aipiws",
 destination:["Fryserie badehus","Sjøbakken Vel","1535","Fryserie badehus","Sjøbakken, 6394 Fiksdal","indoor",true],
 name:"FRYSERIE",productProof:["Book drop in badstue","Det er plass til maks 8 personer for fellestimer.","Inngang"],owner:{title:"fryserie.no - Norway",digest:"4c717f767c4ac0a44a7c39b8a3dd84257dbc69cfe7717f0068630d821229a8ea",rawDigest:"0c5b8cd83dc33db0ffdfc88e538d7f6a4509faf4823afd3d0d5f30bed8cbf33f",text:["Velg sauna-opplevelsen som passer deg best; privat eller felles.","Pris for 1 person 1,5 time 200,-"]},
 duration:90,max:8,floor:0,cap:1440,linkText:"Book drop inn / felles badstue",
 note:"Individuell plass i 90 minutters fellesbadstue, ordinær enkeltplass. Oppført ledig ved siste kildekontroll; bestill direkte. Gjelder ikkje privat sauna, treningsrom eller medlemskap.",
 receipt:[
 ["2027-01-02",[900,990,1080,1170,1260],"a82cd64580d8a0cf91d5a3472ca614a9ba67c02ccda03708db3bd1678f283369"],
 ...Array.from({length:6},(_,i)=>[addDays("2027-01-03",i),fryFull,"2f2f6338ce15ba4c4d8c2b9b2bcd902be6b2561da7a81c53eb886050f3434dd6"])
 ]},
 {id:"no-svett-og-sjo",website:"https://svettsjo.com/",listing:"https://svettsjo.com/reserver-badstue/",product:"https://minside.periode.no/booking/RjExR8zHaV4dMnTun3EZ/2RRk2tcUQjnXahhoRdvs",
 destination:["Svett & Sjø","Svett & Sjø","1579","Svett & Sjø","Eide båthavn, 6490 Eide","indoor",true],
 name:"SVETT & SJØ AS",productProof:["drop-in (1 person)","drop-in"],owner:{rawDigest:"956895a62397e6d6bba171593bfc8ebf2c1e479c6f10586fdf0fb43677b7e344",text:["Lei hele badstuen for en fast pris eller kom for drop-in ved ledig kapasitet.","Hver booking varer i 2 timer: 30 minutter til opptenning og oppvarming, og 90 minutter til bruk av badstuen."]},
 listingProof:{title:"Book Badstue",digest:"9d2c6126c665fd64ff125ddb68706b759dc43fa66217431780080235e0f1e6a4",rawDigest:"ed69c8af777d4a522ce81e1bf3f93269d8bc34694ef84938bf0ed3563f9cab6d"},
 duration:120,max:8,floor:0,cap:1440,linkText:"Drop in",
 note:"Individuell drop-in-billett. Bestillingen varer to timer: 30 min til opptenning/oppvarming og 90 min til bruk av badstua. Oppført ledig ved siste kontroll, ikkje garanti for plass. Gjelder ikkje privat leie.",
 receipt:[
 ["2027-01-02",[960,1080,1200,1320],"ef8913ff2cb868796cf678d491f33070a031dfd3c6cf8821041aa43b5a6f2b47"],
 ...Array.from({length:6},(_,i)=>[addDays("2027-01-03",i),svettFull,"ef8913ff2cb868796cf678d491f33070a031dfd3c6cf8821041aa43b5a6f2b47"])
 ]}
];
export const periode159Urls=periode159.map(r=>r.product);
function anchored(html,text,url){
 const $=load(html),a=$("a[href]").toArray().filter(a=>normal($(a).text()).toLowerCase()===text.toLowerCase()&&!$(a).closest("[hidden],[inert],[aria-hidden=true i],template").length);
 return a.length>0&&a.every(x=>new URL($(x).attr("href"),url).href===url);
}
function verifyOwner(r,html,listing){
 if(r.listing){
  const $=load(html);
  if(!same($("h1").toArray().map(e=>normal($(e).text())),["Svett & Sjø","Flytende badstue på sjøen"])||
   $("link[rel=canonical]").attr("href")!==r.website)throw Error("Svett owner identity changed");
  $("script,style,noscript,svg,template,[hidden]").remove();
  if(r.owner.text.some(t=>!normal($("body").text()).includes(t))||!anchored(html,"Book badstue",r.listing))throw Error("Svett public drop-in terms changed");
  const p=reviewedArticleFingerprint(listing,r.listing);
  if(p.title!==r.listingProof.title||p.digest!==r.listingProof.digest||!anchored(listing,r.linkText,r.product))throw Error("Svett named drop-in link changed");
 }else{
  const p=reviewedArticleFingerprint(html,r.website);
  if(p.title!==r.owner.title||p.digest!==r.owner.digest||r.owner.text.some(t=>!p.text.includes(t))||!anchored(html,r.linkText,r.product))throw Error("Periode owner shared offer changed");
 }
}
export function parsePeriodeRows159(r,date,rows){
 if(!r||!dateValid(date)||!Array.isArray(rows)||!rows.length||rows.length>20)throw Error("Periode public selected date changed");
 const starts=[],seen=new Set();
 for(const x of rows){
  const m=/^((?:[01]\d|2[0-3]):[0-5]\d) - ((?:[01]\d|2[0-3]):[0-5]\d)$/u.exec(x?.time??"");
  const a=/^(\d{1,2}) (?:Ledige plasser|Available places)$/iu.exec(x?.capacity??"");
  if(!m||!a||+a[1]>r.max||seen.has(m[1]))throw Error("Periode exact public capacity row changed");
  const start=min(m[1]),end=m[2]==="00:00"&&start>0?1440:min(m[2]);
  if(end-start!==r.duration)throw Error("Periode individual booking duration changed");
  seen.add(m[1]);
  // Heit product also shows some early and late times conflicting with the
  // owner's expressly stated 09–22. Never advertise those conflicting rows.
  if(+a[1]>0&&start>=r.floor&&end<=r.cap)starts.push(start);
 }
 starts.sort((a,b)=>a-b);
 if(starts.some((s,i)=>i&&starts[i-1]+r.duration>s))throw Error("Periode public times overlap");
 return starts;
}
function group(r,date,starts,checkedAt){
 const week=Array.from({length:7},()=>null);
 week[weekday(date)]=starts.map(start=>({start,end:start+r.duration,restricted:true,publicBookable:true,note:r.note}));
 return {kind:"swim",label,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,source:{url:r.product+"/"+date,checkedAt},notes:[r.note],week};
}
const heitEntry=source=>({kind:"entry",label:"Badstu etter bestilling",notes:[],source,week:Array.from({length:7},()=>[{start:540,end:1320}])});
function programme(r,rows,checkedAt){
 const source={url:r.website,checkedAt},hours=rows.filter(x=>x.starts.length).map(x=>group(r,x.date,x.starts,checkedAt));
 if(r.id==="no-heit-sunde")hours.unshift(heitEntry(source));
 return {hours,exceptions:[],...(r.listing&&{hoursSupplement:{url:r.listing,checkedAt}})};
}
export function reviewedPeriode159(r){return programme(r,r.receipt.map(([date,starts])=>({date,starts})),checkedAt);}
function own(r,s,at){
 const source=s.sources?.hours;
 if(s.nonPublicAccess&&s.nonPublicAccess!=="bookingRequired"||s.closure||s.holidays?.length||s.exceptions?.length||s.notices?.length||s.sources.specialHours||s.statusRequired||s.outdoorStatusRequired)return false;
 if(r.id==="no-heit-sunde"&&!s.nonPublicAccess&&!s.sources.booking&&!s.sources.hoursSupplement&&source?.url===r.website&&same(s.hours,[heitEntry(source)]))return true;
 if(!s.hours.length&&!source?.checkedAt&&source?.url===r.website&&!s.sources.booking&&!s.sources.hoursSupplement)return true;
 if(source?.url!==r.website||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>at||!same(s.sources.booking,source)||s.nonPublicAccess!=="bookingRequired"||
 !same(s.sources.hoursSupplement,r.listing?{url:r.listing,checkedAt:source.checkedAt}:undefined))return false;
 const a=s.hours.filter(g=>g.kind==="entry");
 if(r.id==="no-heit-sunde"?!same(a,[heitEntry(source)]):a.length)return false;
 return s.hours.filter(g=>g.kind!=="entry").every(g=>dateValid(g.validFrom)&&g.validFrom===g.validTo&&g.source?.url===r.product+"/"+g.validFrom&&g.source.checkedAt===source.checkedAt&&g.kind==="swim"&&g.label===label&&g.facilityOnly===true&&g.bookingSlots===true&&same(g.notes,[r.note])&&
 g.week.length===7&&g.week.every((d,i)=>i===weekday(g.validFrom)?Array.isArray(d)&&d.length&&d.every((s,j)=>s.restricted===true&&s.publicBookable===true&&s.note===r.note&&s.start>=r.floor&&s.end<=r.cap&&s.end-s.start===r.duration&&(!j||d[j-1].end<=s.start)):d===null));
}
function matches(r,f,s,at){
 return f?.id===r.id&&f.directory===r.website&&f.sections.length===1&&f.sections[0]===s&&s.id===r.id&&s.website===r.website&&s.reservationOnly===true&&s.location==null&&
 matchesNordicReviewPin(f,s,r.destination)&&own(r,s,at);
}
// Normal public Periode date-specific product URLs. No sign-in, quantity
// clicks, reservation, API-key reads or direct Firestore request replay.
export async function readPeriode159(product,{first,last,canStartSource=()=>true,sourceDeadline=Infinity}={}){
 const r=periode159.find(x=>x.product===product);
 if(!r||!dateValid(first)||!dateValid(last)||first>last||last>addDays(first,6))throw Error("Unexpected Periode public date edition");
 const budget=()=>{const left=sourceDeadline-performance.now();if(!canStartSource()||left<1000)throw Error("Periode source budget exhausted");return Math.min(14000,left);};
 const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:budget()});
 try{
  const p=await browser.newPage({locale:"nb-NO",timezoneId:"Europe/Oslo",serviceWorkers:"block"}),rows=[];
  let current;
  await p.route("**/*",route=>{
   const q=route.request(),u=new URL(q.url()),method=q.method();
   if(q.resourceType()==="document"&&q.frame()===p.mainFrame())return q.url()===current&&method==="GET"?route.continue():route.abort();
   // Normal anonymous public Firestore listeners may initialize the page.
   // Their credentials, payloads and response bodies are never inspected.
   // Deny mutation paths and checkout traffic; we only read rendered UI.
   if(u.hostname==="firestore.googleapis.com"&&!["GET","OPTIONS"].includes(method))return method==="POST"&&u.pathname==="/google.firestore.v1.Firestore/Listen/channel"?route.continue():route.abort();
   if(/stripe\.com|paypal\.com/iu.test(u.hostname)&&method==="POST")return route.abort();
   return route.continue();
  });
  for(let date=first;date<=last;date=addDays(date,1)){
   current=product+"/"+date;
   const res=await p.goto(current,{waitUntil:"domcontentloaded",timeout:budget()});
   if(!res?.ok()||p.url()!==current)throw Error("Periode direct selected date response changed");
   const cell=p.locator('td.ant-picker-cell-selected[title="'+date+'"]');await cell.waitFor({state:"visible",timeout:budget()});
   await p.waitForFunction(()=>[...document.querySelectorAll("div")].some(e=>e.getClientRects().length&&e.children.length===2&&/^(?:[01]\d|2[0-3]):[0-5]\d - (?:[01]\d|2[0-3]):[0-5]\d$/.test(e.children[0].innerText?.trim())&&/^\d+ (?:Ledige plasser|Available places)$/i.test(e.children[1].innerText?.trim())),{}, {timeout:budget()});
   if(await cell.count()!==1)throw Error("Periode selected date ambiguous");
   const text=normal(await p.locator("body").innerText());
   if(!text.includes(r.name)||r.productProof.some(t=>!text.includes(t)))throw Error("Periode shared product identity changed");
   const raw=await p.evaluate(()=>[...document.querySelectorAll("div")].filter(e=>e.getClientRects().length&&e.children.length===2&&/^(?:[01]\d|2[0-3]):[0-5]\d - (?:[01]\d|2[0-3]):[0-5]\d$/.test(e.children[0].innerText?.trim())&&/^\d+ (?:Ledige plasser|Available places)$/i.test(e.children[1].innerText?.trim())).map(e=>({time:e.children[0].innerText.trim(),capacity:e.children[1].innerText.trim()})));
   rows.push({date,starts:parsePeriodeRows159(r,date,raw)});
  }
  return rows;
 }finally{await browser.close();}
}
export async function collectPeriode159(r,source,fetchImpl,ctx){
 const now=new Date(source.checkedAt),first=oslo.format(now),last=addDays(first,6)>through?through:addDays(first,6);
 if(!dateValid(first)||source.url!==r.website||!ctx.canStartSource())throw Error("Periode edition or budget changed");
 const html=await fetchNordicSource(r.website,{fetchImpl}),listing=r.listing?await fetchNordicSource(r.listing,{fetchImpl}):undefined;
 verifyOwner(r,html,listing);
 const rows=await ctx.norwegianBrowser(r.product,"periode-date","GET",{first,last,canStartSource:ctx.canStartSource,sourceDeadline:ctx.sourceDeadline});
 const expected=Math.round((Date.parse(last)-Date.parse(first))/86400000)+1;
 if(!Array.isArray(rows)||rows.length!==expected||rows.some((x,i)=>x.date!==addDays(first,i)||!Array.isArray(x.starts)||x.starts.some((s,j)=>!Number.isInteger(s)||s<r.floor||s+r.duration>r.cap||j&&x.starts[j-1]+r.duration>s)))throw Error("Periode incomplete public date results");
 const minute=min(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(now));
 return programme(r,rows.map(x=>x.date===first?{...x,starts:x.starts.filter(s=>s>=minute)}:x),source.checkedAt);
}
export function norwegianPeriode159Route(f,now){
 const r=periode159.find(x=>x.id===f.id),at=now.getTime();
 if(!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||oslo.format(at)>through)return;
 return {id:r.id,url:id=>id===r.id?r.website:undefined,extraUrl:r.listing,through,matches:(f,s)=>matches(r,f,s,at),
 collectTimetable:(s,fetchImpl,ctx)=>collectPeriode159(r,s,fetchImpl,ctx),
 applyAccess(s,parsed){s.nonPublicAccess="bookingRequired";s.sources.booking={url:r.website,checkedAt:parsed.hours[0].source.checkedAt};}};
}
export function applyPeriode159Receipt(candidate,reviewedSeed,at){
 const t=Date.parse(at),age=t-Date.parse(checkedAt);
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000)return false;
 let changed=false;
 for(const r of periode159){const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
  if(!f||!seed||!matches(r,f,f.sections[0],t)||!matches(r,seed,seed.sections[0],t))continue;
  const s=f.sections[0];if(s.hours.some(g=>g.kind==="swim")||Date.parse(s.sources.hours.checkedAt)>Date.parse(checkedAt))continue;
  const source={url:r.website,checkedAt},p=reviewedPeriode159(r);
  s.hours=p.hours;s.nonPublicAccess="bookingRequired";s.sources={...s.sources,hours:source,booking:source,...p.hoursSupplement&&{hoursSupplement:p.hoursSupplement}};changed=true;
 }
 return changed;
}
