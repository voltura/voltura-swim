import { load } from "cheerio";

const jyvaskyla = "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/";
const kajaani = "https://kajaani.fi/kulttuuri-ja-liikunta/vesiliikuntakeskus-kaukavesi/aukioloajat/";
const datesFrom = "2026-12-11";
const datesTo = "2027-01-06";
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = value => value.replace(/[–—−]/gu, "-").replace(/\s+/gu, " ").trim().toLowerCase();
const shared = [
  ["2026-12-23", [360, 870], "Ke 23.12. joulun aatonaatto 6.00-14.30 AaltoAlvari ja Wellamo. Kassapalvelut suljetaan klo 13.00."],
  ["2026-12-24", [], "To 24.12. jouluaatto, AaltoAlvari ja Wellamo suljettu."],
  ["2026-12-25", [], "Pe 25.12. joulupäivä, AaltoAlvari ja Wellamo suljettu."],
  ["2026-12-26", [], "La 26.12. Tapaninpäivä (toinen joulupäivä), AaltoAlvari ja Wellamo suljettu."],
  ["2026-12-31", [360, 870], "To 31.12. uudenvuodenaatto klo 6.00-14.30, AaltoAlvari ja Wellamo. Kassapalvelut suljetaan klo 13.00."],
  ["2027-01-01", [], "Pe 1.1.2027 uudenvuodenpäivä, AaltoAlvari ja Wellamo suljettu."],
];
const epiphany = "Ke 6.1.2027 loppiainen AaltoAlvari klo 10-18.30 ja Wellamo suljettu. Kassapalvelut suljetaan klo 17.00.";
const cities = [
  { id: "fi-vesiliikuntakeskus-aaltoalvari", url: jyvaskyla + "aaltoalvari", identity: "Vesiliikuntakeskus AaltoAlvari", gate: 90,
    regular: ["maanantai klo 6-21", "tiistai klo 6-21", "keskiviikko klo 6-21, kuntosali aukeaa keskiviikkoisin klo 9", "torstai klo 6-21", "perjantai klo 6-21", "lauantai klo 10-18.30", "sunnuntai klo 10-18.30"],
    rules: ["Sisäänpääsy loppuu ja kassapalvelut suljetaan 1 tunti 30 minuuttia ennen sulkemisaikaa. Allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa ja pesuhuoneista on poistuttava 15 minuuttia ennen sulkeutumista. Uinti- ja kuntosaliaika pukeutumisineen kolme tuntia."],
    dates: [...shared, ["2026-12-18", [], "Pe 18.12. uimahallit AaltoAlvari ja Wellamo suljettu, henkilökunnan koulutuspäivä."], ["2027-01-06", [600,1110], epiphany]],
    temporary: "50 metrin allas puolitettuna ti 20.10. - pe 18.12.2026.",
    notes: ["Yleisuintiajat koskevat uimahallia, eivät yksittäisen altaan tai radan saatavuutta."],
  },
  { id: "fi-vaajakosken-uimahalli-wellamo", url: jyvaskyla + "wellamo", identity: "Uimahalli Wellamo", gate: 90,
    regular: ["maanantai klo 10-21", "tiistai klo 6-21", "keskiviikko klo 6-21", "torstai klo 6-21", "perjantai klo 6-21", "lauantai klo 10-18", "sunnuntai klo 10-18"],
    rules: ["Sisäänpääsy loppuu ja kassa- ja kahviopalvelut suljetaan 1 tunti 30 minuuttia ennen sulkemista, allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa ja pesuhuoneista on poistuttava 15 min ennen sulkeutumista."],
    dates: [...shared, ["2026-12-18", [], "Pe 18.12. uimahallit Wellamo ja AaltoAlvari suljettu, henkilökunnan koulutuspäivä."], ["2027-01-06", [], epiphany]],
    notes: ["Yleisuintiajat koskevat uimahallia, eivät yksittäisen altaan tai radan saatavuutta."],
  },
  { id: "fi-vesiliikuntakeskus-kaukavesi", url: kajaani, identity: "Kaukaveden aukioloajat", gate: 60,
    regular: ["maanantai, keskiviikko 6.00-20.30", "tiistai, torstai, perjantai 8.00-20.30", "lauantai, sunnuntai 10.00-19.00"],
    order: [0,1,0,1,1,2,2],
    rules: ["Uinti- ja kuntosaliaika päättyy 30 minuuttia ennen sulkemisaikaa. Info/lipunmyynti sulkeutuu 60 minuuttia ennen sulkemisaikaa."],
    guards: ["Syksyn aukioloajat 10.8.2026 eteenpäin"],
    dates: [
      ["2026-12-23", [360,960], "Keskiviikko 23.12. klo 6-16"], ["2026-12-24", [], "Torstai 24.12. SULJETTU"],
      ["2026-12-25", [], "Perjantai 25.12. SULJETTU"], ["2026-12-26", [600,1140], "Lauantai 26.12. ja sunnuntai 27.12. klo 10-19"],
      ["2026-12-27", [600,1140], "Lauantai 26.12. ja sunnuntai 27.12. klo 10-19"], ["2026-12-31", [480,960], "Torstai 31.12. klo 8-16"],
      ["2027-01-01", [600,1080], "Perjantai 1.1. klo 10-18"], ["2027-01-06", [360,1230], "Keskiviikko 6.1. klo 6-20.30"],
    ],
    notes: ["Yleisuintiajat eivät vahvista 50 metrin ratojen tai hyppytornin käytettävyyttä. Katso niiden erilliset ajat uimahallin sivulta."],
  },
];

const parseTime = time => {
  const [hours, minutes = "0"] = time.split(".");
  return Number(hours) * 60 + Number(minutes);
};

// Kajaani's 50 m configuration starts on 12 January. The published pool
// inventory lists separate 25 m basins. Describe the temporary lane setup
// without asserting a permanent 50 m pool or extending Sunday swim time.
function januaryLaneNotes(blocks) {
  const title = normalize("50m aukioloajat (12.1.2027. eteenpäin)");
  const index = blocks.findIndex(block => block.head && block.text === title);
  const lines = ["Maanantai klo 6.00-7.30", "Tiistai klo 8.00–20.00", "Keskiviikko klo 6.00-7.30",
    "Sunnuntai klo 14.00-19.00", "Hyppytorni",
    "Hyppytorni avoinna kaikkina muina aikoina, paitsi kun 50 metrin radat ovat avoinna. Näinä aikoina ei pääse hyppimään.",
    "Poikkeavista ajoista ilmoitamme netissä sekä somekanavillamme.", "Kuntosalin aukioloajat"];
  if (index < 0 || blocks.filter(block => block.text === title).length !== 1 ||
      !lines.every((line, i) => blocks[index + i + 1]?.text === normalize(line))) return;
  return ["50 metrin radat 12.1.2027 alkaen ma ja ke klo 6–7.30, ti klo 8–20 ja su klo 14–19. Sunnuntaina uintiaika päättyy klo 18.30.",
    "Hyppytorni on suljettu 50 metrin ratojen ollessa käytössä."];
}

export const jyvaskylaKajaaniPools = cities.map(row => ({ id: row.id, url: row.url, parse(html, source, id) {
  const day = localDate.format(new Date(source.checkedAt));
  const kajaani = row.id === "fi-vesiliikuntakeskus-kaukavesi";
  const $ = load(html);
  const canonical = $('head link[rel="canonical"]');
  const winter = kajaani && day >= "2026-12-30" && canonical.length === 1 && canonical.attr("href") === row.url;
  const last = winter ? "2027-01-31" : datesTo;
  if (id !== row.id || source.url !== row.url || day < datesFrom || day > last ||
      (kajaani && day >= "2026-12-30" && canonical.length && !winter)) {
    throw new Error("Finnish city review expired or source mismatched");
  }
  $("main [hidden], main [aria-hidden=true], main template, main [style*='display:none'], main [style*='display: none']").remove();
  const main = $("main");
  const blocks = main.find("h2,h3,h4,p,li").toArray()
    .filter(el => !$(el).find("h2,h3,h4,p,li").length)
    .map(el => ({ head: /^h[234]$/u.test(el.name), text: normalize($(el).text()) }));
  const title = normalize($("h1").first().text());
  const region = heading => {
    const matches = blocks.flatMap((part, i) => part.head && part.text.replace(/:$/u, "") === normalize(heading) ? [i] : []);
    if (matches.length !== 1) throw new Error("Reviewed Finnish city schedule changed: missing or duplicate section");
    const start = matches[0];
    const end = blocks.findIndex((part,i) => i > start && part.head);
    return blocks.slice(start + 1, end === -1 ? undefined : end).map(part => part.text);
  };
  const regular = region(kajaani ? "Kaukaveden aukioloajat" : "Aukioloajat");
  const heading = kajaani ? "Poikkeavat aukioloajat" : "Ajankohtaista";
  const noHoliday = winter && day > datesTo && !blocks.some(b => b.head && b.text.startsWith(normalize(heading)));
  const holiday = noHoliday ? [] : region(heading);
  const first = !winter ? datesFrom : day > datesTo ? "2027-01-07" : day > "2027-01-01" ? "2027-01-02" : "2026-12-28";
  const relevant = row.dates.filter(([date]) => date >= first);
  const regularRows = regular.filter(part => /^(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\b/u.test(part));
  const reviewedRows = row.regular.map(normalize);
  const dates = new Set(row.dates.map(([, , proof]) => normalize(proof)));
  const rule = /\b(?:sisäänpääsy lopp|lipunmyynti sul|kassapalvelut sul|kassa- ja kahviopalvelut sul|allastiloista on poistuttava|uinti- ja kuntosaliaika päättyy)/u;
  const holidaySignal = /(?:suljettu|kiinni|kassa|lipunmyynt|sisäänpääsy|aukiolo|yleisuinti)/u;
  const anyDate = /(?<!\d)([0-3]?\d)\.([01]?\d)\.(?!\d{1,2}(?:\D|$))/gu;
  const hasDate = text => [...text.matchAll(anyDate)].some(match => Number(match[1]) >= 1 && Number(match[1]) <= 31 && Number(match[2]) >= 1 && Number(match[2]) <= 12);
  const knownOldKajaani = new Set(["lauantai 5.12. suljettu (uintikisat)", "sunnuntai 6.12. suljettu"]);
  const scopedEvent = /(?:vesijump|vesipallon|wibit)/u;
  const ambiguousHoliday = holiday.some(part => !dates.has(part) && !(kajaani && knownOldKajaani.has(part))
    && (rule.test(part) || /(?:kassa|lipunmyynti|sisäänpääsy)/u.test(part) || (hasDate(part) && (kajaani || holidaySignal.test(part) || !scopedEvent.test(part)))));
  // Don't re-stamp old rows when the operator adds competing dates or cutoffs.
  if (main.length !== 1 || !(title === normalize(row.identity) || (kajaani && title === "aukioloajat")) ||
    regularRows.length !== reviewedRows.length || regularRows.some((part,i) => part !== reviewedRows[i]) ||
    !(row.guards ?? []).every(guard => regular.includes(normalize(guard))) ||
    regular.filter(part => rule.test(part)).length !== row.rules.length ||
    !row.rules.every(proof => regular.includes(normalize(proof))) ||
    !relevant.every(([, , proof]) => holiday.filter(part => part === normalize(proof)).length === 1) || ambiguousHoliday ||
    (winter && regular.some(part => /suljettu|poikkeus|poikkeavat|kilpailu|kiinni/u.test(part)))) {
    throw new Error("Reviewed Finnish city schedule changed");
  }
  const matching = signal => blocks.some(part => part.text === normalize(signal));
  const parsed = row.regular.map(line => normalize(line).match(/(\d{1,2}(?:\.\d{2})?)-(\d{1,2}(?:\.\d{2})?)/u).slice(1).map(parseTime));
  const groups = [{ kind: "swim", label: "Yleisuinti", offset: 30 },
    { kind: "entry", label: "Sisäänpääsy", offset: row.gate }];
  const slots = (times, offset) => times.length ? [{ start: times[0], end: times[1] - offset }] : [];
  const week = (row.order ?? [0,1,2,3,4,5,6]).map(i => parsed[i]);
  const notes = [...(winter && januaryLaneNotes(blocks) || row.notes), ...(row.temporary && day <= "2026-12-18" && matching(row.temporary)
    ? ["50 metrin allas on puolitettu 18.12.2026 asti."] : [])];
  return {
    hours: groups.map(({ kind, label, offset }) => ({ label, kind, ...(kind === "swim" && { facilityOnly: true }),
      source, notes: kind === "swim" ? notes : [], validFrom: first, validTo: last, week: week.map(times => slots(times, offset)) })),
    exceptions: relevant.sort(([a],[b]) => a.localeCompare(b)).flatMap(([date, times]) => groups.map(({kind,label,offset}) =>
      ({ from: date, to: date, kind, label, intervals: slots(times, offset) }))),
  };
} }));
