import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {exactLillestromInventory139} from "./norwegian-lillestrom-inventory139.mjs";
import {correctedDalenDestination} from "./norwegian-reviewed-location.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";

const municipality="https://www.lillestrom.kommune.no/";
const municipalPool=municipality+"kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/";
export const lillestromSources=Object.freeze({
  d:"https://www.fetsk.no/folkebad/",
  dm:municipalPool+"dalen-svommehall/",
  m:municipalPool+"folkebadet-pa-frogner---melvold-svommehall/",
  school:municipality+"skole-og-utdanning/ferie-og-fridager-i-skolen/skoleruta-for-lillestromskolen/",
  s:"https://www.tritonlillestrom.no/folkebad",
  sm:municipalPool+"skjetten-folkebad/",
});
const src=lillestromSources;
const records={
  d:{id:"no-dalen-svommehall",name:"Dalen svømmehall",operator:"Dalen svømmehall",address:"Kinnveien 56, 1903 Gan",
    point:[59.8765615,11.2199557],through:"2026-12-20",support:"dm",pool:{name:"Hovedbasseng",kind:"lap",length:25,temperature:[29,30]}},
  m:{id:"no-melvold-svommehall",name:"Melvold svømmehall",operator:"Lillestrøm kommune",address:"Trondheimsveien 376, 2016 Frogner",
    point:[60.026014,11.104634],through:"2027-01-31",support:"school"},
  s:{id:"no-skjetten-svommehall",name:"Skjetten svømmehall",operator:"Skjetten svømmehall",address:"Skjettenveien 78, 2013 Skjetten",
    point:[59.960186,10.99466],through:"2027-01-05",support:"sm",pool:{name:"Hovedbasseng",kind:"lap",length:25,temperatureApproximate:28}},
};
const from="2026-12-11";
const oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const clean=x=>String(x??"").replace(/\s+/gu," ").trim().normalize("NFC");
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const fail=issue=>new Error("Lillestrøm folkebad: "+issue);
const selectors="main,article,aside,footer,section,h1,h2,h3,h4,h5,li,p,tr,td,th,details,[role],[hidden],[aria-hidden],[inert],img,iframe,object,embed";
const shape=["id","role","style","hidden","aria-hidden","inert","open","src","srcset","data-src","alt","title"];
export function lillestromEvidence(html) {
  const $=load(String(html??""));
  const head=$("head");
  if($("base").length||$("meta[http-equiv]").toArray().some(n=>/^(?:refresh|content-security-policy)$/iu.test(clean(n.attribs["http-equiv"])))) {
    throw fail("unsafe redirect or base changed");
  }
  const styles=$("style,link[rel~=stylesheet i]").toArray().map(n=>[
    n.name,n.parent.name,(n.attribs.href??"").replace(
      /^(https:\/\/design\.lillestrom\.kommune\.no\/assets\/fleetwood\.min\.css)\?[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/iu,"$1"),
    n.attribs.media??"",clean($(n).text()),
  ]);
  $("script,style,noscript,svg,template,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(n.attribs.style)).remove();
  const body=$("body");
  const elements=body.find(selectors).toArray().map(n=>[
    n.name,clean($(n).contents().filter((_,c)=>c.type==="text").text()),...shape.map(key=>n.attribs[key]??null),
  ]);
  // Official links embedded in the body include the municipal hand-off
  // to the current operator and the structured schedule source.
  const links=body.find("a[href]").toArray().map(n=>[n.attribs.href,clean($(n).text())]);
  return hash([head.find('link[rel="canonical" i]').attr("href"),clean(head.find("title").text()),styles,clean(body.text()),elements,links]);
}
const reviewed={d:"f1a59d2b135e03d868d07cf6c083e186587e72d55fc184cf06bb723bdf7d472f",dm:"612f37c21ef3ad70b183b82c9d3da72ebb8a42fe3ab07921e961bf1657ec8dd1",m:"f02fef0faf6536b40a9664095623dfbd9e85b2bf723c5f35bab7a60423667933",school:"59ab8e869d638eda53076ff74e45eaaa501aef5faf27fa873df3071afb3f1a3e",s:"72b9ac850f67015787e814c7085aab4bccc6cf20f474a82b9c9d673822d063d0",sm:"745461fb1f3c15bceba9abe9615f5c93dc510bbd464c3ec97337378c747d598b"};
// The two family swim venues share a page. Dalen resumes on Sunday 10
// January, one day after Østersund. Check the municipal delegation as well.
const dalenRecheck = {
  d:"601dc3220a6da12c683981f42d7b60d3afb7c73fafa1e409fbb2d2b34c646008",
  dm:"e04d8c59ca8e162f742540f284422875e0c17d5543439c40e400205b72468b19",
};
const dalenWinter = (key,stamp) => key === "d" && Date.parse(stamp) >= Date.parse("2026-12-30T14:11:00Z");
const melvoldRecheck={
  m:"2536f2a083a08444ec5f8c560933b6b815f3bd69ccd567a2d68e9b94a2be58b8",
  school:"20a234d245f054fe647d257846c65a161bd51d26d7a1f47c637ba82a6a601e01",
};
const melvoldWinter=(key,stamp)=>key==="m"&&Date.parse(stamp)>=Date.parse("2026-12-31");
function inspected(key,body,proof) {
  if(lillestromEvidence(body)!==proof[key]) throw fail("reviewed visible page changed: "+key);
}
function exactDelegation(key,body,operator) {
  const $=load(body);
  const links=$("main a[href]").toArray().filter(node=>node.attribs.href===operator);
  if(!links.length) throw fail("municipal delegation detached: "+key);
}
export function lillestromVenue(market,facility,section) {
  if(market!=="no")return undefined;
  const found=Object.entries(records).find(([,x])=>x.id===facility.id);
  if(!found)return undefined;
  const [key,r]=found;
  const temperature = section.pools[0]?.temperatureSource;
  const reviewedDalen = key === "d" && temperature?.url === src.d && Number.isFinite(Date.parse(temperature.checkedAt)) &&
    same(section.pools,[{...r.pool, temperatureSource:temperature}]);
  const reviewedMelvold = key === "m" && same(section.pools, [{name:"Svømmebasseng",kind:"lap",length:25}]);
  if(facility.sections.length!==1||section.id!==r.id||section.name!==r.name||facility.name!==r.name||
    facility.operator!==r.operator||facility.municipality!=="Lillestrøm"||facility.municipalityCode!=="3205"||
    section.website!==src[key]||(!(section.address===r.address&&same(section.location,r.point))&&
      !(key==="d"&&correctedDalenDestination(facility,section,r.address)))||section.environment!=="indoor"||
    facility.hotel||facility.upcoming||section.poolCount!==undefined||section.reservationOnly||section.memberSwimming||
    section.statusRequired||section.outdoorStatusRequired||section.closure||section.holidays.length||
    !(section.pools.length===0||reviewedDalen||reviewedMelvold||exactLillestromInventory139(key,section)||r.pool&&same(section.pools,[r.pool]))) return undefined;
  return key;
}
function slot(start,end,restricted=false) {return {start,end,...(restricted&&{restricted:true})};}
const points=(...values)=>Object.assign(Array(7).fill(null),Object.fromEntries(values));
const labels={
  d:"Familiebad",
  m:"Folkebad",
  s:"Morgensvømming for voksne",
  friday:"Voksensvømming – over 18 år",
};
export function lillestromProgramme(key,checkedAt) {
  const source={url:src[key],checkedAt};
  const hours=[],exceptions=[];
  const winter = dalenWinter(key,checkedAt);
  const base={source,validFrom:winter ? "2026-12-30" : from,validTo:winter ? "2027-01-31" : records[key].through};
  const programme=(label,kind,week,validTo=base.validTo,notes=[])=>({
    ...base,label,kind,week,validTo,notes,...(kind==="swim"&&{facilityOnly:true}),
  });
  const holiday=(from,to,label,intervals)=>exceptions.push({from,to,label,kind:"swim",intervals});
  if(key==="d") {
    hours.push(programme(labels.d,"swim",points([6,[slot(705,990)]])));
    hours.push(programme("Ytterdøra stenger kl. 16.00","entry",points([6,[slot(705,960)]])));
    if (winter) for (const {kind,label} of hours) {
      exceptions.push({kind,label,from:"2026-12-30",to:"2027-01-09",intervals:[]});
    }
  } else if(key==="m") {
    hours.push(programme(labels.m,"swim",points([0,[slot(1080,1230)]],[4,[slot(1080,1230)]])));
    hours.push(programme("Siste innslipp er ikke oppgitt","entry",points(),base.validTo,
      ["Billettsalget stenger kl. 20.00. Det er ikke oppgitt som siste innslipp."]));
    holiday("2026-12-21","2027-01-01",labels.m,[]);
  } else if(key==="s") {
    const morning=[slot(390,435,true)];
    hours.push(programme(labels.s,"swim",points([1,morning],[3,morning])));
    hours.push(programme(labels.friday,"swim",points([4,[slot(840,945,true)]]),"2026-12-18"));
    hours.push(programme("Siste innslipp er ikke oppgitt","entry",points()));
    // These are gaps in the named morning programme, not an all-venue closure.
    holiday("2026-12-25","2027-01-04",labels.s,[]);
    holiday("2026-12-24","2026-12-24",labels.s,morning);
    holiday("2027-01-05","2027-01-05",labels.s,morning);
  }
  return {hours,exceptions,source,supplement:{url:src[records[key].support],checkedAt}};
}
const notes={
  d:[
    "25 m basseng (dybde 0,9–2,0 m, 29–30 °C ifølge Fet Svømmeklubb), separate dame- og herregarderober og felles badstue. Flyte- og badeleker kan brukes gratis.",
    "Badehette er påbudt. Barn under 10 år eller som ikke kan svømme skal ha med en voksen/svømmedyktig person i vannet.",
    "Familiebad søndag: Inngang fram til ytterdøra stenger kl. 16.00; basseng og badstue stenger kl. 16.30, hallen kl. 16.45. Normalt inntil 60 minutter, avhengig av tid og badevaktens vurdering.",
    "Voksen 30 kr, barn/honnør 20 kr og familie på inntil fem 70 kr ifølge operatøren. Foresatte som bare passer på fra kanten, betaler ikke.",
  ],
  m:[
    "Folkebadet drives av Kjerres Venner i kommunens svømmehall. Barneaktiviteter prioriteres kl. 18.00–19.00, trimsvømming og voksne kl. 19.30–20.30.",
    "Billetter 50 kr; barn sammen med voksne betaler halv pris. Salget stenger kl. 20.00; siste innslipp er ikke oppgitt.",
    "Badstua er tilgjengelig for kvinner og menn annenhver gang; operatøren oppgir ingen datert fordeling.",
  ],
  s:[
    "25 m basseng (dybde 1–2 m, ca. 28 °C), separate dame- og herregarderober og badstue. Bassengheisen på Tritons felles side er oppgitt for Volla, ikke Skjetten.",
    "Badehette er påbudt. Barn under 12 år eller som ikke kan svømme, må ha med en voksen i vannet når de kan delta.",
    "Morgensvømming for voksne: 60 kr for enkeltbillett, betales ved ankomst. Fredagens oppgitte tilbud er gratis for voksne over 18 år. Alle skal opp av vannet minst 15 minutter før hallen låses.",
    "Morgensvømming er bekreftet på julaften og starter igjen 5. januar. Fredagstilbudet har siste oppgitte økt 18. desember; neste fredag er ikke bekreftet.",
  ],
};
const photo="https://www.lillestrom.kommune.no/globalassets/mediaflow/skjetten-svommehall.webp";
const isLater=(stamp,source)=>Number.isFinite(Date.parse(stamp))&&!(Date.parse(source?.checkedAt??"")>=Date.parse(stamp));
function applyFacts(r,key,section,source,supplement) {
  if(r.pool&&section.pools.length===0&&isLater(source.checkedAt,section.sources.facts)) {
    section.pools=[r.pool];
    section.sources={...section.sources,facts:source};
  }
  if(section.amenities.sauna?.available==null&&isLater(source.checkedAt,section.amenities.sauna?.source)) {
    section.amenities={...section.amenities,sauna:{available:true,source:key==="s"?supplement:source}};
  }
  if(!isLater(source.checkedAt,section.sources.visit))return;
  const existing=section.visit?.notes??[];
  const links=new Map((section.visit?.links??[]).map(link=>[link.url,link]));
  const additions=key==="m"?[["Lillestrøm kommune: gjeldende skolerute",src.school]]:
    [["Lillestrøm kommune: folkebad",supplement.url]];
  if(key==="s") additions.push(["Skjetten: kommunens bilde av svømmehallen",photo]);
  for(const [title,url] of additions) if(!links.has(url)) links.set(url,{title,url});
  const merged=[...new Set([...existing,...notes[key]])];
  if(merged.length!==existing.length||links.size!==(section.visit?.links?.length??0)) {
    section.visit={...section.visit,notes:merged,links:[...links.values()]};
    section.sources={...section.sources,visit:source};
  }
}
function exactPrior(key,section,checkedAt) {
  const prior=section.sources.hours;
  if(!isLater(checkedAt,prior))return false;
  if(!section.hours.length&&same(prior,{url:src[key],checkedAt:""})&&!section.sources.hoursSupplement) {
    return section.exceptions.length===0;
  }
  if(!Number.isFinite(Date.parse(prior.checkedAt)))return false;
  const previous=lillestromProgramme(key,prior.checkedAt);
  return same(prior,previous.source)&&same(section.hours,previous.hours)&&same(section.exceptions,previous.exceptions)&&
    same(section.sources.hoursSupplement,previous.supplement);
}
export function lillestromInEdition(key,checkedAt) {
  if(!Number.isFinite(Date.parse(checkedAt)))return false;
  const day=oslo.format(new Date(checkedAt));
  return day>=from && day<=(dalenWinter(key,checkedAt) ? "2027-01-31" : records[key].through);
}
export async function collectLillestrom(key,section,checkedAt,fetchImpl) {
  if(!lillestromInEdition(key,checkedAt)||!exactPrior(key,section,checkedAt))return false;
  const support=records[key].support;
  for(const part of [key,support]) {
    const expected=src[part];
    const page=await fetchNordicSource(expected,{fetchImpl:async(url,options)=>{
      if(url!==expected)throw fail("unexpected official redirect");
      const response=await fetchImpl(url,options);
      if(response.headers?.has("refresh")) {
        await response.body?.cancel();
        throw fail("HTTP refresh instead of schedule");
      }
      return response;
    }});
    inspected(part,page,dalenWinter(key,checkedAt)?dalenRecheck:melvoldWinter(key,checkedAt)?melvoldRecheck:reviewed);
    if(part==="dm"||part==="sm")exactDelegation(part,page,src[key]);
  }
  const result=lillestromProgramme(key,checkedAt);
  section.hours=result.hours;
  section.exceptions=result.exceptions;
  section.sources={...section.sources,hours:result.source,hoursSupplement:result.supplement};
  if (!dalenWinter(key,checkedAt)) applyFacts(records[key],key,section,result.source,result.supplement);
  return true;
}
