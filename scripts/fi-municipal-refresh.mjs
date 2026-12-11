import { load } from "cheerio";
import { isDeepStrictEqual } from "node:util";
import { assertEdition, dateIn, normalized, parseInterval } from "./finnish-pool-hours-shared.mjs";

const closed = (from, to = from) => ({ from, to, intervals: [] });
const cap = from => ({ from, to: from, cap: 1050 }); // 18:00 closing, leave the pool 30 min earlier.
const span = "(\\d{1,2}(?:\\.\\d{2})?-\\d{1,2}(?:\\.\\d{2})?)";
const normalizedText = text => normalized(text).replace(/\s*[-–−]\s*/gu, "-");
const competing = /sulje|kiinni|poikke|sulkeutu|avoinna|uinti peruttu|peruut|huoltotauko|käyttökatko|klo\s*\d|\d{1,2}\.\d{2}-\d/iu;

function beforeClose(range, offset) {
  const { start, end } = parseInterval(range);
  if (start >= end - offset) throw Error("No public interval after municipal exit rule");
  return [{ start, end: end - offset }];
}

function timetable({ id, url, title, pattern, holidays, read, until }) {
  return {
    id, url, through: until,
    matches: (facility, section) => facility.sections.length === 1 && section.id === id && section.sources.hours.url === url,
    parse(html, source, facilityId) {
      assertEdition(source, until);
      const $ = load(html);
      const canonical = $('link[rel="canonical"]');
      // Haapajärvi's canonical metadata uses http even on its HTTPS response.
      if (facilityId !== id || source.url !== url || normalized($("title").text()) !== title ||
          canonical.length !== 1 || canonical.attr("href")?.replace(/^http:/u, "https:") !== url)
        throw Error("Wrong municipal swimming hall");
      $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]").remove();
      const main = $("main");
      // Ignore a small decorative social icon, but require review for image-only notices.
      const notice = main.find("img").toArray().some(img => {
        const { alt, width, height } = img.attribs;
        return !(/^Facebook[- ]logo$/iu.test(alt) && +width > 0 && +width <= 96 && +height > 0 && +height <= 96);
      });
      if (main.length !== 1 || notice)
        throw Error("Municipal timetable layout or image needs review");
      main.find("br,p,td,th,div,h1,h2,h3,h4,li").each((_, node) => { $(node).before(" ").after(" "); });
      let text = normalizedText(main.text());
      const match = pattern.exec(text);
      if (!match) throw Error("Municipal timetable or exit rule changed");
      text = text.replace(pattern, "");
      if (holidays) {
        if (!holidays.test(text)) throw Error("Municipal holiday notice changed");
        text = text.replace(holidays, "");
      }
      if (competing.test(text)) throw Error("Competing municipal notice");
      return read(source, ...match.slice(1));
    },
    // A competing future exception can come from an independently reviewed bulletin.
    ownsPrevious(section, result, now) {
      const date = dateIn({ checkedAt: now });
      return !section.closure && Date.parse(section.sources.hours.checkedAt) <= +new Date(now) &&
        section.hours.every(group => group.source?.url === url) &&
        section.exceptions.every(entry => entry.to < date || result.exceptions.some(next => isDeepStrictEqual(entry, next)));
    },
  };
}

const alajarvi = timetable({
  id: "fi-alajarven-uimahalli", url: "https://alajarvi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
  title: "Uimahalli - Alajärven kaupunki", until: "2027-05-06",
  pattern: new RegExp(
    `Aukioloajat \\(huomioi poikkeukset\\) Ma-Ke ${span} To ${span} Pe ${span} La-Su ${span} ` +
    String.raw`Lipunmyynti, kahvio ja allasosasto suljetaan puoli tuntia ennen sulkemisaikaa\.`, "iu"),
  holidays: new RegExp(
    String.raw`Uimahalli on suljettu: KE-LA 23\.-26\.12 JOULU \(ti 22\.12\. avoinna normaalisti\) ` +
    String.raw`PE 1\.1\.2027 UUSI VUOSI \(to 31\.12\.2026 avoinna normaalisti\) ` +
    String.raw`KE 6\.1\.2027 LOPPIAINEN \(ti 5\.1\. suljemme 18\.00\) ` +
    String.raw`PE-MA 26\.-29\.3\. PÄÄSIÄINEN \(to 25\.3\. suljemme 18\.00\) ` +
    String.raw`LA 1\.5\. VAPPU \(pe 30\.4\. suljemme 18\.00\) TO 6\.5 HELATORSTAI \(ke 5\.5\. suljemme 18\.00\) ` +
    String.raw`Arki-tai juhlapyhää edeltävänä päivänä uimahalli suljetaan klo 18\.00 ellei toisin mainita\. Uimahalli suljettu sunnuntaisin 1\.4\.-30\.9\.`, "iu"),
  read(source, weekdays, thu, fri, weekend) {
    const week = [weekdays, weekdays, weekdays, thu, fri, weekend, weekend].map(value => beforeClose(value, 30));
    const regular = { kind: "swim", label: "Uinti", week, source, notes: [] };
    return {
      hours: [
        { ...regular, validFrom: "2026-10-01", validTo: "2027-03-31" },
        { ...regular, week: [...week.slice(0, 6), []], validFrom: "2027-04-01", validTo: "2027-09-30" },
      ],
      exceptions: [
        closed("2026-12-23", "2026-12-26"), closed("2027-01-01"), closed("2027-01-06"),
        closed("2027-03-26", "2027-03-29"), closed("2027-05-01"), closed("2027-05-06"),
        ...["2027-01-05", "2027-03-25", "2027-04-30", "2027-05-05"].map(cap),
      ],
    };
  },
});

const haapajarvi = timetable({
  id: "fi-haapajarven-uimahalli", url: "https://haapajarvi.fi/aukioloajat",
  title: "Aukioloajat | Haapajärven kaupunki", until: "2027-01-12",
  pattern: new RegExp(
    `Ma: Suljettu Ti-pe: ${span} \\+ aamu-uinti tiistaisin klo 6-8\\.30 \\(allas-aika 6-8\\) La: ${span} Su: Suljettu ` +
    String.raw`Uimahalli on suljettuna viikon 52, to 31\.12\., pe 1\.1\. ja ke 6\.1\. Muuten voimassa normaalit aukioloajat\. ` +
    String.raw`Aamu-uinnit ovat tauolla viikot 22\.12\., 29\.12\. ja 5\.1\., ja jatkuvat jälleen ti 12\.1\. ` +
    String.raw`Allasaika päättyy puolta tuntia ennen uimahallin sulkeutumista\. Lipunmyynti päättyy tuntia ennen uimahallin sulkeutumista\. ` +
    String.raw`Aamu-uinnin aikana ei lipunmyyntiä\. Aamu-uinti toimii ainoastaan henkilökohtaisilla sarjalippurannekkeilla\.`, "iu"),
  read(source, weekdays, sat) {
    // The Tuesday morning slot is restricted to personal multi-visit wristbands.
    const week = offset => [null, weekdays, weekdays, weekdays, weekdays, sat, null]
      .map(value => value ? beforeClose(value, offset) : []);
    return {
      hours: [
        { kind: "swim", label: "Uinti", week: week(30), source, notes: [] },
        { kind: "entry", label: "Lipunmyynti", week: week(60), source, notes: [], entryBeforeSwim: true },
      ],
      exceptions: [closed("2026-12-21", "2026-12-27"), closed("2026-12-31"), closed("2027-01-01"), closed("2027-01-06")],
    };
  },
});

export const municipalRefreshPools = [alajarvi, haapajarvi];
