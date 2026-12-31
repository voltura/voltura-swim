import { createHash } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { load } from "cheerio";
import { bornholmEdition } from "./bornholm-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const url = "https://solrod.dk/fritidsliv/solroed-svoemmehal";
const holiday = url + "/aabningstider-julen-og-nytaar-202627";
const price = url + "/priser";
const tariff = url + "/nye-takster-pr-01012027";
export const ordinaryMounted = "https://solrod.dk/Media/639253177934221705/90e32dd5-82c8-4fb8-837a-6a9e20c41e3e.png?width=1200";
const ordinaryChart = ordinaryMounted.replace("https://solrod.dk/Media/", "https://cdn.solrod.dk/solroedkommune/Media/");
const holidayChart = "https://cdn.solrod.dk/solroedkommune/Media/639289589980636589/gaelder.png?width=768";
const tariffChart = "https://cdn.solrod.dk/solroedkommune/Media/639317132384688783/svoemmehallen-nye-takster-pr-01012027.png?width=1200";
export const solroedSources = {url, holiday, price, tariff, ordinaryChart, holidayChart, tariffChart};
const pages = [
  [url, "Solrød Svømmehal", "5e0941b46648da0d257a88080132ca5ad4271055936f1022af8a7a0980023a5c", "361dde2cec040776fb53761f5b82b83cea60c765435c81ce58173e837f86cdbd", ordinaryMounted, [holiday, price, tariff]],
  [holiday, "Åbningstider julen og nytår 2026/27", "0d8389ded6e1cfc7781c68ca1c9663b21c36031af0912ee25455b9022d2ffc26", "9a211f895a99d1166081375bfd46eaed1e2fdecd1e6ab46b2a8079ff07f09772", holidayChart],
  [price, "Priser i Solrød Svømmehal", "d14d015e66fa68f46e5e4929484a0a0d47a21128c8cbf9edb1272a74322623ce", "d0c014fb324ace23f2d3de444c6899223ac48332482fbfe49dada9a2d9920b72"],
  [tariff, "Nye takster pr. 01.01.2027", "0be88c7fad2624576dceaf00a04cc07aebb2faae71bd2be44695bc5585245826", "82611a8918ad422778118d1138f806ad4c83f70b49c332298b1335c49f49f701", tariffChart],
];
// 2026-12-31: all four complete body text fingerprints and all three
// mounted chart byte fingerprints remain identical. The municipality's
// media markup changed uniformly; these reviewed signatures matched two hosts.
const currentMedia = {
  [url]:"f6ebaeb31037b7d2df750d020eefb2ae86cef5cc8a984d9271def68f241e4273",
  [holiday]:"b0157eb7b1127ed8e877ec8f77d488ca791f7025b8cbd37cbcd9d295da6d0051",
  [price]:"a09566ab2bdc79d2183053af166aca5d215eed64f4e56788c81415869658802a",
  [tariff]:"b507711c14161f596efdee2b3cd8520b14a660d61301b79f065f91ed3512ba1a",
};
const charts = [
  [ordinaryChart, "c87f9abf9bfff9d07c3b0994f0f77e3636c7d6bb0a9c90c1e6ed3efd7babcecb"],
  [holidayChart, "cdf0f5b2c76f5860cce1c808057ddc1d079f40192189b52830c98e586b638b76"],
  [tariffChart, "b438f9bd8893465b08b8e0e0d29e647c4b3d4fe0abc1ef4a57dce38306a3c79e"],
];
const hash = body => createHash("sha256").update(body).digest("hex");
const sorted = x => Array.isArray(x) ? x.map(sorted) : x && typeof x === "object" ?
  Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x;
const fail = message => { throw Error("Solrød: " + message); };
async function fetchExact(address, mime, fetchImpl) {
  const response = await fetchSourceResponse(address, { headers:{accept:mime === "text/html" ? mime : "*/*"}, signal:AbortSignal.timeout(9000) }, (u, options) => {
    if (u.href !== address) fail("official evidence redirected");
    return fetchImpl(u.href, options);
  });
  if (response.status !== 200 || response.url !== address || response.headers.has("refresh") || response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== mime) {
    await response.body?.cancel();
    fail("official evidence unavailable: " + address);
  }
  return readSourceResponse(response, mime === "text/html" ? "text" : "bytes");
}
const mediaSelector = "img,picture,source,aside,iframe,video,svg,object,embed,[role=alert],[aria-live],[style],[background]";
const nodeKeys = ["src","srcset","data-src","data-srcset","data","poster","alt","title","background","href",
  "role","aria-live","aria-label","style","class","hidden","aria-hidden","inert","open","width","height"];
const ancestorKeys = ["class","role","style","hidden","aria-hidden","inert","open","title","aria-label"];
const attrs = (node,keys) => keys.map(key => node.attribs?.[key] ?? null);
function mediaEdition($) {
  const media = $("body").find(mediaSelector).toArray().map(node =>
    [$(node).parents().toArray().map(parent=>[parent.name,...attrs(parent,ancestorKeys)]),
      node.name,...attrs(node,nodeKeys)]);
  const styles = $("style,link[rel~=stylesheet i]").toArray().map(node =>
    [node.name,node.attribs.href??null,$(node).text().replace(/\s+/gu," ").trim()]);
  return hash(JSON.stringify([media,styles]));
}

function visible($,node) {
  const ancestry = [node,...$(node).parents().toArray()];
  return ancestry.every(n => {
    const attributes = n.attribs ?? {};
    const style = (attributes.style??"").replace(/\s+/gu,"").toLowerCase();
    return !["template","noscript"].includes(n.name) && !Object.hasOwn(attributes,"hidden") &&
      !Object.hasOwn(attributes,"inert") && attributes["aria-hidden"]?.toLowerCase() !== "true" &&
      !(n.name === "details" && !Object.hasOwn(attributes,"open")) &&
      !/(?:^|;)(?:display:none|visibility:(?:hidden|collapse)|opacity:0(?:\.0+)?)(?:!important)?(?:;|$)/u.test(style);
  });
}
async function checkPage([address,title,digest,mediaDigest,chart,links=[]], fetchImpl) {
  const html = await fetchExact(address, "text/html", fetchImpl);
  const edition = bornholmEdition(html);
  // Solrød rotates non-content markup; pin all body text (including notices
  // outside its wrapper), mounted evidence, canonical identity and chart bytes.
  const $ = load(html);
  const mediaSignature = mediaEdition($);
  $("script,style,template").remove();
  const bodyText = $("body").text().replace(/\s+/gu," ").trim();
  if (edition.malformed || edition.title !== title + " | Solrød Kommune" || edition.canonical !== address || hash(bodyText) !== digest || (mediaSignature !== mediaDigest && mediaSignature !== currentMedia[address])) {
    fail("official edition or visible notice changed: " + address);
  }
  const exact = (selector,attr,target) => $("#wrapper").find(selector).toArray().some(n => {
    const value = $(n).attr(attr);
    return value && visible($,n) && new URL(value,address).href === target;
  });
  if ((chart && !exact("img[src]","src",chart)) || links.some(link => !exact("a[href]","href",link))) {
    fail("official schedule or fee link moved: " + address);
  }
}
async function checkChart([address,digest], fetchImpl) {
  // The actual reviewed bytes are WebP on both municipal origins despite the .png suffix.
  if (address === ordinaryChart) {
    const mounted = await fetchImpl(ordinaryMounted,{headers:{accept:"*/*"},redirect:"manual",signal:AbortSignal.timeout(9000)});
    await mounted.body?.cancel();
    if (mounted.status !== 302 || mounted.url !== ordinaryMounted || mounted.headers.has("refresh") || mounted.headers.get("location") !== ordinaryChart) {
      fail("mounted ordinary chart destination changed");
    }
  }
  if (hash(await fetchExact(address,"image/webp",fetchImpl)) !== digest) fail("official chart bytes changed: " + address);
}

const id = "dk-solroed-svoemmehal";
const from = "2026-12-11", holidayFrom = "2026-12-21", holidayThrough = "2027-01-04", through = "2027-04-11";
const localDay = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const groups = ["Offentlig svømning", "Juleprogram – offentlig svømning", "Sidste indgang ikke bekræftet"];
const time = t => Math.floor(t/100)*60 + t%100;
const row = (start,end) => ({start:time(start),end:time(end)});
const publicWeek = [
  [row(600,800),row(1430,2130)],[row(600,1000)],
  [row(600,800),row(1430,2130)],[row(600,1000)],[row(600,845)],[row(800,1430)],[row(730,1300)],
];
const unknown = () => Array(7).fill(null);
const holidayRows = {
  "2026-12-21":[600,2130], "2026-12-22":[600,1430], "2026-12-23":[600,2130],
  "2026-12-27":[730,1330], "2026-12-28":[600,2130], "2026-12-29":[600,1430],
  "2026-12-30":[600,2130], "2027-01-02":[800,1430], "2027-01-03":[730,1330], "2027-01-04":[600,2130],
};
const closed = (from,to=from) => ({from,to,intervals:[]});
const accessNotes = [
  "Billetsalget lukker 60 minutter før hallens lukketid. Alle gæster skal være ude af bygningen senest 30 minutter efter hallens lukketid. Særskilt sidste indgang og tidspunkt for at forlade vandet er ikke bekræftet.",
  "Tiderne er kommunens annoncerede offentlige åbningstider; de bekræfter ikke en ledig bane eller en bestemt bassintid.",
];
function schedule(source) {
  return {
    hours:[
      {kind:"swim",label:groups[0],week:publicWeek,notes:[],facilityOnly:true,validFrom:from,validTo:through,source},
      {kind:"swim",label:groups[1],week:unknown(),notes:[],facilityOnly:true,validFrom:holidayFrom,validTo:holidayThrough,source},
      {kind:"entry",label:groups[2],week:unknown(),notes:accessNotes,validFrom:from,validTo:through,source},
    ],
    exceptions:[
      {from:holidayFrom,to:holidayThrough,kind:"swim",label:groups[0],intervals:[]},
      ...Object.entries(holidayRows).map(([date,times]) => ({from:date,to:date,kind:"swim",label:groups[1],intervals:[row(...times)]})),
      closed("2026-12-24","2026-12-26"),closed("2026-12-31","2027-01-01"),
      closed("2027-03-20"),closed("2027-03-25","2027-03-29"),closed("2027-04-10","2027-04-11"),
    ],
    hoursSupplement:{url:holidayChart,checkedAt:source.checkedAt},
  };
}
function identity(f,s) {
  return f.id === id && f.name === "Solrød Svømmehal" && f.operator === "Solrød Kommune" &&
    f.directory === price && f.municipality === "Solrød" && f.municipalityCode === "269" &&
    !f.hotel && !f.upcoming && f.sections.length === 1 && f.sections[0] === s &&
    s.id === id && s.name === f.name && s.website === url && s.address === "Tingsryds Alle 27, 2680 Solrød Strand" &&
    equal(s.location,[55.5293167,12.2127521]) && s.environment === "indoor" &&
    !s.reservationOnly && !s.memberSwimming && !s.statusRequired && !s.outdoorStatusRequired &&
    !s.closure && !s.holidays.length && !s.notices.length && !s.schedules.length && !s.booking.length && !s.sources.specialHours &&
    s.sources.facts?.url === url && s.pools[0]?.lanes === 6 && s.pools[0]?.lanesSource?.url === url &&
    equal(s.pools.map(p=>[p.name,p.kind,p.length]),[["25 m bassin","lap",25],["Baby- og varmtvandsbassin","leisure",undefined],["Øvebassin","teaching",undefined]]) &&
    !s.pools.some(p=>p.restricted || p.swimLength !== undefined || (p.quantity??1)!==1);
}
function owns(s,source) {
  const old = s.sources.hours, h = s.sources.holidayHours;
  if (old?.url !== url || h?.url !== holiday || !Number.isFinite(Date.parse(old.checkedAt)) ||
      !Number.isFinite(Date.parse(h.checkedAt)) || old.checkedAt > source.checkedAt || h.checkedAt > source.checkedAt) return false;
  const legacy = hash(JSON.stringify(sorted([old,s.hours,s.exceptions,h,s.sources.hoursSupplement])));
  if (legacy === "524f50906a5adff8fd31f294afd9763e187bdab08c0c276d7f1adf585ddec02e") return true;
  const reviewed = schedule(old);
  return equal(s.hours,reviewed.hours) && equal(s.exceptions,reviewed.exceptions) &&
    equal(s.sources.hoursSupplement,reviewed.hoursSupplement) && h.checkedAt === old.checkedAt;
}
const oldFamilyNote = "Hallen har også særlige tider for forældre med børn op til to år og for lokale pensionister. Se skemaet hos kommunen.";
const facts = [
  "25 m bassinet har seks fysiske baner; antal til rådighed ved et besøg er ikke bekræftet. Separat baby-/varmtvandsbassin og øvebassin.",
  "Lift til 25 m bassinet og øvebassinet; adgang i vandet til baby-/varmtvandsbassinet med lift er ikke bekræftet. Niveaufri indgang, brede døre, handicapparkering tæt på indgangen og tilgængelige omklædningsrum med brusebænke og støttegreb. Gratis ledsager med ledsagerkort.",
  "Sauna og infrarød sauna; kun personalet må betjene dem. Børn under 10 år skal være ledsaget af en voksen. Blebrugere skal have tæt badeble/badebukser som Happy Nappy eller tilsvarende.",
  "Ordinær babysvømning i varmtvandsbassinet for forældre og børn, der endnu ikke er fyldt 2 år: mandag, onsdag og fredag kl. 09–12, tirsdag og torsdag kl. 10–12. Særskilt svømning for lokale pensionister og førtidspensionister mandag og onsdag kl. 13.30–14.30. Skole-, klub- og lejetider er ikke offentlig svømning.",
];
const prices = [
  "2026: enkeltbillet 40 kr. for voksne og 25 kr. for børn og pensionister. Fra 1. januar 2027: 50 kr. for voksne og 30 kr. for børn og pensionister. Gratis ledsager med ledsagerkort.",
];
const proofAt = "2026-12-11T12:23:00.000Z";
function addFacts(s,priceReady,checkedAt) {
  if (checkedAt < proofAt || s.sources.visit || !equal(s.visit?.notes,[oldFamilyNote])) return;
  const links = [...s.visit.links];
  if (priceReady && !links.some(l=>l.url===tariff)) links.push({title:"Takster fra 1. januar 2027",url:tariff});
  s.visit = { ...s.visit, links, notes:[...s.visit.notes,...facts,...(priceReady?prices:[])] };
  // Do not advance an independent admission field or any operational/physical proof.
  s.sources.visit = {url,checkedAt:proofAt};
}
// Apply a dated entrance ticket only after the official price page and
// the mounted 2027 chart both pass the collector's exact proof checks.
const legacySolroedOffer = (checkedAt, year) => year === 2026
  ? {url:price,checkedAt,title:"Entré",scope:"Enkeltbillet 2026",
    prices:["Voksen 40 kr.","Barn 25 kr.","Pensionist 25 kr."],terms:["Gratis ledsager med ledsagerkort."]}
  : {url:tariff,checkedAt,title:"Entré",scope:"Enkeltbillet 2027",
    prices:["Voksen 50 kr.","Barn 30 kr.","Pensionist 30 kr."],terms:["Gratis ledsager med ledsagerkort."]};
// Both the public 2026 price page and the dated 2027 chart are pinned above.
const solroedOffer = (checkedAt, year) => {
  const offer=legacySolroedOffer(checkedAt,year);
  if(year===2026) {
    offer.prices.push("Årskort 2.220 kr.", "Halvårskort 1.180 kr.", "Kvartalskort 670 kr.",
      "Pensionistmånedskort 100 kr.");
    offer.terms.push("Pensionistmånedskort gælder mandag og onsdag. Ved lukkedage kan års- og halvårskort forlænges.");
  } else {
    offer.prices.push("Årskort 2.550 kr.", "Halvårskort 1.360 kr.", "Kvartalskort 770 kr.",
      "10-turskort voksen 400 kr., barn eller pensionist 230 kr.", "Pensionistmånedskort 115 kr.");
    offer.terms.push("Pensionistmånedskort gælder mandag og onsdag kl. 13.30–14.30.");
  }
  return offer;
};
export function recordSolroedAdmission(section,checkedAt) {
  const day=localDay.format(new Date(checkedAt));
  if(section.id!==id||day<"2026-12-31"||day>through)return false;
  const year=Number(day.slice(0,4)), existing=section.admission??[];
  if(existing.length) {
    if(existing.length!==1)return false;
    const active=existing[0];
    if(!(Date.parse(active.checkedAt)<=Date.parse(checkedAt))||
      ![2026,year].some(y=>equal(active,solroedOffer(active.checkedAt,y))||equal(active,legacySolroedOffer(active.checkedAt,y))))return false;
  }
  section.admission=[solroedOffer(checkedAt,year)];
  return true;
}
export const solroedPool = {id,url,async collect({facility,section,source,fetchImpl}) {
  const date = Date.parse(source.checkedAt);
  const today = Number.isFinite(date) ? localDay.format(date) : "";
  if (today < from || today > through || !identity(facility,section) || source.url !== url || !owns(section,source)) {
    fail("venue or independently verified edition changed");
  }
  await Promise.all([...pages.slice(0,2).map(p=>checkPage(p,fetchImpl)),...charts.slice(0,2).map(c=>checkChart(c,fetchImpl))]);
  const visitNeedsPrice=!section.sources.visit || (section.sources.visit?.url===url && section.sources.visit.checkedAt===proofAt &&
    equal(section.visit?.notes,[oldFamilyNote,...facts]));
  const admissionNeedsPrice=today>="2026-12-31";
  const priceReady=(visitNeedsPrice||admissionNeedsPrice) && (await Promise.allSettled([...pages.slice(2).map(p=>checkPage(p,fetchImpl)),checkChart(charts[2],fetchImpl)]))
      .every(item=>item.status==="fulfilled");
  if (admissionNeedsPrice&&priceReady)recordSolroedAdmission(section,source.checkedAt);
  if (visitNeedsPrice) {
    if (priceReady && section.sources.visit && !section.visit.links.some(l=>l.url===tariff)) {
      section.visit = {...section.visit, notes:[...section.visit.notes,...prices], links:[...section.visit.links,{title:"Takster fra 1. januar 2027",url:tariff}]};
    } else addFacts(section,priceReady,source.checkedAt);
  }
  section.sources.holidayHours = {url:holiday,checkedAt:source.checkedAt};
  return schedule(source);
}};
