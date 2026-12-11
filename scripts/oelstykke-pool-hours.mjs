import { createHash } from "node:crypto";
import { load } from "cheerio";

export const oelstykkeId = "dk-oelstykke-svoemmehal";
export const oelstykkeUrl = "https://www.egedalkommune.dk/mit-liv/kultur-fritid-og-idraet/idraetsanlaeg-og-svoemmehaller/oelstykke-svoemmehal";
const from = "2026-12-11";
const to = "2027-01-17";
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const tidy = text => text.replace(/\s+/gu, " ").trim();
const fail = part => { throw Error(`Ølstykke ${part} changed or could not be verified; re-review`); };

// Pin the visible text of the operator's four reviewed schedule panels, not
// HTML, IDs, surrounding prices, or server metadata. This rejects added rows,
// duplicate holiday clauses and newly qualified school/age rules.
const reviewedPanels = new Map([
  ["Åbningstider", "4a22122edc8bd385f743e3a74fdcda30db5e7595ceba854f4d1f39b9d1448150"],
  ["Helligdage og øvrige lukkedage", "3c447672cfa64855884fda459a89aae8b2f7d89d1d45da2d3ece81c1d2c52b1c"],
  ["Åbningstider i skoleferierne", "e3b9f86a91d2051c6207f714a061ca0d0d6076f07760475cde9c2f1516b5af01"],
  ["Information skolesvømning", "e8462061212fa4d372f644118154c33f14c7b2f5a7b7abffb176992d64fed21d"],
]);
const water = "Opkald fra vandet sker 15 minutter før svømmehallen lukker.";
const tickets = "Billetsalget lukker 45 minutter før svømmehallen.";
const weekday = /mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag/iu;
const date = /\b\d{1,2}\s*(?:[./-]\s*\d{1,2}|\.\s*(?:december|januar))|\buge\s*\d|juledag|juleaften|nytår|i dag|i morgen/iu;
const clock = /\bkl\.?\s*\d|(?<!\d)\d{1,2}[.:]\d{2}(?!\d)/iu;
const bareRange = /^(?:kl\.?\s*)?\d{1,2}(?:[.:]\d{2})?\s*[–—-]\s*\d{1,2}(?:[.:]\d{2})?(?:\s*(?:timer|[.]))?$/iu;
const operation = /lukke|lukni|åben|åbent|åbner|åbning|svømmetid|billetsalg|adgang|aflys|genåbn|ændr/iu;
const urgent = /midlertidig\p{L}*\s+(?:lukket|lukning)|(?:hallen|svømmehallen|bassinet|bassinerne)\s+(?:(?:er|holder|forbliver)\s+)?(?:ferie)?lukket|ændrede?\s+(?:åbnings|svømme)tider|(?:svømning|offentlig badning)\s+(?:er\s+)?aflyst|(?:ingen|ikke)\s+offentlig\s+(?:svømning|badning|adgang)/iu;
const blocks = "main, article, aside, section, div, p, ul, li, dd, dt, td, caption, h1, h2, h3, h4, h5, h6, bui-accordion, bui-accordion-item";
const heading = "h1,h2,h3,h4,h5,h6";
const notice = "article,aside,section,[role=alert]";
const otherService = /motionsrum|fitness|gym(?:met)?|bibliotek|rådhus|genbrugsstation/iu;
const swimming = /svømme|svømning|bassin|badning|billetsalg/iu;
const own = ($, element) => tidy(element.contents().filter((_, child) => child.type === "text" ||
  (child.type === "tag" && !$(child).is(blocks) && !$(child).find(blocks).length)).text());

function nearbyHeadings(element, scope) {
  const result = [];
  const nearest = element.closest(notice);
  const boundary = nearest.length ? nearest.get(0) : scope;
  // A date can be in an immediately preceding heading-only wrapper. Look
  // through only a few ancestors inside the same notice, not across cards.
  for (let part = element, depth = 0; part.length && part.get(0) !== boundary && depth < 4; part = part.parent(), depth++) {
    const sibling = part.prev();
    if (!sibling.length || sibling.is(notice)) continue;
    const heads = sibling.is(heading) ? sibling : sibling.find(heading);
    if (heads.length === 1 && tidy(sibling.text()) === tidy(heads.text())) result.push(tidy(heads.text()));
  }
  if (nearest.length) {
    const first = nearest.children().first();
    const heads = first.is(heading) ? first : first.find(heading);
    if (heads.length === 1 && tidy(first.text()) === tidy(heads.text())) result.push(tidy(heads.text()));
  }
  return result.join(" ");
}

function verify($, source) {
  $("script,style,template,[hidden],[aria-hidden=true i]").remove();
  $("br").replaceWith(" ");
  const canonical = $("link[rel=canonical]"), main = $("main");
  if (canonical.length !== 1 || canonical.attr("href") !== oelstykkeUrl.replace("www.", "") ||
      main.length !== 1 || main.find("h1").length !== 1 ||
      tidy(main.find("h1").text()) !== "Ølstykke Svømmehal" ||
      !tidy(main.text()).includes("Stadionvej 14")) fail("identity");

  const panel = title => {
    const matches = main.find("h3").filter((_, el) => tidy($(el).text()) === title);
    const parent = matches.parent("bui-accordion-item");
    if (matches.length !== 1 || parent.length !== 1) fail(title);
    return parent;
  };
  const reviewed = new Set();
  for (const [title, hash] of reviewedPanels) {
    const part = panel(title);
    if (createHash("sha256").update(tidy(part.text())).digest("hex") !== hash) fail(title);
    reviewed.add(part.get(0));
  }
  const sale = panel("Billetpriser");
  const rule = sale.find("p").filter((_, el) => tidy($(el).text()).endsWith(tickets + " " + water));
  if (rule.length !== 1 || !tidy(sale.text()).includes(tickets + " " + water)) fail("independent ticket and water rules");

  const pool = panel("Svømmehallens bassiner");
  const warmPool = "Varmtvandsbassinet er forbeholdt babyer og ældre, børn kun i følgeskab af en voksen +16.";
  if (pool.find("li").filter((_, el) => tidy($(el).text()) === warmPool).length !== 1) fail("warm-water access");

  const adjacentAlert = main.prev('[role="alert"], [aria-live="assertive"]')
    .add(main.next('[role="alert"], [aria-live="assertive"]'));
  for (const scope of main.add(adjacentAlert)) {
    const content = $(scope);
    for (const node of content.add(content.find(blocks + ",[role=alert]"))) {
      const element = $(node);
      if (reviewed.has(node) || element.parents().toArray().some(parent => reviewed.has(parent))) continue;
      const text = own($, element);
      const context = nearbyHeadings(element, scope);
      const combined = text + " " + context;
      // Do not mistake explicitly named gym or civic-service notices for
      // pool hours, but never let one excuse a stated pool change.
      if (otherService.test(combined) && !swimming.test(combined)) continue;
      if (urgent.test(text) || (text && (
        (operation.test(text) && (date.test(combined) || weekday.test(combined) || clock.test(combined))) ||
        ((clock.test(text) || bareRange.test(text)) && (operation.test(context) || date.test(context)))
      ))) fail("competing operational notice");
    }
  }
  const checkedAt = new Date(source?.checkedAt);
  if (!Number.isFinite(checkedAt.getTime()) || source.url !== oelstykkeUrl) fail("source");
  const checked = dayFormat.format(checkedAt);
  if (checked < from || checked > to) fail("review window");
}

const hall = [[[390,600]], [[900,1080]], [[390,720]], [[900,1080]], [[390,600],[900,1080]], [[420,720]], [[600,960]]];
const closed = ["2026-12-24","2026-12-25","2026-12-31","2027-01-01"];
const unknown = "2026-12-26";

export function parseOelstykkeHours(html, source) {
  verify(load(html), source);
  const group = (kind, label, before, notes) => ({
    kind, label, source, validFrom: from, validTo: to,
    week: hall.map(day => day.map(([start, end]) => ({ start, end: end - before }))),
    notes, ...(kind === "swim" && { facilityOnly: true }),
  });
  const swim = group("swim", "Offentlig svømning", 15, [
    "Tiderne viser, hvornår du skal op af vandet. De særskilte voksentider tirsdag og torsdag kl. 20.00–22.00 (+16 ifølge tabellen) er ikke medregnet. Kommunen beskriver torsdag aften som rolig svømning for personer over 16 år, uden vipper og skumlegetøj.",
    "Der kan være skolesvømning i 25-meterbassinet. Det varme bassin er forbeholdt babyer og ældre; børn skal være sammen med en voksen (+16 ifølge kommunen).",
    "Kommunens juleliste siger «Juledag» uden at præcisere 2. juledag. Tiden 26. december er ikke bekræftet. Se svømmehallens side for akutte driftsændringer.",
  ]);
  const entry = group("entry", "Seneste indgang", 45, ["Indgang og billetsalg lukker begge 45 minutter før hallen."]);
  return { hours: [swim, entry], exceptions: [swim, entry].flatMap(({ kind, label }) => [
    ...closed.map(day => ({ kind, label, from: day, to: day, intervals: [] })),
    { kind, label, from: unknown, to: unknown, unconfirmed: true },
  ]) };
}
export const oelstykkePool = { id: oelstykkeId, url: oelstykkeUrl, parse: parseOelstykkeHours };
