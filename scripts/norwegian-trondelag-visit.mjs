import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { nordicTicketReviews, recordNordicTicket } from "./nordic-reviewed-tickets.mjs";

const d="https://dampsaga-bad.no/";
const l="https://www.levangerarena.no/";
const ds="https://www.steinkjer.kommune.no/tjenester/barnehage-og-skole/skole/ferie-og-fridager-i-skolen-skoleruta/";
const m="https://www.melhus.kommune.no/tjenester/";
const g=m+"kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/gimse-svommehall";
export const trondelagSources={
  d, dp:"https://admin.dampsaga-bad.no/vare-bassenger", dn:d+"nytt", ds,
  t:l+"aapningstider/", tp:l+"aktiviteter/svomming-bading/", tf:l+"priser/",
  g, gs:m+"barn-og-opplaering/skole/skoleruta-planleggingsdager-for-sfo-og-barnehager",
};
const blank=()=>Array.from({length:7},()=>null);
const dates={
  d:["2026-12-23","2027-01-01"], t:["2026-12-11","2027-01-04"], g:["2026-12-11","2027-04-30"],
};
const venues=new Map([
  ["no-dampsaga-bad-gym",["d","5006","Sagmesterveien 2B, 7725 Steinkjer",d,"Dampsaga Bad & Gym",[64.018,11.489]]],
  ["no-tronderhallen",["t","5037","Høgskolevegen 5, 7600 Levanger",trondelagSources.tp,"Levanger Arena",[63.7535936,11.30829]]],
  ["no-gimse-svommehall",["g","5028","Gammelbakkan 17",g,"Melhus kommune",[63.2855619,10.2629518]]],
]);
// The last publication had no pool list. Accept reviewed Levanger and Gimse lists
// as well, while still rejecting changed dimensions, names or attribution.
function reviewedPools(key, pools) {
  if (isDeepStrictEqual(pools, [])) return true;
  if (key === "g") return isDeepStrictEqual(pools, [{name:"Svømmebasseng",kind:"leisure",length:12.5}]);
  if (key === "d" && Array.isArray(pools)) {
    const source=d+"vare-bassenger";
    const basin=(name,kind,depth,temperature,length)=>({name,...(kind&&{kind}),depth,temperature:[temperature,temperature],...(length&&{length}),temperatureSource:{url:source}});
    return pools.every(pool=>Number.isFinite(Date.parse(pool.temperatureSource?.checkedAt ?? ""))) &&
      isDeepStrictEqual(pools.map(pool=>({...pool,temperatureSource:{url:pool.temperatureSource?.url}})),[
        basin("25 m svømmebasseng","lap",[0.9,3.6],28,25),
        basin("Opplæringsbasseng","teaching",[0.75,0.75],31),
        basin("Lekebasseng","leisure",[0,0.9],31),
        basin("Varmebasseng","leisure",[0.9,1.6],34),
        basin("Heve/senkebasseng",undefined,[0,1.6],34),
        basin("Babybasseng","leisure",[0.2,0.2],34),
        basin("Aktivitetsbasseng","leisure",[1.3,1.3],31),
      ]);
  }
  if (key !== "t" || !Array.isArray(pools)) return false;
  const reviewed = (name, kind, temperature, length) => ({
    name, kind, temperature, ...(length && {length}),
    temperatureSource: {url:trondelagSources.tp},
  });
  return isDeepStrictEqual(pools.map(pool => ({
    ...pool, temperatureSource: {url:pool.temperatureSource?.url},
  })), [
    reviewed("Lengdebasseng", "lap", 28, 25),
    reviewed("Opplæringsbasseng med strandsone", "teaching", 34, 12.5),
    reviewed("Stupebasseng", "diving", 28),
    reviewed("Boblebad", "leisure", 33),
  ]);
}
export function trondelagVenue(market, facility, section) {
  const match=venues.get(facility.id);
  if (!match || market!=="no" || section.id!==facility.id || facility.sections.length!==1 ||
      facility.municipalityCode!==match[1] || facility.operator!==match[4] || facility.hotel || facility.upcoming ||
      section.environment!=="indoor" || section.reservationOnly || section.memberSwimming ||
      section.statusRequired || section.outdoorStatusRequired ||
      section.address!==match[2] || section.website!==match[3] || !isDeepStrictEqual(section.location,match[5]) ||
      !reviewedPools(match[0],section.pools) || section.poolCount !== undefined) return undefined;
  return match[0];
}

// These source editions were reviewed together on 11 December. Pin visible
// content, not volatile markup, to fail closed on changed wording, additions
// (including plain paragraphs) and notices adjacent to the owned content.
const targetFor=key=>key.startsWith("t")?"#fl-main-content":"main";
const clean=x=>x.replace(/\s+/gu," ").trim();
const blocks="article,aside,blockquote,dd,div,dl,dt,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul";
export function trondelagEvidence(html,key) {
  const $=load(html ?? "");
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  const scope=$(targetFor(key));
  if(scope.length!==1) throw Error("Trøndelag source content identity");
  const direct=node=>clean($(node).contents().filter((_,x)=>x.type==="text" ||
    (x.type==="tag"&&!$(x).is(blocks)&&!$(x).find(blocks).length)).text());
  const outside=scope.prev().add(scope.next()).filter("aside,section,article,[role=alert],.message-block")
    .add($("body [role=alert]").filter((_,node)=>!$(node).closest(targetFor(key)+",header,nav,footer").length));
  const inBody = x=>!$(x).closest("header,nav,footer").length;
  const text = scope.add(scope.find(blocks)).add(outside).add(outside.find(blocks)).toArray()
    .filter(inBody).map(direct).filter(Boolean);
  // A notice may consist of a schedule poster, with no visible text node.
  const media = "img,picture source,iframe,embed,object,video";
  const signals = scope.find(media).add(outside.filter(media)).add(outside.find(media)).toArray().filter(inBody)
    .map(node=>[node.name,...["src","srcset","data-src","data-srcset","poster","data","alt","aria-label"].map(key=>clean(node.attribs[key]??""))]);
  return JSON.stringify([text,signals]);
}
const sha=s=>createHash("sha256").update(s).digest("hex");
const proof={
  "d": "18fa9215a833ed22bbb9753e0be70a113b8b6f950e29522b7d7a7d3b9261e67e",
  "dp": "70c7112465f591bcc770c8cba204f80f99dcfe1f9f61b20a60f90556943e2515",
  "dn": "c5f066625026e37451e2f28a667ec01a8daa6fdd3f06cf4d4103dccf028604c9",
  "t": "365f9ec99231ede446fa120704759f3785f39519220bbc0ed4cec7e5b0a88c14",
  "tp": "5c86462d1b4cc58bdf098c330cb92fc54d17c8a089552bdbcbd3feb3a5a8fe2b",
  "tf": "83bb7863f326749dcbcc3d40ac419a827b4819631d2e29706b233a31ee4810cd",
  "g": "d87b94af7915b91a8ad7f0f044ab89c1c28383a4e87e8ff0c1ec77a0ea8b142a",
  "gs": "f8bf74fbb4f6595a9d3a07a566887852a8d6af7c6f49ed6070d7b16cf161f06f"
};
const hoursKeys={d:["d"],t:["t"],g:["g","gs"]};
const factKeys={d:["d","dp","dn"],t:["tp","tf"],g:["g"]};
// Levanger removed the expired 16 December special row. The remaining
// holiday programme and the ordinary seven-day swim table are unchanged.
const levangerFrom="2026-12-31",levangerThrough="2027-01-31";
const levangerProof={
  t:"b7ca494b9ef6a388891ef7f73ed98d2c0055d304512a4599ba9f82257ae98c96",
  tf:"5a1ebbe9133dfb14265a7056ff65cf12d3f4c8c1d01643d85f1c5aab8c284143",
};
const currentLevanger=(id,stamp)=>id==="t" && Date.parse(stamp)>=Date.parse(levangerFrom);
const currentDampsaga=(id,stamp)=>id==="d" && Date.parse(stamp)>=Date.parse("2026-12-31");
const dateRange=(id,stamp)=>currentLevanger(id,stamp)?[levangerFrom,levangerThrough]:
  currentDampsaga(id,stamp)?["2026-12-23","2027-01-31"]:dates[id];
const dampsagaFooter="ÅPNINGSTIDER:Gjelder utenfor ferie- og høytidsperioder – se egne åpningstider for ferie og høytider.BAD: Man, Ons og Tor: 10-20 Tir og Fre: 6:30-20 Lør og Søn: 10-17Alle må opp av vannet 30 min. før stengetid.Dampen Helse • Gym: Alle dager: 05-23 LILLE MY: Man: 10-17 Tir-Fre: 10-18 Lør: 11-15";
export function dampsagaFooterAccepts(html) {
  const $=load(html??"");
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  const footer=$("footer");
  const text=clean(footer.text());
  return footer.length===1 && text.slice(text.indexOf("ÅPNINGSTIDER:"))===dampsagaFooter;
}
const currentHoursKeys=(id,stamp)=>currentDampsaga(id,stamp)?["d","dn","ds"]:hoursKeys[id];

export function trondelagAccepts(key,html,checkedAt) {
  if(key==="ds") return typeof html==="string" && sha(trondelagEvidence(html,key))==="42a2973d210368b89a06e19260bfa3533dee0e3b9f8d6f41b9e5e4ce8155c42f";
  if(key==="d" && currentDampsaga(key,checkedAt) && !dampsagaFooterAccepts(html)) return false;
  const expected=levangerProof[key]&&Date.parse(checkedAt)>=Date.parse(levangerFrom)?levangerProof[key]:proof[key];
  return typeof html==="string" && sha(trondelagEvidence(html,key))===expected;
}
export const trondelagParts = (id,kind,today) => kind==="hours" ? (today<=dateRange(id,today)[1]?currentHoursKeys(id,today):[]) : factKeys[id];
function check(pages,keys,checkedAt) {
  for(const key of keys) if(!trondelagAccepts(key,pages[key],checkedAt)) throw Error("reviewed visible edition changed: "+key);
}
function range(start,end,note) {return note?{start,end,note}:{start,end};}
const weekT=[
  [range(780,1200)],[range(390,1200)],[range(540,1200)],[range(780,1200)],
  [range(390,540),range(780,1200)],[range(540,960)],[range(540,960)],
];
const slot=[
  range(1020,1065),
  range(1080,1125),
  {...range(1140,1185,"Pulje 19–20; ikke adgang for barn."),restricted:true},
];
const weekG=[[],slot,slot,slot,[],[],[]];
const weekD=blank();
const ordinaryD=[ [range(600,1170)],[range(390,1170)],[range(600,1170)],[range(600,1170)],[range(390,1170)],[range(600,990)],[range(600,990)] ];
const holiday={
  d:[
    ["2026-12-23","2026-12-26"],["2026-12-27","2026-12-30",600,990],["2026-12-31","2027-01-01"],
  ],
  t:[
    ["2026-12-16","2026-12-16",720,1200],["2026-12-21","2026-12-21",540,1200],
    ["2026-12-22","2026-12-22",390,1200],["2026-12-23","2026-12-23",540,1080],["2026-12-24","2026-12-26"],
    ["2026-12-27","2026-12-30",540,960],["2026-12-31","2027-01-01"],["2027-01-02","2027-01-03",540,960],
    ["2027-01-04","2027-01-04",540,1200],
  ],
  g:[["2026-12-23","2027-01-04"],["2027-02-22","2027-02-26"],["2027-03-22","2027-03-29"]],
};
const labels=["Publikumsbad – publisert program","Siste innslipp ikke bekreftet"];
const rooms={
  d:[
    "Juleprogrammet gjelder badet; siste innslipp er ikke oppgitt. Alle må opp av vannet 30 minutter før stenging. Treningssenteret har egen drift.",
  ],
  t:[
    "Tidene gjelder svømmehallen, ikke klatring eller resepsjon. Siste innslipp og tid for oppstigning er ikke bekreftet av operatøren.",
  ],
  g:[
    "Tre puljer tirsdag–torsdag. Puljen inkluderer 15 minutter til å dusje og skifte etter at du går opp av vannet. Ingen adgang for barn i tredje pulje. Siste innslipp er ikke oppgitt.",
  ],
};
function canWrite(source,previous) {
  return Number.isFinite(Date.parse(source.checkedAt)) &&
    !(Date.parse(previous?.checkedAt ?? "")>=Date.parse(source.checkedAt));
}
export function trondelagProgramme(id,source) {
  const [validFrom,validTo]=dateRange(id,source.checkedAt);
  const ordinaryDampsaga=currentDampsaga(id,source.checkedAt);
  const exceptions=currentLevanger(id,source.checkedAt)?holiday[id].filter(([,to])=>to>=validFrom):holiday[id];
  const unknown=ordinaryDampsaga?labels.map((label,i)=>({kind:i===0?"swim":"entry",label,from:"2027-01-02",to:"2027-01-04",unconfirmed:true})):[];
  return {hours:[
    {kind:"swim",label:labels[0],facilityOnly:true,week:{d:ordinaryDampsaga?ordinaryD:weekD,t:weekT,g:weekG}[id],validFrom,validTo,notes:[],source},
    {kind:"entry",label:labels[1],week:blank(),validFrom,validTo,notes:[],source},
  ],exceptions:[...exceptions.flatMap(([from,to,start,end])=>[
    {kind:"swim",label:labels[0],from,to,intervals:start===undefined?[]:[range(start,end)]},
    {kind:"entry",label:labels[1],from,to,...(start===undefined?{intervals:[]}:{unconfirmed:true})},
  ]),...unknown]};
}
export function applyTrondelagHours(id,pages,section,checkedAt) {
  const source={url:trondelagSources[id],checkedAt};
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(checkedAt));
  const [validFrom,validTo]=dateRange(id,checkedAt);
  if(today<"2026-12-11"||today>validTo) return false;
  check(pages,currentHoursKeys(id,checkedAt),checkedAt);
  const previous = section.sources?.hours;
  if (!canWrite(source,previous)) return false;
  const owned = section.exceptions.filter(rule=>labels.includes(rule.label));
  const independent = section.exceptions.filter(rule=>!labels.includes(rule.label));
  if (section.hours.length || owned.length) {
    if (previous?.url !== source.url || !Number.isFinite(Date.parse(previous.checkedAt))) return false;
    const prior = trondelagProgramme(id,previous);
    // A public caption and source URL are not ownership. Refresh only the exact last programme.
    if (!isDeepStrictEqual(section.hours,prior.hours) || !isDeepStrictEqual(owned,prior.exceptions)) return false;
    if (currentDampsaga(id,previous.checkedAt) && !isDeepStrictEqual(section.sources.hoursSupplement,{url:ds,checkedAt:previous.checkedAt})) return false;
    if (id === "g" && !isDeepStrictEqual(section.sources.hoursSupplement,{url:trondelagSources.gs,checkedAt:previous.checkedAt})) return false;
  }
  if(independent.some(rule=>rule.from<=validTo&&rule.to>=validFrom && (!rule.kind||["swim","entry"].includes(rule.kind)))) return false;
  const programme=trondelagProgramme(id,source);
  section.hours=programme.hours;
  section.exceptions=[...independent,...programme.exceptions];
  section.sources={...section.sources,hours:source,
    ...(id==="g"&&{hoursSupplement:{url:trondelagSources.gs,checkedAt}}),
    ...(currentDampsaga(id,checkedAt)&&{hoursSupplement:{url:ds,checkedAt}})};
  return true;
}

const visitorNotes={
  d:[
    "25 m svømmebasseng: 28 °C og 0,90–3,60 m dybde. Hovedbassenget har et eget stupeområde med brett på 1 og 3 m. Operatøren beskriver et område for mosjonssvømming; se egen baneplan.",
    "Opplæringsbasseng: 31 °C / 0,75 m; lekebasseng: 31 °C / 0–0,90 m; varmebasseng: 34 °C / 0,90–1,60 m. Heve-/senkebasseng: 34 °C / 0–1,60 m. De to opplærings-/kursbassengene er tilgjengelige når organisert aktivitet ikke pågår.",
    "Babybasseng: 34 °C / 0,20 m, vannsopp og liten sklie. Aktivitetsbasseng: 31 °C / 1,30 m. Bølgene er slått av inntil videre. Strømkanalen er ikke en 50 m svømmebane. Boblebad både inne og ute: 39 °C.",
    "Rullestolrampe i varmebassenget. To HC-garderober, og rullestol og flytevest til utlån. Dette bekrefter ikke adgangsløsningen ved de andre bassengene.",
    "Badstue fra 16 år. For de store skliene kreves både fylte 7 år og minst 120 cm. Barn under 10 må ha med en badende voksen; alene fra fylte 10 år hvis svømmedyktig.",
    "Kafé, svømmekurs og drop-in for bad. Dampen Helse og Gym er en egen operatør; felles billett er mulig.",
  ],
  t:[
    "Lengdebasseng 25 × 15,5 m, 28 °C, dybde 1,20–1,80 m. Opplæringsbasseng med strandsone 12,5 × 15,5 m, 34 °C, dybde 0–1,60 m. Stupebasseng 12 × 12,5 m, 28 °C og 4 m dypt; brett 1 m og plattformer 3 og 5 m.",
    "32 m vannsklie med bremsebasseng, Wibit-barnesklie og hinderløype i lengdebassenget i helger og ferier. Dette er ikke en garanti om ledige baner. Boblebad 33 °C, plass til seks.",
    "Badstue i både herre- og damegarderoben. Operatøren oppgir HC-garderober og personheiser, men angir ikke heis ned i et bestemt basseng.",
    "Kafé og badebutikk. Hydrohex-gruppetimer må bestilles på forhånd; dette er ikke et krav for ordinært svømmebesøk.",
    // The operator’s single-ticket rates are checked separately in admission.
  ],
  g:[
    "Innendørs skolebasseng på 12,5 m, dybde 0,90–3,90 m. Skolesvømming på dagtid er ikke åpent for publikum.",
    "Badstue tirsdag og torsdag for herrer, onsdag for damer. Bruk badehette eller vask håret før bading. Bleiebarn må bruke badebleie.",
    "Kommunens publiserte enkeltpriser: 50 kr voksen og 30 kr barn under 16 år. Barn har ikke adgang i siste pulje; kommunen oppgir ingen egen aldersgrense for denne puljen.",
  ],
};
const visitorLinks={
  d:[["Dampsaga: bilder og bassengoversikt","dp"],["Dampsaga: driftsmeldinger","dn"]],
  t:[["Trønderhallen: basseng, fasiliteter og bilder","tp"],["Trønderhallen: billettpriser","tf"]],
  g:[["Gimse: basseng, regler og kommunens foto","g"],["Melhus: skolerute og ferier","gs"]],
};
const provenAmenities={
  d:{sauna:"d",hotTub:"dp",accessible:"dp",cafe:"d",classes:"d"},
  t:{sauna:"tp",hotTub:"tp",accessible:"tp",classes:"tp",divingTower:"tp"}, g:{sauna:"g"},
};
export function applyTrondelagFacts(id,pages,section,checkedAt) {
  check(pages,factKeys[id],checkedAt);
  const source={url:trondelagSources[id==="t"?"tp":id],checkedAt};
  let changed=false;
  // This route already fetches the actual price document for its paired
  // visitor review. Reuse that verified evidence rather than waiting for
  // the separate daily ticket slot or making another HTTP request.
  if (currentLevanger(id,checkedAt)) {
    const [review]=nordicTicketReviews.get(section.id)??[];
    const current=section.admission?.[0];
    const freshSame=current && review && isDeepStrictEqual(current,{...review.offer,url:review.url,checkedAt:current.checkedAt}) &&
      Date.parse(checkedAt)-Date.parse(current.checkedAt)<12*60*60*1000;
    if (review?.url===trondelagSources.tf && !freshSame &&
        reviewedArticleFingerprint(pages.tf,review.url).digest===review.digest &&
        recordNordicTicket(section,review,{url:review.url,checkedAt},true)) changed=true;
  }
  if (canWrite(source,section.sources?.visit)) {
    const notes=[...new Set([...(section.visit?.notes ?? []),...rooms[id],...visitorNotes[id]])];
    const links=new Map((section.visit?.links ?? []).map(link=>[link.url,link]));
    for(const [title,key] of visitorLinks[id]) if(!links.has(trondelagSources[key]))
      links.set(trondelagSources[key],{title,url:trondelagSources[key]});
    if (notes.length!==(section.visit?.notes?.length ?? 0)||links.size!==(section.visit?.links?.length ?? 0)) {
      section.visit={...section.visit,notes,links:[...links.values()]};
      section.sources={...section.sources,visit:source};
      changed=true;
    }
  }
  for(const [key,evidence] of Object.entries(provenAmenities[id])) {
    const before=section.amenities?.[key];
    const amenitySource={url:trondelagSources[evidence],checkedAt};
    if(before?.available==null && canWrite(amenitySource,before?.source)) {
      section.amenities={...section.amenities,[key]:{available:true,source:amenitySource}};
      changed=true;
    }
  }
  return changed;
}
