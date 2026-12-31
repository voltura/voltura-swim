import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

export const nordnesId = "no-nordnes-sjobad";
export const nordnesUrl = "https://nordnessjobad.no/apningstider/";
export const nordnesSeasonUrl = "https://nordnessjobad.no/";
export const nordnesEventUrl = "https://nordnessjobad.no/arrangementer/julebadet-2026/";
const from = "2026-12-10";
const to = "2027-01-31";
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const normalize = value => value.replace(/\s+/gu, " ").trim();
const rows = [
  ["Mandag", "STENGT"], ["Tirsdag", "07:00 - 13:00"], ["Onsdag", "16:00 - 21:00"],
  ["Torsdag", "16:00 - 21:00"], ["Fredag", "STENGT"], ["Lørdag", "10:00 - 15:00"], ["Søndag", "STENGT"],
];

export function parseNordnesHours(html, source, id, seasonHtml) {
  const instant = new Date(source.checkedAt);
  const local = Number.isFinite(instant.getTime()) ? localDay.format(instant) : "";
  if (id !== nordnesId || source.url !== nordnesUrl || local < from || local > to) {
    throw new Error("Nordnes winter edition needs re-review");
  }
  const $ = load(html);
  const exact = (selector, value) => $(selector).filter((_, node) => normalize($(node).text()) === value);
  const standard = exact("table h3", "Standard åpningstider");
  const special = exact("table h3", "Spesielle åpningstider");
  const actual = standard.closest("table").find("tbody tr").toArray().map(row =>
    $(row).children("td").toArray().map(cell => normalize($(cell).text())));
  const event = exact("figcaption h3", "Julebadet 2026");
  if (standard.length !== 1 || special.length !== 1 || special.closest("table").find("tbody tr").length ||
      actual.length !== rows.length || actual.some((row, i) => row.length !== 2 ||
        row.some((field, j) => field !== rows[i][j])) ||
      event.length !== 1 || event.closest("figure").children("a").attr("href") !== "/arrangementer/julebadet-2026/" ||
      !event.siblings("ul").children("li").toArray().some(node =>
        normalize($(node).text()) === "Tid: Torsdag 24. desember 2026 09:00 - 12:00")) {
    throw new Error("Nordnes public winter table or event listing changed; re-review");
  }
  const home = load(seasonHtml ?? "");
  const banner = home("h1").filter((_, node) => normalize(home(node).text()) === "Vinterbadingen på Nordnes Sjøbad");
  if (banner.length !== 1 || normalize(banner.next("h2").text()) !== "Frem til 19.desember, og åpner igjen 2.januar") {
    throw new Error("Nordnes operator winter break notice changed; re-review");
  }

  return nordnesProgramme(source);
}

function nordnesProgramme(source) {
  return {
    hours: [{
      label: "Vinterbading", kind: "swim", validFrom: from, validTo: to, source,
      notes: ["Ordinære åpningstider. Sjekk driftsstatus og badeforhold hos Nordnes Sjøbad."],
      week: [[], [{ start: 420, end: 780 }], [{ start: 960, end: 1260 }],
        [{ start: 960, end: 1260 }], [], [{ start: 600, end: 900 }], []],
    }],
    exceptions: [
      { from: "2026-12-20", to: "2026-12-23", kind: "swim", intervals: [] },
      // Separately ticketed; do not make a public walk-up claim either way.
      { from: "2026-12-24", to: "2026-12-24", kind: "swim", unconfirmed: true },
      { from: "2026-12-25", to: "2027-01-01", kind: "swim", intervals: [] },
    ],
  };
}

export const nordnesPool = {
  id: nordnesId, url: actual => actual === nordnesId ? nordnesUrl : undefined,
  parse: parseNordnesHours, extraUrl: nordnesSeasonUrl, through: to,
};


// The past Christmas ticketed event and homepage banner have now been
// retired. The operator's hours page itself explicitly lists the break
// through New Year's Day and the winter timetable.
const currentFrom="2026-12-31";
function nordnesCurrentProgramme(source) {
  const ordinary=nordnesProgramme(source);
  return {hours:ordinary.hours.map(h=>({...h,validFrom:currentFrom})),exceptions:[
    {from:currentFrom,to:"2027-01-01",kind:"swim",intervals:[]},
  ]};
}
export function nordnesCalendarProof(html) {
  const $=load(html),widget=$("section.live-app");
  if(widget.length!==1||normalize(widget.find("h3").text())!=="Nordnes Sjøbad akkurat nå")throw Error("Nordnes live widget changed");
  const items=widget.find("li.var-item-banner").toArray(),labels=["Besøkende","Ute","Basseng","Sjøvann"];
  if(items.length!==labels.length)throw Error("Nordnes live widget changed");
  for(const [i,item] of items.entries()){
    const label=$(item).find("span.block.txt-medium"),value=$(item).find("span.block.h1");
    if(label.length!==1||normalize(label.text())!==labels[i]||value.length!==1||value.children().length||
      !(i===0?/^(?:-|\d+)$/u:/^(?:-|-?\d+(?:[,.]\d+)?°C)$/u).test(normalize(value.text())))throw Error("Nordnes live reading changed");
    value.text("live");
  }
  return reviewedArticleFingerprint($.html(),nordnesUrl).digest;
}
export function parseNordnesCurrent(html,source,id) {
  const today=localDay.format(new Date(source.checkedAt));
  if(id!==nordnesId||source.url!==nordnesUrl||today<currentFrom||today>to||
    nordnesCalendarProof(html)!=="d01665120e8e4fe21a37f57af536d1ba3080c1f048b211764e93225a4d6cc7f1")
    throw Error("Nordnes current winter calendar needs review");
  return nordnesCurrentProgramme(source);
}
export function nordnesCurrentRoute(facility,now) {
  if(facility.id!==nordnesId||localDay.format(now)<currentFrom||localDay.format(now)>to)return;
  return {id:nordnesId,url:nordnesPool.url,through:to,parse:parseNordnesCurrent,
    matches(f,s){
      if(f.name!=="Nordnes sjøbad"||f.operator!==f.name||f.municipalityCode!=="4601"||f.sections.length!==1||
        s.id!==nordnesId||s.name!==f.name||s.website!==nordnesSeasonUrl||s.address!=="Nordnesparken 30, 5005 Bergen"||
        s.environment!=="outdoor"||!s.outdoorStatusRequired||f.upcoming||s.closure||s.nonPublicAccess||
        s.memberSwimming||s.reservationOnly||s.holidays.length||s.sources.hoursSupplement||s.sources.specialHours)return false;
      const prior=s.sources.hours;
      return prior?.url===nordnesUrl&&Date.parse(prior.checkedAt)<=+now&&
        [nordnesProgramme(prior),nordnesCurrentProgramme(prior)].some(p=>same(s.hours,p.hours)&&same(s.exceptions,p.exceptions));
    },
  };
}
