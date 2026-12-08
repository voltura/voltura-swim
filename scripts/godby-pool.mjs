import { load } from "cheerio";
import { holidayDates } from "../src/availability.ts";

export const godby = "https://www.idrottscenter.com/simhall/";
export const godbyExceptions = "https://www.idrottscenter.com/";

const clock = value => {
  const match = /^(\d{1,2})[:.](\d{2})$/u.exec(value);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) throw new Error("Invalid Godby time");
  return Number(match[1]) * 60 + Number(match[2]);
};
const interval = (from, to, endOffset = 0) => {
  const start = clock(from), end = clock(to) - endOffset;
  if (start >= end) throw new Error("Invalid Godby interval");
  return { start, end };
};
const normalized = text => text.replace(/\s+/gu, " ").trim();

export function parseGodby(html, exceptionHtml, checkedAt) {
  const $ = load(html);
  const noticesPage = load(exceptionHtml);
  const notice = noticesPage("h1").filter((_, node) => normalized(noticesPage(node).text()) === "Avvikande öppettider");
  if (notice.length !== 1) throw new Error("Missing Godby exception schedule");
  const exceptionsText = normalized(notice.parent().find("p").map((_, node) => noticesPage(node).text()).get().join(" "));
  if (!/SIMHALLEN & KASSAN stänger alltid 30 minuter före anläggningen/u.test(exceptionsText)) {
    throw new Error("Godby pool closing time rule changed");
  }
  const winter = /ÖPPETTIDER VINTERTID\s*\(1\.9\s*[–-]\s*24\.5\)\s*Vardagar\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s+Helg\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/u.exec(exceptionsText);
  if (!winter) throw new Error("No matching Godby winter schedule");
  const [weekday, weekend] = [interval(winter[1], winter[2], 30), interval(winter[3], winter[4], 30)];
  const lines = $("h2,h3,h4").map((_, node) => normalized($(node).text())).get();
  const read = prefix => {
    const line = lines.find(text => text.startsWith(prefix));
    const time = line?.slice(prefix.length).trim().match(/^(\d{1,2}[.:]\d{2})\s*[–-]\s*(\d{1,2}[.:]\d{2})/u);
    if (!time) throw new Error("Missing Godby swimming interval for " + prefix);
    return interval(time[1], time[2]);
  };
  const working = read("MÅNDAG, ONSDAG, TORSDAG");
  const morning = read("TISDAG, FREDAG");
  const holidays = read("LÖRDAG, SÖNDAG");
  if (working.start !== weekday.start || working.end !== weekday.end || morning.start >= working.start || morning.end !== working.end ||
    holidays.start !== weekend.start || holidays.end !== weekend.end) throw new Error("Godby swimming and building winter hours disagree");
  const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Mariehamn" }).format(new Date(checkedAt));
  const monthDay = localDate.slice(5);
  const year = Number(localDate.slice(0, 4));
  if (monthDay > "05-24" && monthDay < "09-01") throw new Error("Godby summer opening hours require current season evidence");
  const winterYear = monthDay < "09-01" ? year - 1 : year;
  const validFrom = `${winterYear}-09-01`, validTo = `${winterYear + 1}-05-24`;
  const source = {url: godby, checkedAt};
  const winterOverrides = /JUL\/NYÅR\s+23\/12\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s+24\/12\s*[–-]\s*27\/12\s+STÄNGT\s+31\/12\s*[–-]\s*1\/1\s+STÄNGT\s+6\/1\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/u.exec(exceptionsText);
  const spring = /Långfredagen\s+STÄNGT\s+Påskafton\s+10\.00-16\.00\s+Påskdagen\s+10\.00-16\.00\s+Annandag påsk\s+10\.00-16\.00\s+Valborgsmässoafton\s+09\.00-17\.00\s+Första maj\s+STÄNGT\s+Kristi himmelsfärd\s+10\.00-16\.00/iu;
  if (!winterOverrides || !spring.test(exceptionsText)) throw new Error("Godby winter or spring holiday rules changed");
  const [, decFrom, decTo, janFrom, janTo] = winterOverrides;
  const override = (from, to, intervals) => ({ from, to, kind: "swim", intervals });
  const springDates = holidayDates(winterYear + 1);
  const springExceptions = [
    ...["långfredagen", "första maj"].map(name => [name, []]),
    ...["påskafton", "påskdagen", "annandag påsk", "kristi himmelsfärd"].map(name => [name, [{ start: 600, end: 930 }]]),
    ["valborgsmässoafton", [{ start: 540, end: 990 }]],
  ].map(([name, intervals]) => override(springDates[name], springDates[name], intervals));
  return {
    hours: [{ label: "Motionssim", kind: "swim", source, validFrom, validTo,
      week: [working, morning, working, working, morning, holidays, holidays].map(slot => [slot]), notes: [] }],
    exceptions: [
      override(`${winterYear}-12-23`, `${winterYear}-12-23`, [interval(decFrom, decTo, 30)]),
      override(`${winterYear}-12-24`, `${winterYear}-12-27`, []),
      override(`${winterYear}-12-31`, `${winterYear + 1}-01-01`, []),
      override(`${winterYear + 1}-01-06`, `${winterYear + 1}-01-06`, [interval(janFrom, janTo, 30)]),
      ...springExceptions,
    ],
    holidays: [],
    sources: { hours: source, status: { url: godbyExceptions, checkedAt } },
  };
}
