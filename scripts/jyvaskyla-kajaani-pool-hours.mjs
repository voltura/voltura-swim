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
    rules: ["Sisäänpääsy loppuu ja kassapalvelut suljetaan 1 tunti 30 minuuttia ennen sulkemisaikaa. Allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa"],
    dates: [...shared, ["2026-12-18", [], "Pe 18.12. uimahallit AaltoAlvari ja Wellamo suljettu, henkilökunnan koulutuspäivä."], ["2027-01-06", [600,1110], epiphany]],
    temporary: "50 metrin allas puolitettuna ti 20.10. - pe 18.12.2026.",
    notes: ["Yleisuintiajat koskevat uimahallia, eivät yksittäisen altaan tai radan saatavuutta."],
  },
  { id: "fi-vaajakosken-uimahalli-wellamo", url: jyvaskyla + "wellamo", identity: "Uimahalli Wellamo", gate: 90,
    regular: ["maanantai klo 10-21", "tiistai klo 6-21", "keskiviikko klo 6-21", "torstai klo 6-21", "perjantai klo 6-21", "lauantai klo 10-18", "sunnuntai klo 10-18"],
    rules: ["Sisäänpääsy loppuu ja kassa- ja kahviopalvelut suljetaan 1 tunti 30 minuuttia ennen sulkemista, allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa"],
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

export const jyvaskylaKajaaniPools = cities.map(row => ({ id: row.id, url: row.url, parse(html, source, id) {
  const day = localDate.format(new Date(source.checkedAt));
  if (id !== row.id || source.url !== row.url || day < datesFrom || day > datesTo) throw new Error("Finnish city review expired or source mismatched");
  const $ = load(html);
  $("main [hidden], main [aria-hidden=true], main template, main [style*='display:none'], main [style*='display: none']").remove();
  const main = $("main");
  const parts = main.find("h2,h3,p,li").toArray().map(el => normalize($(el).text()));
  const matching = signal => parts.some(part => part.includes(normalize(signal)));
  const title = normalize($("h1").first().text());
  if (main.length !== 1 || !(title === normalize(row.identity) || parts.includes(normalize(row.identity))) ||
    ![...row.regular, ...row.rules, ...(row.guards ?? []), ...row.dates.map(([, , proof]) => proof)].every(matching)) {
    throw new Error("Reviewed Finnish city schedule changed");
  }
  const parsed = row.regular.map(line => normalize(line).match(/(\d{1,2}(?:\.\d{2})?)-(\d{1,2}(?:\.\d{2})?)/u).slice(1).map(parseTime));
  const groups = [{ kind: "swim", label: "Yleisuinti", offset: 30 },
    { kind: "entry", label: "Sisäänpääsy", offset: row.gate }];
  const slots = (times, offset) => times.length ? [{ start: times[0], end: times[1] - offset }] : [];
  const week = (row.order ?? [0,1,2,3,4,5,6]).map(i => parsed[i]);
  const notes = [...row.notes, ...(row.temporary && day <= "2026-12-18" && matching(row.temporary)
    ? ["50 metrin allas on puolitettu 18.12.2026 asti."] : [])];
  return {
    hours: groups.map(({ kind, label, offset }) => ({ label, kind, ...(kind === "swim" && { facilityOnly: true }),
      source, notes: kind === "swim" ? notes : [], validFrom: datesFrom, validTo: datesTo, week: week.map(times => slots(times, offset)) })),
    exceptions: [...row.dates].sort(([a],[b]) => a.localeCompare(b)).flatMap(([date, times]) => groups.map(({kind,label,offset}) =>
      ({ from: date, to: date, kind, label, intervals: slots(times, offset) }))),
  };
} }));
