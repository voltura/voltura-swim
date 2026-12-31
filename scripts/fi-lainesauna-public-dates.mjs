import {load} from "cheerio";
import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {dateIn,hoursEntry,weekdayOf} from "./finnish-pool-hours-shared.mjs";
const id="fi-lainesauna",url="https://www.lainesauna.fi/yleinen-sauna/",website="https://www.lainesauna.fi/";
const booking="https://lainesauna.johku.com/fi_FI/saunalautan-vuokraus/saunalippu-yleisovuorolle-mobiililiput";
const api="https://lainesauna.johku.com/api/lainesauna/",from="2026-12-31",through="2027-01-31";
const mainProof="e5313c68cbd5746b976620b4c18fee7963e704a455968d5157f9b7e80b729aaa";
const productProof="d7a753dd59de6e1e12d4df3eb28a7aef106b33f2338ba2033c87b6ddfe75287d";
const previous=new Set(["4f18571050ff13a6883ea117b7da5dc071b86e83ff2efc13a102e955e4fe4ce0","5514b3e68bda3c46da7510ff8554ef00a0a101a3e7470d6b8ca2d6cab072d0eb"]);
const label="Vahvistettu yleinen saunavuoro",unknown="Yleisen saunavuoron aika vahvistamatta",entryLabel="Viimeistä sisäänpääsyä ei ole vahvistettu";
const notes=["Yleisövuoroille voi tulla ilman ennakkolippua; varaa lippu halutessasi etukäteen. Ajat ovat viimeksi tarkistettuja julkisen lipun varauskalenterin vahvistamia yleisövuoroja, eivät lupaus vapaasta paikasta.",
 "Yhteissaunassa uima-asu, alaikäiset vain aikuisen seurassa. Yksityisvaraukset voivat muuttaa ohjelmaa. Kylmäuintiveden saatavuutta tai turvallisuutta ei ole vahvistettu."];
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const iso=d=>typeof d==="string"&&/^20\d\d-\d\d-\d\d$/u.test(d)&&Number.isFinite(Date.parse(d))&&add(d,0)===d;
export function laineDates(source){const local=dateIn(source);if(!checked(source,source.checkedAt)||local<from||local>through)throw Error("Wrong Lainesauna calendar date");return Array.from({length:10},(_,i)=>add(local,i)).filter(d=>d<=through);}
const months=source=>[...new Set(laineDates(source).map(d=>d.slice(0,7)+"-01"))];
function bindMain(html){const doc=saunaDocument(html),$=load(html);
  if(doc.digest!==mainProof||!doc.text.includes("yksityisvarausten aikana yleisen saunan vuoroja ei järjestetä.")||
    !doc.text.includes("jos haluat välttää jonottamisen, voit ostaa ennakkolipun")||
    !$('a[href="'+booking+'"]').toArray().some(a=>$(a).text().trim()==="Varaa lippu"&&!$(a).closest("[hidden],[inert],[aria-hidden=true i]").length))
    throw Error("Lainesauna access or public ticket link changed");
}
export function laineProductProof(html){const doc=saunaDocument(html),$=load(html);
  if(doc.digest!==productProof||!doc.text.includes("Saunomaan voi tulla myös ilman ennakkolippua.")||
    !doc.text.includes("Lipun ostaminen oikeuttaa noin tunnin saunavuoroon yleisövuoron aikana.")||
    !doc.text.includes("Saunalautta Lainesauna, Nissiläntie 21 90650 Oulu"))throw Error("Public Lainesauna ticket changed");
  // The storefront's own product state binds its public calendar ID. Extract
  // only the reviewed product identity; never retain the storefront payload.
  const node=$("#__NUXT_DATA__");
  if(node.length!==1)throw Error("Missing Lainesauna product identity");
  let state;try{state=JSON.parse(node.text());}catch{throw Error("Malformed Lainesauna product identity");}
  if(!Array.isArray(state)||state.length>10000)throw Error("Unexpected Lainesauna product state");
  const matches=state.filter(v=>v&&typeof v==="object"&&!Array.isArray(v)&&state[v.id]==="41"&&typeof v.name==="number");
  if(matches.length<1||matches.length>2||matches.some(v=>state[v.name]!=="Saunalippu yleisövuorolle (mobiililiput)"||state[v.type]!=="1"||
    state[v.subtype]!=="2"||state[v.product_unit]!=="1"||state[v.unit_type]!=="2"||state[v.price]!=="17"))
    throw Error("Wrong Lainesauna single-hour ticket");
  return {digest:doc.digest,id:41,walkIn:true};
}
export function laineSelectableDates(batches,source){
  const wanted=months(source);
  if(!Array.isArray(batches)||batches.length!==wanted.length||batches.some((x,i)=>x.month!==wanted[i]||!Array.isArray(x.rows)||x.rows.length>31))throw Error("Incomplete Lainesauna date calendar");
  const result=new Set();
  for(const {month,rows} of batches){const seen=new Set();
    for(const row of rows){
      if(!Array.isArray(row)||row.length!==2||!Number.isInteger(row[0])||row[0]<1||row[0]>31||seen.has(row[0])||![0,1].includes(row[1]))throw Error("Unexpected Lainesauna calendar day");
      const date=month.slice(0,8)+String(row[0]).padStart(2,"0");if(!iso(date)||date.slice(0,7)!==month.slice(0,7))throw Error("Invalid Lainesauna calendar date");
      seen.add(row[0]);if(row[1]===1)result.add(date);
    }}
  return laineDates(source).filter(d=>result.has(d));
}
const clock=v=>{if(typeof v!=="string"||!/^([01]\d|2[0-3])\.[0-5]\d$/u.test(v))throw Error("Invalid Lainesauna hourly clock");const [h,m]=v.split(".").map(Number);return h*60+m;};
export function parseLainePublicDays(monthly,days,source){
  const dates=laineDates(source),positive=laineSelectableDates(monthly,source),values=new Map();
  if(!Array.isArray(days)||days.length!==positive.length||days.some((x,i)=>x.date!==positive[i]))throw Error("Incomplete Lainesauna public times");
  for(const {date,data} of days){
    const weekday=weekdayOf(date),expected=weekday===0||weekday===1||weekday===2&&date.slice(5,7)==="12"?1260:weekday===4||weekday===5?1320:0;
    if(!expected||!Array.isArray(data?.starttimes)||data.starttimes.length!==(expected-1020)/60||!data.endtimes||Object.keys(data.endtimes).length!==data.starttimes.length||
      JSON.stringify(data.tuples)!==JSON.stringify([[0,1020,0],[1020,expected,1],[expected,1440,0]]))throw Error("Lainesauna public shift clock changed");
    for(const [i,t] of data.starttimes.entries()){
      const end=data.endtimes[t];if(clock(t)!==1020+i*60||!Array.isArray(end)||end.length!==1||clock(end[0])!==1080+i*60)throw Error("Lainesauna public hourly ticket changed");
    }
    values.set(date,[{start:1020,end:expected}]);
  }
  return dates.map(date=>{const slots=values.get(date),week=slots?Array.from({length:7},()=>[]):Array(7).fill(null);
    if(slots)week[weekdayOf(date)]=slots;
    return {...hoursEntry(slots?label:unknown,"swim",week,date,date,{url:booking,checkedAt:source.checkedAt}),facilityOnly:true,
      notes:slots?notes:[...notes,"Tälle päivälle ei löytynyt vahvistettua valittavaa yleisövuoroa. Tämä ei ole sulkemisilmoitus."]};});
}
async function boundedHtml(target,fetchImpl){
  const r=await fetchSourceResponse(target,{signal:AbortSignal.timeout(8000),headers:{Accept:"text/html"}},fetchImpl);
  if(r.status!==200||r.url!==target||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){await r.body?.cancel();throw Error("Unexpected Lainesauna page");}
  // The storefront may embed session state. Read in memory, not through the
  // monitored body path which could retain the raw page.
  const reader=r.body?.getReader(),chunks=[];let total=0;
  if(reader)try{for(let item=await reader.read();!item.done;item=await reader.read()){total+=item.value.byteLength;if(total>1000000){await reader.cancel();throw Error("Oversized Lainesauna page");}chunks.push(item.value);}}finally{reader.releaseLock();}
  return new TextDecoder().decode(Buffer.concat(chunks,total));
}
async function readJson(target,fetchImpl){
  const r=await fetchSourceResponse(target,{signal:AbortSignal.timeout(8000),headers:{Accept:"application/json"}},fetchImpl);
  if(r.status!==200||r.url!==target||r.headers.has("refresh")||!/^application\/json\b/iu.test(r.headers.get("content-type")??"")||
    Number(r.headers.get("content-length"))>50000){await r.body?.cancel();throw Error("Unexpected Lainesauna public calendar response");}
  return readSourceResponse(r,"json");
}
export function lainePublicPool(){return {id,url,extraUrl:booking,through,reviewedFrom:from,
  matches(f,s){return f.id===id&&f.name==="Lainesauna"&&["Lainesauna Oy",""].includes(f.operator)&&f.municipalityCode==="564"&&f.sections.length===1&&f.sections[0]===s&&
    s.id===id&&s.name===f.name&&s.website===website&&s.address==="Nissiläntie 21, 90650 Oulu"&&s.environment==="indoor"&&s.sources?.facts?.url==="https://visitoulu.fi/saunat-ja-saunalautat-oulussa/"&&
    !s.closure&&!s.nonPublicAccess&&!s.memberSwimming&&!f.upcoming;},
  async readPages({fetchImpl=globalThis.fetch,canStartSource,source,priorPage}){
    const read=async target=>{if(!canStartSource())throw Error("Lainesauna public source deferred");return boundedHtml(target,fetchImpl);};
    const html=await priorPage?.(url)??await read(url);bindMain(html);
    const product=laineProductProof(await read(booking));
    const get=async path=>{if(!canStartSource())throw Error("Lainesauna calendar deferred");return readJson(api+path,fetchImpl);};
    const monthly=[];for(const month of months(source))monthly.push({month,rows:await get("products/41/availabledates/"+month+".json")});
    const days=[];for(const date of laineSelectableDates(monthly,source))days.push({date,data:await get("fi_FI/products/41/availabletimes/"+date+".json")});
    return [html,{product,monthly,days}];},
  parse(html,source,key,extra){if(key!==id||source.url!==url||extra?.product?.id!==41||extra.product.digest!==productProof||extra.product.walkIn!==true)
      throw Error("Wrong Lainesauna public calendar proof");
    bindMain(html);const hours=parseLainePublicDays(extra.monthly,extra.days,source),dates=laineDates(source);
    // The operator does not publish an independent universal last entry
    // cutoff. Do not equate the final hourly ticket's end with a new gate.
    return {hours:[...hours,{...hoursEntry(entryLabel,"entry",Array(7).fill(null),dates[0],dates.at(-1),source),notes:[]}],exceptions:[],hoursSupplement:{url:booking,checkedAt:source.checkedAt}};},
  applyDetails(_facility,s){s.reservationOnly=false;if(s.booking?.length===1&&["Varaa saunavuoro","Varaa vuoro"].includes(s.booking[0].title)&&[url,"https://visitoulu.fi/saunat-ja-saunalautat-oulussa/"].includes(s.booking[0].url))s.booking=[{title:s.booking[0].title,url:booking}];},
  ownsPrevious(s,_result,now){
    const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
    if(src?.url!==url||!checked(src,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.hours.some(h=>!checked(h.source,now)))return false;
    if(!supp)return previous.has(saunaTimetableKey(s));
    if(supp.url!==booking||supp.checkedAt!==src.checkedAt||!checked(supp,now)||s.reservationOnly!==false||s.exceptions?.length)return false;
    const entries=s.hours.filter(h=>h.kind==="entry"),swims=s.hours.filter(h=>h.kind==="swim");
    const expected=laineDates(src);
    return entries.length===1&&entries[0].label===entryLabel&&entries[0].source?.url===url&&entries[0].source.checkedAt===src.checkedAt&&
      entries[0].validFrom===expected[0]&&entries[0].validTo===expected.at(-1)&&entries[0].week.every(d=>d===null)&&
      JSON.stringify(swims.map(h=>h.validFrom))===JSON.stringify(expected)&&
      swims.every(h=>h.source?.url===booking&&h.source.checkedAt===src.checkedAt&&h.facilityOnly===true&&h.validFrom===h.validTo&&(h.label===unknown&&h.week.every(d=>d===null)||
        h.label===label&&h.week.every((d,i)=>Array.isArray(d)&&(i===weekdayOf(h.validFrom)?d.length===1&&d[0].start===1020&&[1260,1320].includes(d[0].end)&&Object.keys(d[0]).length===2:d.length===0))));},
};}
