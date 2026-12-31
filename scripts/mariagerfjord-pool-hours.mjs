import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const ardenSite = "https://arden-hallerne.dk/DK/Sv%C3%B8mmehal.aspx";
export const ardenHours = "https://www.arden-hallerne.dk/DK/Sv%C3%B8mmehal/%C3%85bningstider.aspx";
export const ardenPosters = [
  "https://www.arden-hallerne.dk/images/3de7322c-36c1-416f-be61-7398b620a53d.png",
  "https://www.arden-hallerne.dk/images/0a8399df-0da6-4be8-8665-f60280c39ad9.png",
];
export const ardenChristmas = "https://arden-hallerne.dk/DK.aspx?accb0da0bb1511df851a0800200c9a67=1&newsid=1372";
export const hobroHome = "https://www.hobroic.dk/";
export const hobroHours = hobroHome + "aabningstider-priser/";
export const hobroPoster = hobroHome + "wp-content/uploads/2024/09/infoskaerm-aabningstider-hobor-svoemmehal.jpg";
export const hobroPricePoster = hobroHome + "wp-content/uploads/2026/01/infoskaerm-prisliste-hobor-svoemmehal.jpg";
// The homepage currently mounts this suffixed file; the separately
// reachable unnumbered image has identical bytes, but is not the witness.
export const hobroChristmas = hobroHome + "wp-content/uploads/2026/12/Juleabningstider-i-Hobro-Idraetscenter-3.png";
export const venues = [{
  id:"dk-arden-svoemmehal", name:"Arden Svømmehal", operator:"", site:ardenSite, url:ardenHours,
  address:"Hvarrevej 6, 9510 Arden", location:[56.7637824,9.8663434], laneRef:159,
}, {
  id:"dk-hobro-svoemmehal", name:"Hobro Svømmehal", operator:"Hobro Idrætscenter", site:hobroHours, url:hobroHours,
  address:"Amerikavej 22, 9500 Hobro", location:[56.6331141,9.8170888], laneRef:9,
}];
const [arden] = venues;
const from = "2026-12-11", through = "2027-01-10";
const timezone = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const sha = data => createHash("sha256").update(data).digest("hex");
const tidy = text => text.replace(/\s+/gu," ").trim();
const fail = what => { throw Error("Mariagerfjord swim evidence: " + what); };
const one = (nodes,what) => nodes.length === 1 ? nodes : fail(what);

export function isMariagerfjordPool(facility, section, v) {
  const pools = section?.pools, pool = pools?.[0];
  return facility?.id === v.id && facility.name === v.name && facility.operator === v.operator &&
    facility.municipality === "Mariagerfjord" && facility.municipalityCode === "846" &&
    facility.directory === "https://svomning.dk/haller/" && !facility.hotel && !facility.upcoming &&
    facility.sections?.length === 1 && facility.sections[0] === section &&
    section.id === v.id && section.name === v.name && section.website === v.site && section.address === v.address &&
    same(section.location,v.location) && section.environment === "indoor" && !section.reservationOnly &&
    !section.memberSwimming && !section.statusRequired && !section.outdoorStatusRequired &&
    pools?.length === 1 && pool.name === "25 m bassin" && pool.kind === "lap" && pool.length === 25 &&
    pool.lanes === 6 && !pool.restricted && pool.swimLength === undefined &&
    (pool.quantity === undefined || pool.quantity === 1) &&
    pool.lanesSource?.url === "https://svomning.dk/haller/haller_info.php?id=" + v.laneRef + "&tilf=111";
}

function checkOperationalNotices($, exactScope) {
  const title = "h1,h2,h3,h4,h5,h6";
  const paragraph = "p,li,blockquote,dd,figcaption";
  const date = /\b(?:\d{1,2}\.\s*(?:december|januar)|\d{1,2}\/\d{1,2}|\bkl\.|i dag|i morgen)\b/iu;
  const calendar = /\b(?:\d{1,2}\.\s*(?:december|januar)|\d{1,2}\/\d{1,2}|i dag|i morgen)\b/iu;
  const swimming = /svømmehal|svømning|bassin(?:et|erne)?/iu;
  const opening = /(?<![\p{L}\p{N}])(?:åben|åbent|åbne|åbner)(?![\p{L}\p{N}])/iu;
  const clock = /(?:\bkl\.?\s*\d{1,2}|\b\d{1,2}(?:[.:]\d{2})?\s*[-–—]\s*\d{1,2})/iu;
  const change = /lukke|lukket|aflys|genåbn|ændr|ingen|udgår|rettelse/iu;
  const scope = /svøm|bassin|vand|badevagt/iu;
  const waterNotice = /(?:ingen|ikke) offentlig svømning|(?:bassin(?:et|erne)?|svømmehallen) (?:er |holder )?lukk|op af bassinet|op af vandet/iu;
  const auxiliaryOnly = /^(?:\d{1,2}\.\s*(?:december|januar)\s*[:–-]?\s*)?(?:kiosk(?:en)?|café(?:en)?|cafeteria(?:et)?|fitness(?:center(?:et)?)?|motionscentret|bowling(?:hallen)?|parkering(?:en)?)(?:\s|:)/iu;
  const outsideExactScope = node => !exactScope || !node.closest(exactScope).length;
  function verify(text, heading = "") {
    if (!text || text.length > 700) return;
    const datedOpening = opening.test(text) && clock.test(text) &&
      (calendar.test(text) || calendar.test(heading)) && (swimming.test(text) || swimming.test(heading));
    if (waterNotice.test(text) || (!auxiliaryOnly.test(text) && (datedOpening || change.test(text) &&
        (scope.test(text) || date.test(text) || date.test(heading) || scope.test(heading))))) {
      fail("competing operational notice");
    }
  }
  $("aside,[role=alert i],[role=status i],[aria-live=assertive i]").each((_,e) => {
    const node = $(e);
    if (!outsideExactScope(node)) return;
    const heading = node.find(title).first();
    const prose = node.clone();
    prose.find(title).remove();
    verify(tidy(prose.text()),tidy(heading.text()));
  });
  // Operators also post plain articles or a dated heading followed by a
  // nested announcement. Keep heading context across those wrappers.
  $("body").find(paragraph + "," + title + ",div").each((_,e) => {
    const node = $(e);
    if (!outsideExactScope(node) || node.closest("nav,footer").length || node.find("p,li,blockquote,dd,figcaption,div,h1,h2,h3,h4,h5,h6").length) return;
    const text = tidy(node.text());
    if (!text || (!change.test(text) && !waterNotice.test(text) && !opening.test(text))) return;
    let heading = "";
    for (let cursor = node, depth = 0; cursor.length && depth < 5; cursor = cursor.parent(), depth++) {
      if (cursor.is("body,main,header,nav,footer")) break;
      const preceding = cursor.prevAll(title).first();
      if (preceding.length) {
        heading = tidy(preceding.text());
        break;
      }
    }
    verify(text,heading);
  });
}
function page(html,title,canonical,exactScope) {
  const $ = load(html);
  $("[hidden],[aria-hidden=true i],template,script,style").remove();
  if (title && tidy(one($("title"),"page title").text()) !== title) fail("wrong official document");
  if (canonical && one($("link[rel=canonical]"),"canonical").attr("href") !== canonical) fail("wrong official canonical");
  checkOperationalNotices($,exactScope);
  $("br").replaceWith(" ");
  return $;
}
function scopedProof($,selector,hash) {
  if (sha(tidy(one($(selector),selector).text())) !== hash) fail("reviewed visible timetable changed");
}
function sourceImg($,scope,url) {
  one(scope.find("img").filter((_,e) => $(e).attr("src") === url), "mounted operator poster changed");
}
async function evidence(url,type,fetchImpl) {
  const r = await fetchSourceResponse(url, { signal:AbortSignal.timeout(12000), headers:{accept:type} },
    (destination,options) => {
      if (destination.href !== url) fail("redirected source");
      return fetchImpl(url,options);
    });
  if (r.status !== 200 || r.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== type) {
    await r.body?.cancel();
    fail("source type or HTTP status");
  }
  return readSourceResponse(r,type === "text/html" ? "text" : "bytes");
}

const slot = (start,end) => [{start,end}];
const dated = (start,i) => new Date(Date.parse(start) + 86400000 * i).toISOString().slice(0,10);
function programme(source,label,week,holiday,start,supplement,notes) {
  return {
    hours:[{kind:"swim",label,facilityOnly:true,week,validFrom:from,validTo:through,source,notes},
      {kind:"entry",label:"Sidste indgang",week:Array(7).fill(null),validFrom:from,validTo:through,source,notes:[]}],
    exceptions:holiday.map((intervals,i) => {
      const date = dated(start,i);
      return {from:date,to:date,kind:"swim",label,intervals};
    }),
    hoursSupplement:{...source,url:supplement},
  };
}
const morning = slot(480,720);
function parseArden(html, christmas, posters, source) {
  const $ = page(html,"Åbningstider - www.arden-hallerne.dk",undefined,"#divPageContents");
  scopedProof($,"#divPageContents","4939f29e8d5d1055f5ce04807f11d165d7fd240f9e6e3ba316e609c0147e21dd");
  for (const url of ardenPosters) {
    one($("#divPageContents img").filter((_,e) => new URL($(e).attr("src"),ardenHours).href === url), "mounted Arden poster changed");
  }
  if (!same(posters.map(sha),[
    "502afc03eef43ad8150376ab0304375c9ddf15ce6cb3a67a56545bb9b9ef6cc3",
    "6ecedf9db65b0951e68d1408fecbdb17ede793874ee87fa05360ea30eb1db413",
  ])) fail("published Arden poster bytes changed");
  const $news = page(christmas,"DK - arden-hallerne.dk",undefined,"#divPageContents .newsview");
  scopedProof($news,"#divPageContents .newsview","caadb491be843361bed1a040a0817eb051a055b30ed24f94ea5ba983724be1cc");
  return programme(source,"Offentlig svømning",[[],[{start:360,end:480},{start:1080,end:1200}],[],
    [{start:360,end:480},{start:1080,end:1200}],slot(600,720),slot(420,660),morning],
    [morning,morning,morning,[],[],[],morning,morning,morning,[],[],[]],"2026-12-21",ardenChristmas,[
      "Svømning slutter på det angivne tidspunkt; derefter er der et kvarter til omklædning. Sidste indgang er ikke bekræftet.",
      "Torsdag kl. 20–21 er kun for voksne. Aktiv Senior og foreningshold er særskilte tilbud.",
    ]);
}

// Pricing has its own source and refresh schedule. The official page must
// still mount the reviewed price image; an orphan image cannot renew it.
export async function readHobroTariffPoster(url,fetchImpl){
  if(url!==hobroPricePoster)fail("wrong Hobro price poster");
  const html=await evidence(hobroHours,"text/html",fetchImpl);
  const $=page(html,"Åbningstider & Priser - Hobro Idrætscenter",hobroHours);
  const scope=one($("h1").filter((_,e)=>tidy($(e).text())==="Svømmehallens offentlige åbningstider og priser"),"public swim heading").closest(".elementor-widget-wrap");
  if(tidy(scope.text())!=="Svømmehallens offentlige åbningstider og priser")fail("reviewed price poster scope changed");
  const img=one(scope.find("img").filter((_,e)=>$(e).attr("src")===hobroPricePoster),"mounted price poster changed");
  if(img.is("[srcset]")||$("base,head meta[http-equiv=refresh i]").length||img.closest("[hidden],[inert],[aria-hidden=true i],template,picture").length||
      [img,...img.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(n.attr("style")??"")))
    fail("hidden price poster");
  return evidence(url,"image/jpeg",fetchImpl);
}
function verifyHobroPosters(html,home,posters) {
  const $ = page(html,"Åbningstider & Priser - Hobro Idrætscenter",hobroHours);
  const scope = one($("h1").filter((_,e) => tidy($(e).text()) === "Svømmehallens offentlige åbningstider og priser"),"public swim heading").closest(".elementor-widget-wrap");
  if (tidy(scope.text()) !== "Svømmehallens offentlige åbningstider og priser") fail("reviewed ordinary poster scope changed");
  sourceImg($,scope,hobroPoster);
  sourceImg($,scope,hobroPricePoster);
  const $home = page(home,undefined,hobroHome);
  sourceImg($home,$home("body"),hobroChristmas);
  if (!same(posters.map(sha),[
    "51dd9ea33ceb2942214b096ce9aebf17e4a60442dd33be625d6d01a89a4c05ae",
    "8e4b9b811fae7d2baf80bae6c8c2d73db37afda34e2b31724e4660e589259c6a",
    "0f8dbcd93bb8dc17e14d96c3a1d73497c9f08b3e2c5975ba12aa4d5f61486f30",
  ])) fail("published poster bytes changed");
}
function parseHobro(html,home,posters,source) {
  verifyHobroPosters(html,home,posters);
  return programme(source,"Offentlig åbningstid i svømmehallen",[
    null,slot(360,540),slot(1140,1320),slot(360,480),slot(1080,1320),slot(720,960),slot(600,840),
  ],[
    slot(360,540),slot(840,1080),[],[],[],slot(600,900),slot(600,900),slot(360,780),slot(840,1080),slot(600,840),[],slot(720,960),slot(600,840),
  ],"2026-12-22",hobroChristmas,[
    "Tiderne er svømmehallens annoncerede åbningstider; sidste billetkøb, indgang og opkald fra vandet er ikke bekræftet.",
    "Billetter købes i caféen; morgensvømmere køber hos livredderen. Foreningshold har egne tider.",
  ]);
}
function ownership(section,parsed,source) {
  const old = section.sources?.hours, checkedAt = old?.checkedAt, stamp = Date.parse(checkedAt);
  const supplement = section.sources?.hoursSupplement;
  if (same(old,{url:section.website,checkedAt:""}) &&
      !section.hours.length && !section.exceptions.length && supplement === undefined) return;
  if (!Number.isFinite(stamp) || stamp > Date.parse(source.checkedAt) ||
      !same(old,{url:source.url,checkedAt}) || !same(supplement,{...parsed.hoursSupplement,checkedAt}) ||
      !same(section.hours,parsed.hours.map(hours => ({...hours,source:{url:source.url,checkedAt}}))) ||
      !same(section.exceptions,parsed.exceptions)) fail("unowned programme, evidence or exception");
}
export const mariagerfjordPools = venues.map(v => ({
  id:v.id, url:v.url,
  async collect({facility,section,source,fetchImpl}) {
    const stamp = Date.parse(source.checkedAt), day = Number.isFinite(stamp) ? timezone.format(new Date(stamp)) : "";
    if (!isMariagerfjordPool(facility,section,v) || section.closure || section.holidays.length ||
        source.url !== v.url || day < from || day > through) fail("venue identity or reviewed edition");
    const html = await evidence(v.url,"text/html",fetchImpl);
    let parsed;
    if (v === arden) {
      const [christmas,...posters] = await Promise.all([evidence(ardenChristmas,"text/html",fetchImpl),
        ...ardenPosters.map(url => evidence(url,"image/png",fetchImpl))]);
      parsed = parseArden(html,christmas,posters,source);
    } else {
      const [home,regular,price,christmas] = await Promise.all([
        evidence(hobroHome,"text/html",fetchImpl),evidence(hobroPoster,"image/jpeg",fetchImpl),
        evidence(hobroPricePoster,"image/jpeg",fetchImpl),evidence(hobroChristmas,"image/png",fetchImpl),
      ]);
      parsed = parseHobro(html,home,[regular,price,christmas],source);
    }
    ownership(section,parsed,source);
    return parsed;
  },
}));
