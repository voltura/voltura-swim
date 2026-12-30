import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, lines, makeGroup } from "./swedish-timetable.mjs";

export const kallbadhusetHoursUrl = "https://hotelskansen.se/kontakta-oss/oppettider/";
const privateEventUrl = "https://hotelskansen.se/calendar/stark-genom-klimakteriet-forelasning-med-monika-bjorn/";
const privateDate = "2027-02-06";
const clock = String.raw`(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})`;
const regular = new RegExp("^Externa gäster måndag[-–]fredag " + clock + " samt lördag[-–]söndag " + clock + " i mån av plats[.]?$", "iu");
const dated = /^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s+(december|januari):\s*(.+)$/iu;
const editionRules = { pause: [13, 14, 15, 16, 17, 18, 19], holiday: [23, 24, 25, 31, 1] };

export function parseBastadKallbadhuset($, venue, source, today, support, previous) {
  const title = $("main h3").filter((_, el) => normal($(el).text()) === "KALLBADHUSET");
  if (title.length !== 1 || $("link[rel=canonical]").attr("href") !== kallbadhusetHoursUrl) {
    throw new Error("Missing Båstad Kallbadhuset source identity");
  }
  const siblings = title.nextUntil("h1,h2,h3,h4");
  const paragraphs = siblings.filter("p");
  const nested = siblings.filter("div").find("p");
  const matches = lines($, paragraphs.first()).map(row => regular.exec(row)).filter(Boolean);
  if (matches.length !== 1) throw new Error("Missing public Kallbadhuset opening hours");
  const workdays = clockRanges(matches[0][1]), weekend = clockRanges(matches[0][2]);
  if (workdays?.length !== 1 || weekend?.length !== 1 ||
      [...workdays, ...weekend].some(r => r.start >= r.end)) throw new Error("Invalid Kallbadhuset opening hours");
  const group = makeGroup(venue.groups[0], [...Array(5).fill(workdays), weekend, weekend], source);
  const exceptions = [];
  const modified = $('meta[property="article:modified_time"]').attr("content")?.match(/^(20\d{2}-\d{2}-\d{2})T/u)?.[1];
  const edition = modified?.match(/^(20\d{2})-12-(\d{2})$/u);
  const lateEdition = Boolean(modified && modified >= "2026-12-30" && modified <= "2027-01-31");
  const reviewedWinter = edition?.[1] === "2026" || lateEdition;
  const options = [["En liten paus före jul:", editionRules.pause], ["Jul och nyår:", editionRules.holiday]];
  for (const [head, days] of options) {
    const p = paragraphs.filter((_, el) => normal($(el).find("strong").first().text()).toLowerCase() === head.toLowerCase());
    if (!p.length) continue;
    const rows = lines($, p);
    // This reviewed edition is dated by the source metadata and exact December 2026 calendar.
    // Unknown future editions fail closed rather than treating a repeat of these rows as annual.
    if (!reviewedWinter || p.length !== 1 ||
      head === "Jul och nyår:" && !rows.some(row =>
        /gäller för externa gäster, inte övernattande hotellgäster/iu.test(row) ||
        /^Ovanstående tider gäller för gäster som besöker oss över dagen[.]$/iu.test(row))) {
      if (today > "2027-01-01" && reviewedWinter) continue;
      throw new Error("Unverified Kallbadhuset holiday edition");
    }
    const found = new Set();
    for (const row of rows.filter(line => /^\d/u.test(line))) {
      // The late-December edition additionally advertises a separate sauna
      // event outside the published hours for day visitors. It is not a
      // statement of generally available public opening hours.
      if (lateEdition && head === "Jul och nyår:" &&
          row === "2/1 är det gemensam bastu på kallbadhuset mellan 17.30-19.00") continue;
      const match = row.match(dated);
      const spans = match && /^stängt[.]?$/iu.test(match[4]) ? [] : match && clockRanges(match[4]);
      if (!match || !spans || spans.length > 1 || spans.some(r => r.start >= r.end)) throw new Error("Invalid Kallbadhuset holiday row");
      const first = Number(match[1]), last = Number(match[2] ?? match[1]);
      const january = match[3].toLowerCase() === "januari";
      if (last < first || last - first > 6) throw new Error("Invalid Kallbadhuset holiday range");
      for (let d = first; d <= last; d++) {
        if (!days.includes(d) || january !== (d === 1) || found.has(d)) throw new Error("Unexpected Kallbadhuset holiday date");
        found.add(d);
        const date = (january ? "2027-01-" : "2026-12-") + String(d).padStart(2, "0");
        if (date >= today) addOverride(exceptions, group, date, spans);
      }
    }
    // The operator removes elapsed dates. Do not lose or infer any
    // unelapsed date, even if a partial table happens to include today.
    const remaining = days.filter(d => (d === 1 ? "2027-01-01" : "2026-12-" + String(d).padStart(2, "0")) >= today);
    if (remaining.some(d => !found.has(d))) throw new Error("Incomplete Kallbadhuset holiday schedule");
  }
  // The directly dated December 30 operator update lists two exact
  // January private reservations. Clip only the public (not hotel) window.
  const reservations = paragraphs.add(nested).filter((_, node) => lines($, $(node))[0] === "Avvikande öppettider:");
  const januaryReservations = reservations.toArray().flatMap(node => lines($, $(node))).filter(row => /^\d{1,2} januari: Abonnerat/u.test(row));
  if (januaryReservations.length) {
    if (!lateEdition || reservations.length !== 1 ||
        !januaryReservations.every(row => ["14 januari: Abonnerat 16.00-19.00", "18 januari: Abonnerat 12.00-14.00"].includes(row)) ||
        new Set(januaryReservations).size !== januaryReservations.length)
      throw Error("Unverified January Kallbadhuset reservation");
    for (const row of januaryReservations) {
      const date = row.startsWith("14") ? "2027-01-14" : "2027-01-18";
      if (date < today) continue;
      const [cut] = clockRanges(row);
      const [opening] = workdays;
      const windows = [{ start: opening.start, end: Math.min(opening.end, cut.start) },
        { start: Math.max(opening.start, cut.end), end: opening.end }].filter(window => window.start < window.end);
      if (cut.start < opening.end && cut.end > opening.start) addOverride(exceptions, group, date, windows);
    }
  }
  const notices = [];
  if (lateEdition) {
    const notes = lines($, paragraphs);
    if (today <= "2026-12-31" && notes.includes("På nyårsafton den 31/12 så kostar entré till kallbadhuset 175:-.")) {
      notices.push({ from: "2026-12-31", to: "2026-12-31", url: source.url, text: "Nyårsafton: Entré 175 kr." });
    }
    if (today <= "2027-01-06" && notes.includes("Onsdagen den 6/1 är det inga barntider på kallbadhuset.")) {
      notices.push({ from: "2027-01-06", to: "2027-01-06", url: source.url, text: "Den 6 januari är det inga barntider på kallbadhuset." });
    }
  }
  if (today <= privateDate) {
    const privateRows = paragraphs.add(nested).filter((_, node) =>
      $(node).find("strong").toArray().some(el => normal($(el).text()) === "6 februari:"));
    if (privateRows.length) {
      const row = privateRows.first();
      const links = row.find("a[href]").toArray().map(node =>
        String($(node).attr("href")).split("?")[0]);
      const proof = lines($, row).find(line =>
        /^6 februari: Abonnerat 11[.]00[–-]12[.]30 med anledning av .Ett salt dopp. med Monika Björn,/u.test(line));
      const eventProof = support?.("link[rel=canonical]").attr("href") === privateEventUrl &&
        lines(support, support("main p")).some(line => /\b5 februari 2027\b/u.test(line)) &&
        lines(support, support("main h2, main h3, main h4, main p")).some(line =>
          /^LÖRDAG 6 FEBRUARI [–-] ETT SALT VINTERDOPP$/iu.test(line));
      if (privateRows.length !== 1 || !proof || !links.includes(privateEventUrl)) {
        throw new Error("Unverified dated Kallbadhuset reservation");
      }
      if (!eventProof || weekend[0].start >= 660 || weekend[0].end <= 750) {
        if (previous?.exceptions?.some(row => row.from === privateDate && row.to === privateDate &&
          row.label === group.label && row.kind === group.kind && row.intervals?.length === 2)) {
          throw new Error("Could not reverify dated Kallbadhuset reservation");
        }
        exceptions.push({ from: privateDate, to: privateDate, label: group.label, kind: group.kind, unconfirmed: true });
      } else {
        addOverride(exceptions, group, privateDate,
          [{ start: weekend[0].start, end: 660 }, { start: 750, end: weekend[0].end }]);
      }
    }
  }
  if (previous?.exceptions?.some(old => old.to >= today && !exceptions.some(row => row.from === old.from))) {
    throw new Error("Could not reverify current Kallbadhuset holiday hours");
  }
  return { hours: [group], exceptions, notices };
}
