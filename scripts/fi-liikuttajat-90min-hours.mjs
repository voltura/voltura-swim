import {load} from "cheerio";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {dateIn,hoursEntry,weekdayOf} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31",through="2027-01-31";
const lauteetShop="https://verkkokauppa.lauteethameenlinna.fi/",tervaShop="https://liikuttajat.fi/tervanokansatama";
export const liikuttajatSpecs=[
  {id:"fi-lauteet-hameenlinna",name:"Lauteet Hämeenlinna",operator:"",code:"109",environment:"indoor",address:"Loimalahdentie 80, 13500 Hämeenlinna",point:[60.9668627,24.3813599],
    url:"https://lauteethameenlinna.fi/en/",extra:"https://lauteethameenlinna.fi/",shop:lauteetShop,booking:lauteetShop+"yleinen-saunavuoro/kertaliput",
    listing:lauteetShop+"api/Pages/lauteethameenlinna/yleinen-saunavuoro",catalog:"yleinen-saunavuoro",slug:"kertaliput",
    listingName:"1,5 h Yleinen saunavuoro - kertaliput",productId:"8c8dbe3c-ff04-443d-9b53-51a7178ca2f7",
    adult:"6f398068-9bf4-485c-ba7e-be9812e0c666",variantName:"Kertalippu - aikuiset",unitCost:1250,total:1250,capacity:40,duration:1,timeSlot:90,step:30,
    baseLabel:"Yleinen saunavuoro",baseKey:"4fadb7c10d4da51e51e3b942cca25a754af1b7282b3c4585a88f6dc45dd5d23b",
    holidayDates:["2026-12-31","2027-01-01","2027-01-06"]},
  {id:"fi-tervanokan-sauna",name:"Tervanokan sauna",operator:"Tervanokan Satama",code:"186",environment:"mixed",address:"Tervanokantie 10, 04400 Järvenpää",point:[60.4635795,25.0811856],
    url:"https://www.tervanokansatama.com/",shop:tervaShop,booking:tervaShop+"/saunavuorot/talvikausi",
    listing:"https://api.liikuttajat.fi/api/Pages/tervanokansatama",catalog:"saunavuorot",slug:"talvikausi",
    listingName:"1,5 h Yleinen saunavuoro - Saunapaikan varaus",productId:"7ec1ca5b-2c48-4ff1-a32b-9bcb6cf344fc",
    adult:"1c24e265-5882-4434-a96f-ae4696ad4dbd",variantName:"Saunapaikka - kertamaksu",unitCost:500,total:1000,capacity:20,duration:2,timeSlot:45,step:45,
    baseLabel:"Tervanokan saunan varattavat vuorot",baseKey:"0e488bfc6c17f7ed21adc501a6704de01146a4718d6b98653b861dbaf2b83d88",
    seedKey:"295d8e3f0c525be153cca6e9c094826dafd92b2278015e7b976d9a391aa9b1bf",holidayDates:[]},
].map(s=>({...s,api:s.extra?s.listing+"/"+s.slug:s.listing+"/"+s.catalog+"/"+s.slug}));
const label="Varattavat yleiset saunavuorot (90 min)",unknownLabel="Yleiset saunavuorot (varattava)";
const dateAdd=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const clock=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const minute=ms=>{const [h,m]=clock.format(new Date(ms)).split(":").map(Number);return h*60+m;};
const notes=["Varaa ja maksa 90 minuutin yleisövuoro verkossa. Ajat ovat viimeksi tarkistettuja vapaita paikkoja yhdelle aikuiselle, eivät takuu saatavuudesta. Tarkista varauskalenteri ennen käyntiä.",
 "Alkamisajat on lueteltu erillisinä varattavina vuoroina; päällekkäiset vuorot eivät tarkoita pidempää käyntiaikaa. Saunavaraus ei vahvista luonnonveden saatavuutta tai turvallisuutta."];
const isSlot=h=>h.label===label||h.label===unknownLabel;
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const isoDate=d=>typeof d==="string"&&/^20\d\d-\d\d-\d\d$/u.test(d)&&Number.isFinite(Date.parse(d))&&dateAdd(d,0)===d;
export function liikuttajatDays(source){const today=dateIn(source);if(!checked(source,source.checkedAt)||today<from||today>through)throw Error("Wrong sauna inventory date");return [today,dateAdd(today,1),dateAdd(today,2),dateAdd(today,3)].filter(d=>d<=through);}
function bindListing(spec,j){const rows=j?.itemDetails?.filter(x=>x.catalogSlug===spec.catalog&&x.productSlug===spec.slug);
  if(rows?.length!==1||rows[0].name!==spec.listingName)throw Error("Public sauna product listing changed");}
export function verifyLiikuttajatProduct(spec,j){
  const p=j?.product,s=p?.productReservable,rows=p?.productVariants?.filter(v=>v.name===spec.variantName),v=rows?.[0];
  if(j?.isAvailable!==true||p.productId!==spec.productId||p.productName!==spec.listingName||p.outOfStock!==false||
    s?.timeSlot!==spec.timeSlot||s.timeSlotGenerationInterval!==spec.step||s.minSlotsPerOrder!==spec.duration||s.maxSlotsPerOrder!==spec.duration||
    rows?.length!==1||v.id!==spec.adult||v.currency!=="EUR"||v.forSale!==true||v.isAvailable!==true||v.unitCost!==spec.unitCost||
    v.soldOnlyWithLoyaltyPoints!==false||v.soldOnlyWithDigitalGiftCard!==false||v.reservableResourceLimit?.simultaneouslyReservationAmount!==spec.capacity)
    throw Error("Public sauna single-seat product changed");
}
export function liikuttajatAvailableDays(calendar,source){
  if(calendar?.timeZoneIanaId!=="Europe/Helsinki"||!Number.isFinite(Date.parse(calendar.lastReservationDateTime))||
    Date.parse(calendar.lastReservationDateTime)<=Date.parse(source.checkedAt)||!Array.isArray(calendar.allowedDates)||!Array.isArray(calendar.disabledDates)||
    calendar.allowedDates.length+calendar.disabledDates.length>180||[...calendar.allowedDates,...calendar.disabledDates].some(d=>!isoDate(d))||
    new Set([...calendar.allowedDates,...calendar.disabledDates]).size!==calendar.allowedDates.length+calendar.disabledDates.length)
    throw Error("Unexpected sauna date calendar");
  return liikuttajatDays(source).filter(d=>calendar.allowedDates.includes(d));
}
export function parseLiikuttajatSlots(spec,calendar,batches,source){
  const days=liikuttajatDays(source),allowed=liikuttajatAvailableDays(calendar,source),now=Date.parse(source.checkedAt);
  if(!Array.isArray(batches)||batches.length!==allowed.length||batches.some((b,i)=>b.date!==allowed[i]||!Array.isArray(b.rows)||b.rows.length>48))
    throw Error("Incomplete sauna single-seat inventory");
  const byDay=new Map();
  for(const {date,rows} of batches){const starts=new Set(),slots=[];
    for(const row of rows){const start=Date.parse(row?.startDateTime),end=Date.parse(row?.endDateTime),free=row?.seatsLeftToBeReserved,cost=row?.productVariantCosts;
      if(row?.timeZoneIanaId!=="Europe/Helsinki"||!Number.isFinite(start)||!Number.isFinite(end)||
        !/^20\d\d-\d\d-\d\dT\d\d:\d\d:00Z$/u.test(row.startDateTime)||!/^20\d\d-\d\d-\d\dT\d\d:\d\d:00Z$/u.test(row.endDateTime)||
        end-start!==5400000||dateIn({checkedAt:start})!==date||starts.has(start)||row.numberOfTimeSlots!==spec.duration||
        typeof row.isFullyReserved!=="boolean"||!Number.isInteger(free)||free<0||free>spec.capacity||row.maximumNumberOfSeatsThatCanBeReserved!==spec.capacity||
        row.isFullyReserved!==(free===0)||!Array.isArray(cost)||cost.length!==1||cost[0].productVariantId!==spec.adult||
        cost[0].unit!==1||cost[0].cost!==spec.total||cost[0].costInPoints!==null)throw Error("Unexpected sauna single-seat offer");
      starts.add(start);
      if(start<=now||row.isFullyReserved)continue;
      const endDay=dateIn({checkedAt:end}),startMinute=minute(start),endMinute=endDay===date?minute(end):1440;
      if(endDay!==date&&minute(end)!==0||endMinute-startMinute!==90)continue;
      slots.push({start:startMinute,end:endMinute,restricted:true,note:"Varaus vaaditaan",publicBookable:true});}
    if(slots.length)byDay.set(date,slots.sort((a,b)=>a.start-b.start));}
  return days.map(date=>{const slots=byDay.get(date),week=slots?Array.from({length:7},()=>[]):Array(7).fill(null);
    if(slots)week[weekdayOf(date)]=slots;
    return {...hoursEntry(slots?label:unknownLabel,"swim",week,date,date,{url:spec.booking,checkedAt:source.checkedAt}),
      facilityOnly:true,...(slots?{bookingSlots:true}:{}),notes:slots?notes:[...notes,"Tarkistushetkellä ei löytynyt vapaita vahvistettuja yleisöpaikkoja."]};});
}
const oldExceptions=spec=>spec.holidayDates.map(d=>({from:d,to:d,unconfirmed:true}));
// The generic published opening programme remains outside the queried dates;
// within the queried horizon it must not masquerade as an available seat.
export function scopedBookingExceptions(spec,dates){
  if(!spec.extra)return [];
  const dated=new Set(dates),rows=[];
  for(const old of oldExceptions(spec))if(dated.has(old.from))rows.push({...old,kind:"entry"});else rows.push(old);
  for(const day of dates)rows.push({from:day,to:day,kind:"swim",label:spec.baseLabel,unconfirmed:true});
  return rows;
}
async function readJson(target,fetchImpl,body){
  const response=await fetchSourceResponse(target,{signal:AbortSignal.timeout(8000),headers:{Accept:"application/json",...(body&&{"Content-Type":"application/json"})},
    ...(body&&{method:"POST",body:JSON.stringify(body)})},fetchImpl);
  if(response.status!==200||response.url!==target||response.headers.has("refresh")||!/^application\/json\b/iu.test(response.headers.get("content-type")??"")||
    Number(response.headers.get("content-length"))>100000){await response.body?.cancel();throw Error("Unexpected sauna availability response (HTTP "+response.status+")");}
  return readSourceResponse(response,"json");
}
export function liikuttajat90Pool(spec,legacy){
  const {id,url}=spec;
  const bind=(html,source,extra)=>{const base=legacy.parse(html,source,id,extra),$=load(html);
    if(!$('a[href="'+spec.shop+'"]').toArray().some(a=>$(a).text().trim()&&!$(a).closest("[hidden],[inert],[aria-hidden=true i]").length))
      throw Error("Official sauna shop link changed");
    return base;};
  return {...legacy,id,url,extraUrl:spec.extra??spec.booking,through,
    matches(f,s){return f.id===id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&f.sections.length===1&&f.sections[0]===s&&
      s.id===id&&s.name===spec.name&&s.website===url&&s.address===spec.address&&s.environment===spec.environment&&s.sources?.facts?.url===url&&
      (!s.location||s.location.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.0001))&&
      (s.reservationOnly===true||spec.extra&&legacy.matches(f,s))&&!s.closure&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,source,priorPage}){
      const read=async target=>{const prior=await priorPage?.(target);if(typeof prior==="string")return prior;
        if(!canStartSource())throw Error("Sauna source deferred");return fetchNordicSource(target,{fetchImpl});};
      const page=await read(url),extra=spec.extra?await read(spec.extra):undefined;bind(page,source,extra);
      const get=async(target,body)=>{if(!canStartSource())throw Error("Sauna public inventory deferred");return readJson(target,fetchImpl,body);};
      const listing=await get(spec.listing);bindListing(spec,listing);
      const product=await get(spec.api);verifyLiikuttajatProduct(spec,product);
      // Read-only public single-seat availability, no cart or reservation.
      const request={previousPaymentTransactionId:null,productVariantsToBuy:[{productVariantId:spec.adult,units:1}],reservationDuration:spec.duration};
      const calendar=await get(spec.api+"/reservation/hourly/calendar-dates",request),batches=[];
      for(const date of liikuttajatAvailableDays(calendar,source))batches.push({date,rows:await get(spec.api+"/reservation/booking-time-options",{...request,selectedDate:date})});
      return [page,{extra,listing,product,calendar,batches}];},
    parse(html,source,key,data){if(key!==id||source.url!==url||!data)throw Error("Wrong sauna inventory source");
      const base=bind(html,source,data.extra);bindListing(spec,data.listing);verifyLiikuttajatProduct(spec,data.product);
      const slots=parseLiikuttajatSlots(spec,data.calendar,data.batches,source);
      return {...base,hours:[...base.hours,...slots],exceptions:scopedBookingExceptions(spec,slots.map(h=>h.validFrom)),hoursSupplement:{url:spec.extra??spec.booking,checkedAt:source.checkedAt}};},
    ownsPrevious(s,result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(src?.url!==url||!checked(src,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.hours.some(h=>!checked(h.source,now)))return false;
      const old=s.hours.filter(isSlot);
      if(!old.length)return (!supp||supp.url===spec.extra&&checked(supp,now))&&([spec.baseKey,spec.seedKey].includes(saunaTimetableKey(s))||
        legacy.ownsPrevious(s,{hours:result.hours.filter(h=>!isSlot(h)),exceptions:oldExceptions(spec)},now));
      if(supp?.url!==(spec.extra??spec.booking)||!checked(supp,now)||s.reservationOnly!==true||
        saunaTimetableKey({hours:s.hours.filter(h=>!isSlot(h)),exceptions:oldExceptions(spec)})!==spec.baseKey||
        JSON.stringify(s.exceptions)!==JSON.stringify(scopedBookingExceptions(spec,old.map(h=>h.validFrom))))return false;
      return old.every(h=>h.source?.url===spec.booking&&h.facilityOnly===true&&h.validFrom===h.validTo&&(h.label===label&&h.bookingSlots===true&&
        h.week.every(day=>Array.isArray(day)&&day.every(v=>v.restricted===true&&v.publicBookable===true&&v.note==="Varaus vaaditaan"&&v.end-v.start===90))||
        h.label===unknownLabel&&!h.bookingSlots&&h.week.every(v=>v===null)));},
  };
}
