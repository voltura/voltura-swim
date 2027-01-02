import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {weekday} from "../src/availability.ts";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const from="2027-01-02",through="2027-01-31",checkedAt="2027-01-02T13:58:40.141Z",local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
export const vestkant160={
 id:"no-vestkantbadet",url:"https://www.sommerrohouse.com/vestkantbadet/bath-wellness/",extraUrl:"https://www.sommerrohouse.com/en/vestkantbadet/bath-wellness/",
 product:"https://vestkantbadet.try.be/items/66deb3bc26180c80b4010807/vestkantbadet-basseng-&-sauna",
 destination:["Vestkantbadet","Sommerro","0301","Vestkantbadet","Sommerrogata 1, 0255 Oslo","indoor",false],
 article:{title:"Basseng og badstue",digest:"24f63725004340fa5e52fa77881c2cde13dcf9c86d172eef73aebfc6ac83921a",rawDigest:"66c5d1c166eb2ef4508d377b53febe954b9efef65ffa0c59b866905d56cab735",
 proof:["Hotellgjester og medlemmer Man - tor 07.00 - 21.00 Fre 07.00 - 20.00 Lør - søn 08.00 - 20.00 Eksterne gjester Mandag - torsdag 07.00 - 21.00 Fredag 07.00 - 20.00 Søndag 14.00 - 20.00 Book inngang","Alle velkomne til å svømme i Vestkantbadet - også de som ikke er gjester på hotellet."]},
 extra:{title:"Pool & Sauna - Sommerro",digest:"d753830a24db02daa8f52688edf57d1545c39d4b05b2b8df9d26c9895a95a509",rawDigest:"1442efa14dfcce6c61caba1934069e5e8afcbdad50434907ef241d3eebc17b29",
 proof:["Hotel guests & memebers Mon - Thu 7.00am - 9.00pm Friday - 7.00am - 8.00pm Sat - Sun 8.00am - 8.00pm External guests Monday - Thursday 7.00am - 9.00pm Friday 7.00am - 8.00pm Sunday 2.00pm - 8.00pm Book now","Everyone is welcome to swim in Vestkantbadet"]},
 calendarReceipt:{checkedAt,renderedDigest:"ddd2bce0d4a3ae1cca17619d8831165c4f14bc9d3ed2c648bd9c219f4cb6264b",stateDigest:"886162768d418cff2bf54042e48b52900f906d6d83f801eb21daffd0531077f4",
 disabled:["2027-01-02","2027-01-09","2027-01-16","2027-01-23","2027-01-30"],enabledSunday:["2027-01-03","2027-01-10","2027-01-17","2027-01-24","2027-01-31"]},
 faqReceipt:{url:"https://www.sommerrohouse.com/en/sommerro-faq/",checkedAt:"2027-01-02T14:03:30.172Z",renderedDigest:"a1556d649a79c21f654c07d60d0b1967d58f0a8c592831c9c99105c3989025e9",
 proof:["Vestkantbadet is open for everyone, and has its own opening hours for visitors who aren’t staying at the hotel. Book through vestkantbadet.com, og drop by the reception.","It is also possible to book entrance upon arrival; however, availability cannot be guaranteed if the bathhouse is at full capacity.","Children from 6 years old who can swim are welcome in the pool in the company of an adult (18+) on Saturdays and Sundays 09-16 (for hotel guests and members), and on Sundays 14-19 (external guests)."]}
};
function prove(html,url,a){
 const r=vestkant160,p=reviewedArticleFingerprint(html,url);
 if(p.title!==a.title||p.digest!==a.digest||a.proof.some(x=>!p.text.includes(x)))throw Error("Vestkantbadet separately published guest access changed");
 const $=load(html),link=$("a[href]").toArray().filter(e=>!$(e).closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template").length).some(e=>{const target=new URL($(e).attr("href"),url);return target.origin+target.pathname===r.product&&!target.search&&!target.hash;});
 if(!link)throw Error("Vestkantbadet named clean public booking product changed");
}
export function verifyVestkant160Owner(html,extra){const r=vestkant160;prove(html,r.url,r.article);prove(extra,r.extraUrl,r.extra);}
const dayNames=["mandag","tirsdag","onsdag","torsdag","fredag","lørdag","søndag"];
export function verifyVestkant160Calendar(rows,first){
 if(!/^2027-01-\d\d$/u.test(first)||first<from||first>through||!Array.isArray(rows)||rows.length!==31)throw Error("Vestkantbadet January calendar range changed");
 let sat=0,weekdayAvailable=0,sundayAvailable=0;
 for(let i=0;i<31;i++){
  const date="2027-01-"+String(i+1).padStart(2,"0"),d=weekday(date),row=rows[i],suffix=dayNames[d]+" "+(i+1)+". januar 2027";
  if(!Array.isArray(row)||row.length!==2||!["true","false"].includes(row[1])||row[0]!==((row[1]==="true"?"Not available ":"Choose ")+suffix))throw Error("Vestkantbadet exact date/capacity state changed");
  if(date<first)continue;
  if(d===5){sat++;if(row[1]!=="true")throw Error("Vestkantbadet external Saturday currently bookable; re-review policy");}
  else if(row[1]==="false"){if(d===6)sundayAvailable++;else weekdayAvailable++;}
 }
 if(!sat||!weekdayAvailable||!sundayAvailable)throw Error("Vestkantbadet calendar lacks corroborating external public dates");
 return true;
}
export async function readVestkant160(product,{first,canStartSource=()=>true,sourceDeadline=Infinity}={}){
 const r=vestkant160;if(product!==r.product)throw Error("Unexpected Vestkantbadet product");
 const budget=()=>{const left=sourceDeadline-performance.now();if(!canStartSource()||left<1000)throw Error("Vestkantbadet source budget exhausted");return Math.min(14000,left);};
 const {chromium}=await import("playwright"),b=await chromium.launch({headless:true,timeout:budget()});
 try{
  const p=await b.newPage({locale:"nb-NO",timezoneId:"Europe/Oslo",serviceWorkers:"block"});
  await p.route("**/*",route=>{
   const q=route.request(),u=new URL(q.url()),method=q.method();
   if(q.resourceType()==="document"&&q.frame()===p.mainFrame())return q.url()===product&&method==="GET"?route.continue():route.abort();
   // Only anonymous date calendar read; no clicks on quantity, cart, checkout
   // or reservation actions, no credentials or provider requests inspected.
   if(/stripe\.com|paypal\.com/iu.test(u.hostname)&&method==="POST")return route.abort();
   if(["image","font","media"].includes(q.resourceType()))return route.abort();
   return route.continue();
  });
  const doc=await p.goto(product,{waitUntil:"domcontentloaded",timeout:budget()});
  if(!doc?.ok()||p.url()!==product)throw Error("Vestkantbadet public product URL changed");
  await p.locator(".react-datepicker__day[aria-label*=januar]").first().waitFor({state:"visible",timeout:budget()});
  await p.waitForFunction(()=>[...document.querySelectorAll(".react-datepicker__day[aria-label]")].filter(e=>e.getAttribute("aria-label")?.includes("januar 2027")).length===31&&[...document.querySelectorAll(".react-datepicker__day[aria-label]")].some(e=>e.getAttribute("aria-label")?.startsWith("Choose ")),{}, {timeout:budget()});
  const body=(await p.locator("body").innerText()).replace(/\s+/gu," ").trim();
  if(!body.includes("Vestkantbadet Basseng & Sauna")||!body.includes("Varer 1 timer 30 minutter")||!body.includes("325,00 kr".replace(/\s+/gu," ")))throw Error("Vestkantbadet product scope changed");
  const rows=await p.locator(".react-datepicker__day[aria-label]").evaluateAll(es=>es.filter(e=>e.getAttribute("aria-label")?.includes("januar 2027")).map(e=>[e.getAttribute("aria-label"),e.getAttribute("aria-disabled")]));
  verifyVestkant160Calendar(rows,first);
  return rows;
 }finally{await b.close();}
}
const week=unknown=>Array.from({length:7},(_,i)=>i===5?unknown:i===6?[{start:840,end:1200}]:[{start:420,end:i===4?1200:1260}]);
const oldNotes=["Fra 16 år. Eksterne gjester i Vestkantbadet, ikke takbassenget."];
const oldExceptions=[{from:"2026-12-21",to:"2027-01-03",unconfirmed:true}];
const newExceptions=[{from:"2026-12-21",to:"2027-01-01",unconfirmed:true},{from:"2027-01-03",to:"2027-01-03",unconfirmed:true}];
function legacy(source,until=through){return {kind:"swim",label:"Vestkantbadet",facilityOnly:true,week:week(null),validFrom:"2026-12-12",validTo:until,notes:oldNotes,source};}
function newGroup(source){
 return {kind:"swim",label:"Vestkantbadet",facilityOnly:true,week:week([]),validFrom:from,validTo:through,source,
 notes:["Ordinær adgang for eksterne dagsgjester, ikke takbassenget. Lørdager er det ingen ordinær ekstern dagsinngang i operatørens komplette gjestetabell og alle lørdager i januar er utilgjengelige i det offentlige bestillingsproduktet. Hotellgjester og medlemmer har egne tider, herunder lørdag 08–20.","Aldersgrense normalt 16 år. Operatørens FAQ kontrollert 2. januar oppgir også familiebading for eksterne med svømmedyktige barn fra 6 år og voksen søndag kl. 14–19. Bestill på forhånd eller spør i resepsjonen; plass avhenger av kapasitet. Sjekk særskilte avvik. Søndag 3. januar er fortsatt ikke bekreftet med ordinær klokketid."]};
}
function historic(s){
 const old=s.hours.find(g=>g.validFrom==="2026-12-12");
 return old&&legacy(old.source,"2027-01-01");
}
export function vestkant160Programme(source,s){
 const old=historic(s);return {hours:[...old?[old]:[],newGroup(source)],exceptions:structuredClone(newExceptions),hoursSupplement:{url:vestkant160.extraUrl,checkedAt:source.checkedAt}};
}
function matches(f,s,at){
 const r=vestkant160,source=s.sources?.hours;
 if(f.id!==r.id||f.sections.length!==1||f.sections[0]!==s||s.id!==r.id||f.directory!==r.url||s.website!==r.url||s.reservationOnly||s.nonPublicAccess||
 !matchesNordicReviewPin(f,s,r.destination)||s.location!=null||s.closure||s.notices?.length||s.holidays?.length||s.statusRequired||s.outdoorStatusRequired||s.sources?.specialHours||source?.url!==r.url)return false;
 if(!source.checkedAt&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
 if(!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>at)return false;
 if(s.hours.length===1&&same(s.hours[0],legacy(source))&&same(s.exceptions,oldExceptions)&&!s.sources.hoursSupplement)return true;
 const old=historic(s);if(old&&(!Number.isFinite(Date.parse(old.source.checkedAt))||Date.parse(old.source.checkedAt)>at||old.source.url!==r.url))return false;
 const p=vestkant160Programme(source,s);
 return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
}
export function norwegianVestkant160Route(f,now){
 const r=vestkant160,at=now.getTime(),s=f.sections[0];
 if(f.id!==r.id||!Number.isFinite(at)||at<Date.parse(checkedAt)||local.format(at)>through||!matches(f,s,at))return;
 return {id:r.id,url:()=>r.url,extraUrl:r.extraUrl,through,matches:(f,s)=>matches(f,s,at),
 collectTimetable:async(source,fetchImpl,ctx)=>{
  const first=local.format(new Date(source.checkedAt));if(first<from||first>through||!ctx.canStartSource())throw Error("Vestkantbadet calendar budget exhausted");
  const [html,extra]=await Promise.all([fetchNordicSource(r.url,{fetchImpl}),fetchNordicSource(r.extraUrl,{fetchImpl})]);verifyVestkant160Owner(html,extra);
  const rows=await ctx.norwegianBrowser(r.product,"vestkant-calendar","GET",{first,canStartSource:ctx.canStartSource,sourceDeadline:ctx.sourceDeadline});verifyVestkant160Calendar(rows,first);
  return vestkant160Programme(source,s);
 }};
}
export function applyVestkant160Receipt(candidate,reviewedSeed,at){
 const t=Date.parse(at),age=t-Date.parse(checkedAt),r=vestkant160;
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000||local.format(t)>through)return false;
 const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
 if(!f||!seed||!matches(f,f.sections[0],t)||!matches(seed,seed.sections[0],t))return false;
 const s=f.sections[0];if(s.hours.some(g=>g.validFrom===from))return false;
 const source={url:r.url,checkedAt},p=vestkant160Programme(source,s);
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 return true;
}
