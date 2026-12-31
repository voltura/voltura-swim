import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const id = "no-gaustadbadet";
const page = "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/gaustadbadet-svoemmehall/";
const from = "2026-12-11";
const legacyThrough = "2027-01-03";
const through = "2027-01-31";
const currentFrom = "2026-12-31";
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = value => value.replace(/\s+/gu, " ").trim();

const entry = [[], [], [], [[900, 1110]], [[900, 1110]], [[660, 930]], [[660, 930]]];
const closed = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];

export const gaustadPool = {
  id, through, url: candidate => candidate === id ? page : undefined,
  parse(html, source, candidate) {
    const checkedAt = new Date(source?.checkedAt ?? "");
    const day = Number.isFinite(checkedAt.getTime()) ? localDay.format(checkedAt) : "";
    if (source?.url !== page || candidate !== id || day < from || day > through) {
      throw new Error("Gaustadbadet timetable outside reviewed edition");
    }

    const $ = load(html);
    const current = day >= currentFrom;
    if (current) {
      let proof;
      try { proof = reviewedArticleFingerprint(html, page); }
      catch { throw Error("Gaustadbadet current timetable edition identity changed"); }
      if (proof.title !== "Fredrikstad kommune - Gaustadbadet svømmehall" || proof.canonical !== page ||
          proof.digest !== "9cabfecdf63588f55d4b62fa90e54734edadd69469677d5d99f91d38bb745956" ||
          $("[role=alert],body aside").not("main aside").length) throw Error("Gaustadbadet current timetable edition changed");
    }
    $("main [hidden], main [aria-hidden=true], main template, main script, main style").remove();
    const main = $("main");
    const rows = main.find("p").map((_, element) => clean($(element).text())).get();
    const tickets = rows.filter(row => row.startsWith("ÅPNINGSTIDER BILLETTLUKA/INNGANG:"));
    const holiday = rows.filter(row => row.startsWith("AVVIKENDE ÅPNINGSTIDER"));
    const unexpected = main.find("p, li, h2, h3, aside, [role=alert]").toArray().some(node =>
      /^\s*(?:midlertidig stengt|stengt inntil videre|endres fra|viktig driftsmelding)\b/iu.test(clean($(node).text())));
    if (main.length !== 1 || main.find("h1").length !== 1 || clean(main.find("h1").text()) !== "Gaustadbadet svømmehall" ||
        $('link[rel="canonical"]').attr("href") !== page || unexpected ||
        !rows.some(row => row.endsWith(current ? "Oppdatert: 25. desember 2026 kl. 10:42" : "Oppdatert: 08. desember 2026 kl. 13:00")) ||
        tickets.length !== 1 || !/^ÅPNINGSTIDER BILLETTLUKA\/INNGANG: TOR\/FRE: 15:00-18:30 LØR\/SØN: 11:00-15:30 MAN\/TIR\/ONS: STENGT Badstuene og bassenget stenger 30 minutter etter inngangen\. Garderobene stenger 60 minutter etter inngangen\.$/u.test(tickets[0]) ||
        holiday.length !== 1 || !/^AVVIKENDE ÅPNINGSTIDER - JUL OG NYTTÅR: Gaustadbadet holder stengt de følgende dagene: 24\.12\. \/ 25\.12\. \/ 26\.12\. \(jul\) 31\.12\. \/ 01\.01\. \(nyttår\) Vi holder åpent med vanlige åpningstider ellers\.$/u.test(holiday[0]) ||
        !rows.some(row => /^NB! Bassenget og badstuene stenger 30 minutter etter billettluka, garderobene stenger 60 minutter etter billettluka\.$/u.test(row))) {
      throw new Error("Gaustadbadet municipal timetable changed; re-review");
    }

    const makeGroup = (kind, label, extension, attributes = {}) => ({
      kind, label, source, notes: [], validFrom: from, validTo: current ? through : legacyThrough,
      week: entry.map(periods => periods.map(([start, end]) => ({ start, end: end + extension }))),
      ...attributes,
    });
    const swim = makeGroup("swim", "Publikumsbading", 30, {
      facilityOnly: true,
      notes: ["Bassenget og badstuene stenger 30 minutter etter billettluka. Garderobene stenger 60 minutter etter billettluka."],
    });
    const admission = makeGroup("entry", "Billettluke og inngang", 0);
    return {
      hours: [swim, admission],
      exceptions: closed.flatMap(date => [swim, admission].map(({ kind, label }) => ({ kind, label, from: date, to: date, intervals: [] }))),
    };
  },
};
