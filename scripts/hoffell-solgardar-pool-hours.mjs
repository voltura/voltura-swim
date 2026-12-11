import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, interval, normalized, pageLines, regularHours,
} from "./iceland-pool-hours-shared.mjs";

const hoffellUrl = "https://glacierworld.is/geothermal-hot-springs/";
const solgardarUrl = "https://sundlaugar.is/en/sundlaugasafn/solgardar-i-fljotum/";
const solgardarContractUrl = "https://www.skagafjordur.is/is/fundargerdir/byggdarrad-skagafjardar/5840";
const everyDay = value => Array.from({ length: 7 }, () => value && [interval(value)]);

function parseHoffellHours(html, source) {
  assertCapturedLines(pageLines(load(html)), [
    "OPENINGS",
    "May–September: 10:00–21:00 October–November and February–April: 12:00–21:00 Last booking at 19:00 every day The baths are closed in January and December.",
  ]);
  const date = new Date(source.checkedAt);
  const year = date.getUTCFullYear();
  const today = date.toISOString().slice(0, 10);
  const hours = [];
  const exceptions = [];
  for (const edition of [year, year + 1]) {
    for (const [first, last, opening] of [
      ["02-01", "04-30", "12:00–21:00"], ["05-01", "09-30", "10:00–21:00"], ["10-01", "11-30", "12:00–21:00"],
    ]) {
      const from = `${edition}-${first}`;
      const to = `${edition}-${last}`;
      if (to < today) continue;
      hours.push(
        { ...regularHours("Opnunartími Hoffellsbaða", "swim", everyDay(opening), from, to, source), facilityOnly: true },
        { ...regularHours("Aðgangur háður framboði", "entry", everyDay(null), from, to, source),
          notes: ["Síðasti bókanlegi tími er kl. 19:00."] },
      );
    }
    for (const [first, last] of [["01-01", "01-31"], ["12-01", "12-31"]]) {
      const to = `${edition}-${last}`;
      if (to >= today) exceptions.push({ from: `${edition}-${first}`, to, kind: "swim", intervals: [] });
    }
  }
  return { hours, exceptions };
}

function parseSolgardarHours(html, contract, source) {
  const today = checkEdition(source);
  const until = "2026-12-31";
  if (today > until) throw new Error("The confirmed Barðslaug operating contract ended on 31 December 2026");
  const lines = pageLines(load(html));
  const start = lines.indexOf("Winter opening, 24 August – 31. May");
  const schedule = [
    "Mondays: Closed", "Tuesdays: 17:00 – 19:00", "Wednesdays and Thursdays: Closed",
    "Fridays: 19:30 – 22:00", "Saturdays: 13:00 – 17:00", "Sundays: Closed",
  ];
  if (start < 0 || !schedule.every((line, index) => line === lines[start + index + 1])) {
    throw new Error("Barðslaug winter programme changed");
  }
  const council = load(contract);
  if (!/undirrituðu Sótahnjúkur ehf\. og sveitarfélagið Skagafjörður samning um rekstur sundlaugarinnar að Sólgörðum í kjölfar útboðs\. Sá samningur gildir til 31\. desember 2026/u
    .test(normalized(council("main").text()))) {
    throw new Error("Missing approved Barðslaug contract end date");
  }
  return {
    hours: [
      { ...regularHours("Vetraropnun", "swim", [
        null, [interval("17:00–19:00")], null, null, [interval("19:30–22:00")], [interval("13:00–17:00")], null,
      ], today, until, source), facilityOnly: true },
      regularHours("Síðasti aðgangur óstaðfestur", "entry", everyDay(null), today, until, source),
    ],
    exceptions: CHRISTMAS_DATES.filter(day => day >= today && day <= until)
      .map(day => ({ from: day, to: day, unconfirmed: true })),
  };
}

export function hoffellAndSolgardarForRefresh() {
  return [
    { slug: "hoffellsbod", url: hoffellUrl, parse: parseHoffellHours },
    { slug: "bardslaug", url: solgardarUrl, extraUrl: solgardarContractUrl,
      parse: (html, source, _slug, contract) => parseSolgardarHours(html, contract, source) },
  ];
}
