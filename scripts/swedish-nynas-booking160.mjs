import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const venue="nynas-havsbad-spa",owner="https://nynashavsbad.se/sv/spa-bad",origin="https://snh-bookyourstay.bookyourstay.eu",hotelCode="11639";
const url=origin+"/booking/"+hotelCode+"/seating",product="178971",productName="SOPPLUNCH OCH DAGSPA - vardagar";
const title="Sopplunch och dagspa – daterat bokningspris 2027",heading="Nynäs Havsbad, sopplunch och dagspa på vardagar";
const terms=["Exempel på pris för just det daterade dagspapaketet med sopplunch. Andra datum, tider, paket eller tillgänglighet kan ge annat pris; kontrollera aktuell bokning.",
 "Den visade produkten omfattar sopplunch kl. 13.00 och bad kl. 13.30–16.30 på vardagar under perioden 11 januari–14 april. Detta är inte priset för separat spaentré."];
export const nynasRule160={url,title,format:"nynasBooking160",heading,prices:true,requiredPriceRows:1,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-04-07"};
export const isNynasRule160=(f,s,r)=>f===venue&&s===venue&&Object.entries(nynasRule160).every(([k,v])=>r?.[k]===v);
const norm=s=>String(s??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
export function nynasQuoteDate160(today){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(today)||today<nynasRule160.validFrom||today>nynasRule160.validTo)throw Error("Outside verified Nynäs booking period");
 const base=new Date(today+"T12:00:00Z");
 if(!Number.isFinite(+base)||base.toISOString().slice(0,10)!==today)throw Error("Invalid Nynäs quote date");
 base.setUTCDate(base.getUTCDate()+5);
 if(base.toISOString().slice(0,10)<"2027-01-12")base.setTime(Date.parse("2027-01-12T12:00:00Z"));
 while([0,6].includes(base.getUTCDay()))base.setUTCDate(base.getUTCDate()+1);
 const result=base.toISOString().slice(0,10);
 if(result>"2027-04-14")throw Error("Outside advertised Nynäs product dates");
 return result;
}
const svDate=date=>new Intl.DateTimeFormat("sv-SE",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
const priceRow=(date,price)=>"Sopplunch och dagspa, "+date+", soppa 13.00 / bad 13.30–16.30: från "+price+" kr";
export function verifyNynasOwner160(html){
 // Native normalized 2027-01-02 operator d488f3f5ad33ce72647e00e5ad5da0c3ba5a9c445920641b8c66892933de13c4.
 const a=nordicPageFingerprint(html,owner),$=load(html);
 const link=$("a[href]").filter((_,e)=>$(e).attr("href")===url&&norm($(e).text())==="Boka dagspa"&&!$(e).closest(hidden).length);
 if(a.title!=="Spa & Bad | Nynäs Havsbad"||$("base,meta[http-equiv=refresh i]").length||link.length!==1||
    !a.text.includes("varm inomhuspool, lugn relaxavdelning"))throw Error("Changed Nynäs Havsbad exact owner booking route");
 return true;
}
export function parseNynasDatedQuote160(api,visible,date){
 const rows=Array.isArray(api)?api.filter(x=>x?.itemNumber===product):[];
 const seats=rows[0]?.seats;
 const price=seats?.[0]?.price;
 // The public booking page is in Swedish; only an actually selected,
 // available, dated product with matching API and visible SEK price qualifies.
 const t=norm(visible),d=svDate(date),start=t.indexOf("Pris från ");
 const match=t.match(/Pris från ([1-9]\d{2,3}),00 SEK SOPPLUNCH OCH DAGSPA - vardagar Njut av en härlig stund vid vårt spa\. Inled med sopplunch vid havet och njut sedan av våra bad och bastumiljöer\. Soppa 13,00 Bad 13,30-16,30 11 jan- 14 april VÄLJ/u);
 if(typeof visible!=="string"||!t.includes(d)||!t.includes("Reservation totalt: 0,00 SEK Inget har lagts till i varukorgen ännu...")||
    start<0||!match||t.split(productName).length!==2||rows.length!==1||!Array.isArray(seats)||seats.length!==1||
    seats[0].itemNumber!==product||seats[0].date!==date+"T13:00:00"||!Number.isSafeInteger(price)||price<100||price>3000||price!==Number(match[1]))
    throw Error("Changed Nynäs exact available dated spa price");
 return {prices:[priceRow(date,price)],terms:[...terms]};
}
export async function collectNynas160(rule,fetchOfficial,today){
 if(!isNynasRule160(venue,venue,rule))throw Error("Incorrect Nynäs day-spa attachment");
 const date=nynasQuoteDate160(today);
 verifyNynasOwner160(await fetchOfficial(owner));
 const {chromium}=await import("playwright");
 let browser,stage="start browser";
 try{
  browser=await chromium.launch({headless:true,timeout:15000});
  stage="open public booking page";
  const p=await browser.newPage({locale:"sv-SE",viewport:{width:1600,height:1000},serviceWorkers:"block"});
  // Use only the normal public booking page and its native read-only
  // availability calls. The provider creates an anonymous session itself;
  // never read, serialize, persist or log its private initialization body,
  // credentials, authorization header, response token or raw responses.
  // Never send customer details, cart, reservation or payment requests.
  await p.route("**/*",async route=>{
   const request=route.request(),u=new URL(request.url()),method=request.method();
   if(u.origin!==origin)return route.abort();
   if(["GET","HEAD","OPTIONS"].includes(method))return route.continue();
   if(method!=="POST")return route.abort();
   if(u.pathname==="/api/Auth")return route.continue();
   if(!["/api/Availability/seatings","/api/Availability/availableseating"].includes(u.pathname))return route.abort();
   let data;try{data=request.postDataJSON();}catch{return route.abort();}
   if(data?.hotelCode!==hotelCode||typeof data.fromDate!=="string"||typeof data.toDate!=="string"||!data.fromDate.startsWith("2027-")||!data.toDate.startsWith("2027-"))return route.abort();
   if(u.pathname.endsWith("/availableseating")&&(data.fromDate!==date+"T00:00"||data.toDate!==date+"T23:59"))return route.abort();
   return route.continue();
  });
  const calendar=p.waitForResponse(r=>r.url()===origin+"/api/Availability/seatings"&&r.request().method()==="POST",{timeout:25000});
  stage="load available calendar";
  const [calendarResponse]=await Promise.all([calendar,p.goto(url,{waitUntil:"domcontentloaded",timeout:20000})]);
  if(!calendarResponse.ok())throw Error("Nynäs public calendar unavailable");
  const calendarRows=await calendarResponse.json();
  if(!Array.isArray(calendarRows)||calendarRows.filter(x=>typeof x?.date==="string"&&x.date.slice(0,10)===date&&x.dateStatus===0).length!==1)throw Error("Nynäs selected date is not available");
  // Select the real calendar control currently hit-testable on screen.
  // Overflow days for the next month appear after the current month's
  // numeric day; disambiguate by actual month and exact quote response.
  await p.waitForTimeout(800);
  stage="select visible date";
  const targetDay=String(Number(date.slice(-2))),nextMonth=date.slice(0,7)!==today.slice(0,7);
  const candidates=await p.locator(".cal-absolute-day").evaluateAll((nodes,day)=>nodes.map((b,i)=>{
   const q=b.getBoundingClientRect(),at=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);
   return b.innerText.trim()===day&&q.width>0&&q.height>0&&at&&b.contains(at)?i:-1;
  }).filter(i=>i>=0),targetDay);
  if(!candidates.length)throw Error("Nynäs selected date control missing");
  const quote=p.waitForResponse(r=>r.url()===origin+"/api/Availability/availableseating"&&r.request().method()==="POST",{timeout:20000});
  stage="read selected date quote";
  const [reply]=await Promise.all([quote,p.locator(".cal-absolute-day").nth(nextMonth?candidates.at(-1):candidates[0]).click({timeout:4000})]);
  if(!reply.ok())throw Error("Nynäs selected quote unavailable");
  const api=await reply.json();
  stage="wait for visible quoted price";
  await p.waitForFunction(()=>/Pris från [1-9]\d{2,3},00 SEK\s+SOPPLUNCH OCH DAGSPA - vardagar/u.test(document.body.innerText),undefined,{timeout:8000});
  stage="match visible and native quote";
  return parseNynasDatedQuote160(api,await p.locator("body").innerText(),date);
 }catch{throw Error("Nynäs exact public dated quote unavailable or changed: "+stage);}
 finally{await browser?.close();}
}
export function cachedNynas160(rule,previous,stamp,today){
 if(!isNynasRule160(venue,venue,rule)||!previous||previous.url!==url||previous.title!==title||previous.scope!==heading||JSON.stringify(previous.terms)!==JSON.stringify(terms)||previous.prices?.length!==1)return undefined;
 let date;try{date=nynasQuoteDate160(today);}catch{return undefined;}
 const match=previous.prices[0].match(/: från ([1-9]\d{2,3}) kr$/u);
 const p=Number(match?.[1]),at=Date.parse(previous.checkedAt),now=Date.parse(stamp);
 if(!match||p<100||p>3000||previous.prices[0]!==priceRow(date,p)||!Number.isFinite(at)||!Number.isFinite(now)||now<at||now-at>=2*3600000)return undefined;
 return structuredClone(previous);
}
