import { load } from "cheerio";

const id = "no-ostfoldbadet";
const page = "https://ostfoldbadet.no/info/apningstider/";
const from = "2026-12-11";
const through = "2027-01-03";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = value => value.replace(/[–—−]/gu, "-").replace(/\s+/gu, " ").trim().toLowerCase();
const regularHeading = "ordinære åpningstider badeland (*avvikende på cafè)";
const holidayHeading = "julens åpningstider";
const ascensionHeading = "åpningstider 1.mai og 6.mai";
const ordinary = [
  ["mandag", "15 - 21"],
  ["tirsdag og torsdag", "6 - 21"],
  ["onsdag og fredag", "10 - 21"],
  ["lørdag og søndag", "10 - 18"],
];
const holiday = [
  ["21.desember", "10 - 21", "2026-12-21"],
  ["22.desember", "6 - 21", "2026-12-22"],
  ["23. - 25. desember", "stengt", "2026-12-23", "2026-12-25"],
  ["26. desember", "12 - 18", "2026-12-26"],
  ["27. - 30. desember", "10 - 18", "2026-12-27", "2026-12-30"],
  ["31. desember", "10 - 16", "2026-12-31"],
  ["1. januar", "12 - 18", "2027-01-01"],
  ["2. januar", "10 - 18", "2027-01-02"],
];
const members = "årskortinnehavere (fra 18 år) og medlemmer på treningssenteret har tilgang til å svømme i badeland alle dager i badelandets åpningstid, men onsdag, fredag, lørdag og søndag fra kl. 08:15 (selvom badeland ikke åpner før kl. 10). avvik, 26.des kl. 11.15 og 1.jan fra kl. 10";
const ordinaryNotes = new Set([members, "åpent alle dager unntatt: 17.mai og 23.-25.desember", "i uke 34 er vi stengt for vedlikehold"]);
const label = "Badeland – publikumsbading";

function intervals(value) {
  if (value === "stengt") return [];
  const [start, end] = value.split(" - ").map(hour => Number(hour) * 60);
  return [{ start, end }];
}

export const ostfoldbadetPool = {
  id, through, url: candidate => candidate === id ? page : undefined,
  parse(html, source, candidate) {
    const checkedAt = new Date(source?.checkedAt ?? "");
    const day = Number.isFinite(checkedAt.getTime()) ? oslo.format(checkedAt) : "";
    if (source?.url !== page || candidate !== id || day < from || day > through) {
      throw new Error("Østfoldbadet timetable outside reviewed edition");
    }

    const $ = load(html);
    $("main [hidden], main [aria-hidden=true], main template, main script, main style, main [style*='display:none'], main [style*='display: none']").remove();
    const main = $("main");
    const blocks = main.find("h1,h2,h3,h4,table,p,li").toArray().filter(node => !$(node).parents("table").length);
    const heading = node => /^h[1-4]$/u.test(node.name);
    const reading = node => clean($(node).text());
    const error = () => new Error("Østfoldbadet public timetable changed; re-review");
    const region = title => {
      const positions = blocks.flatMap((node, i) => heading(node) && reading(node) === title ? [i] : []);
      if (positions.length !== 1) throw error();
      const end = blocks.findIndex((node, i) => i > positions[0] && heading(node));
      return blocks.slice(positions[0] + 1, end === -1 ? undefined : end);
    };
    const rows = (blocks, holidayTable = false) => {
      const tables = blocks.filter(node => node.name === "table");
      if (tables.length !== 1) throw error();
      return $(tables[0]).find("tr").toArray().flatMap(tr => {
        const cells = $(tr).children("td,th").toArray().map(reading);
        if (holidayTable && cells.length === 3 && !cells[1]) return cells[0] || cells[2] ? [[cells[0], cells[2]]] : [];
        return [cells];
      });
    };
    const matches = (actual, expected) => JSON.stringify(actual) === JSON.stringify(expected);
    const publicRegion = region(regularHeading);
    const christmasRegion = region(holidayHeading);
    const publicNotes = publicRegion.filter(node => node.name === "p" || node.name === "li").map(reading).filter(Boolean);
    const holidayNotes = christmasRegion.filter(node => node.name === "p" || node.name === "li").map(reading).filter(Boolean);
    const unexpected = blocks.some(node => node.name !== "table" &&
      /^(?:midlertidig stengt|stengt inntil videre|endres fra|viktig driftsmelding)\b/u.test(reading(node)));

    // The Christmas table has no year. The adjacent 22–28 February week 8,
    // 21–29 March Easter and 6 May Ascension independently identify 2027.
    // Do not infer the year from a fetch date alone or consume other activity tables.
    region("vinterferien uke 8 (22. - 28.februar)");
    region("påsken (21. - 29.mars)");
    if (main.length !== 1 || $('link[rel="canonical"]').attr("href") !== page ||
        !matches(rows(region(ascensionHeading)), [["1.mai og 6.mai (kristi himmelfartsdag)", "10 - 18"]]) ||
        !matches(rows(publicRegion), ordinary) || !matches(rows(christmasRegion, true), holiday.map(row => row.slice(0, 2))) ||
        !publicNotes.includes(members) || publicNotes.some(note => !ordinaryNotes.has(note)) || holidayNotes.length || unexpected) {
      throw error();
    }
    return {
      hours: [{ label, kind: "swim", facilityOnly: true, source, notes: [
        "Tidene gjelder badeland generelt, ikke en bestemt bane eller et bestemt basseng. Egne tider for årskort- og treningsmedlemmer er ikke med.",
      ], validFrom: from, validTo: through, week: [0, 1, 2, 1, 2, 3, 3].map(i => intervals(ordinary[i][1])) }],
      exceptions: holiday.map(([, value, start, end = start]) => ({ label, kind: "swim", from: start, to: end, intervals: intervals(value) })),
    };
  },
};
