import {arcticForestSpaTicket,verifyArcticForestQuote} from "./fi-arctic-forest-spa-ticket.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {dateIn,hoursEntry,weekdayOf} from "./finnish-pool-hours-shared.mjs";
const id="fi-arctic-forest-spa-rovaniemi",url="https://invisibleforestlodge.com/fi/kylpyla";
const booking="https://invisibleforestlodge.com/spa-booking?item=experience-937890";
const from="2026-12-31",through="2027-01-31",rate=1808479,category=791240;
const baseKey="80b776beff841650516b06b7c1fc8c842764f9dfa673db45ab296216af30bc8b";
const seedKey="f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895";
const baseLabel="Arctic Spa 2 h (varaus)",label="Varattava Arctic Spa Experience (2 h)",unknownLabel="Vapaat Arctic Spa -vuorot vahvistamatta";
const holidays=["2026-12-31","2027-01-01","2027-01-06"];
const oldExceptions=()=>holidays.map(from=>({from,to:from,unconfirmed:true}));
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const time=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const minute=ms=>{const [h,m]=time.format(new Date(ms)).split(":").map(Number);return h*60+m;};
const clock=v=>{if(typeof v!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/u.test(v))throw Error("Invalid Arctic Spa booking clock");const [h,m]=v.split(":").map(Number);return h*60+m;};
const amount=v=>v?.amount===125&&v.currency==="EUR";
const note="Varaus vaaditaan; vähintään 14 v.";
const notes=["Varaa henkilökohtainen Arctic Spa Experience -kylpyläkäynti ennakkoon. Talvikaudella ikäraja 14 vuotta. Ajat ovat viimeksi tarkistettuja vapaita 2 tunnin varauksia, eivät takuu saatavuudesta.",
  "Tarkista varauspalvelusta saapumisaika, mahdollisen kuljetuksen aika ja vapaa paikka. Kylpylävaraus ei vahvista yksittäisen altaan tai saunan käyttöaikaa."];
function dates(source){const today=dateIn(source);if(!checked(source,source.checkedAt)||today<from||today>through)throw Error("Unexpected Arctic Spa inventory date");
  return [today,add(today,1),add(today,2),add(today,3)].filter(d=>d<=through);}
function publicPrice(day){const p=day?.totalPriceByRate?.[0];
  return day?.totalPriceByRate?.length===1&&p.rateId===rate&&p.price==="€125.00"&&amount(p.priceDetails)&&p.hasDiscount===false&&
    p.additionalItemsPriceDetails?.amount===0&&p.additionalItemsPriceDetails.currency==="EUR"&&p.priceByPricingCategory?.length===1&&
    p.priceByPricingCategory[0].pricingCategoryId===category&&p.priceByPricingCategory[0].categoryPrice==="€125.00"&&p.priceByPricingCategory[0].categoryTotalPrice==="€125.00";}
export function parseArcticForestSlots(proof,source){
  if(source.url!==url||!verifyArcticForestQuote(proof,source.checkedAt))throw Error("Arctic Spa public booking identity changed");
  const a=proof.activity,c=proof.calendar,today=dateIn(source),now=minute(Date.parse(source.checkedAt));
  if(a.timeZone!=="Europe/Helsinki"||a.durationHours!==2||a.durationMinutes!==0||a.meetingType!=="MEET_ON_LOCATION_OR_PICK_UP"||
    !Array.isArray(a.startTimes)||!a.startTimes.length||a.startTimes.length>20||c.allowPast!==false||c.isFlexible!==false||
    c.cutoffMinutes!==60||c.rateInfos[0].minParticipants!==1||!Array.isArray(c.rateInfos[0].errors)||c.rateInfos[0].errors.length)
    throw Error("Arctic Spa public booking context changed");
  const starts=new Map();
  for(const s of a.startTimes){if(!Number.isInteger(s.id)||starts.has(s.id)||!Number.isInteger(s.hour)||s.hour<0||s.hour>23||!Number.isInteger(s.minute)||s.minute<0||s.minute>59||
      s.durationType!=="H"||s.duration!==2||s.durationHours!==2||s.durationMinutes!==0||s.durationDays!==0||s.durationWeeks!==0)
      throw Error("Arctic Spa individual start duration changed");
    starts.set(s.id,s.hour*60+s.minute);}
  const days=c.weeks.flatMap(w=>w?.days??[]);
  if(days.length>42)throw Error("Unexpected Arctic Spa calendar length");
  const covered=dates(source).filter(d=>Number(d.slice(0,4))===c.year&&Number(d.slice(5,7))===c.month),groups=[];
  for(const date of covered){const matches=days.filter(d=>d?.dateObj===Date.parse(date));
    if(matches.length!==1)throw Error("Missing Arctic Spa calendar day");
    const day=matches[0],slots=[],seen=new Set();
    if(day.activityAvailabilityStatus==="AVAILABLE"){
      if(!publicPrice(day)||!Array.isArray(day.availabilities)||day.availabilities.length>20)throw Error("Arctic Spa public price or inventory changed");
      for(const row of day.availabilities){const x=row?.activityAvailability,start=clock(x?.startTime),end=start+120;
        if(x.activityId!==937890||starts.get(x.startTimeId)!==start||seen.has(x.startTimeId)||end>1440||
          x.flexible!==false||x.comboActivity!==false||x.dayOptions?.length!==0||x.comboStartTimes?.length!==0||
          !Number.isInteger(row.availabilityCount)||row.availabilityCount<0||typeof row.closed!=="boolean")
          throw Error("Arctic Spa booking offer changed");
        seen.add(x.startTimeId);
        if(row.closed||!row.availabilityCount||x.availabilityStatus!=="AVAILABLE"||x.minParticipants!==1||x.minParticipantsToBookNow!==1||
          !x.ratesAvailable?.includes(rate)||date===today&&start<now+c.cutoffMinutes)continue;
        slots.push({start,end,restricted:true,note,publicBookable:true});}
    }
    const week=slots.length?Array.from({length:7},()=>[]):Array(7).fill(null);
    if(slots.length)week[weekdayOf(date)]=slots.sort((a,b)=>a.start-b.start);
    groups.push({...hoursEntry(slots.length?label:unknownLabel,"swim",week,date,date,{url:booking,checkedAt:source.checkedAt}),facilityOnly:true,
      ...(slots.length?{bookingSlots:true}:{}),notes:slots.length?notes:[...notes,"Tarkistushetkellä ei löytynyt vapaita vahvistettuja lähtöaikoja."]});
  }
  return groups;
}
const isSlot=h=>h.label===label||h.label===unknownLabel;
function scoped(dates){
  const set=new Set(dates),rows=[];
  for(const old of oldExceptions())if(set.has(old.from))rows.push({...old,kind:"entry"});else rows.push(old);
  for(const day of dates)rows.push({from:day,to:day,kind:"swim",label:baseLabel,unconfirmed:true});
  return rows;
}
export function arcticForestBookablePool(legacy){
  return {...legacy,id,url,extraUrl:booking,
    matches(f,s){return f.id===id&&f.name==="Arctic Forest Spa"&&f.operator==="Invisible Forest Lodge"&&f.municipalityCode==="698"&&f.sections.length===1&&f.sections[0]===s&&
      s.id===id&&s.name===f.name&&s.website===url&&s.address==="Ketavaarantie 21, 96900 Rovaniemi"&&s.environment==="mixed"&&s.sources?.facts?.url===url&&
      s.reservationOnly===true&&!s.nonPublicAccess&&!s.memberSwimming&&!s.closure&&!f.upcoming;},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,source,priorPage}){
      const read=async target=>{const prior=await priorPage?.(target);if(typeof prior==="string")return prior;
        if(!canStartSource())throw Error("Arctic Spa source deferred");return fetchNordicSource(target,{fetchImpl});};
      const html=await read(url);legacy.parse(html,source,id);
      // Reuse the admission collector's already-reviewed public quote
      // request, including exact operator/widget/product/rate identity.
      const quote=await arcticForestSpaTicket.read({url,html,checkedAt:source.checkedAt,ordinaryDownload:true,canStartSource,readPage:read,fetchImpl});
      return [html,quote];},
    parse(html,source,key,quote){if(key!==id||source.url!==url)throw Error("Wrong Arctic Spa source");
      const base=legacy.parse(html,source,id),slots=parseArcticForestSlots(quote,source);
      return {...base,hours:[...base.hours,...slots],exceptions:scoped(slots.map(g=>g.validFrom)),hoursSupplement:{url:booking,checkedAt:source.checkedAt}};},
    ownsPrevious(s,_result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(src?.url!==url||!checked(src,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.hours.some(h=>!checked(h.source,now)))return false;
      const slots=s.hours.filter(isSlot);
      if(!slots.length)return !supp&&[baseKey,seedKey].includes(saunaTimetableKey(s));
      if(supp?.url!==booking||!checked(supp,now)||saunaTimetableKey({hours:s.hours.filter(h=>!isSlot(h)),exceptions:oldExceptions()})!==baseKey||
        JSON.stringify(s.exceptions)!==JSON.stringify(scoped(slots.map(h=>h.validFrom))))return false;
      return slots.every(h=>h.source?.url===booking&&h.facilityOnly===true&&h.validFrom===h.validTo&&(h.label===unknownLabel&&!h.bookingSlots&&h.week.every(v=>v===null)||
        h.label===label&&h.bookingSlots===true&&h.week.every(day=>Array.isArray(day)&&day.every(v=>v.restricted===true&&v.publicBookable===true&&v.note===note&&v.end-v.start===120))));},
  };
}
