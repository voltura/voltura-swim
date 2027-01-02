// Public booking calendars are read through the normal, anonymous,
// interactive booking UI. Never acquire or replay the site's API credentials,
// create a cart, select a quantity, click Add/Book/Continue, or retain HTML.
import {load} from "cheerio";
import {addDays} from "../src/availability.ts";
const fyOrigin="https://booking.fyriresort.com",romOrigin="https://book.romskogspa.no";
const fyProduct="770181dc-c6ac-4848-b319-565fc364a561",fyChannel="dc01dedf-e253-478f-b119-650ee949c676";
const romChannel="5f6ba67b-14d4-43de-889a-79a1cb542fc0",romDay="0605c738-6f4e-4d9c-aed0-27b733ae0e95",romEvening="eef707ce-984a-473b-8ed7-871155698575";
const api="https://restapi.bookvisit.com/addons/standalone-addon-prices-v1";
export const fyriBooking158=fyOrigin+"/extras/"+fyProduct+"?channelid="+fyChannel+"&langid=2";
export const romskogDayBooking158=romOrigin+"/extras/"+romDay;
export const romskogEveningBooking158=romOrigin+"/extras/"+romEvening;
export const fyriOptions158=[
 {key:"morning",id:"63da9a56-c09b-4f99-89b9-d744eec61404",name:"Daypass Pool Club Morning 10:00-12:00",start:600,end:720},
 {key:"day",id:"2a0f026d-288a-4141-ad1f-e5fb3680b529",name:"Daypass Pool Club 13:00-16:00",start:780,end:960},
 {key:"afternoon",id:"a4208d68-6c41-4a59-b87d-738c1f47e5fc",name:"Daypass Pool Club Afternoon 16:15 - 19:15",start:975,end:1155},
 {key:"evening",id:"eb24f29f-08f2-4ae0-8af7-31f59854e567",name:"Daypass Evening 19:30 - 23:00",start:1170,end:1380}
];
const specs=new Map([
 [fyriBooking158,{title:"Daypass Pool Club – Fýri",heading:"Daypass Pool Club",kind:"fyri",channel:fyChannel,id:fyProduct,locale:"en-GB",
  proof:["Pool Club access 10:00 AM – 12:00 PM","Pool Club access 1:00 PM – 4:00 PM","Pool Club access 4:15 PM – 7:15 PM","Pool Club access 7:30 PM – 11:00 PM","A minimum of one adult (18+) per reservation is required","only permitted in the outdoor pool"]}],
 [romskogDayBooking158,{title:"DAGSPA – Rømskog Hotell Spa & Resort",heading:"DAGSPA",kind:"romDay",channel:romChannel,id:romDay,locale:"nb-NO",proof:["Vortungen","Innendørs finner du svømmebasseng"]}],
 [romskogEveningBooking158,{title:"KVELDS SPA – Rømskog Hotell Spa & Resort",heading:"KVELDS SPA",kind:"romEvening",channel:romChannel,id:romEvening,locale:"nb-NO",proof:["4-retters middag","Innendørs finner du svømmebasseng"]}],
]);
export const bookvisit158Urls=[...specs.keys()];
const through="2027-01-31",from="2027-01-02";
const normal=v=>v.replace(/\s+/gu," ").trim();
const dateRx=/^2027-01-\d\d$/u;
const dateValid=s=>dateRx.test(s)&&s>=from&&s<=through&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function assertProduct(url,html){
 const r=specs.get(url),$=load(html);
 if(!r||$("title").length!==1||normal($("title").text())!==r.title||$("h1").length!==1||normal($("h1").text())!==r.heading||
 $("h1").closest("[inert],[aria-hidden=true i],template").length||$("h1").parents("[hidden]").toArray().some(e=>e.name!=="div"||!/^S:\d+$/u.test(e.attribs.id??"")))throw Error("BookVisit product identity changed");
 const body=normal($("h1").parent().text());
 if(r.proof.some(x=>!body.includes(x)))throw Error("BookVisit advertised package changed");
 if(r.kind==="fyri"){
  // Only public product names and IDs from the normal page; the response
  // is never written to disk and no API-key/session material is extracted.
  const text=html.replace(/\\+"/gu,'"');
  const offers=[...text.matchAll(/"addOnId":"([a-f0-9-]{36})","description":null,"images":\[\],"name":"([^"]*Daypass[^"]*)"/gu)].map(m=>[m[1],normal(m[2])]);
  if(fyriOptions158.some(({id,name})=>!offers.some(([key,label])=>key===id&&label===name)||offers.some(([key,label])=>key===id&&label!==name)))
   throw Error("Fýri public option identity changed");
 }
}
function adultAvailable(list){
 return Array.isArray(list)&&list.some(a=>a?.ageGroupInfo?.isAdult===true&&a.ageGroupInfo.isChild===false&&Number.isSafeInteger(a.maxUnits)&&a.maxUnits>0&&Number.isFinite(a.price)&&a.price>0);
}
function exactDateAlternatives(item,date){
 if(!Array.isArray(item.dayAlternatives)||item.dayAlternatives.length!==1||item.dayAlternatives[0].date!==date+"T00:00:00Z")throw Error("BookVisit option lacks exact date");
 return adultAvailable(item.dayAlternatives[0].alternatives);
}
export function parseBookvisit158Response(url,date,result){
 const spec=specs.get(url);
 if(!spec||!dateValid(date)||!(result?.currency==="NOK"||result?.currency?.currencyCode==="NOK"))throw Error("BookVisit date or currency changed");
 if(spec.kind==="fyri"){
  const list=result.extraPackagePriceSearchResults?.filter(x=>x.addOnPackageId===spec.id),items=list?.[0]?.extraBookableAlternatives;
  if(list?.length!==1||!Array.isArray(items)||items.length!==fyriOptions158.length||new Set(items.map(a=>a.addOnId)).size!==items.length)throw Error("Fýri product options changed");
  return fyriOptions158.flatMap(option=>{
   const item=items.find(a=>a.addOnId===option.id);
   if(!item||item.addOnType!=="Other"||typeof item.available!=="boolean"||item.hasTimeSlots!==false)throw Error("Fýri option evidence changed");
   if(!item.available){if(adultAvailable(item.alternatives)||item.dayAlternatives?.some(d=>adultAvailable(d.alternatives)))throw Error("Contradictory Fýri availability");return [];}
   return exactDateAlternatives(item,date)?[option.key]:[];
  });
 }
 const rows=result.extraPriceSearchResults?.filter(x=>x.addOnId===spec.id),item=rows?.[0]?.standaloneAddOnBookableAlternatives;
 if(rows?.length!==1||item?.addOnId!==spec.id||item.addOnType!==(spec.kind==="romDay"?"Spa":"Other")||typeof item.available!=="boolean"||item.hasTimeSlots!==false)throw Error("Rømskog product option changed");
 if(!item.available){if(adultAvailable(item.alternatives)||item.dayAlternatives?.some(d=>adultAvailable(d.alternatives)))throw Error("Contradictory Rømskog availability");return [];}
 // The public evening product has a selected valid arrival date in the
 // calendar, and its own selected-date query returns a general alternative.
 // Day product additionally includes a date-specific alternative.
 const available=spec.kind==="romDay"?exactDateAlternatives(item,date):item.dayAlternatives?exactDateAlternatives(item,date):adultAvailable(item.alternatives);
 return available?[spec.kind]:[];
}
function requestMatches(response,spec,date){
 if(response.url()!==api||response.request().method()!=="POST")return false;
 try{const p=response.request().postDataJSON();return p.channelId===spec.channel&&p.searchStartDate===date&&p.searchEndDate===date;}catch{return false;}
}
export async function readBookvisit158(url,{first,last,canStartSource=()=>true,sourceDeadline=Infinity}={}){
 const spec=specs.get(url);
 if(!spec||!dateValid(first)||!dateValid(last)||first>last||last>addDays(first,6))throw Error("Unexpected BookVisit public date period");
 const budget=()=>{
  const remaining=sourceDeadline-performance.now();
  if(!canStartSource()||remaining<1000)throw Error("BookVisit source budget exhausted");
  return Math.min(12000,remaining);
 };
 const {chromium}=await import("playwright");
 const browser=await chromium.launch({headless:true,timeout:budget()});
 try{
  const page=await browser.newPage({locale:spec.locale,timezoneId:"Europe/Oslo",serviceWorkers:"block"});
  await page.route("**/*",route=>{
   const q=route.request(),u=new URL(q.url()),type=q.resourceType(),method=q.method();
   if(type==="document"&&q.frame()===page.mainFrame())return q.url()===url&&method==="GET"?route.continue():route.abort();
   // Constrain the booking service to public read operations. The consent
   // manager and ordinary static assets must render normally; the anonymous
   // browser chooses necessary-only consent and discards its temporary state.
   const bookingService=u.origin===new URL(url).origin||u.hostname==="restapi.bookvisit.com";
   if(bookingService&&!["GET","OPTIONS"].includes(method))return method==="POST"&&u.origin==="https://restapi.bookvisit.com"&&["/addons/standalone-addon-calendar-v1","/addons/standalone-addon-prices-v1"].includes(u.pathname)?route.continue():route.abort();
   return route.continue();
  });
  const doc=await page.goto(url,{waitUntil:"domcontentloaded",timeout:budget()});
  if(!doc?.ok()||doc.url()!==url||!/^text\/html\b/iu.test(doc.headers()["content-type"]??""))throw Error("BookVisit public product response changed (HTTP "+(doc?.status()??"unknown")+")");
  const html=await doc.text();
  if(Buffer.byteLength(html)>4_000_000)throw Error("BookVisit product document too large");
  assertProduct(url,html);
  // The Next streaming response initially wraps the product in a hidden
  // S:n fragment. Verify that hydration actually reveals the same product.
  const heading=page.locator("h1");await heading.waitFor({state:"visible",timeout:budget()});
  const visible=await heading.evaluate(h=>({heading:h.innerText,body:h.parentElement.innerText,hidden:!!h.closest("[hidden],[inert],[aria-hidden=true],template")}));
  if(visible.hidden||normal(visible.heading)!==spec.heading||spec.proof.some(x=>!normal(visible.body).includes(x)))throw Error("BookVisit visible product changed");
  // Calendar state is populated asynchronously; do not treat a loading
  // placeholder as an unavailable day.
  await page.locator('[role="gridcell"] time[datetime="'+first+'"]').first().waitFor({state:"attached",timeout:budget()});
  const handleConsent=async()=>{
   const customize=page.getByText("Customize",{exact:true});
   if(await customize.count()&&await customize.first().isVisible()){
    await customize.first().click({timeout:budget()});
    const necessary=page.getByRole("button",{name:"Use necessary cookies only",exact:true});
    await necessary.click({timeout:budget()});
    await page.locator("#CybotCookiebotDialog").waitFor({state:"hidden",timeout:budget()});
   }
  };
  await handleConsent();
  const rows=[];
  for(let date=first;date<=last;date=addDays(date,1)){
   const cell=page.locator('[role="gridcell"]:has(time[datetime="'+date+'"])');
   await cell.first().waitFor({state:"visible",timeout:budget()});
   if(await cell.count()!==1)throw Error("BookVisit calendar date ambiguous");
   const disabled=await cell.getAttribute("aria-disabled"),kind=await cell.getAttribute("data-testid");
   if(disabled==="true"){
    if(!kind?.includes("calendar_day_"))throw Error("BookVisit unselectable date not verified");
    rows.push({date,keys:[]});continue;
   }
   if(disabled!=="false"||kind!=="calendar_day_available")throw Error("BookVisit calendar state changed");
   await handleConsent();
   let response;try{[response]=await Promise.all([page.waitForResponse(r=>requestMatches(r,spec,date),{timeout:budget()}),cell.click({timeout:budget()})]);}
   catch(error){throw Error("BookVisit selected-date response unavailable for "+date+": "+error.message);}
   if(response.status()!==200||!/^application\/json\b/iu.test(response.headers()["content-type"]??""))throw Error("BookVisit inventory response changed");
   const bytes=await response.body();if(bytes.length>250000)throw Error("BookVisit inventory response too large");
   rows.push({date,keys:parseBookvisit158Response(url,date,JSON.parse(bytes))});
  }
  return rows;
 }finally{await browser.close();}
}
