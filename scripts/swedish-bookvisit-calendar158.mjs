import {bookVisitPacing,retryAfterMilliseconds,sourceDownloadError,isTransientSourceError} from "./source-response.mjs";
import {load} from "cheerio";
import {bookVisitProductRows,shownBookVisitNode} from "./swedish-day-pass-hours.mjs";
import {parseMaryhillPassTerms} from "./maryhill-starby-admission.mjs";
const calendar="https://restapi.bookvisit.com/addons/standalone-addon-calendar-v1";
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const mary="https://booking.maryhillestate.com",carlia="https://booking.carlia.com",astad="https://boka.astadvingard.se";
const maryProducts=[
 ["5d842aee-4d82-44a5-accf-aeae148d7204","Pool Club Morning Pass","morgonpass kl. 08.15–11.15","morning",""],
 ["0c8b4412-406c-4435-b395-e1e835188c41","Pool Club Day Pass","dagspass kl. 11.30–14.30","day","?currency=SEK"],
 ["5c3a2799-3299-4d73-b349-a3cd07fa3a97","Pool Club Evening Pass","kvällspass kl. 19–22","evening",""]
].map(([id,title,label,pass,query])=>({id,title,label,pass,url:mary+"/se/extras/"+id+query}));
const carliaProducts=[
 ["2cab25c4-7f83-4bea-a1e9-88517ce76903","Entré Spa Club Lagoon Daypass Weekend","Weekend",true],
 ["976ece7c-2232-4fe0-85b3-c35d212218c7","Entré Spa Club Lagoon Daypass Weekday","Weekday",false]
].map(([id,title,label,weekend])=>({id,title,label,weekend,url:carlia+"/extras/"+id+"?channelid=d4ef2834-3082-4790-a6ba-9b3a8c903e30&langid=1"}));
const astadProduct={id:"2fb2af42-3352-4513-91df-6b1f0edff9a2",title:"Dagspa i Sinnenas Spa",label:"dagspa fyra timmar",url:astad+"/extras/2fb2af42-3352-4513-91df-6b1f0edff9a2?langid=1",package:true};
const configs={
 "maryhill-estate-pool-club":{
 origin:mary,owner:"https://maryhillestate.com/pool-club-spa/",ownerLink:mary+"/extras?category=Daypass",ownerLabel:"Boka dagspass",category:mary+"/extras?category=Daypass",categoryTitle:"Boka Upplevelser utan övernattning – Maryhill Estate",
 hotel:"Maryhill Estate",channel:"aa48f744-b52b-4a84-9653-8b116c453724",products:maryProducts,
 title:"Pool Club – daterade kalenderpriser",heading:"Dagpass utan övernattning",
 terms:["Kalenderns frånpriser per person för exempel på datum med visad tillgänglighet vid kontrollen. Priser kan variera; kontrollera i bokningen.","Separata morgon-, dags- och kvällspass. Åldersgräns, lov- och Resort Pool-undantag samt ingående badlakan, badrock och tofflor anges i respektive passvillkor."]
 },
 "astad-vingard-sinnenas-spa":{
 origin:astad,owner:"https://astadvingard.se/sinnenas-spa/dagspa/",ownerLink:astadProduct.url,ownerLabel:"BOKA ONLINE",
 hotel:"Ästad Vingård",channel:"b3af5508-cae6-49cc-b238-ab3782545bbb",products:[astadProduct],
 title:"Dagspa – daterade kalenderpriser",heading:"Fyra timmars dagspa utan övernattning",
 terms:["Kalenderns frånpriser för exempel på datum med visad tillgänglighet vid kontrollen. Priser kan variera; kontrollera i bokningen.","Fyra timmar till hela Sinnenas Spa inklusive bastumiljöer, källdamm, fotbad, gym och uppvärmda pooler. Badrock, handduk, tofflor, ansiktsmask och fotsalt ingår; åldersgräns 13 år."]
 },
 "carlia-spa-club-lagoon":{
 origin:carlia,owner:"https://www.carlia.com/sv/lagoon",ownerLink:carlia+"/extras?channelid=d4ef2834-3082-4790-a6ba-9b3a8c903e30&langid=1",ownerLabel:"BOKA SPA CLUB",
 category:carlia+"/extras?channelid=d4ef2834-3082-4790-a6ba-9b3a8c903e30&langid=1",categoryTitle:"Dagspa & upplevelser – Carlia Hotel & Resort",
 hotel:"Carlia Hotel & Resort",channel:"d4ef2834-3082-4790-a6ba-9b3a8c903e30",products:carliaProducts,
 title:"Spa Club Lagoon – daterade kalenderpriser",heading:"Daypass Weekend och Weekday",
 terms:["Kalenderns frånpriser för exempel på datum med visad tillgänglighet vid kontrollen. Priser kan variera; kontrollera i bokningen.","Två namngivna dagpass för Spa Club Lagoon; exemplen visar Weekend på helgdag och Weekday på vardag. Åldersgräns 16 år i målsmans sällskap."]
 }
};
export const bookvisitCalendarRules158=Object.fromEntries(Object.entries(configs).map(([id,c])=>[id,{url:c.category??c.products[0].url,title:c.title,format:"bookvisitCalendar158",heading:c.heading,prices:true,requiredTermRows:c.terms.length,validFrom:"2027-01-02",validTo:"2027-01-31"}]));
export function bookvisitVenue158(f,s,r){return f===s&&Object.hasOwn(bookvisitCalendarRules158,f)&&Object.entries(bookvisitCalendarRules158[f]).every(([k,v])=>r?.[k]===v)?f:undefined;}
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
function visible(n){return !n.closest(hidden).length;}
function canonical($,u){return $('head link[rel~="canonical" i]').length===1&&$('head link[rel~="canonical" i]').attr("href")===u;}
function verifyBookvisitOwner158(id,ownerHtml){
 const c=configs[id];if(!c)throw Error("Unexpected BookVisit identity");
 const $=load(ownerHtml),l=$("a[href]").filter((_,n)=>$(n).attr("href")===c.ownerLink&&norm($(n).text())===c.ownerLabel&&visible($(n)));
 if(!canonical($,c.owner)||!l.length)throw Error("Changed operator direct booking link");
}
function verifyBookvisitCategory158(id,categoryHtml){
 const c=configs[id];
 if(c.category){
  const k=load(categoryHtml);
  if(!canonical(k,c.origin+"/sv/extras")||k("head > title").text()!==c.categoryTitle)throw Error("Changed booking category");
  for(const p of c.products){
   const links=k("a[href]").filter((_,n)=>{const a=k(n),h=a.attr("href");if(!URL.canParse(h,c.category))return false;
     const u=new URL(h,c.category);return u.origin===c.origin&&u.pathname==="/extras/"+p.id&&a.find("h2").length===1&&norm(a.find("h2").text())===p.title&&shownBookVisitNode(k,a,true)&&!a.closest("[inert],[disabled],s,del,strike,[style*=\"visibility:hidden\" i]").length;});
   if(links.length!==1)throw Error("Changed exact booking product card");
  }
 }
}
function verifyBookvisitProduct158(c,p,html){
  const h=load(html),rows=bookVisitProductRows(h,c.origin+"/sv/extras/"+p.id,p.title).join(" ");
  if(h("title").length!==1||h("title").text()!==p.title+" – "+c.hotel)throw Error("Changed booking product title");
  if(p.pass)parseMaryhillPassTerms(html,{url:p.url,title:p.title,format:"maryhillPassTerms",pass:p.pass});
  else if(p.package){if(!["Boka dagspa och få fyra timmar i Sinnenas Spa.","hela Sinnenas Spa med olika bastumiljöer","Lån av badrock, handduk och tofflor ingår","Sinnenas Spa har en åldergräns på 13 år."].every(s=>rows.includes(s)))throw Error("Changed four-hour day spa terms");}
  else if(!["Lagoon är din oas","vår varma källa","Obs: Åldersgräns 16 år i målsmans sällskap."].every(s=>rows.includes(s)))throw Error("Changed Lagoon daypass terms");
}
export function verifyBookvisit158(id,ownerHtml,categoryHtml,products){
 const c=configs[id];if(!c||products.length!==c.products.length)throw Error("Unexpected BookVisit identity");
 verifyBookvisitOwner158(id,ownerHtml);verifyBookvisitCategory158(id,categoryHtml);
 for(const [i,p] of c.products.entries())verifyBookvisitProduct158(c,p,products[i]);
}
function dayOffset(today,n){const d=new Date(today+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function bookvisitPrices158(id,all,today){
 const c=configs[id];if(!c||!/^2027-01-\d\d$/u.test(today)||all.length!==c.products.length)throw Error("Unverified dated offer collection");
 const prices=[];
 for(const [i,p] of c.products.entries()){
  const data=all[i];if(data.title!==p.title+" – "+c.hotel||norm(data.heading).toLocaleLowerCase("sv-SE")!==p.title.toLocaleLowerCase("sv-SE")||!Array.isArray(data.rows)||data.rows.length>74)throw Error("Changed named calendar");
  const dates=new Map();
  for(const r of data.rows){
   const d=new Date(r.date+"T12:00:00Z");
   if(!r.visible||r.disabled||!/^2027-\d\d-\d\d$/u.test(r.date)||r.date<=today||r.date>dayOffset(today,28)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==r.date)throw Error("Changed calendar date");
   const label=new Intl.DateTimeFormat("sv-SE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(d);
   const m=norm(r.text).match(/^(\d{1,2}) (\d{2,4}) (.+) , (\d{2,4}) SEK$/u);
   if(!m||Number(m[1])!==d.getUTCDate()||m[2]!==m[4]||m[3]!==label||Number(m[2])<100||Number(m[2])>2000)throw Error("Unverified displayed SEK price");
   const price=Number(m[2]);if(dates.has(r.date)&&dates.get(r.date)!==price)throw Error("Conflicting calendar rows");
   // Lagoon products appear on both weekdays and weekends in their calendars.
   // Use examples only on the matching named product days, not a calendar-based eligibility claim.
   if(typeof p.weekend==="boolean"&&p.weekend!==[0,6].includes(d.getUTCDay()))continue;
   dates.set(r.date,price);
  }
  if(!dates.size)throw Error("No matching named, currently visible dated price");
  const examples=[];for(const [date,price] of [...dates].sort())if(!examples.some(e=>e[1]===price))examples.push([date,price]);
  prices.push(...examples.slice(0,4).map(([date,price])=>date+": "+p.label+" från "+price+" kr"));
 }
 return {prices,terms:[...c.terms]};
}
function validBookvisitObservation158(rule,prev,stamp,today,maxAge){
 const id=Object.keys(configs).find(id=>bookvisitVenue158(id,id,rule)),c=configs[id];
 if(!c||today<rule.validFrom||today>rule.validTo||!prev||prev.url!==rule.url||prev.title!==rule.title||prev.scope!==rule.heading||JSON.stringify(prev.terms)!==JSON.stringify(c.terms)||!Array.isArray(prev.prices)||prev.prices.length>c.products.length*4)return;
 const elapsed=Date.parse(stamp)-Date.parse(prev.checkedAt);if(!Number.isFinite(elapsed)||elapsed<0||elapsed>maxAge||new Date(prev.checkedAt).toLocaleDateString("sv-SE",{timeZone:"Europe/Stockholm"})!==today)return;
 const seen=new Set(),counts=new Map();
 for(const x of prev.prices){
  const m=x.match(/^(2027-\d\d-\d\d): (.+) från (\d{3,4}) kr$/u);if(!m||m[1]<=today||m[1]>dayOffset(today,28)||Number(m[3])<100||Number(m[3])>2000)return;
  const p=c.products.find(p=>p.label===m[2]);if(!p||seen.has(p.id+"|"+m[3]))return;
  const d=new Date(m[1]+"T12:00:00Z");if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==m[1]||typeof p.weekend==="boolean"&&p.weekend!==[0,6].includes(d.getUTCDay()))return;
  seen.add(p.id+"|"+m[3]);counts.set(p.id,(counts.get(p.id)??0)+1);
 }
 if(c.products.every(p=>counts.get(p.id)>=1&&counts.get(p.id)<=4))return prev;
}
export function cachedBookvisit158(rule,prev,stamp,today){return validBookvisitObservation158(rule,prev,stamp,today,2*60*60*1000);}
export function retainedBookvisit158(rule,prev,stamp,today){return validBookvisitObservation158(rule,prev,stamp,today,6*60*60*1000);}
export function bookvisitCalendarRequest158(id,productId,q){
 const c=configs[id],p=c?.products.find(p=>p.id===productId);if(!p||!q||typeof q!=="object")return false;
 const target=p.package?q.addOnPackageIds:q.addonIds,other=p.package?q.addonIds:q.addOnPackageIds;
 return Object.keys(q).length===8&&Array.isArray(target)&&target.length===1&&target[0]===p.id&&Array.isArray(other)&&other.length===0&&q.requiredAvailabilityNumber===1&&q.year===2027&&[1,2].includes(q.month)&&q.channelId===c.channel&&q.firstDayOfWeek==="Monday"&&typeof q.allowCalendarToMoveForward==="boolean";
}
export async function collectBookvisit158(rule,fetchOfficial,today,pace=bookVisitPacing()){
 const id=Object.keys(configs).find(id=>bookvisitVenue158(id,id,rule)),c=configs[id];
 if(!c||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected BookVisit tariff rule");
 const o=await fetchOfficial(c.owner);verifyBookvisitOwner158(id,o);
 if(c.category)verifyBookvisitCategory158(id,await fetchOfficial(c.category));
 const products=[];for(const p of c.products){const h=await fetchOfficial(p.url);verifyBookvisitProduct158(c,p,h);products.push(h);}
 const {chromium}=await import("playwright"),b=await chromium.launch({headless:true,timeout:15000});
 try{
   const all=[];
   for(const [i,p] of c.products.entries()){
    const page=await b.newPage({locale:"sv-SE",timezoneId:"Europe/Stockholm",serviceWorkers:"block"});let calls=0,requests=0,failed=false,calendarFailure,permanentFailure=false;
    try{
     await page.route("**/*",async route=>{
      const r=route.request(),u=new URL(r.url());
      if(u.protocol!=="https:"||u.username||u.password||r.redirectedFrom()||++requests>100)return route.abort();
      if(r.isNavigationRequest()&&r.frame()===page.mainFrame()&&r.url()===p.url&&r.method()==="GET")return route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:products[i]});
      if(!r.isNavigationRequest()&&u.origin===c.origin&&u.pathname.startsWith("/_next/static/")&&r.method()==="GET"&&["script","stylesheet"].includes(r.resourceType()))return route.continue();
      if(!failed&&r.url()===calendar&&r.method()==="POST"&&["xhr","fetch"].includes(r.resourceType()))try{
       const q=r.postDataJSON();
       if(++calls<=4&&bookvisitCalendarRequest158(id,p.id,q)){await pace.beforeRequest(calendar);if(!failed)return route.continue();}else{permanentFailure=true;failed=true;}
      }catch(e){if(isTransientSourceError(e))calendarFailure=e;else permanentFailure=true;failed=true;}
      return route.abort();
     });
     page.on("response",r=>{if(r.url()===calendar&&!r.ok()){failed=true;if(r.status()===429)pace.throttle(retryAfterMilliseconds(r.headers()["retry-after"]));const e=sourceDownloadError({status:r.status()},"BookVisit public calendar HTTP "+r.status());if(isTransientSourceError(e))calendarFailure=e;else permanentFailure=true;}});
     await page.goto(p.url,{waitUntil:"domcontentloaded",timeout:20000});
     const grid='[role="gridcell"][data-testid="calendar_day_available"][aria-disabled=false]';
     try{await page.locator(grid+" time[datetime]").first().waitFor({state:"attached",timeout:45000});await page.waitForLoadState("networkidle",{timeout:45000});}catch(e){if(calendarFailure&&!permanentFailure)throw calendarFailure;throw e;}
     const data=await page.evaluate(({today,last,grid})=>{
      const visible=n=>!!(n.getClientRects().length&&getComputedStyle(n).visibility==="visible"&&!n.closest("[hidden],[inert],[aria-hidden=true i]"));
      const h=[...document.querySelectorAll("h1")].filter(visible);
      const rows=[...document.querySelectorAll(grid)].flatMap(n=>{const t=n.querySelectorAll("time[datetime]");if(t.length!==1)return [];const date=t[0].getAttribute("datetime");if(date<=today||date>last||!visible(n))return [];return [{date,text:n.innerText,visible:true,disabled:n.getAttribute("aria-disabled")!=="false"}]});
      return {title:document.title,heading:h.length===1?h[0].innerText:"",rows};
     },{today,last:dayOffset(today,28),grid});
     if(page.url()!==p.url||!calls)throw Error("Unavailable exact public calendar");
     if(failed)throw !permanentFailure&&calendarFailure?calendarFailure:Error("Unavailable exact public calendar");
     all.push(data);
    }finally{await page.close();}
   }
   return bookvisitPrices158(id,all,today);
 }finally{await b.close();}
}
