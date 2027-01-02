import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";

export const oppkokDirectory = "https://www.oppkokbadstue.no/";
const valldal = "https://valldalfjordhotell.no/tilbud_og_pakker/oppkok-badstue/";
const oslo = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from = "2026-12-30", through = "2027-01-31";
const privateOnly = "Kun privat booking: du/din gruppe har badstua alene";

// The directory says "Privat & felles" at Molde fjordhotell but the
// booking page says private only. Goma and Nausta show late sessions
// beyond the advertised close. Wait for consistent evidence at all three.
const reviewed = [
  ["andalsnes","Åndalsnes","1539","Rauma"],
  ["drammen","Drammen","3301","Drammen","Privat booking for kr 600,-, eller fellesbadstue for opp til 6 personer"],
  ["elnesvagen","Elnesvågen","1579","Hustadvika"],
  ["geiranger","Geiranger","1525","Geirangerfjorden"],
  ["kviltorp-camping","Kviltorp camping","1506","Molde"],
  ["lubbenes","Lubbenes","1506","Molde"],
  ["nordlandet","Nordlandet","1505","Kristiansund"],
  ["padelsenteret","Padelsenteret","1506","Molde","Fellesbadstue eller privat booking for hele gruppen"],
  ["sagafjord","Sagafjord","1520","Sæbø / Hjørundfjorden"],
  ["valldal","Valldal","1578","Fjord kommune"],
  ["villsaugarden","Villsaugården","1573","Smøla"],
];

const fail = reason => { throw Error("OPPKOK: " + reason + ", preserving previous access and hours"); };
const text = element => element.text().replace(/\s+/gu," ").trim();
const clock = "06.00 – 23.00";
const lubbenes = "lubbenes";
const lubbenesBooking = "https://minside.periode.no/booking/rI4ilDCKBFEZCvpOOksR/xZoF7cTVpBImFAOKtMVV";
// Independently clicked calendar dates 31 Dec and 1–5 Jan show the
// operator's 22:30–24:00 reservation although its ordinary prose says
// 06–23. Unknown applies only to the reviewed edition, never closure.
// Preserve the old timing evidence and do not call this an hours refresh.
const lubbenesWithdrawal = () => [{from:"2026-12-31",to:through,kind:"swim",unconfirmed:true}];

function document(html,title,url) {
  const $ = load(html);
  const canonical = $("link[rel=canonical i]");
  if ($("head title").length !== 1 || text($("head title")) !== title ||
      $("meta[http-equiv=refresh i],base[href]").length || canonical.length > 1 ||
      canonical.length && canonical.attr("href") !== url) fail("unexpected document");
  $("script,style,svg,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,el) => /(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test(el.attribs.style)).remove();
  if ($("main").length !== 1 || text($("[role=alert]")) ||
      /stengt|avvikende|midlertidig|unntak|julaften|nyttår|endret åpningstid|vedlikehold/iu.test(text($("body"))))
    fail("operating notice needs review");
  return $;
}

function checkDirectory(html,path,name,town,shared) {
  const $ = document(html,"OPPKOK Badstue — Fjordbadstuer langs norskekysten",oppkokDirectory);
  const directory = $("main section#badstuer");
  if (directory.length !== 1 || !text(directory.find("p").first()).endsWith(
    "Book privat for din gruppe eller bli med på fellesbadstue – åpent hver dag fra 06.00 til 23.00."))
    fail("daily hours missing");
  const link = directory.find("article h3 a").filter((_,el) => el.attribs.href === path);
  const card = link.closest("article");
  const modes = card.find("a[href]").filter((_,el) => el.attribs.href !== path);
  const offers = modes.toArray().map(el => text($(el)));
  if (link.length !== 1 || text(link) !== name || card.length !== 1 ||
      text(link.parent().next("span")) !== town ||
      text(card.find("span").first()) !== (shared ? "Privat & felles" : "Privat") ||
      card.find("span").filter((_,el) => text($(el)) === clock).length !== 1 ||
      !same(offers,shared ? ["Fellesbadstue","Privat booking"] : ["Book her"]) ||
      modes.toArray().some(el => !el.attribs.href.startsWith("https://minside.periode.no/booking/")) ||
      path === "/badstuer/" + lubbenes && modes.attr("href") !== lubbenesBooking)
    fail("venue card or booking type changed");
}

function checkBooking(html,url,name,town,offer,allowLubbenesConflict,today) {
  const $ = document(html,name + " — OPPKOK Badstue",url);
  const heading = $("main h1");
  const details = heading.parent();
  const lines = details.children("ul").children("li").toArray().map(el => text($(el)));
  const hours = $("main p").filter((_,el) => text($(el)) === "Åpningstid");
  const modes = $('main [aria-label="Velg fellesbadstue eller privat booking"]');
  if (heading.length !== 1 || text(heading) !== "Book tid i " + name + " her" ||
      !text(details.children("p").first()).endsWith(" · " + town) ||
      !same(lines.slice(0,3),["Økten varer i 90 minutter","Åpen fra " + clock,offer ?? privateOnly]) ||
      hours.length !== 1 || text(hours.next("p")) !== clock ||
      modes.length !== (offer ? 1 : 0) ||
      offer && !same(modes.find("button").toArray().map(el => text($(el))),["Fellesbadstue","Privat booking"]))
    fail("booking terms or hours changed");
  // Periode's count of available seats is transient. Do not copy it or
  // infer a recurring session from the chosen day's available times.
  const body = text($("main"));
  const outside = [...body.matchAll(/(\d\d):(\d\d)–(\d\d):(\d\d)/gu)].filter(([,h,m,end,n]) =>
    +h * 60 + +m < 360 || +end * 60 + +n > 1380);
  if (!outside.length) return false;
  const late = $("main a[href]").filter((_,el) => el.attribs.href === lubbenesBooking + "/" + today + "/22:30");
  const direct = $("main a[href]").filter((_,el) => el.attribs.href === lubbenesBooking && text($(el)) === "Book her");
  if (allowLubbenesConflict && outside.every(([clock]) => clock === "22:30–24:00") &&
      late.length === 1 && direct.length === 2 &&
      late.attr("aria-label") === "Book kl. 22:30 — Ledig for privat booking" &&
      text(late).replace(/\s+/gu,"") === "22:30–24:00Ledigforprivatbooking") return true;
  fail("slot outside stated hours");
}

function programme(source,shared) {
  const label = shared ? "Badstue med forhåndsbestilling" : "Privat leie av badstuen";
  const note = shared ? "Fellesbadstue og privat leie. Se kalenderen for ledige økter." :
    "Kun privat leie. Du eller gruppen din har badstuen alene.";
  const hours = [{
    label,kind:"swim",facilityOnly:true,validFrom:from,validTo:through,source,
    week:Array.from({length:7},() => [{start:360,end:1380,restricted:true}]),
    notes:[note,"Åpningstidene gjelder badstuen. Hver bestilling varer i 90 minutter."],
  }];
  const exceptions = ["2026-12-31","2027-01-01"].map(day => ({from:day,to:day,kind:"swim",unconfirmed:true}));
  return {hours,exceptions,hoursSupplement:{url:oppkokDirectory,checkedAt:source.checkedAt}};
}

export function oppkokRoute(facility,section,now) {
  const row = reviewed.find(([slug]) => facility.id === "no-oppkok-" + slug);
  if (!row || oslo.format(now) < from || oslo.format(now) > through) return;
  const [slug,name,code,town,offer] = row;
  const path = "/badstuer/" + slug;
  const url = new URL(path,oppkokDirectory).href;
  const website = slug === "valldal" ? valldal : url;
  const id = facility.id;
  const shared = Boolean(offer);
  const access = shared ? "bookingRequired" : "privateHire";
  if (facility.municipalityCode !== code || facility.name !== "OPPKOK " + name || facility.upcoming ||
      facility.sections.length !== 1 || section.id !== id || section.name !== facility.name ||
      section.website !== website || section.spaSource !== website || section.environment !== "indoor" ||
      !section.reservationOnly || section.memberSwimming || section.booking.length !== 1 ||
      section.booking[0].url !== website || section.closure || section.holidays.length || section.notices.length ||
      section.nonPublicAccess && section.nonPublicAccess !== access ||
      slug === lubbenes && (facility.operator !== "OPPKOK" || section.address != null ||
        !same(section.location,[62.7413984,7.2203316]))) return;
  const source = section.sources.hours;
  const blank = source.url === website && source.checkedAt === "" && !section.sources.hoursSupplement &&
    !section.hours.length && !section.exceptions.length;
  const withdrawn = slug === lubbenes && same(section.exceptions,lubbenesWithdrawal());
  if (!blank) {
    const expected = programme(source,shared);
    if (source.url !== url || !(Date.parse(source.checkedAt) <= +now) || section.nonPublicAccess !== access ||
        !same(section.sources.hoursSupplement,expected.hoursSupplement) ||
        !same(section.hours,expected.hours) || !withdrawn && !same(section.exceptions,expected.exceptions)) return;
  }
  return {
    id,through,url:key => key === id ? url : undefined,extraUrl:oppkokDirectory,sharedSupplement:true,
    parse(html,proof,key,extraHtml) {
      const today = oslo.format(new Date(proof.checkedAt));
      if (key !== id || proof.url !== url || today < from || today > through) fail("wrong venue or date");
      checkDirectory(extraHtml,path,name,town,shared);
      const conflict = checkBooking(html,url,name,town,offer,slug === lubbenes && !blank,today);
      if (conflict) return {hours:[],exceptions:lubbenesWithdrawal()};
      // A late slot may simply no longer be free. Absence of that booking
      // does not resolve the already verified recurring contradiction.
      if (withdrawn) fail("Lubbenes booking conflict requires a new reviewed edition");
      return programme(proof,shared);
    },
    applyAccess(target) { target.nonPublicAccess = access; },
  };
}

// Same public shared programme retained beneath independently dated inventory.
export const oppkokSharedProgramme158=source=>programme(source,true);
