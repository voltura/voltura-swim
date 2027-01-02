import { load } from "cheerio";

const base = "https://rudersdal.dk/kultur-og-fritid/svoemmehaller/";
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const from = "2026-12-11", until = "2027-01-17";
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const xmasHeading = "Åbningstider i julen 2026";
const cases = {
  "dk-birkeroed-svoemmehal": {
    slug: "birkeroed", name: "Birkerød Svømmehal", address: "Bistrupvej 9, 3460 Birkerød. Svømmehallen ligger 50 meter fra Idrætscenteret.",
    waterBefore: 30,
    rows: ["08.00 - 10.00", "06.00 - 15.30", "06.00 - 08.00", "06.00 - 11.00", "12.00 - 15.30",
      "Lukket for offentlig svømning", "07.00 - 11.00, 15.00 - 18.00"],
    extraHead: ["Varmtvandsbassin", "Aqua-fitness"],
    extra: [["08.00 - 9.30", "---"], ["06.00 - 09.30", "10.15 - 11.00"], ["06.00 - 07.30", "---"],
      ["06.00 - 10.30", "10.15 - 11.00"], ["Lukket for offentlig svømning", "---"],
      ["Lukket for offentlig svømning", "---"], ["07.00 - 10.30, 15.00 - 17.30", "---"]],
    holidayClosed: "Birkerød svømmehal holder lukket:",
    holidayClosedLines: ["D. 24/12 til og med d. 26/12", "D. 28/12 til og med d. 01/01", "Der er ingen Aquafitness fra d. 18/12-03/01"],
    holidayOpenLines: ["D. 21/12, kl. 08.00-14.00", "D. 22/12, kl. 06.00-14.00", "D. 23/12, kl. 08.00-14.00", "D. 27/12, KL. 08.00-16.00."],
    holidayTicket: "BEMÆRK! Billetsalget lukker en time før svømmehallens lukketid.",
    holidayEntry: {21: [480, 780], 22: [360, 780], 23: [480, 780], 27: [480, 900]},
    repairNotice: "BEMÆRK! Grundet reparation af det gamle bassin, er der desværre væsentlig færre offentlige svømmetider, fordi al svømning nu udelukkende skal foregå i det nye bassin.",
    extraNote: "Det gamle bassin er lukket for reparation. Se særskilte tider for varmtvandsbassinet og aquafitness på hallens side.",
  },
  "dk-rundforbi-svoemmehal": {
    slug: "rundforbi", name: "Rundforbi Svømmehal", address: "Egebækvej 118-120, 2850 Nærum.",
    waterBefore: 15,
    rows: ["06.30 - 12.00; 14.00 - 17.00", "06.30 - 10.00", "06.30 - 12.00; 15.00 - 19.30", "06.30 - 10.00",
      "06.30 - 12.00", "08.00 - 16.00", "08.00 - 16.00"],
    extraHead: ["Aqua fitness (familie bassinet kan derfor være optaget i tidsrummet)"],
    extra: [["10.00 - 10.45"], ["08.30 - 09.15"], ["---"], ["---"], ["10.00 - 10.45"], ["---"], ["---"]],
    holidayClosed: "Rundforbi Svømmehal holder ferielukket:",
    holidayClosedLines: ["D. 24/12 - 26/12", "D. 31/12 - 01/01", "Der er ingen Aquafitness d. 23/12 - 03/01"],
    holidayOpenLines: ["D. 21/12 - 23/12, kl. 06.30-12.00", "D. 27/12 - 30/12, kl. 08.00-16.00."],
    holidayTicket: "BEMÆRK! Billetsalget lukker en time inden svømmehallen lukketid.",
    holidayEntry: {21: [390, 660], 22: [390, 660], 23: [390, 660], 27: [480, 900], 28: [480, 900], 29: [480, 900], 30: [480, 900]},
    extraNote: "Se hallens side for aquafitness i familiebassinet og forhindringsbane i 25-meterbassinet. Åbningstiderne bekræfter ikke en fri bane.",
  },
};

const tidy = text => text.replace(/\s+/gu, " ").trim();
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const fail = part => { throw new Error(`Rudersdal ${part} changed or could not be verified; re-review`); };
const one = ($, scope, selector, text) => {
  const match = scope.find(selector).filter((_, node) => tidy($(node).text()) === text);
  if (match.length !== 1) fail(text);
  return match;
};
const sourceUrl = config => base + config.slug + "-svoemmehal";
const policy = minutes => `Vi gør opmærksom på at indgangen lukker en time før, og opkald fra bassinerne sker ${minutes} minutter før de anførte tider.`;

const noticeNodes = "article, aside, section, div, p, li, dd, dt, td, caption, h1, h2, h3, h4, h5, h6";
const timed = /\b(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag|uge\s+\d+|kl\.\s*\d|\d{1,2}[./-]\d{1,2}|\d{1,2}\.\s*(?:december|januar)|i dag|i morgen)\b/iu;
const noPublicSwim = /(?:ingen|ikke)\s+offentlig\s+(?:svømning|badning|adgang)/iu;
const operation = /lukket|lukker|lukning|åbner|åbent|åbningstid|svømmetid|billetsalg|aflys|genåbn|ændr/iu;
const urgent = /midlertidig\w*\s+(?:lukket|lukning)|(?:hallen|svømmehallen|bassinet|bassinerne)\s+(?:(?:er|holder|forbliver)\s+)?(?:ferie)?lukket|(?:i dag|pt\.)\s+lukket|ændrede?\s+(?:åbnings|svømme)tider|(?:svømning|offentlig badning)\s+(?:er\s+)?aflyst/iu;
const oldPoolDetails = [
  "Sommerens reparationsarbejde med udskiftning af knækkede fliser i det gamle bassin i Birkerød Svømmehal har afdækket en tværgående revne i betonen i bassinets bund. Revnen er markant og eksterne eksperter er i gang med at klarlægge de underliggende betonskader, inden bassinet kan åbne igen. Resultaterne af undersøgelserne foreligger i løbet af efteråret, hvorefter der kan tages beslutning om det videre forløb.",
  "Den længerevarende lukning af Birkerød Svømmehals ene bassin, vil desværre få konsekvenser for brugerne af svømmehallen. Kommunen har været i dialog med de berørte foreninger, og har udarbejdet en plan for fordelingen af svømmetider, så de forskellige behov bedst mulig kan blive imødekommet. Det betyder desværre væsentlig færre offentlige svømmetider, fordi al svømning nu udelukkende skal foregå i det nye bassin.",
  "Der er fortsat mulighed for at svømme i Rundforbi Svømmehal, som ikke er påvirket af nedlukningen. Her er der åbent alle ugens dage.",
];
function verifyNoCompetingNotice($, main, xmas, regular, repair, config) {
  for (const node of main.add(main.find(noticeNodes))) {
    const element = $(node);
    if ([xmas, regular].some(block => block.get(0) === node || element.parents().toArray().includes(block.get(0)))) continue;
    // Keep direct text/inline markup and separately inspect descendant blocks.
    // This also catches a notice in a bare div, table cell, or alert article.
    const text = tidy(element.contents().filter((_, child) => child.type === "text" ||
      (child.type === "tag" && !$(child).is(noticeNodes) && !$(child).find(noticeNodes).length)).text());
    // A standalone date heading often scopes the immediately following
    // paragraph. Only transfer context between adjacent siblings in the
    // same notice container, never across articles or through the page.
    const heading = element.is("p") && element.closest("article, aside, section").length &&
      element.prev("h2, h3, h4, h5, h6");
    const precedingDate = heading && timed.test(tidy(heading.text()));
    if (!text || !(urgent.test(text) || noPublicSwim.test(text) ||
      ((timed.test(text) || precedingDate) && operation.test(text)))) continue;
    if (text === "Her kan du se, hvor der er planlagt stævner i svømmehallerne, som gør at svømmehallen er lukket." &&
        element.parents("article").toArray().some(article => $(article).find("h3").filter((_, h) =>
          tidy($(h).text()) === "Stævner i svømmehallen").length === 1)) continue;
    if (config.repairNotice && text === "Tjek altid vores åbningstider inden du begiver dig afsted. Tilmeld dig vores SMS-service, hvis du vil informeres om evt. ændrede åbningstider." &&
        element.closest("article").get(0) === repair) continue;
    if (config.repairNotice && oldPoolDetails.includes(text) &&
        element.closest("article").find("h2").filter((_, h) => tidy($(h).text()) === "Reparation af bassin").length === 1) continue;
    fail("competing operational notice");
  }
}

function verifyPage(html, source, config) {
  const checkedAt = new Date(source?.checkedAt);
  if (!Number.isFinite(checkedAt.getTime()) || source.url !== sourceUrl(config)) fail("source");
  const checked = dayFormat.format(checkedAt);
  if (checked < from || checked > until) fail("edition");
  const $ = load(html);
  $("[hidden], [aria-hidden=true i], template, script, style").remove();
  const canonical = $("link[rel=canonical]"), main = $("main");
  if (canonical.length !== 1 || canonical.attr("href") !== source.url || main.length !== 1) fail("identity");
  one($, main, "h1", config.name);
  one($, main, "header p", config.address);
  const xmasHeadingMatches = main.find("h2").filter((_, node) => tidy($(node).text()) === xmasHeading);
  // Both municipal sites removed the completed December holiday notice on
  // January 2. Accept only the explicit ordinary current edition from that
  // date, with unchanged table, identity, cutoffs and operational safeguards.
  const ordinaryOnly = checked >= "2027-01-02" && xmasHeadingMatches.length === 0;
  const xmas = ordinaryOnly ? xmasHeadingMatches : one($, main, "h2", xmasHeading).closest("article");
  const regular = one($, main, "h2", "Åbningstider").closest("article");
  if (regular.length !== 1 || (!ordinaryOnly && (xmas.length !== 1 || regular.get(0) === xmas.get(0)))) fail("timetable blocks");
  const first = (ordinaryOnly ? regular : xmas).parent().children("article").slice(0,
    (ordinaryOnly ? 1 : 2) + (config.repairNotice ? 1 : 0));
  if ((!ordinaryOnly && first.first().get(0) !== xmas.get(0)) || first.last().get(0) !== regular.get(0)) fail("adjacent timetable notice");
  if (main.find("h2, h3").filter((_, node) => /åbningstider|juletider|juleferie/iu.test(tidy($(node).text()))).length !== (ordinaryOnly ? 1 : 2)) {
    fail("competing timetable heading");
  }
  if (!ordinaryOnly) {
    const expectedHoliday = [xmasHeading, config.holidayClosed, config.holidayClosedLines.join(" "),
      "Svømmehallen har dog åbent:", config.holidayOpenLines.join(" "), config.holidayTicket].join(" ");
    const lists = xmas.find("ul").toArray().map(node => $(node).children("li").toArray().map(li => tidy($(li).text())));
    if (tidy(xmas.text()) !== expectedHoliday || !same(lists, [config.holidayClosedLines, config.holidayOpenLines])) fail("dated holiday notice");
  }

  const cols = ["Ugedag", "Svømmehal", ...config.extraHead];
  const expectedRows = [cols, ...days.map((day, i) => [day, config.rows[i], ...config.extra[i]])];
  const table = regular.find("table");
  const rows = table.find("tr").toArray().map(node => $(node).children("th, td").toArray().map(cell => tidy($(cell).text())));
  if (table.length !== 1 || !same(rows, expectedRows) ||
      tidy(regular.text()) !== ["Åbningstider", policy(config.waterBefore), ...expectedRows.flat()].join(" ")) fail("ordinary timetable and cutoffs");
  const repair = config.repairNotice ? first.eq(ordinaryOnly ? 0 : 1).get(0) : undefined;
  if (config.repairNotice && one($, main, "p", config.repairNotice).closest("article").get(0) !== repair) {
    fail("repair notice");
  }
  verifyNoCompetingNotice($, main, xmas, regular, repair, config);
  return ordinaryOnly;
}

const minute = value => {
  const [hours, minutes] = value.split(".").map(Number);
  return hours * 60 + minutes;
};
const range = ([start, end]) => ({ start, end });
const week = (config, before) => config.rows.map(line => line.startsWith("Lukket") ? [] :
  line.split(/[,;]\s*/u).map(part => part.split(" - ").map(minute)).map(([start, end]) => range([start, end - before])));
const holidayDates = [
  ...Array.from({ length: 11 }, (_, i) => "2026-12-" + (i + 21)), "2027-01-01", "2027-01-02", "2027-01-03",
];
const override = (group, date, intervals) => ({ kind: group.kind, label: group.label, from: date, to: date,
  ...(intervals === null ? { unconfirmed: true } : { intervals }) });

export function parseRudersdalPool(html, source, id) {
  const config = cases[id];
  if (!Object.hasOwn(cases, id)) fail("venue");
  const ordinaryOnly = verifyPage(html, source, config);
  const group = (kind, label, before, notes) => ({
    kind, label, source, validFrom: from, validTo: until, week: week(config, before), notes,
    ...(kind === "swim" && { facilityOnly: true }),
  });
  const swim = group("swim", "Offentlig svømning", config.waterBefore, [config.extraNote,
    "I julen viser kommunen hallens og billetsalgets tider, men ikke et særskilt sluttidspunkt i vandet. Se hallens side før besøget."]);
  const entry = group("entry", "Indgang og billetsalg", 60, []);
  return { hours: [swim, entry], exceptions: holidayDates.filter(date => !ordinaryOnly || date < "2027-01-02").flatMap(date => {
    // The operator does not say the ordinary pool-evacuation rule applies in
    // the holiday edition. Do not copy regular hours, hall close or last entry
    // into the positive swim group. Jan 2–3 are not in the dated public rows.
    const interval = date.startsWith("2026") && config.holidayEntry[Number(date.slice(-2))];
    const missing = date === "2027-01-02" || date === "2027-01-03";
    return [override(swim, date, interval || missing ? null : []),
      override(entry, date, interval ? [range(interval)] : missing ? null : [])];
  }) };
}

export const rudersdalPools = Object.entries(cases).map(([id, config]) => ({
  id, url: sourceUrl(config), parse: parseRudersdalPool,
}));
