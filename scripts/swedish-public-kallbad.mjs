import { normal } from "./stockholm.mjs";
import { holidayDates } from "../src/availability.ts";
import { addOverride, bookingHidden, clockRanges, emptyWeek, fullClock, lines, makeGroup, publicHolidays, weekdays } from "./swedish-timetable.mjs";

const lysekil = "https://lysekilkallbadhus.se/bastu/";
const ulricehamn = "https://www.ulricehamnskallbad.se/bad/";
const canonical = ($, source, url) => source.url === url && $('link[rel="canonical"]').attr("href") === url;
const named = ($, title) => $("h4.et_pb_toggle_title").filter((_, x) => normal($(x).text()) === title)
  .parent().children(".et_pb_toggle_content");

// The operator defines "summer and major holidays" without boundary dates.
// Only the Wednesday column is identical in both programmes. The second
// column includes a truncated time, so leave all Sunday times unknown.
export function burgsvikPublicSauna($, _venue, source) {
  const block = $("p:contains('Lågsäsong')").filter((_, node) => !$(node).closest(bookingHidden).length).parent();
  const prices = $("table:contains('Vuxna')").filter((_, table) => !$(table).closest(bookingHidden).length);
  const fees = prices.toArray().map(table => lines($, $(table).find("tr").eq(1).children("td")).join(" "));
  const board = lines($, block.clone().find(bookingHidden).remove().end());
  const low = board.indexOf("Lågsäsong");
  const high = board.indexOf("Högsäsong (sommar + storhelger)");
  if (!canonical($, source, "https://burgsvikshavsbastu.se/") || $('link[rel=canonical]').length !== 1 ||
      block.length !== 1 || !fees.length || fees.some(row => !/^Vuxna \d{1,3} kr$/u.test(row)) ||
      board[low - 1] !== "Nya allmänna bastutider gäller från 10/5" || high !== low + 5 ||
      board[low + 1] !== "Onsdag Söndag" || board[high + 1] !== "Onsdag Söndag" ||
      !board[high + 5]?.startsWith("Dam 20") || !board[high + 6]?.startsWith("Familjetid")) {
    throw Error("Missing Burgsvik public sauna programmes");
  }
  let end = 0;
  const labels = [["Dam", "Dambastu"], ["Mix", "Mixbastu"], ["Herr", "Herrbastu"]];
  const hours = labels.map(([key, label], index) => {
    const read = row => /^(\p{L}+) (\d\d(?:\.\d\d)?-\d\d(?:\.\d\d)?) (?:Dam|Mix|Herr|Familj) \d/u.exec(row);
    const winter = read(board[low + 2 + index]);
    const summer = read(board[high + 2 + index]);
    if (winter?.[1] !== key || summer?.[1] !== key || winter[2] !== summer[2]) throw Error("Conflicting Burgsvik Wednesday sessions");
    const [slot] = clockRanges(fullClock(winter[2]));
    if (slot.start < end) throw Error("Overlapping Burgsvik public sessions");
    end = slot.end;
    const week = emptyWeek();
    week[2] = [key === "Mix" ? slot : { ...slot, note: label }];
    return { ...makeGroup({ label, kind: "swim" }, week, source), facilityOnly: true };
  });
  return { hours };
}

export function lysekilPublicSauna($, _venue, source, today) {
  const block = named($, "Bastutider");
  const fees = named($, "Pris för icke-medlemmar");
  const terms = lines($, named($, "Trivselregler"));
  const body = lines($, fees).join(" ");
  const start = "2026-04-01";
  if (!canonical($, source, lysekil) || block.length !== 1 || fees.length !== 1 || today < start ||
      !lines($, block).includes("Gäller från och med 1 april 2026") ||
      !/Icke-medlemmar kan prova på att bada med eller utan bastu vid enstaka tillfällen under ordinarie öppettider/iu.test(body) ||
      !/Efter Swish-betalning skickas koden till din e-postadress/iu.test(body) ||
      !fees.find('a[href="https://forms.moln-it.se/lysekilskallbadhus_enstaka_bastubad/"]').length ||
      !terms.some(row => /nakenbad|badkläder/iu.test(row))) throw Error("Missing Lysekil public nonmember hours or access terms");
  const labels = new Map([["Dam", "Dambastu"], ["Herr", "Herrbastu"], ["Mix", "Mixbastu"]]);
  const week = new Map([...labels.keys()].map(label => [label, weekdays.map(() => [])]));
  const seen = new Set();
  for (const node of block.children("p").toArray()) {
    const row = $(node), name = normal(row.children("strong").first().text()).toLowerCase();
    const day = weekdays.indexOf(name);
    if (day < 0) continue;
    if (seen.has(day)) throw Error("Duplicate Lysekil weekday");
    seen.add(day);
    const cloned = row.clone();
    cloned.children("strong").remove();
    const value = normal(cloned.text());
    let last = 0, count = 0;
    for (const piece of value.split(",")) {
      const match = /^(Dam|Herr|Mix|Städtid)\s+(\d{1,2}(?:[.:]\d\d)?\s*[-–]\s*\d{1,2}(?:[.:]\d\d)?)$/u.exec(piece.trim());
      const window = match && clockRanges(fullClock(match[2]));
      if (window?.length !== 1 || window[0].start < last) throw Error("Unrecognized or overlapping Lysekil sauna hours");
      last = window[0].end;
      if (match[1] === "Städtid") continue;
      // Each audience has its own public drop-in programme. Do not treat it
      // as a members-only or booked session; keep the audience visible.
      week.get(match[1])[day].push({ ...window[0], ...(match[1] !== "Mix" && { note: labels.get(match[1]) }) });
      count++;
    }
    if (!count) throw Error("Missing Lysekil public sauna hours");
  }
  if (seen.size !== 7) throw Error("Incomplete Lysekil public sauna week");
  return { hours: [...labels].map(([key, label]) => ({
    ...makeGroup({ label, kind: "swim" }, week.get(key), source), validFrom: start,
  })) };
}

const ulricehamnArticleUrl = "https://ulricehamnskallbad.se/kallbadhuset/";

function reviewedUlricehamnArticle($, source) {
  const article = $("main article .entry-content").filter((_, node) => !$(node).closest(bookingHidden).length);
  const visible = article.clone().find(bookingHidden).remove().end();
  const rows = lines($, visible.find("h1,p"));
  const text = rows.filter(row => row.startsWith("Kallbadhuset är öppet för alla, året runt, varje dag kl. "));
  const match = /kl\. (\d\d\.\d\d[-–]\d\d\.\d\d)\.$/u.exec(text[0]);
  const duplicateHours = rows.filter(row => row.startsWith("Alla dagar, året runt. Kl. "));
  const feeRows = rows.filter(row => row.startsWith("Ett enstaka besök kostar "));
  const fee = feeRows.length === 1 &&
    /^Ett enstaka besök kostar ([1-9]\d{0,2}) kr och betalas enkelt med vanligt betalkort i kortläsaren vid entrén\.$/u.exec(feeRows[0]);
  const unique = value => rows.filter(row => row === value).length === 1;
  // The replacement article has one exact year-round timetable statement
  // instead of the earlier repeated hours. It independently confirms
  // public nonmember access and a separately paid, named single visit.
  const successor = match?.[1] === "06.00–22.00" && fee &&
    unique("Kallbadhuset är öppet för alla. Vid entrén finns en kortläsare där du kan få tillträde med årskort, förbetalt badkort eller vanligt betalkort.") &&
    unique("Du behöver inte vara medlem i Ulricehamns Kallbadhusförening för att besöka kallbadhuset.");
  // A second reviewed editorial edition reverses the order of the standalone
  // timetable sentence and no longer repeats the old combined nonmember/card
  // paragraph. Require both exact current access statements, the matching
  // standalone timetable, a uniquely published day fee, and no other clocks.
  const secondHours = rows.filter(row => /^Kl\. .*alla dagar, året runt\./u.test(row));
  const otherClockRows = lines($, visible.find("h1,h2,h3,h4,p,li")).filter(row => /\b[0-2]\d[.:]\d{2}\b/u.test(row));
  const currentEdition = successor && $("title").length === 1 &&
    normal($("title").text()) === "Kallbadhuset – Ulricehamns Kallbadhusförening" &&
    secondHours.length === 1 && secondHours[0] === "Kl. 06.00–22.00 – alla dagar, året runt." &&
    !duplicateHours.length && !rows.some(row => /Du behöver (?:inte )?vara medlem för att besöka oss\./u.test(row)) &&
    otherClockRows.length === 2 &&
    otherClockRows[0] === text[0] && otherClockRows[1] === secondHours[0];
  const earlierEdition = !secondHours.length &&
    rows.some(row => row.startsWith("Du behöver inte vara medlem för att besöka oss.") && row.endsWith("eller vanligt betalkort.")) &&
    (duplicateHours.length ? duplicateHours.length === 1 && duplicateHours[0] === "Alla dagar, året runt. Kl. " + match?.[1] + "." : successor);
  if (article.length !== 1 || !canonical($, source, ulricehamnArticleUrl) || $("link[rel=canonical]").length !== 1 ||
      rows[0] !== "Välkommen till kallbadhuset" || text.length !== 1 || !match || !(earlierEdition || currentEdition)) {
    throw Error("Missing Ulricehamn public hours or day access");
  }
  return { windows: clockRanges(match[1]), fee: successor ? fee[1] : undefined };
}

export function ulricehamnPublicDayAdmission($, source) {
  const { fee } = reviewedUlricehamnArticle($, source);
  if (!fee) throw Error("Missing Ulricehamn public single-visit tariff");
  return { prices: ["Ett enstaka besök – " + fee + " kr"],
    terms: ["Betalas enkelt med vanligt betalkort i kortläsaren vid entrén."] };
}

export function ulricehamnPublicSauna($, _venue, source) {
  if (source.url === ulricehamnArticleUrl) {
    const { windows } = reviewedUlricehamnArticle($, source);
    return { hours: [makeGroup({ label: "Kallbad med bastu", kind: "swim" }, weekdays.map(() => windows), source)] };
  }
  const info = lines($, $("main p, article p"));
  const opening = info.flatMap(row => row.match(
    /Därför är Ulricehamns Kallbadhus öppet varje dag mellan (\d{1,2}:\d\d\s*[–-]\s*\d{1,2}:\d\d), året om [–-] utan undantag[.]$/iu)?.[1] ?? []);
  const ranges = opening.length === 1 && clockRanges(opening[0]);
  if (!canonical($, source, ulricehamn) || ranges?.length !== 1 ||
      !info.some(row => /Vuxna och barn över 12 år.*kr per person/iu.test(row)) ||
      !info.some(row => /betala med bankkort direkt vid dörren/iu.test(row))) throw Error("Missing Ulricehamn year-round public admission hours");
  return { hours: [makeGroup({ label: "Kallbad med bastu", kind: "swim" }, weekdays.map(() => ranges), source)] };
}

export function sibbarpsPublicSauna($, _venue, source, today) {
  const url = "https://www.sibbarpkallbadhus.se/ppettider-priser";
  const content = title => $("main .sqs-html-content:has(>h2)").filter((_, x) =>
    normal($(x).children("h2").text()) === title);
  const scope = content("Öppettider");
  const rows = lines($, scope.children("p"));
  const winter = rows.indexOf("VINTERTID 1 OKT- 31 MARS");
  const summer = rows.indexOf("SOMMARTID");
  const christmas = summer === 18 && rows[8] === "ÖPPETIDER I JUL";
  const fee = lines($, $("main .sqs-html-content").children("p")).join(" ");
  if (!canonical($, source, url) || !$("title").text().includes("Sibbarps Kallbadhus") || scope.length !== 1 ||
      winter !== 0 || (!christmas && summer !== 8) || rows[summer + 1] !== "1 APRIL -30 SEP" ||
      !/Vuxen.{0,80}Engångsbesök.{0,40}\d+\s*(?:kr|:-)/iu.test(fee)) throw Error("Missing Sibbarps public hours or admission");
  const parse = parts => {
    const week = weekdays.map(() => []);
    const seen = new Set();
    let holiday;
    for (const row of parts) {
      const match = /^(.+?) kl[.]?\s*(\d{1,2}\s*[-–]\s*\d{1,2})(?:,\s*Mix(?:at)?\s+(\d{1,2}\s*[-–]\s*\d{1,2}) med badkläder)?$/iu.exec(row);
      const slot = match && clockRanges(fullClock(match[2]));
      if (slot?.length !== 1) throw Error("Invalid Sibbarps weekly or holiday timetable");
      const [, day, , mix] = match;
      if (day.toLowerCase() === "helgdagar") {
        if (holiday || mix) throw Error("Ambiguous Sibbarps holiday timetable");
        holiday = slot;
        continue;
      }
      const blocks = day.toLowerCase().split(/\s*\/\s*/u);
      for (const name of blocks) {
        const index = weekdays.indexOf(name);
        if (index < 0 || seen.has(index) || mix && index !== 4) throw Error("Invalid Sibbarps weekday");
        seen.add(index);
        const [{ start, end }] = slot;
        if (!mix) {
          week[index] = slot;
          continue;
        }
        const mixed = clockRanges(fullClock(mix));
        if (mixed?.length !== 1 || mixed[0].start < start || mixed[0].start > end || mixed[0].end < end) throw Error("Invalid Sibbarps mixed session");
        week[index] = [{ start, end: mixed[0].start }, { ...mixed[0], note: "Mix med badkläder" }].filter(w => w.end > w.start);
      }
    }
    if (seen.size !== 7 || !holiday) throw Error("Incomplete Sibbarps seasonal timetable");
    return { week, holiday };
  };

  const season = [parse(rows.slice(1, christmas ? 8 : summer)), parse(rows.slice(summer + 2))];
  const year = Number(today.slice(0, 4));
  const spec = { label: "Kallbad med bastu", kind: "swim" };
  const hours = [];
  const byDate = date => Number(date.slice(5, 7)) >= 4 && Number(date.slice(5, 7)) <= 9 ? season[1] : season[0];
  for (const y of [year - 1, year, year + 1]) {
    const windows = [
      { validFrom: y + "-10-01", validTo: y + 1 + "-03-31", week: season[0].week },
      { validFrom: y + "-04-01", validTo: y + "-09-30", week: season[1].week },
    ];
    for (const { validFrom, validTo, week } of windows) {
      if (validTo >= today) hours.push({ ...makeGroup(spec, week, source), validFrom, validTo });
    }
  }
  hours.sort((a, b) => a.validFrom.localeCompare(b.validFrom));
  const closures = lines($, content("Stängdagar 2026").children("p"));
  const byDateOverride = new Map();
  if (today <= "2026-12-31") {
    if (!closures.includes("Julafton") || !closures.includes("Nyårsafton - Dock öppet för event")) throw Error("Missing reviewed Sibbarps 2026 closure list");
    for (const date of ["2026-12-24", "2026-12-31"]) if (date >= today) byDateOverride.set(date, []);
  }
  for (const y of [year, year + 1]) {
    const dates = holidayDates(y);
    for (const name of publicHolidays) {
      const date = dates[name];
      if (date >= today && !byDateOverride.has(date)) byDateOverride.set(date, byDate(date).holiday);
    }
  }
  let newYearEvent = false;
  if (christmas && today <= "2027-01-01" && closures.includes("Julafton") &&
      closures.includes("Nyårsafton - Dock öppet för event")) {
    const dates = rows.slice(9, summer);
    if (!/^24 dec julafton stängt$/iu.test(dates[0]) ||
        !/^25 dec 10-14 öppet som vanligt Sip&Dip 14-17 mix med badkläder$/iu.test(dates[1]) ||
        !/^1 jan som vanligt 10-14 , Sip&Dip 14-17 mix med badkläder & Aufguss$/iu.test(dates[8])) {
      throw Error("Unverified Sibbarps Christmas edition");
    }
    const mixed = [{ start: 600, end: 840 }, { start: 840, end: 1020, note: "Mix med badkläder" }];
    for (const date of ["2026-12-25", "2027-01-01"]) if (date >= today) byDateOverride.set(date, mixed);
    for (const [i, expected] of [26, 27, 28, 29, 30].entries()) {
      const row = /^(\d{2}) dec (\d{1,2}[-–]\d{1,2})$/iu.exec(dates[i + 2]);
      const range = row && Number(row[1]) === expected && clockRanges(fullClock(row[2]));
      if (range?.length !== 1) throw Error("Invalid dated Sibbarps hours");
      const date = "2026-12-" + expected;
      if (date >= today) byDateOverride.set(date, range);
    }
    newYearEvent = /^31 dec Nyårsdoppet mix med badkläder hela anläggningen\s*, fri entré öppen kl 10-15\b/iu.test(dates[7]);
  }
  const exceptions = [];
  for (const [date, intervals] of byDateOverride) addOverride(exceptions, spec, date, intervals);
  const notices = today <= "2026-12-31" ? [{ from: "2026-12-31", to: "2026-12-31",
    text: newYearEvent ? "Stängt för ordinarie bad. Nyårsdoppet kl. 10.00–15.00, fri entré och badkläder i hela anläggningen."
      : "Stängt för ordinarie bad på nyårsafton. Event har egna villkor.", url }] : [];
  return { hours, exceptions, notices };
}
