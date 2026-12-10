
import { load } from "cheerio";

const base = "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/";
const farrisId = "no-farrishallen";
const hedrumId = "no-hedrum-svommehall";
const farrisUrl = base + "farrishallen/";
const hedrumUrl = base + "gratis-svoemmetilbud-paa-brunla-og-hedrum/";
const clean = value => value.replace(/\s+/gu, " ").trim();
const content = ($, selector, value) => {
  const match = $(selector).filter((_, node) => clean($(node).text()) === value);
  if (match.length !== 1) throw new Error("Larvik timetable changed: " + value);
  return match;
};
const scope = (source, url, from, to) => {
  if (source?.url !== url || !Number.isFinite(Date.parse(source.checkedAt))) throw new Error("Invalid Larvik timetable source");
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(new Date(source.checkedAt));
  if (day < from || day > to) throw new Error("Larvik timetable edition expired or not yet valid");
};
const group = (label, week, validFrom, validTo, notes, source) =>
  ({ label, kind: "swim", week, validFrom, validTo, notes, source });
const slot = (start, end, note, restricted = false) => ({ start, end, note, ...(restricted && { restricted: true }) });
const range = (from, to, intervals) => ({ kind: "swim", from, to, intervals });

const farrisTable = [
  ["Åpningstider", "FamiliebadingBarn", "Svøm/trimVoksne", "Morgensvøm/ badstubad", "Svøm/badstubadPensjonist", "Badstubad"],
  ["Mandag", "Svømmeklubben"],
  ["TirsdagKl. 17.00-22.00", "17.00-19.30", "19.30-21.30", "06.45-08.00", "", "17.00-21.45"],
  ["Onsdag", "Svømmeklubben"],
  ["TorsdagKl. 18.00-22.00", "18.00-19.30", "19.30-21.30", "", "", "18.00-21.45"],
  ["FredagKl. 17.00-21.00", "17.00-19.30", "19.30-20.30", "06.45-09.30", "10.30-12.00", "17.00-20.45"],
  ["LørdagKl. 09.00-15.00", "10.00-14.30", "09.00-10.00", "", "", "09.00-14.45"],
  ["Søndag", "Stengt"],
];
const farrisHoliday = "Fra og med 21. desember er svømmehallen i Farrishallen kun åpen tirsdag 22. desember og tirsdag 29. desember. Da har vi morgenbad kl. 06.45 til 09.00 (ikke 08.00 som vanlig). Og kveldsbad kl. 17.00 til 22.00. Vi har stengt de andre dagene i julen og åpner igjen tirsdag 5. januar.";
const visitRule = "Det er én times badetid. Publikum må opp av vannet 30 minutter før stenging, og ut av badsua 15 minutter før stenging.";
const adultRule = "Det er 15 års aldersgrense på voksensvømmingen/trim.";
const childRule = "Barn som kommer alene til svømmehallen må være svømmedyktige! Det er foreldre/foresattes ansvar å passe på barn som ikke kan svømme. Maks to barn per forelder/foresatt.";
const morning = (a,b) => slot(a,b,"Morgensvømming");
const family = (a,b) => slot(a,b,"Familiebading");
const adult = (a,b) => slot(a,b,"Voksensvømming 15+",true);

export function parseFarrisPool(html, source, id) {
  if (id !== farrisId) throw new Error("Not Farrishallen");
  scope(source, farrisUrl, "2026-10-19", "2027-01-10");
  const $ = load(html);
  content($, "main h1", "Farrishallen");
  const table = content($, "main h2", "Badetider").next("table");
  const actual = table.find("tr").toArray().map(tr => $(tr).children().toArray().map(td =>
    clean($(td).text()).replace(/^(Tirsdag|Torsdag|Fredag|Lørdag) Kl\./u, "$1Kl.")));
  if (JSON.stringify(actual) !== JSON.stringify(farrisTable)) throw new Error("Farrishallen regular timetable changed");
  const holiday = content($, "main h2", "Åpningstider julen 2026").parent().next(".factbox__text").children("p");
  if (holiday.length !== 1 || clean(holiday.text()) !== farrisHoliday) throw new Error("Farrishallen Christmas timetable changed");
  const practical = content($, "main h2", "Praktisk informasjon").next("ul").children("li").toArray().map(li => clean($(li).text()));
  if (![visitRule, adultRule, childRule].every(rule => practical.includes(rule))) throw new Error("Farrishallen access rules changed");
  const ordinary = [
    [], [morning(405,480),family(1020,1170),adult(1170,1290)], [],
    [family(1080,1170),adult(1170,1290)],
    [morning(405,570),slot(630,720,"Pensjonistsvømming",true),family(1020,1170),adult(1170,1230)],
    [adult(540,600),family(600,870)], [],
  ];
  // The holiday notice names public evening swimming, not holiday-specific access rules.
  // Keep the usual 15+ boundary conservative; never put the public in the water after 21:30.
  const evening = [morning(405,540),slot(1020,1170,"Kveldsbad"),slot(1170,1290,"Kveldsbad – sjekk aldersgrensen",true)];
  return {
    hours: [group("Svømming", ordinary, "2026-10-19", "2027-01-10",
      ["Én times badetid. Opp av vannet 30 minutter før stenging.", "Voksensvømming 15+. Barn som kommer alene må være svømmedyktige. Maks to barn per foresatt.", "Sjekk aldersgrensen for kveldsbad i julen med svømmehallen."], source)],
    exceptions: [
      range("2026-12-21","2026-12-21",[]),range("2026-12-22","2026-12-22",evening),
      range("2026-12-23","2026-12-28",[]),range("2026-12-29","2026-12-29",evening),
      range("2026-12-30","2027-01-04",[]),
    ],
  };
}

const hedrumTerms = [
  "Fra og med uke 36 til uke 51 (stengt i høstferien uke 41 og uke 52-53).",
  "Fra og med uke 3 til og med uke 25 (stengt i vinterferien uke 8 og påskeferien uke 12, samt 6. mai 2026).",
];
export function parseHedrumPool(html, source, id) {
  if (id !== hedrumId) throw new Error("Not Hedrum");
  scope(source, hedrumUrl, "2026-09-07", "2027-06-27");
  const $ = load(html);
  content($, "main h1", "Gratis svømmetilbud på Brunla og Hedrum");
  content($, "main p", "Det er maks 1 time badetid, og alle som benytter seg av tilbudet må være svømmedyktige eller følges av en voksen.");
  const heading = content($, "main h2", "Svømmebassenget på Hedrum");
  const season = heading.next("p");
  const list = season.next("ul");
  const title = list.next("p");
  const timetable = title.next("ul").children("li");
  const terms = list.children("li").toArray().map(li => clean($(li).text()));
  if (clean(season.text()) !== "Svømmebassenget på Hedrum holder åpent på følgende torsdager gjennom høsten 2026 og våren 2027:"
    || JSON.stringify(terms) !== JSON.stringify(hedrumTerms) || clean(title.text()) !== "Timeplan"
    || timetable.length !== 1 || clean(timetable.text()) !== "Kl. 18.00–20.00 familiebad") {
    throw new Error("Hedrum term timetable changed");
  }
  return {
    hours: [group("Familiebading", [[],[],[],[family(1080,1200)],[],[],[]], "2026-08-31", "2027-06-27",
      ["Gratis familiebad, maks én time. Svømmedyktig eller i følge med en voksen.", "Åpning 6. mai 2027 er ikke bekreftet; kommunen oppgir motstridende årstall."], source)],
    exceptions: [
      range("2026-10-05","2026-10-11",[]), range("2026-12-21","2027-01-17",[]),
      range("2027-02-22","2027-02-28",[]), range("2027-03-22","2027-03-28",[]),
      { kind:"swim",from:"2027-05-06",to:"2027-05-06",unconfirmed:true },
    ],
  };
}

export const larvikPools = [
  { id: farrisId, url: id => id === farrisId ? farrisUrl : undefined, parse: parseFarrisPool },
  { id: hedrumId, url: id => id === hedrumId ? hedrumUrl : undefined, parse: parseHedrumPool },
];
