import {createHash} from "node:crypto";
import {load} from "cheerio";
import {isDeepStrictEqual} from "node:util";
import {danish42Edition} from "./danish-42-pool-hours.mjs";
import {fetchSourceResponse, readSourceResponse} from "./source-response.mjs";

const vildbjerg = "https://www.sportscenter.dk/svoemmehal/svoemmehallen";
const ribe = "https://ribefritidscenter.dk/svoemmebad/aabningstider-svoemmebad/";
const lemvig = "https://lemvigik.halbooking.dk/newlook/proc_kalender.asp?kalender=2&f=skiftprefix";
const ribeRules = "https://ribefritidscenter.dk/svoemmebad/";
const vildAssets = [
  ["https://www.sportscenter.dk/app/webroot/uploads/offentlig-abningstider---svommehal-2026.png?timestamp=1775805280","image/png","311c326d92200ace5e6bcea042d753a028728a93895a901599db8d7936b632f5"],
  ["https://www.sportscenter.dk/app/webroot/uploads/abningstider-jul-2026--1-.jpg","image/jpeg","fae4f6f19fb767c1a5bb297e048a0dd541eaa7f5d8a764cefa10f9e0a1ec11bb"],
];
const ribeAssets = [
  ["https://ribefritidscenter.dk/wp-content/uploads/2026/12/aabningstider_svoemmehal.png","image/png","bed725c10f456a4cac93fc6f7148c627dca95d8fe2348ecbe5ae2f9e48992de5"],
  ["https://ribefritidscenter.dk/wp-content/uploads/2026/12/aabningstider_jul2026.png","image/png","5de8588a2180e145a4e000876e8794a512c6b3836c3861e181e15bffaf7e7e34"],
  ["https://ribefritidscenter.dk/wp-content/uploads/2026/12/aabningstider_svoemmehal-722x1024.png","image/png","c65794e8362db3a7951cfac67e63d122c1389e62d392da59309ef2c1a7270dc0","https://ribefritidscenter.dk/wp-content/uploads/2026/12/aabningstider_svoemmehal.png"],
  ["https://ribefritidscenter.dk/wp-content/uploads/2026/12/aabningstider_jul2026-722x1024.png","image/png","b4592f3996b34517d357876533044f75a878773229a2c8223f6e056b7c0802c1","https://ribefritidscenter.dk/wp-content/uploads/2026/12/aabningstider_jul2026.png"],
];
const editions = new Map([
  [vildbjerg,"936416ac30e839e259ad38bc317349778c3936a6e2d2f6b8b402d162cb5193dd"],
  [ribe,"14379e5340241f2d604c173977fced4f2f358523b2d378be0df03a17eba09cec"],
  [ribeRules,"6d0ba3f6e11f3dcc9a7e3eb5fb86eef5daf30df1ac713485e7aac03b62310365"],
  [lemvig,"55b0923e883b0be919a68433d256192247717cf09833ad86f36ea474836ed5e1"],
]);
// 31 December 2026: confirmed the mounted Ribe swim/Christmas charts
// (all four reviewed image variants) and the same dated public Lemvig
// calendar. Exact alternate markup fingerprints were verified on two hosts.
const currentEditions=new Map([
  [ribe,"554503fb1a8a20b3299d564c2a15de7cfe373ad946d33b76ae29c177402ef9ab"],
  [ribeRules,"9e7bde20ebe12390737ea0ddb2b49ea5631a2add5bf947055e7a75d1b4a69aef"],
  [lemvig,"4aa2a305b5f79da4a9f3da22bbfcb4ac625b9446944249bf6f94845ccb9c5855"],
]);
const editionStart = "2026-12-11";
const text = value => String(value ?? "").replace(/\s+/gu," ").trim().normalize("NFC");
const day = value => new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"}).format(new Date(value));
const iso = (month, date) => (month === 12 ? "2026-12-" : "2027-01-") + String(date).padStart(2,"0");
const min = clock => { const [h,m] = clock.split(":").map(Number); return 60*h+m; };
const slots = (...times) => times.map(([a,b])=>({ start:min(a),end:min(b) }));
const nullWeek = () => Array(7).fill(null);
const group = (label,week,source,validTo,kind="swim") => ({
  kind,label,week,source,notes:[],validFrom:editionStart,validTo,...(kind==="swim"?{facilityOnly:true}:{}),
});
const gate = (source,validTo) => group("Sidste adgang ikke oplyst",nullWeek(),source,validTo,"entry");
const scope = (from,to,label,intervals) => ({ kind:"swim",from,to,...(label?{label}:{}),intervals });

const volatileLemvig = new Set(["css/datepicker.css","css/style.css","css/themes/theme_deepbluesea.css"]);
export function westJutlandEdition(html,url) {
  if (url !== lemvig) return danish42Edition(html,url);
  const $ = load(html);
  // Halbooking cache-busts only these CSS links with the server clock.
  $("head link[rel~=stylesheet i][href]").each((_,node) => {
    const link = $(node);
    const [path,clock] = link.attr("href").split("?");
    if (volatileLemvig.has(path) && /^\d{2}:\d{2}:\d{2}$/u.test(clock)) link.attr("href",path);
  });
  return danish42Edition($.html(),url);
}
export function reviewedWestJutlandEdition(result,url) {
  return !result.redirectsPage && editions.has(url) &&
    (editions.get(url)===result.digest || currentEditions.get(url)===result.digest);
}
function checkedPage(html,url) {
  const result = westJutlandEdition(html,url);
  if (!reviewedWestJutlandEdition(result,url)) {
    throw new Error("West Jutland: source edition or visible notice changed: "+url);
  }
  return load(html);
}
function visible($,element) {
  return [element,...$(element).parents().toArray()].every(node =>
    !["template","noscript"].includes(node.name) && !Object.hasOwn(node.attribs??{},"hidden") &&
    !Object.hasOwn(node.attribs??{},"inert") && node.attribs?.["aria-hidden"]?.toLowerCase() !== "true" &&
    !/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?)(?:\s*!important)?\s*(?:;|$)/iu.test(node.attribs?.style??""));
}
function approveEvidence(html,url,assets) {
  const $ = checkedPage(html,url);
  if (new URL($("head link[rel=canonical]").attr("href")??url,url).href !== url ||
      $("head link[rel=canonical]").length !== 1) throw new Error("West Jutland: canonical publisher changed: "+url);
  for (const [asset,,,variantOf] of assets) {
    const mounts = $("main img[src],article img[src],#content img[src]").filter((_,node) => {
      const img = $(node);
      if (!visible($,node) || new URL(img.attr("src"),url).href!==(variantOf??asset)) return false;
      return !variantOf || new URL(img.attr("data-orig-src")??url,url).href===asset;
    });
    if (mounts.length !== 1) throw new Error("West Jutland: reviewed swim chart not uniquely mounted: "+asset);
  }
  return $;
}
async function exactGet(url,mime,fetchImpl) {
  const response = await fetchSourceResponse(url,
    { signal:AbortSignal.timeout(12000),headers:{accept:mime} },
    (destination,options) => {
      if (destination.href !== url) throw new Error("West Jutland: unapproved source redirect: "+url);
      return fetchImpl(destination.href,options);
    });
  if (!response.ok || response.url && response.url!==url || response.headers.has("refresh") ||
      response.headers.get("content-type")?.split(";",1)[0].trim().toLowerCase()!==mime) {
    await response.body?.cancel();
    throw new Error("West Jutland: unexpected official response: "+url);
  }
  return readSourceResponse(response,mime==="text/html"?"text":"bytes");
}
const checkAssets = async (url,assets,fetchImpl,html,detailsUrl) => {
  const $ = approveEvidence(html,url,assets);
  // Confirm the public overview points to the exact hours page before
  // relying on its explicit rules on combined swim and wellness evenings.
  const details = detailsUrl ? await exactGet(detailsUrl,"text/html",fetchImpl) : undefined;
  if (details) {
    const detailPage = checkedPage(details,detailsUrl);
    const hoursLink = detailPage("main a[href],article a[href],#content a[href]").toArray()
      .some(node=>new URL(detailPage(node).attr("href"),detailsUrl).href===url && visible(detailPage,node));
    if (!hoursLink || !$("a[href]").toArray().some(node=>new URL($(node).attr("href"),url).href===detailsUrl)) {
      throw new Error("Ribe: official swimming overview linkage changed");
    }
  }
  const bytes = await Promise.all(assets.map(([asset,mime]) => exactGet(asset,mime,fetchImpl)));
  return { details, hashes:bytes.map(bytes=>createHash("sha256").update(bytes).digest("hex")) };
};
function verifySource(html,source,asked,id,url,last,extra,assets,detailsUrl) {
  const today=day(source.checkedAt);
  if (asked!==id || source.url!==url || today<editionStart || today>last) throw new Error(id+": no reviewed active edition");
  if (assets) {
    approveEvidence(html,url,assets);
    if (!extra || extra.hashes?.length!==assets.length || assets.some((asset,i)=>asset[2]!==extra.hashes[i])) {
      throw new Error(id+": swim chart bytes changed");
    }
    if (detailsUrl) checkedPage(extra.details,detailsUrl);
  } else checkedPage(html,url);
  return today;
}

const vFamily = "Åben for alle";
const vMorning = "Morgensvømning";
const vLap = "Motionssvømning";
const vLapEvening = "Motionssvømning aften";
const vLast = "2027-01-31";
const V = "dk-vildbjerg-sports-og-kulturcenter";
const vDaily = {
  "2026-12-19":{[vMorning]:slots(["07:30","08:30"]),[vFamily]:slots(["14:00","17:00"])},
  "2026-12-20":{[vLap]:slots(["09:00","10:00"]),[vFamily]:slots(["10:00","13:00"])},
  "2026-12-21":{[vMorning]:slots(["06:00","07:30"]),[vLap]:slots(["10:00","11:00"]),[vFamily]:slots(["10:00","12:30"])},
  "2026-12-22":{[vFamily]:slots(["14:00","17:00"])},
  "2026-12-23":null,"2026-12-24":null,"2026-12-25":null,"2026-12-26":null,
  "2026-12-27":{[vLap]:slots(["09:00","10:00"]),[vFamily]:slots(["10:00","13:00"])},
  "2026-12-28":{[vMorning]:slots(["06:00","07:30"]),[vLap]:slots(["10:00","11:00"]),[vFamily]:slots(["10:00","12:30"])},
  "2026-12-29":{[vFamily]:slots(["14:00","17:00"])},
  "2026-12-30":{[vMorning]:slots(["06:00","07:30"]),[vLap]:slots(["10:00","11:00"]),[vFamily]:slots(["10:00","12:30"])},
  "2026-12-31":null,"2027-01-01":null,
  "2027-01-02":{[vMorning]:slots(["07:30","08:30"]),[vFamily]:slots(["14:00","17:00"])},
  "2027-01-03":{[vLap]:slots(["09:00","10:00"]),[vFamily]:slots(["10:00","13:00"])},
  "2027-01-04":{[vMorning]:slots(["06:00","07:30"]),[vLap]:slots(["10:00","11:00"]),[vFamily]:slots(["10:00","12:30"])},
};
function parseVildbjerg(html,source,id,extra) {
  verifySource(html,source,id,V,vildbjerg,vLast,extra,vildAssets);
  const weekdays = [slots(["06:00","07:30"]),[],slots(["06:00","07:30"]),[],slots(["06:00","07:30"]),slots(["07:30","08:30"]),[]];
  const lapWeek = [slots(["10:00","11:00"]),[],slots(["10:00","11:00"]),[],slots(["10:00","11:00"]),[],slots(["09:00","10:00"])];
  const familyWeek = [[],[],slots(["18:00","20:00"]),[],[],slots(["14:00","17:00"]),slots(["10:00","13:00"])];
  const eveningWeek = [[],slots(["19:30","21:00"]),[],slots(["19:30","21:00"]),[],[],[]];
  const programs = [group(vMorning,weekdays,source,vLast),group(vLap,lapWeek,source,vLast),
    group(vFamily,familyWeek,source,vLast),group(vLapEvening,eveningWeek,source,vLast)];
  const exceptions = Object.entries(vDaily).flatMap(([date,data]) => data ?
    programs.map(p=>scope(date,date,p.label,data[p.label]??[])) : [scope(date,date,undefined,[])]);
  // The brochure explicitly limits exclusive pensioner and toddler sessions.
  // They are not imported as a general public programme. Reception hours
  // cannot verify early/holiday ticket handling or a last-admission cutoff.
  return {hours:[...programs,gate(source,vLast)],exceptions};
}

const R = "dk-ribe-fritidscenter";
const rLast = "2027-01-31";
const rGroup = "Offentlig svømning";
const rAdults = "Rolig svømning for voksne";
const restrictedRibe = slots(["19:00","21:30"]).map(row=>({...row,restricted:true}));
function parseRibe(html,source,id,extra) {
  verifySource(html,source,id,R,ribe,rLast,extra,ribeAssets,ribeRules);
  const mornings = slots(["06:00","08:00"],["14:30","17:00"]);
  const weekend = slots(["07:00","09:00"],["11:00","16:00"]);
  const publicWeek = [
    mornings,mornings,[...mornings,...slots(["19:00","21:30"])],mornings,mornings,weekend,weekend,
  ];
  const adultWeek = [restrictedRibe,[],[],[],[],[],[]];
  const closed = new Set([iso(12,24),iso(12,25),iso(12,31),iso(1,1)]);
  const exceptions = [...[23,24,25,26,27,28,29,30,31].map(date=>iso(12,date)),...[1,2,3].map(date=>iso(1,date))]
    .flatMap(date=>{
      if (closed.has(date)) return [scope(date,date,undefined,[])];
      // The festive poster confirms early access for morning-card holders
      // but does not state it is available with a one-off ticket. Retain the
      // unrestricted 10–16 part without guessing the earlier admission.
      const swim = slots(["10:00","16:00"],...([iso(12,23),iso(12,30)].includes(date)?[["19:00","21:30"]]:[]));
      return [scope(date,date,rGroup,swim),scope(date,date,rAdults,date===iso(12,28)?restrictedRibe:[])];
    });
  return {hours:[group(rGroup,publicWeek,source,rLast),group(rAdults,adultWeek,source,rLast),gate(source,rLast)],exceptions};
}

const L = "dk-lemvig-idraets-kulturcenter";
const lemGroup = "Offentlig svømning";
const lemLast = "2027-01-03";
function parseLemvig(html,source,id) {
  verifySource(html,source,id,L,lemvig,lemLast);
  const $=load(html);
  const rows=$(".grid.row .row.seven-cols > .col-sm-1 > div > .boxmain");
  if ($("title").text()!=="Lemvig Idræts- & Kulturcenter" || !text($("#headline2").text()).endsWith("> Åbningstider svømmehal") ||
      text($(".grid.row h2").text())!=="December 2026" || rows.length!==35) throw new Error("Lemvig: public swimming calendar changed");
  const exceptions=[];
  const days=new Set();
  for(const node of rows.toArray()) {
    const box=$(node);
    const stamp=/^(?:Man|Tir|Ons|Tor|Fre|Lør|Søn) (\d{1,2})\. (nov|dec|jan) (2026|2027)$/u.exec(text(box.find("> .boxhead .size12").text()));
    if(!stamp)throw new Error("Lemvig: date row not explicit");
    const [,d,month,y]=stamp;
    const date=y+"-"+({nov:"11",dec:"12",jan:"01"})[month]+"-"+d.padStart(2,"0");
    if(days.has(date))throw new Error("Lemvig: overlapping calendar day");
    days.add(date);
    if(date<editionStart||date>lemLast)continue;
    const intervals=[];
    const cards=box.find("> .collapse > .np > div");
    for(const card of cards.toArray()) {
      const row=$(card);
      const names=row.find(".lheight16 > span").toArray().map(node=>text($(node).text()));
      if(!names.length||names.some(name=>name!==lemGroup))throw new Error("Lemvig: unrecognized event on public swimming calendar");
      const time=/^([0-2]\d:[0-5]\d) - ([0-2]\d:[0-5]\d)$/u.exec(text(row.find("> .strong").text()));
      if(!time||min(time[1])>=min(time[2])||min(time[2])>1440)throw new Error("Lemvig: changed clock row");
      intervals.push(...slots([time[1],time[2]]));
    }
    if(intervals.some((interval,i)=>intervals.slice(i+1).some(other=>other.start<interval.end&&interval.start<other.end))) {
      throw new Error("Lemvig: competing swimming sessions");
    }
    exceptions.push(intervals.length ? scope(date,date,lemGroup,intervals) : {kind:"swim",label:lemGroup,from:date,to:date,unconfirmed:true});
  }
  // An empty dedicated date is no positive; it is not an authoritative
  // building closure. The calendar confirms individual public dates only.
  const expected=(Date.parse(lemLast)-Date.parse(editionStart))/86_400_000+1;
  if(exceptions.length!==expected)throw new Error("Lemvig: incomplete dated public calendar");
  return {hours:[group(lemGroup,nullWeek(),source,lemLast),gate(source,lemLast)],exceptions};
}

// Exact immutable public DK edition 20261211T134734727Z. These are
// catalogue identities, not new visitor-address assertions (Ribe Swim has
// its own entrance and Vildbjerg's operator also lists Sports Allé 6).
const destinations = {
  [V]: ["Vildbjerg Sports- og Kulturcenter","Herning","657","Stadionvej 3, 7480 Vildbjerg",[56.1954645,8.7690282],vildbjerg,
    [["25 m bassin","lap",25,6],["Varmtvandsbassin","leisure",null,null],["Spabad","leisure",null,null]]],
  [R]: ["Ribe Fritidscenter","Esbjerg","561","Sportsvej 8, 6760 Ribe",[55.3323429,8.7801615],"https://ribefritidscenter.dk/",
    [["25 meters bassin","lap",25,6],["Børnebassin",null,null,null],["Babybassin/soppebassin",null,null,null],
      ["Wellness varmtvandsbassin",null,null,null],["Spabad","leisure",null,null],["Årstidskar/koldtvandsbassin",null,null,null]]],
  [L]: ["Lemvig Idræts & Kulturcenter","Lemvig","665","Christinelystvej 8, 7620 Lemvig",[56.5410161,8.2989337],
    "https://lemvig-idraets-og-kulturcenter.dk/newlook/default.asp?f=skiftprefix",
    [["25 m bassin","lap",25,6],["Varmtvandsbassin",null,null,null],["Spa med massagedyser","leisure",null,null]]],
};
const structure = pools => pools?.map(pool=>[pool.name,pool.kind??null,pool.length??null,pool.lanes??null]);
function validateDestination(id,facility,section) {
  const [name,municipality,code,address,location,website,basins]=destinations[id];
  if (facility?.id!==id || facility.name!==name || facility.operator!=="" ||
      facility.municipality!==municipality || facility.municipalityCode!==code ||
      facility.sections?.length!==1 || facility.sections[0]!==section || facility.upcoming || facility.hotel ||
      section?.id!==id || section.name!==name || section.address!==address ||
      section.website!==website || section.environment!=="indoor" || section.reservationOnly || section.memberSwimming ||
      section.statusRequired || section.outdoorStatusRequired ||
      section.pools?.some(pool=>pool.restricted || pool.swimLength!==undefined || (pool.quantity??1)!==1) ||
      !isDeepStrictEqual(section.location,location) || !isDeepStrictEqual(structure(section.pools),basins)) {
    throw new Error(id+": catalogue destination identity changed; retaining last-good");
  }
  if (section.closure || section.holidays?.length || section.notices?.length ||
      section.schedules?.length || section.booking?.length || section.sources?.hoursSupplement) {
    throw new Error(id+": independently scoped schedule or notice; retaining last-good");
  }
}
function sameUnordered(a,b) {
  if (a.length!==b.length) return false;
  const unmatched=[...b];
  for (const value of a) {
    const index=unmatched.findIndex(other=>isDeepStrictEqual(value,other));
    if (index<0) return false;
    unmatched.splice(index,1);
  }
  return true;
}
const guardedAdapter = (id,url,project,assets,detailsUrl) => ({
  id,url,
  async extra({fetchImpl=globalThis.fetch,html,facility,section,source}) {
    validateDestination(id,facility,section);
    const prior=section.sources?.hours;
    const initial=!section.hours?.length && !section.exceptions?.length &&
      prior?.checkedAt==="" && prior.url===destinations[id][5];
    if (!initial && (prior?.url!==url || !Number.isFinite(Date.parse(prior.checkedAt)) || (source && Date.parse(prior.checkedAt)>Date.parse(source.checkedAt)) ||
        !section.hours?.length)) {
      throw new Error(id+": independent previous hours or exceptions; retaining last-good");
    }
    const proof=assets ? await checkAssets(url,assets,fetchImpl,html,detailsUrl) : undefined;
    if (!initial) {
      const owned=project(html,prior,id,proof);
      if (!sameUnordered(section.hours,owned.hours) || !sameUnordered(section.exceptions,owned.exceptions)) {
        throw new Error(id+": independent previous hours or exceptions differ; retaining last-good");
      }
    }
    return {checkedDestination:id,proof};
  },
  parse(html,source,asked,checked) {
    if (checked?.checkedDestination!==id) throw new Error(id+": destination has not been verified");
    return project(html,source,asked,checked.proof);
  },
});
export const westJutlandRemainingPools = [
  guardedAdapter(V,vildbjerg,parseVildbjerg,vildAssets),
  guardedAdapter(R,ribe,parseRibe,ribeAssets,ribeRules),
  guardedAdapter(L,lemvig,parseLemvig),
];
