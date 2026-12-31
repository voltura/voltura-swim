import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, lines, makeGroup } from "./swedish-timetable.mjs";
import { parseSeason } from "./swedish-spa-season.mjs";
import { bookVisitProductRows, canonical, only, published, shownBookVisitNode, visible } from "./swedish-day-pass-hours.mjs";

// A pass, its property's opening hours and a remaining seat are different
// things. Only a public offer with matching operator evidence qualifies.
// Keep the booking requirement and never attribute these hours to a pool.
const pass = (start, end, note) => ({ start, end, restricted: true, publicBookable: true, ...(note && { note }) });
const weekOf = day => Array.from({ length: 7 }, (_, i) => day(i));
function group(label, week, source, notes, period) {
  return { ...makeGroup({ label, kind: "swim" }, week, source), notes, facilityOnly: true, ...period };
}
function rows($, selector) {
  const block = visible($, selector);
  return block.length === 1 ? lines($, block) : [];
}
function interval(text, prefix) {
  if (!text?.startsWith(prefix)) return;
  const time = text.slice(prefix.length);
  if (!/^\d\d[.:]\d\d\s*[-–]\s*\d\d[.:]\d\d$/u.test(time)) return;
  const [slot] = clockRanges(time);
  return pass(slot.start, slot.end);
}

function brunch(channel, url, title) {
  if (!channel || !canonical(channel, url.replace("/se/", "/sv/").split("?")[0])) return;
  const heading = channel("h1");
  if (!only(heading, title) || !shownBookVisitNode(channel, heading, true)) return;
  const terms = lines(channel, heading.parent().clone().find("script,noscript,style,template,[hidden],[aria-hidden=true i],[inert]").remove().end());
  const limits = terms.filter(row => row.startsWith("Ni har tillgång till spa mellan kl "));
  if (limits.length !== 1 || !terms.some(row => /^Brunchen serveras mellan kl 12\.00 - 15\.00 på söndagar\.?$/u.test(row))) return;
  const range = limits[0].match(/^Ni har tillgång till spa mellan kl (\d\d\.\d\d - \d\d\.\d\d)\. Lån av badrock, handduk och tofflor ingår\.$/u);
  const window = range && interval(range[1], "");
  const [packageTime] = clockRanges(title);
  if (!window || window.start < packageTime.start || window.end > packageTime.end) return;
  return { ...window, note: "Spatid i söndagens brunchpaket." };
}

function djuronaset({ $, venue, source, today, previous, other, evening }) {
  // The operator names autumn and winter without precise season boundaries.
  // Limit each observation to the reviewed week, leaving spring unconfirmed.
  if (!/^(?:\d{4})-(?:0[12]|1[012])-/u.test(today) || !canonical($, source.url) ||
      !only(visible($, "main h1"), "Dagspa i Stockholms skärgård") ||
      !only(visible($, 'main a[href="' + venue.booking[0].url + '"]:contains("BOKA DAGSPA")'), "BOKA DAGSPA") ||
      !published($, "main").some(row => row.startsWith("Du behöver inte bo hos oss för ett spabesök."))) return;
  const board = rows($, 'main .prose:has(h3:contains("Dagspa höst"))');
  if (!board[0]?.includes(venue.requiredText) || board[1] !== "Dagspa höst, vinter." ||
      board[5] !== "Dagspa söndag inkl brunch, kl 10.30-15.00 & 12.00-16.00" ||
      !board[6]?.startsWith("OBS! Dagspa visas bara de datum vi har ledig kapacitet.")) return;
  const am = interval(board[2], "Förmiddag, måndag-fredag, kl. ");
  const pm = interval(board[3], "Eftermiddag, måndag-fredag, kl. ");
  const saturday = interval(board[4], "Dagspa lördag, kl ");
  if (!am || !pm || am.end > pm.start || !saturday) return;
  // The Sunday packages overlap because they include brunch. Read the
  // separate spa windows from both products, never the whole package.
  const early = brunch(other, venue.hoursCalendarUrl, "Brunch och förmiddagsspa kl 10.30 - 15.00");
  const late = brunch(evening, venue.eveningBookingUrl, "Brunch och eftermiddagsspa kl 12.00 - 16.00");
  const sunday = early && late && early.end <= late.start ? [early, late] : null;
  if (!sunday && previous?.hours?.some(item => item.week[6]?.length)) throw new Error("Missing Djurönäset Sunday spa windows");
  const validFrom = addDays(today, -weekday(today));
  const validTo = addDays(validFrom, 6);
  return { hours: [group("Dagspa", weekOf(i => i < 5 ? [am, pm] : i === 5 ? [saturday] : sunday), source,
    ["Höst- och vinterprogram. Endast lediga datum visas i bokningen."], { validFrom, validTo })] };
}

function blommenhof({ $, source }) {
  if (!only($("title"), "Med en känsla av SPA Blommenhof Hotell Nyköping - BLOMMENHOF HOTELL")) return;
  const labels = published($, "form label");
  if (!["Frukostspa", "Eftermiddagsspa"].every(name => labels.includes(name))) return;
  const morning = rows($, 'td.wsite-multicol-col:has(>h2:contains("Frukostspa"))');
  const afternoon = rows($, 'td.wsite-multicol-col:has(>h2:contains("Eftermiddagsspa"))');
  const packageTime = interval(morning[1], "Tisdag- fredag kl. ");
  const breakfast = interval(morning[4]?.replace(/^\u200b/u, ""), "Frukost : ");
  const entry = interval(morning[5], "Spaentré: ");
  const later = interval(afternoon[1], "Måndag - torsdag + söndag kl. ");
  if (!packageTime || !breakfast || !entry || !later || breakfast.start !== packageTime.start ||
      breakfast.end !== entry.start || entry.end !== packageTime.end ||
      morning[0] !== "Frukostspa" || !morning.includes("Entré till Skogens ro efter frukosten") ||
      afternoon[0] !== "Eftermiddagsspa" || !afternoon.includes("Entré till Skogens ro")) return;
  return { hours: [
    group("Frukostspa", weekOf(i => i >= 1 && i <= 4 ? [entry] : null), source, ["Spatid efter frukosten."]),
    group("Eftermiddagsspa", weekOf(i => i < 4 || i === 6 ? [later] : null), source, ["Förboka eftermiddagspaketet."]),
  ] };
}

function season({ $, venue, source, today }) {
  if (!canonical($, source.url) || !only(visible($, "h1"), "Season Spa") ||
      !visible($, 'a[href="' + venue.booking[0].url + '"]').toArray().some(node => normal($(node).text()) === "Boka dagspa") ||
      !published($, "body").some(row => row.includes(venue.requiredText))) return;
  const note = "Barn 4–13 år med förälder.";
  // The recurring accompanied-child windows have their own age policy.
  // Never turn this offer into opening hours for other guests or the hotel.
  const family = '.sp-faq details:has(summary:contains("Vilka åldersgränser och familjetider gäller?"))';
  const policy = published($, family + " .sp-answer p");
  const regular = only(visible($, family + " summary"), "Vilka åldersgränser och familjetider gäller?") &&
    policy[0] === "18-årsgräns gäller i spa. Gäster från 14 år är välkomna i målsmans sällskap." &&
    policy[1] === "Barn 4–13 år är välkomna med förälder lördag och söndag kl. 08.00–11.00 samt söndag kl. 17.00–20.00. Under vissa skollov kan andra tider gälla. Kontakta oss inför besöket för aktuell information." &&
    policy.at(-1) === "Behandlingar erbjuds från 16 år. Kontrollera familjetider och avvikelser inför besöket." &&
    (policy.length === 3 || policy.length === 4 && policy[2].startsWith("Jul och nyår 2026/2027:"));
  const ordinary = regular ? [group("Familjebad", weekOf(i => i === 6 ? [pass(480, 660, note), pass(1020, 1200, note)]
    : i === 5 ? [pass(480, 660, note)] : null), source, [note], { validFrom: "2027-01-11" })] : [];
  if (today > "2027-01-10") return ordinary.length ? { hours: ordinary } : undefined;
  const terms = published($, '.sp-faq details:has(p:contains("Jul och nyår 2026")) .sp-answer p');
  const christmasEveningsClosed = published($, "body").includes("Season Spa är stängt den 24 & 25 december kl. 17.00–20.00 båda dagarna.");
  if (terms[0] !== "18-årsgräns gäller i spa. Gäster från 14 år är välkomna i målsmans sällskap." ||
      !terms[1]?.startsWith("Barn 4–13 år är välkomna med förälder ") ||
      terms[2] !== "Jul och nyår 2026/2027: Barn är välkomna kl. 08.00–17.00 den 14 december 2026–10 januari 2027. På nyårsafton gäller kl. 08.00–11.00 för barn. Under perioden är kvällstiden kl. 17.00–20.00 från 18 år." ||
      (!christmasEveningsClosed && today <= "2026-12-25")) return;
  const day = pass(480, 1020, note);
  const evening = pass(1020, 1200, "Endast från 18 år.");
  const times = group("Jul och nyår", weekOf(() => [day, evening]), source,
    ["Familje- och kvällstider. Välj en ledig tid i bokningen."],
    { validFrom: christmasEveningsClosed ? "2026-12-14" : "2026-12-26", validTo: "2027-01-10" });
  // Do not infer the hours between the two reported New Year's Eve windows.
  return { hours: [times, ...ordinary], exceptions: [
    // The operator may retire the completed Christmas notice while the New
    // Year programme remains in force. Do not recertify the old days.
    ...(christmasEveningsClosed ? [{ from: "2026-12-24", to: "2026-12-25", kind: "swim", label: times.label, intervals: [day] }] : []),
    { from: "2026-12-31", to: "2026-12-31", kind: "swim", label: times.label, intervals: [pass(480, 660, note), evening] },
  ] };
}

function propertyHours({ venue, source }, label, week, notes) {
  const hoursSource = { url: venue.factsUrl, checkedAt: source.checkedAt };
  return { hours: [group(label, week, hoursSource, notes)], bookingSource: source, hoursSource };
}

function mosseberg(context) {
  const { $, other } = context;
  if (!other || !only($("title"), "Dagspa paket / Mössebergs Kurort") ||
      !only(other("title"), "VÅRT SPA / Mössebergs Kurort")) return;
  const offer = rows($, 'main .block:has(h1:contains("Spaentré"))');
  if (offer[0] !== "Spaentré" ||
      offer[1] !== "I spaentrén ingår tillgång till SPA Mösseberg, gymentré samt lån av badrock, handduk och tofflor." ||
      !offer.includes("Välkommen att boka på 0515-432 00!") || offer.at(-1) !== "BOKA") return;
  const board = rows(other, 'main .text:contains("Ordinarie öppettider")');
  if (board[0] !== "Ordinarie öppettider:" ||
      !board.includes("*Stora blå kan vara abonnerad vissa tider under vardagarna, se schema nedan.") ||
      !published(other, "main").includes("Övriga tider är poolen öppen för våra boende och daggäster.")) return;
  const midweek = interval(board[1], "Måndag-torsdag ");
  const weekend = interval(board[2], "Fredag-lördag ");
  const sunday = interval(board[3], "Söndag ");
  if (!midweek || !weekend || !sunday) return;
  return propertyHours(context, "SPA Mösseberg", weekOf(i => [i < 4 ? midweek : i === 6 ? sunday : weekend]),
    ["Ordinarie öppettider för spa. Förboka entré. Stora Blå kan vara abonnerad."]);
}

function marstrand(context) {
  const { $, venue, source, other } = context;
  if (!canonical($, source.url.replace("/se/", "/sv/")) || !canonical(other, venue.factsUrl) ||
      !only(visible(other, "main h1"), "Kontrasternas Spa")) return;
  const link = $('a[href="/se/extras/38ada265-e593-4f1d-b8e3-364eeefac9ac"]');
  if (link.length !== 1 || !shownBookVisitNode($, link, true) || !only(link.find("h2"), venue.requiredText) ||
      !lines($, link)[1]?.startsWith("Från ")) return;
  const board = rows(other, 'main p:contains("Öppettider:")');
  if (board.length !== 5 || board[0] !== "Öppettider:" || board[3] !== "Receptionen är bemannad från 08.00" ||
      board[4] !== "Åldersgräns: 12 år") return;
  const regular = interval(board[1], "Söndag-torsdag ");
  const weekend = interval(board[2], "Fredag & lördag ");
  if (!regular || !weekend) return;
  return propertyHours(context, "Kontrasternas Spa", weekOf(i => [i === 4 || i === 5 ? weekend : regular]),
    ["Öppettider för spa. Välj en ledig dagspatid i bokningen. Receptionen är bemannad från kl. 08.00."]);
}

const ystadListing = "https://booking.ysb.se/se/standalone-extras";
const creekUrl = "https://booking.ysb.se/se/extras/b049c3a4-df18-4873-87be-5a4461f027ad";
const ystadNewYear = "https://booking.ysb.se/se/extras/65b167c3-7293-448d-9b22-f62d74fb10a3";

// These products are already checked for visit details. A direct booking URL
// can outlive an offer, so also read the operator's current day-pass listing.
export async function collectYstadPasses(venue, today, fetchOfficial, trySource) {
  const read = url => trySource(url, () => fetchOfficial(url));
  const offer = url => venue.visitPages?.some(page => page.url === url && page.linkedFrom === ystadListing &&
    (!page.validTo || page.validTo >= today)) ? read(url) : undefined;
  const [list, creek, newYear] = await Promise.all([read(ystadListing), offer(creekUrl), offer(ystadNewYear)]);
  return { list, creek, newYear };
}

function ystad({ $, venue, source, today, previous, other }) {
  if (!other?.list || !other.creek || !canonical($, source.url) ||
      !only(visible($, "article h1"), venue.requiredText) ||
      !only(visible($, 'article a[href="' + ystadListing + '"]'), "Boka dagspa")) return;
  const list = load(other.list);
  if (!canonical(list, ystadListing.replace("/se/", "/sv/"))) return;
  const terms = (html, url, title) => {
    const link = list('a[href="' + new URL(url).pathname + '"]');
    if (!html || !shownBookVisitNode(list, link, true) || !only(link.find("h2"), title)) return [];
    return bookVisitProductRows(load(html), url.replace("/se/", "/sv/"), title);
  };
  // Only The Creek explicitly identifies all seven days. The site's
  // breakfast, brunch and ordinary Pool Club hours do not name weekdays.
  const day = terms(other.creek, creekUrl, "The Creek Experience Day 10:00 - 16:00");
  const summer = "Utomhuspoolen på innergården inkluderas inte under sommarperioden 16 Juni till 17 augusti.";
  const age = "På Lido Club & Spa är det 16-årsgräns.";
  if (!day.includes("• Lido Club & Spa kl. 10:00 - 16:00. (" + summer + ")") ||
      !day.includes("• Bokningsbart måndag-söndag.") || !day.includes(age) ||
      !day.includes("För garanterad plats förboka ditt besök.")) return;
  const hoursSource = { url: creekUrl, checkedAt: source.checkedAt };
  const hours = [{ ...group("The Creek Experience Day", weekOf(() => [pass(600, 960)]), hoursSource,
    ["Spatid i dagspapaketet. Från 16 år. Innergårdens utomhuspool ingår inte 16 juni–17 augusti."]), weeklyBookingSlots: true }];
  if (today <= "2026-12-31") {
    const night = terms(other.newYear, ystadNewYear, "New Year's - Pool Club Edition");
    if (night.some(row => row.endsWith("Cheers to 2027!")) && night.includes("- Lido Club & Spa klockan 20:30-00:30") &&
        night.includes("- Endast tillgänglig : Nyårsafton / kvällsspa") && night.includes(age) &&
        night.includes("Det är ej möjligt att ta emot drop in-gäster.")) {
      // The half-hour after midnight is part of the previous evening's
      // booking. Do not offer it as a new New Year's Day arrival.
      const note = "Förbokat nyårspass kl. 20.30–00.30. Från 16 år.";
      hours.push(group("Nyårsafton – Pool Club Edition",
        weekOf(i => i === 3 ? [pass(1230, 1440, note)] : i === 4 ? [{ start: 0, end: 30, restricted: true, note }] : null),
        { url: ystadNewYear, checkedAt: source.checkedAt }, [note], { validFrom: "2026-12-31", validTo: "2027-01-01" }));
    } else if (previous?.hours?.some(item => item.source.url === ystadNewYear) && !other.newYear) {
      throw Error("Missing Ystad New Year pass");
    }
  }
  return { hours, hoursSource, bookingSource: source, reservationOnly: true };
}

const programmes = {
  "ystad-saltsjobad": ystad,
  djuronaset,
  "blommenhof-skogens-ro": blommenhof,
  "season-spa-ekero": season,
  "mossebergs-kurort-spa": mosseberg,
  "marstrands-havshotell-kontrasternas-spa": marstrand,
};

export function parseSwedishDayProgramme($, venue, source, today, other, previous, evening) {
  const result = programmes[venue.id]?.({ $, venue, source, today, other, previous, evening });
  if (result) return result;
  if (previous?.hours?.some(item => !item.validTo || item.validTo >= today)) {
    throw new Error("Missing public spa programme for " + venue.name);
  }
  return parseSeason($, venue, source, today);
}
