import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { winterDocument } from "./nordic-winter-document.mjs";
import { load } from "cheerio";

const base="https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/";
export const naeroysundSources={
  k:base+"svommehaller/naroysund-arena-kolvereid-svommehall/",
  r:base+"svommehaller/rorvik-svommehall/",
  holiday:base+"driftsmeldinger-idrettsbygg/apningstider-i-svommehallene-i-jula-2026.29658.aspx",
  ops:base+"driftsmeldinger-idrettsbygg/",
  info:base+"idrettshaller/naroysund-arena/svommehall.19274.aspx",
};
const src=naeroysundSources;
const rorvikAddress="Ingebrigt Østnes gate 25, 7900 Rørvik";
const rorvikPoint=[64.866706848144531,11.232209205627441];
const places={
  k:{id:"no-naeroysund-arena-svommehall",name:"Nærøysund Arena Svømmehall",heading:"Nærøysund arena (Kolvereid) - svømmehallen",address:"Sentrumsgata 12",point:[64.862896,11.59993]},
  r:{id:"no-rorvikhallen",name:"Rørvikhallen",heading:"Rørvik Svømmehall",address:"Nyvegen 2, 7900 Rørvik",point:[64.8632266,11.2305958]},
};
const checkedFrom="2026-12-11";
export const naeroysundThrough="2026-12-20";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const januaryReview = "2026-12-30T14:13:40Z";
export const naeroysundClosureUrl="https://www.naroysund.kommune.no/nyheter/apningstider-i-julen-2026.29667.aspx";
const closureReviewed=Date.parse("2026-12-31T14:34:25.396Z");
export function naeroysundClosureRequired(checkedAt) {
  const ms=Date.parse(checkedAt);
  return ms>=closureReviewed&&local.format(new Date(ms))<"2027-01-04";
}
export function verifyNaeroysundClosure(html) {
  const doc=winterDocument(html??"");
  if(doc.title!=="Åpningstider i julen 2026 - Nærøysund kommune"||
    doc.digest!=="2f63f5d07df393030fd0d27151ddb21b6f47cf6c98264f82798c95078dd917e8")
    throw Error("Nærøysund municipal holiday closure changed");
}
export function naeroysundInEdition(checkedAt) {
  const ms = Date.parse(checkedAt);
  if (!Number.isFinite(ms)) return false;
  const day = local.format(ms);
  return day >= checkedFrom && (day <= naeroysundThrough ||
    (ms >= Date.parse(januaryReview) && day <= "2027-01-31"));
}
const basePool=(id,pool)=>id==="k"&&pool?.name==="Hovedbasseng"&&pool.kind==="lap"&&pool.length===25&&pool.lanes===6&&
  pool.swimLength===undefined&&!pool.restricted&&pool.lanesSource?.url===src.k&&(pool.quantity===undefined||pool.quantity===1);
const factsPool={
  k:{name:"Varmtvanns- og opplæringsbasseng",kind:"teaching",length:12.5},
  r:[{name:"Hovedbasseng",kind:"lap",length:25},{name:"Varmtvannsbasseng",kind:"leisure"}],
};
export function naeroysundVenue(market,facility,section) {
  const match=Object.entries(places).find(([,candidate])=>candidate.id===facility.id);
  if(!match) return undefined;
  const [id,v]=match;
  if(market!=="no" || facility.sections.length!==1||section.id!==v.id||section.name!==v.name||facility.name!==v.name||
    facility.operator!=="Nærøysund kommune"||facility.municipality!=="Nærøysund"||facility.municipalityCode!=="5060"||
    section.website!==src[id]||section.environment!=="indoor"||facility.hotel||facility.upcoming||section.reservationOnly||
    section.memberSwimming||section.statusRequired||section.outdoorStatusRequired||section.poolCount!==undefined) return undefined;
  const previous=section.sources.hours;
  if(!previous.checkedAt&&(!same(previous,{url:src[id],checkedAt:""})||section.sources.hoursSupplement!==undefined)) return undefined;
  const oldIdentity=section.address===v.address&&same(section.location,v.point);
  const updatedRorvik=id==="r"&&section.address===rorvikAddress&&same(section.location,rorvikPoint)&&
    section.sources.location?.url===src.r&&Number.isFinite(Date.parse(section.sources.location?.checkedAt??""));
  // An unrelated newly reviewed location is not ours to overwrite.
  if((!oldIdentity&&!updatedRorvik)||(id==="r"&&oldIdentity&&section.sources.location!==undefined)) return undefined;
  if(id==="k"&&(!basePool(id,section.pools[0])||!(section.pools.length===1||
      section.pools.length===2&&same(section.pools[1],factsPool.k)))) return undefined;
  // The actual public catalogue can contain the post-reopening municipal
  // BookUp temperature receipts. Permit only these exact enrichments to
  // the existing pair, without adopting pool identity or geometry changes.
  const reviewedRorvikPools=factsPool.r.map((pool,i)=>({...pool,
    temperature:i===0?[26,26]:[33,33],
    temperatureSource:{url:"https://www.bookup.no/utleie/Index/"+(i===0?2567:2568),checkedAt:"2027-01-02T11:28:12.000Z"}}));
  if(id==="r"&&section.pools.length&&!same(section.pools,factsPool.r)&&!same(section.pools,reviewedRorvikPools)) return undefined;
  return id;
}

const hash=value=>createHash("sha256").update(value).digest("hex");
const clean=value=>value.replace(/\s+/gu," ").trim();
const separated=node=>node?.type==="text"?node.data:(node?.children??[]).map(separated).join(" ");
const heads="h1,h2,h3,h4,h5,h6";
const blocks="article,aside,blockquote,caption,dd,div,dl,dt,figcaption,figure,h1,h2,h3,h4,h5,h6,li,ol,p,section,summary,table,td,th,tr,ul,[role=alert]";
const media="img,picture source,iframe,embed,object,video";
const notices="aside,section,article,[role=alert],.message-block";
const named={k:/\b(?:kolvereid|nærøysund arena)\b/iu,r:/\brørvik(?:hallen)?\b/iu};
const shared=/\b(?:begge|samtlige|(?:de|dei)\s+to|svømmehallene|symjehallane|badeanleggene|badene|bada|(?:den|det|dei|de)\s+andr\p{L}*|(?:det|dette)\s+samme\s+gjeld\p{L}*|gjeld\p{L}*\s+(?:også|òg))\b/iu;
const headings={k:places.k.heading,r:places.r.heading,ops:"Driftsmeldinger for idrettsanleggene i Nærøysund",info:"Svømmehall"};
const hoursHeading={k:"Åpningstider Nærøysund arena",r:"Åpningstider basseng Rørvik"};
const opText="For driftsmeldinger og midlertidige endring i åpningstider se her";
const infoAlias="https://www.naroysund.kommune.no/tjenester/kultur-idrett-friluftsliv-og-frivillighet/idrett/idrettshaller/naroysund-arena/svommehall.19274.aspx";
// Bind the reviewed rendering controls before stripping presentational markup.
const rendering={
  k:"0e777bb032d9c005243012db5c92d7b9f46848381d367aeff4ed4aed6e15ce87",
  r:"0e777bb032d9c005243012db5c92d7b9f46848381d367aeff4ed4aed6e15ce87",
  ops:"fbbf03e702aff291c4b6b01b15d94fe6cd0569b828cbc27bb665ff147c2841be",
  info:"ef31e650566a5f64bfdbc410d4b8a6f5328bf8e27de4fbaf60284c11e4745356",
};
const januaryRendering = {
  k:"7a040500814cdf90c8205a176d38d443a558f3af035204df6e63cabedfceac7f",
  r:"7a040500814cdf90c8205a176d38d443a558f3af035204df6e63cabedfceac7f",
  ops:"d584346ffe1ddab95e502ac7546e4df9a371edb8cc0245cecde14817fe4961ab",
  info:"d850f39ec56374cf010015fada42f29ea23cbdea32eb113e785880193979f462",
};
function renderingEvidence($,key,expected) {
  const elements=$("style,link[rel~=stylesheet i],meta[http-equiv],base").toArray();
  if(elements.some(node=>node.parent.name!=="head")) throw Error("Nærøysund rendering controls moved");
  const normalized=elements.map(node=>[node.name,Object.entries(node.attribs).sort(),
    node.name==="style"?hash($(node).text().replace(/\r\n/gu,"\n").trim()):null]);
  if(hash(JSON.stringify(normalized))!==expected[key]) throw Error("Nærøysund rendering controls changed");
}
function exactly(set,label) {
  if(set.length!==1) throw Error("Nærøysund official "+label+" changed");
  return set;
}
export function naeroysundEvidence(html,key,id=key,renewed=false) {
  const $=load(html??"");
  renderingEvidence($,key,renewed ? januaryRendering : rendering);
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,x)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style")??"")).remove();
  $("br").replaceWith(" ");
  const main=exactly($("main"),"main scope");
  if(main.closest("footer,nav,aside").length) throw Error("Nærøysund official proof scope moved");
  const heading=exactly(main.find("article h1"),"heading");
  if(clean(heading.text())!==headings[key]) throw Error("Nærøysund official page identity changed");
  const proofRoot=heading.closest("article");
  if(heading.closest("details:not([open])").length) throw Error("Nærøysund proof is not visible");
  if(["k","r"].includes(key)) {
    exactly(proofRoot.find("h2").filter((_,node)=>clean($(node).text())===hoursHeading[key]),"venue programme");
    const operations=exactly(proofRoot.find("a[href]").filter((_,node)=>clean($(node).text())===opText),"operations link");
    if(operations.attr("href")!==src.ops) throw Error("Nærøysund authoritative status URL changed");
    if(key==="k") {
      const info=exactly(proofRoot.find("a[href]").filter((_,node)=>clean($(node).text())==="Les mer her"),"Kolvereid facility link");
      if(info.attr("href")!==infoAlias) throw Error("Nærøysund Kolvereid facility URL changed");
    }
  }
  if(key==="info") {
    const back=exactly(proofRoot.find("a[href]").filter((_,node)=>clean($(node).text())==="For åpningstider og billettpriser se her"),"Kolvereid hours backlink");
    if(back.attr("href")!==src.k) throw Error("Nærøysund facility backlink changed");
  }
  let map;
  if(key==="r") {
    const coordinates=exactly(main.find(".emnekart-webpart--kartpunkt [data-kartpunkt-ider]"),"Rørvik official map");
    map=JSON.parse(coordinates.attr("data-kartpunkt-ider")).map(row=>[row.Tittel,row.Breddegrad,row.Lengdegrad]);
    if(!same(map,[["Rørvikhallen",...rorvikPoint]])) throw Error("Nærøysund official Rørvik map changed");
  }
  if(key==="ops") {
    exactly(main.find(".legacy-content-page--article-list > ol.ac-content-grid-list--article-list"),"operations list");
    const other=id==="k"?"r":"k";
    // On the shared operations page only an explicitly named, exclusive
    // sibling notice is unrelated. Bare or cross-referencing alerts remain.
    $("body").find(notices).each((_,node)=>{
      const item=$(node);
      if(item.is(proofRoot)||item.find("main,article,h1,.ac-content-grid-list--article-list").length) return;
      const body=clean(separated(node));
      const subject=clean(item.children(heads).add(item.children("div,header").children(heads)).toArray().map(separated).join(" "));
      if(named[other].test(subject)&&!named[id].test(body)&&!shared.test(body)) item.remove();
    });
  }
  // Dated or other visible notices may live above or below main, including
  // footer editors. Keep body text and media, not scripts/volatile metadata.
  const active=x=>!$(x).closest("nav").length||$(x).closest("[role=alert]").length>0;
  const direct=node=>clean($(node).contents().filter((_,x)=>x.type==="text"||
    (x.type==="tag"&&!$(x).is(blocks)&&!$(x).find(blocks).length)).text());
  const text=$("body").add($("body").find(blocks)).toArray().filter(active).map(direct).filter(Boolean);
  const pictures=$("body").find(media).toArray().filter(active)
    .map(node=>[node.name,...["src","srcset","data-src","data-srcset","poster","data","alt","aria-label"].map(k=>clean(node.attribs[k]??""))]);
  const links=main.find("a[href]").toArray().filter(active).map(node=>[clean($(node).text()),$(node).attr("href")]);
  return JSON.stringify([text,pictures,links,map]);
}
const proof={
  k:"be87e575db4bdcb0400cbe9ffabfeafd84f43663132ad08b544c4ade28861476",
  r:"9f197dbe138f7c75183ce384ad0e3c58564e976cbc82cc4a0ebd871de33c461f",
  opsk:"97592e74b9b5e074d769ba6d194a471679a8b0b37643743d72ef77b3ce911e5b",
  opsr:"97592e74b9b5e074d769ba6d194a471679a8b0b37643743d72ef77b3ce911e5b",
  info:"fe0810bf67f87f4c2b9a8fdca1c9cb5490f4efebfdee45826ccc480fcb1b215b",
};
const januaryProof = {
  ...proof, k:"b6b677374414eec161ace35284d4867c7c19162a20611a22a793e93ae98cca19",
  opsk:"340a82d9d45ab64fabccbbe8e118f550a1874e15c9e234f484a5ea02b85a960b",
  opsr:"340a82d9d45ab64fabccbbe8e118f550a1874e15c9e234f484a5ea02b85a960b",
};
function check(html,key,id,renewed,ordinary) {
  const checkKey=key==="ops"?key+id:key;
  const expected = (renewed ? januaryProof : proof)[checkKey];
  const digest = typeof html === "string" && hash(naeroysundEvidence(html,key,id,renewed));
  // Once the seasonal article expires, its removal from the operations list
  // is safe only when the exact previously reviewed empty list returns.
  if(digest !== expected && !(ordinary && key === "ops" && digest === proof[checkKey])) {
    throw Error("Reviewed Nærøysund visible edition changed: "+checkKey);
  }
}

const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const labels=["Publikumsbad – publisert program","Siste faktiske innslipp ikke bekreftet"];
const family=span(1020,1170,"Familiebading. Barnesalg stenger kl. 18.40; siste innslipp er ikke oppgitt.",true);
const adult=span(1200,1275,"Voksenbading. Billettsalg til kl. 20.30, opp av vannet og inn i garderoben senest kl. 21.15; ute av garderoben kl. 21.30.",true);
const common=[ [span(1020,1170)],null,null,null,null,null,null ];
const week={
  k:[null,[span(720,780,"Babybading",true),family,adult],null,[family,adult],null,
    [span(660,900,"Familiebading. Billettsalg stenger kl. 14.00; garderoben må være forlatt kl. 15.00.",true)],null],
  r:[[adult],null,[family,adult],null,[family,adult],null,null],
};
const newer=(time,source)=>Number.isFinite(Date.parse(time))&&!(Date.parse(source?.checkedAt??"")>=Date.parse(time));
function schedule(id,checkedAt) {
  const renewed = Date.parse(checkedAt) >= Date.parse(januaryReview);
  const ordinary = local.format(new Date(checkedAt)) >= "2027-01-04";
  const validFrom = ordinary ? "2027-01-04" : renewed ? "2026-12-23" : checkedFrom;
  const source={url:src[id],checkedAt},base={source,validFrom,validTo:renewed ? "2027-01-31" : naeroysundThrough,notes:[]};
  return {source,hours:[
    {kind:"swim",label:labels[0],facilityOnly:true,week:week[id],...base},
    ...(id==="r"?[{kind:"swim",label:"Fellesbading",facilityOnly:true,week:common,...base}]:[]),
    {kind:"entry",label:labels[1],week:Array(7).fill(null),...base,notes:[
      "Billettsalget for barn (0-16 år) stenger kl. 18.40 og for voksne kl. 20.30. Salgstider er ikke oppgitte siste innslipp.",
    ]},
  ],support:{url:renewed && !ordinary ? src.holiday : src.ops,checkedAt}};
}

// The operations list truncates “Ordinære ...”. Require the full linked
// article until normal service resumes on Monday 4 January. Missing dates
// in the article are not evidence of either opening or closure.
export function holidayExceptions(id, checkedAt, confirmed=naeroysundClosureRequired(checkedAt)) {
  if (Date.parse(checkedAt) < Date.parse(januaryReview) ||
      local.format(new Date(checkedAt)) >= "2027-01-04") return [];
  const changes = [];
  const days = id === "r" ? ["2026-12-23", "2026-12-28", "2026-12-30"] : ["2026-12-29"];
  for (const [from, to] of [["2026-12-23","2026-12-23"],["2026-12-24","2026-12-27"],
    ["2026-12-28","2026-12-28"],["2026-12-29","2026-12-29"],["2026-12-30","2026-12-30"],
    ["2026-12-31","2027-01-03"]]) {
    const rule = { kind:"swim", from, to };
    if (from==="2026-12-31"&&confirmed) {
      const source={url:naeroysundClosureUrl,checkedAt};
      changes.push({...rule,intervals:[],source},{...rule,kind:"entry",intervals:[],source});
      continue;
    }
    if (days.includes(from)) changes.push({ ...rule, label:labels[0], intervals:[span(660,930)] });
    else changes.push({ ...rule, ...(from === "2026-12-24" ? { intervals:[] } : { unconfirmed:true }) });
    if (id === "r" && days.includes(from)) changes.push({ ...rule, label:"Fellesbading", unconfirmed:true });
  }
  return changes;
}
const notes={
  k:[
    "Innendørs konkurransebasseng på 25 m med seks fysiske baner, maksdybde 3,9 m og stup på 1, 3 og 5 m. Varmtvanns-/opplæringsbasseng 10,5 × 12,5 m med hev-/senkbar bunn og rampe. Ingen bekreftet vannadgang med løfteutstyr i konkurransebassenget.",
    "To ordinære garderober med låsbare skap og badstue. Dommer-/instruktørgarderobene kan også brukes som familie- eller tilrettelagt garderobe.",
    "Tirsdag er babybading kl. 12–13. Lørdag stenger billettsalget kl. 14.00 og garderobene skal være forlatt kl. 15.00.",
  ],
  r:[
    "Rørvik svømmehall ligger i Rørvikhallen. Innendørs 25 m basseng og eget varmtvannsbasseng med vannsklie. Kommunen oppgir ikke temperatur eller tilgang med heis eller rampe.",
    "Fellesbading mandag, familiebading onsdag og fredag, og egne voksenøkter. Felles informasjon om lørdagssalg gir ikke en lørdagsøkt i Rørvik.",
  ],
};
const commonNotes=[
  "Publisert enkeltbillett voksen 116 kr, student og honnør 85 kr. Barn 0–16 år gratis og ledsager gratis med bevis. Garderobeskap skal brukes.",
  "Barn under 11 år må ha med en ansvarlig badende voksen over 18 år. Barn som ikke kan svømme skal uansett alder ha en svømmedyktig ansvarlig voksen med seg i bassenget, etter kommunens regler.",
  "På kveldsprogrammet stenger billettsalget for barn (0–16 år) kl. 18.40 og voksensalget kl. 20.30. I voksenøkten skal alle i garderoben kl. 21.15 og ut av garderoben kl. 21.30. Salgstider er ikke oppgitte siste innslipp.",
];
const officialPhoto="https://www.naroysund.kommune.no/handlers/bv.ashx/ic4d1aebf-ef10-4fbd-aa0b-9fbc08a720b6/w1200/q1549/kcb0f63c95de4/img_1158.JPG";

export function applyNaeroysund(id,pages,section,checkedAt) {
  if (!naeroysundInEdition(checkedAt)) return false;
  const renewed = Date.parse(checkedAt) >= Date.parse(januaryReview);
  const ordinary = local.format(new Date(checkedAt)) >= "2027-01-04";
  check(pages.venue,id,id,renewed);
  check(pages.ops,"ops",id,renewed,ordinary);
  if(id==="k") check(pages.info,"info","info",renewed);
  if (renewed && !ordinary && (!pages.holiday || winterDocument(pages.holiday).digest !==
      "dced973e8bbb4ae7e413c211f31ccedb5beb9d7b21f05873af0b68ae5c71af9d")) {
    throw Error("Nærøysund Christmas schedule changed");
  }
  if(naeroysundClosureRequired(checkedAt))verifyNaeroysundClosure(pages.closure);
  const previous=section.sources.hours;
  if(!newer(checkedAt,previous)||section.closure||section.holidays.length) return false;
  const hasPrior=section.hours.length||previous.checkedAt;
  if(hasPrior) {
    if(!Number.isFinite(Date.parse(previous.checkedAt))) return false;
    const before=schedule(id,previous.checkedAt);
    if(!same(previous,before.source)||!same(section.hours,before.hours)||!same(section.sources.hoursSupplement,before.support)) return false;
  } else if(section.sources.hoursSupplement!==undefined||!same(previous,{url:src[id],checkedAt:""})) return false;
  const until = renewed ? "2027-01-31" : naeroysundThrough;
  const overlaps = rule => rule.from <= until && rule.to >= checkedFrom && (!rule.kind || ["swim","entry"].includes(rule.kind));
  const previousChanges = hasPrior ? holidayExceptions(id,previous.checkedAt) : [];
  const legacyChanges=hasPrior?holidayExceptions(id,previous.checkedAt,false):[];
  // A pre-deployment collection can carry the later timestamp but still
  // have the exact previously owned unknown-new-year representation.
  if (!same(section.exceptions.filter(overlaps),previousChanges)&&
      !same(section.exceptions.filter(overlaps),legacyChanges)) return false;
  section.exceptions = [...section.exceptions.filter(rule => !overlaps(rule)),...holidayExceptions(id,checkedAt)];
  const next=schedule(id,checkedAt);
  section.hours=next.hours;
  section.sources={...section.sources,hours:next.source,hoursSupplement:next.support};
  if(id==="r"&&section.address===places.r.address&&same(section.location,places.r.point)&&section.sources.location===undefined) {
    section.address=rorvikAddress;
    section.location=rorvikPoint;
    section.sources.location=next.source;
  }
  if (renewed) return true;
  const factSource={url:id==="k"?src.info:src.r,checkedAt};
  if(newer(checkedAt,section.sources.facts)) {
    if(id==="k"&&section.pools.length===1) {
      section.pools=[section.pools[0],factsPool.k];
      section.sources={...section.sources,facts:factSource};
    } else if(id==="r"&&!section.pools.length) {
      section.pools=factsPool.r;
      section.sources={...section.sources,facts:factSource};
    }
  }
  if(id==="k") for(const key of ["sauna","accessible","divingTower"]) {
    if(section.amenities[key]?.available==null&&newer(checkedAt,section.amenities[key]?.source)) {
      section.amenities={...section.amenities,[key]:{available:true,source:factSource}};
    }
  }
  if(newer(checkedAt,section.sources.visit)) {
    const original=section.visit?.notes??[];
    const recorded=[...new Set([...original,...notes[id],...commonNotes])];
    const links=new Map((section.visit?.links??[]).map(link=>[link.url,link]));
    const more=[["Nærøysund kommune: driftsmeldinger",src.ops]];
    if(id==="k") more.push(["Kolvereid: kommunens bassengbeskrivelse og bilder",src.info],
      ["Kolvereid: foto av konkurransebassenget (kommunens nettsted)",officialPhoto]);
    for(const [title,url] of more) if(!links.has(url)) links.set(url,{title,url});
    if(recorded.length!==original.length||links.size!==(section.visit?.links?.length??0)) {
      section.visit={...section.visit,notes:recorded,links:[...links.values()]};
      section.sources={...section.sources,visit:next.source};
    }
  }
  return true;
}
