import { load } from "cheerio";
import { isDeepStrictEqual } from "node:util";
import { assertEdition, dateIn, normalized, parseInterval } from "./finnish-pool-hours-shared.mjs";
import { luumakiPoolUrl, parseLuumakiPool } from "./finnish-pool-hours-r2.mjs";

const text = el => normalized(el.text());
function hall(id, url, title, through, read) {
  return {
    id, url, through,
    matches: (facility, section) => facility.sections.length === 1 && section.id === id &&
      section.website === url && section.sources.hours.url === url,
    parse(html, source, key) {
      assertEdition(source, through);
      const $ = load(html);
      const canonical = $('link[rel="canonical"]');
      if (key !== id || source.url !== url || text($("title")) !== title || canonical.length !== 1 ||
          canonical.attr("href") !== url.replace("www.luumaki.fi", "luumaki.fi") ||
          $("main").length !== 1 || $('[role="alert"],meta[http-equiv="refresh" i]').length)
        throw Error("Unexpected municipal pool page");
      $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
      $("[style]").filter((_, el) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(el.attribs.style)).remove();
      const main = $("main");
      if (text(main.find("h1")) !== title.split(" - ")[0]) throw Error("Unexpected pool heading");
      return read($, main, source, through);
    },
    ownsPrevious(section, result, now) {
      const today = dateIn({ checkedAt: now });
      return !section.closure && Date.parse(section.sources.hours.checkedAt) <= +new Date(now) &&
        section.hours.every(group => group.source?.url === url) &&
        section.exceptions.every(entry => entry.to < today || result.exceptions.some(next => isDeepStrictEqual(entry, next)));
    },
  };
}

// LIPAS 505934 and the municipal service centre both give Patteritie 7.
// The printed shifts cover 2026 only. Keep the existing pre-Christmas limit.
const luumakiId = "fi-luumaen-palvelukeskuksen-allasosasto";
const luumaki = hall(luumakiId, luumakiPoolUrl(luumakiId).replace("https://", "https://www."),
  "Allasosasto - Luumäki", "2026-12-22", ($, main, source, through) => {
    if (!text(main).includes("Kertalippu yleisille uintivuoroille") ||
        /sulje|poikke|peruut|joul|huoltotauko|peruttu|allasosasto kiinni|2027|\d+\.12\./iu.test(text(main)) ||
        main.find("img").toArray().some(el => !/-allas(jumppa)?\.jpg$/u.test(el.attribs.src)))
      throw Error("Luumäki access or operating notice changed");
    const { hours } = parseLuumakiPool($.html(), source, luumakiId);
    hours[0].validTo = through;
    return { hours, exceptions: [] };
  });

const days = ["Maanantai","Tiistai","Keskiviikko","Torstai","Perjantai","Lauantai ja sunnuntai"];
const rows = ($, table) => table.find("tr").toArray().map(tr => $(tr).children("th,td").toArray().map(td => text($(td))));
// Edition through Epiphany: the exception table ends 1.1.2027 and 6.1 is
// unlisted with no unlisted=normal rule, so 6.1 is emitted unconfirmed
// (both kinds) instead of freezing ownsPrevious against the seed's
// 6.1 unconfirmed rows. The weekly table is undated; capping validity at
// 6.1 forces re-review once the 2027 table appears.
const kauniainen = hall("fi-kauniaisten-uimahalli", "https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
  "Uimahalli - Kauniainen", "2027-01-06", ($, main, source, through) => {
    const schedule = main.find("details").filter((_, el) => text($(el).find("summary")) === "Aukioloajat ja poikkeavat aukioloajat");
    const tables = schedule.find("table");
    if (schedule.length !== 1 || tables.length !== 2 ||
        !text(schedule).includes("Poikkeavat aukioloajat 1.1-31.12.2026") ||
        !text(main).includes("Uintiaika päätyy arkisin klo 20.40 ja hallista tulee poistua klo 21.00 mennessä. Viikonloppuisin uintiaika päättyy klo 17.40 ja hallista tulee poistua klo 18.00 mennessä.") ||
        main.find("img").toArray().some(el => el.attribs.alt !== "Kauniaisten uimahalli"))
      throw Error("Kauniainen timetable or exit rule changed");
    const [header, ...week] = rows($, tables.eq(0));
    const holidays = rows($, tables.eq(1));
    tables.remove();
    // Past rows can disappear. Do not ignore a competing December notice
    // inserted before the four active dates.
    const past = holidays.slice(0,-4);
    if (header?.join("|") !== "Päivä|Aukioloajat" || week.length !== 6 ||
        past.some(([day, value]) => !/(?:\d+\.[1-9]\.?$|^Itsenäisyyspäivä 6\.12\.$)/u.test(day) ||
          /2027|\d+\.12\./u.test(value)) ||
        /sulje|kiinni|peruut|huoltotauko|joulu|\d+\.12\./iu.test(text(main).replace("Poikkeavat aukioloajat 1.1-31.12.2026","")) ||
        !isDeepStrictEqual(holidays.slice(-4), [
          ["23.12.", "suljetaan klo 15.00 (ovet ja kassa klo 14.00)"], ["Joulu 24.-26.12.", "SULJETTU"],
          ["Uudenvuodenaatto 31.12.", "suljetaan klo 15.00 (ovet ja kassa klo 14.00)"], ["Uudenvuodenpäivä 1.1.2027", "SULJETTU"],
        ])) throw Error("Kauniainen holiday notice changed");
    const swim = week.map((row,i) => {
      const match = /^klo (\d{1,2}\.\d\d-\d{1,2}\.\d\d) \(ovet ja kassa klo (\d\d)\.00\)$/u.exec(row[1]);
      if (row.length !== 2 || row[0] !== days[i] || !match) throw Error("Kauniainen weekday changed");
      const {start,end} = parseInterval(match[1]);
      if (end !== (i === 5 ? 18 : 21) * 60 || +match[2] * 60 !== end - 60 || start >= end - 60)
        throw Error("Kauniainen entry cutoff changed");
      return [{start,end:end-20}];
    });
    swim.push(swim[5]);
    const entry = swim.map(([slot]) => [{start:slot.start,end:slot.end-40}]);
    const group = (kind,label,week) => ({kind,label,week,notes:[],source,validTo:through});
    const exceptions = [];
    for (const [from,start] of [["2026-12-23",entry[2][0].start],["2026-12-31",entry[3][0].start]]) {
      exceptions.push({from,to:from,kind:"swim",unconfirmed:true},{from,to:from,kind:"entry",intervals:[{start,end:840}]});
    }
    for (const [from,to] of [["2026-12-24","2026-12-26"],["2027-01-01","2027-01-01"]]) {
      for (const kind of ["swim","entry"]) exceptions.push({from,to,kind,intervals:[]});
    }
    for (const kind of ["swim","entry"]) exceptions.push({from:"2027-01-06",to:"2027-01-06",kind,unconfirmed:true});
    return {hours:[group("swim","Uintiaika",swim),{...group("entry","Lipunmyynti",entry),entryBeforeSwim:true}],exceptions};
  });

export const municipalWinterPools = [luumaki,kauniainen];
