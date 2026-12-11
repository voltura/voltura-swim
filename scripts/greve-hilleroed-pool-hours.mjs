import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { bornholmEdition as visiblePageEdition } from "./bornholm-pool-hours.mjs";

const gSite="https://gsh.dk/", hSite="https://hillerodsvommehal.dk/", directory="https://svomning.dk/haller/";
const g={
  id:"dk-greve-svoemmehal",name:"Greve Svømmehal",municipality:"Greve",code:"253",site:gSite,
  address:"Jørgen Bachs Plads 1, 2670 Greve",coordinates:[55.5808675,12.292124], baseRef:47,
  hours:[gSite+"gaester/aabningstider","Åbningstider i Greve Svømmehal ","0009e78542e31de6950ea45cfbe4ade89443738a140c796bf38a96e9cdf9f1f7"],
  facts:[gSite+"gaester/aktiviteter","Aktiviteter ","013a6c85b39cc238e64db26893593bb68e3fcb72ce64895b6ddf12a951549a5d"],
  access:[gSite+"gaester/adgangsforhold-for-handicappede","Adgangsforhold for handicappede ","a461db743a97d0c7167f42082f1abf2f144bbf42c3cc0a41ecbf052b8e0ba883"],
  prices:[gSite+"gaester/priser","Priser ","9e44662560cac8ec2ed994fbae6f820b3e43cbf32503e2ea264fce861eb208e7"],
};
// Stable operator originals. The home page randomly rotates responsive views,
// including whether it references the slide photo at all.
const grevePhotoWitnesses=[
  ["Officielt billede: motionsbassinet","media/pqnds0en/bassiner4.jpg","c062cfb62dcb49b2087f44915f45e09780bd935a1b4a24a7f07aaf92328e7a4b"],
  ["Officielt billede: rutsjebanen","media/pwwjbchj/rutsjebane.jpg","ce06097bb066dff6392fee5d9e9d36d683440e2ce57c2938607a881612bb06a0"],
  ["Officielt billede: tårne og vipper","media/1vlmez5x/vipper4.jpg","567c1e354df6b3fb5fc8af6bfad2085e3fbd9edcb0c4adb85cf1f61d68834aaa"],
].map(([title,path,digest])=>({title,url:gSite+path,digest}));
const h={
  id:"dk-hilleroed-svoemmehal",name:"Hillerød Svømmehal",municipality:"Hillerød",code:"219",site:hSite,
  address:"Milnersvej 37B, 3400 Hillerød",coordinates:[55.9209308,12.3013401],baseRef:54,
  hours:[hSite+"abningstider/","Åbningstider - Hillerød Svømmehal","dba86a5f6b2a1ec557b932db5cbe0b00b39e8da8b8d640d82223c49fa900e280"],
  facts:[hSite+"om-svommehallen/","Om svømmehallen - Hillerød Svømmehal","88ea6892c5f4b2be37e835a91156142eff30c5f026c398f51cf886cc8e056159"],
  classes:[hSite+"undervisning/","Aquafitness & Børnesvømning - Hillerød Svømmehal","7870b525c9f9504ddcdba8463405e7048b0df09410597f37ebb31ee3bd10e851"],
  prices:[hSite+"priser/","Priser - Hillerød Svømmehal","e170c386e5cc0536e55cd95ff33dc81cc5c2b102d6ef318a2bd08d63b896da98"],
};
const zone=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const from="2026-12-11", recheckBy="2027-01-17";
const factStamp="2026-12-11T11:36:00.000Z";
const span=(start,end,scope)=>({start,end,...(scope?{restricted:true,note:scope}:{})});
const blocks=(pairs,scope)=>pairs.map(([s,e])=>span(s,e,scope));
const empty=()=>Array.from({length:7},()=>[]);
const unknown=()=>Array(7).fill(null);
const period=(validFrom,validTo)=>({validFrom,validTo});
const programme=(kind,label,source,bounds,week,notes=[],extra={})=>({
  kind,label,source,...bounds,week,notes,...(kind==="swim"&&!extra.poolLength?{facilityOnly:true}:{}),...extra,
});
const override=(day,kind,label,intervals)=>({from:day,to:day,kind,label,intervals});
const pattern=(fn)=>Array.from({length:7},(_,i)=>fn(i,i<5));

function greve(source) {
  const ordinary=period(from,recheckBy);
  const publicLabel="Offentlig svømning", passLabel="Tidlig svømning – kun med klippe- eller periodekort";
  const earlyHoliday="Tidlig julesvømning – før billetsalget", gate="Sidste indgang";
  const passed="Kun gæster med gyldigt klippe- eller periodekort før det almindelige billetsalg.";
  const holidayNotice="Billetsalget åbner kl. 08.00. Adgang før dette er ikke bekræftet for enkeltbilletter.";
  const days=Array.from({length:14},(_,i)=>new Date(Date.UTC(2026,11,21+i)).toISOString().slice(0,10));
  const closed=new Set(["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"]);
  const early=new Set(["2026-12-21","2026-12-22","2026-12-23","2026-12-28","2026-12-29","2026-12-30"]);
  const exceptions=days.flatMap(day=>closed.has(day)?[{from:day,to:day,intervals:[]}]:[
    override(day,"swim",publicLabel,[span(480,870)]),override(day,"entry",gate,[span(480,840)]),
    override(day,"swim",passLabel,[]),override(day,"swim",earlyHoliday,early.has(day)?[span(420,480,holidayNotice)]:[]),
  ]);
  // The school-holiday table runs Dec 19 through Jan 4, while the
  // current detailed programme only covers Dec 21 through Jan 3. Generic
  // holiday clocks do not establish water-out or admission on the omitted days.
  exceptions.push({from:"2026-12-19",to:"2026-12-20",unconfirmed:true},
    {from:"2027-01-04",to:"2027-01-04",unconfirmed:true});
  exceptions.push(override("2027-01-16","swim",publicLabel,[span(480,690)]),
    override("2027-01-16","entry",gate,[span(480,660)]));
  return {hours:[
    programme("swim",publicLabel,source,ordinary,pattern((i,w)=>[span(w?510:480,i<4?1200:i===4?1080:870)])),
    programme("swim",passLabel,source,ordinary,pattern((_,w)=>w?[span(390,510,passed)]:[]),[passed]),
    programme("entry",gate,source,ordinary,pattern((i,w)=>[span(w?510:480,i<4?1170:i===4?1050:840)]),[
      "Den anførte sluttid for svømning er opkald fra bassinerne. Indgang og billetsalg lukker 30 minutter før og bygningen skal forlades 30 minutter efter.",
      "I juleferien er sidste indgang kl. 14.00, opkald kl. 14.30 og bygningen skal forlades kl. 15.00.",
      "Den 16. januar er sidste indgang kl. 11.00, opkald kl. 11.30 og udgang senest kl. 12.00.",
    ]),
    programme("swim",earlyHoliday,source,period("2026-12-21","2027-01-03"),empty(),[holidayNotice]),
  ],exceptions};
}

function hilleroed(source) {
  const reopening=period("2026-12-07","2027-01-04"), ordinary=period("2027-01-05",recheckBy);
  const all="Offentlig svømning – for alle", adults="Voksensvømning fra 16 år", pension="Pensionistsvømning";
  const after="Genåbning – offentlig svømning", afterAdults="Genåbning – morgensvømning for voksne";
  const adult="For voksne fra 16 år og pensionister.", elderly="Kun for førtids- eller folkepensionister; ikke efterløn.";
  const lanes50="50 m-konfiguration – voksne fra 16 år og pensionister";
  const waterNote="Onsdag aften samt før svømmehallens lukning lørdag og søndag sluttes svømning 15 minutter før. Der er ikke samme regel for de øvrige tider.";
  const exceptions=[{from:"2026-12-07",to:"2027-01-01",intervals:[]}];
  const reopen=[
    ["2027-01-02",[[600,1020]],[[360,600]]],
    ["2027-01-03",[[600,960]],[]],
    ["2027-01-04",[[600,1020]],[[330,525]]],
  ];
  for (const [day,a,b] of reopen) exceptions.push(override(day,"swim",after,blocks(a)),override(day,"swim",afterAdults,blocks(b,adult)));
  return {hours:[
    programme("swim",after,source,reopening,unknown()),
    programme("swim",afterAdults,source,reopening,unknown(),[adult]),
    programme("entry","Genåbning – sidste indgang ikke bekræftet",source,reopening,unknown(),[
      "Særskilt opkald fra vandet og sidste indgang er ikke angivet i genåbningsprogrammet. Ingen 50 m-tider er bekræftet for disse datoer.",
    ]),
    programme("swim",all,source,ordinary,[[[840,1080]],[],[[840,1080]],[[720,960]],[[840,1080]],[[600,1005]],[[600,945]]].map(x=>blocks(x))),
    programme("swim",adults,source,ordinary,[
      [[330,525],[780,840]],[[330,525],[780,900]],[[330,840],[1080,1305]],[[330,525]],
      [[330,525],[780,840],[1080,1140]],[[360,600]],[],
    ].map(x=>blocks(x,adult)),[adult]),
    programme("swim",pension,source,ordinary,[[],blocks([[540,645]],elderly),[],[],[],[],[]],[elderly]),
    programme("swim",lanes50,source,ordinary,[
      [[330,510]],[[330,405]],[[330,525],[1080,1305]],[[330,480]],[[330,480],[1080,1140]],[[360,600]],[],
    ].map(x=>blocks(x,adult)),["Konfiguration efter den almindelige plan. Det er ikke en garanti for en ledig bane."],
    {poolLength:50}),
    programme("entry","Sidste indgang – tider for alle",source,ordinary,[
      [[840,1020]],[],[[840,1020]],[[720,900]],[[840,1020]],[[600,960]],[[600,900]],
    ].map(x=>blocks(x)),[waterNote,"Svømmehallen oplyser indgangsluk 60 minutter før de anførte tider."]),
  ],exceptions};
}
const schedule=(venue,source)=>venue===g?greve(source):hilleroed(source);
const dsource=v=>directory+"haller_info.php?id="+v.baseRef+"&tilf=111";
const gShape=[["25 m bassin","lap",25],["21 m bassin","lap",21],["Undervisningsbassin","teaching",10],
  ["Børnebassin","leisure",undefined],["Babybassin","leisure",undefined]];
const hShape=[["50 m bassin (opdeles)","lap",50]];
const physical=p=>p.map(x=>[x.name,x.kind,x.length]);
function venueOK(v,f,s) {
  if(f?.id!==v.id||f.name!==v.name||f.municipality!==v.municipality||f.municipalityCode!==v.code||f.operator!==""||
    f.directory!==directory||f.upcoming||f.hotel||f.sections?.length!==1||f.sections[0]!==s||
    s.id!==v.id||s.name!==v.name||s.website!==v.site||s.address!==v.address||!same(s.location,v.coordinates)||
    s.environment!=="indoor"||s.spaSource||s.reservationOnly||s.memberSwimming||s.statusRequired||s.outdoorStatusRequired||
    s.closure||s.holidays?.length!==0||s.notices?.length!==0||s.sources.hoursSupplement||s.sources.specialHours||
    s.pools.some(p=>p.restricted||p.swimLength!==undefined||(p.quantity??1)!==1))return false;
  const shape=physical(s.pools);
  return v===g?s.pools[0]?.lanes===8&&s.pools[0]?.lanesSource?.url===dsource(v)&&
    (same(shape,gShape.slice(0,1))||same(shape,gShape)):
    (shape.length===0||same(shape,hShape))&& !s.pools.some(p=>p.lanes!==undefined);
}
function currentOK(v,s,source) {
  const old=s.sources.hours;
  if (old?.checkedAt==="" && old.url===v.site && !s.hours.length&&!s.exceptions.length) return true;
  if(old?.url!==v.hours[0]||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
  const previous=schedule(v,old);
  return same(s.hours,previous.hours)&&same(s.exceptions,previous.exceptions);
}
async function check(v,[url,title,digest],fetchImpl) {
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(9000)},(u,o)=>{
    if (u.href!==url) throw Error("Greve / Hillerød source redirected");
    return fetchImpl(u.href,o);
  });
  if(r.status!==200||r.url!==url||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Greve / Hillerød source is not exact official HTML");
  }
  const doc=visiblePageEdition(await readSourceResponse(r,"text"));
  // The old Hillerød WordPress self-canonical names HTTP; never fetch or follow it.
  const canonical=v===h?url.replace(/^https:/u,"http:"):url;
  if(doc.malformed||doc.title!==title||doc.canonical!==canonical||doc.digest!==digest) {
    throw Error("Greve / Hillerød reviewed page edition or competing notice changed");
  }
}
function mergeFacts(v,section,source,witness) {
  if (Date.parse(source.checkedAt)<Date.parse(factStamp))return;
  const checkedAt=factStamp, claim=url=>({url,checkedAt});
  const isGreve=v===g, place=claim(v.facts[0]);
  const prior=Date.parse(section.sources.poolMeasurements?.checkedAt);
  if(witness.facts&&!(prior>=Date.parse(checkedAt))&&section.pools.length===(isGreve?1:0)){
    if (isGreve){
      const lap=section.pools[0],temps=[26.8,29,31,33,33];
      if(lap.temperature===undefined&&lap.temperatureApproximate===undefined&&lap.temperatureMinimum===undefined&&
        !lap.temperatureSource&&!lap.temperatureMinimumSource){
        section.pools=gShape.map(([name,kind,length],i)=>i===0?{...lap,temperatureApproximate:temps[i],temperatureSource:place}:
          {name,kind,...(length===undefined?{}:{length}),temperatureApproximate:temps[i],temperatureSource:place});
        section.sources.poolMeasurements=place;
      }
    }else{
      section.pools=hShape.map(([name,kind,length])=>({name,kind,length}));
      section.sources.poolMeasurements=place;
    }
  }
  const set=(key,src)=>{
    if(section.amenities[key]?.available==null&&!section.amenities[key]?.source)section.amenities[key]={available:true,source:src};
  };
  if(witness.facts){
    if(isGreve)for(const key of ["divingTower","classes","babysim"])set(key,place);
    else set("sauna",place);
  }
  if(isGreve){set("gym",source);set("sauna",source);}
  if(witness.access)set("accessible",claim(v.access[0]));
  if(witness.classes)set("classes",claim(v.classes[0]));
  if(witness.facts&&!section.sources.visit&&section.visit?.notes?.length===0){
    const notes=isGreve?[
      "Springbassinet måler 25 × 21 m og bruges på tværs (21 m), når tårne og vipper er åbne. Bassin- og banereservationer påvirker mulighederne for motionssvømning.",
      "Separat børnebassin og babybassin, mindre rutsjebane i undervisningsbassinet. Babybassin har særlig adgang til genoptræning på hverdage uden for skoleferierne.",
    ]:[
      "Bassinets samlede længde er 50 m. Det opdeles i lege-, svømme- og springområder i den offentlige åbningstid. Se den særskilte 50 m-plan.",
      "Tre vipper og tre rutsjebaner, herunder en 53 m rutsjebane. Sauna i begge omklædningsrum.",
      "Varmtvandstræning på Lokesvej er ikke en facilitet på denne adresse.",
    ];
    const links=[...section.visit.links,{title:"Bassiner og faciliteter",url:v.facts[0]}];
    if(witness.access){
      notes.push("Niveaufri adgang til bassinområderne bortset fra babybassinet. Der er ikke adgang til bassinerne via handicaplift. Separat omklædning, kørestol og rollator kan stilles til rådighed.");
      links.push({title:"Tilgængelighed og omklædning",url:v.access[0]});
    }
    section.visit={notes,links};
    section.sources.visit=place;
  }
  if(witness.prices&&!section.admission?.length)section.admission=[{
    title:"Offentlig svømning",scope:isGreve?"2026-priser":"Enkeltbillet",
    ...claim(v.prices[0]), prices:isGreve?
      ["Voksen fra 16 år 78 DKK; 68 DKK i weekender og ferier.","Barn 39 DKK; 34 DKK i weekender og ferier."]:
      ["Voksen fra 16 år 45 DKK; barn og pensionist 30 DKK."],
    terms:isGreve?["100 DKK i depositum ved de angivne periodekort og klippekort til motionscentret, ikke ved almindelig enkeltbillet til svømmehallen."]:[],
  }];
}

async function checkGrevePhoto({title,url,digest},fetchImpl){
  const r=await fetchSourceResponse(url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(9000)},(u,o)=>{
    if(u.href!==url)throw Error("Greve photo redirected");
    return fetchImpl(u.href,o);
  });
  if(r.status!==200||r.url!==url||r.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="image/jpeg"){
    await r.body?.cancel();
    throw Error("Greve photo unavailable");
  }
  if(createHash("sha256").update(await readSourceResponse(r,"bytes")).digest("hex")!==digest){
    throw Error("Greve photo bytes changed");
  }
  return {title,url};
}
function appendGrevePhotos(section,results){
  const visit=section.visit??{notes:[],links:[]}, links=[...visit.links];
  for(const item of results){
    if(item.status==="fulfilled"&&!links.some(link=>link.url===item.value.url)) links.push(item.value);
  }
  // These are links to the source assets, not a rewrite of the independently
  // checked visit proof, original cover/gallery, or existing link metadata.
  if(links.length!==visit.links.length)section.visit={...visit,links};
}

export const greveHilleroedPools=[g,h].map(v=>({id:v.id,url:v.hours[0],async collect({facility,section,source,fetchImpl}){
  const stamp=Date.parse(source.checkedAt),day=Number.isFinite(stamp)?zone.format(stamp):"";
  if(!venueOK(v,facility,section)||source.url!==v.hours[0]||day<from||day>recheckBy)throw Error("Greve / Hillerød venue identity or source edition changed");
  if(!currentOK(v,section,source))throw Error("Greve / Hillerød independently reviewed programme or closure");
  await check(v,v.hours,fetchImpl);
  const requests=Object.entries(v).filter(([key])=>["facts","access","prices","classes"].includes(key));
  const [results,photos]=await Promise.all([
    Promise.allSettled(requests.map(([,spec])=>check(v,spec,fetchImpl))),
    Promise.allSettled(v===g?grevePhotoWitnesses.filter(spec=>!section.visit?.links.some(link=>link.url===spec.url))
      .map(spec=>checkGrevePhoto(spec,fetchImpl)):[]),
  ]);
  mergeFacts(v,section,source,Object.fromEntries(requests.map(([key],i)=>[key,results[i].status==="fulfilled"])));
  if(photos.length)appendGrevePhotos(section,photos);
  return schedule(v,source);
}}));
