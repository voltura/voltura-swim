import { createHash } from "node:crypto";
import { load } from "cheerio";

// These pages mix hours with course, sauna or other venues' schedules. Require
// the reviewed visible edition and an explicit end date before publishing.
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const from = "2026-12-12";
const time = (start, end, note) => ({ start, end, ...(note && { restricted: true, note }) });
const day = (start, end, note) => [time(start, end, note)];
const date = n => n < 10 ? "2027-01-0" + n : "2026-12-" + n;
const change = (a, b, intervals = []) => ({ from: date(a), to: date(b), intervals });
const holidayUnknown = () => [{ from: date(21), to: date(3), unconfirmed: true }];

function alta() {
  // Nordlysbadet requires bathers out 30 minutes before the building closes.
  const normal = day(480, 1200), early = day(390, 1200), weekend = day(660, 1020);
  return {
    week: [normal, early, normal, early, day(480, 1170), weekend, weekend],
    notes: ["Alle må opp av vannet 30 minutter før stengetid. Tidene viser badetid."],
    exceptions: [change(21, 23, weekend), change(24, 26), change(27, 30, weekend), change(31, 1), change(2, 3, weekend)],
  };
}

function stinta() {
  const week = [[], day(960, 1200), day(960, 1200, "Ingen familiebading på onsdager."),
    day(960, 1200), day(870, 1200), day(480, 840), []];
  const entry = week.map(row => row.map(slot => ({ ...slot, end: slot.end - 60 })));
  return { week, entry, notes: ["Én time i bassenget. Barn som bader alene må kjøpe billett minst to timer før stengetid."],
    exceptions: [change(20, 4)] };
}

function hemnes() {
  // Winter rows in Aurskog-Høland only. The Nordland municipality is unrelated.
  return { week: [[], [], [], [], [time(1050, 1110, "Barn og familier"), time(1110, 1170, "Ungdom"),
    time(1170, 1230, "Voksne")], [], []], exceptions: holidayUnknown() };
}

function bardu() {
  // Only through the Friday before the holiday break. No last-Saturday extrapolation.
  return { week: [[], day(1020, 1200), [], [], day(1020, 1200), [], []], exceptions: [] };
}

function bergen() {
  return { week: Array.from({ length: 7 }, () => day(480, 1200)), exceptions: holidayUnknown(),
    notes: ["Eksterne gjester kan bestille. Drop-in kun ved ledig kapasitet.",
      "Aldersgrense 5 år. Barn 5–15 år kun kl. 08–10 med betalende voksen. Du må være over 16 år for å gå alene."] };
}

function hovden() {
  const weekday = day(840, 1140), weekend = day(660, 1080), long = day(660, 1200);
  const early = [time(390, 480, "Morgensvømming"), ...long];
  return { week: [weekday, weekday, weekday, weekday, weekday, weekend, weekend],
    notes: ["Forhåndskjøpte billetter prioriteres ved full kapasitet."],
    exceptions: [change(24, 24, day(600, 840)), change(25, 27, long), change(28, 28, early),
      change(29, 29, long), change(30, 30, early), change(31, 1, weekend), change(2, 3, long)] };
}

function uenes() {
  const adults = day(1080, 1260, "Voksne");
  const family = day(720, 1020, "Familiebading");
  return { week: [adults, [], adults, day(1080, 1260, "Familiebading"), adults, family, family],
    exceptions: holidayUnknown() };
}

function fyresdal() {
  const evening = day(1020, 1260);
  return { week: [[], [], evening, [], evening, day(660, 900), []], exceptions: holidayUnknown() };
}

function gol() {
  const evening = [time(1020, 1140, "Familiebading"), time(1140, 1260, "Mosjonistar")];
  // The municipality explicitly closes ISO weeks 52 and 53 of the 2026 season.
  return { week: [[], evening, [], evening, [], day(660, 900), []], exceptions: [change(21, 3)] };
}

function tropicana() {
  // The ordinary table and older footnote disagree about unstaffed weekdays.
  const week = [null, null, null, null, day(900, 1110), day(600, 1110), day(600, 990)];
  const entry = week.map(row => row?.map(slot => time(slot.start, slot.end - 30)) ?? null);
  return { week, entry, exceptions: holidayUnknown(),
    notes: ["Billettluken stenger én time før anlegget. Alle må gå i garderoben 30 minutter før stengetid.",
      "Uteparken åpner igjen 26. juni 2027. Skliene kan stenge ved kulde."] };
}

function grimstad() {
  // Ticket desk closes first. Water access continues for 40 more minutes.
  const regular = day(1050, 1290), weekend = day(600, 960);
  const entry = [[], regular, regular, regular, [time(930, 1050, "Voksensvømming"), ...regular], weekend, weekend];
  const week = entry.map(row => row.map((slot, i) => i === row.length - 1 ? time(slot.start, slot.end + 40) : slot));
  return { week, entry, exceptions: [change(24, 26), change(31, 1)],
    notes: ["Billetten gjelder én time. Bassengtiden slutter 40 minutter etter at billettluka stenger."] };
}

function tafjord() {
  // June–August seasonal pool. This covers the winter review only.
  return { closed: "Tafjord friluftsbad er berre ope i juni, juli og august." };
}

function remmen() {
  const late = day(1020, 1200), entry = [late, day(900, 1080), late, day(720, 1080), late, day(600, 900), []];
  const week = entry.map(row => row.map(slot => ({ ...slot, end: slot.end + 40 })));
  return { week, entry, notes: ["Badetid 60 minutter. Barn har innslipp kl. 17–19 mandag, onsdag og fredag, kl. 16–18 tirsdag."],
    exceptions: holidayUnknown() };
}

function holmestrand() {
  return { week: [[], [], [], [], day(1020, 1230), day(735, 1050), []],
    entry: [[], [], [], [], day(1020, 1200), day(735, 1020), []],
    notes: ["Fellesbad. Billettsalget slutter 60 minutter og badetiden 30 minutter før stengetid."] };
}

function sanitetsbadet() {
  const visit = end => [time(1020, 1095), time(1095, end, "For voksne over 16 år.")];
  const sessions = end => [[], visit(end), [], visit(end), [], [], []];
  return { week: sessions(1170), entry: sessions(1110), notes: ["Siste innslipp kl. 18.30."] };
}

function sunnmore() {
  const morning = time(390, 510), all = time(900, 1200), adult = time(1200, 1260, "Vaksenbading.");
  const weekend = day(600, 1080);
  return { week: [[morning, all, time(1200, 1320, "Damebading.")], [all, time(1200, 1320, "Vaksenbading.")],
    [morning, all, adult], [morning, time(750, 840, "Seniorbading."), all, adult], [all, adult], weekend, weekend],
    notes: ["Vassgymnastikk er ikkje med i opningstidene."] };
}

function kongsbadet() {
  const short = day(390, 930), long = day(510, 1140), weekend = day(660, 960);
  const entry = [short, long, short, long, day(390, 1140), weekend, weekend];
  const week = entry.map(row => row.map(slot => ({ ...slot, end: slot.end + 45 })));
  return { week, entry, exceptions: holidayUnknown(), notes: ["Badetiden slutter 45 minutter etter siste innslipp."] };
}

function kragero() {
  const morning = time(420, 900);
  const normal = [morning, time(900, 1260, "Barn har tilgang til kl. 15.")];
  return { week: [normal, normal, normal, normal, normal, [morning, time(900, 1320, "18-årsgrense.")], normal],
    notes: ["Dagspa må forhåndsbookes. Drop-in kun ved ledig kapasitet og mot tillegg."], exceptions: holidayUnknown() };
}

function atlanterhavsbadet() {
  const normal = time(600, 1230), early = [time(390, 480), normal], weekend = day(600, 1050);
  return { week: [day(840, 1230), early, [normal], early, [normal], weekend, weekend],
    notes: ["Badetiden slutter 30 minutter før stengetid. Egne tider i skoleferiene."] };
}

function hardangerbadet() {
  const normal = time(840, 1230), weekend = day(660, 1050);
  return { week: [[time(420, 480), normal], [normal], [normal], day(420, 1230), day(900, 1230), weekend, weekend],
    notes: ["Alle må opp av bassenga 30 minutt før stengetid."],
    exceptions: [change(24, 25), change(31, 1)] };
}

function kvinabadet() {
  const morning = day(375, 510), weekend = day(720, 1020);
  // Stop before the anniversary weekend, which replaces ordinary weekend hours.
  return { week: [morning, [time(1020, 1140), time(1140, 1260, "Over 16 år.")], morning, [],
    day(960, 1200), weekend, weekend], notes: ["Ungdomsarrangement etter publikumsbading er ikke med."] };
}

function oyatun() {
  const family = start => time(start, start + 45, "Familiebading.");
  const adults = start => time(start, start + 45, "Vaksne over 16 år.");
  const open = start => time(start, start + 45);
  const monday = [family(990), family(1035), open(1080), adults(1140), adults(1200)];
  const wednesday = [family(1020), family(1080), open(1140), adults(1200)];
  return { week: [monday, [], wednesday, [], [], [family(840), family(900), open(960)],
    [open(630), open(690), open(750)]],
    notes: ["Kvar badetime varer 45 minutt. Øyatun er ope 28. og 30. desember."],
    exceptions: [change(23, 27), change(28, 28, monday), change(29, 29), change(30, 30, wednesday),
      change(31, 1), { from: date(2), to: date(3), unconfirmed: true }] };
}

function lierhallen() {
  const morning = day(420, 480);
  return { week: [day(1020, 1260), morning, null, morning, day(960, 1260),
    [time(600, 660, "Pensjonister, honnør og Lier helsesportlag."), time(660, 900)], day(660, 900)],
    notes: ["Stengt i skolenes ferier."] };
}

function jorekstad() {
  const ordinary = time(780, 1260), early = [time(360, 480), ordinary];
  const weekend = day(600, 1080), long = day(600, 1260), short = day(600, 900);
  // No early swim in weeks 51 through 1, including the first week back.
  return { week: [[ordinary], early, [ordinary], [ordinary], early, weekend, weekend],
    notes: ["Ingen morgensvømming i uke 51 til og med uke 1. Utendørsbassenget har egen sesong."],
    exceptions: [change(15, 15, [ordinary]), change(18, 18, [ordinary]), change(22, 22, long),
      change(23, 23, weekend), change(24, 24, short), change(25, 25, day(600, 960)),
      change(26, 30, weekend), change(31, 1, short), change(2, 2, long),
      change(5, 5, [ordinary]), change(8, 8, [ordinary])] };
}

function sorlandsbadet() {
  // Pool hours, not the longer gym day shown immediately below.
  const early = time(360, 450), normal = time(720, 1230), full = [early, normal];
  const weekend = day(600, 1050), holiday = time(600, 1170), holidayEarly = [early, holiday];
  return { week: [full, [normal], full, [normal], full, weekend, weekend],
    notes: ["Alle må opp av vannet 30 minutter før stengetid. Tidene viser badetid."],
    exceptions: [change(21, 21, holidayEarly), change(22, 22, [holiday]), change(23, 23, holidayEarly),
      change(24, 26), change(28, 28, holidayEarly), change(29, 29, [holiday]), change(30, 30, holidayEarly),
      change(31, 1)] };
}

function fjellhamar() {
  const weekend = day(660, 960);
  return { week: [[], [], day(1140, 1320, "Fra 16 år."), [], [], weekend, weekend],
    notes: ["Kjenn folkebad har et annet billettsystem."] };
}

function sommerland() {
  return { closed: "Bø Sommarland avsluttet 2026-sesongen 16. august. Sjekk neste sesong hos parken." };
}

function gullbring() {
  const evening = day(1020, 1200), weekend = day(780, 1050);
  return { week: [day(1140, 1320, "Voksenbad fra 16 år."), evening, [time(420, 780), ...evening],
    evening, day(1035, 1200), weekend, weekend], exceptions: holidayUnknown() };
}

function furumo() {
  const early = day(375, 1215), late = day(540, 1215), weekend = day(600, 975), short = day(600, 900);
  return { week: [day(375, 945), late, early, late, early, weekend, weekend],
    notes: ["Tidene gjelder basseng og badstue. Dørene stenger senere."],
    exceptions: [change(22, 22, weekend), change(23, 25), change(26, 26, short),
      change(27, 30, weekend), change(31, 31, short), change(1, 1)] };
}

function theWell() {
  const ordinary = day(600, 1320);
  return { week: Array(7).fill(ordinary), exceptions: holidayUnknown(),
    notes: ["Tidene gjelder dagspass til spaet. Andre pakker kan ha kortere adgang."] };
}

function montebello() {
  const morning = [time(480, 600), time(600, 630, "Bare for kvinner.")], full = day(480, 975);
  return { week: [[...morning, time(780, 1110)], full, morning, full, day(480, 690), [], []],
    notes: ["Medlemskap kreves. Forlat garderoben innen stengetid. Utleie og kurs er ikke med."],
    exceptions: holidayUnknown() };
}

function roa() {
  const early = time(360, 420, "Early bird lapping."), full = [early, time(420, 1320)];
  return { week: [full, full, full, full, [time(360, 420, "Kun 25 m-bassenget."), time(420, 1260)],
    day(480, 1080), day(480, 1200)], exceptions: holidayUnknown(),
    notes: ["Kun medlemmer. Tidene gjelder badeavdelingen. Resepsjon og velvære har egne tider."] };
}

function vestkantbadet() {
  const ordinary = day(420, 1260);
  // Only hotel guests and members have Saturday times in the published table.
  return { week: [ordinary, ordinary, ordinary, ordinary, day(420, 1200), null, day(840, 1200)],
    notes: ["Fra 16 år. Eksterne gjester i Vestkantbadet, ikke takbassenget."],
    exceptions: holidayUnknown() };
}

function memberEdition(...args) {
  const source = edition(...args);
  return { ...source, matches: (facility, section) =>
    section.memberSwimming === true && source.matches(facility, section) };
}

function mjosbadet() {
  const evening = day(990, 1230), daytime = day(600, 900);
  const week = [[], evening, [], evening, evening, daytime, []];
  const sales = row => row.map(({start, end}) => ({start, end: end - 30}));
  const holidays = [change(21, 22, evening), change(23, 23, daytime), change(24, 25),
    change(26, 30, daytime), change(31, 1), change(2, 2, daytime), change(3, 3)];
  return { week, entry: week.map(sales),
    exceptions: holidays.flatMap(period => [
      { ...period, kind: "swim" },
      { ...period, kind: "entry", intervals: sales(period.intervals) },
    ]),
    notes: ["Billettsalget slutter 30 minutter før bassenget stenger. Garderobene er åpne 15 minutter lenger."] };
}

export function norwayAuditProgramme(values, source, name, validFrom, through) {
  const { week, entry, exceptions, notes = [], closed } = values;
  if (closed) return { closure: { from: validFrom, to: through, text: closed, url: source.url } };
  const period = { validFrom, validTo: through, notes, source };
  const hours = [{ kind: "swim", label: name, facilityOnly: true, week, ...period }];
  if (entry) hours.push({ kind: "entry", label: "Billettsalg", week: entry, ...period });
  return { hours, exceptions };
}

// Only Fyresdal's twelve visible related-article labels move between
// requests. The two forms and every other word remain in the full-page
// proof. The two current operator reads on 2026-12-31 20:19 UTC normalize
// to this one digest; no other page receives this equivalence.
function matchesFyresdalRelatedArticles($, main, text) {
  const lists = main.find(".sv-marketplace-sitevision-nkm-categories-list ul.normal");
  if (lists.length !== 2) return false;
  const forms = $(lists[0]), articles = $(lists[1]);
  if (forms.children().length !== 2 || forms.children("li").length !== 2 ||
      articles.children().length !== 12 || articles.children("li").length !== 12) return false;
  const items = articles.children("li").toArray();
  const labels = items.map(el => text($(el)));
  if (labels.some(label => !label) || new Set(labels).size !== 12) return false;
  articles.append(items.sort((a, b) => text($(a)) < text($(b)) ? -1 : text($(a)) > text($(b)) ? 1 : 0));
  return createHash("sha256").update(text(main)).digest("hex") ===
    "744605732792821cbd523138bafb3bcf779ba47c5cf323ae751ef8c9f2795ce2";
}

function edition(id, code, name, website, title, hash, through, schedule, page = website) {
  return {
    id, from, through, name, schedule, url: key => key === id ? page : undefined,
    matches: (facility, section) => facility.id === id && facility.municipalityCode === code &&
      facility.sections.length === 1 && section.id === id && section.name === name &&
      (section.website === website || id === "no-barduhallen-svommehall" && facility.operator === "Bardu kommune" &&
        section.website === "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/"),
    parse(html, source, key) {
      const stamp = oslo.format(new Date(source.checkedAt));
      const $ = load(html);
      const text = node => node.text().replace(/\s+/gu, " ").trim();
      $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
      $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
      const main = $("main").length ? $("main") : $("body");
      const body = text(main);
      const digest = createHash("sha256").update(body).digest("hex");
      if (key !== id || source.url !== page || stamp < from || stamp > through || text($("title")) !== title ||
        $("meta[http-equiv=refresh i]").length || text($("[role=alert]")) ||
        (!(Array.isArray(hash) ? hash : [hash]).includes(digest) &&
         !(id === "no-fyresdal-symjehall" && matchesFyresdalRelatedArticles($, main, text)))) {
        throw Error(id + " winter timetable or identity needs review");
      }
      return norwayAuditProgramme(schedule(), source, name, from, through);
    },
  };
}

export const norwayAuditPools = [
  edition("no-nordlysbadet", "5601", "Nordlysbadet",
    "https://www.nordlysbadet.no/",
    "Hjem - Nordlysbadet",
    "c21c5b9da0a5bc46f94b5ade5804ed2411c33d8d950d4e8c412641bf2856fa5f", "2027-01-03", alta),
  edition("no-stinta-svommehall", "4203", "Stinta svømmehall",
    "https://www.arendal.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller-og-basseng/stinta-svommehall/",
    "Stinta svømmehall - Arendal kommune",
    "c40a19dfdf362df3790b6e0e05dca82633e8406fb5b6194d30d6ee31b48f7c28", "2027-01-04", stinta),
  edition("no-folkebadet-hemnes", "3226", "Folkebadet Hemnes",
    "https://www.aurskog-holand.kommune.no/innhold/kultur-idrett-fritid/folkebad/",
    "Aurskog-Høland kommune - Svømmehaller",
    "89a400b72883ad5c9d95e6f82f50a78628ddf5f2f3600f26b225a49482ce3da4", "2027-01-31", hemnes),
  edition("no-barduhallen-svommehall", "5520", "Barduhallen svømmehall",
    "https://www.bardu.kommune.no/barduhallen.533378.no.html",
    "Offentlig bading - Bardu kommune",
    "348990dbeab8db4c1117e37c468c426fc9216ecd0899d011cfc5cd5d2328d52b", "2026-12-18", bardu,
    "https://www.bardu.kommune.no/offentlig-bading.543611.no.html"),
  edition("no-hotel-norge-pool-spa", "4601", "Hotel Norge The Pool & Spa",
    "https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa",
    "The Pool & Spa | Scandic Hotels",
    "f8272b63af4ece0aa491c8ae4f4df1d689dd184e435a3ba2688059b22beae90f", "2027-01-31", bergen),
  edition("no-hovden-badeland", "4222", "Hovden Fjellbad",
    "https://hovden.com/hovden-fjellbad",
    "Hovden Fjellbad | Hovden.com",
    "4d675d841508a8f86bd19f9d6519cba36312b655818272ed8da76ed7c15370b3", "2027-01-03", hovden),
  edition("no-tafjord-friluftsbad", "1578", "Tafjord friluftsbad",
    "https://www.fjord.kommune.no/tenester/kultur-idrett-og-fritid/tafjord-friluftsbad/",
    "Tafjord friluftsbad - Fjord kommune",
    "97be8359d1b7e132346d7404e44d61a74568566cb9a43d472334a6c60c1dbd93", "2027-01-31", tafjord),
  edition("no-ueneshallen", "4207", "Ueneshallen",
    "https://www.flekkefjord.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettsanlegg/svommehall/",
    "Svømmehall - Flekkefjord kommune",
    "1ede9833210d79099333e6cb16177da7449fff0e4a01fb7093d2bdbe50cf3bf8", "2027-01-31", uenes),
  edition("no-fyresdal-symjehall", "4032", "Fyresdal Symjehall",
    "https://www.fyresdal.kommune.no/tenester/kultur-idrett-og-fritid/symjehall",
    "Symjehall - FYRESDAL KOMMUNE",
    "3e63a8d03895b4b447f73050465c007f3460a964102fa123ace51e1b90158875", "2027-01-31", fyresdal),
  edition("no-svommehallen-gol", "3324", "Svømmehallen Gol",
    "https://gol.kommune.no/meny/kultur-fritid-og-aktivitet/offentleg-bading/",
    "Offentleg bading (Symjehallen) - Gol kommune",
    "06016ce46a46828650c38725a1d0cbf72e414585651bbef9a91279098e802fb2", "2027-01-31", gol),
  edition("no-tropicana-badeland", "3324", "Tropicana Badeland",
    "https://pers.no/tropicana-badeland/",
    "Tropicana Badeland – Pers Hotell",
    "ee6015675e3637dc5cab768e6b681f3c8688dc051a86a2f2718e5f41babbf247", "2027-01-31", tropicana),
  edition("no-grimstad-svommehall", "4202", "Grimstad svømmehall",
    "https://www.grimstad.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/",
    "Grimstad svømmehall - Grimstad kommune",
    "0c5852d9b967fd16b060812dafcd2a8a63960a9f4f01576bf81bcb415061d1d3", "2027-01-31", grimstad),
  edition("no-remmen-svommehall", "3101", "Remmen svømmehall",
    "https://www.halden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrettsanlegg/remmen-svommehall/",
    "Remmen svømmehall - Halden kommune",
    "e4a33cf70f395c071393825d73c804cd69e5b2011e4912a4d2cc391d39320a00", "2027-01-31", remmen),
  edition("no-holmestrand-svommehall", "3903", "Holmestrand svømmehall",
    "https://www.holmestrandif.no/svomming/",
    "Svømming - Holmestrand IF",
    "5453c87ee1288c42570a2f26dfbf05be6252aefc336645f9edcdc4e9c12db0f0", "2026-12-19", holmestrand),
  edition("no-sanitetsbadet-hammerfest", "5603", "Sanitetsbadet",
    "https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/",
    "Sanitetsbadet - Hammerfest kommune",
    "3f52829942fe7ca157b0a1b58585a028f086ca3eb8564c93c79870d7c518c1a8", "2026-12-18", sanitetsbadet,
    "https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/sanitetsbadet/"),
  edition("no-sunnmorsbadet-fosnavag-as", "1515", "Sunnmørsbadet Fosnavåg",
    "https://www.sunnmorsbadet.no/",
    "OPNINGSTIDER | Sunnmørsbadet",
    "d5cf07420c6017355b4fcbacf811ce9606f51b5d4ad6c4775376eb2cbe839d78", "2026-12-18", sunnmore,
    "https://www.sunnmorsbadet.no/opningstider"),
  edition("no-kongsbadet", "3401", "Kongsbadet",
    "https://www.kongsvinger.kommune.no/kultur-idrett-fritid/kongsbadet-svommehall/",
    "Kongsbadet (svømmehall) - Kongsvinger kommune",
    "9ddb18d9e711b6234aeb5418fe3265b11747bdcd4536364776c3c83782c9063b", "2027-01-31", kongsbadet),
  edition("no-kragero-resort-spa", "4014", "Kragerø Resort Spa",
    "https://www.krageroresort.no/en/spa-2/",
    "Spa og velvære | Kragerø Resort",
    "aa691fe40ed23cfe6f02b5549d2bf6b9b7ddf082733ab0860e460b9d91b17e86", "2027-01-31", kragero,
    "https://www.krageroresort.no/spa"),
  edition("no-atlanterhavsbadet", "1505", "Atlanterhavsbadet",
    "https://www.atlanterhavsbadet.no/",
    "Åpningstider - Atlanterhavsbadet",
    "aa244fdc8b591ec53613a1e78f9038733f82fd01852e626a35d015438c1c0835", "2026-12-18", atlanterhavsbadet,
    "https://www.atlanterhavsbadet.no/apningstider/"),
  edition("no-hardangerbadet", "4622", "Hardangerbadet",
    "https://www.hardangerbadet.no/",
    "Opningstider - Hardangerbadet",
    "75073fe1e06b168ed9561e602c15bb4a7c7f87291da82037ebf13514d37db1ca", "2027-01-31", hardangerbadet,
    "https://www.hardangerbadet.no/opningstider/"),
  edition("no-kvinabadet", "4227", "Kvinabadet",
    "https://kvinabadet.no/",
    "Åpningstider - Kvinabadet",
    "83fda8b86261828cd17321cd33073610bd70399871d73c7d13e30030502c6889", "2026-12-18", kvinabadet,
    "https://kvinabadet.no/informasjon/apningstider/"),
  edition("no-oyatun-svommehall", "4617", "Øyatun svømmehall",
    "https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    "Symjehallar - Kvinnherad kommune",
    "43b96ca8bb069455b28b73f7a68a1ee9dd6fc25612de303a028e9733044c2f29", "2027-01-31", oyatun),
  edition("no-lier-svommehall", "3312", "Lier svømmehall",
    "https://www.lier.kommune.no/kultur-og-fritid/lierhallen/",
    "Lierhallen svømmehall - Lier kommune",
    "7bf0ee10d73da72c4dad027eb3ff9b946a1cc8f879ca1cc3b8ec2ef52dba846c", "2026-12-18", lierhallen),
  edition("no-jorekstad-fritidsbad", "3405", "Jorekstad Fritidsbad",
    "https://jorekstad.no/",
    "Åpningstider - Jorekstad Fritidsbad Lillehammer",
    "0257f17298000f6fccd8e96b536d275faad0e5a3396dee5ac531061485b47495", "2027-01-31", jorekstad,
    "https://jorekstad.no/apningstider/"),
  edition("no-sorlandsbadet", "4225", "Sørlandsbadet",
    "https://sorlandsbadet.no/",
    "Sørlandsbadet",
    "1d9e03c107ed3efcd269a05e269c082015eee1951eddfe8977bdccc3d27c8492", "2027-01-31", sorlandsbadet),
  edition("no-fjellhamar", "3222", "Fjellhamar",
    "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/",
    "Åpningstider og priser - Lørenskog kommune",
    "972d3a4b0b02be874d1f6792371a4202b23e676bac7f0dd32af5088485d2a0cb", "2026-12-20", fjellhamar,
    "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/apningstider-og-priser/"),
  edition("no-bo-sommerland", "4020", "Bø Sommarland",
    "https://www.sommarland.no/",
    "Åpningstider for Bø Sommarland | Planlegg ditt besøk",
    "ca2602d3347f9eb90c9514d620339660aec40d7e0cb75fa4ee2c36fcf163dcd8", "2027-01-31", sommerland,
    "https://www.sommarland.no/priser-og-apningstider/apningstider"),
  edition("no-gullbringbadet", "4020", "Gullbringbadet",
    "https://www.gullbring.no/bad",
    "Gullbring Kulturanlegg | Åpningstider",
    "717d2a572a3c09519ce75f1d6090a18f4e438e735b4ff58c41bea4984ea3b2e4", "2027-01-31", gullbring,
    "https://www.gullbring.no/apningstider"),
  edition("no-furumo-svommehall", "3316", "Furumo svømmehall",
    "https://furumo-svommehall.no/",
    "Jul og nyttår 2026 - Furumo Svømmehall",
    "bb5713d8086ad5245da4582d16d26cff31f5c983e785aeb793b272bba71420d4", "2027-01-31", furumo,
    "https://furumo-svommehall.no/aktuelt/jul-nyttar-2016/"),
  edition("no-the-well", "3207", "The Well",
    "https://thewell.no/en/spa/your-spa-visit/prices-and-opening-hours/",
    "Prices and Opening Hours | The Well – Scandinavia’s Largest Spa Near Oslo | The Well",
    ["a067dfd6173ce9574acb9aa4a9fe6826ef3eb26cba79fc74318e43619c408e18","aa263df44308ef78e48e4b9c5a243424ce27ad404ef6509bf0a14e5b2074f714"], "2027-01-31", theWell),
  memberEdition("no-montebello-bad-og-trim", "0301", "Montebello bad og trim",
    "https://montebellobad.no/",
    "Åpningstider : Montebello Trimog Bad",
    "607fb97a752a5be144984cda9c7289b9e58e4d35175979b36a3898e654061d50", "2027-01-31", montebello,
    "https://montebellobad.no/apningstider/"),
  memberEdition("no-roa-bad", "0301", "Røabadet",
    "https://www.roabadet.no/",
    "Home - Røabadet - Badeland & Velvære",
    "635118eca457458f643aa3022d1f00b357fdb33f90a9dd636dff8f6ed8b9ceff", "2027-01-31", roa),
  edition("no-vestkantbadet", "0301", "Vestkantbadet",
    "https://www.sommerrohouse.com/vestkantbadet/bath-wellness/",
    "Basseng og badstue",
    "89d544c2996960a948b2944ed791a241b906bb79af1b7f6a02e12e0c321b5506", "2027-01-31", vestkantbadet),
  edition("no-mjosbadet", "3411", "Mjøsbadet",
    "https://www.ringsaker.kommune.no/tjenester/kultur-natur-og-fritid/idrett-og-friluftsliv/svommebasseng/mjosbadet-i-brumunddal",
    "Mjøsbadet i Brumunddal - Ringsaker kommune",
    "65253070ce0e48e326ab0cbf2bbc5bcc039183e6e8d7ec06ceb95f5d6526bc41", "2027-01-31", mjosbadet),
];
