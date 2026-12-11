import { createHash } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const norm = text => text.replace(/\s+/gu, " ").trim();
const hash = data => createHash("sha256").update(data).digest("hex");
const directory = "https://svomning.dk/haller/";
const poster = "https://gudhjemsvoemmehal.dk/wp-content/uploads/2026/12/Juleplakat-med-kaempe-blaeksprutte-725x1024.png";
const gudhjemRules = ["https://gudhjemsvoemmehal.dk/baderegler/", "Baderegler - Fonden Gudhjem Svmmehal - stbornholm",
  "ee3bab2a684cd65e0b1e42ab9d5a87a3ee0264a621f85fc8657a5c0375aed49d"];
const posterSha = "06d1fa5ae8da75a5bf67483b60118c8b6fb4fb9cc2ee97818a0204674fa1a2d6";
const r = {
  id: "dk-roenne-svoemmehal", name: "Rønne Svømmehal", address: "Højvangen 1, 3700 Rønne", location: [55.1112369,14.7163472],
  website: "https://ronnesvommehal.dk/", federation: 84,
  hours: ["https://ronnesvommehal.dk/", "Rønne Svømmehal", "a244c0101abccaed9d94c90f98abd07aa58d0f818a1a17b38b38c5ece0c6d82c"],
  facts: ["https://ronnesvommehal.dk/omos/faciliteter.html", "Faciliteter | Rønne Svømmehal", "d28a155f3355b87b113f1415883530027d289724a9dacc3bfb7a63b33be1b580"],
  prices: ["https://ronnesvommehal.dk/priser.html", "Priser | Rønne Svømmehal", "531bf5e0718bf0e18780900ffb7ab62575db8b5bd3dca9805c0d4fd30ad51ab9"],
};
const g = {
  id: "dk-gudhjem-svoemmehal", name: "Gudhjem Svømmehal", address: "Sportsvænget 16, 3760 Gudhjem", location: [55.2057655,14.9701703],
  website: "https://gudhjemsvoemmehal.dk/", federation: 48,
  hours: ["https://gudhjemsvoemmehal.dk/aabningstider/", "Åbningstider - Fonden Gudhjem Svmmehal - stbornholm", "1999d3a13374cbb597b1aec5e2d9b76c7f8c1cf55740c31efab11129da5f9c3c"],
  facts: ["https://gudhjemsvoemmehal.dk/faciliteter/", "Faciliteter - Fonden Gudhjem Svmmehal - stbornholm", "7400fe97db5f59a8426a5f85944dc3c569a8eac9d8c6687924aa74e6a3367311"],
  prices: ["https://gudhjemsvoemmehal.dk/priser/", "Priser - Fonden Gudhjem Svmmehal - stbornholm", "e1e818228e4caafaf7f0570067fd2421a25d81bd2ab83c8b3e4ae7a8b075a933"],
};
const labels = ["Morgensvømning", "Motionssvømning", "Familie / svømning og leg", "Pensionistsvømning", "For alle"];
const min = clock => Math.trunc(clock / 100) * 60 + clock % 100;
const row = (start, end, restriction) => start === null ? null : [{ start:min(start), end:min(end), ...restriction }];
const noAlways = { restricted:true, note:"Kun for pensionister i de angivne tider." };
const roster = {
  r: [
    [[600,900],[600,900],[600,900],[600,900],[600,900],[800,900],[900,1000]],
    [[],[2000,2045],[],[2000,2045],[],[],[]],
    [[],[],[],[],[1400,1645],[1000,1445],[1000,1445]],
    Array.from({length:7},(_,i)=>i<5?[1300,1345]:[]),
    [[1400,1645],[1800,1945],[1400,1645],[1800,1945],[],[],[]],
  ],
  g: [
    Array.from({length:7},(_,i)=>i<5?[600,900]:[]),
    [[1600,1845],[1900,2045],[1700,1845],[1500,1545],[1200,1445],[1000,1300],[1100,1300]],
    [[],[],[1500,1700],[],[],[1300,1545],[1300,1545]],
    [[],null,[],[],[900,1000],[],[]],
    [[],[],[],[],[],[],[]],
  ],
};
const gate = "Sidste indgang ikke bekræftet";
function programmes(venue, source) {
  const isR = venue === r;
  const period = { validFrom:"2026-10-19",validTo:isR?"2027-01-04":"2026-12-30" };
  const n = isR ? roster.r : roster.g;
  const notes = isR ? [
    ["Kun motionssvømning. Ordinær lørdag: hjemmesidens overskrift siger 08–09, tabellen 08–10. Kun fælles tid vises."],
    ["Aftensvømning er kun til motionssvømning."],
    ["Vandrutsjebane hører til badelandsprogrammet."], [],
    ["Offentlig svømning for alle. Rutsjebanen er lukket i dette program."],
  ] : [[],[],["Svømning, leg og vipper."],["Tirsdagens stjernemarkerede pensionistsvømning er ikke bekræftet."],[]];
  return [
    ...n.slice(0,isR?5:4).map((w,i)=>({kind:"swim", facilityOnly:true,label:labels[i],source,...period,
      week:w.map(v=>v?.length?row(...v,i===3?noAlways:undefined):v),notes:notes[i]})),
    {kind:"entry",label:gate,source,...period,week:Array(7).fill(null), notes:[
      isR ? "Billetsalget lukker 45 min før de annoncerede sluttider, 30 min om morgenen. Det er ikke en bekræftet adgangsgrænse for forudbetalte gæster."
        : "Billetsalget slutter en time før programmernes sluttid. Sidste indgang er ikke bekræftet.",
      ...(isR?["Opkald er normalt 15 min før lukketid. Morgensvømning og visse hverdagseftermiddage er undtaget; ved tvivl vises kun den tidligere, sikre del."]:[
        "Opkald fra bassinerne 15 minutter inden svømmehallens lukketid, undtagen ved morgensvømning. Svømmehallen skal forlades senest 15 minutter efter lukketid.",
      ]),
    ]},
  ];
}
function overrides(venue) {
  const groups = venue===r ? 5 : 4;
  const rules = [];
  const day = t => t>31 ? "2027-01-0"+(t-31) : "2026-12-"+(t);
  const closed = new Set([24,25,26,31,32]);
  if (venue===g) rules.push({from:"2026-12-14",to:"2026-12-25",unconfirmed:true});
  for (let d=venue===r?21:26; d<=(venue===r?35:30); d++) {
    const key=day(d);
    if (venue===r && closed.has(d)) {
      rules.push({from:key,to:key,intervals:[]}); continue;
    }
    const weekday = ![27,33,34].includes(d);
    const windows = venue===r ? [
      weekday?[[600,900]]:d===33?[[800,1000]]:[[900,1000]],
      [], [[weekday?900:1000,1445]], [], [],
    ] : [
      d>=28?[[600,900]]:[],
      [d===26?[1000,1300]:d===27?[1200,1300]:[1600,1745]],
      [d<28?[1300,1545]:[1100,1500]], [],
    ];
    windows.slice(0,groups).forEach((list,i)=>rules.push({from:key,to:key,kind:"swim",label:labels[i],intervals:list.flatMap(pair=>row(...pair))}));
    rules.push({from:key,to:key,kind:"entry",unconfirmed:true});
  }
  return rules;
}
function exactVenue(v, { facility, section, source }) {
  const t=Date.parse(source.checkedAt);
  const through=v===r?"2027-01-04":"2026-12-30";
  if (!Number.isFinite(t) || date.format(t)<"2026-12-11" || date.format(t)>through || source.url!==v.hours[0] ||
    facility?.id!==v.id || facility.name!==v.name || facility.directory!==directory || facility.operator!=="" ||
    facility.municipality!=="Bornholm" || facility.municipalityCode!=="400" || facility.hotel || facility.upcoming ||
    facility.sections?.length!==1 || facility.sections[0]!==section || section.id!==v.id || section.name!==v.name ||
    section.website!==v.website || section.address!==v.address || !equal(section.location,v.location) ||
    section.environment!=="indoor" || section.memberSwimming || section.reservationOnly || section.statusRequired ||
    section.outdoorStatusRequired || section.closure || section.holidays?.length!==0 || section.notices?.length!==0 ||
    section.sources.hoursSupplement || section.sources.specialHours ||
    (!equal(poolSignature(section.pools),[["25 m bassin","lap",25]]) && !equal(poolSignature(section.pools),poolSignature(factsPools(v)))) ||
    section.pools.some(p=>p.restricted || p.swimLength!==undefined || (p.quantity??1)!==1 || (p.name==="25 m bassin" && p.lanes!==6))) {
    throw Error("Bornholm reviewed site identity or calendar edition changed");
  }
  const old=section.sources.hours;
  const blank=old?.checkedAt==="" && old.url===v.website && section.hours.length===0 && section.exceptions.length===0;
  const owned=old?.url===source.url && Number.isFinite(Date.parse(old.checkedAt)) && Date.parse(old.checkedAt)<=t &&
    equal(section.hours,programmes(v,old)) && equal(section.exceptions,overrides(v));
  if (!blank && !owned) throw Error("Bornholm existing independently dated programme or closure needs review");
}
const poolSignature = pools => pools.map(p=>[p.name,p.kind,p.length]);
const factsPools = v => v===r ? [
  {name:"25 m bassin",kind:"lap",length:25}, {name:"Springbassin",kind:"diving"}, {name:"Børnebassin",kind:"leisure"},
] : [{name:"25 m bassin",kind:"lap",length:25}];

async function fetchExact(url, format, fetchImpl) {
  const mime = format==="bytes" ? "image/png" : "text/html";
  const response = await fetchSourceResponse(url, {signal:AbortSignal.timeout(9000),headers:{accept:mime}}, (dest,opts)=>{
    if (dest.href!==url) throw Error("Bornholm official source redirected");
    return fetchImpl(dest.href,opts);
  });
  if (response.status!==200 || response.url!==url || (response.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!==mime) {
    await response.body?.cancel();
    throw Error("Bornholm exact source edition unavailable");
  }
  return readSourceResponse(response,format);
}
export function bornholmEdition(html) {
  const $=load(html);
  const head=$("head"), title=head.find("title"), canonical=head.find("link[rel~=canonical i]");
  const styles=$("style").toArray().map(n=>norm($(n).text()));
  $("script,style,template").remove();
  const body=$("body"), keys=["src","srcset","data-src","data-srcset","data","poster","alt","href"];
  const items=body.find("a[href],img,source,object,iframe,video,embed").toArray().map(n=>[n.name,...keys.map(k=>n.attribs[k]??"")]);
  const structure=body.find("*").toArray().map(n=>[n.name,...["class","role","style","aria-hidden"].map(k=>n.attribs[k]??""),Object.hasOwn(n.attribs,"hidden")]);
  return {
    title:title.length===1?title.text():"", canonical:canonical.length===1?canonical.attr("href"):"",
    malformed:head.find("base,meta[http-equiv=refresh i]").length>0,
    digest:hash(JSON.stringify([norm(body.text()),items,structure,styles])),
    posterLinks:items.filter(i=>i[0]==="img" && i[1]===poster).length,
  };
}
async function checkPage([url,title,digest], fetchImpl, requiresPoster=false) {
  const e=bornholmEdition(await fetchExact(url,"text",fetchImpl));
  if (e.malformed || e.title!==title || e.canonical!==url || e.digest!==digest || (requiresPoster && e.posterLinks!==1)) {
    throw Error("Bornholm reviewed page identity, timetable or competing visible content changed");
  }
}
function addFacts(v, section, stamp, factsOK, pricesOK) {
  const fixed = "2026-12-11T10:59:00.000Z";
  if (stamp < fixed) return;
  const source = {url:v.facts[0],checkedAt:fixed};
  if (factsOK) {
    const lap=section.pools[0];
    const priorTime=Date.parse(section.sources.poolMeasurements?.checkedAt);
    const base=lap.lanesSource?.url===directory+("haller_info.php?id="+v.federation+"&tilf=111");
    if (base && section.pools.length===1 && (!Number.isFinite(priorTime)||priorTime<Date.parse(fixed)) && lap.temperature===undefined && lap.temperatureApproximate===undefined && lap.temperatureMinimum===undefined) {
      section.pools = v===r ? [lap,{name:"Springbassin",kind:"diving"},{name:"Børnebassin",kind:"leisure",temperature:[32,32],temperatureSource:source}]
        : [{...lap,temperature:[28,28],temperatureSource:source}];
      section.sources.poolMeasurements=source;
    }
    for (const key of ["sauna","cafe","accessible",...(v===g?["divingTower"]:[])]) {
      if (section.amenities[key]?.available == null && !section.amenities[key]?.source) {
        section.amenities[key]={available:true,source};
      }
    }
    if (!section.sources.visit && section.visit?.notes?.length===0) {
      const notes = v===r ? [
        "Mobil trappe i 25 m bassinet ved pensionistsvømning; personlift er ikke bekræftet.",
        "Springbassinet er 3,80 m dybt. Svømmehallen har vipper, lille børnerutsjebane, pusleplads, sauna og cafeteria.",
      ] : [
        "25 × 12,5 m bassin. Der er 1 m vippe, 3 m udspringstårn, infrarød sauna, pusleplads og badetaburet.",
        "Der er rollator i dameomklædningen. Bassinlift er ikke bekræftet. Varmtvandsbassinet omtales som et projekt, ikke en åben facilitet.",
      ];
      section.visit={notes,links:[...section.visit.links,{title:"Faciliteter og billeder",url:v.facts[0]}]};
      section.sources.visit=source;
    }
  }
  if (pricesOK && v===r) for (const key of ["classes","babysim"]) {
    if (section.amenities[key]?.available == null && !section.amenities[key]?.source) {
      section.amenities[key]={available:true,source:{url:v.prices[0],checkedAt:fixed}};
    }
  }
  if (pricesOK && !section.admission?.length) {
    section.admission=[{url:v.prices[0],checkedAt:fixed,title:"Entré til svømmehallen",scope:"Offentlig svømning",
      prices:v===r?["Voksen 75 DKK; 60 DKK på hverdage uden for skoleferier og helligdage.","Barn til og med 15 år 55 DKK; 40 DKK på samme hverdage."]:["Voksen fra 15 år 50 DKK.","Barn 3–14 år 35 DKK. Under 3 år gratis med en voksen."],
      terms:v===r?["Klippekort og årskort kan bruges alle dage. SaunaGus og hold har særskilte priser."]:["Børn skal være under opsyn. Pensionistprisen gælder kun i pensionisttimerne."]}];
  }
}

export const bornholmPools=[r,g].map(v=>({id:v.id,url:v.hours[0],async collect(context) {
  exactVenue(v,context);
  await checkPage(v.hours,context.fetchImpl,v===g);
  if (v===g) {
    await checkPage(gudhjemRules,context.fetchImpl);
    if (hash(await fetchExact(poster,"bytes",context.fetchImpl))!==posterSha) throw Error("Gudhjem official Christmas poster changed");
  }
  const [facts,prices]=await Promise.allSettled([checkPage(v.facts,context.fetchImpl),checkPage(v.prices,context.fetchImpl)]);
  addFacts(v,context.section,context.source.checkedAt,facts.status==="fulfilled",prices.status==="fulfilled");
  return {hours:programmes(v,context.source),exceptions:overrides(v)};
}}));
