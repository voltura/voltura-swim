import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { parseValkeakoskiPool, valkeakoskiPoolUrl } from "./finnish-pool-hours-uw.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const nokiaUrl = "https://www.nokiankaupunki.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli/";
const nokiaHoliday = "https://www.nokiankaupunki.fi/tiedotteet/joulunajan-ohjelma-nokian-uimahallissa/";
const orivesiUrl = "https://orivesi.fi/asukkaalle/liikunta/uimahalli/";
const destinations = new Map([
  ["fi-nokian-uimahalli", ["Nokian uimahalli","Nokia","536","Välikatu 24, 37100 Nokia",505917,[61.4788516837692,23.5140880312776],nokiaUrl]],
  ["fi-oriveden-uimahalli", ["Oriveden uimahalli","Orivesi","562","Koulutie 3, 35300 Orivesi",505925,[61.6805664077762,24.3603486233701],orivesiUrl]],
  ["fi-valkeakosken-uimahalli", ["Valkeakosken uimahalli","Valkeakoski","908","Apiankatu 7, 37600 Valkeakoski",505994,[61.2651895932382,24.0368838719505],valkeakoskiPoolUrl("fi-valkeakosken-uimahalli")]],
]);
function pirkanmaaDestination(facility,section) {
  const identity=destinations.get(facility.id);
  if(!identity) return false;
  const [name,city,code,address,lipas,position,official]=identity;
  const directory="https://api.lipas.fi/v1/sports-places/"+lipas;
  // Nokia's lap pool was renamed Pääallas -> Kuntoallas in the reviewed
  // pool inventory (official page, 2026-12-12); accept both names.
  const basins=section.pools.filter(pool=>pool.name==="Pääallas"||pool.name==="Kuntoallas");
  return facility.sections.length===1 && facility.name===name && facility.operator===city &&
    facility.municipality===city && facility.municipalityCode===code && section.name===name &&
    section.id===facility.id && section.environment==="indoor" && section.address===address &&
    [directory,official].includes(section.website) && section.location?.length===2 &&
    position.every((value,i)=>Math.abs(section.location[i]-value)<0.00001) &&
    !section.reservationOnly && !section.memberSwimming &&
    basins.length===1 && basins[0].kind==="lap" && basins[0].length===25 &&
    (basins[0].swimLength??25)===25 && (basins[0].quantity??1)===1 && !basins[0].restricted;
}

function pirkanmaaCanReplace(section,parsed,source) {
  const prior=section.sources?.hours, extra=section.sources?.hoursSupplement;
  if (!section.hours.length && !section.exceptions.length &&
      prior?.checkedAt==="" && prior.url===section.website && !extra) return true;
  // Exceptions-only reviewed seed (Christmas rows seeded standalone, weekly
  // programme collector-owned): the seed proof is this same official page,
  // so a fresher anchored parse supersedes it — otherwise canReplace froze
  // the seed forever and the weekly programme never arrived (Nokia and
  // Valkeakoski, 2026-12-12). Guard: no programme to protect, every seeded
  // row inside this edition, swim/entry kinds only, and any supplement the
  // seed already carries must be the collector's own. A seed row beyond
  // the edition (e.g. a separately verified later closure) still blocks.
  if (!section.hours.length && prior?.url===source.url &&
      Number.isFinite(Date.parse(prior.checkedAt)) &&
      Date.parse(prior.checkedAt)<Date.parse(source.checkedAt) &&
      (!extra || (parsed.hoursSupplement && extra.url===parsed.hoursSupplement.url)) &&
      section.exceptions.every(e=>(e.kind==="swim"||e.kind==="entry") &&
        e.from>=from && e.to<=through)) return true;
  // Same exceptions-only seed, but the prior hours proof is still the
  // empty LIPAS placeholder while the section website already points at
  // this official page (Orivesi Christmas seed, 2026-12-14). Destination
  // identity is exact-checked separately; no programme exists to protect.
  if (!section.hours.length && prior?.checkedAt==="" &&
      prior.url?.startsWith("https://api.lipas.fi/") &&
      section.website===source.url && !extra &&
      section.exceptions.every(e=>(e.kind==="swim"||e.kind==="entry") &&
        e.from>=from && e.to<=through)) return true;
  if (prior?.url!==source.url || !Number.isFinite(Date.parse(prior.checkedAt)) ||
      Date.parse(prior.checkedAt)>=Date.parse(source.checkedAt)) return false;
  if (Boolean(extra)!==Boolean(parsed.hoursSupplement) ||
      extra && (extra.url!==parsed.hoursSupplement.url || extra.checkedAt!==prior.checkedAt)) return false;
  // Labels/URLs are shared with other source owners. Only the exact prior
  // programme and reviewed exception set from this edition may be restamped.
  // A separately verified closure, even under the same label, stays intact.
  // The earlier Valkeakoski edition stopped at Epiphany and left both
  // Jan 5 clocks unknown. The explicit holiday-eve rule now confirms
  // Tuesday's regular timetable. Keep any independently changed row.
  if (section.id === valkeakoskiId && source.url === valkeakoskiUrl &&
      prior.checkedAt === "2026-12-12T08:15:17.339Z" && parsed.hours.length === 2 &&
      ymd.format(new Date(source.checkedAt)) >= "2026-12-30") {
    const original = parsed.hours.map(h => ({ ...h, source: prior, validTo: "2027-01-06" }));
    const unknown = original.map(({kind,label}) => ({
      from: "2027-01-05", to: "2027-01-05", kind, label, unconfirmed: true,
    }));
    if (isDeepStrictEqual(section.hours,original) &&
      isDeepStrictEqual(section.exceptions,[...parsed.exceptions,...unknown])) return true;
  }
  // The published Nokia timetable ended on Epiphany, while the
  // current parser covers January. Migrate just that exact earlier pair,
  // including its specific recorded time and complete holiday exceptions.
  if (section.id === "fi-nokian-uimahalli" && source.url === nokiaUrl &&
      prior.checkedAt === "2026-12-12T08:15:17.339Z" && parsed.hours.length === 2 &&
      ymd.format(new Date(source.checkedAt)) >= "2026-12-30") {
    const original = parsed.hours.map(h => ({ ...h, source: prior, validTo: "2027-01-06",
      notes: h.notes.filter(note => !nokiaWinterNotes.includes(note)) }));
    if (isDeepStrictEqual(section.hours,original) && isDeepStrictEqual(section.exceptions,parsed.exceptions)) return true;
  }
  return section.hours.every(group=>group.source?.url===prior.url && group.source.checkedAt===prior.checkedAt) &&
    isDeepStrictEqual(section.hours.map(group=>({...group,source})),parsed.hours) &&
    isDeepStrictEqual(section.exceptions,parsed.exceptions);
}

const from = "2026-12-11";
const through = "2027-01-31";
const ymd = new Intl.DateTimeFormat("en-CA", { timeZone:"Europe/Helsinki" });
const normalize = s => s.replace(/[–—−]/gu,"-").replace(/\s+/gu," ").trim().toLowerCase();
const selector = "h1,h2,h3,h4,p,li,tr";
const scheduleNotice = /(?:lipunmyynti|kass(?:a|apalvelut)|sisäänpääsy|allastiloista|altaat poistuvat|allas- ja liikuntatilat|yleisöuinti).{0,85}(?:sulje|päätty|loppuu|ennen|pois|klo|minute|minuut)/u;
const explicitCutoff = /^(?:kassa(?:palvelut)? sulje|lipunmyynti (?:päätty|sulje)|sisäänpääsy (?:loppuu|päätty)|allastiloista on poistuttava|allas- ja liikuntatilat sulkeu)/u;
const dateSignal = /(?<!\d)(?:\d{1,2})\.(?:12|1)\.(?!\d{2,})/u;

function view(html, title) {
  const $ = load(html);
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,node)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style"))).remove();
  const main = $("main");
  const blocks = main.find(selector).toArray().filter(e => !$(e).find(selector).length)
    .map(e => ({ tag:e.name, text:normalize($(e).text()) })).filter(x => x.text);
  if (main.length !== 1 || blocks.filter(b => b.tag === "h1").length !== 1 ||
    !blocks.some(b => b.tag === "h1" && b.text === normalize(title))) throw new Error("Unreviewed Pirkanmaa page identity");
  return {blocks,$,main};
}

function exactRegion(blocks, heading, reviewed) {
  const heads = blocks.flatMap((b,i) => /^h[234]$/u.test(b.tag) && b.text === normalize(heading) ? [i] : []);
  if (heads.length !== 1) throw new Error("Missing or repeated Pirkanmaa hours heading");
  const start = heads[0] + 1, end = blocks.findIndex((b,i) => i >= start && /^h[234]$/u.test(b.tag));
  const actual = blocks.slice(start, end === -1 ? undefined : end).map(b => b.text);
  if (JSON.stringify(actual) !== JSON.stringify(reviewed.map(normalize))) throw new Error("Pirkanmaa source schedule changed");
}

const nokiaVenue = ["Maanantai: 13:30-21:00 Tiistai: 6:00-21:00 Keskiviikko: 6:00-21:00 Torstai: 8:00-21:00 Perjantai: 6:00-20:00 Lauantai: 10:00-17:00 Sunnuntai: 10:00-17:00Tiistaisin, keskiviikkoisin ja perjantaisin klo 6:00-7:00 sisäänpääsy kulkuporteista vain voimassaolevilla sarja- tai kausikorteilla (kassa suljettu)Liikuntaesteiset saavat tarvittaessa LE- pukutilan avaimen tiistaisin, keskiviikkoisin ja perjantasin klo 6:00-7:00 aikavälillä soittamalla numeroon: 040 8443973"];
const nokiaCashier = ["Maanantai: 13:30-19:45Tiistai: 07:00-19:45Keskiviikko 07:00-19:45Torstai: 08:00-19:45Perjantai: 07:00-18:45Lauantai: 10:00-15:45Sunnuntai: 10:00-15:45"];
const nokiaDates = [
  "Lauantai 5.12. 10-17 Sunnuntai 6.12. suljettu Keskiviikko 23.12. 6-16 Torstai 24.12. suljettu Perjantai 25.12. suljettu Lauantai 26.12. suljettu Sunnuntai 27.12 10-17 Maanantai 28.12. 12-20 Tiistai 29.12. 12-20 Keskiviikko 30.12. 12-20 Torstai 31.12. suljettu Perjantai 1.1. suljettu",
  "Kassa suljetaan 1h 15 min ennen uimahallin sulkemisaikaa.",
];
const nokiaExit = "Allas- ja liikuntatilat sulkeutuvat 30 minuuttia ja saunat 15 minuuttia ennen uimahallin sulkemisaikaa.";
const nokiaSundayEvent = "Uimahalli on auki klo 10-17. Tällöin järjestetään normaalisti 45 min sporttivesijumppa klo 14-14:45. Ilmoittautuminen jumppaan Lyytin kautta alkaa 24.12. klo 14. Kts. vesijumppaan ilmoittautuminen";
const nokiaBetweenDaysEvent = "Uimahalli on avoinna klo 12-20. Vesijumppia ei järjestetä välipäivinä. Kuntoaltaan 1-3 radoille kasataan kelluva vesiesterata, tutummin wibit-rata. Rata on asiakkaiden käytössä klo 13-18 välisen ajan. Rata on tarkoitettu uimataitoisille lapsille ja aikuisille. Osallistuminen uintimaksulla.";
const nokiaJanuaryEvent = "Keskiviikkona 6.1.2027 uimahalli on auki klo 12-20. Uimahallin kuntoaltaassa järjestetään peuhupäivä, jonka vuoksi KOKO kuntoallas on varattu klo 12-15 välisen ajan. Peuhupäivä on uimataitoisille lapsille ja aikuisille tarkoitettu tapahtuma, jossa kuntoaltaaseen ladataan uimahallin kelluvia vesileikkivälineitä (patjat, pötköt, lautat ym.), joiden kanssa saa omatoimisesti peuhata kolmen tunnin ajan! Osallistuminen uintimaksulla.";
const nokiaWinterNotes = [
  "28.–30.12.2026 klo 13–18 uimareille ja vesijuoksijoille on käytössä kolme rataa. Wibit-vesiesterata on uimataitoisille.",
  "Loppiaisen peuhupäivänä kuntoaltaaseen voi mennä vain uimataitoisena tai uimataitoisen henkilön välittömässä läheisyydessä.",
];
function nokiaProgrammeNotices(supplement) {
  const { $, main } = supplement;
  const event = text => main.find("p").filter((_, node) => normalize($(node).text()) === normalize(text));
  const december = event(nokiaBetweenDaysEvent), january = event(nokiaJanuaryEvent);
  if (december.length !== 1 || january.length !== 1 ||
      normalize(december.prev().text()) !== "maanantai 28.12. - keskiviikko 30.12." ||
      normalize(december.next().text()) !== "huom! uimareille ja vesijuoksijoille vain 3 rataa käytössä klo 13-18." ||
      normalize(january.next().text()) !== normalize("Huom! Kuntoaltaan matala pääty on 120cm syvä ja allas syvenee toiseen päätyyn (neljään metriin asti), joten jalat eivät suurimmaksi osin yletä pohjaan. Tämän vuoksi altaaseen menevien tulee olla uimataitoisia, tai uimataitoisen henkilön välittömässä läheisyydessä. Esimerkiksi kellukkeellinen lapsi on altaassa vanhemman vastuulla.")) {
    throw Error("Nokia event restrictions changed");
  }
  return nokiaWinterNotes;
}
const nokiaHolidayRows = [
  "6.12. suljettu", "23.12. auki klo 6-16", "24.12.-26.12. suljettu", "27.12. auki klo 10-17",
  "28.12.-30.12. auki klo 12-20", "31.12.-1.1. suljettu", "6.1. auki klo 12-20",
];

const orivesiRegular = [
  "Ma klo 12-20", "Ti klo 8-20", "Ke klo 6-20", "To klo 8-20", "Pe klo 6-20", "La klo 12-16", "Su klo 12-16",
  "Lipunmyynti päättyy 60 minuuttia ennen sulkemisaikaa. Allastiloista on poistuttava arkisin klo 19.30 ja viikonloppuisin klo 15.30.",
];
const orivesiHoliday = [
  "24.11.2026 suljettu kaukolämpöverkon huoltotöiden vuoksi", "5-6.12.2026 suljettu huoltotöiden vuoksi",
  "24.12-26.12.2026 suljettu", "31.12-1.1.2027 suljettu",
];

const closedDays = ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"];
const unknown = ["2026-12-23","2027-01-05","2027-01-06"];
const slots = (times, offset) => times.length ? [{ start:times[0], end:times[1]-offset }] : [];
function verified(source, id, actualId, url) {
  if (id !== actualId || source.url !== url || !Number.isFinite(Date.parse(source.checkedAt))) throw new Error("Pirkanmaa source mismatch");
  const stamp = ymd.format(new Date(source.checkedAt));
  if (stamp < from || stamp > through) throw new Error("Pirkanmaa reviewed edition expired");
}

function result(source, week, dated, gate, notes, hoursSupplement) {
  const groups = [{ kind:"swim", label:"Yleisuinti", offset:30 }, { kind:"entry", label:"Kertakäynnin sisäänpääsy", offset:gate }];
  return {
    hours:groups.map(({ kind,label,offset }) => ({ kind,label,source,notes:kind==="swim"?notes:[],
      ...(kind==="swim"&&{facilityOnly:true}), validFrom:from,validTo:through,week:week.map(times=>slots(times,offset)) })),
    exceptions:dated.sort(([a],[b]) => a.localeCompare(b)).flatMap(([date,times]) => groups.map(({ kind,label,offset }) =>
      ({ from:date,to:date,kind,label,...(times === null ? {unconfirmed:true} : {intervals:slots(times,offset)}) }))),
    ...(hoursSupplement && { hoursSupplement }),
  };
}

function checkExtraSchedule(blocks, allow) {
  const allowed = new Set(allow.map(normalize));
  if (blocks.some(b => !allowed.has(b.text) && (explicitCutoff.test(b.text) || (scheduleNotice.test(b.text) && dateSignal.test(b.text))))) {
    throw new Error("New dated Pirkanmaa admission or pool-exit notice");
  }
}


const heads="h1,h2,h3,h4,h5,h6,summary";
const noticeBlocks=heads+",article,aside,dd,div,li,p,section,td,[role=alert]";
const scopeBoundaries="article,aside,section,[role=alert]";
const nearbyNotice=scopeBoundaries+",.notice,.alert,.notification,.message-block";
const relevant=/\b(?:uimahalli\p{L}*|yleisöuin\p{L}*|uima-alta\p{L}*|allastil\p{L}*|lippukass\p{L}*|lipunmyyn\p{L}*|kassa\p{L}*|sisäänpääs\p{L}*)\b/u;
const unrelated=/\b(?:kahvio\p{L}*|kahvila\p{L}*|kuntosali\p{L}*|sauna\p{L}*|jäähalli\p{L}*|kirjasto\p{L}*)\b/u;
const scopeDate=/\b\d{1,2}\s*\.\s*(?:12|1)(?!\d)\s*\.?|\b\d{1,2}\s*\.\s*(?:joulu|tammi)kuuta\b/u;
const urgent=/\b(?:uimahalli\p{L}*|yleisöuin\p{L}*|allastil\p{L}*)\b.{0,55}\b(?:kokonaan\s+suljettu|suljettu\s+toistaiseksi|ei\s+ole\s+auki|peruttu|perutaan|(?:poikkeuksellisesti|toistaiseksi)\s+kiinni)\b/u;
const operation=/\b(?:sulje\p{L}*|sulkeu\p{L}*|kiinni|peruttu|perutaan|päätty\p{L}*|loppu\p{L}*|ei\s+(?:järjestetä\s+)?(?:yleisöuintia|uintia|avoinna|auki)|poistuttava)\b/u;
const timeSignal=/\bklo\s*\d|\b\d{1,2}(?:[.:]\d{2})?\s*-\s*\d{1,2}/u;
const bareHours=/^(?:klo\s*)?\d{1,2}(?:[.:]\d{2})?\s*-\s*\d{1,2}(?:[.:]\d{2})?\.?$/u;
const eventHeading=/\b(?:kynttilä\p{L}*|vesidisco\p{L}*|peuhupäivä\p{L}*|tapahtuma\p{L}*)\b/u;
const datedOwnLine=/^\d{1,2}\s*\.\s*(?:12|1)(?!\d)\s*\.?\s*[:,-]?\s*(?:sulje\p{L}*|auki\b|avoinna\b|kiinni\b|ei\s+(?:yleisöuintia|uintia))/u;
function checkNearbyOperations(view, reviewed) {
  const {$,main}=view;
  const allowed=new Set(reviewed.map(normalize));
  const nearestHeading=node=>{
    for(let cur=$(node);cur.length&&!cur.is("html,body,main");cur=cur.parent()){
      if(cur.is(heads)) return normalize(cur.text());
      const local=cur.children(heads).first();
      if(local.length) return normalize(local.text());
      if(cur.is(scopeBoundaries)) {
        const wrapped=cur.children("div,header").children(heads);
        return wrapped.length===1?normalize(wrapped.text()):"";
      }
      const preceding=cur.prevAll(heads).first();
      if(preceding.length) return normalize(preceding.text());
    }
    return "";
  };
  const outside=main.prev().add(main.next()).filter(nearbyNotice+",p")
    .add(main.prev().find(nearbyNotice)).add(main.next().find(nearbyNotice));
  const nodes=main.find(noticeBlocks).add(outside).add(outside.find(noticeBlocks));
  for(const node of nodes.toArray()) {
    if($(node).closest("header,nav,footer").length) continue;
    const value=normalize($(node).contents().filter((_,child)=>child.type==="text"||
      (child.type==="tag"&&!$(child).is(noticeBlocks)&&!$(child).find(noticeBlocks).length)).text());
    if(!value||allowed.has(value)) continue;
    const heading=nearestHeading(node), scope=value+" "+heading;
    if(unrelated.test(scope)&&!relevant.test(scope)) continue;
    const scopedNotice=$(node).closest(nearbyNotice).length>0;
    const datedNotice=scopedNotice&&scopeDate.test(heading)&&!eventHeading.test(heading);
    // Native tables/holiday lists are already compared to the exact reviewed
    // edition, but a new visible semantic notice anywhere around them is not.
    const conflict=operation.test(value) || bareHours.test(value) || (relevant.test(value)&&timeSignal.test(value));
    if(datedOwnLine.test(value) || urgent.test(value) || (scopeDate.test(scope)&&conflict&&
       (datedNotice||relevant.test(value)||relevant.test(heading)))) {
      throw new Error("New dated Pirkanmaa admission or pool-exit notice: "+value.slice(0,110));
    }
  }
}

export const pirkanmaaPools = [
  { id:"fi-nokian-uimahalli",url:nokiaUrl,extraUrl:nokiaHoliday,destination:pirkanmaaDestination,canReplace:pirkanmaaCanReplace,parse(html,source,id,extraHtml) {
    verified(source,id,"fi-nokian-uimahalli",nokiaUrl);
    const primary = view(html,"Uimahalli"), supplement = view(extraHtml,"Joulunajan ohjelma Nokian uimahallissa");
    const {blocks}=primary, {blocks:extra}=supplement;
    exactRegion(blocks,"Uimahallin aukioloajat",nokiaVenue);
    exactRegion(blocks,"Kassan aukioloajat",nokiaCashier);
    exactRegion(blocks,"Poikkeusaukioloajat",nokiaDates);
    exactRegion(extra,"Poikkeukset aukiolossa:",nokiaHolidayRows);
    if (blocks.filter(b=>b.text===normalize(nokiaExit)).length !== 1) throw new Error("Nokia pool-exit rule changed");
    checkExtraSchedule(blocks,[...nokiaVenue,...nokiaDates,nokiaExit]);
    checkExtraSchedule(extra,nokiaHolidayRows);
    checkNearbyOperations(primary,[...nokiaVenue,...nokiaDates,nokiaExit]);
    checkNearbyOperations(supplement,[...nokiaHolidayRows,nokiaSundayEvent,nokiaBetweenDaysEvent,nokiaJanuaryEvent]);
    if (extra.filter(b=>b.text===normalize(nokiaJanuaryEvent)).length !== 1) throw new Error("Nokia January pool scope changed");
    // The operator does not confirm that 06:00–07:00 on the exceptional Wednesday
    // accepts day tickets. Keep the standing pass-only hour out of public trip results.
    return result(source,[[810,1260],[420,1260],[420,1260],[480,1260],[420,1200],[600,1020],[600,1020]],
      [["2026-12-23",[420,960]], ...closedDays.map(d=>[d,[]]), ["2026-12-27",[600,1020]],
       ...["2026-12-28","2026-12-29","2026-12-30"].map(d=>[d,[720,1200]]), ["2027-01-05",null], ["2027-01-06",[720,1200]]],
      75,["Yleisuinti ei vahvista yhden altaan tai radan saatavuutta. Ti, ke ja pe klo 6–7 vain voimassa olevalla sarja- tai kausikortilla.",
        "6.1.2027 koko kuntoallas on varattu vesileikkeihin klo 12–15.",
        ...(ymd.format(new Date(source.checkedAt)) >= "2026-12-30" ? nokiaProgrammeNotices(supplement) : [])],
      {url:nokiaHoliday,checkedAt:source.checkedAt});
  } },
  { id:"fi-oriveden-uimahalli",url:orivesiUrl,destination:pirkanmaaDestination,canReplace:pirkanmaaCanReplace,parse(html,source,id) {
    verified(source,id,"fi-oriveden-uimahalli",orivesiUrl);
    const primary = view(html,"Vesielämyksiä uimahallissa");
    const {blocks}=primary;
    exactRegion(blocks,"Aukioloajat",orivesiRegular);
    exactRegion(blocks,"Poikkeavat aukioloajat",orivesiHoliday);
    checkExtraSchedule(blocks,[...orivesiRegular,...orivesiHoliday]);
    checkNearbyOperations(primary,[...orivesiRegular,...orivesiHoliday]);
    return result(source,[[720,1200],[480,1200],[360,1200],[480,1200],[360,1200],[720,960],[720,960]],
      [...closedDays.map(d=>[d,[]]),...unknown.map(d=>[d,null])],60,["Yleisuinti ei vahvista yhden altaan tai radan saatavuutta."]);
  } },
];

const valkeakoskiId = "fi-valkeakosken-uimahalli";
const valkeakoskiUrl = valkeakoskiPoolUrl(valkeakoskiId);
const valkeakoskiCutoff = "Lippukassa suljetaan 1 h ennen yleisövuoron päättymistä. Altailta on poistuttava 15 min ennen vuoron päättymistä.";
export const pirkanmaaValkeakoski = {
  id:valkeakoskiId,url:valkeakoskiUrl,destination:pirkanmaaDestination,canReplace:pirkanmaaCanReplace,
  // This Finnish site serves its real timetable under Finnish HTML negotiation.
  fetch({fetchImpl}) {
    return fetchNordicSource(valkeakoskiUrl,{fetchImpl:(url,init) => {
      const headers = new Headers(init.headers);
      headers.set("Accept","text/html");
      headers.set("Accept-Language","fi-FI,fi;q=0.9");
      return fetchImpl(url,{...init,headers});
    }});
  },
  parse(html,source,id) {
    verified(source,id,valkeakoskiId,valkeakoskiUrl);
    const primary=view(html,"Uimahalli");
    const {blocks}=primary;
    if (blocks.filter(b=>b.text===normalize(valkeakoskiCutoff)).length !== 1) throw new Error("Valkeakoski cutoff changed");
    checkExtraSchedule(blocks,[valkeakoskiCutoff]);
    checkNearbyOperations(primary,[valkeakoskiCutoff]);
    const parsed=parseValkeakoskiPool(html,source,id);
    const hours=parsed.hours.map(group=>({...group,validFrom:from,validTo:through,
      ...(group.kind==="swim"&&{facilityOnly:true,notes:["Yleisuinti ei vahvista yhden altaan tai radan saatavuutta."]})}));
    // 5.1 is a normal Tuesday: the anchored holiday rule states other
    // holiday eves follow normal schedules ("muiden pyhäpäivien aattoina
    // halli on avoinna normaalien aikataulujen mukaisesti").
    return {hours,exceptions:
      parsed.exceptions.filter(x=>x.from>=from&&x.to<=through).map(x=>({...x,label:hours.find(g=>g.kind===x.kind).label}))};
  },
};
