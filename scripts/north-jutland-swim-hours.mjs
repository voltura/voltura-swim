import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const host = "https://www.xn--stvringmultihus-6tb.dk";
const bro = { id: "dk-broenderslev-svoemmehal", url: "https://broenderslevhallen.dk/svoemmehal-aabningstider-og-priser/", name: "Brønderslev Svømmehal", code: "810", operator: "Brønderslev Hallerne", address: "Frilandsvej 10, 9700 Brønderslev", length: 50 };
// The reviewed Støvring catalogue record has no operator string yet.
const sto = { id: "dk-stoevring-svoemmehal", url: host + "/hallen/aabningstider/", name: "Støvring Svømmehal", code: "840", operator: "", address: "Kr. Østergårdsvej 4, 9530 Støvring", length: 25 };
export const christmasUrl = host + "/nyheder/julen-2026/";
export const meetUrl = host + "/nyheder/svommehallen-har-lukket-sondag-d-13-12-26/";
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const from = "2026-12-11", through = "2027-01-10", label = "Offentlig svømning";
const tidy = value => value.replace(/\s+/gu, " ").replace(/[–—]/gu, "-").trim();
const zone = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const same = isDeepStrictEqual;
const fail = why => { throw Error("North Jutland timetable: " + why); };
const next = (date, i) => new Date(Date.parse(date) + i * 86400000).toISOString().slice(0,10);
const dow = date => days[(new Date(date).getUTCDay() + 6) % 7];
const texts = ($, elements) => elements.map((_, el) => tidy($(el).text())).get().filter(Boolean);
const one = (nodes, reason) => nodes.length === 1 ? nodes : fail(reason);
function page(html, title) {
  const $ = load(html);
  $("[hidden],[aria-hidden=true i],template,script,style").remove();
  if (!same(texts($,$("title")), [title])) fail("wrong official document");
  checkOperationalNotices($);
  return $;
}
// These dedicated notice regions are outside the timetable scopes. Ignore
// unrelated calls to action and ancillary notices, but do not certify over
// a visible change to public swimming or an unexplained dated closure.
function checkOperationalNotices($) {
  const relevant = /svøm|bassin|op af vandet|opkald|fløjtes|badevagt/iu;
  const change = /lukk|aflys|genåbn|ændr|ingen|ikke|udgår|tidligere|senere|opdater|rettelse|forsink|\d+\s*(?:min\.?|minutter)\s+før/iu;
  const timed = /\b\d{1,2}[./]\s*(?:\d{1,2}|december|januar)|\bkl\.|i dag|i morgen/iu;
  const otherOnly = /^(?:\d{1,2}\.\s*(?:december|januar)\s*[:–-]?\s*)?(?:kiosk(?:en)?|café(?:en)?|cafeteria(?:et)?|bowling(?:hallen)?|fitness|motionscentret|parkering(?:en)?)(?:\s|:)/iu;
  const explicitSwimNotice = /(?:ingen|ikke) offentlig svømning|(?:bassin(?:et|erne)?|svømmehallen) (?:er |holder )?lukk|op af bassinet|op af vandet/iu;
  const notices = texts($,$("body").find("aside,[role=alert i],[role=status i],[aria-live=assertive i]"));
  if (notices.some(line => change.test(line) &&
      (explicitSwimNotice.test(line) || !otherOnly.test(line) && (relevant.test(line) || timed.test(line))))) {
    fail("competing swimming notice");
  }
}
const matching = ($, selector, text) => $(selector).filter((_, el) => tidy($(el).text()) === text);
const window = (...pairs) => pairs.map(([start,end]) => ({start,end}));
const water = slots => slots === null ? null : slots.map(({start,end}, i) => {
  if (end - start <= 15 || (i && start < slots[i-1].end)) fail("invalid or overlapping nominal hours");
  return {start, end: end - 15};
});
const group = (source, week, notes) => ({kind:"swim", label, facilityOnly:true, week:week.map(water), validFrom:from, validTo:through, source, notes});
const unknownEntry = source => ({kind:"entry", label:"Sidste indgang", week:Array(7).fill(null), validFrom:from, validTo:through, source, notes:[]});
const dateRow = (date, slots) => ({kind:"swim", label, from:date, to:date,
  ...(slots === null ? {unconfirmed:true} : {intervals:water(slots)})});
function brSlots(raw) {
  if (/^lukket$/iu.test(raw)) return [];
  return raw.split(/\s*&\s*/u).map(value => {
    const m = /^(\d{1,2})\.([0-5]\d)\s*-\s*(\d{1,2})\.([0-5]\d)$/u.exec(value);
    if (!m || +m[1] > 23 || +m[3] > 23) fail("invalid Brønderslev time");
    return {start:+m[1]*60 + +m[2], end:+m[3]*60 + +m[4]};
  });
}
function parseBro(html, source) {
  const $ = page(html, "Svømmehal åbningstider og priser - Brønderslev Hallerne");
  if (one($("link[rel=canonical]"), "Brønderslev canonical").attr("href") !== bro.url) fail("Brønderslev canonical URL");
  const scope = one(matching($,"#main h1","Åbningstider i Svømmehallen"), "Brønderslev swimming heading").parent();
  const lines = texts($, scope.children("p"));
  if (lines.length !== 22 || lines[7] !== "Julen 2026" || lines[8] !== "21/12 2026 - 1/01 2027" ||
      lines[21] !== "alle bliver sendt op ad vandet 15 minutter før lukketid.") fail("Brønderslev edition or water-out changed");
  const read = (line, prefix) => line.startsWith(prefix) ? brSlots(line.slice(prefix.length)) : fail("Brønderslev day label");
  const week = days.map((day,i) => read(lines[i], day + ": "));
  const exceptions = lines.slice(9,21).map((line,i) => {
    const date = next("2026-12-21",i);
    return dateRow(date, read(line,dow(date).toLowerCase() + " d. " + (i === 11 ? "1/01" : 21+i) + ": "));
  });
  return {hours:[group(source,week,["Alle skal op af vandet 15 minutter før den annoncerede lukketid. Sidste indgang er ikke bekræftet."]), unknownEntry(source)], exceptions};
}

// Check all visible prose in the ordinary block, not just an old rule
// that may still appear alongside a newer correction.
const ordinaryProse = [
  "Normale åbningstider (Bemærk der fløjtes op 15 minutter før luk)",
  "Ændrede åbningstider (ferie, mærkedage) Se også: Haludlejning med ugens haludleje og kalender med kommende events Motionscentrets åbningstider",
  "Der fløjtes op af bassinet 15 min. før lukketid.",
  "Betaling: Hvis kiosken er bemandet bedes du betale der. Ellers bedes du betale med MobilePay eller kort inde i selve svømmehallen hos livredderen.",
  "Ved MobilePay kan du også betale inden du kommer ind i selve svømmehallen, så kan livredderen på sin telefon se, at overførslen er sket.",
  "Børn må komme alene i svømmehallen, når de kan klare sig med et svømmebælte.",
].join(" ");
const ordinary = [
  "kl. 06.00-08.00 - Morgensvømning Kl. 11.00-13.00 -For alle",
  "kl. 20.00-22.00 - Kun for voksne (vipper tidligst kl. 21.00)",
  "kl. 06.00-08.00 - Morgensvømning kl. 10.00-11.30 - For alle",
  "Lukket for offentlig svømning", "kl. 06.00-08.00 - Morgensvømning",
  "kl. 10.00-14.00 - For alle", "kl. 09.00-10.00 - Stilletime kl. 10.00-13.00 - For alle",
];
const weekSto = [window([360,480],[660,780]),null,window([360,480],[600,690]),[],window([360,480]),window([600,840]),window([600,780])];
const overviewStart = [
  "Lørdag d. 19. december: kl. 10.00 - 14.00 for alle",
  "Søndag d. 20. december kl. 9.00 - 10.00 stilletime + kl. 10.00 - 14.00 for alle",
  "Mandag d. 21. december kl. 6.00 - 8.00 morgensvømning + kl. 10.00 - 14.00 for alle",
  "Tirsdag d. 22. december kl. 10.00 - 14.00 for alle + kl. 20.00 - 22.00 for voksne",
];
const overviewEnd = [
  "Lørdag d. 2. januar kl. 10.00 - 14.00 for alle",
  "Søndag d. 3. januar kl. 9.00 - 10.00 stilletime + kl. 10.00 - 14.00 for alle",
  "Normale åbiningstider fra og med mandag d. 4. januar 2027.",
  "Se vores åbningstider annonceret under Nyheder.",
];
const news = [
  "Herunder fremgår vores åbningstider i julen 2026",
  "Mandag d. 21/12: Kl. 06 - 08 morgensvømning", "Kl. 10 - 14 for alle",
  "Tirsdag d. 22/12: Kl. 10 - 14 for alle",
  "Kl. 20 - 22 kun for voksne (motionssvømning, vipper tidligst kl. 21)",
  ...Array.from({length:9}, (_,i) => dow(next("2026-12-23",i)) + " d. " + (23+i) + "/12: LUKKET"),
  "Fredag d. 1/1: LUKKET", "Lørdag d. 2/1: Kl. 10 - 14 for alle",
  "Søndag d. 3/1: Kl. 9 - 10 stilletime", "Kl. 10 - 14 for alle",
  "Normale åbningstider fra mandag d. 4. januar",
];
function parseSto(html, source, extra) {
  const $ = page(html, "Åbningstider - Støvring Multihus");
  one(matching($,"h1","Åbningstider svømmehallen"), "Støvring public heading");
  const standard = one($("#standard"), "Støvring ordinary scope");
  const table = one(standard.find("table"), "Støvring ordinary table");
  const prose = standard.clone();
  prose.find("table").remove();
  const tableProse = table.clone();
  tableProse.find("td").remove();
  if (!same(texts($,table.find("tr > td")), days.flatMap((day,i) => [day,ordinary[i]])) ||
      tidy(tableProse.text()) || tidy(prose.text()) !== ordinaryProse) fail("Støvring ordinary hours, audience or water-out changed");
  const overview = texts($,one(matching($,"#special > h3","Juleferien"),"Støvring Christmas overview").nextUntil("h3","p"));
  const closure = overview.slice(4,-4);
  // Previous overview versions disagreed with the dated news on the 23rd.
  // Allow that specific conflict but no unreviewed positive or negative result.
  if (!same(overview.slice(0,4),overviewStart) || !same(overview.slice(-4),overviewEnd) ||
      !(same(closure,["Onsdag d. 23. december - Fredag d. 1. januar 2027: LUKKET"]) ||
      (closure.length === 2 && /^Onsdag d\. 23\. december.*morgensvømning.*for alle$/iu.test(closure[0]) &&
       /^Torsdag d\. 24\. december\s*-\s*Fredag d\. 1\. januar 2027:\s*LUKKET$/iu.test(closure[1])))) fail("Støvring Christmas overview changed");
  const $news = page(extra.christmas, "Julen 2026 - Støvring Multihus");
  const holidayLines = texts($news,one(matching($news,"h1","Julen 2026"),"Støvring dated Christmas news").parent().children("p"));
  const rule = "(Alle dage fløjtes der op 15 minutter før)";
  if (holidayLines.filter(line => line === rule).length !== 1 ||
      !same(holidayLines.filter(line => ![rule,"Uge 52","Uge 53","Uge 1","04.12.2026"].includes(line)),news) || !holidayLines.includes("04.12.2026")) fail("Støvring dated Christmas news changed");
  const meetTitle = "Svømmehallen har lukket søndag d. 13/12-26";
  const $meet = page(extra.meet, meetTitle + " - Støvring Multihus");
  const meetScope = one(matching($meet,"h1",meetTitle),"Støvring meet heading").parent();
  const meetStatement = "Vi har lukket for offentlig svømning søndag d. 13/12-26, da Pingvinen afholder stævne i hallen hele dagen.";
  if (tidy(meetScope.text()) !== [meetTitle,meetStatement,"04.12.2026"].join(" ")) fail("Støvring meet closure changed");
  const general = window([600,840]);
  const christmas = [general,general,window([360,480],[600,840]),general,null,
    ...Array.from({length:9}, () => []),general,general];
  return {hours:[group(source,weekSto,[
    "Der fløjtes op af bassinet 15 minutter før lukketid. Sidste indgang er ikke bekræftet.",
    "Tirsdag kl. 20–22 er kun for voksne, også den 22. december. Søndag kl. 9–10 er stilletime, ikke almindelig offentlig svømning.",
    "Åbningstiden 23. december vises som ubekræftet på grund af tidligere modstridende oplysninger fra operatøren.",
  ]), unknownEntry(source)], exceptions:[dateRow("2026-12-13",[]),...christmas.map((slots,i) => dateRow(next("2026-12-19",i),slots))],
    hoursSupplement:{...source,url:christmasUrl}};
}
function guard({facility,section,source}, venue) {
  const stamp = Date.parse(source.checkedAt), date = Number.isFinite(stamp) ? zone.format(new Date(stamp)) : "";
  const pools = section?.pools;
  if (source.url !== venue.url || date < from || date > through || facility?.id !== venue.id ||
      facility.name !== venue.name || facility.municipalityCode !== venue.code || facility.operator !== venue.operator ||
      facility.hotel || facility.upcoming ||
      facility.sections?.length !== 1 || facility.sections[0] !== section ||
      section.id !== venue.id || section.name !== venue.name || section.address !== venue.address || section.environment !== "indoor" ||
      !(section.website === venue.url || venue === sto && section.website === host + "/") ||
      pools?.length !== 1 || pools[0].kind !== "lap" || pools[0].length !== venue.length ||
      pools[0].restricted || section.reservationOnly || section.memberSwimming ||
      section.statusRequired || section.outdoorStatusRequired || section.closure || section.holidays.length) fail("venue identity or edition");
}
function checkOwnedState(section, parsed, source) {
  const proof = section.sources?.hours;
  const supplement = section.sources?.hoursSupplement;
  if (same(proof,{url:section.website,checkedAt:""}) &&
      !section.hours.length && !section.exceptions.length && supplement === undefined) return;
  // Only refresh the exact programme previously emitted by this adapter.
  // An additional closure, another exception, a different witness, or an
  // edited window is newer/unowned data even when source and label match.
  const checkedAt = proof?.checkedAt;
  const stamp = Date.parse(checkedAt);
  const oldSource = {...source,checkedAt};
  const owned = parsed.hours.map(group => ({...group,source:oldSource}));
  const oldSupplement = parsed.hoursSupplement && {...parsed.hoursSupplement,checkedAt};
  if (!Number.isFinite(stamp) || stamp > Date.parse(source.checkedAt) ||
      !same(proof,oldSource) || !same(supplement,oldSupplement) ||
      !same(section.hours,owned) || !same(section.exceptions,parsed.exceptions)) {
    fail("new or unowned programme, dated exception or evidence");
  }
}
export const northJutlandPools = [bro,sto].map(venue => ({
  id:venue.id, url:venue.url,
  async extra(context) {
    const {section,fetchImpl} = context;
    guard(context,venue);
    if (venue === bro) return {section};
    const [christmas,meet] = await Promise.all([christmasUrl,meetUrl].map(url => fetchNordicSource(url,{fetchImpl})));
    return {christmas,meet,section};
  },
  parse(html,source,id,supporting) {
    if (id !== venue.id || source.url !== venue.url || !supporting?.section) fail("source identity");
    const parsed = venue === bro ? parseBro(html,source) : parseSto(html,source,supporting);
    checkOwnedState(supporting.section,parsed,source);
    return parsed;
  },
}));
