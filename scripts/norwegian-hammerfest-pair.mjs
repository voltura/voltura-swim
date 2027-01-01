import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const index = "https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/";
const oldBreida = "https://hammerfest.kommune.no/ung/fritidstilbud/liste-a-a/svommehaller/breidablikk-svommebasseng/";
export const hammerfestSources = {
  index,
  b:index + "breidablikk-svommebasseng/",
  i:index + "isbjornhallen-svommebasseng/",
};
const src = hammerfestSources;
const records = {
  b:{id:"no-breidablikk-svommebasseng",name:"Breidablikk svømmebasseng",
    h1:"Breidablikk - svømmebasseng",address:"Breidablikk, Rypefjord",point:null,website:oldBreida,
    pools:[{name:"Svømmebasseng",length:12.5,temperature:[27,27],
      temperatureSource:{url:oldBreida,checkedAt:"2026-12-07T16:32:42.294Z"},kind:"leisure"}]},
  i:{id:"no-isbjornhallen",name:"Isbjørnhallen",h1:"Isbjørnhallen - svømmebasseng",
    address:"Meridiangata 8, 9601 Hammerfest",point:[70.6711484196312,23.666257964386737],
    website:src.i,pools:[{name:"Stor-bassenget",length:25,kind:"lap"},
      {name:"Mellom-bassenget",length:10,kind:"teaching"},{name:"Lillebassenget",kind:"leisure"}]},
};
const profile = new Map(Object.entries(records).map(([k,v])=>[v.id,k]));
const from = "2026-12-11", until = "2026-12-18";
const newFrom = "2026-12-31", newUntil = "2027-01-31";
const local = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
export function hammerfestInEdition(checkedAt) {
  const stamp=Date.parse(checkedAt), day=Number.isFinite(stamp)?local.format(new Date(stamp)):"";
  return from<=day&&day<=until||newFrom<=day&&day<=newUntil;
}
const tidy = t => t.replace(/\s+/gu," ").trim();
const hash = text => createHash("sha256").update(text).digest("hex");
const fail = why => { throw Error("Hammerfest reviewed pool evidence: " + why); };
// Only Isbjørnhallen's separately verified nominal temperature may augment
// the pinned pool inventory. A different source, value or basin still fails
// the original exact municipal-hours identity guard.
function exactHammerfestPools(key,pools,expected) {
  if(same(pools,expected)) return true;
  if(key!=="i"||pools.length!==expected.length) return false;
  const proof=pools[0]?.temperatureSource,stamp=Date.parse(proof?.checkedAt);
  return proof?.url==="https://www.medley.no/dokumenter/innbydelser/2026/April/20260425HammerfestSLKIsbjOrnsvOmI.pdf" &&
    Number.isFinite(stamp)&&stamp>=Date.parse("2027-01-01T13:29:03.787Z") &&
    same(pools,[{...expected[0],temperatureApproximate:27,temperatureSource:{url:proof.url,checkedAt:proof.checkedAt}},...expected.slice(1)]);
}
export function hammerfestVenue(market,facility,section) {
  const key=profile.get(facility.id), v=records[key];
  if (!v || market!=="no" || facility.sections.length!==1 || facility.sections[0]!==section ||
      facility.name!==v.name || section.name!==v.name || section.id!==v.id ||
      facility.municipality!=="Hammerfest - Hámmerfeasta" || facility.municipalityCode!=="5603" ||
      facility.operator!=="Hammerfest kommune" || facility.directory!==index || facility.hotel || facility.upcoming ||
      section.website!==v.website || section.address!==v.address || !same(section.location??null,v.point) ||
      section.environment!=="indoor" || section.reservationOnly || section.memberSwimming ||
      section.statusRequired || section.outdoorStatusRequired || section.poolCount!==undefined ||
      !exactHammerfestPools(key,section.pools,v.pools)) return undefined;
  return key;
}

const blocks="article,aside,blockquote,caption,dd,div,dl,dt,figcaption,figure,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul,[role=alert]";
const media="img,picture source,iframe,embed,object,video";
export function hammerfestVisibleEvidence(html,key) {
  const $=load(html);
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")??"")).remove();
  $("br").replaceWith(" ");
  const expected=key==="index"?"Svømmehaller":records[key]?.h1;
  if($("main h1").length!==1 || tidy($("main h1").text())!==expected) fail("municipal source identity");
  const owner=e=>!$(e).closest("nav,footer").length || $(e).closest("[role=alert]").length>0;
  const direct=e=>tidy($(e).contents().filter((_,n)=>n.type==="text" ||
    n.type==="tag" && !$(n).is(blocks) && !$(n).find(blocks).length).text());
  const text=$("body").add($("body").find(blocks)).toArray().filter(owner).map(direct).filter(Boolean);
  const pictures=$("body").find(media).toArray().filter(owner).map(e=>
    [e.name,...["src","srcset","data-src","data-srcset","poster","data","alt"].map(k=>tidy(e.attribs[k]??""))]);
  const links=key==="index"?Object.entries(records).map(([id,v])=>{
    const a=$("main a[href]").filter((_,e)=>tidy($(e).text())===v.h1);
    if(a.length!==1 || new URL(a.attr("href"),index).href!==src[id]) fail("official venue index changed");
    return src[id];
  }):[];
  return JSON.stringify([text,pictures,links]);
}
const reviewed={index:"1ca28c37c8de8c534450cb3a591360722a0c8f01625cf3ff5aac29b68c224d6d",b:"ae27819534224fd89ac1697bc2bf8a340aae04baf537debbadeecf280e147e75",i:"83dd5c803190812ce85bdfaaadbc946f29cd6e74cb87cbd07f05ec7872d9aa92"};
const currentReviewed={index:reviewed.index,b:"b73df91e67b5f77e89e141d56c6597c9084ce6a31d96090e234c97f91e490cb7",i:"4ba5a3c2c758a01296169a3e7f816e5a7ca0c9b914c71e9a74fe4ec593b405a2"};
function isCurrent(checkedAt) { return local.format(new Date(checkedAt))>=newFrom; }
function verify(html,key,checkedAt) {
  const proofs=isCurrent(checkedAt)?currentReviewed:reviewed;
  if(typeof html!=="string"||hash(hammerfestVisibleEvidence(html,key))!==proofs[key]) fail("visible municipal edition changed: "+key);
}
export async function fetchHammerfestPage(key,fetchImpl) {
  const url=src[key];
  const r=await fetchSourceResponse(url,{signal:AbortSignal.timeout(12000),headers:{accept:"text/html"}},
    (destination,options)=>{
      if(destination.href!==url) fail("new municipal redirect");
      return fetchImpl(url,options);
    });
  if(r.status!==200||!/^text\/html(?:;|$)/iu.test(r.headers.get("content-type")??"")) {
    await r.body?.cancel();
    fail("municipal page unavailable");
  }
  return readSourceResponse(r,"text");
}

const slot=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const regular=(start,end)=>[slot(start,end)];
const breidaOld=[regular(1020,1260),[],regular(1020,1260),[],[],[],[]];
const breidaOldEntry=[regular(1020,1200),[],regular(1020,1200),[],[],[],[]];
const isbjornOld=[[],regular(1020,1260),[],regular(1020,1260),regular(1020,1260),[],regular(840,1080)];
const isbjornOldEntry=[[],regular(1020,1200),[],regular(1020,1200),regular(1020,1200),[],regular(840,1020)];
const childEntry=slot(1020,1140,"Siste innslipp for barn kl. 19.00");
const adultEntry=slot(1140,1200,"Kun voksne kan slippes inn etter kl. 19.00. Siste innslipp voksne kl. 20.00.",true);
const eveningEntry=[childEntry,adultEntry];
const mixedWater=[
  slot(1020,1185,"Barn må være ute av bassenget kl. 19.45."),
  slot(1185,1260,"Kun voksne etter kl. 19.45; opp av vannet kl. 21.00.",true),
];
const senior=slot(960,1020,"Pensjonistbad, siste innslipp ikke oppgitt.",true);
function legacy(key,source) {
  const base={source,notes:[],validFrom:"2026-12-07",validTo:"2026-12-13"};
  return [
    {kind:"swim",label:"Folkebad",week:key==="b"?breidaOld:isbjornOld,...base},
    {kind:"entry",label:"Inngang til folkebadet",week:key==="b"?breidaOldEntry:isbjornOldEntry,...base,entryBeforeSwim:true},
  ];
}
const notes={
  b:["Mandag og onsdag: siste innslipp for barn kl. 19.00 og voksne kl. 20.00. Separate oppstigningstider er ikke oppgitt."],
  i:["Tirsdag, torsdag og fredag er siste innslipp kl. 19.00 for barn og kl. 20.00 for voksne. Barn må opp kl. 19.45, voksne kl. 21.00.",
    "Onsdag morgen er kun for voksne med siste innslipp kl. 07.45. Fredag kl. 16–17 er pensjonistbad med ukjent siste innslipp. Søndag er siste innslipp kl. 17.00 for alle."],
};
function closure(from,to,kind) { return {kind,from,to,intervals:[]}; }
function unknown(from,to,kind) { return {kind,from,to,unconfirmed:true}; }
function holidayExceptions(key) {
  if(key==="b") return ["swim","entry"].map(kind=>closure("2026-12-22","2027-01-03",kind));
  // The municipal reopening sentence prints "mandag 5. januar", but
  // 5 January 2027 is Tuesday. Neither date is a verified reopening.
  // Keep the 28–30 Dec pool hours; the holiday gate is not identified.
  return ["swim","entry"].flatMap(kind=>[
    closure("2026-12-23","2026-12-27",kind),
    kind==="swim"?{kind,from:"2026-12-28",to:"2026-12-30",intervals:[slot(1020,1260,"Romjulen; siste innslipp er ikke oppgitt.")]}:
      unknown("2026-12-28","2026-12-30",kind),
    closure("2026-12-31","2027-01-03",kind),
    unknown("2027-01-04","2027-01-05",kind),
  ]);
}
function programme(key,checkedAt) {
  const source={url:src[key],checkedAt};
  const current=isCurrent(checkedAt);
  const base={source,validFrom:current?newFrom:from,validTo:current?newUntil:until};
  const water=key==="b"?breidaOld:[
    [],mixedWater,[slot(390,480,"Morgenbad, kun voksne.",true)],mixedWater,[senior,...mixedWater],[],
    [slot(840,1080,"Folkebad; tidspunkt for oppstigning er ikke oppgitt.")],
  ];
  const gates=key==="b"?[eveningEntry,[],eveningEntry,[],[],[],[]]:[
    [],eveningEntry,[slot(390,465,"Kun voksne; siste innslipp kl. 07.45.",true)],
    eveningEntry,eveningEntry,[],[slot(840,1020,"Barn og voksne: siste innslipp kl. 17.00.")],
  ];
  return {
    source,supplement:{url:index,checkedAt},
    exceptions:current?holidayExceptions(key):[],
    hours:[
      {kind:"swim",label:"Folkebad og særskilte badeøkter",facilityOnly:true,week:water,...base,
       notes:[...notes[key],...(current&&key==="i"?["Kommunens nyttårstekst oppgir mandag 5. januar, men dato og ukedag samsvarer ikke. Åpningstid 4.–5. januar er derfor ubekreftet."]:[])]},
      {kind:"entry",label:"Innslipp etter aldersgruppe",week:gates,...base,notes:[]},
    ],
  };
}
function owns(section,key,checkedAt) {
  const previous=section.sources.hours, stamp=Date.parse(previous?.checkedAt);
  if(section.closure || section.holidays.length || !Number.isFinite(stamp) || stamp>=Date.parse(checkedAt)) return false;
  const first={url:records[key].website,checkedAt:"2026-12-07T16:32:42.294Z"};
  if(same(previous,first)&&section.sources.hoursSupplement===undefined&&!section.exceptions.length&&same(section.hours,legacy(key,first))) return true;
  const ours=programme(key,previous.checkedAt);
  return same(previous,ours.source)&&same(section.sources.hoursSupplement,ours.supplement)&&same(section.hours,ours.hours)&&same(section.exceptions,ours.exceptions);
}
const visit={
  b:["Basseng 12,5 × 10 m og 27 °C, samt badstue. Kommunen oppgir at Breidablikk ikke har eget barnebasseng.",
    "Mandag og onsdag er siste innslipp kl. 19.00 for barn og kl. 20.00 for voksne; separate oppstigningstider er ikke oppgitt."],
  i:["Tre bassenger: storbassenget 25 × 12,5 m og 1–4 m dypt; mellombassenget 10 m langt og 1 m dypt; babybassenget 20 cm dypt. Badstue. Antall åpne baner er ikke bekreftet.",
    ...notes.i],
};
const common=[
  "Gratis ordinært folkebad er en kommunal prøveordning i tre år fra sommeren 2025. Ordningen omfatter ikke privat leie.",
  "Barn som bader uten voksen må være minst 12 år og svømmedyktige. Kommunen krever godkjent badetøy.",
];
export function applyHammerfest(key,pages,section,checkedAt) {
  const stamp=Date.parse(checkedAt);
  if(!hammerfestInEdition(checkedAt)||!owns(section,key,checkedAt)) return false;
  verify(pages.index,"index",checkedAt);
  verify(pages.venue,key,checkedAt);
  const next=programme(key,checkedAt), oldVisit=section.sources.visit, old=section.visit??{notes:[],links:[]};
  section.hours=next.hours;
  section.exceptions=next.exceptions;
  section.sources={...section.sources,hours:next.source,hoursSupplement:next.supplement};
  if(section.amenities.sauna?.available==null && !section.amenities.sauna?.source) {
    section.amenities={...section.amenities,sauna:{available:true,source:next.source}};
  }
  if(!oldVisit||Date.parse(oldVisit.checkedAt)<stamp) {
    const links=new Map(old.links.map(link=>[link.url,link]));
    for(const [title,url] of [["Kommunens badetider, regler og priser",src[key]],["Hammerfest: gratis folkebad og øvrige kommunale basseng",index]]) {
      if(!links.has(url)) links.set(url,{title,url});
    }
    const listed=[...new Set([...old.notes,...common,...visit[key]])];
    if(listed.length!==old.notes.length||links.size!==old.links.length) {
      section.visit={...old,notes:listed,links:[...links.values()]};
      section.sources.visit=next.source;
    }
  }
  return true;
}
