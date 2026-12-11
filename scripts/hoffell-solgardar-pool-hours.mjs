import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, interval, normalized, pageLines, regularHours,
} from "./iceland-pool-hours-shared.mjs";

import { exactThreeIcelandDestinations, ownsThreeIcelandHours } from "./budardalur-pool-hours.mjs";

const hoffellUrl = "https://glacierworld.is/geothermal-hot-springs/";
const hoffellDestination = {
  id:"is-hoffellsbod", name:"Hoffellsböð", operator:"Glacier World", municipalityCode:"8401",
  address:"Hoffelli II b, 781 Hornafjörður", website:"https://glacierworld.is/#baths",
  location:[64.392611,-15.344132], basins:[["Jarðhitapottar (4)","leisure",null]],
  alternateBasins:[["Jarðhitapottar","leisure",null]], // English and Icelandic operator pages differ on count.
};
const solgardarUrl = "https://sundlaugar.is/en/sundlaugasafn/solgardar-i-fljotum/";
const solgardarContractUrl = "https://www.skagafjordur.is/is/fundargerdir/byggdarrad-skagafjardar/5840";
const everyDay = value => Array.from({ length: 7 }, () => value && [interval(value)]);

function hoffellSchedule(source,legacy=false) {
  const today = checkEdition(source);
  const hours = [];
  for (const [first,last,opening] of [
    ["02-01","04-30","12:00–21:00"],["05-01","09-30","10:00–21:00"],["10-01","11-30","12:00–21:00"],
  ]) {
    const from = "2027-"+first, to = "2027-"+last;
    hours.push(
      {...regularHours("Opnunartími Hoffellsbaða","swim",everyDay(opening),from,to,source),facilityOnly:true},
      {...regularHours("Aðgangur háður framboði","entry",everyDay(null),from,to,source),
        notes:legacy ? ["Síðasti bókanlegi tími er kl. 19:00."] : [
          "Síðasti bókanlegi tími er kl. 19:00. Þetta staðfestir ekki síðasta aðgang án bókunar eða hvenær fara þarf úr pottunum.",
        ]},
    );
  }
  const closed = [["2026-12-01","2026-12-31"],["2027-01-01","2027-01-31"]];
  if (legacy) closed.push(["2027-12-01","2027-12-31"]);
  return {hours,exceptions:closed.filter(([,to])=>to>=today)
    .map(([from,to])=>({from,to,kind:"swim",intervals:[]}))};
}

function parseHoffellHours(html,source) {
  assertCapturedLines(pageLines(load(html)), [
    "OPENINGS",
    "May–September: 10:00–21:00 October–November and February–April: 12:00–21:00 Last booking at 19:00 every day The baths are closed in January and December.",
  ]);
  return hoffellSchedule(source);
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
    {
      slug:"hoffellsbod",url:hoffellUrl,parse:parseHoffellHours,
      matches:(facility,section)=>exactThreeIcelandDestinations(facility,section,hoffellDestination),
      owns:(section,source)=>ownsThreeIcelandHours(section,source,hoffellUrl,"2026-12-11T11:07:39.867Z",
        hoffellSchedule,old=>hoffellSchedule(old,true)),
      // The exact initial audit projected December 2027 beyond the reviewed edition.
      // Only retire that forecast if the original timetable still matches in full.
      retainPriorExceptions:(section,source)=>{
        if(section.sources.hours.checkedAt!=="2026-12-11T11:07:39.867Z" ||
          !ownsThreeIcelandHours(section,source,hoffellUrl,"2026-12-11T11:07:39.867Z",
            hoffellSchedule,old=>hoffellSchedule(old,true))) return section.exceptions;
        return section.exceptions.filter(x=>!(x.from==="2027-12-01" && x.to==="2027-12-31" &&
          x.kind==="swim" && !x.label && x.intervals?.length===0 && !x.unconfirmed));
      },
    },
    { slug: "bardslaug", url: solgardarUrl, extraUrl: solgardarContractUrl,
      parse: (html, source, _slug, contract) => parseSolgardarHours(html, contract, source) },
  ];
}
