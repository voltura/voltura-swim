import {load} from "cheerio";
import {apparaEntryDays} from "./fi-booking-hours.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {dateIn,hoursEntry,weekdayOf} from "./finnish-pool-hours-shared.mjs";

const id="fi-apparan-rantasauna-hameenlinna",name="Apparan rantasauna",url="https://www.appara.fi/ahveniston-rantasauna";
const shop="https://verkkokauppa.appara.fi",booking=shop+"/tuotteet/saunavuoro-kertavaraus";
const api=shop+"/api/Pages/appara/tuotteet/saunavuoro-kertavaraus";
const productId="40a77b44-2b5b-4090-8603-0dbdf54f14e0",adultId="af44bf73-8947-4e35-b1b2-6d4642f275b5";
const from="2026-12-31",through="2027-01-31",point=[60.9941959,24.4176683];
const initialKeys=new Set(["e82e4eaafe458f2c6bbf5af6d233c6e1d99f6260d2a971f60a47350ea1987ab0","310ecd749e832c07db1eba43ae57d7694d5819a3f85e77ab8c12da2d4b20ea3d"]);
const label="Varattavat yleiset sekasaunavuorot (1 h)",unknownLabel="Yleiset sekasaunavuorot (varattava)";
const dateAdd=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const clock=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const minute=ms=>{const [h,m]=clock.format(new Date(ms)).split(":").map(Number);return h*60+m;};
const notes=["Varaa ja maksa yhden tunnin yleisövuoro verkossa. Ajat ovat viimeksi tarkistettuja vapaita paikkoja yhdelle aikuiselle, eivät takuu saatavuudesta. Tarkista varauskalenteri ennen käyntiä.",
  "Sauna ja lämmitetyt pukutilat ovat käytössä varatulla vuorolla. Luonnonveden saatavuutta tai turvallisuutta ei vahvisteta saunavarauksella."];
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const isoDate=d=>typeof d==="string"&&/^20\d\d-\d\d-\d\d$/u.test(d)&&Number.isFinite(Date.parse(d))&&dateAdd(d,0)===d;
export function apparaDays(source){const today=dateIn(source);if(!checked(source,source.checkedAt)||today<from||today>through)throw Error("Wrong Appara inventory date");return [today,dateAdd(today,1),dateAdd(today,2),dateAdd(today,3)].filter(d=>d<=through);}
function bindOperator(html,source){const entry=apparaEntryDays.parse(html,source,id);const $=load(html);
  if(!$('a[href="'+booking+'"]').toArray().some(a=>$(a).text().trim()==="Katso kalenteri & varaa"&&!$(a).closest("[hidden],[inert],[aria-hidden=true i]").length))
    throw Error("Appara public booking link changed");
  return entry;}
export function verifyApparaProduct(body){
  const p=body?.product,s=p?.productReservable,rows=p?.productVariants?.filter(v=>v.name==="Kertalippu aikuinen (yleinen vuoro)");
  const v=rows?.[0];
  if(body?.isAvailable!==true||p.productId!==productId||p.productName!=="Rantasauna - kertavaraus"||p.outOfStock!==false||
    s?.timeSlot!==60||s.timeSlotGenerationInterval!==60||s.maxSlotsPerOrder!==1||s.minSlotsPerOrder!==1||
    s.allowReservationForAlreadyStartedTime!==false||rows?.length!==1||v.id!==adultId||v.currency!=="EUR"||
    v.forSale!==true||v.isAvailable!==true||v.unitCost!==990||v.soldOnlyWithLoyaltyPoints!==false||
    v.soldOnlyWithDigitalGiftCard!==false||v.reservableResourceLimit?.simultaneouslyReservationAmount!==12)
    throw Error("Appara public single-seat product changed");
}
export function apparaAvailableDays(calendar,source){
  if(calendar?.timeZoneIanaId!=="Europe/Helsinki"||!Number.isFinite(Date.parse(calendar.lastReservationDateTime))||
    Date.parse(calendar.lastReservationDateTime)<=Date.parse(source.checkedAt)||!Array.isArray(calendar.allowedDates)||!Array.isArray(calendar.disabledDates)||
    calendar.allowedDates.length+calendar.disabledDates.length>100||[...calendar.allowedDates,...calendar.disabledDates].some(d=>!isoDate(d))||
    new Set([...calendar.allowedDates,...calendar.disabledDates]).size!==calendar.allowedDates.length+calendar.disabledDates.length)
    throw Error("Unexpected Appara date calendar");
  return apparaDays(source).filter(date=>calendar.allowedDates.includes(date));
}
export function parseApparaSlots(calendar,batches,source){
  const days=apparaDays(source),allowed=apparaAvailableDays(calendar,source);
  if(!Array.isArray(batches)||batches.length!==allowed.length||batches.some((b,i)=>b.date!==allowed[i]||!Array.isArray(b.rows)||b.rows.length>24))
    throw Error("Incomplete Appara single-seat inventory");
  const byDay=new Map(),now=Date.parse(source.checkedAt);
  for(const {date,rows} of batches){
    const starts=new Set(),slots=[];
    for(const row of rows){
      const start=Date.parse(row?.startDateTime),end=Date.parse(row?.endDateTime),free=row?.seatsLeftToBeReserved,cost=row?.productVariantCosts;
      if(row?.timeZoneIanaId!=="Europe/Helsinki"||!Number.isFinite(start)||!Number.isFinite(end)||
        !/^20\d\d-\d\d-\d\dT\d\d:\d\d:00Z$/u.test(row.startDateTime)||!/^20\d\d-\d\d-\d\dT\d\d:\d\d:00Z$/u.test(row.endDateTime)||
        end-start!==3600000||dateIn({checkedAt:start})!==date||starts.has(start)||row.numberOfTimeSlots!==1||
        typeof row.isFullyReserved!=="boolean"||!Number.isInteger(free)||free<0||free>12||row.maximumNumberOfSeatsThatCanBeReserved!==12||
        row.isFullyReserved!==(free===0)||!Array.isArray(cost)||cost.length!==1||cost[0].productVariantId!==adultId||
        cost[0].unit!==1||cost[0].cost!==990||cost[0].costInPoints!==null)throw Error("Unexpected Appara single-seat offer");
      starts.add(start);
      if(start<=now||row.isFullyReserved)continue;
      const endDay=dateIn({checkedAt:end}),startMinute=minute(start),endMinute=endDay===date?minute(end):1440;
      if(endDay!==date&&minute(end)!==0||endMinute-startMinute!==60)continue;
      slots.push({start:startMinute,end:endMinute,restricted:true,note:"Varaus vaaditaan",publicBookable:true});
    }
    slots.sort((a,b)=>a.start-b.start);
    if(slots.some((v,i)=>i>0&&v.start<slots[i-1].end))throw Error("Overlapping Appara public slots");
    if(slots.length)byDay.set(date,slots);
  }
  return days.map(date=>{const slots=byDay.get(date),week=slots?Array.from({length:7},()=>[]):Array(7).fill(null);
    if(slots)week[weekdayOf(date)]=slots;
    return {...hoursEntry(slots?label:unknownLabel,"swim",week,date,date,source),facilityOnly:true,
      ...(slots?{bookingSlots:true}:{}),notes:slots?notes:[...notes,"Tarkistushetkellä ei löytynyt vapaita vahvistettuja yleisöpaikkoja."]};});
}
async function readJson(target,fetchImpl,body){
  const response=await fetchSourceResponse(target,{signal:AbortSignal.timeout(8000),headers:{Accept:"application/json",...(body&&{"Content-Type":"application/json"})},
    ...(body&&{method:"POST",body:JSON.stringify(body)})},fetchImpl);
  if(response.status!==200||response.url!==target||response.headers.has("refresh")||!/^application\/json\b/iu.test(response.headers.get("content-type")??"")||
    Number(response.headers.get("content-length"))>100000){await response.body?.cancel();throw Error("Unexpected Appara availability response (HTTP "+response.status+")");}
  return readSourceResponse(response,"json");
}
export function apparaBookablePool(){return {id,url,extraUrl:booking,through,reviewedFrom:from,
  matches(f,s){return f.id===id&&f.name===name&&f.operator==="Appara"&&f.municipalityCode==="109"&&f.sections.length===1&&f.sections[0]===s&&
    s.id===id&&s.name===name&&s.website===url&&s.address==="Olympiakatu 18-20, 13130 Hämeenlinna"&&s.environment==="mixed"&&
    s.sources?.facts?.url===url&&s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-point[i])<0.0001)&&
    s.reservationOnly===true&&!s.closure&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming&&!s.sources.hoursExceptions;},
  async readPages({fetchImpl=globalThis.fetch,canStartSource,source,priorPage}){
    const page=await priorPage?.(url)??(canStartSource()?await fetchNordicSource(url,{fetchImpl}):undefined);
    if(!page)throw Error("Appara source deferred");
    bindOperator(page,source);
    const get=async(target,body)=>{if(!canStartSource())throw Error("Appara public inventory deferred");return readJson(target,fetchImpl,body);};
    const product=await get(api);verifyApparaProduct(product);
    // These are the shop's public read-only availability queries, not a cart,
    // a payment, or a reservation. One adult public seat, one 60-min slot.
    const request={previousPaymentTransactionId:null,productVariantsToBuy:[{productVariantId:adultId,units:1}],reservationDuration:1};
    const calendar=await get(api+"/reservation/hourly/calendar-dates",request),batches=[];
    for(const date of apparaAvailableDays(calendar,source))batches.push({date,rows:await get(api+"/reservation/booking-time-options",{...request,selectedDate:date})});
    return [page,{product,calendar,batches}];},
  parse(html,source,key,extra){if(key!==id||source.url!==url||!extra)throw Error("Wrong Appara source");
    const result=bindOperator(html,source);verifyApparaProduct(extra.product);
    return {...result,hours:[...result.hours,...parseApparaSlots(extra.calendar,extra.batches,source)],hoursSupplement:{url:booking,checkedAt:source.checkedAt}};},
  ownsPrevious(s,result,now){
    const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
    if(src?.url!==url||!checked(src,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.sources?.hoursExceptions)return false;
    if(!supp)return initialKeys.has(saunaTimetableKey(s));
    if(supp.url!==booking||!checked(supp,now)||s.hours.some(h=>h.source?.url!==url||!checked(h.source,now)))return false;
    const entries=s.hours.filter(h=>h.kind==="entry");
    if(saunaTimetableKey({hours:entries,exceptions:s.exceptions})!==saunaTimetableKey({hours:result.hours.filter(h=>h.kind==="entry"),exceptions:result.exceptions}))return false;
    const old=s.hours.filter(h=>h.kind==="swim");
    return old.length>0&&old.every(h=>h.facilityOnly===true&&h.validFrom===h.validTo&&(h.label===label&&h.bookingSlots===true&&
      h.week.every(day=>Array.isArray(day)&&day.every(v=>v.restricted===true&&v.publicBookable===true&&v.note==="Varaus vaaditaan"&&v.end-v.start===60))||
      h.label===unknownLabel&&!h.bookingSlots&&h.week.every(v=>v===null)));},
};}
