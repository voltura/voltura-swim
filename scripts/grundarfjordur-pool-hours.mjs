import { load } from "cheerio";
import { checkEdition, EDITION_START, EDITION_END, interval, normalized, pageTables, regularHours } from "./iceland-pool-hours-shared.mjs";

export const grundarfjordurUrl = "https://www.grundarfjordur.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamidstod";
export const grundarfjordurEnglishUrl = "https://www.grundarfjordur.is/is/eng/sports-leisure-activities/grundarfjordur-sports-center";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";

const slug = "grundarfjordur";

// Only scan visible pool-page content, not regular table cells or unrelated linked cards.
function assertNoPoolNotice($, lang, labels) {
  const box = $(".entryContent").first().clone();
  box.find("script, style, noscript, template, [hidden], [aria-hidden='true'], nav, [role='navigation'], [role='complementary'], .related, .relatedContent, .related-content, .related-links").remove();
  box.find("[style]").filter((_i, node) => /(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(node).attr("style"))).remove();
  const pool = lang === "is" ? /\b(?:sundlaug\p{L}*|almenningssund|sundtímar?)\b/iu :
    /\b(?:swimming pool|public swimming|pool access|pool is|pool will|pool closed)\b/iu;
  const change = lang === "is" ? /(?:lok(?:uð|að|un)|opnar síðar|lokar fyrr|breytt\p{L}* opnun|fellur niður|ekkert almenningssund)/iu :
    /\b(?:closed|closure|cancell?ed|closes? early|opens? late|no public swimming|modified opening|changed opening)\b/iu;
  const dated = /(?:\b20\d{2}-\d{2}-\d{2}\b|\b\d{1,2}\.\s*(?:desember|janúar|febrúar)\b|\b(?:december|january|february)\s+\d{1,2}\b|\b\d{1,2}\s+(?:december|january|february)\b)/iu;
  const dateOnly = new RegExp("^" + dated.source + "(?:\\s*,?\\s+20\\d{2})?[.:]?$", "iu");
  const isSwimTable = node => {
    if (!node.is("table")) return false;
    const columns = node.find("tr").first().children("th,td").toArray().map(cell => normalized($(cell).text()));
    return columns.length === 3 && ((columns[0] === "" && columns[1] === labels[0] && columns[2] === labels[1]) ||
      (columns[0] === "Dagur" && columns[1].startsWith("Vetur") && columns[2].startsWith("Sumar")) ||
      (columns[0] === "Day" && columns[1].startsWith("Winter") && columns[2].startsWith("Summer")));
  };
  const exactChange = value => value.split(/[.!?;]\s+/u).some(clause => pool.test(clause) && change.test(clause));
  const blocks = box.find("h2, h3, h4, h5, p, li, [role='alert'], .notice, .alert, .announcement");
  for (const node of blocks.toArray()) {
    const block = $(node);
    if (block.closest("table").length) continue;
    const current = normalized(block.text());
    if (!current || current.length > 420) continue;
    if (exactChange(current)) throw new Error("Grundarfjörður pool closure or schedule notice needs review");
    if (!change.test(current) || !/^(?:lokað|lokuð|closed|closure|opnar síðar|lokar fyrr)/iu.test(current)) continue;
    const previous = block.prev();
    const heading = normalized(previous.text());
    // An immediately adjacent season table provides pool scope for a date-only heading,
    // but does not turn a named sports-hall notice into a swimming-pool closure.
    const terseNearSwimTable = previous.is("h2, h3, h4, h5") && dateOnly.test(heading) &&
      (isSwimTable(block.next()) || isSwimTable(previous.prev()));
    if ((heading.length <= 180 && dated.test(heading) && pool.test(heading)) || terseNearSwimTable) {
      throw new Error("Grundarfjörður dated pool closure or schedule notice needs review");
    }
  }
}

// Both revised language editions put winter first and include explicit
// season boundaries in the column headers. A single older translation
// cannot establish Saturday opening.
function seasonalTable($, lang) {
  const local = lang === "is";
  const headers = local ? ["Dagur", "Vetur 1. okt – 30. apríl", "Sumar 1. maí – 30. sept."] :
    ["Day", "Winter 1 Oct – 30 Apr", "Summer 1 May – 30 Sep"];
  const days = local ? ["Mánudagar til föstudaga", "Laugardagar", "Sunnudagar"] : ["Monday to Friday", "Saturday", "Sunday"];
  const caption = local ? "Opnunartími eftir árstíð" : "Swimming pool opening hours by season";
  const narrative = normalized($(".entryContent").text());
  const tables = pageTables($).filter(rows => rows[0]?.[0] === headers[0]);
  const rows = tables[0];
  if ($(".entryContent").length !== 1 || !isVisibleIcelandEvidence($, $("h1")[0]) ||
      $(".entryContent table caption").toArray().filter(node => normalized($(node).text()) === caption).length !== 1 ||
      tables.length !== 1 || rows.length !== 4 || rows[0].join("|") !== headers.join("|") ||
      rows.slice(1).some((row,i) => row.length !== 3 || row[0] !== days[i]) ||
      rows[3][1] !== (local ? "Lokað" : "Closed") ||
      (local ? !narrative.includes("Opnunartími sundlaugar") : !narrative.includes("The pool is open all year."))) {
    throw Error("Grundarfjörður seasonal pool table changed or ambiguous");
  }
  const weekday = rows[1][1].split(local ? " og " : " and ").map(interval);
  if (weekday.length !== 2 || weekday[0].end >= weekday[1].start) throw Error("Invalid Grundarfjörður weekday split");
  return { weekday, saturday:[interval(rows[2][1])], summer:rows.slice(1).map(row => interval(row[2])) };
}

function scopedTable(html, lang) {
  const $ = load(html);
  const title = lang === "is" ? "Íþróttamiðstöð (sundlaug og íþróttahús)" :
    "Grundarfjörður Sports Center (Sports Hall & Swimming Pool Grundarfjörður)";
  const heads = $("h1").toArray().map(node => normalized($(node).text()));
  const labels = lang === "is" ? ["Sumaropnun", "Vetraropnun", "Mánudaga til föstudaga:", "Laugardaga:", "Sunnudaga:"] :
    ["Summer opening", "Winter opening", "Monday to Friday", "Saturday", "Sunday"];
  const newTitle = lang === "is" ? "Sundlaug og íþróttamiðstöð Grundarfjarðar" : "Swimming Pool and Sports Center in Grundarfjörður";
  if (heads.length === 1 && heads[0] === newTitle) {
    assertNoPoolNotice($, lang, labels);
    return seasonalTable($, lang);
  }
  if (heads.length !== 1 || heads[0] !== title) throw new Error("Grundarfjörður source does not identify the pool");
  assertNoPoolNotice($, lang, labels);
  const narrative = normalized($(".entryContent").first().text());
  if (lang === "is") {
    if (/sundlaugin og vaðlaugin eru aðeins opnar yfir sumartímann/iu.test(narrative)) {
      throw new Error("Grundarfjörður Icelandic source has summer-only basin access");
    }
    const season = narrative.match(/Sumaropnun er frá (\d{1,2})\. maí\s*[-–]\s*(\d{1,2})\. september/giu);
    if (season?.length !== 1 || !/^Sumaropnun er frá 1\. maí\s*[-–]\s*30\. september$/iu.test(season[0])) {
      throw new Error("Grundarfjörður summer period changed or missing");
    }
  } else if (!/hot tubs and swimming pool is open all year/iu.test(narrative)) {
    throw new Error("Grundarfjörður English winter basin access is unclear");
  }
  const parseRows = table => $(table).find("tr").toArray().map(row =>
    $(row).children("th,td").toArray().map(cell => normalized($(cell).text())));
  const tables = $(".entryContent table").toArray().map(parseRows).filter(rows => rows[0]?.includes(labels[0]) || rows[0]?.includes(labels[1]));
  const rows = tables[0];
  if (tables.length !== 1 || rows.length !== 4 || rows.some(row => row.length !== 3) ||
    rows[0][0] !== "" || rows[0][1] !== labels[0] || rows[0][2] !== labels[1] ||
    rows.slice(1).some((row, i) => row[0] !== labels[i + 2])) {
    throw new Error("Grundarfjörður pool timetable structure changed or ambiguous");
  }
  const winterWeekday = lang === "is" ? rows[1][2].split(/\s+og\s+/iu) :
    rows[1][2].replace(/\s*[-–]\s*/gu, "-").match(/^(\d{2}:\d{2}-\d{2}:\d{2})-(\d{2}:\d{2}-\d{2}:\d{2})$/u)?.slice(1);
  if (winterWeekday?.length !== 2 || rows[3][2].toLowerCase() !== (lang === "is" ? "lokað" : "closed")) {
    throw new Error("Grundarfjörður winter weekdays or Sunday format changed");
  }
  const weekday = winterWeekday.map(interval);
  if (weekday[0].end >= weekday[1].start) throw new Error("Grundarfjörður winter windows overlap");
  interval(rows[2][2]); // Both sources must still identify a Saturday interval; do not certify its start.
  return { summer: rows.slice(1).map(row => interval(row[1])), weekday };
}

export function parseGrundarfjordur(native, source, venueSlug, english) {
  if (venueSlug !== slug || source.url !== grundarfjordurUrl || !english) throw new Error("Both official Grundarfjörður pages required");
  checkEdition(source);
  const is = scopedTable(native, "is"), en = scopedTable(english, "en");
  if (JSON.stringify(is.weekday) !== JSON.stringify(en.weekday) || JSON.stringify(is.summer) !== JSON.stringify(en.summer)) {
    throw new Error("Grundarfjörður translations disagree beyond the unresolved Saturday scope");
  }
  if (JSON.stringify(is.saturday) !== JSON.stringify(en.saturday)) throw Error("Grundarfjörður Saturday translations disagree");
  const week = [...Array.from({ length: 5 }, () => is.weekday), is.saturday ?? null, []];
  const hours = regularHours("Sundlaug og heitir pottar", "swim", week, EDITION_START, EDITION_END, source);
  hours.facilityOnly = true;
  hours.notes = is.saturday ? ["Opnunartímar á frídögum geta verið aðrir."] : ["Vetrartími á laugardögum er óstaðfestur. Opnunartímar á frídögum geta verið aðrir."];
  const admission = regularHours("Innganga · óstaðfest", "entry", Array(7).fill(null), EDITION_START, EDITION_END, source);
  admission.notes = ["Síðasti inngöngutími er ekki staðfestur."];
  return { hours: [hours, admission], preserveExistingExceptions: true };
}

export function grundarfjordurVenuesForRefresh() {
  return [{ slug, url: grundarfjordurUrl, extraUrl: grundarfjordurEnglishUrl, parse: parseGrundarfjordur }];
}
