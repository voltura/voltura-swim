import { load } from "cheerio";

const hallPage = "https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/";
const decemberPage = "https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/aktuelt/desember-i-porsgrunn-2026/";
const firstDay = "2026-12-11";
const lastOrdinaryDay = "2026-12-31";
const lastDatedDay = "2027-01-01";
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const swimLabel = "Publikumsbading";
const entryLabel = "Siste innslipp ikke oppgitt";
const heading = "h1,h2,h3,h4,h5,h6";
const noticeBlocks = heading + ",p,li,aside,div,section,td,[role=alert]";
const tidy = text => text.replace(/\s+/gu, " ").trim();
const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right);

const twoHours = "Badetid er to timer fra du løser billett.";
const babies = "Babyer/småbarn og andre som har behov for bleie, skal alltid ha på seg badebleie og godkjent badetruse i basseng. Dette fås kjøpt i kiosken i svømmehallen.";
const hair = "Langt hår skal settes i hårstrikk, evnt. bruke badehette.";
const weekend = "Lørdag og søndag kl. 11.00 – 17.00";
const closureText = "Svømmehallene er stengt | 1. nyttårsdag, skjærtorsdag, langfredag, påskeaften 1. og 2. påskedag, Kr. Himmelfartsdag, 1. mai, 17. mai, pinseaften, 1. og 2. pinsedag, julaften 1. og 2. juledag og nyttårsaften.";
const closedDates = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", lastDatedDay];
const holidayText = "23. Desember. Kjølnesbadet: Servering av gløgg og pepperkaker. Åpent fra kl. 06.15-16.00";
const slot = (start, hallEnd) => ({ start, end: hallEnd - 15 });
const evening = [slot(960, 1260)], weekendSlots = [slot(660, 1020)];
const kjolnes = {
  id: "no-kjolnesbadet",
  title: "Kjølnesbadet",
  name: /kj[øo]lnesbadet|porsgrunnshallen/iu,
  week: [evening, evening, [slot(375, 690), ...evening], evening, evening, weekendSlots, weekendSlots],
  text: [
    "Kjølnesbadet | Mandag – fredag kl. 16.00 – 21.00 | " + weekend,
    "Badstue er åpen.",
    "Aktivitet Tirsdager | Spinning kl. 16.30 – 17.00 | Vi senker syklene ned i vannet og trår til, passer for alle. Kun 10 plasser. | Vannaerobic kl. 17.30 – 18.15 | Gøy time med høy intensitet!",
    "Aktiviteter onsdager",
    "Morgenbad onsdager fra kl.06.15 – 11.30.",
    "Aktivitet torsdager | Spinning kl. 16.30 – 17.15 | Vi senker syklene ned i vannet og trår til, passer for alle. Kun 10 plasser. | Vannaerobic kl. 17.30 – 18.15 | Gøy time med høy intensitet!",
    "Aktivitet lørdager og søndager | Hinderløype settes ut hver lørdag og søndag.",
    "Generell info om besøk i badet",
    twoHours,
    "Varmere vann i bane 8 og 9 på lørdager og søndager frem til påske.",
    babies, hair,
    "Barn under 10 år må være i følge med svømmedyktig voksen over 16 år. Den voksne må være i vannet med barnet hele tiden. | Alle må opp av bassenget senest 15. minutter før stengetid.",
    "Vaktnummer Porsgrunnshallen: 950 74 022",
  ],
};
const stridsklev = {
  id: "no-stridsklevhallen",
  title: "Svømmehallen på Stridsklev",
  name: /stridsklev/iu,
  week: [evening, [], [], [], evening, weekendSlots, weekendSlots],
  text: [
    "Bassenget holder ca.34 grader. Finnes plaskebasseng, barnebasseng og stort basseng (16,7x12,5).",
    "Stridsklevhallen er åpen for publikum.",
    "Mandag og fredag kl. 16.00 – 21.00 | " + weekend + " | Alle må opp av bassenget senest 15 minutter før stengetid.",
    "Barnevennlig varmtvannsbasseng. | " + twoHours,
    "Stengt tirsdag, onsdag og torsdag",
    "Aktivitet mandager", "Vanngymnastikk kl. 16.15 – 17.00",
    "Et lavterskel aktivitetstilbud for alle! Fokus på mobilitet og bevegelse til hyggelige rytmer. | Vel møtt!",
    babies, hair, "Badstue er åpen!", "Vaktnummer Stridsklevhallen: 902 70 004",
  ],
};
const fail = part => { throw new Error("Porsgrunn public timetable: " + part + " changed; re-review"); };

function inspect(html, title, edition) {
  const $ = load(html ?? "");
  $("[hidden],[aria-hidden=true i],script,style,template,noscript,[style*='display:none'],[style*='display: none']").remove();
  $("br").replaceWith("\n");
  const lines = node => $(node).text().split("\n").map(tidy).filter(Boolean).join(" | ");
  const article = $("main#mainContent > article");
  const content = article.find("#articleContent");
  if (article.length !== 1 || content.length !== 1 || article.find("h1").length !== 1 ||
      lines(article.find("h1")) !== title || tidy($("title").text()) !== title + " - Porsgrunn kommune" ||
      article.find("time").length !== 1 || lines(article.find("time")) !== edition) fail("page identity or edition");
  return { $, article, content, lines };
}

const operation = /(?:stengt|stenger|lukket|lukker|holder\s+åpent|(?:^|[^\p{L}])åpner|åpent\s+(?:fra|til|kl)|åpningstid|siste\s+(?:innslipp|inngang|billett)|billettsalget|avlys|utgår|kun\s+(?:for|utleie)|ikke\s+(?:åpent|tilgjengelig)|(?:ingen|ikke|uten)\s+(?:publikumsbad(?:ing)?|folkebad|offentlig\s+(?:svømming|bading))|innstilt|\b(?:[01]?\d|2[0-4])(?:[.:][0-5]\d)?\s*[-–—]\s*(?:[01]?\d|2[0-4])(?:[.:][0-5]\d)?\b)/iu;

// A municipal youth-centre event is not a pool notice, even at the same site.
const youthOnly = text => /\bstridsklev\s+fritidssenter\b/iu.test(text) &&
  !/kj[øo]lnesbadet|porsgrunnshallen|stridsklevhallen|svømmehall|badet|bading|basseng/iu.test(text);

function verifyCommonNotices(page, venue, ignoredBlocks) {
  const { $, article, content, lines } = page;
  // A local edit inside one venue block must not stale its sibling. Shared
  // alert text is conservative: apply it to both unless it names only one.
  const sibling = venue === kjolnes ? stridsklev : kjolnes;
  const excluded = new Set(ignoredBlocks);
  const scope = article.add($("main#mainContent").children().not("article"))
    .add($("body [role=alert],body aside"));
  const skip = node => excluded.has(node) || $(node).parents().toArray().some(parent => excluded.has(parent));
  for (const node of scope.add(scope.find(noticeBlocks)).toArray()) {
    if (skip(node)) continue;
    const element = $(node);
    const direct = tidy(element.contents().filter((_, x) => x.type === "text" ||
      (x.type === "tag" && !$(x).is(noticeBlocks) && !$(x).find(noticeBlocks).length)).text());
    if (!direct) continue;
    const next = element.next().first();
    const nearby = element.is(heading) && next.is("p,div,li,aside") && !skip(next.get(0))
      && !next.find(noticeBlocks).length ? lines(next) : "";
    const prev = element.prev().first();
    const context = prev.is(heading) && !skip(prev.get(0)) && !element.find(noticeBlocks).length ? lines(prev) : "";
    const claim = context + " " + direct + " " + nearby;
    if (!youthOnly(claim) && operation.test(claim) && (!sibling.name.test(claim) || venue.name.test(claim))) fail("visible operational notice");
  }
  // Also examine unwrapped text between the named venue blocks. No new
  // headings are boundaries: only the two reviewed venue titles and Priser are.
  if (content.contents().toArray().some(node => node.type === "text" && tidy(node.data))) fail("unwrapped notice");
}

function verifyHall(html, venue) {
  const page = inspect(html, "Svømmehall", "20.10.2026");
  const { content, lines } = page;
  const children = content.children().toArray();
  const anchors = [kjolnes.title, stridsklev.title, "Priser"].map(title => {
    const found = children.flatMap((node, i) => node.name === "h2" && lines(node) === title ? [i] : []);
    if (found.length !== 1) fail("section headings");
    return found[0];
  });
  const [first, second, prices] = anchors;
  if (!(first < second && second < prices)) fail("section order");

  const intro = content.children(".ingress");
  if (intro.length !== 1 || lines(intro) !== "Åpningstider og priser i svømmehallene i Porsgrunn 2026.") fail("published 2026 scope");
  const local = venue === kjolnes ? children.slice(first + 1, second) : children.slice(second + 1, prices);
  // Treat all reviewed local text, including neighbouring activity and timing
  // notes, as the edition. An inserted visible callout cannot be silently ignored.
  if (!equal(local.map(lines).filter(Boolean), venue.text)) fail(venue.title + " section");

  // A new callout inside the sibling section may explicitly name this hall.
  const otherText = venue === kjolnes ? stridsklev.text : kjolnes.text;
  const other = venue === kjolnes ? children.slice(second + 1, prices) : children.slice(first + 1, second);
  for (let i = 0; i < other.length; i++) {
    const current = lines(other[i]);
    if (!current || otherText.includes(current)) continue;
    const context = [current, lines(other[i - 1]), lines(other[i + 1])].join(" ");
    if (!youthOnly(context) && venue.name.test(context) && operation.test(current)) fail("cross-venue operational notice");
  }

  const shared = children.slice(prices + 1);
  const closure = shared.filter(node => node.name === "p" && lines(node) === closureText);
  if (closure.length !== 1) fail("shared holiday closures");
  const reviewedPriceNotes = new Set([
    "Billettpriser svømmehaller fra 2. januar 2026",
    "Studenter og honnør samme pris som barn. | Ledsager med ledsagerbevis kommer gratis inn. | Barn under 3 år, gratis.",
    "For årskort gjelder perioden fra dato kortet er stemplet og ett år fram i tid.",
    "Klippekort selges i svømmehallene i åpningstiden og har en varighet på 2 år.",
  ]);
  verifyCommonNotices(page, venue, [
    intro.get(0), ...children.slice(first, prices), ...closure,
    ...shared.filter(node => node.name === "p" && reviewedPriceNotes.has(lines(node))),
  ]);
}

function verifyDecember(html) {
  const { $, article, content, lines } = inspect(html, "Desember i Porsgrunn 2026", "01.12.2026");
  // Only Kjølnes is a swimming venue in this article. The similarly named
  // Stridsklev fritidssenter entry is a youth centre, not the swimming hall.
  const opening = content.children("p").toArray().filter(node => lines(node) === holidayText);
  const area = article.add($("main#mainContent").children().not("article")).add($("body [role=alert],body aside"));
  const mentions = [...new Set(area.add(area.find(noticeBlocks)).toArray())].filter(node => {
    const element = $(node);
    const text = tidy(element.contents().filter((_, x) => x.type === "text" ||
      (x.type === "tag" && !$(x).is(noticeBlocks) && !$(x).find(noticeBlocks).length)).text());
    if (!text) return false;
    if (kjolnes.name.test(text) || /svømmehall(?:ene|en)?/iu.test(text)) return true;
    const date23 = /\b23\s*\.\s*(?:desember|des\b|12\b)/iu;
    const prev = element.prev().first();
    const context = prev.is(heading) ? lines(prev) : "";
    const claim = context + " " + text;
    return !youthOnly(claim) && operation.test(text) && date23.test(claim);
  });
  if (opening.length !== 1 || mentions.length !== 1 || mentions[0] !== opening[0]) fail("23 December notice");
  const next = $(opening[0]).next().first();
  const prior = $(opening[0]).prev().first();
  if (![prior, next].every((node, index) => node.is("p") && new RegExp("^" + [22, 24][index] + "\\. desember\\.", "iu").test(lines(node)))) {
    fail("23 December surrounding notices");
  }
}

export const porsgrunnPools = [kjolnes, stridsklev].map(venue => ({
  id: venue.id,
  through: lastDatedDay,
  url: candidate => candidate === venue.id ? hallPage : undefined,
  ...(venue === kjolnes ? { extraUrl: decemberPage } : {}),
  parse(html, source, candidate, decemberHtml) {
    const now = new Date(source?.checkedAt ?? "");
    const checkedDay = Number.isFinite(now.getTime()) ? oslo.format(now) : "";
    if (candidate !== venue.id || source?.url !== hallPage || checkedDay < firstDay || checkedDay > lastDatedDay) fail("review window");
    verifyHall(html, venue);
    const exceptions = closedDates.map(date => ({ kind: "swim", label: swimLabel, from: date, to: date, intervals: [] }));
    if (venue === kjolnes) {
      verifyDecember(decemberHtml);
      exceptions.unshift({ kind: "swim", label: swimLabel, from: "2026-12-23", to: "2026-12-23", intervals: [slot(375, 960)] });
    }
    const group = { source, validFrom: firstDay, validTo: lastOrdinaryDay };
    return {
      hours: [
        { ...group, label: swimLabel, kind: "swim", facilityOnly: true, week: structuredClone(venue.week), notes: [
          "Gjelder svømmehallen generelt, ikke et bestemt basseng eller en bestemt bane.",
          "Alle må opp av vannet 15 minutter før stengetid. Badetiden er maksimalt to timer fra billettkjøp.",
        ] },
        // An unknown gate hides positive walk-up matches without obscuring
        // published water times or explicitly closed dates.
        { ...group, label: entryLabel, kind: "entry", week: Array(7).fill(null), notes: [] },
      ],
      exceptions,
      ...(venue === kjolnes ? { hoursSupplement: { ...source, url: decemberPage } } : {}),
    };
  },
}));
