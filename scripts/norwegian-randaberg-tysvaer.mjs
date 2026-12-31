import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";

export const randabergTysvaerSources={
  r:"https://randaberghallen.no/publikumsbading/",
  rc:"https://randaberghallen.no/barnas-badekort/",
  t:"https://tysvertunet.kulturhus.no/opningstider-bad",
  tb:"https://www.tysvertunet.kulturhus.no/bad",
  tf:"https://www.tysvertunet.kulturhus.no/om-vare-tilbud",
  tp:"https://www.tysvertunet.kulturhus.no/priser----badebilletter",
};
const src=randabergTysvaerSources;
const dates={r:["2026-12-21","2027-01-03"],t:["2026-12-23","2027-01-02"]};
const ordinaryFrom="2027-01-04",ordinaryThrough="2027-01-31",reviewedFrom="2026-12-31";
const keys={r:{hours:["r"],facts:["r","rc"]},t:{hours:["t","tb"],facts:["tb","tf","tp"]}};
const targets=new Map([
  ["no-randaberghallen",["r","1127","Randaberghallen","Torvmyrveien 13, 4096 Randaberg",[59.0019147,5.6307721],"https://randaberghallen.no/"]],
  ["no-tysvaertunet-badeanlegg",["t","1146","Tysværtunet Badeanlegg","Aksdalsvegen 157, 5570 Aksdal",[59.423582,5.4455738],src.tb]],
]);
const sentinel=id=>({url:id==="r"?src.r:src.tb,checkedAt:""});
const stamp=(id,checkedAt)=>({url:src[id],checkedAt});
const factsSource=(id,checkedAt)=>({url:src[id==="r"?"r":"tf"],checkedAt});
const poolFacts=(id,source)=>id==="r"?[
  {name:"Hovedbasseng",kind:"lap",length:25,temperatureApproximate:28,temperatureSource:source},
  {name:"Barnebasseng",kind:"leisure",temperatureApproximate:34,temperatureSource:source},
]:[
  {name:"Hovedbasseng",kind:"lap",length:25,temperature:[30,30],temperatureSource:source},
  {name:"Barnebasseng",kind:"leisure",temperature:[34,34],temperatureSource:source},
];
export function randabergTysvaerVenue(market,facility,section) {
  const match=targets.get(facility.id);
  if (!match||market!=="no"||facility.sections.length!==1||section.id!==facility.id||section.environment!=="indoor"||
      facility.name!==match[2]||section.name!==match[2]||facility.operator!==match[2]||facility.municipalityCode!==match[1]||
      section.address!==match[3]||!isDeepStrictEqual(section.location,match[4])||section.website!==match[5]||facility.hotel||facility.upcoming||
      section.memberSwimming||section.statusRequired||section.outdoorStatusRequired||Boolean(section.reservationOnly)!==(match[0]==="t")) return undefined;
  const id=match[0], prior=section.sources.hours;
  if((!prior.checkedAt&&(!isDeepStrictEqual(prior,sentinel(id))||section.sources.hoursSupplement!==undefined))||
      (id==="r"&&section.sources.hoursSupplement!==undefined)) return undefined;
  if(section.poolCount!==undefined || (section.pools.length&&
    (!Number.isFinite(Date.parse(section.sources.facts?.checkedAt??""))||
      !isDeepStrictEqual(section.sources.facts,factsSource(id,section.sources.facts.checkedAt))||
      !isDeepStrictEqual(section.pools,poolFacts(id,section.sources.facts))))) return undefined;
  return id;
}

const clean=value=>value.replace(/\s+/gu," ").trim();
const hash=value=>createHash("sha256").update(value).digest("hex");
const blocks="article,aside,blockquote,caption,dd,div,dl,dt,figcaption,figure,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul,[role=alert]";
const media="img,picture source,iframe,embed,object,video";
const headings={
  r:"Åpningstider", rc:"Gratis bading for barn med Barnas badekort!", t:"Åpningstider Tysværtunet badeanlegg",
  tb:"Badebilletter må booke/kjøpes på nett før ankomst til Tysværtunet Badeanlegg.", tf:"Tysværtunet badeanlegg", tp:"Billettpriser",
};
export function randabergTysvaerEvidence(html,key) {
  const $=load(html??"");
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  if($("main").length!==1||!$("main h1,main h2,main h3,main h4,main p").toArray().some(node=>clean($(node).text())===headings[key])) {
    throw Error("Randaberg/Tysvær official page identity changed: "+key);
  }
  const main=$("main");
  if(key==="t"&&main.find("a[href]").toArray().filter(node=>clean($(node).text())==="Kjøp billetter her:"&&
      ["https://tysvertunet.kulturhus.no/bad",src.tb].includes($(node).attr("href"))).length!==1) throw Error("Tysvær booking link changed");
  if(key==="r"&&main.find("a[href]").toArray().filter(node=>clean($(node).text()).toLowerCase()==="trykk her"&&
      ["http://randaberghallen.no/barnas-badekort/",src.rc].includes($(node).attr("href"))).length!==1) {
    throw Error("Randaberg child swim card link changed");
  }
  if(key==="r"&&main.find("a[href]").toArray().filter(node=>clean($(node).text())==="Åpningstider i uke 52 og 53"&&
      main.find($(node).attr("href")).length===1).length!==1) throw Error("Randaberg dated programme panel changed");
  const owned=x=>!$(x).closest("nav,footer").length||$(x).closest("[role=alert]").length>0;
  const direct=node=>clean($(node).contents().filter((_,x)=>x.type==="text"||
    (x.type==="tag"&&!$(x).is(blocks)&&!$(x).find(blocks).length)).text());
  const text=$("body").add($("body").find(blocks)).toArray().filter(owned).map(direct).filter(Boolean);
  const pictures=$("body").find(media).toArray().filter(owned)
    .map(node=>[node.name,...["src","srcset","data-src","data-srcset","poster","data","alt","aria-label"].map(k=>clean(node.attribs[k]??""))]);
  return JSON.stringify([text,pictures]);
}
const proof={
  r:"b3efdc23ad15f54c179c4304dba7a33444268475004cefbf60289aede1b71846",
  rc:"d57302fecb1537bbcd811cfb0039e5aab46779fcf3df5e44df2bc96d750072c5",
  t:"9e863a7ca774a54d7521d6fe3283ad32fad90c96b82c4f9005406e265641a707",
  tb:"6cc4829057ba18a25df8d80c6b46bfa37d3a5759fe317c60af6703f568a934f6",
  tf:"80860ebaccfc0b99fb8f304948d557681b6b7c5ed260201582f17539d192c7bc",
  tp:"4411d258a7f512416995d7a4b2b349e7d7fcbfdae6e5e67a692165007af7ae3e",
};
// Both authorities retained their Christmas tables, but rearranged the
// page. Randaberg's ordinary programme is now explicitly from week 1.
const currentProof={
  r:"c615d147dc186f34a4b58cc4f8843959ae6902dafa563beda5f8c1dc85863a2f",
  t:"f954a7c6da570d14c7a265af5a28552296c985c3a16ed6724965a8967cebbdd0",
};
function check(pages,parts) {
  const proofs={};
  for(const key of parts) {
    const actual=typeof pages[key]==="string"&&hash(randabergTysvaerEvidence(pages[key],key));
    if(!actual||![proof[key],currentProof[key]].includes(actual)) throw Error("Reviewed Randaberg/Tysvær visible edition changed: "+key);
    proofs[key]=actual;
  }
  return proofs;
}
export function randabergTysvaerParts(id,kind,today) {
  return kind==="hours"&&today>ordinaryThrough?[]:keys[id][kind];
}
const labels={
  r:["Publikumsbad – publisert juleprogram","Siste innslipp ikke bekreftet"],
  t:["Bading – publisert juleprogram, forhåndsbestilling påkrevd"],
};
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const family="Familiebading", mixed="Familiebading/mosjonssvømming", adult="Mosjonssvømming fra 18 år";
const finish="Opp av vannet 15 minutter før dagens stengetid.";
const rMon=[span(660,930,family),span(1140,1200,mixed),span(1200,1245,adult+". "+finish,true)];
const rTue=[span(660,1125,mixed+". "+finish)];
const rWed=[
  span(380,480,adult,true),span(480,570,mixed),
  span(570,630,"Pensjonistsvømming i 25 m basseng, babybading uten instruktør i barnebassenget.",true),
  span(660,840,mixed),span(1020,1170,family),span(1170,1245,adult+". "+finish,true),
];
const rSun=[span(600,900,family),span(900,945,mixed+". "+finish)];
const tDay=[span(660,1080,"Bestill en badetid på forhånd; ikke løpende innslipp.")];
const tWed=[
  span(390,690,"Morgenbad. Forhåndsbestilling påkrevd."),
  span(690,1080,"Bestill en badetid på forhånd; ikke løpende innslipp."),
];
const holiday={
  r:[
    ["2026-12-21","2026-12-21",rMon],["2026-12-22","2026-12-22",rTue],
    ["2026-12-23","2026-12-23",rWed],["2026-12-24","2026-12-26",[]],["2026-12-27","2026-12-27",rSun],
    ["2026-12-28","2026-12-28",rMon],["2026-12-29","2026-12-29",rTue],["2026-12-30","2026-12-30",rWed],
    ["2026-12-31","2027-01-01",[]],
    ["2027-01-02","2027-01-02",[span(600,900,"Familiebading. To baner reservert RIL svømming kl. 10–11."),rSun[1]]],
    ["2027-01-03","2027-01-03",rSun],
  ],
  t:[
    ["2026-12-23","2026-12-23",tWed],["2026-12-24","2026-12-26",[]],["2026-12-27","2026-12-29",tDay],
    ["2026-12-30","2026-12-30",tWed],["2026-12-31","2026-12-31",[]],["2027-01-01","2027-01-02",tDay],
  ],
};
const booked=interval=>({...interval,restricted:true,publicBookable:true});
const tMorning=booked(span(390,690,"Morgenbad for alle aldre. Tre svømmebaner; stupetårnet er stengt. Forhåndsbestilling påkrevd."));
const tFamily=(start,end)=>booked(span(start,end,"Familiebading. Forhåndsbestilling påkrevd."));
const tAdult=(start,end)=>span(start,end,"Voksentid fra 16 år. Forhåndsbestilling påkrevd.",true);
const regular={
  r:[
    [span(1140,1200,mixed),span(1200,1245,adult+". "+finish,true)],[],
    rWed,[],[span(900,1170,family),span(1170,1245,adult+". "+finish,true)],
    [span(600,900,"Familiebading. To baner reservert RIL svømming kl. 10–11."),rSun[1]],rSun,
  ],
  t:[
    [],[],[tMorning,tFamily(960,1140),tAdult(1140,1230)],[tFamily(960,1140),tAdult(1140,1230)],
    [tMorning,tFamily(960,1110),tAdult(1110,1230)],[tFamily(720,1080)],[tFamily(660,1080)],
  ],
};
const regularLabels={r:["Publikumsbad – ordinær åpningstid",labels.r[1]],t:["Bading – ordinær åpningstid, forhåndsbestilling påkrevd"]};
function programme(id,source,extended=false) {
  const [validFrom,validTo]=dates[id];
  const base={validFrom,validTo,week:Array(7).fill(null),notes:[],source};
  const [water,entry]=labels[id];
  const result={hours:[
    {kind:"swim",label:water,facilityOnly:true,...base},
    ...(entry?[{kind:"entry",label:entry,...base}]:[]),
  ],exceptions:holiday[id].flatMap(([from,to,intervals])=>[
    {kind:"swim",label:water,from,to,intervals:extended&&id==="t"?intervals.map(booked):intervals},
    ...(entry?[{kind:"entry",label:entry,from,to,...(intervals.length?{unconfirmed:true}:{intervals:[]})}]:[]),
  ])};
  if(extended){
    const [regularWater,regularEntry]=regularLabels[id];
    const common={validFrom:ordinaryFrom,validTo:ordinaryThrough,source,notes:[]};
    result.hours.push({kind:"swim",label:regularWater,facilityOnly:true,week:regular[id],...common});
    if(regularEntry)result.hours.push({kind:"entry",label:regularEntry,week:Array(7).fill(null),...common});
  }
  return result;
}
const newer=(time,source)=>Number.isFinite(Date.parse(time))&&!(Date.parse(source?.checkedAt??"")>=Date.parse(time));
export function applyRandabergTysvaerHours(id,pages,section,checkedAt) {
  const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(checkedAt));
  const [from,to]=dates[id];
  if(day<"2026-12-11"||day>ordinaryThrough) return false;
  const evidence=check(pages,keys[id].hours);
  const extended=day>=reviewedFrom&&evidence[id]===currentProof[id];
  if(!extended&&day>to)return false;
  const reviewedTo=extended?ordinaryThrough:to;
  const previous=section.sources.hours;
  if(!newer(checkedAt,previous)||section.closure||section.holidays.length) return false;
  const owned=section.exceptions.filter(rule=>labels[id].includes(rule.label));
  const independent=section.exceptions.filter(rule=>!labels[id].includes(rule.label));
  const support=section.sources.hoursSupplement;
  if(section.hours.length||owned.length||previous.checkedAt) {
    if(!Number.isFinite(Date.parse(previous.checkedAt))||!isDeepStrictEqual(previous,stamp(id,previous.checkedAt))) return false;
    const before=[programme(id,previous),programme(id,previous,true)];
    if(!before.some(p=>isDeepStrictEqual(section.hours,p.hours)&&isDeepStrictEqual(owned,p.exceptions))||
      !extended&&isDeepStrictEqual(section.hours,before[1].hours)||
      !isDeepStrictEqual(support,id==="t"?{url:src.tb,checkedAt:previous.checkedAt}:undefined)) return false;
  } else if(support!==undefined||!isDeepStrictEqual(previous,sentinel(id))) return false;
  if(independent.some(rule=>rule.from<=reviewedTo&&rule.to>=from&&(!rule.kind||["swim","entry"].includes(rule.kind)))) return false;
  const source=stamp(id,checkedAt);
  const after=programme(id,source,extended);
  section.hours=after.hours;
  section.exceptions=[...independent,...after.exceptions];
  section.sources={...section.sources,hours:source,...(id==="t"&&{hoursSupplement:{url:src.tb,checkedAt}})};
  return true;
}

const notes={
  r:[
    "Innendørs hovedbasseng 25 m, 1,2–3,8 m dypt og ca. 28 °C. Barnebasseng 30–50 cm dypt, ca. 34 °C. Badstue og stup; 5 m-tårnet er stengt under kombinert familie- og mosjonsbading.",
    "Ved kombinert familie- og mosjonsbading settes vanligvis ca. to til tre baner eller soner av til mosjon etter behov. Ingen garanti om ledige baner. Mosjonsbading for voksne er fra 18 år. I pensjonist-/babyøkten er 25 m-bassenget for pensjonister og barnebassenget for baby/småbarn med voksen; ingen babyinstruktør.",
    "Badehette er påbudt, og barn under 3 år må bruke badebleie. Fra fylte 10 år kan svømmedyktige barn bade alene; andre barn må ha med en badende voksen over 18 år. Kontakt personalet om tilrettelegging med garderoben.",
    "Publiserte enkeltbilletter: voksen fra 18 år 70 kr, barn/student/honnør/ikke-badende 50 kr. Barn 0–9 år folkeregistrert i Randaberg bader gratis med barnas badekort og betalende, badende voksen. Billetten varer 90 minutter inkludert garderobetid; armbåndsavgift for nye periodebilletter er ikke en avgift på enkeltbilletten.",
    "Resepsjonen stenger vanligvis ca. 45 minutter før stengetid. Onsdag er den også stengt 06.30–08.00 og 09.45–11.00. Dette gir ikke et eksakt siste innslipp. Alle må opp av vannet 15 minutter før hallen stenger. Se arrangørens juleprogram.",
  ],
  t:[
    "Innendørs 25 m hovedbasseng på 30 °C og barnebasseng på 34 °C med strandsone og egen sklie. Tidtatt vannsklie, stup fra 1, 3 og 5 m, vanngrotte og massasjedusj. Felles badstue med kald dusj ved siden av, familiegarderobe og elektroniske skap. Bassengløft eller tilrettelagt dusj er ikke bekreftet.",
    "På ordinært morgenbad beskriver operatøren tre mosjonsbaner i 25 m-bassenget, mens stup er stengt. Det bekrefter ikke plass eller en bestemt bane i juleprogrammet. Voksentid beskrives som fra 16 år, barn og familier har andre økter. Svømmekurs arrangeres separat av Haugesund svømmeklubb.",
    "Bestill konkret badetid på nett eller i eBillett før ankomst. Billetten gir 90 minutter i anlegget inkludert garderobe og dusj; den gir ikke 90 minutter i vannet. Også kontantbetaling krever forhåndsbestilling og koster 4 kr ekstra per billett.",
    "Enkeltbilletter prises etter produkt i bestillingen; ingen sammenlignbar fast voksenpris er bekreftet. Operatørens klippekort (13 besøk) 1 200 kr voksen/800 kr barn-honnør og årskort 3 700/2 500 kr er separate produkter som kjøpes i billettluken.",
  ],
};
const links={
  r:[
    ["Randaberghallen: barnas badekort",src.rc],
    ["Randaberghallen: bassengfoto (Foto: Randaberghallen)","https://landsbyenrandaberg.no/wp-content/uploads/2024/07/Randaberghallen.jpg"],
    ["Randaberghallen: bildekilde, Landsbyforeningen","https://landsbyenrandaberg.no/idrett-og-aktivitet/"],
  ],
  t:[
    ["Tysværtunet: juleprogram",src.t],["Tysværtunet: fasiliteter",src.tf],["Tysværtunet: badets priser og periodekort",src.tp],
    ["Tysværtunet: familiebading og offisielt foto","https://tysvertunet.kulturhus.no/bading-yj2d9w"],
    ["Tysværtunet: skumringstime og offisielt foto","https://www.tysvertunet.kulturhus.no/bading-he53jf"],
  ],
};
const amenities={r:{sauna:"r",divingTower:"r"},t:{sauna:"tf",divingTower:"tf",classes:"tf"}};

export function applyRandabergTysvaerFacts(id,pages,section,checkedAt) {
  check(pages,keys[id].facts);
  const source=factsSource(id,checkedAt);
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
  if(!section.pools.length&&newer(checkedAt,section.sources.facts)) {
    section.pools=poolFacts(id,source);
    section.sources={...section.sources,facts:source};
    changed=true;
  }
  for(const [name,key] of Object.entries(amenities[id])) if(section.amenities[name]?.available==null&&newer(checkedAt,section.amenities[name]?.source)) {
    section.amenities={...section.amenities,[name]:{available:true,source:{url:src[key],checkedAt}}};
    changed=true;
  }
  return changed;
}
