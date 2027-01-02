import {load} from "cheerio";
import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
import {shownBookVisitNode} from "./swedish-day-pass-hours.mjs";
const venue="nattaro-stugby-bastu",owner="https://nattaro.se/aktiviteter/basta-pa-var-o/";
const origin="https://online.bookvisit.com",channel="cdce2684-4f72-46e3-b2b8-e50b7a3d45cf",product="de8a4c1c-db6a-4515-965c-01bdc24d98a0";
const ownerLink=origin+"/our-extras/list?channelId="+channel,category=origin+"/extras?channelid="+channel;
const path="/extras/"+product+"?channelid="+channel,url=origin+path;
const calendar="https://restapi.bookvisit.com/addons/standalone-addon-calendar-v1",quote="https://restapi.bookvisit.com/addons/standalone-addon-prices-v1";
const title="Stugbybastun – daterat bokningspris 2027",heading="Stugby-bastu, kl. 13.00-14.30";
const pageTitle=heading+" – Nåttarö Gård & Resort AB",date="2027-05-01";
const notes=["Exempel på pris för just denna lediga 90-minuterstid i bokningen. Andra datum, tider eller tillgänglighet kan ge annat pris; kontrollera aktuell bokning.",
 "Bokningen gäller stugbyns bastu med två gruppstorlekar från 2027. Nyckeln hämtas på expeditionen före bastutiden. Detta är inte priset för den separata bastun vid servicehuset."];
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
export const nattaroRule157={url,title,format:"nattaroBooking157",heading,prices:true,requiredPriceRows:2,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-01-31"};
export function isNattaroRule157(f,s,r){return f===venue&&s===venue&&Object.entries(nattaroRule157).every(([k,v])=>r?.[k]===v);}
export function verifyNattaroLinks157(o,c,p){
 // Native operator normalized digest ce3a0cef71e0b9f15f1f7743ab464d65ad3bd337ccf1a4c4f2eb7e9d040baf75.
 // Category and product are owner-linked exact public product, not a harbor tariff.
 const a=swedishAmenityArticle(o,owner),$=load(o),b=load(c),z=load(p);
 const link=$("a[href]").filter((_,e)=>$(e).attr("href")===ownerLink&&norm($(e).text())==="Boka här");
 const cards=b("a[href]").filter((_,e)=>b(e).attr("href")===path&&norm(b(e).find("h2").text())===heading);
 const h=z("h1").filter((_,e)=>norm(z(e).text())===heading);
 const terms="Nyckeln hämtar ni på expeditionen i god tid innan er bastutid. Från 2027 väljer ni om ni är 1-5 personer eller 6-10 personer.";
 if(a.canonical!==owner||a.title!=="Basta på Nåttarö - Nåttarö - Det enkla livet"||
   !a.text.includes("Vår andra bastu ligger avskilt vid stugbyn med anslutning till havet och möjlighet att bada.")||
   !a.text.includes("Bastun i stugbyn kan bokas direkt via hemsidan.")||link.length!==1||!shownBookVisitNode($,link,true)||
   b("title").text()!=="Bastu – Nåttarö Gård & Resort AB"||cards.length!==1||!shownBookVisitNode(b,cards,true)||!norm(cards.text()).includes(terms)||
   z("title").text()!==pageTitle||h.length!==1||!shownBookVisitNode(z,h,true)||!norm(h.parent().text()).includes(terms))throw Error("Changed Nåttarö stugby sauna product identity");
}
export function nattaroPrices157(api,visible){
 if(visible.title!==pageTitle||visible.heading!==heading||visible.date!==date||visible.selected!==true||api?.currency!=="SEK"||!Array.isArray(api.extraPriceSearchResults))throw Error("Unverified Nåttarö date or currency");
 const products=api.extraPriceSearchResults.filter(x=>x.addOnId===product);
 const data=products[0]?.standaloneAddOnBookableAlternatives;
 if(products.length!==1||data?.addOnId!==product||data.available!==true||data.dayAlternatives?.length!==1||
   data.dayAlternatives[0].date!==date+"T00:00:00Z"||data.hasTimeSlots!==false||data.priceWillBeOverwrittenByExternalSystem!==false||data.isUnitPrice!==false)throw Error("Changed Nåttarö product inventory");
 const options=data.dayAlternatives[0].alternatives;
 if(!Array.isArray(options)||options.length!==2||!Array.isArray(visible.rows)||visible.rows.length!==2)throw Error("Changed Nåttarö visitor classes");
 const groups=["1-5 personer","6-10 personer"],prices=groups.map(group=>{
   const matched=options.filter(x=>x.ageGroupInfo?.name===group&&x.ageGroupInfo.type==="OwnDefined"&&x.ageGroupInfo.minAge===null&&x.ageGroupInfo.maxAge===null);
   const v=matched[0];
   if(matched.length!==1||v.maxUnits!==1||!Number.isSafeInteger(v.price)||v.price<100||v.price>3000||v.originalPrice!==v.price||v.isDiscounted!==false||
     visible.rows.filter(r=>r===group+" "+v.price+" SEK styck Välj antal").length!==1)throw Error("Changed Nåttarö group quote");
   return [group,v.price];
 });
 if(data.priceFrom!==prices[0][1]||prices[0][1]>prices[1][1])throw Error("Changed Nåttarö group price scope");
 return {prices:prices.map(([g,a])=>date+" kl. 13.00–14.30, "+g+": "+a+" kr"),terms:[...notes]};
}
export function cachedNattaro157(rule,p,stamp,today){
 if(!isNattaroRule157(venue,venue,rule)||today<rule.validFrom||today>rule.validTo||p?.url!==url||p.title!==title||p.scope!==heading||JSON.stringify(p.terms)!==JSON.stringify(notes)||p.prices?.length!==2)return;
 const elapsed=Date.parse(stamp)-Date.parse(p.checkedAt);
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>2*60*60*1000||new Date(p.checkedAt).toLocaleDateString("sv-SE",{timeZone:"Europe/Stockholm"})!==today)return;
 if(!p.prices.every((x,i)=>new RegExp("^"+date+" kl\\. 13\\.00–14\\.30, "+["1-5","6-10"][i]+" personer: (?:[1-9]\\d{2}|[12]\\d{3}|3000) kr$","u").test(x)))return;
 return p;
}
export async function collectNattaro157(rule,fetchOfficial,today){
 if(!isNattaroRule157(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Nåttarö tariff period");
 const [o,c,p]=await Promise.all([fetchOfficial(owner),fetchOfficial(category),fetchOfficial(url)]);
 verifyNattaroLinks157(o,c,p);
 const {chromium}=await import("playwright"),b=await chromium.launch({headless:true,timeout:15000});
 try{
   const page=await b.newPage({locale:"sv-SE",timezoneId:"Europe/Stockholm",serviceWorkers:"block"});let calls=0,requests=0,quotes=0,failed=false;
   await page.route("**/*",route=>{
     const r=route.request(),u=new URL(r.url());
     if(u.protocol!=="https:"||u.username||u.password||r.redirectedFrom()||++requests>90)return route.abort();
     if(r.isNavigationRequest()&&r.frame()===page.mainFrame()&&r.url()===url&&r.method()==="GET")return route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:p});
     if(!r.isNavigationRequest()&&u.origin===origin&&u.pathname.startsWith("/_next/static/")&&r.method()==="GET"&&["script","stylesheet"].includes(r.resourceType()))return route.continue();
     if(r.method()==="POST"&&["xhr","fetch"].includes(r.resourceType())){
      try{
       const q=r.postDataJSON();
       if(r.url()===calendar&&++calls<=4&&q.addonIds?.length===1&&q.addonIds[0]===product&&q.addOnPackageIds?.length===0&&q.channelId===channel&&q.year===2027&&[1,2,5,6].includes(q.month)&&q.firstDayOfWeek==="Monday"&&q.requiredAvailabilityNumber===1&&typeof q.allowCalendarToMoveForward==="boolean")return route.continue();
       if(r.url()===quote&&++quotes===1&&q.channelId===channel&&q.searchStartDate===date&&q.searchEndDate===date&&Object.keys(q).length===3)return route.continue();
      }catch{}
     }
     return route.abort();
   });
   page.on("response",r=>{if([calendar,quote].includes(r.url())&&!r.ok())failed=true;});
   await page.goto(url,{waitUntil:"domcontentloaded",timeout:20000});
   const grid=page.locator('[role="gridcell"][data-testid="calendar_day_available"][aria-disabled=false]').filter({has:page.locator('time[datetime="'+date+'"]')});
   await grid.waitFor({state:"visible",timeout:20000});
   const [response]=await Promise.all([page.waitForResponse(r=>r.url()===quote,{timeout:15000}),grid.click()]);
   if(!response.ok())throw Error("Unavailable Nåttarö quote read");
   const api=await response.json();
   await page.getByText(/^\d+ SEK styck$/u).first().waitFor({state:"visible",timeout:15000});
   await page.getByText(/^\d+ SEK styck$/u).nth(1).waitFor({state:"visible",timeout:15000});
   const data=await page.evaluate(({date})=>{
     const visible=n=>!!(n.getClientRects().length&&getComputedStyle(n).visibility==="visible"&&!n.closest("[hidden],[inert],[aria-hidden=true i]"));
     const h=[...document.querySelectorAll("h1")].filter(visible);
     const selected=[...document.querySelectorAll('[role="gridcell"][aria-selected=true]')].filter(n=>visible(n));
     const rows=[...document.querySelectorAll("p")].filter(n=>visible(n)&&/^\d+ SEK styck$/u.test(n.innerText.trim())).map(n=>n.parentElement.parentElement.parentElement.innerText.replace(/\s+/gu," ").trim());
     return {title:document.title,heading:h.length===1?h[0].innerText:"",date:selected.length===1?selected[0].querySelector("time[datetime]")?.getAttribute("datetime"):"",selected:selected.length===1&&selected[0].querySelector("time[datetime]")?.getAttribute("datetime")===date,rows};
   },{date});
   if(page.url()!==url||!calls||quotes!==1||failed)throw Error("Unavailable Nåttarö public date quote");
   return nattaroPrices157(api,data);
 }finally{await b.close();}
}
