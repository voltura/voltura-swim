import {sourceDownloadError,isTransientSourceError,bookVisitPacing,retryAfterMilliseconds} from "./source-response.mjs";
import {load} from "cheerio";
import {bookVisitProductRows} from "./swedish-day-pass-hours.mjs";
const venue="varbergs-kusthotell-spa",owner="https://varbergskusthotell.se/spa-varberg/";
const origin="https://boka.varbergskusthotell.se",id="d0a39ee1-19f8-4eff-bf9e-ab58f6784169";
const category=origin+"/extras",url=origin+"/en/extras/"+id,calendar="https://restapi.bookvisit.com/addons/standalone-addon-calendar-v1";
const title="Dagspa – daterade kalenderpriser";
const heading="Dagspa utan övernattning";
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const terms=["Kalenderns frånpriser för datum som har visad tillgänglighet vid kontrollen. Slutligt pris och spatid kan variera; kontrollera i bokningen.","Dagspa utan övernattning; lån av badrock, handduk och tofflor ingår. Åldersgräns 13 år."];
export const varbergCalendarUrl=url;
export function isVarbergCalendar150(facility,section,rule){
 return facility===venue&&section===venue&&rule.format==="varbergCalendar150"&&rule.url===url&&rule.title===title&&rule.heading===heading&&rule.validFrom==="2027-01-02"&&rule.validTo==="2027-01-31";
}
function dayOffset(today,days){const d=new Date(today+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
function verifyVarbergOwner(ownerHtml){
 const $=load(ownerHtml);
 const links=$("a[href]").toArray().filter(n=>norm($(n).text())==="BOKA DAGSPA"&&$(n).attr("href")===category&&!$(n).closest("[hidden],[inert],[aria-hidden=true i]").length);
 if($("link[rel=canonical]").attr("href")!==owner||$("title").text()!=="Spa - Varbergs Kusthotell"||!links.length)throw Error("Changed Varberg day spa operator link");
}
function verifyVarbergCategory(categoryHtml){
 const c=load(categoryHtml);
 const cards=c("a[href]").toArray().filter(n=>{const h=c(n).attr("href");if(!URL.canParse(h,category))return false;return new URL(h,category).origin===origin&&new URL(h,category).pathname==="/extras/"+id&&norm(c(n).text()).startsWith("DagspaUpptäck våra nyrenoverade spamiljöer")});
 if(c("title").text()!=="Boka dagsaktiviteter – Varbergs Kusthotell"||cards.length!==1)throw Error("Changed Varberg category product");
}
function verifyVarbergProduct(productHtml){
 const p=load(productHtml),product=bookVisitProductRows(p,url,"Day Spa").join(" ");
 if(p("title").text()!=="Day Spa – Varbergs Kusthotell"||!["A day spa visit gives you access to our entire spa","three new outdoor pools","Bathrobe, towel and slippers are included","The spa at Varbergs Kusthotell has an age limit of 13 years."].every(x=>product.includes(x)))throw Error("Changed Varberg day spa identity");
}
export function verifyVarbergLinks(ownerHtml,categoryHtml,productHtml){verifyVarbergOwner(ownerHtml);verifyVarbergCategory(categoryHtml);verifyVarbergProduct(productHtml);}
export function varbergCalendarPrices150(data,today){
 if(!/^2027-01-\d\d$/u.test(today)||data?.title!=="Day Spa – Varbergs Kusthotell"||data.heading!=="DAY SPA"||!Array.isArray(data.rows)||data.rows.length>14)throw Error("Unverified Varberg calendar");
 const seen=new Set(),rows=[];
 for(const r of data.rows){
   if(!r.visible||r.disabled||!/^2027-\d\d-\d\d$/u.test(r.date)||seen.has(r.date)||r.date<today||r.date>dayOffset(today,7))throw Error("Changed Varberg calendar dates");
   const d=new Date(r.date+"T12:00:00Z");
   const label=new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"}).format(d);
   const re=/^(\d{1,2}) (\d{2,4}) (.+) , (\d{2,4}) SEK$/u,m=norm(r.text).match(re);
   if(!m||Number(m[1])!==d.getUTCDate()||m[2]!==m[4]||m[3]!==label||Number(m[2])<100||Number(m[2])>2000)throw Error("Unverified Varberg displayed calendar price");
   seen.add(r.date);rows.push([r.date,Number(m[2])]);
 }
 if(!rows.length)throw Error("No verified public Varberg day spa prices");
 const examples=[];for(const [date,price] of rows.sort())if(!examples.some(x=>x[1]===price))examples.push([date,price]);
 return {prices:examples.map(([date,price])=>date+": dagspa från "+price+" kr"),terms:[...terms]};
}
// A short reuse window is safe only for our exact dated quote observations;
// preserve their original receipt timestamp and never extend the quote day.
function validVarbergObservation(rule,previous,stamp,today,maxAge){
 if(!isVarbergCalendar150(venue,venue,rule)||!previous||previous.url!==url||previous.title!==title||previous.scope!==heading||
    today<rule.validFrom||today>rule.validTo||JSON.stringify(previous.terms)!==JSON.stringify(terms)||!Array.isArray(previous.prices)||!previous.prices.length||previous.prices.length>8)return;
 const elapsed=Date.parse(stamp)-Date.parse(previous.checkedAt);
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>maxAge||new Date(previous.checkedAt).toLocaleDateString("sv-SE",{timeZone:"Europe/Stockholm"})!==today)return;
 const amounts=new Set();
 for(const x of previous.prices){const m=x.match(/^(2027-\d\d-\d\d): dagspa från (\d{3,4}) kr$/u);if(!m||m[1]<today||m[1]>dayOffset(today,7)||Number(m[2])<100||Number(m[2])>2000||amounts.has(m[2]))return;amounts.add(m[2]);}
 return previous;
}
export function cachedVarbergCalendar150(rule,previous,stamp,today){return validVarbergObservation(rule,previous,stamp,today,2*60*60*1000);}
// Only invoked on typed transport failure; the normal two-hour fresh probe remains mandatory.
export function retainedVarbergCalendar150(rule,previous,stamp,today){return validVarbergObservation(rule,previous,stamp,today,6*60*60*1000);}
export async function collectVarbergCalendar150(rule,fetchOfficial,today,pace=bookVisitPacing()){
 if(!isVarbergCalendar150(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Varberg tariff rule");
 const o=await fetchOfficial(owner);verifyVarbergOwner(o);
 const c=await fetchOfficial(category);verifyVarbergCategory(c);
 const p=await fetchOfficial(url);verifyVarbergProduct(p);
 const {chromium}=await import("playwright"),b=await chromium.launch({headless:true,timeout:15000});
 try{
  const page=await b.newPage({locale:"en-US",timezoneId:"Europe/Stockholm",serviceWorkers:"block"});let calls=0,requests=0,failed=false,calendarFailure,permanentCalendarFailure=false;
  await page.route("**/*",async route=>{
   const r=route.request(),u=new URL(r.url());
   if(u.protocol!=="https:"||u.username||u.password||r.redirectedFrom()||++requests>90)return route.abort();
   if(r.isNavigationRequest()&&r.frame()===page.mainFrame()&&r.url()===url&&r.method()==="GET")return route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:p});
   if(!r.isNavigationRequest()&&u.origin===origin&&u.pathname.startsWith("/_next/static/")&&r.method()==="GET"&&["script","stylesheet"].includes(r.resourceType()))return route.continue();
   if(!failed&&r.url()===calendar&&r.method()==="POST"&&["xhr","fetch"].includes(r.resourceType()))try{
    const q=r.postDataJSON();
    if(++calls<=4&&q.addOnPackageIds?.length===1&&q.addOnPackageIds[0]===id&&q.addonIds?.length===0&&q.requiredAvailabilityNumber===1&&q.year===2027&&[1,2].includes(q.month)&&typeof q.channelId==="string"&&q.firstDayOfWeek==="Monday"){await pace.beforeRequest(calendar);if(!failed)return route.continue();}
   }catch(e){if(isTransientSourceError(e))calendarFailure=e;else permanentCalendarFailure=true;failed=true;}
   return route.abort();
  });
  page.on("response",r=>{if(r.url()===calendar&&!r.ok()){failed=true;if(r.status()===429)pace.throttle(retryAfterMilliseconds(r.headers()["retry-after"]));const e=sourceDownloadError({status:r.status()},"Varberg public calendar transport failed: HTTP "+r.status());if(isTransientSourceError(e))calendarFailure=e;else permanentCalendarFailure=true;}});
  await page.goto(url,{waitUntil:"domcontentloaded",timeout:20000});
  const grid='[role="gridcell"][data-testid="calendar_day_available"][aria-disabled=false]';
  try{await page.locator(grid+' time[datetime]').first().waitFor({state:"attached",timeout:45000});await page.waitForLoadState("networkidle",{timeout:45000});}catch(e){if(calendarFailure&&!permanentCalendarFailure)throw calendarFailure;throw e;}
  const data=await page.evaluate(({today,last,grid})=>{
   const visible=n=>!!(n.getClientRects().length&&getComputedStyle(n).visibility==="visible"&&!n.closest("[hidden],[inert],[aria-hidden=true i]"));
   const h=[...document.querySelectorAll("h1")].filter(visible);
   const rows=[...document.querySelectorAll(grid)].flatMap(n=>{const times=n.querySelectorAll("time[datetime]");if(times.length!==1)return [];const date=times[0].getAttribute("datetime");if(date<today||date>last)return [];return [{date,text:n.innerText,visible:visible(n),disabled:n.getAttribute("aria-disabled")!=="false"}]});
   return {title:document.title,heading:h.length===1?h[0].innerText:"",rows};
  },{today,last:dayOffset(today,7),grid});
  if(page.url()!==url||!calls)throw Error("Unavailable Varberg calendar");
  if(failed)throw !permanentCalendarFailure&&calendarFailure?calendarFailure:Error("Unavailable Varberg calendar");
  return varbergCalendarPrices150(data,today);
 }finally{await b.close();}
}
