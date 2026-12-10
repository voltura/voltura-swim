import { load } from "cheerio";

export const porvooId = "fi-porvoon-uimahalli";
export const porvooUrl = "https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/porvoon-uimahalli/";
export const porvooExceptionsUrl = porvooUrl + "uimahallin-poikkeavat-aukioloajat/";
const from = "2026-12-10";
const to = "2027-01-31";
const local = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = text => text.replace(/\s+/gu, " ").trim();
const equals = (actual, expected) => JSON.stringify(actual) === JSON.stringify(expected);
const regular = [
  ["ma–pe klo 6.15–21", 375, 1260],
  ["la–su klo 10.30–18", 630, 1080],
];
const holidayRows = [
  ["2026-12-23", "Ke 23.12. auki klo 6.15-21", "ke 23.12. auki klo 6.15-21", 375, 1260],
  ["2026-12-24", "To 24.12. suljettu", "to 24.12. suljettu"],
  ["2026-12-25", "Pe 25.12. suljettu", "pe 25.12. suljettu"],
  ["2026-12-26", "La 26.12. auki klo 10.30-18", "la 26.12. klo 10.30-18", 630, 1080],
  ["2026-12-31", "To 31.12. auki klo 6.15-16", "to 31.12. klo 6.15-16", 375, 960],
  ["2027-01-01", "Pe 1.1.2027. suljettu", "pe 1.1. suljettu"],
  ["2027-01-04", "Ma 4.1.2027 suljettu", "ma 4.1. suljettu (henkilökunnan koulutus)"],
  ["2027-01-06", "Ke 6.1.2027 auki klo 10.30-18", "ke 6.1. auki klo 10.30-18 (Loppiainen)", 630, 1080],
];
const gateRule = "Kassa suljetaan tuntia ennen hallin sulkemista.";
const useRule = "Vierailuaika uimahallissa on 2 tuntia. Uintiaika päättyy 20 minuuttia ennen hallin sulkemista. " + gateRule;
const block = ($, selector, stop, title) => {
  const elements = $(selector).toArray();
  const matches = elements.flatMap((node, index) => $(node).is(stop) && normalize($(node).text()) === title ? [index] : []);
  if (matches.length !== 1) throw new Error("Missing unique Porvoo section: " + title);
  const start = matches[0] + 1;
  const end = elements.findIndex((node, index) => index >= start && $(node).is(stop));
  return elements.slice(start, end === -1 ? undefined : end);
};

export function parsePorvooPool(html, source, id, exceptionsHtml) {
  const instant = new Date(source.checkedAt);
  const date = Number.isFinite(instant.getTime()) ? local.format(instant) : "";
  if (id !== porvooId || source.url !== porvooUrl || date < from || date > to) {
    throw new Error("Porvoo winter edition needs review");
  }

  const $ = load(html);
  const byTag = (nodes, select) => nodes.filter(node => $(node).is(select)).map(node => normalize($(node).text()));
  const normal = block($, "main h2, main h3, main li, main p", "h2,h3", "Normaalit aukioloajat:");
  const header = $("main h2").filter((_, node) => normalize($(node).text()) === "Joulu- ja tammikuun poikkeavat aukioloajat");
  const holidays = header.next("div");
  if (normalize($("main h1").text()) !== "Uimahalli" ||
      !equals(byTag(normal, "li"), regular.map(([row]) => row)) ||
      byTag(normal, "p").filter(p => p === useRule).length !== 1 ||
      header.length !== 1 || holidays.find("p").filter((_, node) => normalize($(node).text()) === gateRule).length !== 1 ||
      !equals(byTag(holidays.find("li").toArray(), "li"), holidayRows.map(([, row]) => row))) {
    throw new Error("Porvoo pool scope, water-out/cashier rule, or opening hours need review");
  }

  const other = load(exceptionsHtml ?? "");
  if (normalize(other("main h1").text()) !== "Uimahallin poikkeavat aukioloajat") {
    throw new Error("Unexpected Porvoo exceptional dates source");
  }
  for (const [year, month] of [["2026", "Joulukuu"], ["2027", "Tammikuu"]]) {
    const yearBlock = block(other, "main h2, main h3, main li", "h2", year);
    const heading = yearBlock.findIndex(node => other(node).is("h3") && normalize(other(node).text()) === month);
    const next = yearBlock.findIndex((node, i) => i > heading && other(node).is("h3"));
    const rows = yearBlock.slice(heading + 1, next < 0 ? undefined : next)
      .filter(node => other(node).is("li")).map(node => normalize(other(node).text()));
    if (heading < 0 || !equals(rows, holidayRows.filter(([day]) => day.startsWith(year)).map(([, , row]) => row))) {
      throw new Error("Porvoo year-specific holiday dates changed");
    }
  }

  const swim = (start, close) => [{ start, end: close - 20 }];
  const hours = [
    { label: "Yleisuinti", kind: "swim", validFrom: from, validTo: to, source,
      week: Array.from({ length: 7 }, (_, index) => swim(...regular[index < 5 ? 0 : 1].slice(1))),
      notes: ["Uimahallivierailu kestää enintään 2 tuntia. Altaista poistutaan 20 minuuttia ennen hallin sulkemista."] },
    // The operator publishes cashier hours, not the last possible physical
    // entry for prepaid card/QR access. A positive entry row is rendered as
    // 'Last entry' by the planner. Keep physical arrival unconfirmed instead.
    { label: "Sisäänpääsyn viimeistä aikaa ei ole vahvistettu", kind: "entry", validFrom: from, validTo: to,
      week: Array(7).fill(null), source,
      notes: ["Uimahallin kassa sulkeutuu arkisin klo 20.00 ja viikonloppuisin klo 17.00. Joulukuun 31. päivänä kassa sulkeutuu klo 15.00, tapaninpäivänä ja loppiaisena klo 17.00. Kassa-aika ei vahvista viimeistä pääsyä etukäteen ladatulla lipulla."] },
  ];
  const exceptions = holidayRows.flatMap(([day, , , start, close]) => start === undefined ?
    ["swim", "entry"].map(kind => ({ from: day, to: day, kind, intervals: [] })) :
    [{ from: day, to: day, kind: "swim", intervals: swim(start, close) }]);
  return { hours, exceptions };
}

export const porvooPool = { id: porvooId, url: porvooUrl, extraUrl: porvooExceptionsUrl, parse: parsePorvooPool };
