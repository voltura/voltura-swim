import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import { assertEdition, dateIn, normalized, parseInterval, applyOffset, exceptionListForKind, finHolidayDays } from "./finnish-pool-hours-shared.mjs";
import { fetchFinnishPage, petrelius } from "./fi-browser-source.mjs";
const day = value => value ? value.split(",").map(parseInterval) : [];
const from = "2026-12-11";
const firstHoliday = "2026-12-22";
const epiphany = "2027-01-06";
const january = "2027-01-31";
const reviewed = "2026-12-30";

// A previous multi-day closure may now appear as separate dated entries.
// Require exact proof for every day, including kind and any prior metadata.
function retainsException(row, exceptions) {
  if (exceptions.some(next => isDeepStrictEqual(row, next))) return true;
  if (row.intervals?.length !== 0 || !(row.from < row.to)) return false;
  const days = (Date.parse(row.to) - Date.parse(row.from)) / 86400000 + 1;
  if (!Number.isInteger(days) || days < 2 || days > exceptions.length) return false;
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.parse(row.from) + i * 86400000).toISOString().slice(0, 10);
    if (!exceptions.some(next => isDeepStrictEqual({ ...row, from: date, to: date }, next))) return false;
  }
  return true;
}

function programme(id, url, title, through, read, options = {}) {
  function verify(test, reason = "programme") {
    if (!test) throw Error(id + " needs review of " + reason);
  }
  // Seed-alignment escape hatch (worker-d-1117-r7 cap audit): a seed
  // programme proven on the operator's own sibling pages (seedUrls)
  // with seed notes the collector has since corrected
  // (previousNotes, exact lists only) still counts as this
  // collector's previous proof. Week, validTo and exceptions must
  // still match exactly as below; nothing else is relaxed, and
  // after the first refresh the section carries url + collector
  // notes, so the escape hatch is never needed again.
  const seedUrls = new Set([url, ...(options.seedUrls ?? [])]);
  return {
    id, url, through, ...(options.extraUrl ? {extraUrl: options.extraUrl} : {}),
    matches: (facility, section) => facility.sections.length === 1 && section.id === id && seedUrls.has(section.sources.hours.url),
    // These pages confirm the reviewed week and extend its dated coverage.
    // Do not wipe out a later correction, an independent proof or a closure.
    ownsPrevious(section, parsed, now) {
      if (id==="fi-yrjonkatu" && parsed.hours[0].validFrom==="2026-12-31") {
        const source=section.sources?.hours;
        if(section.id!==id || section.name!=="Yrjönkadun uimahalli" || section.environment!=="indoor" ||
           section.website!=="https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall" ||
           section.address!=="Yrjönkatu 21 b, 00100 Helsinki" || section.memberSwimming || section.reservationOnly ||
           section.nonPublicAccess || section.closure || section.holidays?.length || section.sources?.specialHours ||
           section.sources?.hoursSupplement || source?.url!==url || !Number.isFinite(Date.parse(source.checkedAt)) ||
           Date.parse(source.checkedAt)>+new Date(now) || section.hours.some(h=>h.source?.url!==url || h.source?.checkedAt!==source.checkedAt)) return false;
        const prior=finnishPreviousProgramme(section);
        return prior==="da07340126dbd6586d89c9aea7c363fccc7ca9e0894d005d51ecce3d9df9ccf0" ||
          prior===finnishPreviousProgramme(parsed);
      }
      // Bootstrap: an empty seed (no hours, no stamp) has no previous
      // proof to preserve; the first verified parse may fill it.
      if (!section.hours.length && !section.sources.hours.checkedAt &&
          !(section.exceptions ?? []).length) return true;
      return Date.parse(section.sources.hours.checkedAt) <= +now &&
        section.hours.every(old => seedUrls.has(old.source?.url) &&
          parsed.hours.some(next => next.kind === old.kind && next.validTo >= old.validTo &&
            isDeepStrictEqual(next.week,old.week) &&
            (isDeepStrictEqual(next.notes ?? [],old.notes ?? []) ||
             (options.previousNotes ?? []).some(notes => isDeepStrictEqual(notes,old.notes ?? []))))) &&
        (section.exceptions ?? []).every(row => retainsException(row, parsed.exceptions) ||
          id === "fi-euran-uimahalli" && dateIn({checkedAt:now}) >= "2026-12-30" &&
          row.from === row.to && ["swim","entry"].includes(row.kind) &&
          (row.from === "2026-12-23" && row.unconfirmed ||
            ["2026-12-24","2026-12-25","2026-12-26"].includes(row.from) && row.intervals?.length === 0));
    },
    parse(html, source, venue, extraHtml) {
      assertEdition(source, through);
      verify(venue === id, "page identity");
      const page = (pageHtml, pageUrl, pageTitle) => {
        verify(typeof pageHtml === "string" && pageHtml.length > 0, "page missing");
        const $ = load(pageHtml);
        const canonical = $('head link[rel="canonical"]');
        // httpCanonical (Blogger): fetched over https, declares an
        // http canonical. Only the expected canonical string is
        // relaxed to the http form of the same URL; nothing is
        // fetched over http and an https/foreign canonical fails.
        const expectedCanonical = options.httpCanonical
          ? pageUrl.replace(/^https:/u, "http:") : pageUrl;
        // relativeCanonical (Radalla): the page declares its canonical
        // as a root-relative path; resolve it against the fetched URL
        // and still require the exact same absolute URL.
        const declaredCanonical = canonical.length === 1
          ? new URL(canonical.attr("href"), options.relativeCanonical ? pageUrl : undefined).href
          : undefined;
        // extraBareIdentity (Radalla aukioloajat): the extra page
        // declares no canonical; title-only identity for that page,
        // main page keeps its canonical check.
        const bareIdentity = pageUrl === url ? options.bareIdentity : (options.extraBareIdentity ?? options.bareIdentity);
        verify(source.url === url && !$('meta[http-equiv="refresh" i]').length &&
          (bareIdentity
            ? canonical.length === 0 && $('link[rel="canonical"]').length === 0 &&
              $("head > title").length === 1 && normalized($("head > title").first().text()) === pageTitle
            : canonical.length === 1 && declaredCanonical === expectedCanonical &&
              normalized($("head > title").first().text()) === pageTitle), "page identity");
        $("br,p,li,h1,h2,h3,h4,div,td,th").each((_,e)=>{$(e).before(" ").after(" ");});
        const footer = normalized($("footer").text());
        if (options.footer && pageUrl === url) verify($("footer").length === 1 && footer.length > 0, "footer");
        $("script,style,noscript,template,nav,footer,[hidden],[inert]").remove();
        $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style"))).remove();
        const modal = pageUrl === petrelius ? $('[role=dialog][aria-labelledby="modal__title--holiday-opening-hours"]').remove() : undefined;
        $('[aria-hidden=true i]').remove();
        return {$, footer, modal, text: normalized(($("main").length ? $("main") : $("body")).text())};
      };
      const {text, footer, modal, $} = page(html, url, title);
      if(id==="fi-yrjonkatu" && dateIn(source)>="2026-12-31")
        verify(reviewedArticleFingerprint(html,url).digest==="27f1732b935f3d43956c438772e2f8cd338e194188d417172fe82bf800a95097","current operator edition");
      const extraText = options.extraUrl ? page(extraHtml, options.extraUrl, options.extraTitle).text : undefined;
      const group = (rows, label = "Yleisöuinti", kind = "swim", offset = 0) => {
        verify(rows.length === 7);
        const week = rows.map(row => applyOffset(day(row),offset));
        verify(week.flat().every(slot => slot.start < slot.end && slot.end <= 1440));
        return { label, kind, week, validFrom: from, validTo: through, notes: [], source };
      };
      return { exceptions: [], ...read({text, footer, extraText, verify, group, modal, $, source}) };
    },
  };
}

// Reuse the same source, public-only windows and ownership checks on both
// sides of Christmas. Only Rateva publishes a New Year bulletin. Do not
// fill the other two venues' Christmas break with ordinary weekday hours.
function weeklyProgramme(id, url, title, read, {notes = [], legacyNotes = [], ...options}) {
  const ordinary = programme(id, url, title, firstHoliday, input => {
    const result = read(input);
    result.hours[0].notes = legacyNotes;
    return result;
  });
  const winter = programme(id, url, title, january, input => {
    const {source, extraText, verify} = input;
    verify(dateIn(source) >= reviewed, "winter edition");
    const {hours} = read(input);
    const group = hours[0];
    if (options.extraUrl) {
      const notice = "Allasosasto on suljettu 31.12. - 1.1. ja loppiaisena 6.1.";
      verify(extraText.includes("Palveluyhdistys Rateva ry") && extraText.includes(notice) &&
        !/suljettu|poikkeus|peruttu|kiinni|tauolla/iu.test(extraText.replace(notice,"")), "New Year bulletin");
      const closed = ["2026-12-31","2027-01-01","2027-01-06"];
      return {hours:[{...group,validFrom:reviewed}],
        hoursSupplement:{url:options.extraUrl,checkedAt:source.checkedAt},
        exceptions:closed.map(date => ({from:date,to:date,kind:"swim",intervals:[]}))};
    }
    return {hours:[{...group,notes}],
      exceptions:[{kind:"swim",from:"2026-12-23",to:epiphany,unconfirmed:true}]};
  }, {...options, previousNotes:[[], legacyNotes]});
  return {...ordinary, winter};
}

export function publicJanuaryRoute(pool, now) {
  return pool?.winter && dateIn({checkedAt:now}) >= reviewed ? pool.winter : pool;
}

const kihnio = weeklyProgramme("fi-kihnion-terapia-allas",
  "https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",
  "Sisäliikuntapaikat - Kihniö", ({text,verify,group}) => {
    verify(text.includes("Terveyskeskuksen terapia-allas") && text.includes("Vuorot ovat kaikille avoimia") &&
      text.includes("Vuorot ovat maanantaisin klo 14.30-18.30 ja keskiviikkoisin klo 15-19. Molempien vuorojen ensimmäinen tunti on vain aikuisten käytössä.") &&
      !/suljettu|joulutauko|peruttu|perutaan|poikkeus|kiinni/iu.test(text));
    // Public family hours exclude the first adults-only hour on both days.
    return {hours:[group(["15.30-18.30","","16-19","","","",""])]};
  }, {
    notes:["Molempien vuorojen ensimmäinen tunti vain aikuisille."],
    legacyNotes:["Molempien vuorojen ensimmäinen tunti vain aikuisille.",
      "Mahdollisista peruutuksista tiedotetaan kunnan nettisivuilla; joulunajan poikkeuksia ei ole julkaistu — tarkista ennen joulua.",
      "Kauden päättymistä ei ole julkaistu — tarkista tammikuussa."],
  });

const loviisa = weeklyProgramme("fi-loviisan-esplanadin-uimahalli",
  "https://loviisanseudunpalvelutalosaatio.fi/palvelut/",
  "Palvelut - Loviisan seudun palvelutalosäätiö", ({text,verify,group}) => {
    verify(text.includes("Esplanadin uima-allasosasto Uimahallin yleisövuorot:") &&
      text.includes("Ainoastaan käteismaksu. Ma 16-21 Ti 13-16 Pe 14-19 Su 10-15 Lisäksi on mahdollista varata yksityinen") &&
      !/suljettu|joulu|poikkeus|peruttu|kiinni|tauolla/iu.test(text));
    return {hours:[group(["16-21","13-16","","","14-19","","10-15"])],
      exceptions:[{kind:"swim",from:"2026-12-23",to:epiphany,unconfirmed:true}]};
  }, {legacyNotes:["Kauden päättymistä ei ole julkaistu — tarkista tammikuussa."]});

const rateva = weeklyProgramme("fi-ratevan-allasosasto",
  "https://www.rateva.fi/Allasosasto-k%C3%A4yt%C3%B6ss%C3%A4/", "Allasosasto", ({text,verify,group}) => {
    verify(text.includes("Palveluyhdistys Rateva ry") && text.includes("Allasosaston kesätauko päättyy 21.9.26.") &&
      text.includes("Yleisten vuorojen aukioloajat: Keskiviikkoisin klo 17:30 - 19:30 Perjantaisin klo 18 - 20:30 Lippujen hinnat") &&
      !/suljettu|joulu|peruttu|kiinni|tauolla/iu.test(text.replace("tiistaisin ja sunnuntaisin, jolloin allasosasto on suljettu.","")));
    return {hours:[group(["","","17.30-19.30","","18-20.30","",""])]};
  }, {extraUrl:"https://www.rateva.fi/Ajankohtaista/", extraTitle:"Services"});

const saari = programme("fi-saaren-uimahalli",
  "https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/",
  "Saaren uimahalli ja kuntosali - Parikkala", "2027-05-14", ({text,verify,group}) => {
    verify(text.includes("Yleisöuinnit syksyllä 14.9.-17.12.2026 ja keväällä 11.1.-14.5.2027.") &&
      text.includes("Avoinna: maanantaisin, tiistaisin (vain aikuiset) ja torstaisin klo 17.00 – 20.00 Muina päivinä mahdollisuus tilaussaunaan") &&
      text.includes("uimahalli on suljettu PE 26.3. ja MA 29.3.2027") &&
      (text.match(/suljettu/giu) ?? []).length === 2 && !/poikkeus|peruttu|kiinni|tauolla/iu.test(text));
    const week = group(["17-20","","","17-20","","",""]);
    return {hours:[{...week,validTo:"2026-12-17"},{...week,validFrom:"2027-01-11"}],
      exceptions:[{kind:"swim",from:"2027-03-26",to:"2027-03-26",intervals:[]},
                  {kind:"swim",from:"2027-03-29",to:"2027-03-29",intervals:[]}]};
  });

const yrjo = programme("fi-yrjonkatu",
  "https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall/opening-hours-and-contact-info",
  "Opening hours and contact info | Yrjönkatu swimming hall | City of Helsinki", "2027-01-31", ({text,verify,group,source}) => {
    if(dateIn(source)>="2026-12-31") {
      // From January 1 dedicated special-card sessions are retired; Sunday
      // is a public women's day starting at 7. The old 11 am Sunday opening
      // remains only in the elapsed source edition.
      verify(text.includes("From the beginning of 2027, separate Sunday swimming sessions reserved for special swimming card holders will no longer be offered. The swimming hall will be open on Sundays from 7 am to 8 pm, when it is women's swimming day.") &&
        text.includes("Sun 7.00-20.00 1st floor 13.00-20.00 2nd floor") &&
        text.includes("New Year's Eve: Dec. 31, 2026 - 6.30-15.00 1st floor, 2nd floor closed New Year's Day: Jan. 1, 2027 closed Epiphany Eve: Jan. 5, 2027 - 6.30-20.00 Epiphany: Jan. 6, 2027 - 6.30-20.00"),"current Sunday and holiday programme");
      const hours={...group(["12-20","6.30-20","6.30-20","6.30-20","6.30-20","7-20","7-20"]),validFrom:"2026-12-31",
        notes:["Naisten uintipäivät ma, ke, pe ja su; miesten ti, to ja la. Sunnuntaisin yleisöuinti klo 7–20 vuoden 2027 alusta. Toisen kerroksen erilliset vuorot ja uintiajan jatko eivät muuta yleisön sisäänpääsyä."]};
      const exceptions=[["2026-12-31","6.30-15"],["2027-01-01",""],["2027-01-05","6.30-20"],["2027-01-06","6.30-20"]]
        .map(([from,range])=>({from,to:from,kind:"swim",intervals:day(range)}));
      return {hours:[hours],exceptions};
    }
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
    // The seed note is emitted verbatim so ownsPrevious compares like
    // with like; without it the notes deep-equal froze refresh.
    return {hours:[{...group(["12-20","6.30-20","6.30-20","6.30-20","6.30-20","7-20","11-20"]),
        notes:["Kauden päättymistä ei ole julkaistu — tarkista tammikuussa."]}],
      exceptions:exceptionListForKind(rows,finHolidayDays,from,epiphany,"swim")};
  });

const ikaalinen = programme("fi-ikaalisten-kylpyla",
  "https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto",
  "Ikaalinen Spa & Resort | Kylpylä Vesitropiikki", "2027-01-31", ({text,verify,group}) => {
    // The Christmas programme page ("Jouluohjelmamme sisältyy
    // majoittuville asiakkaillemme" — included for accommodated guests)
    // lists Vesitropiikki 24.12 8:00-20:00 and 25/26.12 8:00-21:00:
    // guest scope, not day-visitor hours. This hours/price page is the
    // day-visitor source and dates 24.12 8:00-19:30, so that row is
    // proven public (entry -60, pools -30); the guest 20:00 close must
    // not extend it, and guest-only 25/26.12 stay unconfirmed.
    const pool = text.split("Kylpylähinnasto")[0];
    const week = ["Ma / Mon","Ti / Tue","Ke / Wed","To / Thu","Pe / Fri","La / Sat","Su / Sun"];
    const regular = week.map((_,i) => i === 6 ? "8:00-19:00" : "8:00-21:00");
    verify(pool.includes("Vesitropiikki Aukioloajat / Opening hours " + week.map((label,i)=>label+" "+regular[i]).join(" ") +
      " Altaista tulee poistua 30 min ja saunatiloista 15 min ennen sulkemisaikaa.") &&
      pool.includes("Sisäänpääsy kylpylään tuntia ennen sulkemista.") &&
      pool.includes("Poikkeukset aukioloajoissa / Exceptional opening hours: · 24.12. 8:00-19:30 · 27.12. 8:00-21:00 · 3.1. 8:00-21:00 · 16.1. 8:00-23:30 Ikaalinen Spalla on vuosittainen huoltoviikko alkaen sunnuntaina 17.1.2027") &&
      text.includes("Kylpylähinnasto") && !/suljettu|kiinni|peruttu/iu.test(pool.split("huoltoviikko")[0]));
    verify(pool.includes("huoltoviikko alkaen sunnuntaina 17.1.2027 klo 18.00 ja päättyen maanantaina 25.1.2027 klo 8.00. Huoltoviikon aikana resorttimme ja kaikki palvelumme ovat suljettuina."), "maintenance end");
    const note = "Kauden päättymistä ei ole julkaistu — tarkista tammikuussa. Vuosittainen huoltoviikko 17.1.2027 klo 18.00 – 25.1.2027 klo 8.00, resortti suljettu.";
    const hours = [{...group(regular,"Lipunmyynti","entry",-60),notes:[note]},
                   {...group(regular,"Yleisöuinti","swim",-30),notes:[note]}];
    // Edition to 2027-01-25 (verified 2026-12-12): 16.1 late opening,
    // 17.1 truncated 8-18, maintenance closed 18.-24.1, normal 25.1.
    const dated = hours.flatMap(({kind}) => {
      const off = kind === "entry" ? -60 : -30;
      return [
        {from:"2027-01-16",to:"2027-01-16",kind,intervals:applyOffset(day("8:00-23:30"),off)},
        {from:"2027-01-17",to:"2027-01-17",kind,intervals:applyOffset(day("8:00-18:00"),off)},
        {from:"2027-01-18",to:"2027-01-24",kind,intervals:[]},
      ];
    });
    return {hours,exceptions:[...hours.flatMap(({kind,week}) => exceptionListForKind(new Map([
      ["2026-12-24",applyOffset(day("8:00-19:30"),kind === "entry" ? -60 : -30)],
      ["2026-12-27",week[0]],["2027-01-03",week[0]],
    ]),finHolidayDays,from,epiphany,kind)),...dated]};
  });

// A normal GET repeatedly timed out on Windows and Lenovo. Browser navigation on
// Lenovo reached the exact canonical HTTPS page, including its public holiday modal.
function turkuDownload({fetchImpl}) {
  return fetchFinnishPage(petrelius, {fetchImpl, retries:0});
}

const turku = programme("fi-petreliuksen-uimahalli",petrelius,"Petreliuksen uimahalli | Turku.fi","2027-01-31",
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
const lainesauna = programme("fi-lainesauna", "https://www.lainesauna.fi/",
  "Saunalautta Oulu | Vuokraa elämys Oulujoella – Lainesauna", "2027-01-31", ({text, verify, group}) => {
    // Winter public sessions, stated three times. The undated sticky banner
    // ("Yleisövuoro ma-pe 17-21, la 16-21.") conflicts with all three; pin it
    // exactly once so any change forces review instead of picking a winner.
    // Private-rental (11-22) and summer hours are not public winter hours.
    verify(text.includes("Talvikaudella ovet yleisövuoroille aukeavat maanantaisin ja tiistaisin 17 – 21 sekä perjantaisin ja lauantaisin klo 17–22. Yksityisvuorot voivat vaikuttaa yleisövuoron aukioloaikoihin.") &&
      text.includes("Yleisövuorot talvikaudella: Maanantaina ja tiistaina klo 17–21. perjantaina ja lauantaina klo 17 – 22.") &&
      text.includes("Käyttöajat yleisövuorolla: Ma, ti 17-21 pe, la 17-22") &&
      text.includes("Palju lämpiää marraskuun alusta yleisövuoroilla perjantaisin ja lauantaisin. Pääset nauttimaan saunasta, uinnista ja paljusta 20 eurolla.") &&
      (text.match(/Yleisövuoro ma-pe 17-21, la 16-21\./gu) ?? []).length === 1 &&
      !/joulu|uudenvuod|uusi vuosi|loppiainen|suljettu|poikkeus|peruttu|kiinni/iu.test(text));
    // No Christmas/New Year/Epiphany programme published: holidays stay
    // unconfirmed, never assumed to run the winter week.
    return {hours:[group(["17-21","17-21","","","17-22","17-22",""],"Yleinen saunavuoro","entry")],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,"2027-01-31","entry")};
  });

// Olosauna only (worker-c-1117-r5 conditional, worker-d-1117-r6):
// operator home page proves year-round opening ("Olosauna on
// ympärivuotisesti lämmin.", live 2026-12-12; the separate
// "ympäri vuoden" on the same page is gift-card copy and is not
// pinned as opening proof), February 2027 has no FI public
// holiday and no February exception is published, so this
// venue's edition runs to 2027-02-28 while sibling programmes
// keep their own caps. Private events have caused exceptional
// hours in past weeks, so the year-round sentence is pinned
// verbatim and counted, and any added exception/closure/
// maintenance/private-event wording on the home text, the home
// footer or the scoped Christmas page throws for review instead
// of publishing February on stale proof. Baseline private-hire
// copy ("Tilavuokra", "Yksityisvarauksia") is not trapped; a
// dated private-event exception ("yksityistilaisuus", a February
// date, "helmikuu") is. Extension stops at 28.2: year-round
// wording does not publish spring/summer exceptions.
const olosaunaUntil = "2027-02-28";
const olosauna = programme("fi-olosauna", "https://www.olosauna.fi/",
  "Olosauna | Moderni kyläsauna", olosaunaUntil, ({text, footer, extraText, verify, group}) => {
    // Week lives only in the home footer (the Christmas page footer omits
    // it); dated Christmas programme is the extra page, scoped before its
    // blog list so past "Poikkeusaikataulu" posts cannot leak in. Older
    // EN/blog hours (Tue closed) predate week 40 and are not read. A bot-
    // check interstitial has no canonical/title, so identity fails closed.
    verify(footer.includes("Avoinna MA-TO 14-21 PE 14-22 LA 12-22 SU 12–18") &&
      text.includes("Katso aukioloajat") &&
      text.includes("Olosauna on ympärivuotisesti lämmin.") &&
      (text.match(/ympärivuotisesti/giu) ?? []).length === 1 &&
      !/joulu|uudenvuod|loppiainen|suljettu|poikkeus|poikkeuksell|erikoisaukiolo|peruttu|kiinni|huolto|remontti|tauko|yksityistilaisuus|helmikuu|\b\d{1,2}\.2\.|closed|maintenance/iu.test(text) &&
      !/suljettu|poikkeus|poikkeuksell|erikoisaukiolo|peruttu|kiinni|huolto|remontti|tauko|yksityistilaisuus|helmikuu|\b\d{1,2}\.2\./iu.test(footer), "footer week");
    const xmas = extraText.split("Luitko jo nämä?")[0];
    verify(extraText.includes("Luitko jo nämä?") &&
      xmas.includes("Jouluaatto to 24.12. Avoinna klo 9–17 Aikuiset 32 €, lapset 28 €, hintaan sisältyy glögitarjoilu") &&
      xmas.includes("Joulupäivä pe 25.12. Avoinna klo 10–15 Aikuiset 32 €, lapset 28 €, hintaan sisältyy glögitarjoilu") &&
      xmas.includes("Tapaninpäivä la 26.12. Avoinna klo 12–22 Normaalihinnat: aikuiset 28 €, lapset 22 €") &&
      !/suljettu|kiinni|poikkeus|poikkeuksell|erikoisaukiolo|peruttu|huolto|remontti|tauko|yksityistilaisuus|helmikuu|23\.12|31\.12|\b\d{1,2}\.[12]\./iu.test(xmas), "Christmas programme");
    // Seed notes verbatim minus the stale first note ("joulunajan
    // poikkeuksia ei ole julkaistu" — the Christmas page above now
    // publishes them and they are encoded as exceptions), so
    // ownsPrevious compares like with like after the first refresh.
    return {hours:[{...group(["14-21","14-21","14-21","14-21","14-22","12-22","12-18"],"Yleinen saunavuoro","entry"),
        notes:["Vuoro varataan varauskalenterista.",
               "Kauden päättymistä ei ole julkaistu — tarkista helmikuussa.",
               "Jouluaatto 24.12. klo 9–17 ja joulupäivä 25.12. klo 10–15 (aikuiset 32 €, lapset 28 €, glögitarjoilu); lahjakortti/10-kortti/Avantopassi eivät käy jouluvuoroilla."]}],
      exceptions:exceptionListForKind(new Map([
        ["2026-12-24",day("9-17")],["2026-12-25",day("10-15")],["2026-12-26",day("12-22")],
      ]),finHolidayDays,from,epiphany,"entry")};
  }, {footer:true, extraUrl:"https://www.olosauna.fi/joulun-aukioloajat/", extraTitle:"Joulun aukioloajat - Olosauna",
      // Seed alignment (worker-d-1117-r7): the 2027-02-28 seed
      // programme is proven on the operator's sauna page with the
      // Christmas page as section source, not the home page this
      // collector reads, and carries the four seed notes below.
      // Without this, matches() never routed the collector and
      // ownsPrevious froze on source + notes despite identical
      // week/validTo/exceptions.
      seedUrls:["https://www.olosauna.fi/joulun-aukioloajat/","https://www.olosauna.fi/palvelut/sauna/"],
      previousNotes:[["Aukioloajat operaattorin sivuston alatunnisteesta; joulunajan poikkeuksia ei ole julkaistu — tarkista ennen joulua.",
                      "Vuoro varataan varauskalenterista.",
                      "Kauden päättymistä ei ole julkaistu — tarkista helmikuussa.",
                      "Jouluaatto 24.12. klo 9–17 ja joulupäivä 25.12. klo 10–15 (aikuiset 32 €, lapset 28 €, glögitarjoilu); lahjakortti/10-kortti/Avantopassi eivät käy jouluvuoroilla."]]});

const kotiharju = programme("fi-kotiharjun-sauna-helsinki", "https://www.kotiharjunsauna.fi/",
  "Kotiharjun sauna | traditional finnish sauna | Harjutorinkatu 1, Helsinki, Finland", "2027-01-31",
  ({text, verify, group}) => {
    // Wix homepage; canonical is the bare origin (normalises to the URL).
    // FI says closed 25-27.12, SV omits 27.12: pin both lines and keep
    // 27.12 unconfirmed, never pick a winner. Private tilaussauna hours
    // on the same page are not public hours.
    const exceptionsText = "Poikkeukset: Auki jouluaattona 24.12.2026 klo 10-17 Kiinni 25-27.12., 31.12.2026 ja 1.1.2027";
    const exceptionsSv = "Öppet 24.12.2026 kl 10-17 Stängd 25.12., 26.12., 31.12.2026 och 1.1.2027";
    verify(text.includes("Tiistai – Sunnuntai klo 14:00 – 20:00 (Saunomisaika klo 21:30 asti)") &&
      text.includes("Yleiselle puolelle ei tarvitse varata aikoja") &&
      text.includes(exceptionsText) && text.includes(exceptionsSv) &&
      text.includes("Saunamaksu 16 €") && text.includes("Hintaryhmä 2 9 € Lapset 12-16-v") &&
      !/suljettu|kiinni|stängd|poikkeus|peruttu/iu.test(text.replace(exceptionsText, "").replace(exceptionsSv, "")));
    return {hours:[{...group(["","14-20","14-20","14-20","14-20","14-20","14-20"],"Yleinen saunavuoro","entry"),
        notes:["Saunomisaika klo 21:30 asti. Yleiseen saunaan ei tarvitse varata aikaa.","Kauden päättymistä ei ole julkaistu — tarkista tammikuussa."]}],
      exceptions:[
        {kind:"entry",from:"2026-12-23",to:"2026-12-23",unconfirmed:true},
        {kind:"entry",from:"2026-12-24",to:"2026-12-24",intervals:day("10-17")},
        {kind:"entry",from:"2026-12-25",to:"2026-12-26",intervals:[]},
        {kind:"entry",from:"2026-12-27",to:"2026-12-27",unconfirmed:true},
        {kind:"entry",from:"2026-12-31",to:"2026-12-31",intervals:[]},
        {kind:"entry",from:"2027-01-01",to:"2027-01-01",intervals:[]},
        {kind:"entry",from:"2027-01-06",to:"2027-01-06",unconfirmed:true}]};
  });

// Kulttuurisauna only (worker-c-1117-r4 conditional, worker-d-1117-r5):
// operator page proves year-round opening in both languages
// ("yleinen sauna, auki ympäri vuoden" / "open year-around", live
// 2026-12-12), February 2027 has no FI public holiday and no
// February exception is published, so this venue's edition runs to
// 2027-02-28 while sibling programmes keep their own caps. Both
// year-round sentences are pinned verbatim and counted, the
// exceptional-hours block is pinned exact, and any closure /
// maintenance / break wording outside that block throws for review
// instead of publishing February on stale proof. Extension stops
// at 28.2: year-round wording does not publish summer exceptions.
const kulttuurisaunaUntil = "2027-02-28";
const kulttuurisauna = programme("fi-kulttuurisauna-helsinki", "https://kulttuurisauna.fi/",
  "kulttuurisauna – k u l t t u u r i s a u n a", kulttuurisaunaUntil, ({text, verify, group}) => {
    // Mornings walk-in, evenings pre-booked: two entry programmes, no
    // blanket reservationOnly. 24/26.12, 1.1 and 6.1 are not listed in
    // the exceptional-hours block, so they stay unconfirmed.
    const exceptional = "Poikkeusaukioloajat / Exceptional open hours Pe 25.12. kiinni / Fri 25 December closed " +
      "Ke 30.12. kiinni / Wed 30 December closed To 31.12. kiinni / Thu 31 December closed";
    verify(text.includes(exceptional) &&
      text.includes("AAMUVUORO PE, LA & SU: klo 8–11:30 (viimeinen sisäänotto 10:30) Aamuvuorot ilman ajanvarausta.") &&
      text.includes("ILTAVUORO KE—SU: klo 16–20 (viimeinen sisäänotto 18:45) Saunominen ennakkovarauksella") &&
      text.includes("Saunavuoro on 90 min.") && text.includes("Aikuinen / Adults 17 €") &&
      text.includes("Kulttuurisauna on vuonna 2013 perustettu puu- ja pellettilämmitteinen yleinen sauna, auki ympäri vuoden.") &&
      text.includes("Kulttuurisauna is a public sauna established in 2013 with a wood-heated single-fired mass stove, open year-around.") &&
      (text.match(/ympäri vuoden/giu) ?? []).length === 1 &&
      (text.match(/year-around/giu) ?? []).length === 1 &&
      text.includes("Hiljaiset saunavuorot ovat perjantai-iltaisin.") &&
      !/kiinni|suljettu|poikkeus|peruttu|huolto|remontti|tauko|closed|maintenance/iu.test(text.replace(exceptional, "")));
    return {hours:[
        {...group(["","","","","8-11.30","8-11.30","8-11.30"],"Aamuvuoro (ilman ajanvarausta)","entry"),
          notes:["Viimeinen sisäänotto 10:30. Aamuvuorot ilman ajanvarausta.","Kauden päättymistä ei ole julkaistu — tarkista helmikuussa."]},
        {...group(["","","16-20","16-20","16-20","16-20","16-20"],"Iltavuoro (ennakkovaraus)","entry"),
          notes:["Viimeinen sisäänotto 18:45. Saunominen ennakkovarauksella; saunavuoro 90 min.",
                 "Perjantai-iltaisin hiljainen saunavuoro. Ei ryhmiä (yli 2 hlö = ryhmä).","Kauden päättymistä ei ole julkaistu — tarkista helmikuussa."]}],
      exceptions:[
        {kind:"entry",from:"2026-12-23",to:"2026-12-24",unconfirmed:true},
        {kind:"entry",from:"2026-12-25",to:"2026-12-25",intervals:[]},
        {kind:"entry",from:"2026-12-26",to:"2026-12-26",unconfirmed:true},
        {kind:"entry",from:"2026-12-30",to:"2026-12-31",intervals:[]},
        {kind:"entry",from:"2027-01-01",to:"2027-01-01",unconfirmed:true},
        {kind:"entry",from:"2027-01-06",to:"2027-01-06",unconfirmed:true}]};
  });

// Kuuma Aamusauna only (worker-c-1117-r7 conditional,
// worker-d-1117-r8): operator post 2026-11-11 (extraUrl, live
// 2026-12-12) "Kuuman Aamusaunat palvelevat pitkälle kevääseen
// 2027", Tue-Fri 6.00/7.30/9.00, brackets every February morning;
// February 2027 has no FI public holiday and no February
// exception is published. The post proves mornings only, so caps
// split: Aamusauna edition to 2027-02-28, Yleinen saunavuoro
// stays 2027-01-31 (no season/year-round statement for the main
// programme; in February it simply expires, never extended by
// the morning proof). Heading + shift/price sentence pinned and
// counted on the post, and any holiday/closure/maintenance/
// private-event/February wording on either page throws for
// review instead of publishing February on stale proof. The
// post's 15 € morning price is pinned as a change trap only;
// admission stays with the seed (19 € general shift). Extension
// stops at 28.2: "pitkälle kevääseen" does not publish the exact
// spring end or exceptions.
const kuumaUntil = "2027-02-28";
const kuuma = programme("fi-saunaravintola-kuuma-tampere", "https://www.saunaravintolakuuma.fi/saunat/",
  "Sauna Tampere - Saunaravintola Kuuma", kuumaUntil, ({text, extraText, verify, group}) => {
    // No Christmas/New Year/Epiphany programme on either page:
    // every finHolidayDay stays unconfirmed.
    verify(text.includes("Kuumassa on kolme yleistä sekasaunaa") &&
      text.includes("Saunojen aukioloajat Maanantai 11–22 Tiistai 11–22 Keskiviikko 11–23 Torstai 11–23 Perjantai 11–23 Lauantai 12–23 Sunnuntai 12–21") &&
      text.includes("Aamusaunat ovat päällä tiistaista perjantaihin kolmessa vuorossa: klo 6.00–7.30 klo 7.30–9.00 klo 9.00–10.30") &&
      text.includes("Saunavuoro 19 €") && text.includes("Saunavuoron pituus 1,5h") &&
      !/joulu|uudenvuod|uusi vuosi|loppiainen|suljettu|poikkeus|poikkeuksell|erikoisaukiolo|peruttu|kiinni|huolto|remontti|tauko|yksityistilaisuus|helmikuu|\b\d{1,2}\.2\.|closed|maintenance/iu.test(text), "sauna page");
    verify(extraText.includes("Kuuman Aamusaunat palvelevat pitkälle kevääseen 2027") &&
      (extraText.match(/pitkälle kevääseen 2027/giu) ?? []).length === 1 &&
      extraText.includes("Aamusaunat ti-pe klo 6.00, 7.30 ja 9.00. Aamusaunan hinta on 15 eur/hlö, aamupala saunojille klo 6.30-10.45 10 eur/hlö.") &&
      !/suljettu|poikkeus|poikkeuksell|erikoisaukiolo|peruttu|kiinni|huolto|remontti|tauko|yksityistilaisuus|helmikuu|\b\d{1,2}\.2\.|closed|maintenance/iu.test(extraText), "morning post");
    return {hours:[
        {...group(["","6-10.30","6-10.30","6-10.30","6-10.30","",""],"Aamusauna","entry"),
          notes:["Aamusaunat kolmessa 1,5 h vuorossa klo 6.00–10.30.","Kauden päättymistä ei ole julkaistu — tarkista helmikuussa."]},
        {...group(["11-22","11-22","11-23","11-23","11-23","12-23","12-21"],"Yleinen saunavuoro","entry"),
          validTo:"2027-01-31",
          notes:["Saunavuoron pituus 1,5 h. Lippu ravintolan kassalta.","Kauden päättymistä ei ole julkaistu — tarkista tammikuussa."]}],
      // Bound extended to kuumaUntil: February has no FI holiday
      // day, so no February exception row is emitted; a future
      // finHolidayDays addition inside the edition would surface
      // as unconfirmed, never weekly-normal.
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,kuumaUntil,"entry")};
  }, {extraUrl:"https://www.saunaravintolakuuma.fi/kuuman-aamusaunat-palvelevat-pitkalle-kevaaseen-2027/",
      extraTitle:"Kuuman Aamusaunat palvelevat pitkälle kevääseen 2027 - Saunaravintola Kuuma"});

const rajaportti = programme("fi-rajaportin-sauna-tampere", "https://www.rajaportinsauna.fi/",
  "Rajaportin sauna", "2027-01-31", ({text, extraText, verify, group}) => {
    // XHTML pages with no canonical (bareIdentity): identity is the exact
    // <title> on both pages plus the pinned blocks. Mixed sauna is dated
    // Thursdays only (17.12 and 31.12 in this edition), never weekly;
    // 23.12 normal per "Muuten ollaan avoinna normaalisti"; 6.1 unconfirmed.
    const yearEnd = "Rajaportin saunan vuodenvaihteen 2027 aukioloaikojen erikoispäivät: " +
      "Jouluaattona to 24.12.2026 sauna avoinna klo 12 - 18 Joulupäivänä pe 25.12.2026 sauna suljettu " +
      "Tapaninpäivänä la 26.12.2026 sauna avoinna klo 14 - 22 Uudenvuodenaattona to 31.12.2026 sauna avoinna klo 16 - 23 " +
      "Uudenvuodenpäivänä pe 1.1.2027 sauna avoinna klo 14 - 22 " +
      "Muuten ollaan avoinna normaalisti viikonpäivien aikataulujen mukaan ma, ke, pe ja la.";
    verify(text.includes("Rajaportin sauna ma, ke 16 - 22 pe, la 14 - 22") &&
      text.includes("Rajaportin kahvila ma, ke 15:30 - 23:00 pe, la 13:30 - 23:00") &&
      text.includes(yearEnd) &&
      text.includes("järjestetään seuraavina torstaipäivinä klo 16 - 23: 17.12.2026") &&
      text.includes("31.12.2026 siiderimaistelu") &&
      (text.match(/suljettu/gu) ?? []).length === 2 &&
      extraText.includes("Aukioloajat ma, ke 16 - 22 pe, la 14 - 22 Pääsymaksut ma, ke: 8 € pe, la: 12 € lapset (6-15 v.): 4 € alle 6-vuotiaat: ilmaiseksi") &&
      extraText.includes("Rajaportin hiljainen sauna järjestetään kunkin kuukauden viimeisenä keskiviikkona."));
    return {hours:[{...group(["16-22","","16-22","","14-22","14-22",""],"Yleinen saunavuoro","entry"),
        notes:["Sekasauna to 17.12.2026 ja 31.12.2026 klo 16–23, saunamaksu 8 €.",
               "Hiljainen sauna kuukauden viimeisenä keskiviikkona.",
               "Kauden päättymistä ei ole julkaistu — tarkista tammikuussa. Joulunajan poikkeukset tarkistetaan operaattorin etusivulta ennen joulua."]}],
      exceptions:exceptionListForKind(new Map([
        ["2026-12-17",day("16-23")],["2026-12-23",day("16-22")],["2026-12-24",day("12-18")],["2026-12-25",[]],
        ["2026-12-26",day("14-22")],["2026-12-31",day("16-23")],["2027-01-01",day("14-22")],
      ]),finHolidayDays,from,epiphany,"entry")};
  }, {bareIdentity:true, extraUrl:"https://www.rajaportinsauna.fi/sauna.html", extraTitle:"Rajaportin sauna - Sauna"});

// Kaupinoja only (worker-c-1117-r3): year-round proven (operator
// page + City of Tampere suomi.fi "auki ympäri vuoden", updated
// 30.6.2026), February has no FI public holiday and is outside the
// summer maintenance break, so this venue's edition runs to
// 2027-02-28 while sibling programmes keep their own caps. The
// second-Tuesday maintenance closures inside the edition are
// 12.1.2027 and 9.2.2027, both encoded closed below; the exact
// maintenance sentence is pinned and counted, so a changed rule
// (different Tuesday, extra closure wording) throws for review
// instead of publishing February with a stale closure date.
const kaupinojaUntil = "2027-02-28";
const kaupinoja = programme("fi-kaupinojan-sauna-tampere", "https://talviuimarit.fi/",
  "Tampereen Talviuimarit ry – Kaupinojan Sauna", kaupinojaUntil, ({text, extraText, verify, group}) => {
    // Week/prices live in the front-page header (before the post list,
    // which rolls); the dated holiday rows are the extra post, whose
    // front-page excerpt truncates the 6.1 row. Jurttasauna is a
    // separate product on the same page — pinned, never merged.
    const header = text.split("Tiedotteita")[0];
    verify(header.includes("KAUPINOJAN SAUNA Julkinen avantosauna Näsijärven rannalla.") &&
      header.includes("Kertamaksut Aikuiset 13€ Lapset 7-12v. 5€") &&
      header.includes("Aukioloajat Kaupinoja Ma-Pe klo 15:00 – 21:15 La-Su klo 12:00 – 21:15") &&
      header.includes("Jurttasauna Ma-Pe klo 17:00 – 21:00 La-Su klo 15:00 – 21:00") &&
      header.includes("Sisäänpääsy päättyy 20.30. Huom! Joka kuukauden toinen tiistai saunat suljettu huoltopäivän johdosta.") &&
      (header.match(/huoltopäiv/giu) ?? []).length === 1 &&
      (header.match(/suljettu/giu) ?? []).length === 1 &&
      !/ensimmäinen tiistai|kolmas tiistai|neljäs tiistai|viimeinen tiistai/iu.test(header) &&
      !/kiinni|poikkeus|peruttu/iu.test(header) &&
      text.includes("Arkipyhinä sauna on viikonlopun aukioloaikojen mukaan auki.") &&
      extraText.includes("Joulunajan aukiolot/ Holiday opening hours marras 27, 2026 Ajankohtaista, Tiedote " +
        "6.12. 12 – 21.15 24.12. 10 – 14 25.12. 14 – 18 26.12. 12 – 21.15 31.12. 15 – 21.15 1.1. 12 – 21.15 6.1. 12 – 21.15"));
    return {hours:[{...group(["15-21.15","15-21.15","15-21.15","15-21.15","15-21.15","12-21.15","12-21.15"],"Yleinen saunavuoro","entry"),
        notes:["Sisäänpääsy päättyy 20.30.",
               "Joka kuukauden toinen tiistai saunat suljettu huoltopäivän johdosta.",
               "Hiljainen sauna ke & su klo 19–21; klo 12 avautuessa klo 12–13.","Kauden päättymistä ei ole julkaistu — tarkista helmikuussa."]}],
      exceptions:exceptionListForKind(new Map([
        ["2026-12-24",day("10-14")],["2026-12-25",day("14-18")],["2026-12-26",day("12-21.15")],
        ["2026-12-31",day("15-21.15")],["2027-01-01",day("12-21.15")],["2027-01-06",day("12-21.15")],
        ["2027-01-12",[]],["2027-02-09",[]],
      ]),finHolidayDays,from,kaupinojaUntil,"entry")};
  }, {extraUrl:"https://talviuimarit.fi/2026/11/27/joulunajan-aukiolot-holiday-opening-hours/",
      extraTitle:"Joulunajan aukiolot/ Holiday opening hours – Tampereen Talviuimarit ry"});

const jurttasauna = programme("fi-saunatemppeli-tampere", "https://www.saunatemppeli.fi/",
  "SAUNATEMPPELI | Rauhallinen yleinen sauna Tampereella", "2027-01-31", ({text, verify, group}) => {
    // Distinct product at Kaupinoja (own operator Saunatemppeli, own
    // ticket), never merged into Kaupinoja hours. Operator page pins
    // the week, Wed morning sauna, second-Tuesday maintenance closure
    // and gentle-talking Mon-Wed (silent Thu-Sun). December holidays
    // are an Instagram image ("Joulukuun pyhät … Muuten ollaan auki
    // normaalisti!") with no extractable dates: every finHolidayDay
    // stays unconfirmed, Kaupinoja holiday rows are never copied.
    // Private turns (arkisin 15-17, la-su 12-15) are pinned as a trap
    // and never emitted. Second Tuesday falls on 12.1.2027 inside
    // this edition (to 2027-01-31) as a dated closure.
    verify(text.includes("MON-FRI 17-21 SAT-SUN 15-21") &&
      text.includes("MORNING SAUNA EVERY WEDNESDAY FROM 8 TO 10") &&
      text.includes("No reservation needed, tickets from the Kaupinoja ticket office") &&
      text.includes("Every second tuesday of the month, sauna closed for maintenance") &&
      text.includes("Gentle talking is allowed MON-WED") &&
      text.includes("KAUPINOJA, TAMPERE Kaupinpuistonkatu 1A, 33500 Tampere") &&
      text.includes("Aamusauna keskiviikkoisin 8-10") &&
      text.includes("10€ (mobile pay, korttimaksu, kymppikortti) Maksu Saunatemppelin lämmittäjälle, Kaupinojan sauna ei auki aamusaunan yhteydessä.") &&
      text.includes("Joulukuun pyhät 🌝 Muuten ollaan auki normaalisti!") &&
      text.includes("Yksityisvuorot arkisin 15-17 ja la-su 12-15."));
    return {hours:[
      {...group(["17-21","17-21","17-21","17-21","17-21","15-21","15-21"],"Yleinen saunavuoro","entry"),
        notes:["Hiljainen sauna to–su. Käynnit maksetaan Kaupinojan kassalle.",
               "Joka kuukauden toinen tiistai saunat suljettu huoltopäivän johdosta.",
               "Kauden päättymistä ei ole julkaistu — tarkista tammikuussa. Joulukuun pyhien poikkeukset ilmoitettu operaattorin sivulla kuvana; tarkista ennen joulua."]},
      {...group(["","","8-10","","","",""],"Aamusauna","entry"),
        notes:["Keskiviikkoaamun sauna klo 8–10, oma maksu."]}],
      exceptions:exceptionListForKind(new Map([["2027-01-12",[]]]),finHolidayDays,from,"2027-01-31","entry")};
  });

const loyly = programme("fi-loyly-helsinki", "https://www.loylyhelsinki.fi/info",
  "Aukioloajat ja yhteystiedot | Löyly Helsinki", epiphany, ({text, verify, group}) => {
    // Sauna block only; restaurant week/Christmas on the same page are
    // pinned as a trap and never merged. 23.12 and 6.1 unlisted stay
    // unconfirmed. No canonical on the page (bareIdentity).
    verify(text.includes("Aukioloajat Maanantai 11-23 Tiistai 11-23 Keskiviikko 10-23 Torstai 11-23 Perjantai 11-00 Lauantai 10-00 Sunnuntai 10-22") &&
      text.includes("Saunat +358 50 4768741 sauna@loylyhelsinki.fi Saunavarauksia koskevat viestit.") &&
      text.includes("Aukioloajat Maanantai 12-22 Tiistai 12-22 Keskiviikko 9-11 & 13-22 Torstai 12-22 Perjantai 13-23 Lauantai 9-11 & 13-23 Sunnuntai 11-21") &&
      text.includes("Poikkeukset Jouluaatto 24.12.2026 Sauna avoinna 12-18 Joulupäivä 25.12.2026 Sauna avoinna 12-22 Tapaninpäivä 26.12.2026 Sauna avoinna 9-11 & 13-23 Uudenvuodenaatto 31.12.2026 Sauna avoinna 12-22 Uudenvuodenpäivä 1.1.2027 Sauna avoinna 12-22") &&
      !/suljettu|kiinni|peruttu/iu.test(text));
    return {hours:[{...group(["12-22","12-22","9-11,13-22","12-22","13-23","9-11,13-23","11-21"],
        "Yleinen saunavuoro","entry"),
        notes:["Saunavuoro 2 h, 29 €; varaus suositeltu. Sekasauna, uima-asu pakollinen; meriuinti ympäri vuoden sään salliessa."]}],
      exceptions:exceptionListForKind(new Map([
        ["2026-12-24",day("12-18")],["2026-12-25",day("12-22")],
        ["2026-12-26",day("9-11,13-23")],["2026-12-31",day("12-22")],
        ["2027-01-01",day("12-22")],
      ]),finHolidayDays,from,epiphany,"entry")};
  }, {bareIdentity:true});
const baseEatHeat = programme("fi-base-eat-heat-kuusamo",
  "https://www.baseeatheat.fi/sauna-x-heat", "SAUNA | Base Eat & Heat",
  epiphany, ({text, verify, group}) => {
    // No Christmas/New Year/Epiphany programme: every finHolidayDay
    // stays unconfirmed; holiday/closure wording fails closed.
    verify(text.includes("Sauna on avoinna päivittäin klo 12–22") &&
      text.includes("Kahden tunnin yleinen saunavuoro: 25€") &&
      text.includes("Saunavuoro tulee maksaa varauksen yhteydessä.") &&
      text.includes("Klo 18 alkaen saunavuoro on vain täysi-ikäisille (K-18). Tämä tarkoittaa, että viimeinen saunavuoro lasten kanssa on varattava klo 16.") &&
      text.includes("Muina aikoina yli 6-vuotiaat ovat tervetulleita saunomaan huoltajan seurassa.") &&
      !/joulu|uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu.test(text));
    return {hours:[{...group(["12-22","12-22","12-22","12-22","12-22","12-22","12-22"],
        "Yleinen saunavuoro","entry"),
        notes:["Kahden tunnin saunavuoro 25 €, maksetaan varauksen yhteydessä; peruutus maksutta 2 h ennen.",
               "Klo 18 alkaen vain täysi-ikäisille (K-18); yli 6-vuotiaat huoltajan seurassa muina aikoina."]}],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,epiphany,"entry")};
  });
const rantamakasiini = programme("fi-merimaskun-rantamakasiini-naantali",
  "https://www.rantamakasiini.fi/",
  "Merimaskun Rantamakasiini | Ravintola | vierassvenesatama | Merimasku | Naantali",
  epiphany, ({text, verify, group}) => {
    // Cold-swim season from 7.11.2026, no end date published. Christmas
    // unlisted: finHolidayDays unconfirmed. Marina sauna (17-20, harbour
    // fee) and the summer restaurant are traps, pinned not merged.
    const news = text.split("Ravintola Ravintola")[0];
    verify(news.includes("KYLMÄUINTI ALKAA MARRASKUUSSA 7.11.2026!") &&
      news.includes("Avoinna 7.11.2026 lähtien: Tiistaisin klo 18.00 - 21.00 Lauaintaisin klo 12.00 - 20.00") &&
      news.includes("KAUSI 2026-2027 HINNAT 1 kerta 10 € 5 kertaa 45 € 10 kertaa 80 €") &&
      !/joulu|uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu.test(news) &&
      text.includes("Satamamaksu 35,00 €/vene. Maksu sisältää veden ja sähkön sekä veneilijöiden saunan klo 17 - 20") &&
      text.includes("Aukioloajat Kylmäuintia 7.11.2026 lähtien Tiistaisin klo 18.00 - 21.00 Lauantaisin klo 12.00 - 20.00"));
    return {hours:[{...group(["","18-21","","","","12-20",""],"Kylmäuinti ja sauna","entry"),
        notes:["Kylmäuintikausi 2026–2027 alkoi 7.11.2026. Kertalippu 10 €, 5 kertaa 45 €, 10 kertaa 80 €."]}],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,epiphany,"entry")};
  });

const allas = programme("fi-allas-pool", "https://www.allaspool.fi/info/",
  "Info - Allas Pool", epiphany, ({text, verify, group}) => {
    // Venue hours; ticket sales -60, swim/sauna end -20. Christmas,
    // New Year and Epiphany all published; only 23.12 unlisted stays
    // unconfirmed. Restaurant hours are not pool hours.
    verify(text.includes("Avoinna Ma-pe 6.30–21.00 La-su 8.00–21.00") &&
      text.includes("Poikkeusaukioloajat Joulu 24.–26.12. To 24.12. I Jouluaatto 7.00–17.30 Pe 25.12. I Joulupäivä 9.00–21.00 La 26.12. I Tapaninpäivä 8.00–21.00") &&
      text.includes("Uusivuosi 31.12.–1.1. To 31.12. I Uudenvuodenaatto 6.30–21.00 Pe 1.1. I Uudenvuodenpäivä 8.00–21.00") &&
      text.includes("Loppiainen 6.1. Ke 6.1. I Loppiainen 8.00–21.00") &&
      text.includes("lipunmyynti päättyy 1 h ennen sulkemista ja uinti- ja sauna-aika 20 minuuttia ennen sulkemista") &&
      !/suljettu|peruttu/iu.test(text));
    const week = ["6.30-21","6.30-21","6.30-21","6.30-21","6.30-21","8-21","8-21"];
    const dated = [["2026-12-24","7-17.30"],["2026-12-25","9-21"],
      ["2026-12-26","8-21"],["2026-12-31","6.30-21"],
      ["2027-01-01","8-21"],["2027-01-06","8-21"]];
    const hours = [group(week,"Lipunmyynti","entry",-60),
      {...group(week,"Yleisöuinti ja sauna","swim",-20),
       notes:["Avoinna ympäri vuoden. Lipunmyynti päättyy tuntia ja uinti- ja sauna-aika 20 minuuttia ennen sulkemista."]}];
    return {hours,exceptions:["swim","entry"].flatMap(kind =>
      exceptionListForKind(new Map(dated.map(([d,r]) =>
        [d,day(r).map(s=>({start:s.start,end:s.end+(kind==="entry"?-60:-20)}))])),
        finHolidayDays,from,epiphany,kind))};
  });
const forumSauna = programme("fi-forum-sauna-turku", "https://forumsauna.fi/",
  "Forum Sauna | Rentouttavan ihanat sauna- ja hemmotteluhoidot Turussa",
  epiphany, ({text, verify, group}) => {
    // Public session Fri 15-18 only; everything else is booking-only.
    // Christmas unpublished: finHolidayDays unconfirmed.
    verify(text.includes("YLEINEN SAUNA ON AVOINNA PERJANTAISIN KLO 15.00-18.00. MUUT SAUNAVUOROT SEKÄ HOIDOT AJANVARAUKSELLA.") &&
      !/joulu|uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu.test(text));
    return {hours:[{...group(["","","","","15-18","",""],"Yleinen saunavuoro","entry"),
        notes:["Yleinen saunavuoro perjantaisin klo 15–18, 20 €. Muut saunavuorot ja hoidot ajanvarauksella."]}],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,epiphany,"entry")};
  });

const eura = programme("fi-euran-uimahalli",
  "https://www.euranurheilutalo.fi/uimahalli/aukiolo", "Uimahalli",
  january, ({text, verify, group, source}) => {
    // Public swim ma-pe + la; morning swim ma/ke/pe is card-only with
    // the desk closed, encoded separately. Desk closes -30.
    verify(text.includes("MA-PE 11.30-20.00") &&
      text.includes("LA: 11.00-16.00") && text.includes("SU: SULJETTU") &&
      text.includes("Lippukassa suljetaan puoli tuntia ennen uintiajan päättymistä.") &&
      text.includes("Aamu-uinnit MA, KE, PE klo 6.00-8.00 Huom! Aamu-uintiin tulee ostaa kortti etukäteen. Lippukassa ei ole avoinna aamuisin.") &&
      (text.includes("Poikkeuspäivät Uimahallin poikkeavat kiinniolot: 24.-26.12.2026, 1.1.2027, 6.1.2027") ||
        dateIn(source) >= "2026-12-30" &&
          /Poikkeuspäivät Uimahallin poikkeavat kiinniolot: 1\.1\.2027, 6\.1\.2027(?=\s+\u200d?\s*UIMAHALLI|$)/u.test(text)) &&
      !/peruttu|poikkeus(?!päivät)/iu.test(text));
    const week = ["11.30-20","11.30-20","11.30-20","11.30-20","11.30-20","11-16",""];
    const morning = ["6-8","","6-8","","6-8","",""];
    const hours = [
      {...group(week,"Yleisöuinti","swim"),
       notes:["Lippukassa suljetaan puoli tuntia ennen uintiajan päättymistä."]},
      group(week,"Lipunmyynti","entry",-30),
      {...group(morning,"Aamu-uinti (kortilla)","swim"),
       notes:["Aamu-uintiin kortti ostettava etukäteen; lippukassa ei ole avoinna aamuisin."]},
      group(morning,"Aamu-uinti (kortilla)","entry"),
    ];
    // Two programmes per kind (public + morning swim) share the same
    // dated closures; emit each exception once per kind, not per
    // programme, so refresh output matches the deduped seed exactly.
    const start = dateIn(source) >= "2026-12-30" ? "2026-12-30" : from;
    for (const h of hours) {
      h.validFrom = start;
      if (start === from) h.validTo = epiphany;
    }
    return {hours,exceptions:[...new Set(hours.map(({kind}) => kind))].flatMap(kind =>
      exceptionListForKind(new Map([
        ["2026-12-24",[]],["2026-12-25",[]],["2026-12-26",[]],
        ["2027-01-01",[]],["2027-01-06",[]],
      ]),finHolidayDays,start,epiphany,kind))};
  }, {bareIdentity:true});

// Paimio Maauimalan sauna city open sessions (worker-c r103, raw
// verified 2026-12-12); Mon/Wed evenings org shifts, Fri/Sat rental.
const paimioSauna = programme("fi-maauimalan-sauna-paimio",
  "https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/",
  "Maauimalan sauna - Paimio", "2027-01-06", ({text, verify, group}) => {
    verify(text.includes("Kaupungin avoimet saunavuorot Maanantai klo 14.00-16.00 Tiistai klo 16.00-21.30 Keskiviikko klo 9.00-13.00 Torstai klo 16.00-21.30 Sunnuntai klo 9.00-13.00 ja klo 16.00-21.30") &&
      text.includes("ke 23. 12. kaupungin avoin saunavuoro klo 9.00-13.00, ei järjestöjen vuoroja") &&
      text.includes("to 24.- la 26.12. sauna suljettu jouluna") &&
      text.includes("to 31.12.- la 2.1. sauna suljettu vuoden vaihteessa") &&
      text.includes("su 3.1. avoinna normaalisti, kaupungin avoin saunavuoro") &&
      text.includes("ma 4.1. alkaen auki vuorojen 2027 mukaisesti") &&
      text.includes("ke 6.1. avoinna normaalisti loppiaisena") &&
      text.includes("Perjantaisin ja lauantaisin sauna-, pukuhuone- ja takkahuonetiloja voi varata"));
    return {hours:[{...group(["14-16","16-21.30","9-13","16-21.30","","","9-13,16-21.30"],
        "Kaupungin avoin saunavuoro","entry"),
        notes:["Kertamaksu aikuinen 3 €, eläkeläiset/opiskelijat/työttömät 1,50 €, alle 15-vuotiaat 0 €. Pe–la vain vuokraus."]}],
      exceptions:exceptionListForKind(new Map([
        ["2026-12-23",day("9-13")],["2026-12-24",[]],["2026-12-25",[]],
        ["2026-12-26",[]],["2026-12-31",[]],["2027-01-01",[]],["2027-01-02",[]],
        ["2027-01-06",day("9-13")],
      ]),finHolidayDays,from,"2027-01-06","entry")
        // 4-5.1.2027 shifts unpublished (2027 vuorot): unconfirmed, not
        // the 2026 week; 6.1. confirmed normal Wednesday 9-13.
        .concat(["2027-01-04","2027-01-05"].map(from=>({from,to:from,kind:"entry",unconfirmed:true})))
        .sort((a,b)=>a.from.localeCompare(b.from))};
  });

// Pappilanniemi (Hattula) Wed/Sun sauna, raw-verified 2026-12-12; no
// season dates or holiday programme, edition caps 2027-02-28.
const pappilanniemi = programme("fi-pappilanniemen-avantouintipaikka-hattula",
  "https://hattula.fi/palvelut/vapaa-aika/liikunta/talviliikunta/talviuinti/",
  "Talviuinti, Pappilanniemen avantouintipaikka - Hattula.fi", "2027-02-28",
  ({text, verify, group}) => {
    verify(text.includes("Sauna ja pukuhuoneet ovat avoinna uimareita varten keskiviikkoisin kello 17.00-21.00 ja sunnuntaisin kello 16.00-21.00, sekä satunnaisesti erikseen ilmoitettuina ajankohtina.") &&
      text.includes("Tilojen käyttö edellyttää kausimaksun (80 €) maksamista. Kausimaksu on henkilökohtainen. Saunalle on lisäksi myynnissä kertalippuja 5 € hintaan.") &&
      text.includes("Ilman sisätilojen käyttöä uimaan voi mennä milloin tahansa.") &&
      text.includes("Saunaa ei vuokrata yksityiskäyttöön.") &&
      !/joulu|poikkeus|suljettu|kiinni|peruttu|loppiainen|uudenvuod/iu.test(text));
    return {hours:[{...group(["","","17-21","","","","16-21"],"Yleinen saunavuoro","entry"),
        notes:["Kauden päättymistä ei ole julkaistu — tarkista helmikuussa.",
               "Lisäksi satunnaisia saunavuoroja erikseen ilmoitettuina ajankohtina (talviuintipaikan Facebook)."]}],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,epiphany,"entry")};
  }, {seedUrls:["https://www.suomi.fi/palvelut/palvelupiste/pappilanniemen-avantouintipaikka-hattulan-kunta/da4a60b6-6351-4de7-853b-a19af3a3eea8"]});
// Lauteet winter week + summer Fri-Sun, raw-verified 2026-12-12; price
// pinned, holidays unconfirmed, Monday suljettu is the anchor itself.
const lauteet = programme("fi-avantosauna-lauteet-siilinjarvi",
  "https://lauteetsauna.fi/ohjeet-saunomaan-tulijalle/",
  "Ohjeet saunomaan tulijalle - Avantosauna Lauteet - Yleinen sauna Siilinjärvi",
  "2027-08-31", ({text, verify, group}) => {
    verify(text.includes("Sauna on auki ja lämpimänä ti-pe klo 16-22, viikonloppuisin klo 13-22. Maanantaisin sauna on suljettu huoltoa ja yksityistilaisuuksia varten.") &&
      text.includes("Kesä-, heinä- ja elokuussa saunan yleisövuorot ovat pe-su klo 16-22. Kesällä saunaan pääsee kertamaksulla, jäsenyys ei ole voimassa kesällä.") &&
      text.includes("Kausijäsenyys on voimassa talviuintikauden ajan (syyskuu–toukokuu). Kertalippuja voi ostaa ympäri vuoden. Kertalipun hinta on 10,90€.") &&
      text.includes("Aukioloaikojen ulkopuolella saunaa voi varata yksityiskäyttöön 100€/h. Kysy vapaita yksityisvuoroja info@lauteetsauna.fi") &&
      !/joulu|uudenvuod|loppiainen|poikkeus|peruttu|kiinni/iu.test(text));
    return {hours:[
      {...group(["","16-22","16-22","16-22","16-22","13-22","13-22"],"Yleinen saunavuoro","entry"),
        validTo:"2027-05-31",
        notes:["Talviuintikausi syyskuu–toukokuu; maanantaisin suljettu huoltoa ja yksityistilaisuuksia varten."]},
      {...group(["","","","","16-22","16-22","16-22"],"Yleinen saunavuoro (kesä)","entry"),
        validFrom:"2027-06-01",validTo:"2027-08-31",
        notes:["Kesä–elokuussa vain kertamaksu, kausijäsenyys ei voimassa."]}],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,epiphany,"entry")};
  }, {seedUrls:["https://lauteetsauna.fi/"],
      previousNotes:[["Ti–pe klo 16–22, la–su klo 13–22 talviuintikaudella 1.9.–31.5. Muina aikoina yksityisvaraus. Joulunajan poikkeuksia ei ole julkaistu — tarkista 20.–22.12."]]});

// Veteraanimaja (Iitti) winter/summer sauna, raw-verified 2026-12-12;
// price pairs unlabelled on page, price-pin 9,08 only.
const veteraanimaja = programme("fi-veteraanimajan-sauna-iitti",
  "https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/",
  "Avantouinti ja yleiset saunat | Iitin kunta", "2027-09-30", ({text, verify, group}) => {
    verify(text.includes("Veteraanimajan saunojen yleisövuorot ovat talviaikana (1.10.–31.5.) maanantaisin, keskiviikkoisin, torstaisin ja lauantaisin. Saunat lämpenevät klo 16–20.") &&
      text.includes("Kesäaikana (1.6.–30.9.) sauna lämpenee keskiviikkoisin klo 17–21.") &&
      text.includes("Veteraanimajalla saunomiseen yleisinä aukioloaikoina tarvitaan joko kertalippu tai avainkortti.") &&
      text.includes("Saunoja Veteraanimajalla on kaksi: isompi ja pienempi") &&
      text.includes("9,08") &&
      !/joulu|poikkeus|suljettu|kiinni|peruttu|loppiainen|uudenvuod/iu.test(text));
    return {hours:[
      {...group(["16-20","","16-20","16-20","","16-20",""],"Yleinen saunavuoro","entry"),
        validTo:"2027-05-31",notes:["Talviaika 1.10.–31.5.; kertalippu tai avainkortti Iitti-pisteestä."]},
      {...group(["","","17-21","","","",""],"Yleinen saunavuoro (kesä)","entry"),
        validFrom:"2027-06-01",validTo:"2027-09-30",notes:["Kesäaika 1.6.–30.9."]}],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,epiphany,"entry")};
  }, {seedUrls:["https://www.suomi.fi/palvelut/palvelupiste/veteraanimaja-iitin-kunta/43440522-f9e4-4a9d-b8c7-dc0c6350d2b3"]});
// Kontiolahti (Blogger, raw-verified 2026-12-12): both pages declare
// an http canonical while fetched over https (httpCanonical; the
// fi-public-filters route already pins the same http canonical).
// Dec-Apr Tue/Thu 17-20 Sat 15-20, May Tue/Thu/Sat 17-20; summer
// Tue-only months are not enumerated on the page, so the summer
// sentence is pinned as a trap and no summer programme is emitted —
// edition expiry 2027-05-31 forces the summer review. Hinnasto
// extra page price-pins the seed admission (6/1/2 EUR, list
// 1.9.2026-31.8.2027); a price change throws for review. No holiday
// programme published: finHolidayDays stay unconfirmed. The one
// "joulu" in the text is inside the season anchor, count-pinned.
const kontiolahti = programme("fi-kontiolahden-avantouimarit",
  "https://kontiolahdenavantouimarit.blogspot.com/p/yleista.html",
  "Kontiolahden Avantouimarit: Yleistä", "2027-05-31",
  ({text, extraText, verify, group}) => {
    verify(text.includes("Sauna on avoinna:") &&
      text.includes("loka-marras ja toukokuussa sauna lämmin tiistaisin, torstaisin ja lauantaisin klo 17-20 ja joulu-huhtikuussa tiistaisin ja torstaisin klo 17-20 sekä lauantaisin klo 15-20") &&
      text.includes("Kesällä sauna lämmin tiistaisin klo 17.00-20.00.") &&
      text.includes("Saunaa voi vuokrata yksityiskäyttöön, yleisten vuorojen ulkopuolella.") &&
      (text.match(/joulu/giu) ?? []).length === 1 &&
      !/poikkeus|suljettu|kiinni|peruttu|loppiainen|uudenvuod|huolto/iu.test(text));
    verify(extraText.includes("HINNASTO 1.9.2026– 31.8.2027") &&
      extraText.includes("Yleisien vuorojen aikana vierailijan saunamaksu on 6 €.") &&
      extraText.includes("Lapsi 5 – 15 v aikuisen seurassa 1 €.") &&
      extraText.includes("Suihku yleisillä vuoroilla 2 €/ henkilö, myös jäsenet.") &&
      !/joulu|poikkeus|suljettu|kiinni|peruttu|loppiainen|uudenvuod|huolto/iu.test(extraText), "hinnasto");
    return {hours:[
      {...group(["","17-20","","17-20","","15-20",""],"Yleinen saunavuoro","entry"),
        validTo:"2027-04-30",
        notes:["Joulu–huhtikuussa ti ja to klo 17–20, la klo 15–20. Joulunajan poikkeuksia ei ole julkaistu — tarkista 20.–22.12."]},
      {...group(["","17-20","","17-20","","17-20",""],"Yleinen saunavuoro","entry"),
        validFrom:"2027-05-01",validTo:"2027-05-31",
        notes:["Toukokuussa ti, to ja la klo 17–20. Kesällä yleisövuoro tiistaisin klo 17–20; kesäkuukausia ei ole eritelty — tarkista huhtikuussa."]}],
      exceptions:exceptionListForKind(new Map(),finHolidayDays,from,epiphany,"entry")};
  }, {httpCanonical:true,
      extraUrl:"https://kontiolahdenavantouimarit.blogspot.com/p/hinnasto.html",
      extraTitle:"Kontiolahden Avantouimarit: Hinnasto",
      seedUrls:["https://visitkontiolahti.fi/wp-content/uploads/2026/04/Kontiolahti-matkailuesite-sahkoinen-1.pdf#page=4"],
      previousNotes:[["Sauna lämmin joulu–huhtikuussa ti ja to klo 17–20, la klo 15–20 (Visit Kontiolahti -esite); tarkkaa kauden päättymispäivää ei ole julkaistu — tarkista tammikuussa."]]});
// Kyrön maauimala (Pöytyä) volunteer winter swim, municipal page
// raw-verified 2026-12-12; no price/season end, sauna use on the
// public shift unpublished, 25.12 + 1.1 (programme days) unconfirmed.
const kyro = programme("fi-kyron-maauimala",
  "https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/",
  "Talviuintipaikat | Pöytyän kunta", "2027-02-28", ({text, verify, group}) => {
    verify(text.includes("Vapaaehtoisten ylläpitämä Kyrön maauimala Tiistaisin ja perjantaisin klo 17.30-21.00 Ollilantie 12, 21800 Kyrö Kyrön Seudun Kyläyhdistys") &&
      text.includes("kylmän veden aikaan") &&
      !/joulu|uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu.test(text));
    return {hours:[{...group(["","17.30-21","","","17.30-21","",""],
        "Yleinen talviuintivuoro","entry"),
        notes:["Vapaaehtoisten ylläpitämä talviuintivuoro ti ja pe klo 17.30–21 kylmän veden aikaan (Pöytyän kunta). Vuoron hintaa ei ole julkaistu.",
               "Kauden päättymistä ei ole julkaistu — tarkista helmikuussa. Saunan käytöstä yleisellä vuorolla ei ole julkaistua tietoa."]}],
      exceptions:["2026-12-25","2027-01-01"].map(from=>({from,to:from,kind:"entry",unconfirmed:true}))};
  }, {seedUrls:["https://kyronseudunkylayhdistys.yhdistysavain.fi/maauimala/"]});
// Rukatonttu (Kuusamo) daily public sauna, raw-verified
// 2026-12-12 on the homepage and dually on /sauna/ (extraUrl:
// "Yleinen saunavuoro kaikille joka päivä klo 17-21:00, 18€/hlö").
// Christmas unpublished: 24-26.12, 1.1, 6.1 unconfirmed,
// 23 + 31.12 normal weekdays.
const rukatonttu = programme("fi-rukatonttu-kuusamo",
  "https://rukatonttu.fi/",
  "Hotelli-ravintola Rukatonttu – Hotelli-ravintola, saunat+avanto sekä AuroraHut-igluveneet Talvijärven rannalla. Lämpimästi tervetuloa!",
  epiphany, ({text, extraText, verify, group}) => {
    verify(extraText.includes("Yleinen saunavuoro kaikille joka päivä klo 17-21:00, 18€/hlö. Oma pyyhe mukaan!"), "sauna page");
    verify(text.includes("Yleinen sauna vuoro kaikille joka päivä 17-21:00, 18€. Oma pyyhe mukaan!") &&
      text.includes("Ravintola Joka päivä klo 17-21") &&
      !/joulu|uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu
        .test(text.replace("Joulupukki Uskotko joulupukkiin vasta kun näet?","")));
    return {hours:[{...group(["17-21","17-21","17-21","17-21","17-21","17-21","17-21"],
        "Yleinen saunavuoro","entry"),
        notes:["Yleinen saunavuoro joka päivä klo 17–21, 18 €. Oma pyyhe mukaan.",
               "Joulun/uudenvuoden poikkeuksia ei ole julkaistu — tarkista ennen 24.12."]}],
      exceptions:["2026-12-24","2026-12-25","2026-12-26","2027-01-01","2027-01-06"]
        .map(from=>({from,to:from,kind:"entry",unconfirmed:true}))};
  }, {seedUrls:["https://rukatonttu.fi/sauna/"],
      extraUrl:"https://rukatonttu.fi/sauna/",
      extraTitle:"Sauna – Hotelli-ravintola Rukatonttu"});
// Kylpylänrannan sauna (Heinola) Wed women / Thu-Sun mixed,
// raw-verified 2026-12-12; "JOULUN SAUNAT" via saunat.fi proves
// Christmas sessions exist but no dates, so 24-26.12, 1.1, 6.1
// stay unconfirmed; 23 + 31.12 normal. Private prices conflict on
// the page (120/140 vs 99) and are deliberately not pinned.
const heinola = programme("fi-kylpylanrannan-sauna-heinola",
  "https://www.rantakylpyla.fi/sauna",
  "Kylpylänrannan sauna | Heinola", epiphany, ({text, verify, group}) => {
    verify(text.includes("Palvelemme Marraskuusta alkaen: Ke naisten sauna klo 18-21 To, Pe,La, Su sekasauna klo 18-21 Lipunmyynti 19:30 saakka") &&
      text.includes("Aikuiset 12 €") &&
      text.includes("JOULUN SAUNAT www.saunat.fi") &&
      !/uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu.test(text) &&
      (text.match(/joulu/giu) ?? []).length === 1);
    return {hours:[{...group(["","","18-21","18-21","18-21","18-21","18-21"],
        "Yleinen saunavuoro","entry"),
        notes:["Ke naisten sauna, to–su sekasauna klo 18–21. Lipunmyynti ja sisäänpääsy vain klo 19.30 saakka.",
               "Joulun saunavuorot myynnissä saunat.fi:ssä; tarkkoja joulunajan päiviä ei ole julkaistu operaattorin sivulla."]}],
      exceptions:["2026-12-24","2026-12-25","2026-12-26","2027-01-01","2027-01-06"]
        .map(from=>({from,to:from,kind:"entry",unconfirmed:true}))};
  }, {seedUrls:["https://www.rantakylpyla.fi/"]});
// Niihaman sauna (Tampere) public Tue-Thu shift, raw-verified
// 2026-12-12; no season end or Christmas programme published, so
// validity caps in February and the programme-day holidays 24.12
// and 6.1 stay unconfirmed (23 + 31.12 are normal weekdays).
const niihama = programme("fi-niihaman-sauna-tampere",
  "https://www.niihamanulkoilumaja.fi/sauna/",
  "Sauna Niihaman Ulkoilumajalla | Yksityinen saunavuoro ja yleinen saunavuoro Tampereella",
  "2027-02-28", ({text, verify, group}) => {
    verify(text.includes("Sauna on avoinna yleiseen käyttöön tiistaisin, keskiviikkoisin ja torstaisin klo 16–19.") &&
      text.includes("Yleisen saunavuoron hinta on 8 € / saunoja") &&
      text.includes("Ei ennakkovarausta") &&
      !/joulu|uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu.test(text));
    return {hours:[{...group(["","16-19","16-19","16-19","","",""],
        "Yleinen saunavuoro","entry"),
        notes:["Yleinen sekasauna (uimapuku) ti–to klo 16–19, 8 €/saunoja, ei ennakkovarausta.",
               "Kauden päättymistä tai joulunajan poikkeuksia ei ole julkaistu — tarkista ennen 24.12. ja helmikuussa."]}],
      exceptions:["2026-12-24","2027-01-06"]
        .map(from=>({from,to:from,kind:"entry",unconfirmed:true}))};
  });
// Radalla Resort rantasauna (Iitti) Friday public shift,
// raw-verified 2026-12-12; bathing is in the floating sauna,
// rantasauna holds changing rooms/showers. The rantasauna page
// declares a root-relative canonical (relativeCanonical) and
// generic "perjantaisin", but /info/aukioloajat/ (extraUrl, no
// canonical: extraBareIdentity) enumerates the open Fridays and
// the list ends 18.12.2026, so validity caps there; the exact
// dated list is anchored fail-closed if it rolls forward.
// 26.12 brunch morning sauna is note-only (no public interval,
// details unpublished). 25.12 + 1.1 unconfirmed, never normal.
const radalla = programme("fi-rantasauna-iitti",
  "https://radallaresort.fi/saunat/rantasauna/",
  "Rantasauna | Radalla Resort", "2026-12-18", ({text, extraText, verify, group}) => {
    verify(text.includes("Yleiset saunavuorot lautta-, ja rantasaunoilla perjantaisin klo 16-21.") &&
      text.includes("Saunominen lauttasaunassa, avanto lauttasaunalla, pukuhuoneet, suihkut ja WC:t rantasaunalla") &&
      text.includes("Saunaliput Aikuinen / 10€ 6-12v / 5€") &&
      !/joulu|uudenvuod|loppiai|suljettu|poikkeus|peruttu|kiinni/iu.test(text));
    verify(extraText.includes("Tulevat avoimet vuorot Kaikki avoimet vuorot klo 16–21. Perjantaisin11.9. ja 18.9. 2.10., 9.10., 23.10. ja 30.10. 6.11., 13.11., 20.11. ja 27.11. 18.12. Keskiviikkoisin14.10. ja 21.10.") &&
      extraText.includes("La 26.12.Tapaninpäivän brunssi ja aamusaunat"), "dated list");
    return {hours:[{...group(["","","","","16-21","",""],
        "Yleinen saunavuoro","entry"),
        notes:["Yleinen saunavuoro vain ilmoitettuina perjantaina klo 16–21; aukioloajat-sivun lista päättyy 18.12.2026 — seuraavia vuoroja ei ole julkaistu. Saunominen lauttasaunassa, pukuhuoneet ja suihkut rantasaunalla.",
               "26.12. Tapaninpäivän brunssi ja aamusaunat brunssin yhteydessä; tarkemmat tiedot julkaistaan myöhemmin — yleisövuoroa ei ole vahvistettu. 25.12. ja 1.1. vahvistamatta."]}],
      exceptions:["2026-12-25","2027-01-01"]
        .map(from=>({from,to:from,kind:"entry",unconfirmed:true}))};
  }, {relativeCanonical:true,
      extraUrl:"https://radallaresort.fi/info/aukioloajat/",
      extraTitle:"Aukioloajat ja aikataulut 2026 | Radalla Resort",
      extraBareIdentity:true,
      previousNotes:[["Yleinen saunavuoro perjantaisin klo 16–21; saunominen lauttasaunassa, pukuhuoneet ja suihkut rantasaunalla.",
                      "Joulun/uudenvuoden poikkeuksia ei ole julkaistu — 25.12. ja 1.1. vahvistamatta."]]});
// Katismaan Saaren sauna (Säkylä) clock programme + Christmas,
// raw-verified 2026-12-12 on /aukioloajat/: Mon closed, Tue-Thu
// 16-21, Fri 16-21:30, Sat morning sauna 8-12 + 14-21:30, Sun
// 14-21. 24.12 7-12, 25.12 closed, 26.12 14-22, 27-30.12 normal;
// New Year update pending, so 31.12, 1.1, 6.1 unconfirmed.
// No season end published: cap February. Sekasauna wording on
// aukioloajat conflicts with women/men sides on /sauna/ (seed
// note surfaces both; neither picked).
const katismaa = programme("fi-katismaan-saaren-sauna-sakyla",
  "https://katismaansaari.fi/aukioloajat/",
  "Aukioloajat - Katismaan Saari", "2027-02-28", ({text, verify, group}) => {
    verify(text.includes("Sauna: Ma Suljettu Ti 16-21 Ke 16-21 To 16-21 Pe 16-21:30 La AAMUSAUNA 8-12 // 14-21:30 Su 14-21 Ti – su kaksi sekasaunaa kuumana.") &&
      text.includes("24.12. Aattosauna & puuro klo 7-12 (ilta suljettu) 25.12. Suljettu 26.12. 14-22 (huom. ei aamiaista) 27.12.-30.12. Auki normaaliin tapaan Uudenvuoden aukioloajat päivittyy myöhemmin."));
    return {hours:[{...group(["","16-21","16-21","16-21","16-21.30","8-12,14-21.30","14-21"],
        "Yleinen saunavuoro","entry"),
        notes:["Ma suljettu, ti–to klo 16–21, pe klo 16–21.30, la aamusauna klo 8–12 ja klo 14–21.30, su klo 14–21.",
               "Kauden päättymistä ei ole julkaistu — tarkista helmikuussa. Uudenvuoden aukioloajat päivittyy myöhemmin: 31.12., 1.1. ja 6.1. vahvistamatta."]}],
      exceptions:[
        {from:"2026-12-24",to:"2026-12-24",kind:"entry",intervals:[{start:420,end:720}]},
        {from:"2026-12-25",to:"2026-12-25",kind:"entry",intervals:[]},
        {from:"2026-12-26",to:"2026-12-26",kind:"entry",intervals:[{start:840,end:1320}]},
        ...["2026-12-31","2027-01-01","2027-01-06"]
          .map(from=>({from,to:from,kind:"entry",unconfirmed:true}))]};
  }, {seedUrls:["https://katismaansaari.fi/sauna/"]});
// Lenkkisauna (Asikkala) gender programmes, raw-verified
// 2026-12-12: men Tue+Thu 16-21, women Wed 17-21, Sep-Apr with
// May-Aug break; exact season dates and the sauna fee (residents/
// summer residents free per Suomi.fi, others unpublished) are not
// published, so validity caps at April's end and no price is
// seeded. The hall's year-end exceptions PDF (linked from the
// page, anchored below) closes the hall at 15:00 on 24.12 and
// 31.12, before the men's shift, and keeps 6.1 normal; sauna
// shifts on 23/24/31.12 and 6.1 still stay unconfirmed.
const lenkkisauna = programme("fi-lenkkisauna-asikkala",
  "https://asikkala.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat2/",
  "Liikuntapaikat - Asikkala", "2027-04-30", ({text, verify, group}) => {
    verify(text.includes("Lenkkisauna liikuntahallin alakerrassa lämpenee syys-huhtikuussa seuraavasti: Miehet: Tiistai ja torstai klo 16-21. Naiset: Keskiviikko 17-21. (Sauna kesätauolla toukokuu-elokuu)") &&
      text.includes("Liikuntahallin poikkeavat aukioloajat, loppuvuosi 2026") &&
      !/joulu|uudenvuod|loppiai|suljettu|peruttu|kiinni/iu.test(text));
    const holiday = "Joulun ja vuodenvaihteen saunavuoroja ei ole vahvistettu: liikuntahalli on 24.12. ja 31.12. avoinna vain klo 8–15 (poikkeavat aukioloajat, loppuvuosi 2026), 6.1. normaalisti — tarkista kunnalta.";
    return {hours:[
      {...group(["","16-21","","16-21","","",""],"Miesten lenkkisauna","entry"),
        notes:["Miehet ti ja to klo 16–21, naiset ke klo 17–21. Sauna lämpenee syys–huhtikuussa, kesätauko touko–elokuu; tarkkoja kauden päivämääriä ei ole julkaistu.", holiday]},
      {...group(["","","17-21","","","",""],"Naisten lenkkisauna","entry"),
        notes:["Naiset ke klo 17–21, miehet ti ja to klo 16–21. Sauna lämpenee syys–huhtikuussa, kesätauko touko–elokuu; tarkkoja kauden päivämääriä ei ole julkaistu.", holiday]}],
      exceptions:["2026-12-23","2026-12-24","2026-12-31","2027-01-06"]
        .map(from=>({from,to:from,kind:"entry",unconfirmed:true}))};
  });
export const publicAdditions = [ikaalinen,kihnio,loviisa,turku,rateva,saari,yrjo,lainesauna,olosauna,kotiharju,kulttuurisauna,kuuma,rajaportti,kaupinoja,jurttasauna,loyly,baseEatHeat,rantamakasiini,allas,forumSauna,eura,paimioSauna,pappilanniemi,lauteet,veteraanimaja,kontiolahti,kyro,rukatonttu,heinola,niihama,radalla,katismaa,lenkkisauna];
