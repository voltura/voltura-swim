import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {reviewSlot} from "./nordic-review-slots.mjs";

const id="is-skogarbod",website="https://www.forestlagoon.is/";
export const forestBookingUrl="https://booking.forestlagoon.is/experience";
export const forestBookingObserved="2027-01-01T04:08:07.088Z";
const pin=["Skógarböðin","","6513","Skógarböðin","Skógarböðum, 605 Akureyri (dreifbýli)","mixed",false];
const prices=["Hlýja 7.790 ISK","Ró (drykkur og handklæði) 10.950 ISK","Unun (tveir drykkir og handklæði) 11.950 ISK"];
const title="Bókunardæmi Skógarbaðanna 2027";
const through="2027-01-31";
// Visitor prices have a hard 24-hour visibility TTL (admissionVisible).
// Choose a future slot strictly beyond that TTL, so even if the next
// collection fails the displayed quote cannot outlive its actual visit time.
export function forestBookingDate(at){
  const first=new Date(Date.parse(at)+86400000).toISOString().slice(0,10);
  return Date.parse(first+"T10:00:00Z")>Date.parse(at)+86400000?first:
    new Date(Date.parse(first)+86400000).toISOString().slice(0,10);
}
const terms=at=>["Verð staðfest í opinberri bókun fyrir "+forestBookingDate(at)+" kl. 10:00. Verð getur verið háð dags- og bókunartíma.","Verð og aldurskjör barna og ungmenna eru ekki staðfest hér."];
export const forestBookingOffer=at=>({url:forestBookingUrl,checkedAt:at,title,scope:"Bókunardæmi fyrir einn fullorðinn (16+), "+forestBookingDate(at)+" kl. 10:00",prices:[...prices],terms:terms(at)});
const former=[
  {url:"https://www.forestlagoon.is/is",title:"Aðgangur í Skógarböðin",scope:"Hlýja – stakur almennur aðgangur 2026",
    prices:["Hlýja 7.490 ISK","Handklæðaleiga 1.400 ISK","Börn 6–15 ára 3.790 ISK","Börn 5 ára og yngri ókeypis"],terms:["Síðasti bókunartími er 18:30 fyrir börn 12 ára og yngri."]},
  {url:"https://www.forestlagoon.is/is",title:"Aðgangur í Skógarböðin",scope:"Warm – stakur almennur aðgangur",
    prices:["Warm 7.490 ISK","Handklæðaleiga 1.400 ISK","Börn 6–15 ára 3.790 ISK","Börn 5 ára og yngri ókeypis"],terms:["Calm og Delight eru aðrir pakkar. Tímabókaður miði tryggir aðeins aðgang á tilteknum tíma.","Síðasti bókunartími 18:30 fyrir börn 12 ára og yngri samkvæmt verðskrá."]},
];
const due=at=>Date.parse(at)>=Date.parse(forestBookingObserved)&&at.slice(0,10)<=through;
const identity=(f,s)=>f?.id===id&&s?.id===id&&f.sections.length===1&&s.website===website&&matchesNordicReviewPin(f,s,pin);
function owns(section,at){
  if(section.id!==id||section.website!==website||section.address!==pin[4]||section.name!==pin[3]||section.environment!==pin[5]||section.reservationOnly)return false;
  const prior=section.admission??[];
  if(!prior.length)return true;
  if(prior.length!==1)return false;
  const [a]=prior;
  if(!Number.isFinite(Date.parse(a.checkedAt))||Date.parse(a.checkedAt)>Date.parse(at))return false;
  if(Date.parse(a.checkedAt)<Date.parse("2027-01-01T00:00:00Z"))
    return former.some(x=>same(a,{...x,checkedAt:a.checkedAt}));
  return same(a,forestBookingOffer(a.checkedAt));
}
export function applyForestBookingObservation(f,s,entry,checkedAt){
  // Import the independently checked 2027 booking observation only while
  // fresh, and never replay it over new or independently verified offers.
  if(!due(checkedAt)||Date.parse(checkedAt)-Date.parse(forestBookingObserved)>=86400000||
    !identity(f,s)||!identity(entry?.facility,entry?.section)||!owns(s,forestBookingObserved)||
    s.admission?.[0]?.url===forestBookingUrl)return false;
  s.admission=[forestBookingOffer(forestBookingObserved)];
  return true;
}
// 145 named standing package prices are independent of the exact dated
// booking example. Preserve that receipt byte-for-byte, and never replace
// unrecognised or unrelated admission products.
export function recordForestStanding145(section,review,source,rechecked=false){
  if(review.forestStanding145!==true||section.id!==id||section.website!==website||section.address!==pin[4]||
    section.name!==pin[3]||section.environment!==pin[5]||section.reservationOnly||source.url!==review.url||
    !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(review.until)))return false;
  const a=section.admission??[],next={...structuredClone(review.offer),...source};
  const current=x=>x.url===review.url&&Number.isFinite(Date.parse(x.checkedAt))&&Date.parse(x.checkedAt)>=Date.parse(review.checkedAt)&&same(x,{...review.offer,url:review.url,checkedAt:x.checkedAt});
  const quote=x=>x.url===forestBookingUrl&&Number.isFinite(Date.parse(x.checkedAt))&&Date.parse(x.checkedAt)<=Date.parse(source.checkedAt)&&same(x,forestBookingOffer(x.checkedAt));
  const previous=x=>same(x,review.previous);
  if(a.length<1||a.length>2||a.filter(quote).length>1||a.filter(x=>previous(x)||current(x)).length>1||a.some(x=>!quote(x)&&!previous(x)&&!current(x)))return false;
  const existing=a.find(current);
  if(existing&&(!rechecked||Date.parse(existing.checkedAt)>=Date.parse(source.checkedAt)))return false;
  if(!existing&&!a.some(previous)&&!a.some(quote))return false;
  const replace=a.findIndex(x=>previous(x)||current(x));
  section.admission=replace>=0?a.map((x,i)=>i===replace?next:x):[...a,next];
  return true;
}
export function applyForestBookingTariff(section,offer){
  if(!due(offer?.checkedAt??"")||!owns(section,offer.checkedAt)||!same(offer,forestBookingOffer(offer.checkedAt)))return false;
  section.admission=[structuredClone(offer)];return true;
}
const allowedOps=new Set(["AssetReadQuery","Api_experience_FetchSlotBasedPrice","Api_av_FetchAvailabilityForCalenderMonth","Cms_structure_content_detail","Api_experience_FetchExperience","Api_experience_FetchExperiencePrice"]);
export function readOnlyForestBookingRequest(method,url,resourceType,postData){
  const u=new URL(url);
  if(u.origin==="https://booking.forestlagoon.is")return method==="GET"&&
    (resourceType!=="document"||u.pathname==="/experience");
  if(u.origin!=="https://bh-backend.bh.roanuz.com"||u.pathname!=="/bh/graphql/"||method!=="POST"||
     !["fetch","xhr"].includes(resourceType))return false;
  try{
    const p=JSON.parse(postData??"");
    return allowedOps.has(p.operationName)&&typeof p.query==="string"&&/^\s*query\b/u.test(p.query);
  }catch{return false;}
}
const normalize=s=>s.replace(/\s+/gu," ").trim();
export function parseForestBookingPriceSummary(text){
  const s=normalize(text);
  // All three prices must be the exact visible single-adult ISK quotes with
  // a public available booking button; no currency conversion or stale list.
  const labels=["Hlýja - Warm*","Ró - Calm*","Unun – Delight*"];
  const offsets=labels.map(label=>s.indexOf(label));
  if(!/^ISK EN Adults\b/u.test(s)||offsets.some((n,i)=>n<0||i>0&&n<=offsets[i-1]||s.indexOf(labels[i],n+1)!==-1))
    throw Error("Wrong Forest Lagoon booking currency or card identity");
  for(const [i,amount] of ["7,790","10,950","11,950"].entries()){
    const card=s.slice(offsets[i],offsets[i+1]??s.length);
    if(!card.includes("Total to pay ISK "+amount+" Book Now")||card.includes("Not available")||
      (card.match(/Total to pay ISK/gu)??[]).length!==1)throw Error("Forest Lagoon booking prices or access changed");
  }
  return [...prices];
}
export async function renderForestBookingPrice(checkedAt){
  const {chromium}=await import("playwright");
  const browser=await chromium.launch({headless:true,timeout:15000});
  try{
    const page=await browser.newPage({locale:"en-IS",timezoneId:"Atlantic/Reykjavik",acceptDownloads:false,serviceWorkers:"block"});
    await page.route("**/*",route=>{
      const r=route.request();
      return readOnlyForestBookingRequest(r.method(),r.url(),r.resourceType(),r.postData())?route.continue():route.abort();
    });
    const res=await page.goto(forestBookingUrl,{waitUntil:"domcontentloaded",timeout:15000});
    if(res?.status()!==200||res.url()!==forestBookingUrl||await page.title()!=="Forest Lagoon")
      throw Error("Wrong Forest Lagoon booking page");
    // Wait for the booking application to finish hydrating before clicking
    // currency: the shell can render the label before its handler exists.
    await page.getByText("Total to pay",{exact:true}).filter({visible:true}).first().waitFor({state:"visible",timeout:10000});
    const currency=page.getByText("Icelandic Króna",{exact:true});
    const selected=async()=>normalize(await page.locator("body").innerText());
    let text=await selected();
    if(!/^ISK EN Adults\b/u.test(text)){
      const current=page.getByText(/^(USD|CAD|EUR|GBP|DKK|CHF)$/u,{exact:true}).filter({visible:true}).first();
      await current.click({timeout:8000});await currency.click({timeout:8000});
    }
    const date=forestBookingDate(checkedAt);
    const label=new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"Atlantic/Reykjavik"}).format(new Date(date+"T00:00:00Z"));
    const quoteResponse=page.waitForResponse(response=>{
      const r=response.request();
      if(response.status()!==200||!readOnlyForestBookingRequest(r.method(),r.url(),r.resourceType(),r.postData())||
        r.method()!=="POST")return false;
      try{return JSON.parse(r.postData()).operationName==="Api_experience_FetchExperiencePrice";}catch{return false;}
    },{timeout:10000});
    await page.getByText(label,{exact:true}).filter({visible:true}).first().click({timeout:10000});
    await quoteResponse;
    await page.waitForURL(u=>u.origin==="https://booking.forestlagoon.is"&&u.pathname==="/experience"&&
      u.searchParams.get("date")===String(Date.parse(date))&&u.searchParams.get("time")==="10:00"&&
      u.searchParams.get("ADULTS")==="1"&&["CHILDREN","YOUNG_ADULTS","YOUTHS"].every(k=>u.searchParams.get(k)==="0"),{timeout:8000});
    // Wait for the selected date's actual available price card and never
    // click Book Now, purchase, login or commit a reservation.
    await page.getByText("ISK 7,790",{exact:true}).filter({visible:true}).first().waitFor({state:"visible",timeout:10000});
    text=await selected();
    parseForestBookingPriceSummary(text);
    return forestBookingOffer(checkedAt);
  }finally{await browser.close();}
}
export function forestBookingTariff(f,now,plan,allowBrowser){
  const checkedAt=now.toISOString(),s=f.sections?.[0];
  if(!due(checkedAt)||!identity(f,s)||!owns(s,checkedAt))return;
  if(plan){plan(id,"admission","forestBookingTariff",forestBookingUrl,undefined,through);return;}
  if(!allowBrowser||reviewSlot(checkedAt)%24!==6||s.admission?.[0]?.url===forestBookingUrl&&
    Date.parse(checkedAt)-Date.parse(s.admission[0].checkedAt)<12*3600000)return;
  return {url:forestBookingUrl,async verify(html){
    const $=load(html);
    if($("title").text()!=="Forest Lagoon"||Buffer.byteLength(html)>1500000||$("meta[http-equiv=refresh i]").length)
      throw Error("Unexpected Forest Lagoon booking shell");
    return renderForestBookingPrice(checkedAt);
  }};
}
