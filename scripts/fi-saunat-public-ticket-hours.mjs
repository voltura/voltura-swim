import {load} from "cheerio";
import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {dateIn,hoursEntry,weekdayOf} from "./finnish-pool-hours-shared.mjs";
import {hoursFor} from "../src/availability.ts";
const from="2026-12-31",origin="https://saunat.fi";
const endpoint=origin+"/api/calendar/ticketslots";
export const saunatPublicSpecs=[
  {id:"fi-aisti-sauna-spa",name:"AISTI Sauna & Spa",operator:"Lehmonkärki Resort",code:"016",environment:"mixed",address:"Lehmonkärjentie 180, 17320 Asikkala",
    url:"https://lehmonkarkiresort.fi/aisti-sauna-spa/",slug:"aisti-sauna-spa",place:156,bookingName:"AISTI Sauna & Spa",bookingAddress:"Lehmonkärjentie 180, 17320 Asikkala",capacity:45,
    through:"2027-01-31",proof:"3b34543f3b359ebbd5b6a1a0fefd2d7f12cc0784d826708c7c8f295063492560",baseKey:"375461648c531beeb8961463189db39bf221dc5fd6c02cfc137abf79432ba5ef",baseLabel:"AISTI Sauna & Spa (varaus)",
    products:[{id:194,name:"_Sauna- ja uintilippu, päivä",title:"Sauna- ja uintilippu, päivä",duration:150,price:39,label:"Päivän spa-lippu (2 h + pukuhuoneaika)"},
      {id:279,name:"Sauna ja uintilippu, ilta UUSI HINTA",title:"Sauna ja uintilippu, ilta",duration:150,price:49,label:"Illan spa-lippu (2 h + pukuhuoneaika)"}]},
  {id:"fi-solvallan-rantasaunat",name:"Solvallan rantasaunat",operator:"Folkhälsan Solvalla",code:"049",environment:"indoor",address:"Nuuksiontie 82, 02820 Espoo",
    url:"https://saunat.fi/lippu/solvallan-rantasaunat/",slug:"solvallan-rantasaunat",place:161,bookingName:"Solvallan Rantasaunat",bookingAddress:"Nuuksiontie 82, 02820 Espoo",capacity:32,
    through:"2027-02-06",horizon:4,proof:"e434b707ac4ed1d4c09a7954892765116b789c83f9961cf247cc3ce20e464306",
    baseKey:"f776e283cad705636d8c4e73e4328c8fe325d010adba8be52f42c77ca7c7452b",seedKey:"9d17df5d7cdc8d4e821ceaed9d394f2f5a1159a3b3be96d362fd4f31948a4c45",baseLabel:"Yleinen rantasaunavuoro ja avanto",
    noAge:true,products:[{id:185,name:"Sauna- ja uintilippu 1,5h",title:"Sauna- ja uintilippu 1,5h",duration:90,price:11,label:"Yleinen rantasaunavuoro (90 min)"}]},
  {id:"fi-metsakylpyla-lahde-tahko",name:"Metsäkylpylä Lähde",operator:"Panorama Landscape Hotel",code:"297",environment:"outdoor",address:"Tahkomäentie 335, 73310 Nilsiä",
    url:"https://www.panoramahotel.fi/metsakylpyla/",slug:"metsakylpyla-lahde",place:85,bookingName:"Lähde Metsäkylpylä",bookingAddress:"Tahkomäentie 335, 73320 Kuopio",capacity:50,
    through:"2027-03-31",proof:"be9d037e322173f7be52e739ec0238e565c405858486b2d9f7f0ecf7fcec890c",baseKey:"28629d8c5e772f5bebae76a4b54e96353571a664ae5dd47b2f3b0e77fb9921aa",seedKey:"5d927876c2432299dc149010505965a806f66fafc246e27ce7d3eca744e01626",baseLabel:"Metsäkylpylä",
    products:[{id:112,name:"Miesten kylpylälippu (2h)",title:"Miesten kylpylälippu (2h)*",duration:120,price:49,label:"Miesten kylpylälippu (2 h)"},
      {id:113,name:"Naisten kylpylälippu (2h)",title:"Naisten kylpylälippu (2h)",duration:120,price:49,label:"Naisten kylpylälippu (2 h)"}]},
].map(s=>({...s,booking:origin+"/lippu/"+s.slug+"/"}));
export const furuvikSpec={id:"fi-furuvikin-rantasauna-helsinki",name:"Furuvikin rantasauna",operator:"Villa Furuvik",code:"091",environment:"indoor",
  address:"Furuvikintie 5, 00870 Helsinki",point:[60.1596575,25.0602254],previousUrl:"https://saunat.fi/public-sauna-shifts",
  url:origin+"/lippu/villa-furuvik-rantasauna/",booking:origin+"/lippu/villa-furuvik-rantasauna/",slug:"villa-furuvik-rantasauna",place:22,
  bookingName:"Furuvik Rantasauna",bookingAddress:"Furuvikintie 5, 00870 Helsinki",capacity:30,through:"2027-01-31",
  proof:"bc35967d50c206b45ce0b3968455a7b799bf8d10997f25bafe6b42728e24ac2c",seedKey:"8912630a33d806fcf0cc6e0d8735d39e1e28e783bf05c15d7547cb200ae38d06",
  baseLabel:"Yleisen sekasaunan varausaika",noAge:true,products:[
    {id:73,name:"Joulunajan sekasaunat",title:"Joulunajan sekasaunat 2h",duration:120,price:24,label:"Joulunajan sekasauna (2 h)"},
    {id:198,name:"SEKASAUNA JA -UINTILIPPU 2h",title:"SEKASAUNA JA -UINTILIPPU 2h",duration:120,price:18,label:"Sekasauna ja uinti (2 h)"},
    {id:65,name:"VIIKONLOPUN SEKASAUNA- JA UINTILIPPU, 2h",title:"VIIKONLOPUN SEKASAUNA- JA UINTILIPPU, 2h",duration:120,price:22,label:"Viikonlopun sekasauna (2 h)"},
    {id:207,name:"Iltasauna 45min klo20-20.45+pukeutuminen klo20.45-21",title:"Iltasauna 45min klo20-20.45+pukeutuminen klo20.45-21",duration:60,price:[10,15],label:"Iltasauna (45 min + pukuhuoneaika)"},
  ]};
const unknownLabel="Yleiset kylpylävuorot (varattava)",unknownFor=spec=>spec.noAge?"Yleiset saunavuorot (varattava)":unknownLabel;
const dateAdd=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const time=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Helsinki",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const minute=ms=>{const [h,m]=time.format(new Date(ms)).split(":").map(Number);return h*60+m;};
const clock=v=>{if(typeof v!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/u.test(v))throw Error("Invalid spa booking clock");const [h,m]=v.split(":").map(Number);return h*60+m;};
export function saunatDates(spec,source){const today=dateIn(source);if(!checked(source,source.checkedAt)||today<from||today>spec.through)throw Error("Wrong spa inventory date");return Array.from({length:(spec.horizon??3)+1},(_,i)=>dateAdd(today,i)).filter(d=>d<=spec.through);}
function rows(v){if(!v||typeof v!=="object")throw Error("Invalid spa inventory rows");return Object.values(v);}
function bindBooking(spec,html){
  const doc=saunaDocument(html),$=load(html),form=$("ticket-form");
  if(doc.digest!==spec.proof||form.length!==1||form.attr("booking-url")!=="/booking")throw Error("Public spa booking page changed");
  let p;try{p=JSON.parse(form.attr(":initplace")??"null");}catch{throw Error("Malformed public spa product identity");}
  if(p?.id!==spec.place||p.slug!==spec.slug||p.name!==spec.bookingName||p.address!==spec.bookingAddress||
    p.max_capacity!==spec.capacity||p.sells_tickets!==true)throw Error("Wrong public spa booking product");
  // Return only safe identity evidence, never the source HTML or session key.
  return {digest:doc.digest,place:p.id,slug:p.slug,name:p.name,address:p.address,capacity:p.max_capacity};
}
function validProof(spec,p){return p?.digest===spec.proof&&p.place===spec.place&&p.slug===spec.slug&&p.name===spec.bookingName&&p.address===spec.bookingAddress&&p.capacity===spec.capacity;}
const bookNote=spec=>spec.noAge?"Varaus vaaditaan":"Varaus vaaditaan; vähintään 18 v.";
const notes=(spec,product)=>["Varaa ja maksa henkilökohtainen yleisövuoro verkossa ennakkoon. "+(spec.noAge?"":"Ikäraja 18 vuotta. ")+"Ajat ovat viimeksi tarkistettuja vapaita lähtöaikoja, eivät takuu saatavuudesta.",
  spec.place===156?"Kylpylässä saa oleskella 2 tuntia; 30 minuutin pukuhuoneaika sisältyy varaukseen. Varauksen koko kesto ei ole uintiaikaa.":
    spec.place===161?"Erilliset miesten ja naisten rantasaunat. Tarkista vuoron sopivuus ja vapaa paikka varauspalvelusta.":
    spec.place===22?(product?.id===207?"Iltasaunavuoro 45 minuuttia ja 15 minuuttia pukeutumiseen. Veden saatavuutta tai turvallisuutta ei vahvisteta.":"Tämä on sauna- ja uintilipun varausaika, ei erillisen kylmäuintilipun saatavuus. Luonnonveden turvallisuutta ei vahvisteta."):
    (product?.id===112?"Tämä on miesten lippukategoria.":product?.id===113?"Tämä on naisten lippukategoria.":"Tarkista lippukategorian vapaa vuoro varauskalenterista.")];
export function parseSaunatPublicSlots(spec,batches,source,base){
  const dates=saunatDates(spec,source),today=dateIn(source),now=minute(Date.parse(source.checkedAt));
  if(!Array.isArray(batches)||batches.length!==dates.length||batches.some((b,i)=>b.date!==dates[i]||b.data?.date!==dates[i]||b.data.place_id!==spec.place))
    throw Error("Incomplete spa public dates");
  const result=[],byProduct=new Map(spec.products.map(p=>[p.id,p]));
  for(const {date,data} of batches){
    if(typeof data.available!=="boolean"||!Number.isInteger(data.free_slots)||data.free_slots<0)throw Error("Wrong spa calendar status");
    const products=rows(data.ticket_products),slots=rows(data.slots),found=new Map();
    if(products.length>40||slots.length>100)throw Error("Oversized public spa inventory");
    for(const p of products){if(p?.place_id!==spec.place||!Number.isInteger(p.id)||found.has(p.id))throw Error("Wrong spa product identity");found.set(p.id,p);}
    const expectedDate=date.slice(8,10)+"."+date.slice(5,7)+"."+date.slice(0,4),seen=new Set(),available=new Map();
    const baseSection={hours:base.hours,exceptions:base.exceptions,holidays:[]};
    const schedules=base.hours.filter(g=>g.kind==="swim").map(g=>hoursFor(baseSection,g,date,"fi"));
    const windows=schedules.flatMap(a=>a??[]);
    for(const s of slots){
      if(s?.place_id!==spec.place||s.context_date!==expectedDate||!Number.isInteger(s.ticket_timeslot_id)||!Number.isInteger(s.ticket_product_id)||typeof s.available!=="boolean")
        throw Error("Wrong spa slot identity");
      const product=byProduct.get(s.ticket_product_id);
      if(!product)continue;
      const p=found.get(product.id),start=clock(s.start_time),end=clock(s.end_time),key=product.id+":"+start+":"+end;
      if(p?.title!==product.title||p.name!==product.name||p.duration_hours!==product.duration/60||!Number.isFinite(Date.parse(p.is_available))||
        end-start!==product.duration||seen.has(key)||!(Array.isArray(product.price)?product.price:[product.price]).includes(s.price_eur)||s.type!=="available")
        throw Error("Public individual spa ticket changed");
      seen.add(key);
      if(!s.available||date===today&&start<=now)continue;
      if(!data.available||data.free_slots===0||(!windows.length&&schedules.some(x=>Array.isArray(x)))||
        windows.length&&!windows.some(w=>w.start<=start&&w.end>=end))throw Error("Spa ticket conflicts with published closure or opening clock");
      const list=available.get(product.id)??[];
      list.push({start,end,restricted:true,note:bookNote(spec),publicBookable:true});available.set(product.id,list);
    }
    for(const [id,slots] of available){
      const p=byProduct.get(id),week=Array.from({length:7},()=>[]);week[weekdayOf(date)]=slots.sort((a,b)=>a.start-b.start);
      result.push({...hoursEntry(p.label,"swim",week,date,date,{url:spec.booking,checkedAt:source.checkedAt}),facilityOnly:true,bookingSlots:true,notes:notes(spec,p)});
    }
    if(!available.size)result.push({...hoursEntry(unknownFor(spec),"swim",Array(7).fill(null),date,date,{url:spec.booking,checkedAt:source.checkedAt}),facilityOnly:true,notes:[...notes(spec),"Tarkistushetkellä ei löytynyt vapaita vahvistettuja yleisövuoroja."]});
  }
  return result;
}
async function boundedHtml(response,limit){
  const reader=response.body?.getReader(),chunks=[];let total=0;
  if(reader)try{for(let item=await reader.read();!item.done;item=await reader.read()){total+=item.value.byteLength;if(total>limit){await reader.cancel();throw Error("Oversized spa booking page");}chunks.push(item.value);}}finally{reader.releaseLock();}
  return new TextDecoder().decode(Buffer.concat(chunks,total));
}
async function bookingCalendar(spec,fetchImpl,canStartSource,source,project){
  if(!canStartSource())throw Error("Public spa booking page deferred");
  const page=await fetchSourceResponse(spec.booking,{signal:AbortSignal.timeout(8000),headers:{Accept:"text/html"}},fetchImpl);
  if(page.status!==200||page.url!==spec.booking||page.headers.has("refresh")||!/^text\/html\b/iu.test(page.headers.get("content-type")??"")){await page.body?.cancel();throw Error("Unexpected spa booking page");}
  // The public page has an ephemeral browser request key. It is consumed in
  // memory only, never passed to body-monitoring, returned, logged or stored.
  const html=await boundedHtml(page,spec.place===22?750000:500000),proof=bindBooking(spec,html),base=project?.(html),$=load(html),meta=$('meta[name="csrf-token"]');
  const ephemeral=meta.attr("content");
  if(meta.length!==1||typeof ephemeral!=="string"||!/^[A-Za-z0-9]{20,128}$/u.test(ephemeral)||ephemeral.length>128)throw Error("Public spa browser request unavailable");
  const batches=[];
  for(const date of saunatDates(spec,source)){
    if(!canStartSource())throw Error("Public spa inventory deferred");
    try{
      const target=endpoint+"?"+new URLSearchParams({key:ephemeral,place_id:String(spec.place),date});
      const r=await fetchSourceResponse(target,{signal:AbortSignal.timeout(8000),headers:{Accept:"application/json",Referer:spec.booking,"X-Requested-With":"XMLHttpRequest"}},fetchImpl);
      if(r.status!==200||r.url!==target||r.headers.has("refresh")||!/^application\/json\b/iu.test(r.headers.get("content-type")??"")||
        Number(r.headers.get("content-length"))>100000){await r.body?.cancel();throw Error("Public spa inventory response changed");}
      batches.push({date,data:await readSourceResponse(r,"json")});
    }catch{throw Error("Public spa inventory unavailable");} // Never propagate request URL or headers.
  }
  return {proof,batches,...(base&&{base})};
}
export function saunatPublicPool(spec,legacy){
  const labelSet=new Set([unknownFor(spec),...spec.products.map(p=>p.label)]),isSlot=g=>labelSet.has(g.label);
  const scope=rows=>rows.map(e=>({...e,label:spec.baseLabel}));
  const unScope=rows=>rows.map(({label,...e})=>{if(label!==spec.baseLabel)throw Error("Changed spa exception ownership");return e;});
  const bind=(html,source)=>{const base=legacy.parse(html,source,spec.id),$=load(html);
    if(spec.url!==spec.booking&&!$('a[href="'+spec.booking+'"],a[href="'+spec.booking.slice(0,-1)+'"]').toArray().some(a=>$(a).text().trim()&&!$(a).closest("[hidden],[inert],[aria-hidden=true i]").length))
      throw Error("Official public spa booking link changed");
    return base;};
  return {...legacy,...(spec.url===spec.booking?{}:{extraUrl:spec.booking}),
    matches(f,s){return f.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&f.sections.length===1&&f.sections[0]===s&&
      s.id===spec.id&&s.name===spec.name&&s.website===spec.url&&s.address===spec.address&&s.environment===spec.environment&&s.sources?.facts?.url===spec.url&&
      s.reservationOnly===true&&!s.nonPublicAccess&&!s.memberSwimming&&!s.closure&&!f.upcoming&&
      (s.sources.hours.checkedAt&&[spec.baseKey,spec.seedKey].includes(saunaTimetableKey(s))||s.sources.hoursSupplement?.url===spec.booking||legacy.matches(f,s));},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,source,priorPage}){
      if(spec.url===spec.booking)return ["",await bookingCalendar(spec,fetchImpl,canStartSource,source,html=>bind(html,source))];
      const html=await priorPage?.(spec.url)??(canStartSource()?await fetchNordicSource(spec.url,{fetchImpl}):undefined);
      if(!html)throw Error("Spa operator source deferred");bind(html,source);
      return [html,await bookingCalendar(spec,fetchImpl,canStartSource,source)];},
    parse(html,source,key,extra){if(key!==spec.id||source.url!==spec.url||!validProof(spec,extra?.proof))throw Error("Wrong public spa booking evidence");
      const base=spec.url===spec.booking?extra.base:bind(html,source);if(!base)throw Error("Missing current spa programme");return {...base,hours:[...base.hours,...parseSaunatPublicSlots(spec,extra.batches,source,base)],exceptions:scope(base.exceptions),hoursSupplement:{url:spec.booking,checkedAt:source.checkedAt}};},
    ownsPrevious(s,result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(src?.url!==spec.url||!checked(src,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.hours.some(h=>!checked(h.source,now)))return false;
      const old=s.hours.filter(isSlot);
      if(!old.length)return !supp&&([spec.baseKey,spec.seedKey].includes(saunaTimetableKey(s))||legacy.ownsPrevious(s,{hours:result.hours.filter(h=>!isSlot(h)),exceptions:unScope(result.exceptions)},now));
      if(supp?.url!==spec.booking||!checked(supp,now))return false;
      try{if(saunaTimetableKey({hours:s.hours.filter(h=>!isSlot(h)),exceptions:unScope(s.exceptions)})!==spec.baseKey)return false;}catch{return false;}
      return old.every(h=>h.source?.url===spec.booking&&h.facilityOnly===true&&h.validFrom===h.validTo&&(h.label===unknownFor(spec)&&!h.bookingSlots&&h.week.every(v=>v===null)||
        spec.products.some(p=>p.label===h.label&&h.bookingSlots===true&&h.week.every(day=>Array.isArray(day)&&day.every(v=>v.restricted===true&&v.publicBookable===true&&v.note===bookNote(spec)&&v.end-v.start===p.duration)))));},
  };
}

const furuvikHolidays=["2026-12-31","2027-01-01","2027-01-06"];
function furuvikBase(source){
  const day=[{start:540,end:1260,restricted:true,note:"Varaus vaaditaan",publicBookable:true}];
  return {hours:[
    {...hoursEntry(furuvikSpec.baseLabel,"swim",Array(7).fill(day),from,furuvikSpec.through,source),facilityOnly:true,notes:["Sekasauna päivittäin klo 9–21. Varaa yksittäinen lippu etukäteen; tarkista vapaat ajat. Tämä on saunan yleinen varausaika, ei takuu vapaasta paikasta."]},
    {...hoursEntry("Viimeistä sisäänpääsyä ei ole vahvistettu","entry",Array(7).fill(null),from,furuvikSpec.through,source),notes:[]}],
    exceptions:furuvikHolidays.map(from=>({from,to:from,kind:"swim",label:furuvikSpec.baseLabel,unconfirmed:true}))};
}
const furuvikScoped=days=>[...furuvikHolidays,...days.filter(d=>!furuvikHolidays.includes(d))].sort().map(from=>({from,to:from,kind:"swim",label:furuvikSpec.baseLabel,unconfirmed:true}));
export function furuvikPublicPool(){
  const spec=furuvikSpec,labels=new Set([unknownFor(spec),...spec.products.map(p=>p.label)]),isSlot=g=>labels.has(g.label);
  return {id:spec.id,url:spec.url,through:spec.through,reviewedFrom:from,
    matches(f,s){return f.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&f.sections.length===1&&f.sections[0]===s&&
      s.id===spec.id&&s.name===spec.name&&s.website===spec.previousUrl&&s.address===spec.address&&s.environment===spec.environment&&s.sources?.facts?.url===spec.previousUrl&&
      s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.0001)&&s.reservationOnly===true&&!s.nonPublicAccess&&!s.memberSwimming&&!s.closure&&!f.upcoming;},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,source}){return ["",await bookingCalendar(spec,fetchImpl,canStartSource,source)];},
    parse(_html,source,key,extra){if(key!==spec.id||source.url!==spec.url||!validProof(spec,extra?.proof))throw Error("Wrong Furuvik public booking evidence");
      const base=furuvikBase(source),slots=parseSaunatPublicSlots(spec,extra.batches,source,base);
      return {...base,hours:[...base.hours,...slots],exceptions:furuvikScoped(saunatDates(spec,source)),hoursSupplement:{url:spec.booking,checkedAt:source.checkedAt}};},
    applyDetails(_facility,s){if(s.booking?.length===1&&s.booking[0].title==="Varaa vuoro"&&s.booking[0].url===spec.previousUrl)s.booking=[{title:"Varaa vuoro",url:spec.booking}];},
    ownsPrevious(s,_result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(!src||!checked(src,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.hours.some(h=>!checked(h.source,now)))return false;
      if(src.url===spec.previousUrl&&!supp)return saunaTimetableKey(s)===spec.seedKey;
      if(src.url!==spec.url||supp?.url!==spec.booking||!checked(supp,now))return false;
      const base=furuvikBase(src),slots=s.hours.filter(isSlot);
      if(!slots.length||saunaTimetableKey({hours:s.hours.filter(h=>!isSlot(h)),exceptions:base.exceptions})!==saunaTimetableKey(base)||
        JSON.stringify(s.exceptions)!==JSON.stringify(furuvikScoped([...new Set(slots.map(g=>g.validFrom))])))return false;
      return slots.every(h=>h.source?.url===spec.booking&&h.facilityOnly===true&&h.validFrom===h.validTo&&(h.label===unknownFor(spec)&&!h.bookingSlots&&h.week.every(v=>v===null)||
        spec.products.some(p=>p.label===h.label&&h.bookingSlots===true&&h.week.every(day=>Array.isArray(day)&&day.every(v=>v.restricted===true&&v.publicBookable===true&&v.note===bookNote(spec)&&v.end-v.start===p.duration)))));
    },
  };
}

// The operator's own public page names the linked individual public product.
// It recommends advance booking but does not state that walk-ins are excluded;
// retain the catalogue's unknown reservation requirement. A current free ticket
// confirms just that named dated facility visit, not continuous open entry.
export const uunisaariSpec={id:"fi-uunisaaren-sauna-helsinki",name:"Uunisaaren sauna",operator:"Ravintola Uunisaari",code:"091",
  environment:"indoor",address:"Pohjoinen Uunisaari 2, 00140 Helsinki",point:[60.153484,24.953278],
  url:"https://www.uunisaari.fi/sauna/",booking:origin+"/lippu/avanto-sauna-uunisaari/",slug:"avanto-sauna-uunisaari",place:143,
  bookingName:"Avanto Sauna Uunisaari",bookingAddress:"Pohjoinen Uunisaari 2, 00140 Helsinki",capacity:24,
  through:"2027-01-31",mainProof:"7e693d960e46751abd8b1b1a01e842648879fb311f821a62675bbfc77b04f978",
  proof:"54800b33f787ac9b294a117eb6a9c8b4aa35ab2b57c5c280e0b223cc926e4bd1",
  noAge:true,products:[{id:155,name:"Sauna- ja uintilippu, 1h 45min",title:"Sauna- ja uintilippu, 1h 45min",duration:120,price:[18,23],label:"Julkinen sauna- ja uintilippu (1 h 45 min)"}]};
const uunisaariBaseLabel="Julkaistut yleisösaunavuorojen ajat",uunisaariUnknown="Yleisösaunavuoron aika vahvistamatta",
  uunisaariNote="Vahvistettu vapaa julkinen lippu; tarkista varauspalvelu",
  uunisaariEntryLabel="Viimeistä sisäänpääsyä ei ole vahvistettu";
const uunisaariBaseNote=["Yleiset saunavuorot varauspalvelun julkaiseman ohjelman mukaan; tarkista vapaat vuorot. Tilaussauna voi vaikuttaa ohjelmaan. Saapuminen talvella kävelysiltaa pitkin.",
  "Yksittäisten vuorojen kellonajat voivat poiketa ohjelmasta. Ennakkovarauksen pakollisuutta, luonnonveden saatavuutta tai turvallisuutta ei ole vahvistettu."];
const uunisaariTicketNotes=["Tarkistushetkellä julkisen 1 h 45 minuutin sauna- ja uintilipun varausaika on 2 tuntia. Saunavuoro päättyy varttia ennen varausajan päättymistä.",
  "Vapaan lipun tilanne voi muuttua. Muiden lippulajien ja vuorojen saatavuutta, käyntiä ilman varausta tai luonnonveden turvallisuutta ei ole vahvistettu."];
const uunisaariSpecial=["2026-12-31","2027-01-01","2027-01-06"];
function uunisaariBase(source){
  const booking={url:uunisaariSpec.booking,checkedAt:source.checkedAt};
  return {hours:[
    {...hoursEntry(uunisaariBaseLabel,"swim",[null,null,[{start:900,end:1260}],[{start:900,end:1260}],[{start:900,end:1260}],[{start:660,end:1260}],[{start:720,end:1200}]],from,uunisaariSpec.through,booking),facilityOnly:true,notes:uunisaariBaseNote},
    {...hoursEntry(uunisaariEntryLabel,"entry",Array(7).fill(null),from,uunisaariSpec.through,source),notes:[]}
  ],exceptions:uunisaariSpecial.map(from=>({from,to:from,kind:"swim",label:uunisaariBaseLabel,unconfirmed:true}))};
}
const uunisaariScoped=days=>[...new Set([...uunisaariSpecial,...days])].sort().map(from=>({from,to:from,kind:"swim",label:uunisaariBaseLabel,unconfirmed:true}));
function uunisaariMainProof(html,expected){
  const doc=saunaDocument(html),$=load(html);
  if(doc.digest!==expected||!$('a[href="'+uunisaariSpec.booking+'"],a[href="'+uunisaariSpec.booking.slice(0,-1)+'"]').toArray()
    .some(a=>$(a).text().trim()==="Varaa yleinen vuoro"&&!$(a).closest("[hidden],[inert],[aria-hidden=true i]").length))
    throw Error("Uunisaari public sauna source changed");
}
export function uunisaariPublicPool(proofs){
  const spec={...uunisaariSpec,...(proofs&&{mainProof:proofs.main,proof:proofs.booking})};
  const isSlot=g=>g.label===uunisaariUnknown||g.label===spec.products[0].label;
  return {id:spec.id,url:spec.url,extraUrl:spec.booking,through:spec.through,reviewedFrom:from,
    matches(f,s){return f.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&f.sections.length===1&&f.sections[0]===s&&
      s.id===spec.id&&s.name===spec.name&&s.website===spec.url&&s.address===spec.address&&s.environment===spec.environment&&s.sources?.facts?.url===spec.url&&
      s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.point[i])<0.0001)&&s.reservationOnly==null&&
      !s.nonPublicAccess&&!s.memberSwimming&&!s.closure&&!f.upcoming;},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,source,priorPage}){
      if(!canStartSource())throw Error("Uunisaari public source deferred");
      let html=await priorPage?.(spec.url);
      if(!html){
        const page=await fetchSourceResponse(spec.url,{signal:AbortSignal.timeout(8000),headers:{Accept:"text/html"}},fetchImpl);
        if(page.status!==200||page.url!==spec.url||page.headers.has("refresh")||!/^text\/html\b/iu.test(page.headers.get("content-type")??"")){
          await page.body?.cancel();throw Error("Unexpected Uunisaari source");
        }
        html=await boundedHtml(page,750000);
      }
      uunisaariMainProof(html,spec.mainProof);
      return [html,await bookingCalendar(spec,fetchImpl,canStartSource,source)];
    },
    parse(html,source,key,extra){
      uunisaariMainProof(html,spec.mainProof);
      if(key!==spec.id||source.url!==spec.url||!validProof(spec,extra?.proof))throw Error("Wrong Uunisaari public ticket");
      const base=uunisaariBase(source),slots=parseSaunatPublicSlots(spec,extra.batches,source,base).map(row=>{
        if(row.bookingSlots){
          const {bookingSlots: _bookingSlots,...group}=row;
          // Duration includes the full bookable block; label the actual 1h45
          // sauna separately and do not claim mandatory reservation or walk-in.
          return {...group,week:group.week.map(day=>day.map(({start,end})=>({start,end,restricted:true,note:uunisaariNote}))),notes:uunisaariTicketNotes};
        }
        return {...row,label:uunisaariUnknown,notes:[...uunisaariTicketNotes,"Tälle päivälle ei löytynyt vahvistettua vapaata lippua. Tämä ei ole sulkemisilmoitus."]};
      });
      return {...base,hours:[...base.hours,...slots],exceptions:uunisaariScoped(saunatDates(spec,source)),hoursSupplement:{url:spec.booking,checkedAt:source.checkedAt}};
    },
    ownsPrevious(s,_result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(src?.url!==spec.url||s.closure||s.holidays?.length||s.sources?.specialHours||s.reservationOnly!=null)return false;
      if(src.checkedAt===""&&!supp)return s.hours.length===0&&s.exceptions.length===0;
      if(!checked(src,now)||supp?.url!==spec.booking||supp.checkedAt!==src.checkedAt||!checked(supp,now))return false;
      const base=uunisaariBase(src),slots=s.hours.filter(isSlot);
      if(saunaTimetableKey({hours:s.hours.filter(h=>!isSlot(h)),exceptions:base.exceptions})!==saunaTimetableKey(base)||
        JSON.stringify(slots.map(g=>g.validFrom))!==JSON.stringify(saunatDates(spec,src))||
        JSON.stringify(s.exceptions)!==JSON.stringify(uunisaariScoped(saunatDates(spec,src))))return false;
      return slots.every(h=>h.source?.url===spec.booking&&h.source.checkedAt===src.checkedAt&&h.facilityOnly===true&&h.validFrom===h.validTo&&!h.bookingSlots&&
        (h.label===uunisaariUnknown&&h.week.every(d=>d===null)&&JSON.stringify(h.notes)===JSON.stringify([...uunisaariTicketNotes,"Tälle päivälle ei löytynyt vahvistettua vapaata lippua. Tämä ei ole sulkemisilmoitus."])||
          h.label===spec.products[0].label&&JSON.stringify(h.notes)===JSON.stringify(uunisaariTicketNotes)&&
          h.week.every((d,i)=>Array.isArray(d)&&(i===weekdayOf(h.validFrom)?d.length>0&&d.every((v,j)=>v.end-v.start===120&&v.restricted===true&&v.note===uunisaariNote&&Object.keys(v).length===4&&
            (!j||d[j-1].end<=v.start)):d.length===0))));
    },
  };
}
