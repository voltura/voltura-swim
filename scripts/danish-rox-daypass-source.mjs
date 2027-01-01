import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";

export const roxSpaWebsite="https://roxresort.com/spa/";
const roxFamilyWebsite="https://roxresort.com/family/";
const ageConflict="the admission is for adults from the age of 20+";
export const roxDaypassUrl="https://booking.roxresort.com/en/extras/d14f754b-4807-4b72-912c-6fb4963a0f99";
const bookingOrigin="https://booking.roxresort.com";
const categoryId="57ed1c92-38c8-4d98-880e-c5c2b1827c29";
const categoryUrl=bookingOrigin+"/en/extras?category="+categoryId;
const calendarOrigin="https://restapi.bookvisit.com";
const calendarPath="/addons/standalone-addon-calendar-v1";
const pricesPath="/addons/standalone-addon-prices-v1";
const firstDate="2027-01-05";
const slots=[["Pool Lounge Entrance - 9:00 to 13:00",395],["Pool Lounge Entrance - 18:00 to 22:00",495]];
const title="DAYPASS – Rox Resort";
const visibleProofs=[
  "Pool Club & Spa 9:00-13:00",
  "Pool Club & Spa 12:00-15:00",
  "Pool Club & Spa 18:00-22:00",
  "Loan of bathrobe, slippers and towels",
  "The age limit is 16."
];
const dates=[
  ["2027-01-05","Tuesday, January 5, 2027",5,395],
  ["2027-01-07","Thursday, January 7, 2027",7,395],
  ["2027-01-08","Friday, January 8, 2027",8,595],
  ["2027-01-12","Tuesday, January 12, 2027",12,395],
];
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const reject=()=>{throw Error("Rox public daypass/calendar evidence changed");};
const hidden=($,n)=>$(n).closest("[hidden],[inert],[aria-hidden=true i],s,strike,del,template").length||
  [n,...$(n).parents().toArray()].some(x=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(x).attr("style")??""));

// The hotel itself links its exact public category. The booking provider's
// streaming page contains the corresponding named daypass anchor. Do not
// interpret a category price or a combined lunch package as this daypass.
export function verifyRoxDaypassLinks(operatorHtml,categoryHtml,familyHtml){
  const $=load(operatorHtml),c=load(categoryHtml),f=load(familyHtml);
  const a=$("a[href]").filter((_,n)=>{
    const u=new URL($(n).attr("href"),roxSpaWebsite);
    return u.href===bookingOrigin+"/extras?category="+categoryId&&norm($(n).text()).toLowerCase()==="book day pass";
  });
  const cards=c("a[href]").filter((_,n)=>{
    const u=new URL(c(n).attr("href"),categoryUrl);
    const heading=c(n).find("h2,h3,h4");
    return u.origin===bookingOrigin&&u.pathname===new URL(roxDaypassUrl).pathname&&
      (heading.toArray().some(x=>norm(c(x).text())==="DAYPASS")||
       norm(c(n).text()).startsWith("DAYPASSEscape everyday life and prepare yourself for some luxury!"));
  });
  if($("title").text().trim()!=="Pool Club & Wellness - Rox Resort© | Køge, Copenhagen"||
     $("link[rel=canonical]").attr("href")!==roxSpaWebsite||$("base,meta[http-equiv=refresh i]").length||
     !a.length||!a.toArray().some(n=>!hidden($,n))||c("title").text().trim()!=="Book Dayspa – Rox Resort"||
     c("base,meta[http-equiv=refresh i]").length||cards.length!==1||
     !norm(cards.text()).includes("Pool Club & Spa 9:00-13:00")||
     f("link[rel=canonical]").attr("href")!==roxFamilyWebsite||
     !f("p").toArray().some(n=>!hidden(f,n)&&norm(f(n).text()).includes(ageConflict))||f("base,meta[http-equiv=refresh i]").length)reject();
}

// Only these public, dated, visible calendar observations are projected.
// The published calendar price is not a reservation or price guarantee.
export function roxDaypassEvidence(requested,data){
  if(requested!==roxDaypassUrl||data?.title!==title||data.headingCount!==1||
     typeof data.productText!=="string"||data.productText.length>1500||
     !visibleProofs.every(v=>norm(data.productText).includes(v))||
     !Array.isArray(data.rows)||data.rows.length!==dates.length)reject();
  const projection=[];
  for(const [date,label,day,amount] of dates){
    const rows=data.rows.filter(r=>r.date===date);
    if(rows.length!==1||rows[0].visible!==true||rows[0].disabled!==false||rows[0].label!==label||
       norm(rows[0].text)!==day+" "+amount+" "+label+" , "+amount+" DKK")reject();
    projection.push({date,calendarPrice:amount,currency:"DKK"});
  }
  if(!Array.isArray(data.slots)||data.slots.length!==slots.length)reject();
  const slotProjection=[];
  for(const [label,amount] of slots){
    const matches=data.slots.filter(r=>r.label===label);
    if(matches.length!==1||matches[0].visible!==true||
       norm(matches[0].text)!==label+" From "+amount+" DKK")reject();
    slotProjection.push({date:firstDate,label,fromPrice:amount,currency:"DKK"});
  }
  return Buffer.from(JSON.stringify({website:roxSpaWebsite,product:requested,title,proofs:visibleProofs,
    rows:projection,slots:slotProjection,conflictingAgePolicy:{source:roxFamilyWebsite,text:ageConflict}}));
}

function isCalendarRead(r,u){
  // This is the unauthenticated visitor-facing calendar operation invoked
  // by the provider's own UI. The provider's script handles its transport;
  // no authorization header, token, cookie or raw payload is collected.
  if(u.origin!==calendarOrigin||u.pathname!==calendarPath||u.search||r.method()!=="POST"||
     !["xhr","fetch"].includes(r.resourceType()))return false;
  try{
    const body=r.postDataJSON();
    if(!body||typeof body!=="object"||Object.keys(body).sort().join(",")!==
      "addOnPackageIds,addonIds,allowCalendarToMoveForward,channelId,firstDayOfWeek,month,requiredAvailabilityNumber,year"||
      !Array.isArray(body.addonIds)||body.addonIds.length||
      !Array.isArray(body.addOnPackageIds)||body.addOnPackageIds.length!==1||body.addOnPackageIds[0]!==new URL(roxDaypassUrl).pathname.split("/").at(-1)||
      body.requiredAvailabilityNumber!==1||body.year!==2027||![1,2].includes(body.month)||
      typeof body.allowCalendarToMoveForward!=="boolean"||typeof body.channelId!=="string"||
      typeof body.firstDayOfWeek!=="string")return false;
    return true;
  }catch{return false;}
}
function isPriceRead(r,u){
  if(u.origin!==calendarOrigin||u.pathname!==pricesPath||u.search||r.method()!=="POST"||
     !["xhr","fetch"].includes(r.resourceType()))return false;
  try{
    const body=r.postDataJSON();
    return body&&typeof body==="object"&&Object.keys(body).sort().join(",")==="channelId,searchEndDate,searchStartDate"&&
      typeof body.channelId==="string"&&body.searchStartDate===firstDate&&body.searchEndDate===firstDate;
  }catch{return false;}
}
export async function readRoxDaypass(requested,fetchImpl=globalThis.fetch){
  if(requested!==roxDaypassUrl||fetchImpl!==globalThis.fetch)reject();
  const [operator,category,family]=await Promise.all([fetchNordicSource(roxSpaWebsite,{fetchImpl}),fetchNordicSource(categoryUrl,{fetchImpl}),fetchNordicSource(roxFamilyWebsite,{fetchImpl})]);
  verifyRoxDaypassLinks(operator,category,family);
  const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:15000});
  try{
    const p=await browser.newPage({locale:"en-US",timezoneId:"Europe/Copenhagen",serviceWorkers:"block"});
    let requests=0,calendarRequests=0,priceRequests=0,calendarFailure=false;
    await p.route("**/*",route=>{
      const r=route.request(),u=new URL(r.url());
      if(u.protocol!=="https:"||u.username||u.password||r.redirectedFrom())return route.abort();
      const navigate=r.isNavigationRequest()&&r.frame()===p.mainFrame()&&r.url()===requested&&r.method()==="GET";
      const asset=!r.isNavigationRequest()&&u.origin===bookingOrigin&&u.pathname.startsWith("/_next/static/")&&
        r.method()==="GET"&&["script","stylesheet"].includes(r.resourceType());
      const calendar=isCalendarRead(r,u),prices=isPriceRead(r,u);
      if(!(navigate||asset||calendar||prices)||++requests>80||calendar&&++calendarRequests>4||prices&&++priceRequests>1)return route.abort();
      return route.continue();
    });
    p.on("response",r=>{if(new URL(r.url()).origin===calendarOrigin&&[calendarPath,pricesPath].includes(new URL(r.url()).pathname)&&!r.ok())calendarFailure=true;});
    const response=await p.goto(requested,{waitUntil:"domcontentloaded",timeout:20000});
    if(response?.status()!==200||response.url()!==requested||response.request().redirectedFrom()||
      response.headers().refresh!==undefined||!/^text\/html(?:;|$)/iu.test(response.headers()["content-type"]??""))reject();
    await p.getByText("Tuesday, January 5, 2027",{exact:false}).first().waitFor({state:"attached",timeout:15000});
    const data=await p.evaluate(targetDates=>{
      const visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility==="visible"&&
        !n.closest("[hidden],[inert],[aria-hidden=true i]");
      const headings=[...document.querySelectorAll("h1")].filter(n=>visible(n)&&n.innerText==="DAYPASS");
      const rows=[...document.querySelectorAll("[role=gridcell]")].flatMap(n=>{
        const times=[...n.querySelectorAll("time[datetime]")];if(times.length!==1)return [];
        const date=times[0].getAttribute("datetime");
        if(!targetDates.includes(date))return [];
        return [{date,label:times[0].innerText,text:n.innerText,visible:Boolean(visible(n)),disabled:n.getAttribute("aria-disabled")!=="false"}];
      });
      return {title:document.title,headingCount:headings.length,productText:headings[0]?.parentElement?.innerText,rows};
    },dates.map(([date])=>date));
    // Selecting a date only performs a public availability query. Never
    // click ADD, CONTINUE, payment, checkout, or any reservation button.
    await p.locator('[role=gridcell]:has(time[datetime="2027-01-05"])').click({timeout:10000});
    await p.getByText(slots[0][0],{exact:true}).waitFor({state:"visible",timeout:15000});
    await p.getByText(slots[1][0],{exact:true}).waitFor({state:"visible",timeout:15000});
    data.slots=await p.evaluate(labels=>{
      const visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility==="visible"&&
        !n.closest("[hidden],[inert],[aria-hidden=true i]");
      return [...document.querySelectorAll("p")].filter(n=>labels.includes(n.innerText)).map(n=>({
        label:n.innerText,text:n.parentElement?.parentElement?.innerText,visible:Boolean(visible(n))
      }));
    },slots.map(([label])=>label));
    if(p.url()!==requested||calendarFailure||!calendarRequests||priceRequests!==1)reject();
    return roxDaypassEvidence(requested,data);
  }finally{await browser.close();}
}
