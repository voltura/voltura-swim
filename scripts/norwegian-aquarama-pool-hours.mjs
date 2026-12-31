import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

export const aquaramaId = "no-aquarama";
export const aquaramaHoursUrl = "https://aquarama.no/badeland/apningstider";
const from = "2026-12-10";
const through = "2027-01-17";
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const values = ["06-21", "12-21", "06-21", "12-21", "06-21", "09-18", "09-18"];
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = value => value.replace(/\s+/gu, " ").trim();
const ticketPolicy = "Alle billetter kjøpes i resepsjonen ved ankomst. Vi har ingen plass- eller timereservasjon, og du kan bade så lenge du vil.";
const holidayWarning = "Åpningstider i ferier og på helligdager kan avvike fra ordinære åpningstider.";

export function parseAquaramaPool(html, source, id) {
  const checkedAt = new Date(source?.checkedAt);
  const day = Number.isFinite(checkedAt.getTime()) ? oslo.format(checkedAt) : "";
  if (id !== aquaramaId || source?.url !== aquaramaHoursUrl || day < from || day > through) {
    throw new Error("Aquarama ordinary timetable needs review");
  }
  const $ = load(html);
  const titles = $("main .card_grid_custom h2").filter((_, node) => clean($(node).text()) === "Badeland");
  const rows = titles.closest(".card_grid_custom").find(".card_content_bottom [mt-day]").toArray();
  const visible = $("main .hero_scnd_wrap .w-richtext").toArray().map(node => clean($(node).text()));
  if (titles.length !== 1 || rows.length !== days.length ||
    !visible.some(text => text.endsWith(ticketPolicy)) || !visible.some(text => text.startsWith(holidayWarning)) ||
    rows.some((node, i) => $(node).attr("mt-day") !== String(i + 1) ||
      $(node).find("[mt-text]").length !== 1 || clean($(node).find("[mt-text]").text()) !== days[i] ||
      $(node).find("[mt-value]").length !== 1 || clean($(node).find("[mt-value]").text()) !== values[i])) {
    throw new Error("Aquarama Badeland programme or admission wording changed; re-review");
  }
  return aquaramaProgramme(source);
}

function aquaramaProgramme(source) {
  const week = values.map(value => {
    const [start, end] = value.split("-").map(hour => Number(hour) * 60);
    return [{ start, end }];
  });
  return {
    hours: [{ kind: "swim", label: "Badeland – publikumsbading", week, validFrom: from, validTo: through, source,
      notes: ["Ordinære åpningstider for badelandet. Banefordeling i idrettsbassenget kan variere. Siste inngang er ikke oppgitt."] }],
    exceptions: [{ kind: "swim", from: "2026-12-24", to: "2027-01-03", unconfirmed: true }],
  };
}

export const aquaramaPool = {
  id: aquaramaId, url: id => id === aquaramaId ? aquaramaHoursUrl : undefined, parse: parseAquaramaPool, through,
};


// The operator now sells drop-in tickets online as well as at reception.
// Its separately linked holiday article specifies Badeland's exact dates,
// not the neighbouring spa or the pool lane allocation.
const holidayUrl = "https://aquarama.no/aktivitet/juleferie-2026";
const newFrom = "2026-12-31";
const holidayRows = [
  ["2026-12-23","2026-12-23",540,960],
  ["2026-12-24","2026-12-25"], ["2026-12-26","2026-12-27",540,1080],
  ["2026-12-28","2026-12-30",540,1260], ["2026-12-31","2026-12-31",540,960],
  ["2027-01-01","2027-01-01",720,1140],
];
function holidaysProgramme(source) {
  const ordinary = aquaramaProgramme(source);
  return {...ordinary,exceptions:[
    ...holidayRows.map(([from,to,start,end]) => ({from,to,kind:"swim",intervals:start===undefined?[]:[{start,end}]})),
    // The operator's article only specifies through New Year's Day.
    // The regular weekend is not a confirmed extra holiday programme.
    {from:"2027-01-02",to:"2027-01-03",kind:"swim",unconfirmed:true},
  ],hoursSupplement:{url:holidayUrl,checkedAt:source.checkedAt}};
}
export function parseAquaramaHoliday(html,source,id,holiday) {
  const today=oslo.format(new Date(source.checkedAt));
  if(id!==aquaramaId||source.url!==aquaramaHoursUrl||today<newFrom||today>through||
    reviewedArticleFingerprint(html,aquaramaHoursUrl).digest!=="ca158de60373a445f597d6d0994de282e5ad00fb1f46bc986282226bd64153c5"||
    reviewedArticleFingerprint(holiday,holidayUrl).digest!=="18e5daa81ad02d167433b1c2f2d0edfbdc80ff8984adbe1b0c6999c4bfe1fcbc")
    throw Error("Aquarama current public or holiday programme needs review");
  return holidaysProgramme(source);
}
export function aquaramaWinterRoute(facility,now) {
  if(facility.id!==aquaramaId||oslo.format(now)<newFrom||oslo.format(now)>through)return;
  return { ...aquaramaPool,extraUrl:holidayUrl,parse:parseAquaramaHoliday,
    matches(f,s){
      if(f.name!=="Aquarama"||f.operator!=="Aquarama"||f.municipalityCode!=="4204"||f.sections.length!==1||
        s.id!==aquaramaId||s.name!==f.name||s.website!=="https://aquarama.no/badeland"||
        s.address!=="Tangen 8, 4608 Kristiansand"||s.environment!=="indoor"||f.upcoming||s.closure||
        s.reservationOnly||s.memberSwimming||s.nonPublicAccess||s.holidays.length||s.sources.specialHours)return false;
      const prior=s.sources.hours;
      if(prior?.url!==aquaramaHoursUrl||!(Date.parse(prior.checkedAt)<=+now))return false;
      const current=s.sources.hoursSupplement?holidaysProgramme(prior):aquaramaProgramme(prior);
      return same(s.hours,current.hours)&&same(s.exceptions,current.exceptions)&&same(s.sources.hoursSupplement,current.hoursSupplement);
    },
  };
}
