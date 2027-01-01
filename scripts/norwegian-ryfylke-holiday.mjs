import {isSaudahallenExpandedInventory} from "./norwegian-saudahallen-outdoor-geometry.mjs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const sa="https://saudahallen.no/";
const su="https://www.suldal-bad.no/";
const imageDir=sa+"wp-content/uploads/2018/12/";
export const ryfylkeSources={
  sa, sg:sa+"bilder/",
  sp:sa+"wp-content/uploads/2026/12/Saudahallens-jule-og-nyttarsapningstider-274x300.png",
  su, sh:su+"ferieopningstider", sf:su+"fasilitetar", st:su+"prisar", so:su+"opningstider", sd:su+"b/moerketidsbading",
};
const venues=new Map([
  ["no-saudahallen",["sa","1135","Skulegata 23, 4200 Sauda","Saudahallen",[59.6510664,6.3575932]]],
  ["no-suldal-bad",["su","1134","Eidsjøvegen 12","Suldal Bad",[59.4840165,6.2508666]]],
]);
export function ryfylkeVenue(market, facility, section) {
  const match=venues.get(facility.id);
  if (!match || market!=="no" || section.id!==facility.id || facility.sections.length!==1 ||
      facility.municipalityCode!==match[1] || facility.operator!==match[3] || facility.hotel || facility.upcoming ||
      section.environment!=="indoor" || section.reservationOnly || section.memberSwimming ||
      section.statusRequired || section.outdoorStatusRequired ||
      section.address!==match[2] || section.website!==ryfylkeSources[match[0]] ||
      !isDeepStrictEqual(section.location,match[4])) return undefined;
  // Accept the reviewed Sauda inventory without admitting arbitrary replacement basins.
  const measurement=section.sources.poolMeasurements;
  const reviewedSauda=match[0]==="sa" && measurement?.url===sa+"utebad-innebad/" &&
    isDeepStrictEqual(section.pools,[
      {name:"Innendørs svømmebasseng",kind:"lap",length:25,temperature:29.6,temperatureSource:measurement},
      {name:"Plaskebasseng inne",kind:"leisure"},
      {name:"Opplæringsbasseng inne",kind:"teaching"},
      {name:"Helårsbasseng ute",kind:"leisure",temperature:[32,33],temperatureSource:measurement},
    ]);
  if (section.poolCount!==undefined || (section.pools.length && !reviewedSauda && !(match[0]==="sa" && isSaudahallenExpandedInventory(section)) &&
      (match[0]!=="su" || section.sources.facts?.url!==ryfylkeSources.sf ||
        !isDeepStrictEqual(section.pools,suldalPools(section.sources.facts))))) return undefined;
  return match[0];
}

const hash=value=>createHash("sha256").update(value).digest("hex");
const clean=value=>value.replace(/\s+/gu," ").trim();
const blocks="article,aside,blockquote,dd,div,dl,dt,figcaption,figure,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul,[role=alert]";
const media="img,picture source,iframe,embed,object,video";
// Freeze the visible owned content of the exact reviewed edition. Markup,
// scripts, hidden items, caches and widgets do not prove a new edition.
export function ryfylkeEvidence(html,key) {
  const $=load(html ?? "");
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  const scope=$("body");
  if(scope.length!==1 || ((key==="sa"||key==="sg") && $("main").length!==1)) throw Error("Ryfylke source content identity");
  const direct=node=>clean($(node).contents().filter((_,x)=>x.type==="text" ||
    (x.type==="tag"&&!$(x).is(blocks)&&!$(x).find(blocks).length)).text());
  const owned=x=>!$(x).closest("nav,footer").length||$(x).closest("[role=alert]").length>0;
  if (key==="sa" && $("main img").filter((_,node)=>{
    const src=$(node).attr("src");
    return src===ryfylkeSources.sp || src==="http:"+ryfylkeSources.sp.slice(6);
  }).length!==1) throw Error("Saudahallen poster link changed");
  const text=scope.add(scope.find(blocks)).toArray()
    .filter(owned).map(direct).filter(Boolean);
  const signals=scope.find(media).toArray().filter(owned)
    .map(node=>[node.name,...["src","srcset","data-src","data-srcset","poster","data","alt","aria-label"].map(k=>clean(node.attribs[k]??""))]);
  return JSON.stringify([text,signals]);
}
const proof={
  sa:"4459146e7c2b378912db4333194ff04263a195394a9d3ac020fbe4cf0f617c32",
  sg:"e296852ccbf1e70aa43957d64cedc2b3e91aa2ee7b5ae372195171730ded504b",
  sp:"21cbb219cf044b1620d921c98ad8bf62de99870a4f1f577c8acb75654366a9f8",
  su:"592823aa629da22918bd009f7fd95db640bc22e013faf2e10ea2d6d1932e1036",
  sh:"b2668ce543002378c13265e880fb75186a9ebf2f810a535307873a045627ec3d",
  sf:"c7604d0d0015217705c9c1deaaa46d224345df202639f8d0b984ec7cbc4113ef",
  st:"78c31a65f4ee5ea082d790fba13bcac08925ef4e232479fcac2a17af0edb6931",
};
const hoursKeys={sa:["sa","sp"],su:["su","sh"]};
const factKeys={sa:["sa","sg"],su:["su","sf","st"]};
const dates={sa:["2026-12-11","2027-01-03"],su:["2026-12-21","2027-01-01"]};
const blank=()=>Array.from({length:7},()=>null);
const suldalFrom="2026-12-31",suldalThrough="2027-01-31";
const suldalCurrent=(id,stamp)=>id==="su"&&Date.parse(stamp)>=Date.parse(suldalFrom);
const dateRange=(id,stamp)=>suldalCurrent(id,stamp)?[dates.su[0],suldalThrough]:dates[id];
const suldalProof={
  su:"8b1d00381457008879f2a6e39ec09aa3b95042116cd5382685bea1be1efebc08",
  so:"20422c775471fa1e08411945a0db6dca9c13ad7d4f613027b7604a0f30859f8c",
  sd:"5ffff4aafb11b17448cb87cb238894ef8ab8a1f5711ee684524265fc0a2405e2",
};
const currentHoursKeys=(id,stamp)=>suldalCurrent(id,stamp)?["su","sh","so","sd"]:hoursKeys[id];
export const ryfylkeParts=(id,kind,today)=>kind==="hours"?(today<=dateRange(id,today)[1]?currentHoursKeys(id,today):[]):factKeys[id];
function check(pages,keys,checkedAt) {
  for(const key of keys) {
    const value=pages[key],expected=suldalProof[key]&&Date.parse(checkedAt)>=Date.parse(suldalFrom)?suldalProof[key]:proof[key];
    if (!(key==="sp"?value instanceof Uint8Array && hash(value)===expected:
      typeof value==="string" && hash(ryfylkeEvidence(value,key))===expected)) throw Error("Reviewed Ryfylke edition changed: "+key);
  }
}
export async function fetchSaudaPoster(fetchImpl) {
  const response=await fetchSourceResponse(ryfylkeSources.sp,{signal:AbortSignal.timeout(12000)},
    (destination,options)=>fetchImpl(destination.href,options));
  if(!response.ok||!/^image\/png(?:$|;)/iu.test(response.headers.get("content-type")??"")) {
    await response.body?.cancel();
    throw Error("Reviewed Saudahallen poster unavailable");
  }
  return readSourceResponse(response,"bytes");
}

const labels=["Publikumsbad – publisert program","Siste innslipp ikke bekreftet","Mørketidsbading"];
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const morning=span(405,465,"Morgenbading");
const family=span(1020,1125,"Familiebading");
const adult=span(1140,1260,"Voksenbading",true);
const saWeek=[
  [morning,family,adult],[family,adult],[morning,adult],[family,adult],
  [morning,family,span(1140,1200,"Voksenbading",true)],
  [span(660,720,"Miljøbading – forbeholdt godt voksne",true),span(780,1020,"Familiebading")],[],
];
const holiday={
  sa:[
    ["2026-12-23","2026-12-23",[morning]],["2026-12-24","2026-12-26",[]],
    ["2026-12-27","2026-12-27",[span(780,1020,"Familiebading")]],
    ["2026-12-28","2026-12-30",[span(960,1200,"Familiebading")]],
    ["2026-12-31","2027-01-01",[]],["2027-01-03","2027-01-03",[]],
  ],
  su:[
    ["2026-12-21","2026-12-21",[span(540,660,"Kun pensjonistsvømming og babyplask",true)]],
    ["2026-12-22","2026-12-26",[]],["2026-12-27","2026-12-30",[span(720,1050,"Opp av vannet kl. 17.30; badet stenger kl. 18.")]],
    ["2026-12-31","2027-01-01",[]],
  ],
};
const canonical=(id,checkedAt)=>({url:ryfylkeSources[id==="sa"?"sa":suldalCurrent(id,checkedAt)?"so":"sh"],checkedAt});
const supplement=(id,checkedAt)=>({url:ryfylkeSources[id==="sa"?"sp":suldalCurrent(id,checkedAt)?"sh":"su"],checkedAt});
function newer(stamp,previous) {
  return Number.isFinite(Date.parse(stamp))&&!(Date.parse(previous?.checkedAt??"")>=Date.parse(stamp));
}
function programme(id,source) {
  const [validFrom,validTo]=dates[id];
  const water=id==="sa"?saWeek:blank();
  const current=suldalCurrent(id,source.checkedAt);
  const holidaySource=current?{url:ryfylkeSources.sh,checkedAt:source.checkedAt}:source;
  const result={hours:[
    {kind:"swim",label:labels[0],facilityOnly:true,week:water,validFrom,validTo,notes:[],source:holidaySource},
    {kind:"entry",label:labels[1],week:water.map(row=>row?.length===0?[]:null),validFrom,validTo,notes:[],source:holidaySource},
  ],exceptions:holiday[id].flatMap(([from,to,intervals])=>[
    {kind:"swim",label:labels[0],from,to,intervals},
    {kind:"entry",label:labels[1],from,to,...(intervals.length?{unconfirmed:true}:{intervals:[]})},
  ])};
  if(current){
    const morning=span(390,510,"Morgonbad");
    const regular=[
      [morning,span(540,660,"Babyplask og pensjonistsvømming",true)],[],
      [span(960,1140)],[span(960,1170)],[morning,span(960,1170)],
      [span(720,990)],[span(720,990)],
    ];
    const period={validFrom:"2027-01-02",validTo:suldalThrough,source};
    result.hours.push({kind:"swim",label:labels[0],facilityOnly:true,week:regular,
      notes:["Opp av bassenget 30 min før dei merkte stengetidene."],...period},
      {kind:"entry",label:labels[1],week:[null,[],null,null,null,null,null],notes:[],...period},
      {kind:"swim",label:labels[2],facilityOnly:true,week:[[],[],[span(1140,1230,"Stupetårn og sklie stengde. Dropp innom; inga reservering.")],[],[],[],[]],
        notes:["Mørketidsbading kl. 19–21, opp av bassenget kl. 20.30."],...period,
        source:{url:ryfylkeSources.sd,checkedAt:source.checkedAt}});
  }
  return result;
}
export function applyRyfylkeHours(id,pages,section,checkedAt) {
  const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(checkedAt));
  const [from,to]=dateRange(id,checkedAt);
  if(day<"2026-12-11"||day>to) return false;
  check(pages,currentHoursKeys(id,checkedAt),checkedAt);
  const previous=section.sources.hours;
  const source=canonical(id,checkedAt);
  if (!newer(checkedAt,previous)||section.closure||section.holidays.length) return false;
  const owned=section.exceptions.filter(rule=>labels.includes(rule.label));
  const independent=section.exceptions.filter(rule=>!labels.includes(rule.label));
  if(section.hours.length||owned.length||previous.checkedAt) {
    if(!Number.isFinite(Date.parse(previous.checkedAt))||!isDeepStrictEqual(previous,canonical(id,previous.checkedAt))) return false;
    const prior=programme(id,previous);
    if(!isDeepStrictEqual(section.hours,prior.hours)||!isDeepStrictEqual(owned,prior.exceptions)||
      !isDeepStrictEqual(section.sources.hoursSupplement,supplement(id,previous.checkedAt))) return false;
  }
  if(independent.some(rule=>rule.from<=to&&rule.to>=from&&(!rule.kind||["swim","entry"].includes(rule.kind)))) return false;
  const next=programme(id,source);
  section.hours=next.hours;
  section.exceptions=[...independent,...next.exceptions];
  section.sources={...section.sources,hours:source,hoursSupplement:supplement(id,checkedAt)};
  return true;
}

const notes={
  sa:[
    "Innendørs 25 m basseng med sklie, eget barnebasseng og stupebrett på 1 og 3 m. Ute finnes et helårsbasseng med massasjedyser og bobler, et barnebasseng og et hoppebasseng med klatrevegg og sklie. Hoppebassenget er vinterstengt.",
    "Badstue i både dame- og herregarderoben. Tilrettelagt garderobe ved hver garderobe og to tilrettelagte dusj-/toalettrom i hallen. Operatøren viser personløfter, men oppgir ikke hvilket basseng den betjener.",
    "Kjøp billett i luka. Enkel servering med is, brus og kaffe, og butikk med badeutstyr. Prislisten på nettsiden er merket 2025; nye priser er ikke bekreftet.",
    "De publiserte tidene skiller morgen-, familie-, voksen- og miljøbading. Siste innslipp og tid for oppstigning er ikke oppgitt.",
  ],
  su:[
    "Hovedbasseng 25 × 12,5 m, 28 °C, med seks fysiske svømmebaner. Dette er ikke en garanti om ledige baner. Barnebasseng: 34 °C, 15–30 cm, med fontene og flyttbar sklie.",
    "Terapibasseng: 34 °C og 0,9–1,5 m, med rullestolrampe, massasjedyser og motstrøm. Tilrettelagt familiegarderobe med dusj og WC; våtsonerullestol, dusj-/toalettstol, mobil personheis, ståheis og stellebenk kan klargjøres ved kontakt på forhånd. Dette bekrefter ikke vannadgangen i de andre bassengene.",
    "65 m vannsklie med tidtaking og en egen liten landingssone. Klatrevegg, 1 og 3 m sviktbrett og faste plattformer på 3 og 5 m. Wibit-hinderløype i ferier og utvalgte helger.",
    "Felles badstue 80–90 °C; badetøy kreves og små barn frarådes. Utendørs boblebad 38 °C, maks 10 minutter per gang. Kafé, kurs og egen velværeavdeling.",
    "Helge- og feriebilletter legges normalt ut omtrent én uke før; drop-in ved ledig plass. Publisert voksen enkeltbillett 185 kr i 2026. Familie 550 kr for foreldre og barn, ikke besteforeldre; under 3 år gratis. Se prislisten for øvrige kategorier.",
  ],
};
const links={
  sa:[
    ["Saudahallen: offisielt bildegalleri",ryfylkeSources.sg],
    ["Saudahallen: foto av 25 m basseng (operatørens nettsted)",imageDir+"IMG_8632.jpg"],
    ["Saudahallen: foto av tilrettelagt garderobe (operatørens nettsted)",imageDir+"IMG_8610.jpg"],
    ["Saudahallen: foto av innendørs barnebasseng (operatørens nettsted)",imageDir+"IMG_7518.jpg"],
  ],
  su:[
    ["Suldal Bad: fasiliteter og offisielle bilder",ryfylkeSources.sf],
    ["Suldal Bad: foto av hjelpemidler (operatørens nettsted)",su+"uploads/flyw7fWu/640x640_640x640/1Z7A9206.jpg"],
    ["Suldal Bad: foto av badstua (operatørens nettsted)",su+"uploads/03fTGqvY/640x640_640x640/1Z7A8472.jpg"],
    ["Suldal Bad: foto av utendørs boblebad (operatørens nettsted)",su+"uploads/OnCLwvho/640x640_640x640/1Z7A3084.jpg"],
    ["Suldal Bad: feriebading og billettlenke",ryfylkeSources.sh],["Suldal Bad: prisliste",ryfylkeSources.st],
  ],
};
const amenitySources={
  sa:{sauna:"sg",accessible:"sg",cafe:"sa"},
  su:{sauna:"sf",hotTub:"sf",accessible:"sf",divingTower:"sf",relaxArea:"sf",cafe:"sf",classes:"sf",babysim:"su"},
};
function suldalPools(source) {
  return [
      {name:"Hovudbasseng",kind:"lap",length:25,temperature:[28,28],temperatureSource:source,lanes:6,lanesSource:source},
      {name:"Barnebasseng",kind:"leisure",temperature:[34,34],temperatureSource:source},
      {name:"Terapibasseng",kind:"leisure",temperature:[34,34],temperatureSource:source},
  ];
}
export function applyRyfylkeFacts(id,pages,section,checkedAt) {
  check(pages,factKeys[id],checkedAt);
  const source={url:ryfylkeSources[id==="sa"?"sg":"sf"],checkedAt};
  let changed=false;
  if(newer(checkedAt,section.sources.visit)) {
    const savedNotes=[...new Set([...(section.visit?.notes??[]),...notes[id]])];
    const savedLinks=new Map((section.visit?.links??[]).map(link=>[link.url,link]));
    for(const [title,url] of links[id]) if(!savedLinks.has(url)) savedLinks.set(url,{title,url});
    if(savedNotes.length!==(section.visit?.notes?.length??0)||savedLinks.size!==(section.visit?.links?.length??0)) {
      section.visit={...section.visit,notes:savedNotes,links:[...savedLinks.values()]};
      section.sources={...section.sources,visit:source};
      changed=true;
    }
  }
  // Existing pool records may have a separate review; don't reconcile them here.
  if(id==="su"&&!section.pools.length&&section.poolCount===undefined&&newer(checkedAt,section.sources.facts)) {
    section.pools=suldalPools(source);
    section.sources={...section.sources,facts:source};
    changed=true;
  }
  for(const [key,evidence] of Object.entries(amenitySources[id])) {
    const before=section.amenities[key];
    if(before?.available==null&&newer(checkedAt,before?.source)) {
      section.amenities={...section.amenities,[key]:{available:true,source:{url:ryfylkeSources[evidence],checkedAt}}};
      changed=true;
    }
  }
  return changed;
}
