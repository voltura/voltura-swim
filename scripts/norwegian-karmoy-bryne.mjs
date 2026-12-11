import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const karmoyBryneSources={
  k:"https://www.karmoy.kommune.no/innbygger/kultur-og-fritid/karmoyhallen/",
  b:"https://www.time.kommune.no/tenester/kultur/symjehallar/bryne-symjehall/",
  schoolIndex:"https://www.time.kommune.no/tenester/barnehage-skule-og-familie/skule-og-sfo/skuleruter/skuleruter.26312.aspx",
  school:"https://www.time.kommune.no/_f/p1/idf9bd11f-cfbe-40c2-bc78-9f2fc7676f7f/skulerute-26-27.pdf",
  bookK:"https://karmoyhallen.ticketco.events/no/nb",
  bookB:"https://badingibryne.ticketco.events/no/nb",
};
const src=karmoyBryneSources;
const limits={k:"2027-01-17",b:"2027-01-04"};
const minDay="2026-12-11";
const venues=new Map([
  ["no-karmoyhallen",["k","1149","Karmøy kommune","Eidsbakkane 13, 4250 Kopervik",[59.2798107,5.2866058],"Karmøyhallen"]],
  ["no-bryne-svommehall",["b","1121","Time kommune","Sveinsvollsvegen 5, 4340 Bryne, Norge",[58.7341169,5.6431786],"Bryne svømmehall"]],
]);
const poolsK=[{name:"25 m basseng",length:25},{name:"12,5 m basseng",length:12.5}];
export function karmoyBryneVenue(market,facility,section) {
  const match=venues.get(facility.id);
  if (!match || market!=="no" || section.id!==facility.id || facility.sections.length!==1 ||
      facility.name!==match[5] || section.name!==match[5] || facility.municipalityCode!==match[1] || facility.operator!==match[2] || facility.hotel || facility.upcoming ||
      section.environment!=="indoor" || section.reservationOnly || section.memberSwimming ||
      section.statusRequired || section.outdoorStatusRequired || section.website!==src[match[0]] ||
      section.address!==match[3] || !isDeepStrictEqual(section.location,match[4])) return undefined;
  const previous=section.sources.hours;
  if (!previous.checkedAt && (!isDeepStrictEqual(previous,{url:src[match[0]],checkedAt:""}) ||
    section.sources.hoursSupplement!==undefined)) return undefined;
  if(match[0]==="k") {
    if(section.sources.hoursSupplement!==undefined) return undefined;
    if(section.poolCount!==undefined || (section.pools.length &&
      (!isDeepStrictEqual(section.pools,poolsK)||section.sources.facts?.url!==src.k))) return undefined;
  } else {
    const pool=section.pools[0];
    if(section.pools.length!==1 || pool.name!=="Hovedbasseng" || pool.kind!=="lap" || pool.length!==25 ||
      pool.swimLength!==undefined || pool.restricted || (pool.lanes!=null&&pool.lanes!==5) ||
      (pool.quantity!==undefined&&pool.quantity!==1)) return undefined;
  }
  return match[0];
}

const hash=value=>createHash("sha256").update(value).digest("hex");
const clean=value=>value.replace(/\s+/gu," ").trim();
const blocks="article,aside,blockquote,caption,dd,div,dl,dt,figcaption,figure,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul,[role=alert]";
const media="img,picture source,iframe,embed,object,video";
// Freeze the reviewed visible edition, not web analytics, markup or hidden
// nodes. Include ordinary body text and new visible assets outside <main>.
export function karmoyBryneEvidence(html,id) {
  const $=load(html??"");
  // Bryne's three official expandable FAQ bodies start collapsed.
  if(id==="b") {
    const accordion=$("main .faqWrapper .faq > .divFaqSvar").filter((_,node)=>
      ["Opningstider","Kjøp billett","Ordensreglar"].includes(clean($(node).prev(".divFaqSporsmal").text())));
    if(accordion.length!==3) throw Error("Bryne official programme accordion changed");
    accordion.removeAttr("aria-hidden");
  }
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  if ($("body").length!==1 || $("main h1").length!==1 ||
      clean($("main h1").text())!==({k:"Karmøyhallen",b:"Bryne symjehall",schoolIndex:"Skuleruter"}[id])) throw Error("Municipal pool identity changed");
  const owned=x=>!$(x).closest("nav,footer").length||$(x).closest("[role=alert]").length>0;
  const direct=node=>clean($(node).contents().filter((_,x)=>x.type==="text" ||
    (x.type==="tag"&&!$(x).is(blocks)&&!$(x).find(blocks).length)).text());
  const text=$("body").add($("body").find(blocks)).toArray().filter(owned).map(direct).filter(Boolean);
  const pictures=$("body").find(media).toArray().filter(owned)
    .map(node=>[node.name,...["src","srcset","data-src","data-srcset","poster","data","alt","aria-label"].map(k=>clean(node.attribs[k]??""))]);
  const anchors=$("main a[href]").toArray().filter(owned);
  if(id==="schoolIndex") {
    const active=anchors.filter(node=>/^Forskrift om skule- og feriedagar 2026[-–]27(?:\s|$)/u.test(clean($(node).text())));
    if(active.length!==1||$(active[0]).attr("href")!==src.school) throw Error("Time active 2026-27 school calendar changed");
    return JSON.stringify([text,pictures,active.map(node=>$(node).attr("href"))]);
  }
  if(id==="b") {
    const schoolRule=anchors.filter(node=>clean($(node).text())==="stengt når skulane har ferie, fri- og planleggingsdagar");
    if(schoolRule.length!==1||$(schoolRule[0]).attr("href")!==src.schoolIndex) throw Error("Bryne school rule link changed");
  }
  const ticketKey=id==="k"?"karmoyhallen":"badingibryne";
  const ticketLinks=$("main a[href]").toArray().flatMap(node=>{
    const url=$(node).attr("href");
    return url.includes(ticketKey+".ticketco.events")?[url]:[];
  });
  if(!ticketLinks.length) throw Error("Municipal pool ticket link changed");
  return JSON.stringify([text,pictures,ticketLinks]);
}

const proof={ schoolIndex:"4a1e91bebf30a411517d99b06e14456dc1c1d14efa8f8896fc0be6dbaf349311", k:"f3fec5be9d0314ea48b95f88a5b3d9bd25dabd93823161971a4f506034f71e77", b:"eb62e1ce009b69dca0f637b366b66e307a4dcdd58432f4b24f03c9992032a618", school:"fdcd9418e1bfcaafc25b1bec992b69936314dbd2ec56506e04fad2ed6b3babbf" };
function checkPage(id,html) {
  if(typeof html!=="string"||hash(karmoyBryneEvidence(html,id))!==proof[id]) throw Error("Reviewed municipal edition changed: "+id);
}
export async function fetchBryneSchoolDigest(fetchImpl) {
  const response=await fetchSourceResponse(src.school,{signal:AbortSignal.timeout(12000)},
    (destination,options)=>fetchImpl(destination.href,options));
  if(!response.ok||!/^application\/pdf(?:$|;)/iu.test(response.headers.get("content-type")??"")) {
    await response.body?.cancel();
    throw Error("Reviewed Time school calendar unavailable");
  }
  return hash(await readSourceResponse(response,"bytes"));
}
export const karmoyBryneThrough=id=>limits[id];
const labels=["Publikumsbad – publisert program","Siste innslipp ikke bekreftet"];
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const kTueThu=[span(420,480,"Morgenbad"),span(1020,1200,"Åpent for alle"),span(1200,1320,"Voksenbading",true)];
const bTueFri=[span(1080,1140,"Familiebading og bading for jenter og gutter opp til 16 år",true),span(1140,1200,"Voksenbading",true)];
const weekdays={
  k:[null,kTueThu,[span(1080,1260,"Åpent for alle")],kTueThu,[span(1080,1260,"Åpent for alle")],
    [span(600,660,"Kun pensjonister",true),span(660,960,"Åpent for alle")],[span(780,960,"Åpent for alle")]],
  b:[[],bTueFri,[],[],bTueFri,[],[]],
};
const closed={
  k:[["2026-12-23","2026-12-26"],["2026-12-31","2027-01-01"],["2027-01-09","2027-01-10"]],
  b:[["2026-12-23","2027-01-04"]],
};
const newer=(stamp,source)=>Number.isFinite(Date.parse(stamp))&&!(Date.parse(source?.checkedAt??"")>=Date.parse(stamp));
function programme(id,source) {
  const week=weekdays[id];
  const base={validFrom:minDay,validTo:limits[id],notes:[],source};
  return {hours:[
    {kind:"swim",label:labels[0],facilityOnly:true,week,...base},
    {kind:"entry",label:labels[1],week:week.map(row=>row?.length===0?[]:null),...base},
  ],exceptions:closed[id].flatMap(([from,to])=>[
    {kind:"swim",label:labels[0],from,to,intervals:[]},
    {kind:"entry",label:labels[1],from,to,intervals:[]},
  ])};
}
export function applyKarmoyBryneHours(id,html,school,section,checkedAt) {
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(checkedAt));
  if(today<minDay||today>limits[id]) return false;
  checkPage(id,html);
  if(id==="b") {
    checkPage("schoolIndex",school?.index);
    if(school.digest!==proof.school) throw Error("Reviewed Time school calendar changed");
  }
  const previous=section.sources.hours;
  if(!newer(checkedAt,previous)||section.closure||section.holidays.length) return false;
  const owned=section.exceptions.filter(rule=>labels.includes(rule.label));
  const other=section.exceptions.filter(rule=>!labels.includes(rule.label));
  if(section.hours.length||owned.length||previous.checkedAt) {
    if(!Number.isFinite(Date.parse(previous.checkedAt))||!isDeepStrictEqual(previous,{url:src[id],checkedAt:previous.checkedAt})) return false;
    const prior=programme(id,previous);
    // Owning an identical label and URL is not sufficient.
    if(!isDeepStrictEqual(section.hours,prior.hours)||!isDeepStrictEqual(owned,prior.exceptions)) return false;
    if(id==="b"&&!isDeepStrictEqual(section.sources.hoursSupplement,{url:src.school,checkedAt:previous.checkedAt})) return false;
    if(id==="k"&&section.sources.hoursSupplement!==undefined) return false;
  } else if(section.sources.hoursSupplement!==undefined||!isDeepStrictEqual(previous,{url:src[id],checkedAt:""})) return false;
  if(other.some(rule=>rule.from<=limits[id]&&rule.to>=minDay&&(!rule.kind||["swim","entry"].includes(rule.kind)))) return false;
  const source={url:src[id],checkedAt};
  const next=programme(id,source);
  section.hours=next.hours;
  section.exceptions=[...other,...next.exceptions];
  section.sources={...section.sources,hours:source,...(id==="b"&&{hoursSupplement:{url:src.school,checkedAt}})};
  return true;
}

const notes={
  k:[
    "Innendørs basseng på 25 m og 12,5 m, vannsklie, boblebad og badstue i garderobene. Kommunen tilbyr også svømmekurs og avtalte barnebursdager fra 10 år. Bursdagstilbudet er ikke ordinært publikumsbad.",
    "Morgenbad og publikumsbad for alle har egne tider. Voksenbading tirsdag og torsdag om kvelden; lørdag 10–11 bare for pensjonister. Barn under 10 år og personer som ikke kan svømme må ha med en voksen over 18 år. Små barn som bruker bleie må ha tett badebleie.",
    "Bestill ordinær billett via TicketCo og vis QR-koden ved inngangen. En billett varer én time, men dette angir ikke et universelt siste innslipp eller oppstigningstid. Ved godkjent aktivitetskort viser du kortet i døra uten forhåndsbestilling, maks én time per dag.",
    "Kommunens publiserte 2026-priser: voksen 60 kr, barn/student/pensjonist 45 kr, bare badstue 40 kr. Under 3 år gratis med registrering i døra. Skap låses med 10 kr eller pollett. Se kommunens side for gjeldende priser.",
  ],
  b:[
    "25 m innendørsbasseng på Bryne ungdomsskule, 2,7 m djupt og 27 °C, med fem fysiske baner. Dette er ikkje ein garanti for ledige baner. Badstove; ikkje låsbare skap.",
    "Tysdag og fredag 18–19: familiebading og bading for jenter og gutar opp til 16 år. Kl. 19–20 er for vaksne. Skulebading og utleige er ikkje publikumsbad. Hallen held stengt i skuleferiar og på fri- og planleggingsdagar.",
    "Billett på nett eller i døra med kort, ved ledig plass. Billetten varer éin time inkludert garderobetid; siste innslepp og når du må opp av vatnet er ikkje oppgitt. Prisliste frå 01.01.2026: 65 kr for barn og vaksne.",
    "Badehette er påbode. Barn under 10 år og dei som ikkje er symjedyktige må ha følgje med ein vaksen, etter kommunen sine ordensreglar.",
  ],
};
const links={
  k:[
    ["Karmøyhallen: kommunens bestillingsside",src.bookK],
    ["Karmøyhallen: foto av svømmehall og sklie (kommunens billettside)","https://tuploads.s3.amazonaws.com/production/uploads/event/image/1188300/default_file-1756819594.png"],
  ],
  b:[
    ["Bryne: Time kommunes bestillingsside",src.bookB],
    ["Bryne symjehall: bassengfoto (kommunens billettside)","https://tuploads.s3.amazonaws.com/production/uploads/event/image/1013149/default_file-1629897573.jpeg"],
    ["Time kommune: skulerute 2026–2027",src.school],
  ],
};
const amenityKeys={k:["sauna","hotTub","classes"],b:["sauna"]};
export function applyKarmoyBryneFacts(id,html,section,checkedAt) {
  checkPage(id,html);
  const source={url:src[id],checkedAt};
  let changed=false;
  if(newer(checkedAt,section.sources.visit)) {
    const nextNote=[...new Set([...(section.visit?.notes??[]),...notes[id]])];
    const nextLinks=new Map((section.visit?.links??[]).map(link=>[link.url,link]));
    for(const [title,url] of links[id]) if(!nextLinks.has(url)) nextLinks.set(url,{title,url});
    if(nextNote.length!==(section.visit?.notes?.length??0)||nextLinks.size!==(section.visit?.links?.length??0)) {
      section.visit={...section.visit,notes:nextNote,links:[...nextLinks.values()]};
      section.sources={...section.sources,visit:source};
      changed=true;
    }
  }
  if(newer(checkedAt,section.sources.facts)) {
    if(id==="k"&&!section.pools.length) {
      section.pools=structuredClone(poolsK);
      section.sources={...section.sources,facts:source};
      changed=true;
    } else if(id==="b" && section.pools[0].temperature===undefined && section.pools[0].temperatureMinimum===undefined &&
      section.pools[0].temperatureApproximate===undefined && newer(checkedAt,section.pools[0].temperatureSource)) {
      section.pools=[{...section.pools[0],temperature:[27,27],temperatureSource:source}];
      section.sources={...section.sources,facts:source};
      changed=true;
    }
  }
  for(const key of amenityKeys[id]) if(section.amenities[key]?.available==null&&newer(checkedAt,section.amenities[key]?.source)) {
    section.amenities={...section.amenities,[key]:{available:true,source}};
    changed=true;
  }
  return changed;
}
