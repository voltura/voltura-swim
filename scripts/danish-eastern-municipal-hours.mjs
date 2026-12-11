import { createHash } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const drag = "https://www.dragoer.dk/hollaenderhallen/dragoer-svoemmehal";
const kal = "https://www.kalundborg.dk/service-and-selvbetjening/kultur-and-fritid/kalundborg-svoemmhal";
const district = "https://svomning.dk/haller/";
export const easternMunicipalPages = {
  d:drag+"/svoemmehallens-aabningstider", p:drag+"/bassiner", a:drag+"/praktisk-information",
  r:"https://www.dragoer.dk/hollaenderhallen/priser", k:kal,
};
const edition = {
  d:"826e0cb19196d9832e2191c32f06d05133c7176e3ace6368fbd3bc064e42b616", p:"76806b8f1f7333f0e022b3d5a32a1d1381f6496d9a010c36f7a19667d73a136a", a:"3702c6aeade4af9ae7189794e3498cff74999690804157b422a650642997d024", r:"85295522af2ebb4163438401c1ca0cf6d93811f27049ded23eda364bd8054ea4", k:"308d8a8a34a2b8e97e7225fae6ca84aba81d5872a58f7db813a9a404a2060e6d",
};
const dates={first:"2026-12-11",last:"2026-12-31",kalLast:"2027-01-03"};
const localDay=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const clean=s=>s.replace(/\s+/gu," ").trim();
const fail=s=>{ throw Error("Dragør / Kalundborg: "+s); };
export function easternMunicipalFingerprint(url,html) {
  const $=load(html);
  if ($("head link[rel~=canonical i]").length!==1 || $("head link[rel~=canonical i]").attr("href")!==url ||
      $("head base, head meta[http-equiv=refresh i]").length || (url===kal ? $("h1").length!==1 || clean($("h1").text())!=="Kalundborg Svømmehal" : $("main").length!==1)) fail("unexpected official page");
  const styles=$("style").toArray().map(n=>clean($(n).text()));
  $("script,style,template").remove();
  const body=$("body");
  const structure=body.find("*").toArray().map(n=>[n.name,...["class","role","style","aria-hidden","href","src","srcset","data-src","alt"].map(k=>n.attribs[k]??""),Object.hasOwn(n.attribs,"hidden")]);
  return createHash("sha256").update(JSON.stringify([clean(body.text()),structure,styles])).digest("hex");
}
async function proof(key,fetchImpl) {
  const url=easternMunicipalPages[key];
  const r=await fetchSourceResponse(url,{signal:AbortSignal.timeout(9000),headers:{accept:"text/html"}},(dest,options)=>{
    if(dest.href!==url) fail("official page redirected");
    return fetchImpl(dest.href,options);
  });
  if(r.status!==200||r.url!==url||!/^text\/html(?:;|$)/iu.test(r.headers.get("content-type")??"")) {
    await r.body?.cancel();
    fail("official page unavailable");
  }
  if(easternMunicipalFingerprint(url,await readSourceResponse(r,"text"))!==edition[key]) fail("official page edition changed: "+key);
}
const dr={key:"d",id:"dk-dragoer-svoemmehal",name:"Dragør Svømmehal",municipality:"Dragør",code:"155",address:"Halvejen 3, 2791 Dragør",
  location:[55.594498,12.640015],website:drag, lane:59, seedStamp:"2026-12-07T23:31:42.982Z"};
const ka={key:"k",id:"dk-kalundborg-svoemmehal",name:"Kalundborg Svømmehal",municipality:"Kalundborg",code:"326",address:"J Hagemann-Petersens Alle 11, 4400 Kalundborg",
  location:[55.6812865,11.0819006],website:kal, lane:67, seedStamp:""};
const scope={public:"Offentlig svømning", warm:"Varmtvandsbassin – prioriteret adgang", entry:"Sidste indgang",
  pass:"Morgensvømning – kort påkrævet", limited:"Særlige svømmetider", hol:"Juleferie – offentlig svømning"};
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const empty=()=>Array.from({length:7},()=>[]);
const unknown=()=>Array(7).fill(null);
const m=n=>"2026-12-"+n,j=n=>"2027-01-"+n;
function timetable(v,source) {
  const groups=[];
  const exceptions=[];
  function group(kind,label,week,validFrom,validTo,notes=[]) {
    groups.push({kind,label,week,validFrom,validTo,source,notes,...(kind==="swim"&&{facilityOnly:true})});
  }
  function rule(kind,label,from,to,intervals) {
    exceptions.push({kind,label,from,to,intervals});
  }
  if(v===dr) {
    const start=[420,480,420,480,420,480,480],end=[900,1260,900,1260,900,840,840];
    group("swim",scope.public,start.map((s,i)=>[span(s,end[i]-30)]),dates.first,dates.last,
      ["Bassinerne forlades 30 minutter før hallens lukketid; ingen garanti om en bestemt fri bane."]);
    group("entry",scope.entry,start.map((s,i)=>[span(s,end[i]-60)]),dates.first,dates.last,
      ["Billetsalg og indgang slutter én time før hallens lukketid."]);
    const warm=[[span(420,480),span(750,870)],[span(480,540),span(870,1230)],[span(420,480),span(720,870)],
      [span(480,600),span(840,1230)],[span(420,600)],[span(480,810)],[span(480,810)]];
    group("swim",scope.warm,warm.map(day=>day.map(x=>span(x.start,x.end,"Forbeholdt babyer, ældre og handicappede; øvrige efter livredderens anvisning.",true))),
      dates.first,dates.last,["Varmtvandsbassinet har et separat program; de viste tider er ikke ubegrænset offentlig adgang."]);
    for(const [a,b] of [[m(24),m(26)],[m(31),j("01")]]) exceptions.push({from:a,to:b,intervals:[]});
  } else {
    const p=(a,b)=>span(a,b);
    const quiet=span(1200,1275,"Stillesvømning fra 16 år, uden leg.",true);
    const special=span(600,705,"Pensionister, gravide og én forælder med barn til og med 3 år.",true);
    const pass=span(390,495,"Kræver klippe-, halvårs- eller årskort; billetsalget er lukket.",true);
    const regular=[[ ],[p(810,945)],[p(1110,1275)],[p(810,945),p(1110,1275)],[],[p(600,1005)],[p(600,1005)]];
    const limited=[[special],[quiet],[],[special],[],[],[]];
    const restrictedPass=empty().map((_,i)=>i<5?[pass]:[]);
    group("swim",scope.public,regular,dates.first,m(20));
    group("swim",scope.limited,limited,dates.first,m(20));
    group("swim",scope.pass,restrictedPass,dates.first,dates.kalLast);
    group("entry","Sidste indgang ikke bekræftet",unknown(),dates.first,dates.kalLast,
      ["Billetsalg er ikke den seneste adgang for alle. I juleprogrammet er billetsalget normalt 09.00–14.15.", "Bassinopkald er 15 minutter før almindelig lukketid."]);
    group("swim",scope.hol,unknown(),m(21),dates.kalLast);
    const open=[m(21),m(22),m(28),m(29),m(30),j("02"),j("03")];
    const mornings=new Set([m(21),m(22),m(28),m(30)]);
    for(const day of open) {
      rule("swim",scope.hol,day,day,[span(540,885)]);
      rule("swim",scope.pass,day,day,mornings.has(day)?[pass]:[]);
    }
    for(const [a,b] of [[m(23),m(27)],[m(31),j("01")]]) exceptions.push({from:a,to:b,intervals:[]});
  }
  return {hours:groups,exceptions};
}
const pools = (v,base,source) => v===dr?[
  {...base,temperature:[27,27],temperatureSource:source},
  {name:"Øvebassin",kind:"teaching",length:9.6,temperature:[29,29],temperatureSource:source},
  {name:"Varmtvandsbassin",kind:"leisure",length:8,temperature:[33.5,33.5],temperatureSource:source},
]:[
  {...base,temperature:[27,27],temperatureSource:source},
  {name:"Springbassin",kind:"diving",temperature:[27,27],temperatureSource:source},
  {name:"Børnebassin",kind:"leisure",temperature:[31,31],temperatureSource:source},
];
function identity(v,f,s) {
  const p=s.pools[0];
  const federation=district+"haller_info.php?id="+v.lane+"&tilf=111";
  if(f.id!==v.id||f.name!==v.name||f.operator!==""||f.directory!==district||f.municipality!==v.municipality||
    f.municipalityCode!==v.code||f.hotel||f.upcoming||f.sections.length!==1||f.sections[0]!==s||s.id!==v.id||s.name!==v.name||
    s.address!==v.address||!equal(s.location,v.location)||s.environment!=="indoor"||s.website!==v.website||s.reservationOnly||
    s.memberSwimming||s.statusRequired||s.outdoorStatusRequired||s.closure||s.holidays.length||s.notices.length||
    s.sources.specialHours||s.sources.hoursSupplement||s.pools.some(p=>p.restricted||p.swimLength!==undefined||(p.quantity??1)!==1)||
    p?.name!=="25 m bassin"||p?.length!==25||p?.kind!=="lap"||p.lanes!==6||p.lanesSource?.url!==federation||s.sources.facts?.url!==federation) return false;
  const previous=s.sources.poolMeasurements;
  const official=easternMunicipalPages[v===dr?"p":"k"];
  return (s.pools.length===1 && previous?.url===federation) ||
    (previous?.url===official && equal(s.pools,pools(v,p,previous)));
}
function owned(v,s,source) {
  const old=s.sources.hours;
  if (!s.hours.length&&!s.exceptions.length) return old?.url===source.url&&old.checkedAt===v.seedStamp;
  const expected=timetable(v,old);
  return old?.url===source.url&&Number.isFinite(Date.parse(old.checkedAt))&&Date.parse(old.checkedAt)<=Date.parse(source.checkedAt)&&
    equal(expected.hours,s.hours)&&equal(expected.exceptions,s.exceptions);
}
function addFacts(v,s,when,proved) {
  const isDr=v===dr;
  const measurement=easternMunicipalPages[isDr?"p":"k"];
  const before=s.sources.poolMeasurements;
  if(proved.place&&s.pools.length===1&&s.pools[0].temperature===undefined&&s.pools[0].temperatureApproximate===undefined&&
      s.pools[0].temperatureMinimum===undefined&&Date.parse(before.checkedAt)<Date.parse(when)) {
    const proof={url:measurement,checkedAt:when};
    s.pools=pools(v,s.pools[0],proof);
    s.sources.poolMeasurements=proof;
  }
  const offer=isDr?[
    ["accessible",easternMunicipalPages.a,proved.access],["sauna",easternMunicipalPages.a,proved.access],
  ]:[["sauna",kal,true]];
  for(const [key,url,verified] of offer) {
    if(verified&&s.amenities[key]?.available==null&&!s.amenities[key]?.source) s.amenities[key]={available:true,source:{url,checkedAt:when}};
  }
  if ((isDr?proved.place&&proved.access:true)&&!s.sources.visit) {
    const notes=isDr?[
      "25 m-bassinet har seks fysiske baner og typisk tre baner med banetov; livredderne afgrænser områderne. Der er 1 og 3 m vipper i hovedbassinet.",
      "Varmtvandsbassinet er et stilleområde, prioriteret til babyer, ældre og handicappede. Andre kan bade efter livredderens anvisning.",
      "Niveaufri dør med åbner, separat familie-/handicapomklædning og udlån af rollator, kørestol og handicaplift. Din egen hjælper skal betjene liften; kommunen angiver ikke hvilket bassin den betjener. Ingen liggende afvaskning; nødvendig hjælper har fri entré.",
      "Fra 8 år kan børn komme uden voksen. 25 m-bassinet kræver, at man kan svømme mindst 50 m sikkert. Babyer skal bruge badeble og lækagesikre blebadebukser.",
    ]:[
      "25 m-bassinet har seks fysiske baner; det er ikke en garanti om ledige baner. Springbassinet har to 1 m vipper samt 3 og 5 m vipper. Børnebassinet har lille rutsjebane.",
      "Sauna og pusleområde i både dame- og herreomklædningen. Børn under 10 skal være ledsaget af en badende voksen over 16 år. Blebørn skal bruge badeble eller blebadebukser.",
      "En ledsager betaler ikke, hvis ledsageren ikke skal i vandet. Løfteudstyr og tilrettelagt adgang til bestemte bassiner er ikke bekræftet.",
      "Morgensvømning kræver klippe-, halvårs- eller årskort; ingen enkeltbilletter på stedet. Hent kortet inden for billetsalgets åbningstid.",
    ];
    const links=isDr?[
      {title:"Bassiner og kommunens billeder",url:measurement},
      {title:"Tilgængelighed, omklædning og oversigtskort",url:easternMunicipalPages.a},
      {title:"Kommunens foto af varmtvandsbassinet",url:"https://www.dragoer.dk/media/bvnfi21u/dragoer-svoemmehal_vv_01.png?rmode=max&width=500&height=310"},
    ]:[
      {title:"Kommunens oplysninger om ledsagerordningen",url:kal+"#ledsagerordning"},
      {title:"Kommunens galleri: bassiner og familieleg",url:"https://www.oplevkalundborg.dk/kultur/kulturelle-moedesteder/kalundborg-svoemmehal"},
      {title:"Oplev Kalundborgs foto af familieleg i svømmehallen",url:"https://cdn.kalundborg.dk/kalundborgkommune/Media/638803114168115999/404A5062.jpg?crop=2%2c445%2c5470%2c3081&width=640"},
    ];
    s.visit={...s.visit,notes:[...s.visit.notes,...notes],links:[...s.visit.links,...links.filter(x=>!s.visit.links.some(y=>y.url===x.url))]};
    s.sources.visit={url:isDr?easternMunicipalPages.a:kal,checkedAt:when};
  }
  if(proved.prices&&!s.admission?.length&&localDay.format(new Date(when))<=dates.last) s.admission=[{
    title:"Offentlig svømning – priser 2026",scope:"Dagsbillet; priser for 2027 er ikke bekræftet",url:isDr?easternMunicipalPages.r:kal,checkedAt:when,
    prices:isDr?["Voksen 16–66 år 50 DKK.","Barn 3–15 år og pensionist 30 DKK. 0–2 år gratis. Familie 2 voksne og 2 børn 105 DKK."]:
      ["Voksen fra 16 år 55 DKK.","Barn 0–15 år og pensionist med dokumentation 30 DKK."],
    terms:isDr?["Priser gælder svømmehallen, ikke Dragør Søbad."]:["Enkeltbillet gælder ikke morgensvømning. Billetsalg er ikke en bekræftet sidste indgang."],
  }];
}
export const easternMunicipalPools=[dr,ka].map(v=>({id:v.id,url:easternMunicipalPages[v.key],async collect({facility,section,source,fetchImpl}) {
  const stamp=Date.parse(source.checkedAt);
  const day=Number.isFinite(stamp)?localDay.format(stamp):"";
  if(!identity(v,facility,section)||source.url!==easternMunicipalPages[v.key]||day<dates.first||day>(v===dr?dates.last:dates.kalLast)||
      !owned(v,section,source)) fail("venue identity or independently proven programme");
  await proof(v.key,fetchImpl);
  if(v===dr) {
    await proof("p",fetchImpl); // This page also establishes the warm-pool audience.
    const [access,prices]=await Promise.allSettled(["a","r"].map(key=>proof(key,fetchImpl)));
    addFacts(v,section,source.checkedAt,{place:true,access:access.status==="fulfilled",prices:prices.status==="fulfilled"});
  } else addFacts(v,section,source.checkedAt,{place:true,access:true,prices:true});
  return timetable(v,source);
}}));
