import { load } from "cheerio";
import { checkEdition, CHRISTMAS_DATES, normalized, regularHours, splitIntervals, unconfirmedExceptions } from "./iceland-pool-hours-shared.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";

// The headings and day groups identify the reviewed winter edition. Parse
// its clocks each time. A new closure or holiday notice needs review first.
function documentText(html, title, root) {
  const $ = load(html);
  if (normalized($("title").text()) !== title) throw Error("Unexpected Icelandic pool identity");
  $("script,style,footer,nav,noscript,svg,header,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => !isVisibleIcelandEvidence($, node)).remove();
  const content = $(root);
  if (content.length !== 1) throw Error("Missing pool content");
  content.find("p,br,li,h1,h2,h3,tr,td,div,span,strong").each((_, node) => { $(node).before(" ").after(" "); });
  return normalized(content.text()).replace(/\s*[-–]\s*/gu, "-");
}

const swim = (label, week, source, start, end) => regularHours(label, "swim", week, start, end, source);
const days = (...values) => values.map(value => value ? splitIntervals(value) : []);
const weekdays = (regular, sat, sun = sat) => days(regular, regular, regular, regular, regular, sat, sun);
function withEntry(group) {
  const week = group.week.map(day => day.map(({start,end}) => {
    if (end - start <= 30) throw Error("Pool entry window too short");
    return {start, end:end - 30};
  }));
  return [group, {...group, kind:"entry", label:"Síðasti aðgangur", week}];
}

function grenivikChristmas(text) {
  // The ten consecutive entries precede the winter 2026 timetable. Require
  // every date and parse its entire value, including explicit closures.
  const title = "Opnunartímar um jól og áramót:";
  const start = text.indexOf(title);
  if (start === -1) return;
  let remaining = text.slice(start + title.length).trim();
  const exceptions = [];
  for (const day of [23,24,25,26,27,28,29,30,31,1]) {
    const date = day === 1 ? "2027-01-01" : "2026-12-" + day;
    const label = day === 1 ? "1. janúar, " : day + ". desember, ";
    const value = /^(lokað|\d\d:\d\d-\d\d:\d\d)\. /u.exec(remaining.slice(label.length));
    if (!remaining.startsWith(label) || !value) throw Error("Incomplete Grenivík Christmas timetable");
    exceptions.push({from:date, to:date, intervals:value[1] === "lokað" ? [] : splitIntervals(value[1])});
    remaining = remaining.slice(label.length + value[0].length);
  }
  if (!remaining.startsWith("Vetraropnun frá 1. nóvember 2026:")) throw Error("Unexpected Grenivík Christmas season");
  return {exceptions, notice:text.slice(start, text.length - remaining.length)};
}

function venue(slug, url, title, pattern, read, root = "main,#main") {
  const website = ({
    "hilton-reykjavik-spa":"https://www.hiltonreykjavikspa.is/en/spa",
    "sundlaugin-grenivik":"https://www.grenivik.is/is/thjonusta/ithrottir-tomstundir/sundlaug",
    "sundlaugin-skagastrond":"https://www.skagastrond.is/is/thjonusta/sundlaug",
  })[slug] ?? url;
  return {
    slug, url,
    destination: (facility, section) => facility.sections.length === 1 && section.id === "is-" + slug &&
      section.website === website && section.sources.hours.url === url,
    parse(html, source) {
      checkEdition(source);
      if (source.url !== url) throw Error("Unexpected timetable source");
      const text = documentText(html, title, root);
      const match = pattern.exec(text);
      if (!match || pattern.test(text.slice(match.index + match[0].length))) throw Error(slug + " timetable format changed");
      const festive = slug === "sundlaugin-grenivik" ? grenivikChristmas(text) : undefined;
      let rest = text.replace(pattern, "");
      if (festive) rest = rest.replace(festive.notice, "");
      if (slug === "hilton-reykjavik-spa") {
        const entryRule = "Aðgangur að staðnum lokar 30 mínútum fyrir auglýstan lokunartíma.";
        const closeRule = "Spaið lokar klukkan 20:00 á virkum dögum, 18:00 á laugardögum og 17:00 á sunnudögum.";
        if (!rest.includes(entryRule) || !rest.includes(closeRule)) throw Error("Hilton access policy changed");
        rest = rest.replace(entryRule,"").replace(closeRule,"")
          .replace("Staðurinn lokar fyrir aðgang 30 mínútum fyrir auglýstan lokunartíma.", "");
      }
      if (/lokað|lokuð|lokun\b|lokar\b|viðhald|breytt|aflýst|jólin|jóla(?:dag|opnun)|áramót|desember|closed|maintenance|vetraropnun frá|opið frá/iu.test(rest)) {
        throw Error(slug + " additional operating notice");
      }
      // These prior municipal records use all-programme exceptions. Keep
      // the same scope so entry gates and swim hours stay in sync.
      const exceptions = festive?.exceptions ?? CHRISTMAS_DATES.map(from => ({from,to:from,unconfirmed:true}));
      return {exceptions, ...read(source, ...match.slice(1))};
    },
  };
}

const clock = String.raw`\d{1,2}[.:][0-5]\d`;
const range = "(" + clock + "(?:-| til )" + clock + ")";
const split = "(" + clock + "-" + clock + " og " + clock + "-" + clock + ")";
const winter = (label, week, source) => swim(label, week, source, "2026-09-01", "2027-05-31");

const hilton = venue("hilton-reykjavik-spa", "https://www.hiltonreykjavikspa.is/heilsulind",
  "Heilsulind | Hilton Reykjavík Spa | Reykjavík",
  /Opið Mán-fös 06:00-20:00 Lau 09:00-18:00 og sun 09:00-17:00/u, source => ({
    hours:withEntry(swim("Heilsulind",weekdays("06:00-20:00","09:00-18:00","09:00-17:00"),source)),
  }), "body");

const hotPots = venue("pottarnir-a-drangsnesi", "https://www.drangsnes.is/pottarnir-a-drangsnesi",
  "Pottarnir á Drangsnesi — Kaldrananeshreppur",
  /Opið er allan sólarhringinn og sturtuklefar hinum megin við götuna/u,
  source => ({hours:[swim("Opið allan sólarhringinn", weekdays("00:00-24:00","00:00-24:00"), source)]}));

const drangsnes = venue("sundlaugin-a-drangsnesi", "https://www.drangsnes.is/sundlaugin-a-drangsnesi",
  "Sundlaugin á Drangsnesi — Kaldrananeshreppur",
  new RegExp("Vetraropnun: Opið er á þriðjudögum, miðvikudögum og föstudögum frá " + range +
    " Opið laugardaga og sunnudaga frá " + range + " Sumaropnun", "u"),
  (source, midweek, weekend) => ({
    hours:[winter("Sundlaug",days(null,midweek,midweek,null,midweek,weekend,weekend),source)],
  }));

const grenivik = venue("sundlaugin-grenivik", "https://www.grenivik.is/is/moya/news/sundlaug-opnunartimi",
  "Sundlaug opnunartími | Grenivík",
  new RegExp("Vetraropnun frá 1\\. nóvember 2026: " +
    ["Mán:","Þri:","Mið:","Fim: kvöldopnun","Fös:","Lau:","Sun:"].map((day,i) =>
      day + " " + (i === 1 ? split : range)).join(" ") + " Gjaldskrá","u"),
  (source,...week) => ({hours:[swim("Vetraropnun",days(...week),source,"2026-11-01","2027-05-31")]}));

const holmavik = venue("sundlaugin-holmavik", "https://www.strandabyggd.is/thjonusta/ithrottamidstodin-a-holmavik",
  "Íþróttamiðstöð og sundlaug Strandabyggðar | Strandabyggð",
  new RegExp("Vetraropnun 1\\. sept-31\\. maí Mánudaga til fimmtudaga " + range +
    " Föstudaga " + range + " Laugardaga " + range + " Sunnudaga " + range +
    " Sumaropnun 1\\. júní-31\\. ágúst Alla daga frá " + range + " Breytingar á opnunartíma","u"),
  (source,mon,fri,sat,sun,summer) => ({hours:[
    winter("Sundlaug",days(mon,mon,mon,mon,fri,sat,sun),source),
    swim("Sumaropnun",weekdays(summer,summer),source,"2027-06-01","2027-08-31"),
  ]}));

const hrafnagil = venue("sundlaugin-hrafnagili",
  "https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar",
  "Sundlaug | Eyjafjarðarsveit",
  new RegExp("Vetraropnun frá 22\\. ágúst 2026 Mánudaga-fimmtudaga kl\\. " + split + " Föstudaga kl\\. " + split +
    " Laugardaga og sunnudaga kl\\. " + range + " Jól og áramót Þorláksmessa " + range + " Aðfangadagur " + range +
    " Jóladagur Lokað Annar í jólum Lokað Gamlársdagur Lokað Nýársdagur Lokað Aðrir rauðir dagar","u"),
  (source,mon,fri,weekend,eve23,eve24) => ({
    hours:[swim("Sundlaug",days(mon,mon,mon,mon,fri,weekend,weekend),source,"2026-08-22","2027-05-29")],
    exceptions:CHRISTMAS_DATES.map((date,i)=>({from:date,to:date,kind:"swim",intervals:i < 2 ? splitIntervals([eve23,eve24][i]) : []})),
  }));

const skagastrond = venue("sundlaugin-skagastrond", "https://www.skagastrond.is/is/moya/news/vetraropnun-i-ithrottahusi-og-sundlaug",
  "Vetraropnun í íþróttahúsi og sundlaug | Skagaströnd",
  new RegExp("tekur gildi þriðjudaginn 1\\. september 2026\\. Sundlaugin verður opin mánudaga til föstudaga frá kl\\. " +
    range + " og á laugardögum frá kl\\. " + range + "\\. Hætt er að hleypa ofan í laugina 30 mínútum fyrir lokun\\. Íþróttahúsið","u"),
  (source,week,sat) => ({hours:withEntry(winter("Vetraropnun",weekdays(week,sat,null),source))}));

const thorshofn = venue("sundlaugin-thorshofn",
  "https://www.langanesbyggd.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki",
  "Íþróttamannvirki | Langanesbyggð",
  new RegExp("Sumaropnun gildir frá 15\\. júní til 20\\. ágúst Sund: Opið alla virka daga: " + range +
    " / Laugardaga og sunnudaga: " + range + " Þreksalur: Opið virka daga: 08-20:00 / Laugardaga og sunnudaga: 11:00-17:00 " +
    "Vetraropnun gildir frá 21\\. ágúst til 15\\. júní Sund: Opið virka daga: " + range + " / Laugardaga: " + range + " Þrekalur:","u"),
  (source,summerDay,summerEnd,week,sat) => ({exceptions:unconfirmedExceptions(CHRISTMAS_DATES),hours:[
    swim("Sundlaug",weekdays(week,sat,null),source,"2026-08-21","2027-06-14"),
    swim("Sundlaug",weekdays(summerDay,summerEnd),source,"2027-06-15","2027-08-20"),
    swim("Sundlaug",weekdays(week,sat,null),source,"2027-08-21","2028-06-14"),
  ]}));

export const icelandWinterPools = [hilton,hotPots,drangsnes,grenivik,holmavik,hrafnagil,skagastrond,thorshofn];
