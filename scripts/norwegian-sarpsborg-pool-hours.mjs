import { load } from "cheerio";

const id = "no-sarpsborg-svommehall";
const page = "https://www.sarpsborg.com/kultur-og-fritid/sarpsborg-svommehall/";
// The same holiday notice appears in the municipal opening-hours portal, whose
// adjacent 2026 school-week day/date pairs identify this Christmas edition.
const from = "2026-12-11";
const through = "2027-01-03";
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = value => value.replace(/\s+/gu, " ").trim();
const text = ($, node) => clean($(node).clone().find("br").replaceWith(" ").end().text());
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

const expected = [
  ["p", "Merk at billettluka stenger 1 time før svømmehallens stengetid."],
  ["h2", "Åpningstider i julen:"],
  ["p", "19. desember: Stengt på grunn av arrangement"],
  ["p", "23. desember stenger Sarpsborghallen kl. 12.00. Det holdes helt stengt 24. desember - 26. desember, i tillegg til 31. desember og 1. januar."],
  ["h2", "Vanlige åpningstider:"],
  ["p", "Mandag: Fellesbad alle aldre* 15.00 - 18.00."],
  ["p", "Tirsdag: Morgenbad 06.15 - 08.00 Fellesbad alle aldre* 15.00 - 18.00 Fellesbad alle aldre* 20.00 - 22.00 (SIL trener også i anlegget fra 16.00 – 18.00)"],
  ["p", "Onsdag: Fellesbad alle aldre* 15.00 - 18.00 (SIL trener også i anlegget fra 16.00 – 18.00)"],
  ["p", "Torsdag: Morgenbad 06.15 til 08.00 Fellesbad alle aldre* 15.00 - 17.00 Fellesbad voksne 19.00 - 22.00 (Merk: Aldersgrense 18 år)"],
  ["p", "Fredag: Pensjonistbad 14.45 - 16.00 (Merk: Aldersgrense 62 år) Fellesbad alle aldre* 16.00 - 22.00 (SIL trener også i anlegget fra 16.00 – 18.00)"],
  ["p", "Lørdag: Fellesbad alle aldre* 11.00 - 16.00"],
  ["p", "Søndag: Fellesbad alle aldre* 11.00 - 15.00"],
  ["p", "* Barn under 12 år må ha med seg en voksen person som er 18 år eller eldre. Nedre aldersgrense for å være i svømmehallen uten en voksenperson er 12 år. Dette forutsetter at barna er svømmedyktige."],
  ["p", "De opplyste tidene angir hvor lenge hallen er åpen. Alle badende gjester må forlate bassenget senest 15 minutter før stengetid. Billett må kjøpes senest en time før stengetid."],
  ["p", "Det tas forbehold om at publikumstiden kan bli redusert eller fjernet enkelte helger på grunn av arrangementer. Det blir informert om dette på denne siden."],
  ["p", "OBS: Svømmehallen er sommerstengt fra og med 15. juni, hele juli, til og med 16. august // SIL har svømmetreninger i forbindelse med enkelte av fellesbadene."],
];
const hallHours = [
  [[900,1080]], [[375,480],[900,1080],[1200,1320]], [[900,1080]], [[375,480],[900,1020]],
  [[960,1320]], [[660,960]], [[660,900]],
];
const fullClosures = ["2026-12-19", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
const edited = /(?:midlertidig\w* stengt|stengt inntil videre|(?:ingen|ikke) offentlig (?:svømming|bading)|opphørte? åpningstider|(?:endrede?|nye) åpningstider)/iu;
const timing = /(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag|\bkl\.\s*\d|\b\d{1,2}[./-]\d{1,2}\b|\d{1,2}\.\s*(?:desember|januar)|i dag|i morgen)/iu;
const action = /(?:stengt|stenger|lukket|lukker|(?<![\p{L}\p{M}])åp(?:en|ent|ne|ner)(?![\p{L}\p{M}])|billett\p{L}*|(?:svømming|bading) avlyst)/iu;
const ignore = new Set([expected[15][1]]);

function competing($, scope, approved) {
  const block = "h1,h2,h3,h4,h5,h6,p,li,aside,[role=alert],div";
  for (const node of scope.add(scope.find(block)).toArray()) {
    const element = $(node);
    if (node === approved || element.parents().toArray().includes(approved)) continue;
    // Keep an inline statement intact, and separately consider a dated heading and its first body block.
    const fragments = element.contents().filter((_, x) => x.type === "text" ||
      (x.type === "tag" && !$(x).is(block) && !$(x).find(block).length));
    const direct = clean(fragments.text());
    if (!direct || ignore.has(direct)) continue;
    const follower = element.is("h1,h2,h3,h4,h5,h6") ? element.next().first() : $();
    const combined = direct + (follower.is("p,div,li,aside") && !follower.find(block).length && follower.get(0) !== approved ? " " + text($, follower.get(0)) : "");
    if (edited.test(combined) || (timing.test(combined) && action.test(combined))) return true;
  }
  return false;
}

export const sarpsborgPool = {
  id, through, url: candidate => candidate === id ? page : undefined,
  parse(html, source, candidate) {
    const timestamp = new Date(source?.checkedAt ?? "");
    const day = Number.isFinite(timestamp.getTime()) ? localDay.format(timestamp) : "";
    const fail = part => { throw new Error("Sarpsborg " + part + " changed; re-review"); };
    if (candidate !== id || source?.url !== page || day < from || day > through) fail("edition");
    const $ = load(html);
    $("[hidden], [aria-hidden=true i], template, script, style, [style*='display:none'], [style*='display: none']").remove();
    const content = $("article#readspeaker");
    const primary = text($, content.children("h1").get(0));
    const title = clean($("title").text());
    const primaryTitle = "Sarpsborg kommune - Sarpsborg svømmehall";
    if (content.length !== 1 || content.children("h1").length !== 1 || primary !== "Sarpsborg svømmehall" ||
        title !== primaryTitle || $('meta[property="og:title"]').length !== 1 ||
        $('meta[property="og:title"]').attr("content") !== primaryTitle) fail("identity");
    const normal = content.find("h2").filter((_, node) => text($, node) === "Vanlige åpningstider:");
    const holiday = content.find("h2").filter((_, node) => text($, node) === "Åpningstider i julen:");
    const anchor = normal.parent();
    if (normal.length !== 1 || holiday.length !== 1 || anchor.get(0) !== holiday.parent().get(0) ||
        !same(anchor.children().toArray().map(node => [node.name, text($, node)]), expected)) fail("timetable");
    const site = content.closest(".articlespace");
    if (site.length !== 1 || competing($, site, anchor.get(0)) ||
        competing($, $("body").children("aside,[role=alert]"), anchor.get(0))) fail("operational notice");

    const make = (kind, label, cutoff, attributes = {}) => ({
      kind, label, source, notes: [], validFrom: from, validTo: through,
      week: hallHours.map(periods => periods.map(([start, end]) => ({ start, end: end - cutoff }))),
      ...attributes,
    });
    const swim = make("swim", "Offentlig svømming", 15, {
      facilityOnly: true,
      notes: [
        "Viser morgenbad og fellesbad for alle aldre. Voksenbad (torsdag) og pensjonistbad (fredag) har egne aldersgrenser og er ikke med.",
        "Barn under 12 år må ha med en voksen på minst 18 år. Barn fra 12 år som kommer alene må være svømmedyktige.",
        "Klubben trener samtidig med enkelte fellesbad. Tidene bekrefter ingen ledig bane eller bestemt basseng.",
        "23. desember stenger hallen kl. 12.00. Offentlig åpningstid den dagen er ikke oppgitt.",
      ],
    });
    const entry = make("entry", "Billettluke og inngang", 60);
    return {
      hours: [swim, entry],
      exceptions: [
        ...fullClosures.flatMap(date => [swim, entry].map(({ kind, label }) => ({ kind, label, from: date, to: date, intervals: [] }))),
        ...[swim, entry].map(({ kind, label }) => ({ kind, label, from: "2026-12-23", to: "2026-12-23", unconfirmed: true })),
      ],
    };
  },
};
