import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {dateIn,weekdayOf,hoursEntry} from "./finnish-pool-hours-shared.mjs";
const origin="https://www.loylykontti.fi";
const policy=origin+"/fi/saunas/espoo";
const from="2026-12-31",through="2027-01-31";
const rows=[
 ["fi-loylykontti-espoo","Kivenlahti","Löylykontti","049","fi/saunas/espoo/kivenlahti","Merivalkama 11, Espoo",[60.15376,24.62649],"indoor",2,[[2,"Kivenlahti",7]]],
 ["fi-loylykontti-laaksolahti","Laaksolahti","Löylykontti","049","fi/saunas/espoo/laaksolahti","Lähdepurontie 1, 02720 Espoo",[60.2465309,24.7491713],"indoor",5,[[6,"Laaksolahti",10]]],
 ["fi-loylykontti-matinkyla-espoo","Matinkylä","Löylykontti","049","fi/saunas/espoo/matinkyla","Nokkalanpolku 3, Espoo",[60.14978,24.75326],"indoor",1,[[1,"Matinkylä",8]]],
 ["fi-loylykontti-tuira-oulu","Tuira","Löylykontti Oy","564","en/saunas/oulu/tuira","Koskitie 58, Oulu",[65.022846,25.488755],"mixed",7,[[7,"Tuira",10]]],
 ["fi-loylykontti-tahko-kuopio","Tahko","Löylykontti","297","fi/saunas/kuopio/tahko","Sääskiniementie 560, Kuopio",[63.2916819,28.0363354],"indoor",4,[[4,"Tahko",10]]],
 ["fi-loylykontti-sornainen-helsinki","Sörnäinen","Löylykontti","091","fi/saunas/helsinki/sornainen","Sörnäisten Rantapromenadi 2, 00530 Helsinki",[60.1823377,24.9633031],"indoor",3,[[3,'Sauna 1 "Meri"',10],[5,'Sauna 2 "Suvi"',10]]],
];
export const loylykonttiSpecs=rows.map(([id,name,operator,code,path,address,point,environment,locationId,saunas])=>({id,name:"Löylykontti "+name,operator,code,url:origin+"/"+path,address,point,environment,locationId,saunas}));
const dateAdd=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const clock=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const time=ms=>clock.format(new Date(ms));
const minute=ms=>{const [h,m]=time(ms).split(":").map(Number);return h*60+m;};
// The endpoint buckets by UTC, not the Finnish calendar day. Start at the
// current UTC date; normally two requests suffice, three only before the
// local UTC offset has elapsed after midnight.
export function loylykonttiInventoryDates(source){
  const today=dateIn(source),first=new Date(source.checkedAt).toISOString().slice(0,10);
  if(first!==today&&first!==dateAdd(today,-1))throw Error("Unexpected Löylykontti calendar timezone");
  const end=today===through?today:dateAdd(today,1);
  const dates=[];for(let d=first;d<=end;d=dateAdd(d,1))dates.push(d);return dates;
}
export function loylykonttiInventoryUrl(spec,date){
  if(!loylykonttiSpecs.some(s=>s.id===spec.id&&s.locationId===spec.locationId)||!/^20\d{2}-\d{2}-\d{2}$/u.test(date)||!Number.isFinite(Date.parse(date))||dateAdd(date,0)!==date)throw Error("Invalid Löylykontti public calendar key");
  return origin+"/api/timeslots/by-location?"+new URLSearchParams({locationId:String(spec.locationId),date});
}
function visible(html,url){const $=load(html);if($("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==url||$("meta[http-equiv=refresh i],base").length)throw Error("Unexpected Löylykontti source identity");
  $("script,style,noscript,svg,template,[hidden],[inert],[aria-hidden=true i]").remove();$("[style]").filter((_,e)=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(e.attribs.style)).remove();$("p,li,h1,h2,h3,div,a,span").each((_,e)=>{$(e).before(" ").after(" ")});
  return {$,body:$("body").text().replace(/\s+/gu," ").trim()};}
function assertPages(spec,html,policyHtml){const p=visible(html,spec.url),q=visible(policyHtml,policy);const en=spec.url.includes("/en/");
  const evidence=en?["One booking in a shared sauna.","Year-round swimming","Every shift is mixed. A swimsuit is required.","The exact price and open times are in the calendar, before you pay."]:["Yksi paikka yhteiseltä saunavuorolta.","Uinti ympäri vuoden","Kaikki vuorot ovat sekavuoroja. Uima-asu on pakollinen.","Näet tarkan hinnan ja vapaat ajat kalenterista ennen maksua."];
  if(p.$("h1").length!==1||p.$("h1").text().trim()!==spec.name||!evidence.every(x=>p.body.includes(x))||!q.body.includes("Varaat netistä tunnin kerrallaan joko laudepaikan yhteiseltä vuorolta tai koko saunan omalle porukalle.")||!q.body.includes("Varaat ja maksat vuoron netissä, ja ovikoodit tulevat sähköpostiisi heti maksun jälkeen.")||!q.body.includes("Kaikki kohteet ovat auki ympäri vuoden, ja talviuinti onnistuu jokaisessa."))throw Error("Löylykontti booking access or public seat proof changed");
}
const label=sauna=>"Varattavat yleiset saunavuorot"+(sauna?": "+sauna:"");
const notes=["Varaa laudepaikka ja maksa verkossa; saat ovikoodin. Ajat ovat viimeksi tarkistettuja vapaita yleisövuoroja, eivät takuu saatavuudesta. Tarkista ajankohtainen tilanne operaattorin varauskalenterista.","Vuoro kestää tunnin. Uinti tapahtuu erillisessä luonnonvedessä; saunan varaus ei vahvista veden saatavuutta tai turvallisuutta."];
const unknownLabel="Yleiset saunavuorot (varattava)";
export function parseLoylykonttiInventory(spec,batches,source){
  const today=dateIn(source),tomorrow=dateAdd(today,1),dates=loylykonttiInventoryDates(source),now=Date.parse(source.checkedAt);
  if(!Number.isFinite(now)||today<from||today>through||!Array.isArray(batches)||batches.length!==dates.length||batches.some((x,i)=>x.date!==dates[i]||!Array.isArray(x.rows)||x.rows.length!==24*spec.saunas.length))throw Error("Incomplete Löylykontti public inventory");
  const available=new Map();
  const known=new Map(spec.saunas.map(([id,name,capacity])=>[id,{name,capacity}]));
  for(const {date,rows:slots} of batches){
    const bySauna=new Map();
    for(const slot of slots){
      const x=known.get(slot?.sauna_id),start=Date.parse(slot?.start_time),end=Date.parse(slot?.end_time),free=Number(slot?.free_slots);
      if(!x||slot.sauna_name!==x.name||slot.capacity!==x.capacity||typeof slot.open!=="boolean"||!["flexible","private"].includes(slot.type)||
        typeof slot.free_slots!=="string"||!/^\d+$/u.test(slot.free_slots)||!Number.isInteger(free)||free<0||free>x.capacity||
        !Number.isFinite(start)||!Number.isFinite(end)||new Date(start).toISOString()!==slot.start_time||new Date(end).toISOString()!==slot.end_time||slot.start_time.slice(0,10)!==date||end-start!==3600000||time(start)!==slot.start_hour)throw Error("Unexpected Löylykontti hourly inventory");
      const list=bySauna.get(slot.sauna_id)??[];list.push(start);bySauna.set(slot.sauna_id,list);
      if(!slot.open||slot.type==="private"||!free)continue;
      if(!Number.isFinite(slot.price_public)||slot.price_public<=0)throw Error("Unconfirmed shared-seat offer");
      if(start<=now)continue;
      const day=dateIn({checkedAt:start});if(day<today||day>tomorrow||day>through)continue;
      const endDay=dateIn({checkedAt:end}),startMinute=minute(start),endMinute=endDay===day?minute(end):1440;
      // Do not truncate cross-midnight slots into shorter bookable stays.
      if(endDay!==day&&minute(end)!==0||endMinute-startMinute!==60)continue;
      const key=day+"|"+slot.sauna_id;const current=available.get(key)??{day,sauna:slot.sauna_id,slots:[]};current.slots.push({start:startMinute,end:endMinute,restricted:true,note:"Varaus vaaditaan",publicBookable:true});available.set(key,current);
    }
    for(const [id] of known){const a=(bySauna.get(id)??[]).sort((x,y)=>x-y);if(a.length!==24||a.some((x,i)=>i>0&&x-a[i-1]!==3600000))throw Error("Incomplete or repeated Löylykontti sauna clock");}
  }
  const hours=[...available.values()].sort((a,b)=>a.day.localeCompare(b.day)||a.sauna-b.sauna).map(x=>{
    const week=Array.from({length:7},()=>[]);week[weekdayOf(x.day)]=x.slots.sort((a,b)=>a.start-b.start);
    const programme=hoursEntry(label(spec.saunas.length>1?known.get(x.sauna).name:""),"swim",week,x.day,x.day,source);
    return {...programme,facilityOnly:true,bookingSlots:true,notes};
  });
  // Sold-out inventory does not prove that the pool or the sauna is closed.
  // Preserve unknown opening times and the actual reservation requirement.
  for(const date of [today,tomorrow].filter(d=>d<=through))if(!hours.some(g=>g.validFrom===date)){
    const unknown=hoursEntry(unknownLabel,"swim",Array(7).fill(null),date,date,source);
    hours.push({...unknown,facilityOnly:true,notes:[...notes,"Tarkistushetkellä ei löytynyt vapaita yleisöpaikkoja."]});
  }
  return {hours,exceptions:[],hoursSupplement:{url:policy,checkedAt:source.checkedAt}};
}
async function readInventory(spec,date,fetchImpl){const url=loylykonttiInventoryUrl(spec,date);const r=await fetchSourceResponse(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.headers.has("refresh")||!/^application\/json\b/iu.test(r.headers.get("content-type")??"")||Number(r.headers.get("content-length"))>100000){await r.body?.cancel();throw Error("Unexpected Löylykontti inventory response (HTTP "+r.status+")");}
  const rows=await readSourceResponse(r,"json");return {date,rows};}
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
export function loylykonttiPool(spec){
  const primary=spec.url,programmes=new Set([label(""),...spec.saunas.map(([,name])=>label(name))]);
  return {id:spec.id,url:primary,extraUrl:policy,reviewedFrom:from,through,sharedOrdinaryUrls:[policy],
    matches(f,s){return f.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&f.sections.length===1&&f.sections[0]===s&&s.id===spec.id&&s.name===spec.name&&s.website===primary&&s.address===spec.address&&s.environment===spec.environment&&s.sources?.facts?.url===primary&&(!s.location&&spec.locationId===5||s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.0001))&&!s.closure&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,priorPage,source,readSharedPage}){
      const read=async url=>{const prior=await priorPage?.(url);if(typeof prior==="string")return prior;if(!canStartSource())throw Error("Löylykontti programme deferred");return fetchNordicSource(url,{fetchImpl});};
      const page=await read(primary);
      const policyHtml=await priorPage?.(policy)??(canStartSource()?(readSharedPage?await readSharedPage(policy):await read(policy)):undefined);
      if(typeof policyHtml!=="string")throw Error("Löylykontti policy deferred");
      assertPages(spec,page,policyHtml);
      const batches=[];for(const date of loylykonttiInventoryDates(source)){if(!canStartSource())throw Error("Löylykontti public inventory deferred");batches.push(await readInventory(spec,date,fetchImpl));}
      return [page,{policyHtml,batches}];
    },
    parse(html,source,key,extra){if(key!==spec.id||source.url!==primary||!extra)throw Error("Wrong Löylykontti source");assertPages(spec,html,extra.policyHtml);return parseLoylykonttiInventory(spec,extra.batches,source);},
    ownsPrevious(s,_result,now){const h=s.sources?.hours,supp=s.sources?.hoursSupplement;if(h?.url!==primary||s.closure||s.exceptions?.length||s.holidays?.length||s.sources?.specialHours)return false;
      if(!s.hours.length&&!h.checkedAt&&!supp)return true;
      return s.reservationOnly===true&&checked(h,now)&&supp?.url===policy&&checked(supp,now)&&s.hours.every(g=>g.kind==="swim"&&g.facilityOnly===true&&g.source?.url===primary&&checked(g.source,now)&&(programmes.has(g.label)&&g.bookingSlots===true&&g.validFrom===g.validTo||g.label===unknownLabel&&!g.bookingSlots&&g.week.every(v=>v===null)));},
    visitor(){return {fields:{reservationOnly:true},sources:{}};},
  };
}
export const loylykonttiPools=loylykonttiSpecs.map(loylykonttiPool);
