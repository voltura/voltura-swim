import { load } from "cheerio";
import { isDeepStrictEqual } from "node:util";

const id = "no-roykenbadet";
const url = "https://www.roykenbadet.no/apningstider";
const editionFrom = "2026-12-11";
const editionThrough = "2026-12-22";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const standard = "Ordinære åpningstider";
const special = "Avvikende åpningstider";
const introduction = "Her finner du alle våre åpningstider gjennom hele året";
const ticketSales = "Billettsalg stenger 1 time før stengetid";
const waterExit = "Alle våre badegjester må opp av bassengene 15 min før vi stenger";
const headers = ["Dag","Badeanlegg","Trening & Klatring","Kafeteria"];
const weekly = [
  ["Mandag","09:00 - 21:00"], ["Tirsdag","06:30 - 21:00"], ["Onsdag","09:00 - 21:00"],
  ["Torsdag","06:30 - 21:00"], ["Fredag","09:00 - 21:00"], ["Lørdag","09:00 - 18:00"], ["Søndag","09:00 - 18:00"],
];
const shortDay = "09:00 - 18:00";
const summer = "Sommeråpent fra mandag 29. juni til og med søndag 2. august";
// These tables are edition guards only, not dated exceptions. The Christmas
// table does not identify a year; ordinary December hours must not spill into it.
const other = [
  ["Jul og nyttår",[
    ["Lille julaften",shortDay],["Julaften","Stengt"],["1. juledag","Stengt"],["2. juledag",shortDay],
    ...["27. desember","28. desember","29. desember","30. desember","Nyttårsaften"].map(day=>[day,shortDay]),
    ["1. nyttårsdag","Stengt"],
  ]],
  ["Påskeuken",[
    ["Palmesøndag",shortDay],weekly[0],weekly[1],["Onsdag",shortDay],["Skjærtorsdag",shortDay],["Langfredag",shortDay],
    ["Påskeaften",shortDay],["1. påskedag","Stengt"],["2. påskedag",shortDay],
  ]],
  ["Pinsen",[["1. pinsedag",shortDay],["2. pinsedag",shortDay]]],
  ["Offentlige høytidsdager",[["1. mai",shortDay],["17. mai","Stengt"],["Kr.himmelfart",shortDay]]],
  [summer,[["Hverdager","09:00 - 19:00"],["Helg",shortDay]]],
];
const blocks = "h1,h2,h3,h4,h5,h6,summary,p,li,aside,div,section,td,[role=alert]";
const operation = /(?:stengt|stenger|lukket|lukker|(?:^|[^\p{L}])åpner|åpen(?:t)?\s+(?:fra|til|kl\b|\d)|åpningstid|siste\s+(?:innslipp|inngang|billett)|billettsalget|inngang\s+avsluttes|avlys|utgår|kun\s+(?:for|utleie)|ikke\s+(?:åpent|tilgjengelig)|(?:ingen|ikke|uten)\s+(?:publikumsbad(?:ing)?|folkebad|offentlig\s+(?:svømming|bading))|innstilt|\b(?:[01]?\d|2[0-4])(?:[.:][0-5]\d)?\s*[-–—]\s*(?:[01]?\d|2[0-4])(?:[.:][0-5]\d)?\b)/iu;
const headingBlock = "h1,h2,h3,h4,h5,h6,summary";
const noticeContainer = "aside,[role=alert],.alert,.notice,.message-block";
const dateContext = /\b\d{1,2}\s*\.\s*(?:des(?:ember)?\b|jan(?:uar)?\b|12\b)|\b2026-12-\d{2}\b|\bjul(?:aften|edag)\b|\bi (?:dag|morgen)\b/iu;
const poolContext = /\b(?:badet|badeanlegg(?:et)?|bad(?:egjester|ing)?|publikumsbad(?:ing)?|basseng\p{L}*|svømmehall\p{L}*|folkebad|svømming)\b/iu;
const otherActivity = /\b(?:treningssenter\p{L}*|treningsrom\p{L}*|trening\s*(?:&|og)\s*klatring|klatring\p{L}*|kafeteria\p{L}*|kafé\p{L}*)\b/iu;
const clock = "(?:[01]?\\d|2[0-4])(?:[.:][0-5]\\d)?";
const alternate = new RegExp(
  "\\b(?:ingen|ikke|uten)\\s+(?:bading|svømming)\\b|\\bopp\\s+av\\s+(?:vannet|bassenget|bassengene)\\s+(?:kl(?:okken)?\\.?\\s*)?"+clock+
  "|(?:^|[^\\p{L}])åpen(?:t)?\\s+mellom\\s+"+clock+"\\s+og\\s+"+clock+"\\b|\\b"+clock+"\\s+til\\s+"+clock+"\\b", "iu");
const tidy = text => text.replace(/\s+/gu, " ").trim();
const same = (left,right) => JSON.stringify(left) === JSON.stringify(right);
const fail = part => { throw new Error("Røykenbadet " + part + " changed; re-review"); };

const oldEdition = { checkedFrom:editionFrom, validFrom:editionFrom, through:editionThrough };
const januaryEdition = { checkedFrom:"2026-12-31", validFrom:"2027-01-02", through:"2027-01-31" };

function parse(html, source, candidate, edition = oldEdition) {
  const now = new Date(source?.checkedAt ?? "");
  const day = Number.isFinite(now.getTime()) ? oslo.format(now) : "";
  if (candidate !== id || source?.url !== url || day < edition.checkedFrom || day > edition.through) fail("ordinary edition");
  const $ = load(html);
  $("script,style,template,noscript,[hidden],[style*='display:none'],[style*='display: none']").remove();
  // Accordion content may be aria-hidden while collapsed, but visitors can
  // open it. Read these reviewed tables; discard non-accordion hidden content.
  $('[aria-hidden=true i]').filter((_, x) => !$(x).closest(".accordion-item").length).remove();
  $("br").replaceWith("\n");
  const root = $('#dm_content[role="main"]');
  const canonical = $('link[rel="canonical"]');
  const text = node => tidy($(node).text());
  const title = root.find("h1");
  if (root.length !== 1 || canonical.length !== 1 || canonical.attr("href") !== url ||
      title.length !== 1 || text(title) !== "åpningtider Røykenbadet") fail("operator page identity");

  const reviewedHeadings = [standard,special,...other.map(([heading])=>heading)];
  const headings = root.find("h3").toArray().filter(node=>reviewedHeadings.includes(text(node)));
  if (!same(headings.map(text),reviewedHeadings)) fail("timetable headings");
  const known = new Set([title.get(0),...headings]);
  const tables = new Set();
  function verifyTable(tablesInScope, expected) {
    const real = tablesInScope.filter((_, n) => text(n));
    if (real.length !== 1) fail("table scope");
    const table = real.get(0);
    const rows = $(table).find("tr").toArray().map(row=>$(row).children("th,td").toArray());
    if (!same(rows[0]?.map(text),headers) || rows.some(cells=>cells.length!==headers.length ||
        cells.some(cell=>["rowspan","colspan"].some(prop=>!!$(cell).attr(prop) && $(cell).attr(prop)!=="1"))) ||
        !same(rows.slice(1).map(cells=>cells.slice(0,2).map(text)),expected)) fail("Badeanlegg rows");
    tables.add(table);
  }
  verifyTable($(headings[0]).closest(".flex-element.group").find("table"),weekly);
  for (const [i,[,expected]] of other.entries()) {
    const trigger = $(headings[i+2]).parent("[data-content-reference]");
    const panel = trigger.next(".accordion-item");
    if (trigger.length !== 1 || panel.length !== 1 || !trigger.attr("data-content-reference") ||
        trigger.attr("data-content-reference") !== panel.attr("data-child-id")) fail("seasonal accordion scope");
    verifyTable(panel.find("table"),expected);
  }
  if (root.find("table").toArray().some(n=>text(n)&&!tables.has(n))) fail("unreviewed table");

  const note = root.find("li").filter((_, x) => text(x) === ticketSales);
  const rule = note.parent();
  const lines = rule.children().toArray();
  const intro = root.find("h4").filter((_, x) => text(x) === introduction);
  if (intro.length !== 1 || note.length !== 1 || !same(lines.map(text),[ticketSales,waterExit])) fail("ticket sales and water exit");
  known.add(intro.get(0));
  for (const node of lines) known.add(node);

  const direct = node => tidy($(node).contents().filter((_, x) => x.type === "text" ||
    (x.type === "tag" && !$(x).is(blocks) && !$(x).find(blocks).length)).text());
  const area = root.add($(noticeContainer));
  for (const node of area.add(area.find(blocks)).toArray()) {
    if (known.has(node) || $(node).closest("table,nav,.unifiednav__container").length) continue;
    const element = $(node);
    const value = direct(node);
    if (!value || (value === "Åpningstider" && element.children("a[href='/apningstider']").length)) continue;
    // An alternative often sits as a short paragraph in a date-titled aside.
    // Check nearby headings through wrapper elements, not the site-wide title.
    const previous = [element,...element.parents("div,section,aside,[role=alert]").toArray()]
      .map(parent=>$(parent).prev().first()).find(prev=>prev.is(headingBlock) && !known.has(prev.get(0)));
    const context = (previous ? direct(previous) + " " : "") + value;
    if (otherActivity.test(context) && !poolContext.test(context)) continue;
    const applicable = poolContext.test(context) || dateContext.test(context) || element.closest(noticeContainer).length;
    if (operation.test(value) || (applicable && alternate.test(value))) {
      fail("visible operational notice");
    }
  }

  return programme(source, edition);
}

function programme(source, edition) {
  const minutes = value => Number(value.slice(0,2))*60 + Number(value.slice(3));
  const week = weekly.map(([,value])=>{
    const [start,end] = value.split(" - ").map(minutes);
    return [{start,end:end-15}];
  });
  const group = { validFrom:edition.validFrom, validTo:edition.through, source };
  return {
    hours:[
      { ...group, label:"Publikumsbading", kind:"swim", facilityOnly:true, week, notes:[
        "Gjelder badeanlegget generelt, ikke et bestemt basseng eller en bestemt bane.",
        "Alle må opp av bassengene 15 minutter før badeanlegget stenger.",
      ] },
      { ...group, label:"Siste innslipp ikke bekreftet", kind:"entry", week:Array(7).fill(null), notes:[
        "Billettsalget stenger en time før stengetid. Operatøren oppgir ikke en egen felles frist for innslipp.",
      ] },
    ],
    exceptions:[],
  };
}

// A verified ordinary week must never clear prior separately verified dates.
export const roykenbadetPool = {
  id, url:candidate=>candidate===id?url:undefined, through:editionThrough, ordinaryOnly:true, parse:(html,source,key)=>parse(html,source,key),
};

// The current operator page still gives yearless festive dates. Leave those
// days unknown and resume ordinary hours only after January 1. Do not
// reinterpret any separate dated exceptions or another venue's timetable.
export function roykenbadetJanuaryRoute(facility,now) {
  if(facility.id!==id||oslo.format(now)<januaryEdition.checkedFrom)return;
  return {id,url:key=>key===id?url:undefined,through:januaryEdition.through,filtersWhenUnmatched:true,ordinaryOnly:true,
    matches(f,s) {
      const prior=s.sources?.hours;
      if(f.id!==id||f.name!=="Røykenbadet"||f.operator!=="Røykenbadet"||f.municipality!=="Asker"||f.municipalityCode!=="3203"||
        f.directory!=="https://badelandene.no/badeland/"||f.sections.length!==1||s.id!==id||s.name!==f.name||
        s.website!=="https://www.roykenbadet.no/"||s.address!=="Bassengveien 1, 3440 Røyken"||!isDeepStrictEqual(s.location,[59.742,10.389])||
        s.environment!=="indoor"||f.upcoming||f.hotel||s.closure||s.reservationOnly||s.memberSwimming||s.nonPublicAccess||
        s.statusRequired||s.outdoorStatusRequired||s.holidays?.length||s.notices?.length||s.sources?.specialHours||s.sources?.hoursSupplement||
        prior?.url!==url||!(Date.parse(prior.checkedAt)<=+now))return false;
      return [oldEdition,januaryEdition].some(edition=>isDeepStrictEqual(s.hours,programme(prior,edition).hours));
    },
    parse:(html,source,key)=>parse(html,source,key,januaryEdition),
  };
}
