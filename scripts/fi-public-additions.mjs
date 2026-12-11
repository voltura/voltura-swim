import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { assertEdition, normalized, parseInterval, applyOffset, exceptionListForKind, finHolidayDays } from "./finnish-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { sourceChecks } from "./source-response.mjs";

const petrelius = "https://www.turku.fi/petreliuksen-uimahalli";
const day = value => value ? value.split(",").map(parseInterval) : [];
const from = "2026-12-11";
const firstHoliday = "2026-12-22";
const epiphany = "2027-01-06";

function programme(id, url, title, through, read) {
  function verify(test, reason = "programme") {
    if (!test) throw Error(id + " needs review of " + reason);
  }
  return {
    id, url, through,
    matches: (facility, section) => facility.sections.length === 1 && section.id === id && section.sources.hours.url === url,
    // These pages confirm the reviewed week and extend its dated coverage.
    // Do not wipe out a later correction, an independent proof or a closure.
    ownsPrevious(section, parsed, now) {
      return Date.parse(section.sources.hours.checkedAt) <= +now &&
        section.hours.every(old => old.source?.url === url && !old.notes?.length &&
          parsed.hours.some(next => next.kind === old.kind && next.validTo >= old.validTo &&
            isDeepStrictEqual(next.week,old.week))) &&
        (section.exceptions ?? []).every(row => parsed.exceptions.some(next => isDeepStrictEqual(row,next)));
    },
    parse(html, source, venue) {
      assertEdition(source, through);
      const $ = load(html);
      const canonical = $('head link[rel="canonical"]');
      verify(venue === id && source.url === url && canonical.length === 1 &&
        new URL(canonical.attr("href")).href === url && normalized($("head > title").first().text()) === title &&
        !$('meta[http-equiv="refresh" i]').length, "page identity");
      $("script,style,noscript,template,nav,footer,[hidden],[inert]").remove();
      $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style"))).remove();
      const modal = url === petrelius ? $('[role=dialog][aria-labelledby="modal__title--holiday-opening-hours"]').remove() : undefined;
      $('[aria-hidden=true i]').remove();
      $("br,p,li,h1,h2,h3,h4,div,td,th").each((_,e)=>{$(e).before(" ").after(" ");});
      const text = normalized(($("main").length ? $("main") : $("body")).text());
      const group = (rows, label = "Yleisöuinti", kind = "swim", offset = 0) => {
        verify(rows.length === 7);
        const week = rows.map(row => applyOffset(day(row),offset));
        verify(week.flat().every(slot => slot.start < slot.end && slot.end <= 1440));
        return { label, kind, week, validFrom: from, validTo: through, notes: [], source };
      };
      return { exceptions: [], ...read({text, verify, group, modal, $}) };
    },
  };
}

const kihnio = programme("fi-kihnion-terapia-allas",
  "https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",
  "Sisäliikuntapaikat - Kihniö", firstHoliday, ({text,verify,group}) => {
    verify(text.includes("Terveyskeskuksen terapia-allas") && text.includes("Vuorot ovat kaikille avoimia") &&
      text.includes("Vuorot ovat maanantaisin klo 14.30-18.30 ja keskiviikkoisin klo 15-19. Molempien vuorojen ensimmäinen tunti on vain aikuisten käytössä.") &&
      !/suljettu|joulutauko|peruttu|perutaan|poikkeus|kiinni/iu.test(text));
    // Public family hours exclude the first adults-only hour on both days.
    return {hours:[group(["15.30-18.30","","16-19","","","",""])]};
  });

const loviisa = programme("fi-loviisan-esplanadin-uimahalli",
  "https://loviisanseudunpalvelutalosaatio.fi/palvelut/",
  "Palvelut - Loviisan seudun palvelutalosäätiö", firstHoliday, ({text,verify,group}) => {
    verify(text.includes("Esplanadin uima-allasosasto Uimahallin yleisövuorot:") &&
      text.includes("Ainoastaan käteismaksu. Ma 16-21 Ti 13-16 Pe 14-19 Su 10-15 Lisäksi on mahdollista varata yksityinen") &&
      !/suljettu|joulu|poikkeus|peruttu|kiinni|tauolla/iu.test(text));
    return {hours:[group(["16-21","13-16","","","14-19","","10-15"])]};
  });

const rateva = programme("fi-ratevan-allasosasto",
  "https://www.rateva.fi/Allasosasto-k%C3%A4yt%C3%B6ss%C3%A4/", "Allasosasto", firstHoliday, ({text,verify,group}) => {
    verify(text.includes("Palveluyhdistys Rateva ry") && text.includes("Allasosaston kesätauko päättyy 21.9.26.") &&
      text.includes("Yleisten vuorojen aukioloajat: Keskiviikkoisin klo 17:30 - 19:30 Perjantaisin klo 18 - 20:30 Lippujen hinnat") &&
      !/suljettu|joulu|peruttu|kiinni|tauolla/iu.test(text.replace("tiistaisin ja sunnuntaisin, jolloin allasosasto on suljettu.","")));
    return {hours:[group(["","","17.30-19.30","","18-20.30","",""])]};
  });

const saari = programme("fi-saaren-uimahalli",
  "https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/",
  "Saaren uimahalli ja kuntosali - Parikkala", "2027-05-14", ({text,verify,group}) => {
    verify(text.includes("Yleisöuinnit syksyllä 14.9.-17.12.2026 ja keväällä 11.1.-14.5.2027.") &&
      text.includes("Avoinna: maanantaisin, tiistaisin (vain aikuiset) ja torstaisin klo 17.00 – 20.00 Muina päivinä mahdollisuus tilaussaunaan") &&
      text.includes("uimahalli on suljettu PE 26.3. ja MA 29.3.2027") &&
      (text.match(/suljettu/giu) ?? []).length === 2 && !/poikkeus|peruttu|kiinni|tauolla/iu.test(text));
    const week = group(["17-20","","","17-20","","",""]);
    return {hours:[{...week,validTo:"2026-12-17"},{...week,validFrom:"2027-01-11"}],
      exceptions:[{kind:"swim",from:"2027-03-29",to:"2027-03-29",intervals:[]}]};
  });

const yrjo = programme("fi-yrjonkatu",
  "https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall/opening-hours-and-contact-info",
  "Opening hours and contact info | Yrjönkatu swimming hall | City of Helsinki", epiphany, ({text,verify,group}) => {
    // First floor public sessions only. Do not extend public admission to the
    // post-entry swim allowance or include Sunday special-card sessions.
    const extra = " 13.00-20.00 2nd floor";
    const weekday = " 6.30-20.00 1st floor" + extra;
    const week = "Women’s swimming days: – Mon 12.00-20.00 1st floor – Wed" + weekday + " – Fri" + weekday +
      " – Sun 9.00-10.00 1st floor, only with special swimming card 11.00-20.00 1st floor" + extra +
      " Men’s swimming days: – Tue" + weekday + " – Thu" + weekday + " – Sat 7.00-20.00 1st floor" + extra +
      " – Sun 7.00-8.00 1st floor, only with special swimming card";
    const holiday = "Day before Christmas Eve: Dec. 23, 2026 - 6.30-15.00 1st floor, 2nd floor closed " +
      "Christmas Eve: Dec. 24, 2026 closed Christmas Day: Dec. 25, 2026 closed Boxing Day: Dec. 26, 2026 closed " +
      "Day before New Year's Eve: Dec. 30, 2026 - 6.30-20.00 New Year's Eve: Dec. 31, 2026 - 6.30-15.00 1st floor, 2nd floor closed " +
      "New Year's Day: Jan. 1, 2027 closed Epiphany Eve: Jan. 5, 2027 - 6.30-20.00 Epiphany: Jan. 6, 2027 - 6.30-20.00 Open normal";
    verify(text.includes("Opening hours: " + week + " " + holiday + " You may swim in the pool until 8.30 pm.") &&
      text.includes("Women’s swimming days: Monday, Wednesday, Friday and Sunday. Men’s swimming days: Tuesday, Thursday and Saturday.") &&
      !/closed|cancelled/iu.test(text.replace(holiday,"").replace("The hall is closed for the summer.","")));
    const rows = new Map(finHolidayDays.map(d => [d,day(d === epiphany ? "6.30-20" : ["2026-12-23","2026-12-31"].includes(d) ? "6.30-15" : "")]));
    return {hours:[group(["12-20","6.30-20","6.30-20","6.30-20","6.30-20","7-20","11-20"])],
      exceptions:exceptionListForKind(rows,finHolidayDays,from,epiphany,"swim")};
  });

const ikaalinen = programme("fi-ikaalisten-kylpyla",
  "https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto",
  "Ikaalinen Spa & Resort | Kylpylä Vesitropiikki", epiphany, ({text,verify,group}) => {
    // The guest Christmas programme gives a conflicting 24 December close.
    // Only the day-visitor page can supply public hours. Keep holidays uncertain.
    const pool = text.split("Kylpylähinnasto")[0];
    const week = ["Ma / Mon","Ti / Tue","Ke / Wed","To / Thu","Pe / Fri","La / Sat","Su / Sun"];
    const regular = week.map((_,i) => i === 6 ? "8:00-19:00" : "8:00-21:00");
    verify(pool.includes("Vesitropiikki Aukioloajat / Opening hours " + week.map((label,i)=>label+" "+regular[i]).join(" ") +
      " Altaista tulee poistua 30 min ja saunatiloista 15 min ennen sulkemisaikaa.") &&
      pool.includes("Sisäänpääsy kylpylään tuntia ennen sulkemista.") &&
      pool.includes("Poikkeukset aukioloajoissa / Exceptional opening hours: · 24.12. 8:00-19:30 · 27.12. 8:00-21:00 · 3.1. 8:00-21:00 · 16.1. 8:00-23:30 Ikaalinen Spalla on vuosittainen huoltoviikko alkaen sunnuntaina 17.1.2027") &&
      text.includes("Kylpylähinnasto") && !/suljettu|kiinni|peruttu/iu.test(pool.split("huoltoviikko")[0]));
    const hours = [group(regular,"Lipunmyynti","entry",-60),group(regular,"Yleisöuinti","swim",-30)];
    return {hours,exceptions:hours.flatMap(({kind,week}) => exceptionListForKind(new Map([
      ["2026-12-27",week[0]],["2027-01-03",week[0]],
    ]),finHolidayDays,from,epiphany,kind))};
  });

// A normal GET repeatedly timed out on Windows and Lenovo. Browser navigation on
// Lenovo reached the exact canonical HTTPS page, including its public holiday modal.
async function turkuDownload({fetchImpl}) {
  try {
    return await fetchNordicSource(petrelius,{fetchImpl,retries:0});
  } catch (error) {
    if (error.name !== "TimeoutError" || fetchImpl !== globalThis.fetch) throw error;
  }
  const {chromium} = await import("playwright");
  const browser = await chromium.launch({timeout:15000});
  try {
    const page = await browser.newPage({serviceWorkers:"block"});
    await page.route("**/*",route => {
      const req = route.request();
      return req.method() === "GET" && req.isNavigationRequest() && req.frame() === page.mainFrame() &&
        req.url() === petrelius ? route.continue() : route.abort();
    });
    const res = await page.goto(petrelius,{waitUntil:"domcontentloaded",timeout:16000});
    if (res?.status() !== 200 || res.url() !== petrelius || page.url() !== petrelius ||
        res.request().redirectedFrom() || !/^text\/html\b/iu.test(res.headers()["content-type"] ?? "") ||
        res.headers().refresh !== undefined || Number(res.headers()["content-length"]) > 12000000)
      throw Error("Unexpected Petrelius page response");
    const html = await page.content();
    if (Buffer.byteLength(html) > 12000000) throw Error("Unexpected Petrelius document size");
    sourceChecks.publish({key:petrelius,status:200,ok:true});
    return html;
  } finally { await browser.close(); }
}

const turku = programme("fi-petreliuksen-uimahalli",petrelius,"Petreliuksen uimahalli | Turku.fi",epiphany,
  ({text,verify,group,modal,$}) => {
    verify(text.includes("Uimahallin kassan aukioloajat 1.9.2026 alkaen ma 6.00–19.00 ti 14.00–19.00 ke 6.00–10.00 ke 14.00–19.00 to 14.00–19.00 pe 6.00–18.00 la–su 10.00–16.00 Kuntosali") &&
      text.includes("Kuntoiluaika loppuu 30 minuuttia kassan sulkemisen jälkeen.") && !/kiinni|suljettu|peruttu/iu.test(text));
    verify(modal.length === 1 && normalized(modal.find("h4").text()) === "Juhlapyhien aukioloajat" &&
      $('main button[aria-haspopup=dialog]').filter((_,e)=>normalized($(e).text()).includes("Katso pyhäaukioloajat")).length === 1, "holiday dialog");
    const dated = modal.find(".holiday-opening-hours").toArray().map(e => normalized($(e).text()));
    const dates = ["23.12.2026","24.12.2026","25.12.2026","26.12.2026","31.12.2026","1.1.2027","6.1.2027"];
    const times = ["6.00–17.00","Suljettu","Suljettu","10.00–16.00","12.00–17.00","Suljettu","6.00–17.00"];
    verify(dated.length === 14 && dates.every((d,i)=>dated[2*i].endsWith(" "+d) && dated[2*i+1] === times[i]),"holiday rows");
    const rows = ["6-19","14-19","6-10,14-19","14-19","6-18","10-16","10-16"];
    const hours = [group(rows,"Kassan aukiolo","entry"),group(rows,"Yleisöuinti","swim",30)];
    return {hours,exceptions:hours.flatMap(({kind})=>finHolidayDays.map((date,i)=>({
      kind,from:date,to:date,intervals:times[i] === "Suljettu" ? [] : applyOffset(day(times[i]),kind === "entry" ? 0 : 30),
    })))};
  });
turku.fetch = turkuDownload;
export const publicAdditions = [ikaalinen,kihnio,loviisa,turku,rateva,saari,yrjo];
