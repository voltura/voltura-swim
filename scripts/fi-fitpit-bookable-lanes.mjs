import {load} from "cheerio";
import {winterDocument} from "./nordic-winter-document.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {dateIn,weekdayOf,hoursEntry} from "./finnish-pool-hours-shared.mjs";
const id="fi-kilon-uimahalli",name="Kilon uimahalli",url="https://www.fitpit.fi/fi/kilon-uimahalli";
const booking="https://shop.fitpit.fi/fitpit/reservations2/reservations/11/52/18/-/-/-";
const inventory="https://shop.fitpit.fi/fitpit/reservations2/apieventgroups?"+new URLSearchParams({service_id:"11",location_ids:"52",group_ids:"18",instructor_ids:""});
const from="2026-12-31",through="2027-01-31",point=[60.2102593688806,24.7490244465813];
const dateAdd=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const clock=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
const notes=["Varaa ja maksa oma uimarata FitPitin verkkokaupassa ennen käyntiä. Ajat ovat viimeksi tarkistettuja vapaita ratavuoroja, eivät takuu saatavuudesta tai vapaa yleisöuinti.","Yhden ratavarauksen hinnalla voi uida 1–7 henkilöä. Uinninvalvonta sisältyy."];
const unknownLabel="Oma uimarata (varattava)";
const label=minutes=>"Varattava yksityinen uimarata ("+minutes+" min)";
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
function requireOperator(html,digest){
  const doc=winterDocument(html),$=load(html);
  if(doc.title!=="Kilon uimahalli Espoossa — FitPit Oy"||doc.canonical!==url||
    doc.digest!==digest||!doc.text.includes("Uimaan pääsee vain etukäteen varatulla vuorolla.")||
    !doc.text.includes("Radalla voi uida 1–7 henkilöä yhden varauksen hinnalla, ja uinninvalvonta sisältyy.")||
    $('a[href="'+booking+'"]').filter((_,e)=>$(e).text().trim()==="Varaa oma uimarata"&&!$(e).closest("[hidden],[aria-hidden=true i],[inert]").length).length!==1)
    throw Error("FitPit private lane booking policy changed");
}
const mainDigest="cf211f20c0649af9f90a3d8c376f359ef3580e02690d4fe74428c47821fdc608";
function localTime(v){
  const m=/^(20\d\d-\d\d-\d\d) ([01]\d|2[0-3]):([0-5]\d):00$/u.exec(v);
  if(!m||!Number.isFinite(Date.parse(m[1]))||dateAdd(m[1],0)!==m[1])return;
  return {day:m[1],minute:Number(m[2])*60+Number(m[3])};
}
const eligibleProduct=p=>p&&Number.isFinite(p.price)&&p.price>0&&p.agreement_id===null&&p.customer_group_id===null&&
  Array.isArray(p.tag_ids)&&!p.tag_ids.length&&p.min_age===null&&p.max_age===null&&typeof p.name==="string"&&/Uimaradan vuokraus/u.test(p.name);
export function fitpitAvailableLanes(rows,source){
  const today=dateIn(source),now=Date.parse(source.checkedAt);
  if(!Number.isFinite(now)||today<from||today>through||!Array.isArray(rows)||!rows.length||rows.length>3000)throw Error("Unexpected FitPit inventory");
  const latest=[through,dateAdd(today,6)].sort()[0],localNow=today+" "+clock.format(new Date(now)),groups=new Map(),eventIds=new Set();
  for(const x of rows){
    if(!x||x.service_id!==11||x.reservation_group_id!==18||x.reservation_group_name!=="Uimaradan vuokraus"||
      x.location_id!==52||x.location!=="Kilon uimahalli (Espoo, Kilo)"||x.location_address!=="Kutojantie 2 E, 02630 Espoo"||x.access_area!=="Kilo (Espoo)"||
      !Number.isInteger(x.reservation_event_group_id)||x.reservation_event_group_id<1||eventIds.has(x.reservation_event_group_id))
      throw Error("Unexpected FitPit inventory venue or product identity");
    eventIds.add(x.reservation_event_group_id);
    const start=localTime(x.start),end=localTime(x.end);
    if(!start||!end||x.end<=x.start||typeof x.name!=="string"||![0,1].includes(x.is_reservable)||
      !Number.isInteger(x.capacity)||x.capacity<0||!Number.isInteger(x.reserved)||!Number.isInteger(x.free)||x.reserved<0||x.free<0||x.free+x.reserved!==x.capacity)
      throw Error("Malformed FitPit inventory clock or capacity");
    if(start.day<today||start.day>latest||x.start<=localNow||!x.is_reservable||!x.free||
      x.is_restricted_by_agreement!==false||x.age_group_id!==null||x.age_group_min_age!==null||x.age_group_max_age!==null||
      x.required_tag_group_ids!==null||x.is_dob_required_for_reservation!==0||x.event_number!==1||x.is_reserve_remaining!==0||
      [x.public_reservation_start,x.public_reservation_end,x.public_visibility_start,x.public_visibility_end].some(v=>v!==null)||
      !Array.isArray(x.fare_products)||!x.fare_products.some(eligibleProduct))continue;
    const match=/^(?:(?:Joululoma|Loppiais|Aamu-uinti|Lounastunti|Talviloma|Pääsiäis|Vappu|Kesäloma|Juhannus)tarjous:? )?Uimaradan vuokraus (45|60)min$/u.exec(x.name);
    if(!match||start.day!==end.day||end.minute-start.minute!==Number(match[1]))continue;
    const key=start.day+"|"+match[1],g=groups.get(key)??{day:start.day,minutes:Number(match[1]),slots:[]};
    if(!g.slots.some(v=>v.start===start.minute&&v.end===end.minute))
      g.slots.push({start:start.minute,end:end.minute,restricted:true,note:"Varaus vaaditaan; yksityinen uimarata",publicBookable:true});
    groups.set(key,g);
  }
  const hours=[...groups.values()].sort((a,b)=>a.day.localeCompare(b.day)||a.minutes-b.minutes).map(g=>{
    g.slots.sort((a,b)=>a.start-b.start);
    if(g.slots.some((v,i)=>i>0&&v.start<g.slots[i-1].end))throw Error("Overlapping FitPit lane offers require review");
    const week=Array.from({length:7},()=>[]);week[weekdayOf(g.day)]=g.slots;
    return {...hoursEntry(label(g.minutes),"swim",week,g.day,g.day,source),bookingSlots:true,notes};
  });
  // Missing private-lane inventory is not a closure of the teaching pool or a
  // guarantee of no other access. Explicitly preserve unknown days.
  for(let d=today;d<=latest;d=dateAdd(d,1))if(!hours.some(h=>h.validFrom===d))hours.push({
    ...hoursEntry(unknownLabel,"swim",Array(7).fill(null),d,d,source),notes:[...notes,"Tarkistushetkellä ei löytynyt vapaita vahvistettuja ratavuoroja."]});
  return {hours,exceptions:[],hoursSupplement:{url:booking,checkedAt:source.checkedAt}};
}
async function readInventory(fetchImpl){
  const r=await fetchSourceResponse(inventory,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==inventory||r.headers.has("refresh")||!/^application\/json\b/iu.test(r.headers.get("content-type")??"")||Number(r.headers.get("content-length"))>5_000_000){await r.body?.cancel();throw Error("Unexpected FitPit inventory response (HTTP "+r.status+")");}
  return readSourceResponse(r,"json");
}
export function fitpitLanePool(digest=mainDigest){
  return {id,url,extraUrl:booking,reviewedFrom:from,through,
    matches(f,p){return f.id===id&&f.name===name&&f.operator==="FitPit Oy"&&f.municipalityCode==="049"&&f.sections.length===1&&f.sections[0]===p&&p.id===id&&p.name===name&&p.website===url&&p.address==="Kutojantie 2, 02630 Espoo"&&p.environment==="indoor"&&p.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/529056"&&p.location?.length===2&&p.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-point[i])<0.0001)&&p.reservationOnly===true&&!p.closure&&!p.memberSwimming&&!p.nonPublicAccess&&!f.upcoming;},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,priorPage}){
      const page=await priorPage?.(url)??(canStartSource()?await fetchNordicSource(url,{fetchImpl}):undefined);
      if(!page)throw Error("FitPit source deferred");
      requireOperator(page,digest);
      if(!canStartSource())throw Error("FitPit public inventory deferred");
      return [page,await readInventory(fetchImpl)];
    },
    parse(html,source,key,rows){if(key!==id||source.url!==url)throw Error("Wrong FitPit source");requireOperator(html,digest);return fitpitAvailableLanes(rows,source);},
    ownsPrevious(s,_result,now){
      const h=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(h?.url!==url||s.reservationOnly!==true||s.closure||s.exceptions?.length||s.holidays?.length||s.sources?.specialHours)return false;
      if(!s.hours.length&&!h.checkedAt&&!supp)return true;
      return checked(h,now)&&supp?.url===booking&&checked(supp,now)&&s.hours.every(g=>g.kind==="swim"&&g.source?.url===url&&checked(g.source,now)&&g.validFrom===g.validTo&&
        ([label(45),label(60)].includes(g.label)&&g.bookingSlots===true&&g.week.every(day=>Array.isArray(day)&&day.every(v=>v.restricted===true&&v.publicBookable===true&&v.note==="Varaus vaaditaan; yksityinen uimarata"))||g.label===unknownLabel&&!g.bookingSlots&&g.week.every(v=>v===null)));
    },
  };
}
