import { load } from "cheerio";

export const husebyId = "no-husebybadet";
export const husebyUrl = "https://www.trondheim.kommune.no/tema/kultur-og-fritid/lokaler/husebybadet/";
const normalize = value => value.replace(/\s+/gu, " ").trim();
const publicRows = [
  "Mandag, tirsdag og torsdag: 15.00-17.00 og 20.00-22.30",
  "Onsdag og fredag: 15.00-19.00",
  "Lørdag og søndag: 10.00-16.00",
];
const weekdayMorning = "Alle hverdager: 06.30-08.30 Garderobe åpner tidligst 06.15";
const evening = [900, 1020, 1200, 1350], afternoon = [900, 1140], weekend = [600, 960];
const periods = (hours) => hours.flatMap((start, index) => index % 2 ? [] : [{ start, end: hours[index + 1] }]);
const osloDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const reviewFrom = "2026-12-10";
const reviewTo = "2027-01-31";
const newEdition = "2026-12-31";
const dressingRoomNotice = "Herregarderoben er stengt inntil videre på grunn av legionellafunn";
const noticeText = dressingRoomNotice + ". Sjekk garderobeløsning hos badet før besøket.";
const holidayRows = [
  "Julaften Stengt", "1. juledag (25/12) Stengt", "2. juledag (26/12) Stengt",
  "3. juledag (27/12) kl 12.00-16.00", "4. juledag (28/12) kl 12.00-18.00",
  "5. juledag (29/12) kl 12.00-18.00", "6. juledag (30/12) kl 12.00-18.00",
  "Nyttårsaften Stengt", "1. nyttårsdag Stengt", "2. januar Ordinær åpningstid",
];
const visible = ($, node) => Boolean(node) && !$(node).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length &&
  !$(node).parents().addBack().filter("[style]").toArray().some(el =>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(el).attr("style")));
function reviewedHoliday($, source, local) {
  const fail = () => { throw Error("Husebybadet current holiday programme or changing-room notice needs review"); };
  const canonical = $('head link[rel~="canonical" i]');
  const names = $("main h1").filter((_, node) => normalize($(node).text()) === "Svømmehall - Husebybadet");
  const warnings = $("main .rich-text h2").filter((_, node) =>
    /stengt|legionella|avvikende|midlertidig|endret åpningstid/iu.test(normalize($(node).text())));
  if (canonical.length !== 1 || canonical.attr("href") !== source.url || names.length !== 2 || $("main h1").length !== 2 || !names.eq(0).is(".u-hidden-for-screen-lg-up") || !visible($, names[0]) ||
      !names.eq(1).is(".u-hidden-for-screen-lg-down[aria-hidden=true]") ||
      $("meta[http-equiv=refresh i],base[href],[role=alert]").length ||
      warnings.length !== 1 || normalize(warnings.text()) !== dressingRoomNotice || !visible($, warnings[0])) fail();
  const heading = $("main .rich-text h2").filter((_,node) => normalize($(node).text()) === "Åpningstider julen 2026");
  if (!heading.length && local > "2027-01-03") return { exceptions: [], operatingNotice: source };
  if (heading.length !== 1 || !visible($,heading[0]) || heading.prev("h2")[0] !== warnings[0]) fail();
  const blocks = heading.nextUntil("h2");
  const rows = blocks.filter((_,el) => normalize($(el).text()));
  if (rows.length !== holidayRows.length || rows.toArray().some((el,i) =>
      el.name !== "p" || !visible($,el) || normalize($(el).text()) !== holidayRows[i]) ||
      blocks.toArray().some(el => !["p","div"].includes(el.name))) fail();
  const closed = day => ({from:day,to:day,kind:"swim",intervals:[]});
  const ordinary = (day,end) => [
    {...closed(day),label:"Morgenbading"},
    {from:day,to:day,kind:"swim",label:"Ordinær publikumsbading",intervals:[{start:720,end}]},
  ];
  return {exceptions:[
    ...["2026-12-24","2026-12-25","2026-12-26"].map(closed),
    ...ordinary("2026-12-27",960),
    ...["2026-12-28","2026-12-29","2026-12-30"].flatMap(day=>ordinary(day,1080)),
    closed("2026-12-31"),closed("2027-01-01"),
    // Jan 2 is explicitly ordinary. Jan 3 is not named by this edition.
    {from:"2027-01-03",to:"2027-01-03",kind:"swim",unconfirmed:true},
  ], operatingNotice: source};
}
function applyHusebyNotice(section, parsed) {
  const source = parsed.operatingNotice;
  if (!source || section.id !== husebyId || section.website !== husebyUrl ||
      Date.parse(section.sources.status?.checkedAt) > Date.parse(source.checkedAt)) return;
  const owned = notice => notice.url === source.url && notice.text === noticeText && notice.ongoing === true;
  const old = section.notices.find(owned);
  section.notices = [...section.notices.filter(n=>!owned(n)), {
    from: old?.from ?? osloDate.format(new Date(source.checkedAt)), ongoing:true, text:noticeText, url:source.url,
  }];
  section.sources.status = source;
}


export function parseHusebyHours(html, source, id) {
  const instant = new Date(source.checkedAt);
  const local = Number.isFinite(instant.getTime()) ? osloDate.format(instant) : "";
  if (id !== husebyId || source.url !== husebyUrl || local < reviewFrom || local > reviewTo) {
    throw new Error("Husebybadet programme needs a new review");
  }

  const $ = load(html);
  const heading = $(".rich-text h2").filter((_, node) => normalize($(node).text()) === "Åpningstider");
  const ordinary = heading.next("h4");
  const schedule = ordinary.next("ul");
  const morning = schedule.next("h4");
  const morningText = morning.next("p");
  const adult = morningText.next("h4");
  morningText.find("br").replaceWith(" ");
  const actualRows = schedule.children("li").toArray().map(node => normalize($(node).text()));
  const title = $("h1").toArray().map(node => normalize($(node).text()));
  if (!title.includes("Svømmehall - Husebybadet") || heading.length !== 1 ||
      normalize(ordinary.text()) !== "Ordinær publikumsbading" ||
      actualRows.length !== publicRows.length || actualRows.some((row, i) => row !== publicRows[i]) ||
      normalize(morning.text()) !== "Morgenbading" || normalize(morningText.text()) !== weekdayMorning ||
      normalize(adult.text()) !== "Trimsvømming for voksne" ||
      normalize(adult.next("p").text()) !== "Alle hverdager: 14.00-15.00" ||
      normalize(adult.next("p").next("h2").text()) !== "Vanngym, babysvømming og morgensvømming") {
    throw new Error("Husebybadet public swim scope or times changed; re-review");
  }

  if (local >= newEdition && [heading[0],ordinary[0],schedule[0],morning[0],morningText[0],adult[0]].some(node=>!visible($,node)))
    throw Error("Husebybadet current public programme hidden");
  const current = local >= newEdition ? reviewedHoliday($,source,local) : undefined;

  const group = (label, week) => ({ label, kind: "swim", week, validFrom: reviewFrom, validTo: reviewTo, notes: [], source });
  return {
    hours: [
      group("Ordinær publikumsbading", [evening, evening, afternoon, evening, afternoon, weekend, weekend].map(periods)),
      group("Morgenbading", [[390, 510], [390, 510], [390, 510], [390, 510], [390, 510], [], []].map(periods)),
    ],
    // The operator does not publish Christmas/New Year swimming for this
    // period. Unknown is neither a closure nor a regular-hours claim.
    exceptions: [{ from: "2026-12-24", to: "2027-01-03", kind: "swim", unconfirmed: true }],
    ...current,
  };
}

export const husebyPool = {
  id: husebyId, url: actual => actual === husebyId ? husebyUrl : undefined, parse: parseHusebyHours, through: reviewTo, applyAccess:applyHusebyNotice,
};
