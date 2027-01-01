import { createHash } from "node:crypto";
import { norwegianCoolPoolReviews,recordNorwegianCoolPoolAbsence } from "./norwegian-cool-pool-inventory.mjs";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const origin="https://ovre-eiker.kommune.no";
const root=origin+"/tjenester/barnehage-og-skole/skole/skolene-i-ovre-eiker/";
export const ovreEikerSources={
  venue:origin+"/tjenester/kultur-og-fritid/idrett-og-aktivitet/svommehaller/",
  hs:root+"hokksund-barneskole/",
  vs:root+"vestfossen-barneskole/",
  hp:origin+"/_f/p1/i05677790-32c7-49a0-83b5-0450ece3ff3d/skolerute-26-27-hbs.pdf",
  vp:origin+"/_f/p1/id4f6f052-863c-4655-97c3-d074ae91b1bd/skolerute-vestfossen-bs-26-27.pdf",
  companion:origin+"/tjenester/helse-og-velferd/funksjonsnedsettelse/ledsagerbevis/",
};
const src=ovreEikerSources;
const records={
  h:{id:"no-hokksund-svommehall",name:"Nye Hokksund svømmehall",address:"Loesmoen, Hokksund",location:undefined,school:"Hokksund barneskole",price:"Priser Nye Hokksund Svømmehall"},
  v:{id:"no-vestfossen-folkebad",name:"Vestfossen folkebad",address:"Skolegata, 3320 Vestfossen",location:[59.7300669,9.8691067],school:"Vestfossen barneskole",price:"Priser Vestfossen folkebad"},
};
const sentinel={url:src.venue,checkedAt:""};
const minDay="2026-12-11";
const legacyThrough="2027-01-10",currentFrom="2026-12-31";
export const ovreEikerThrough="2027-01-31";
const osloDay=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const poolExpected=(id,facts,before)=>id==="h"?[
  {...before,temperature:[27,27],temperatureSource:facts},
  {name:"Opplæringsbasseng",kind:"teaching",temperature:[32,32],temperatureSource:facts},
]:[{name:"Folkebadbasseng",kind:"leisure",length:16.5,temperature:[28,28],temperatureSource:facts}];
export function ovreEikerVenue(market,facility,section) {
  const id=Object.keys(records).find(k=>records[k].id===facility.id);
  if(!id) return undefined;
  const expected=records[id],pool=section.pools[0],hours=section.sources.hours;
  if(market!=="no" || facility.sections.length!==1||section.id!==expected.id||section.name!==expected.name||facility.name!==expected.name||
      facility.operator!=="Øvre Eiker kommune"||facility.municipalityCode!=="3314"||section.address!==expected.address||
      section.website!==src.venue||!isDeepStrictEqual(section.location,expected.location)||section.environment!=="indoor"||
      facility.hotel||facility.upcoming||section.reservationOnly||section.memberSwimming||section.statusRequired||section.outdoorStatusRequired||
      section.poolCount!==undefined||(!hours.checkedAt&&(!isDeepStrictEqual(hours,sentinel)||section.sources.hoursSupplement!==undefined))) return undefined;
  if(id==="h"&&(!pool||pool.name!=="Konkurransebasseng"||pool.length!==25||pool.swimLength!==undefined||
      pool.kind!=="lap"||pool.lanes!==6||pool.lanesSource?.url!==src.venue||pool.restricted||
      (pool.quantity!==undefined&&pool.quantity!==1))) return undefined;
  if(section.pools.length!==(id==="h"?1:0)) {
    const source=section.sources.facts;
    if(source?.url!==src.venue||!Number.isFinite(Date.parse(source.checkedAt))||
        !isDeepStrictEqual(section.pools,poolExpected(id,source,pool))) return undefined;
  }
  return id;
}

const hash=value=>createHash("sha256").update(value).digest("hex");
const clean=value=>value.replace(/\s+/gu," ").trim();
const blocks="article,aside,blockquote,caption,dd,div,dl,dt,figcaption,figure,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul,[role=alert]";
const media="img,picture source,iframe,embed,object,video";
const head="h1,h2,h3,h4,h5,h6";
function stripHidden($) {
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
}
function fingerprint($) {
  const owned=x=>!$(x).closest("nav,footer").length||$(x).closest("[role=alert]").length>0;
  const direct=node=>clean($(node).contents().filter((_,x)=>x.type==="text"||
    (x.type==="tag"&&!$(x).is(blocks)&&!$(x).find(blocks).length)).text());
  const text=$("body").add($("body").find(blocks)).toArray().filter(owned).map(direct).filter(Boolean);
  const pictures=$("body").find(media).toArray().filter(owned)
    .map(node=>[node.name,...["src","srcset","data-src","data-srcset","poster","data","alt","aria-label"].map(k=>clean(node.attribs[k]??""))]);
  return [text,pictures];
}
const specific={h:/\bhokksund(?:\s+(?:svømmehall\p{L}*|basseng\p{L}*))?/iu,v:/\bvestfossen(?:\s+folkebad\p{L}*)?/iu};
const separated=node=>node?.type==="text"?node.data:(node?.children??[]).map(separated).join(" ");
const municipalScope=/\b(?:begge|samtlige|(?:de|dei)\s+to|alle\s+(?:(?:de|dei|to)\s+)?(?:svømmehall\p{L}*|symjehall\p{L}*|badeanlegg\p{L}*|folkebad\p{L}*|bad\p{L}*|basseng\p{L}*|anlegg\p{L}*|hall\p{L}*)|(?:kommunens|våre)\s+(?:svømmehall\p{L}*|symjehall\p{L}*|badeanlegg\p{L}*|folkebad\p{L}*|bad\p{L}*)|svømmehallene|symjehallane|badeanleggene|folkebadene|badene|bada)\b/iu;
export function ovreEikerEvidence(html,id,kind) {
  const $=load(html??"");
  const current=records[id],other=records[id==="h"?"v":"h"];
  if(kind==="venue") {
    const my=$("main .faq").filter((_,node)=>clean($(node).children(".divFaqSporsmal").text())===current.name);
    const theirs=$("main .faq").filter((_,node)=>clean($(node).children(".divFaqSporsmal").text())===other.name);
    const myPrice=$("main h2").filter((_,node)=>clean($(node).text())===current.price);
    const theirPrice=$("main h2").filter((_,node)=>clean($(node).text())===other.price);
    if(my.length!==1||theirs.length!==1||my.children(".divFaqSvar").length!==1||myPrice.length!==1||
        theirPrice.length!==1||myPrice.next("div").find("table").length!==1||theirPrice.next("div").find("table").length!==1) {
      throw Error("Øvre Eiker venue or price scope changed");
    }
    // A native disclosure is user-visible on expand despite aria-hidden on load.
    my.children(".divFaqSvar").add(theirs.children(".divFaqSvar")).removeAttr("aria-hidden");
    stripHidden($);
    const cross=clean(separated(theirs[0])+" "+separated(theirPrice.next("div")[0]));
    if(specific[id].test(cross)||municipalScope.test(cross)) throw Error("Cross-venue report inside sibling scope");
    theirs.remove();
    theirPrice.next("div").remove();
    theirPrice.remove();
    if(!my.closest("main").length||!my.find("table").length||my.children(".divFaqSvar").children().length===0||
        clean($("main h1").text())!=="Svømmehaller") throw Error("Øvre Eiker venue evidence hidden or missing");
    // A clearly named notice only about the sibling is not evidence about
    // this venue. Anonymous/cross-venue alerts still affect both venues.
    const sibling=id==="h"?"v":"h";
    $("body aside,body section,[role=alert],.message-block").each((_,node)=>{
      const item=$(node);
      if(item.find(".faq,main").length||item.closest(".faq").length) return;
      const title=item.children(head).add(item.children("div,header").children(head)).toArray().map(x=>clean($(x).text())).join(" ");
      const full=clean(separated(node));
      if(specific[sibling].test(title||full)&&!specific[id].test(full)&&!municipalScope.test(full)) item.remove();
    });
    const companion=$("main a[href]").filter((_,node)=>$(node).attr("href")===src.companion&&
      clean($(node).text())==="Ledsager bader gratis ved fremvisning av ledsagerbevis.");
    if(companion.length!==1) throw Error("Øvre Eiker companion rule changed");
    return JSON.stringify(fingerprint($));
  }
  const accord=$("main .faq").filter((_,node)=>clean($(node).children(".divFaqSporsmal").text())==="Ferie og fridager (skoleruta)");
  if(accord.length!==1||accord.children(".divFaqSvar").length!==1) throw Error("Øvre Eiker school calendar accordion changed");
  accord.children(".divFaqSvar").removeAttr("aria-hidden");
  stripHidden($);
  const active=accord.find("a[href]").filter((_,node)=>/Skolerute.*26-27|Skolerute.*2026.2027/iu.test(clean($(node).text())));
  if(clean($("main h1").text())!==current.school||!accord.closest("main").length||active.length!==1||
    active.attr("href")!==src[id+"p"]||!clean(accord.text()).includes("Skole- og feriedager skoleåret 2026/2027:")) {
    throw Error("Øvre Eiker active school calendar changed");
  }
  return JSON.stringify([...fingerprint($),active.attr("href")]);
}
const proof={
  hvenue:"b2ad7c8aaa8afec5575329066bded08e4e40f6d6a887796fcb2b3791cc4504f7",
  vvenue:"dccdb2a503f75e86f687f8b6efecc948112a382da1986169c459d7071ee80296",
  hschool:"8c1b0e811049dd4dcf5a180ddede9d68f0865a5c7fabdd254479c1379b96065c",
  vschool:"a14661f9fb669758dbb77e54131c46d6bac39d2af6b430e4c2893a82df1f81aa",
  hpdf:"4989060f5690f7a2c9e54507333261b1fff180b255a66ffe49ce5f38d53869d0",
  vpdf:"eb31ae71d461cdb8739ca81bb2b874a9002decdd103b9e0dc58590c2c7c2a661",
};
// Both schools added their 2027/28 calendar and renamed a school contact
// link. The still-active 2026/27 calendar and exact linked PDF are identical.
const schoolAlternates={
  h:"4dc023f7c50b7b140864b6f1548c091a1aba4c2540673c722cec30faac07e631",
  v:"6feee91f87348a65d6f5a4eec3fa59e8b8866c4a2789c307c135e9f5aa13df56",
};
function check(html,id,kind) {
  const digest=typeof html==="string"?hash(ovreEikerEvidence(html,id,kind)):undefined;
  if(!digest||digest!==proof[id+kind]&&!(kind==="school"&&digest===schoolAlternates[id])) {
    throw Error("Reviewed Øvre Eiker visible edition changed: "+id+" "+kind);
  }
}
export async function fetchOvreEikerSchoolDigest(id,fetchImpl) {
  const response=await fetchSourceResponse(src[id+"p"],{signal:AbortSignal.timeout(12000)},
    (destination,options)=>fetchImpl(destination.href,options));
  if(!response.ok||!/^application\/pdf(?:$|;)/iu.test(response.headers.get("content-type")??"")) {
    await response.body?.cancel();
    throw Error("Øvre Eiker reviewed school calendar unavailable");
  }
  return hash(await readSourceResponse(response,"bytes"));
}

const labels=["Publikumsbad – publisert program","Siste innslipp ikke bekreftet"];
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const morning=span(360,480);
const afternoon=span(870,1230);
const ordinary={
  h:[[],[morning,span(870,1110),span(1110,1230,"Kun kvinner over 16 år",true)],[afternoon],[morning,afternoon],[morning,afternoon],[span(600,840)],[]],
  v:[[span(1050,1260)],[],[],[],[span(1050,1260)],[],[]],
};
const periods=[["2026-12-19","2026-12-20",true],["2026-12-21","2027-01-03",false]];
const newer=(time,source)=>Number.isFinite(Date.parse(time))&&!(Date.parse(source?.checkedAt??"")>=Date.parse(time));
function programme(id,source) {
  const week=ordinary[id],base={validFrom:minDay,validTo:osloDay.format(new Date(source.checkedAt))>=currentFrom?ovreEikerThrough:legacyThrough,notes:[],source};
  return {hours:[
    {kind:"swim",label:labels[0],facilityOnly:true,week,...base},
    {kind:"entry",label:labels[1],week:week.map(row=>row.length===0?[]:null),...base},
  ],exceptions:periods.flatMap(([from,to,unknown])=>["swim","entry"].map((kind,i)=>({
    kind,label:labels[i],from,to,...(unknown?{unconfirmed:true}:{intervals:[]}),
  })))};
}
export function applyOvreEikerHours(id,html,school,section,checkedAt) {
  const day=osloDay.format(new Date(checkedAt));
  if(day<minDay||day>ovreEikerThrough) return false;
  check(html,id,"venue");
  check(school.index,id,"school");
  if(school.digest!==proof[id+"pdf"]) throw Error("Øvre Eiker reviewed school PDF changed");
  const previous=section.sources.hours;
  if(!newer(checkedAt,previous)||section.closure||section.holidays.length) return false;
  const owned=section.exceptions.filter(rule=>labels.includes(rule.label));
  const independent=section.exceptions.filter(rule=>!labels.includes(rule.label));
  if(section.hours.length||owned.length||previous.checkedAt) {
    if(!Number.isFinite(Date.parse(previous.checkedAt))||!isDeepStrictEqual(previous,{url:src.venue,checkedAt:previous.checkedAt})) return false;
    const before=programme(id,previous);
    if(!isDeepStrictEqual(section.hours,before.hours)||!isDeepStrictEqual(owned,before.exceptions)||
      !isDeepStrictEqual(section.sources.hoursSupplement,{url:src[id+"p"],checkedAt:previous.checkedAt})) return false;
  } else if(section.sources.hoursSupplement!==undefined||!isDeepStrictEqual(previous,sentinel)) return false;
  if(independent.some(rule=>rule.from<=(day>=currentFrom?ovreEikerThrough:legacyThrough)&&rule.to>=minDay&&(!rule.kind||["swim","entry"].includes(rule.kind)))) return false;
  const source={url:src.venue,checkedAt};
  const after=programme(id,source);
  section.hours=after.hours;
  section.exceptions=[...independent,...after.exceptions];
  section.sources={...section.sources,hours:source,hoursSupplement:{url:src[id+"p"],checkedAt}};
  return true;
}

const notes={
  h:[
    "Innendørs konkurransebasseng 25 m med seks fysiske baner og 27 °C. Eget opplæringsbasseng på 32 °C. Ingen garanti om ledige baner i bestemte økter.",
    "Badstue, låsbare skap og universelt tilpassede garderober og toaletter. Heisen går til tribunen (130 plasser); løfteutstyr for å komme ned i vannet er ikke bekreftet.",
    "Tirsdag kl. 18.30–20.30 bare for kvinner over 16 år. Siste innslipp og tid for oppstigning er ikke oppgitt.",
    "Kommunens publiserte priser i desember 2026: voksen 150 kr; ungdom under 19 år og honnør 75 kr; barn opptil 4 år gratis. Familie (2 voksne + 2 barn) 340 kr, ekstra barn 50 kr. Barn må minst være 12 år og svømmedyktige for å bade uten voksen. Ledsager med bevis bader gratis; den som blir ledsaget betaler laveste ordinære pris.",
  ],
  v:[
    "Innendørs basseng 16,5 m, dybde 0,90–1,60 m, vann 28 °C og luft 30 °C. Badstue og låsbare garderobeskap med myntinnkast.",
    "Publikumsbad mandag og fredag. Leie og skolebruk er ikke ordinært publikumsbad. Siste innslipp og tid for oppstigning er ikke oppgitt.",
    "Kommunens publiserte priser i desember 2026: voksen 100 kr; ungdom under 19 år og honnør 50 kr; barn opptil 4 år gratis. Barn må minst være 12 år og svømmedyktige for å bade uten voksen. Ledsager med bevis bader gratis; den som blir ledsaget betaler laveste ordinære pris.",
  ],
};
export function applyOvreEikerFacts(id,html,section,checkedAt) {
  check(html,id,"venue");
  const source={url:src.venue,checkedAt};
  let changed=false;
  if(newer(checkedAt,section.sources.visit)) {
    const nextNote=[...new Set([...(section.visit?.notes??[]),...notes[id]])];
    const nextLinks=new Map((section.visit?.links??[]).map(link=>[link.url,link]));
    if(!nextLinks.has(src.companion)) nextLinks.set(src.companion,{title:"Øvre Eiker: ledsagerbevis",url:src.companion});
    if(nextNote.length!==(section.visit?.notes?.length??0)||nextLinks.size!==(section.visit?.links?.length??0)) {
      section.visit={...section.visit,notes:nextNote,links:[...nextLinks.values()]};
      section.sources={...section.sources,visit:source};
      changed=true;
    }
  }
  const before=section.pools[0];
  const noTemp=before&&before.temperature===undefined&&before.temperatureMinimum===undefined&&before.temperatureApproximate===undefined&&before.temperatureSource===undefined;
  if(newer(checkedAt,section.sources.facts)&&((id==="h"&&section.pools.length===1&&noTemp)||(id==="v"&&!section.pools.length))) {
    section.pools=poolExpected(id,source,before);
    section.sources={...section.sources,facts:source};
    changed=true;
  }
  for(const key of id==="h"?["sauna","accessible"]:["sauna"]) if(section.amenities[key]?.available==null&&newer(checkedAt,section.amenities[key]?.source)) {
    section.amenities={...section.amenities,[key]:{available:true,source}};
    changed=true;
  }
  if(id==="v"){
    const review=norwegianCoolPoolReviews.find(r=>r.sectionId===section.id&&r.ovreEikerDigest===proof.vvenue);
    if(review&&recordNorwegianCoolPoolAbsence(section,review,source))changed=true;
  }
  return changed;
}
