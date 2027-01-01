import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const telemarkSources = {
  k:"https://www.kragero.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrett/apningstider-svommehallen/",
  g:"https://www.skien.kommune.no/kultur-idrett-og-frivillighet/idrett/idrettsanlegg/gulsethallen/",
  op:"https://skienfritidspark.no/aktiviteter/haller-og-utleie/kommunale-haller",
};
const src = telemarkSources;
export const telemarkSchoolUrl="https://skien.kommune.no/skole-og-utdanning/skolerute/skoleaaret-2026-27/";
const profiles = new Map([
  ["no-kragero-svommehall",{key:"k",name:"Kragerø svømmehall",operator:"Kragerø kommune",municipality:"Kragerø",code:"4014",
    address:"Biørneveien 1, 3770 Kragerø",point:[58.8677759,9.4085182],website:src.k,
    reviewedPool:{name:"Treningsbasseng",length:25,kind:"lap"},poolSource:"https://backoffice.anleggsregisteret.no/map-search"}],
  ["no-gulset-svommehall",{key:"g",name:"Gulset svømmehall",operator:"Gulset svømmehall",municipality:"Skien",code:"4003",
    address:"Gulsetringen 165, 3727 Skien, Norge",point:[59.2136762,9.5531308],website:src.op,
    reviewedPool:{name:"Svømmebasseng",length:25,kind:"lap"},poolSource:"https://www.medley.no/stevne.aspx?stevneid=6214"}],
]);
// Kragerø's exact independent regional nominal range does not invalidate
// the original registry-owned measurement or the municipal hours route.
function exactTelemarkPools(v,pools) {
  if(same(pools,[v.reviewedPool])) return true;
  if(v.key!=="k"||pools.length!==1) return false;
  const proof=pools[0]?.temperatureSource,stamp=Date.parse(proof?.checkedAt);
  return proof?.url==="https://www.visittelemark.info/kragero/ting-a-gjore/kragero-svommehall-p514183" &&
    Number.isFinite(stamp)&&stamp>=Date.parse("2027-01-01T13:19:19.141Z") &&
    same(pools,[{...v.reviewedPool,temperatureRangeApproximate:[27,32],temperatureSource:{url:proof.url,checkedAt:proof.checkedAt}}]);
}
export function telemarkVenue(market,facility,section) {
  const v = profiles.get(facility.id);
  if (!v || market !== "no" || facility.sections.length !== 1 || facility.sections[0] !== section ||
      section.id !== facility.id || facility.name !== v.name || section.name !== v.name ||
      facility.operator !== v.operator || facility.municipality !== v.municipality || facility.municipalityCode !== v.code ||
      facility.hotel || facility.upcoming || section.environment !== "indoor" ||
      section.reservationOnly || section.memberSwimming || section.statusRequired || section.outdoorStatusRequired ||
      section.address !== v.address || section.website !== v.website || !same(section.location,v.point) ||
      section.poolCount !== undefined || section.pools.length &&
        (!exactTelemarkPools(v,section.pools) || section.sources.poolMeasurements?.url!==v.poolSource)) return undefined;
  return v.key;
}
const from = "2026-12-11", legacyThrough = "2027-01-10", currentThrough="2027-01-31";
const JanuaryReviewedAt="2026-12-31T17:02:00.000Z";
const currentEdition=checkedAt=>Date.parse(checkedAt)>=Date.parse(JanuaryReviewedAt);
export const telemarkThrough=checkedAt=>currentEdition(checkedAt)?currentThrough:legacyThrough;
const clock = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
export const telemarkInEdition=checkedAt=>{const day=clock.format(new Date(checkedAt));return day>=from&&day<=telemarkThrough(checkedAt);};
const clean = t => t.replace(/\s+/gu," ").trim();
const hash = text => createHash("sha256").update(text).digest("hex");
const fail = why => { throw Error("Telemark reviewed swim evidence: " + why); };
const one = (nodes,what) => nodes.length === 1 ? nodes : fail(what);
const headings = "h1,h2,h3,h4,h5,h6";
const blocks = "article,aside,blockquote,dd,div,figcaption,li,p,pre,section,summary,td,th," + headings;
function outsideNotices($,inside,key) {
  const dated = /\b(?:\d{1,2}\.\s*(?:desember|januar)|\d{1,2}[./]\d{1,2}|i dag|i morgen)\b/iu;
  const swim = /svømmehall|svømming|svømmebasseng|basseng|publikumsbad|(?<!\p{L})badet(?!\p{L})|innslipp/iu;
  const namedPool = {k:/kragerø(?:badet|\s+svømmehall)/iu,g:/gulsethallen|gulset\s+svømmehall/iu,op:/gulsethallen|gulset\s+svømmehall/iu}[key];
  const opening = /åpen|åpent|opnar|åpner|åpningstid|opningstid/iu;
  const clockTime = /(?:\bkl\.?\s*\d{1,2}|\b\d{1,2}[.:]\d{2})/iu;
  const range = /\b\d{1,2}(?:[.:]\d{2})?\s*(?:[-–—]|til|og)\s*\d{1,2}(?:[.:]\d{2})?\b/iu;
  const change = /steng|avlys|utgår|endret|oppdatert|korrig|ikke|ingen|innstilt|åpner igjen/iu;
  const waterOut = /\bopp\s+(?:av|fra)\s+(?:vannet|bassenget|bassengene)\b/iu;
  const auxiliary = /^(?:\d{1,2}\.\s*(?:desember|januar)\s*[:–-]?\s*)?(?:kiosk(?:en)?|kafé(?:en)?|parkering(?:en)?|kantine(?:n)?|sentralbord(?:et)?|resepsjon(?:en)?)(?:\s|:)/iu;
  const insideNodes = new Set(inside.toArray());
  for (const element of $("body").find(blocks).toArray()) {
    const node = $(element);
    if (insideNodes.has(element) || node.parents().toArray().some(parent => insideNodes.has(parent)) ||
        node.closest("nav,footer").length && !node.closest("[role=alert]").length) continue;
    // Mixed blocks can carry their own operative text next to nested prose.
    // Scan each node's own text and inline markup, not its unrelated block descendants.
    const text = clean(node.contents().filter((_,child) => child.type === "text" ||
      (child.type === "tag" && !$(child).is(blocks) && !$(child).find(blocks).length)).text());
    if (!text || (!opening.test(text) && !change.test(text) && !range.test(text) && !waterOut.test(text))) continue;
    let heading = clean(node.children(headings).first().text());
    for(let n=node,depth=0;!heading && n.length && depth<6;n=n.parent(),depth++) {
      if (n.is("body,main,header,nav,footer")) break;
      const previous=n.prevAll(headings).first();
      if(previous.length) { heading=clean(previous.text()); break; }
    }
    const combo = heading + " " + text;
    const named = namedPool.test(combo);
    if (auxiliary.test(text) || (auxiliary.test(heading) && !swim.test(text) && !namedPool.test(text) && !waterOut.test(text)) ||
        (key === "op" && !named)) continue;
    const poolContext = named || swim.test(combo);
    const datedContext = dated.test(combo);
    if (waterOut.test(text) ||
        (opening.test(text) && (clockTime.test(text) || range.test(text)) && (poolContext || datedContext)) ||
        (range.test(text) && dated.test(heading)) ||
        (change.test(text) && (datedContext || poolContext))) fail("a competing visible operational notice");
  }
}
export function telemarkVisibleEvidence(html,key) {
  const $ = load(html);
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,e) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")??"")).remove();
  const expected = {k:"Åpningstider i svømmehallen",g:"Gulsethallen",op:"Gulsethallen basseng"}[key];
  const heading = one($("main " + (key === "op" ? "h2" : "h1")).filter((_,e) => clean($(e).text()) === expected),"exact official pool heading");
  const scope = one(heading.closest(key === "op" ? "section" : "article"),"exact municipal pool block");
  $("br").replaceWith(" ");
  outsideNotices($,scope,key);
  const pictures = scope.find("img,picture source,iframe,embed,object,video").toArray().map(e =>
    [e.name,...["src","srcset","data-src","data-srcset","poster","data","alt"].map(k => {
      const value = clean(e.attribs[k] ?? "");
      if (e.name !== "iframe" || k !== "src" ||
          !value.startsWith("https://www.google.com/maps/embed/v1/place?")) return value;
      // A third-party map credential is not operational evidence. Keep
      // the map destination and every other attribute in the edition check.
      const map = new URL(value);
      map.searchParams.delete("key");
      return map.href;
    })]);
  const booking = key === "op" ? one(scope.find("a[href]").filter((_,e) => clean($(e).text()) === "Se ledig tid Gulsethallen basseng"),"exact Gulset pool operator link").attr("href") : "";
  if (key === "op" && booking !== "https://skienfritidspark.brp.exigo.no/gulsethallen-basseng") fail("operator links to another facility");
  return JSON.stringify([clean(scope.text()),pictures,booking]);
}
const reviewed = {k:"e58e3fafae7445d399b9efc80c413877f0932cd5ff0a3969fb6bc7e78b484695",g:"d2a466fcdeecf39f43c54cd03e9f81e46393da542186fedd77d35a6364982120",op:"51f8ff2d60b948c339f7a84e90ded171007cf8dfac5e07348c72073f54d3df3e"};
function verify(html,key) {
  if (typeof html !== "string" || hash(telemarkVisibleEvidence(html,key)) !== reviewed[key]) fail("official venue edition changed: " + key);
}
async function document(key,fetchImpl) {
  const url = key==="school"?telemarkSchoolUrl:src[key];
  const r = await fetchSourceResponse(url,{signal:AbortSignal.timeout(12000),headers:{accept:"text/html"}},
    (destination,options) => {
      if(destination.href !== url) fail("unreviewed source redirect");
      return fetchImpl(url,options);
    });
  if(r.status !== 200 || !/^text\/html(?:;|$)/iu.test(r.headers.get("content-type")??"")) {
    await r.body?.cancel();
    fail("municipal source unavailable");
  }
  return readSourceResponse(r,"text");
}
// Keep the municipality’s stricter URL and MIME checks for both consumers.
export function telemarkReader(fetchImpl) {
  const pages = new Map();
  return key => {
    if (!pages.has(key)) pages.set(key, document(key, fetchImpl));
    return pages.get(key);
  };
}
const interval = (start,end,note,restricted=false) => ({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const publicK = (start,end) => [interval(start,end)];
const kWeek = [
  [interval(900,960,"Kun pensjonister",true)],publicK(960,1200),
  [interval(1170,1260,"For kvinner over 18 år",true)],[interval(1170,1260,"For menn over 18 år",true)],
  publicK(960,1200),publicK(600,930),publicK(720,1020),
];
const gWeek = [0,1,2,3,4,5,6].map(i => [0,2,4].includes(i) ? [interval(960,1320)] : []);
const gEntry = gWeek.map(row => row.length ? [interval(960,1260)] : []);
const dates = {
  k:[
    ["2026-12-23","2026-12-26",[]],
    ["2026-12-27","2026-12-27",publicK(720,1020)],
    ["2026-12-28","2026-12-30",[interval(840,1080,"Hallens juleåpning; målgruppe er ikke bekreftet.",true)]],
    ["2026-12-31","2027-01-01",[]],
  ],
  // The venue names school holidays but does not bind this facility to a
  // dated school calendar. Withhold ordinary opens over the possible break.
  // The named public-holiday rule independently confirms the statutory days.
  g:[
    ["2026-12-19","2026-12-24",null],
    ["2026-12-25","2026-12-26",[]],
    ["2026-12-27","2026-12-31",null],
    ["2027-01-01","2027-01-01",[]],
    ["2027-01-02","2027-01-04",null],
  ],
};
const notes={k:[
  "Tidene er svømmehallens publiserte program; siste innslipp og oppstigning er ikke bekreftet.",
  "Mandag er for pensjonister. Onsdag kveld er for kvinner over 18 år, og torsdag kveld for menn over 18 år.",
],g:[
  "Bassengets publiserte åpningstid er 16–22. Innslipp og billettsalg stenger kl. 21, og alle må forlate hallen innen kl. 22. Tidspunkt for oppstigning fra bassenget er ikke oppgitt.",
  "De ordinære tidene er for publikum, ikke svømmeklubbens trening. Kommunen oppgir stengt i skoleferier og på helligdager; ikke alle særskilte datoer er bekreftet.",
]};
function programme(key,checkedAt,current=currentEdition(checkedAt)) {
  const source={url:src[key],checkedAt};
  const base={validFrom:from,validTo:current?currentThrough:legacyThrough,source};
  const swimLabel=key === "k" ? "Publisert program i svømmehallen" : "Publisert åpningstid for bassenget";
  const entryLabel=key === "k" ? "Siste innslipp ikke bekreftet" : "Publikum: siste innslipp";
  return {hours:[
    {kind:"swim",label:swimLabel,facilityOnly:true,week:key === "k" ? kWeek : gWeek,...base,notes:key === "k" ? [] : notes.g},
    {kind:"entry",label:entryLabel,week:key === "k" ? Array(7).fill(null) : gEntry,...base,notes:key === "k" ? notes.k : []},
  ],exceptions:(key==="g"&&current?[["2026-12-19","2027-01-04",[]]]:dates[key]).flatMap(([from,to,row]) => [
    {kind:"swim",label:swimLabel,from,to,...(row === null ? {unconfirmed:true} : {intervals:row})},
    {kind:"entry",label:entryLabel,from,to,...(row?.length === 0 ? {intervals:[]} : {unconfirmed:true})},
  ]),source,supplement:key === "g" ? {url:src.op,checkedAt} : undefined,calendar:key==="g"&&current?{url:telemarkSchoolUrl,checkedAt}:undefined};
}
function owns(section,key,checkedAt) {
  const old=section.sources.hours, stamp=Date.parse(old?.checkedAt);
  if(section.closure || section.holidays.length) return false;
  if(!section.hours.length && !section.exceptions.length && section.sources.hoursSupplement===undefined && section.sources.hoursCalendar===undefined &&
      same(old,{url:section.website,checkedAt:""})) return true;
  if(!Number.isFinite(stamp) || stamp>=Date.parse(checkedAt)) return false;
  return [false,true].some(current=>{
    const prior=programme(key,old.checkedAt,current);
    return same(old,prior.source) && same(section.sources.hoursSupplement,prior.supplement) &&
      same(section.sources.hoursCalendar,prior.calendar)&&same(section.hours,prior.hours)&&same(section.exceptions,prior.exceptions);
  });
}
const visit = {
  k:[
    "Voksen 95 kr per time, barn og pensjonister 62 kr per time, etter kommunens prisliste.",
    "Barn må være minst 10 år og svømmedyktige for å bade alene. Forelder må være med i bassenget for barn under 10 år eller barn som ikke kan svømme.",
    "Fellesbadet har også badstue; det gjelder også flere andre annonserte badegrupper. 28.–30. desember oppgir kommunen åpningstid, men ikke målgruppe.",
  ],
  g:[
    "Operatørens billettpriser: voksen 70 kr, barn 40 kr, barn 0–3 år gratis. Kommunens tabell merket 2025 oppgir 4–17 år for barnebillett og 18+ for voksen.",
    "Offentlig bading og svømmeklubbens trening har separate tider. Bestillingslenken er operatørens hallkalender, ikke bevis på en ledig bane eller krav om forhåndsbestilling.",
  ],
};
export async function collectTelemark(key,section,checkedAt,fetchImpl,readPage=telemarkReader(fetchImpl)) {
  const stamp=Date.parse(checkedAt), day=Number.isFinite(stamp) ? clock.format(new Date(stamp)) : "";
  if(day<from || day>telemarkThrough(checkedAt) || !owns(section,key,checkedAt)) return false;
  const keys=key==="k" ? ["k"] : ["g","op"];
  await Promise.all(keys.map(async k => verify(await readPage(k),k)));
  if(key==="g"&&currentEdition(checkedAt)){
    // Gulset explicitly closes in school holidays. The school year's
    // own calendar fixes the whole break and first following school day.
    const calendar=reviewedArticleFingerprint(await readPage("school"),telemarkSchoolUrl);
    if(calendar.digest!=="4291b4743ffc84fc88e02b7648332c64b3f5e830f0356eb67677a285d79341dd"||
       !calendar.text.includes("Første skoledag etter nyttår: tirsdag 5.januar.")||
       !calendar.text.includes("Vinterferie uke 8 (f.o.m. mandag 22. februar t.o.m. fredag 26.februar)."))
      fail("Skien school calendar changed");
  }
  const next=programme(key,checkedAt);
  section.hours=next.hours;
  section.exceptions=next.exceptions;
  section.sources={...section.sources,hours:next.source,...(next.supplement && {hoursSupplement:next.supplement}),...(next.calendar&&{hoursCalendar:next.calendar})};
  const oldVisit=section.sources.visit, old=section.visit ?? {notes:[],links:[]};
  if(!oldVisit || Date.parse(oldVisit.checkedAt)<stamp) {
    const byUrl=new Map(old.links.map(link => [link.url,link]));
    const targets=key==="k" ? [["Kommunale badetider, regler og priser",src.k]] :
      [["Skien kommune: badetider og inngang",src.g],["Gulsethallen basseng: operatørens priser og offisielt foto",src.op]];
    for (const [title,url] of targets) if (!byUrl.has(url)) byUrl.set(url,{title,url});
    const newNotes=[...new Set([...old.notes,...visit[key]])];
    if(newNotes.length!==old.notes.length || byUrl.size!==old.links.length) {
      section.visit={...old,notes:newNotes,links:[...byUrl.values()]};
      section.sources.visit={url:src[key],checkedAt};
    }
  }
  return true;
}
